import ActivityKit
import AppIntents
import Capacitor
import Foundation

/// Uses the real iOS Live Activities system; no background web timer, push or server.
@available(iOS 16.2, *)
@objc(StudyTimerActivityPlugin)
public class StudyTimerActivityPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "StudyTimerActivityPlugin"
    public let jsName = "StudyTimerActivity"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "sync", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "end", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getControls", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setDailyProgress", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "ackControls", returnType: CAPPluginReturnPromise)
    ]

    @objc func sync(_ call: CAPPluginCall) {
        guard let kind = call.getString("kind"), ["exam", "focus"].contains(kind),
              let title = call.getString("title"), let phase = call.getString("phase"),
              let startMs = call.getDouble("startMs"), let endMs = call.getDouble("endMs"),
              startMs.isFinite, endMs.isFinite, endMs > startMs,
              endMs - startMs <= 8 * 3_600_000 + 1000 else {
            call.reject("Geçersiz zamanlayıcı bilgisi.")
            return
        }
        let running = call.getBool("running") ?? false
        let countsDown = call.getBool("countsDown") ?? true
        let startDate = Date(timeIntervalSince1970: startMs / 1000)
        let endDate = Date(timeIntervalSince1970: endMs / 1000)
        let frozen = min(8 * 3600, max(0, call.getInt("frozenSeconds") ?? 0))
        let state = StudyTimerActivityAttributes.ContentState(
            title: String(title.prefix(64)), phase: String(phase.prefix(32)),
            running: running, countsDown: countsDown, startDate: startDate,
            endDate: endDate, frozenSeconds: frozen, sessionID: call.getString("sessionID"), subject: call.getString("subject"),
            durationMinutes: call.getInt("durationMinutes"), breakMinutes: call.getInt("breakMinutes"),
            dailyMinutes: call.getInt("dailyMinutes"), goalMinutes: call.getInt("goalMinutes"))
        Task { @MainActor in
            let matches = Activity<StudyTimerActivityAttributes>.activities.filter { $0.attributes.timerKind == kind }
            if let pending = StudyTimerControlJournal.read(kind), pending.sessionID == state.sessionID || pending.launchID != nil {
                call.resolve(["status": "controlPending"]); return
            }

            if kind == "focus" { StudyTimerControlJournal.setFocusOccupied(state.sessionID != nil) }
            guard ActivityAuthorizationInfo().areActivitiesEnabled else {
                for item in matches { await item.end(nil, dismissalPolicy: .immediate) }
                call.resolve(["status": "disabled"])
                return
            }
            if running && countsDown && endDate <= Date() {
                for item in matches { await item.end(nil, dismissalPolicy: .immediate) }
                call.resolve(["status": "ended"])
                return
            }
            let content = ActivityContent(state: state, staleDate: running && countsDown ? endDate : nil)
            if let current = matches.first(where: { $0.content.state.sessionID == state.sessionID && ($0.activityState == .active || $0.activityState == .stale) }) {
                for item in matches where item.id != current.id {
                    await item.end(nil, dismissalPolicy: .immediate)
                }
                await current.update(content)
                call.resolve(["status": running ? "running" : "paused"])
                return
            }
            for obsolete in matches { await obsolete.end(nil, dismissalPolicy: .immediate) }
            // A paused or idle timer must never create a fresh Live Activity.
            guard running else { call.resolve(["status": "idle"]); return }
            do {
                _ = try Activity.request(attributes: StudyTimerActivityAttributes(timerKind: kind), content: content, pushType: nil)
                call.resolve(["status": "running"])
            } catch {
                call.resolve(["status": "unavailable"])
            }
        }
    }

    @objc func setDailyProgress(_ call: CAPPluginCall) {
        let minutes = call.getInt("minutes"), goal = call.getInt("goal")
        Task { @MainActor in
            StudyTimerControlJournal.setDailyProgress(minutes, goal: goal)
            call.resolve()
        }
    }

    @objc func getControls(_ call: CAPPluginCall) {
        Task { @MainActor in
            call.resolve(["events": ["exam","focus"].compactMap { StudyTimerControlJournal.read($0)?.payload }])
        }
    }

    @objc func ackControls(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task { @MainActor in
            StudyTimerControlJournal.acknowledge(ids)
            call.resolve()
        }
    }

    @objc func end(_ call: CAPPluginCall) {
        let kind = call.getString("kind")
        let preservePending = call.getBool("preservePending") ?? false
        Task { @MainActor in
            if preservePending, ["exam","focus"].contains(where: { (kind == nil || kind == $0) && StudyTimerControlJournal.read($0) != nil }) {
                call.resolve(["status": "controlPending"]); return
            }
            for key in ["exam","focus"] where kind == nil || key == kind { StudyTimerControlJournal.clear(key) }
            if kind == nil || kind == "focus" { StudyTimerControlJournal.setFocusOccupied(false) }
            if kind == nil { StudyTimerControlJournal.setDailyProgress(nil, goal: nil) }
            for item in Activity<StudyTimerActivityAttributes>.activities where kind == nil || item.attributes.timerKind == kind {
                await item.end(nil, dismissalPolicy: .immediate)
            }
            call.resolve(["status": "ended"])
        }
    }
}


@available(iOS 17.0, *)
struct TercihAtlasStudyShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: StartStudyTimerIntent(), phrases: [
            "\(.applicationName) ile ders çalışmaya başla",
            "\(.applicationName) ile \(\.$subject) çalışmaya başla",
            "Start studying with \(.applicationName)",
            "Start \(\.$subject) study with \(.applicationName)"
        ], shortTitle: "Ders çalışması başlat", systemImageName: "timer")
    }
}
