import ActivityKit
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
            endDate: endDate, frozenSeconds: frozen, sessionID: call.getString("sessionID"))
        Task { @MainActor in
            let matches = Activity<StudyTimerActivityAttributes>.activities.filter { $0.attributes.timerKind == kind }
            if let pending = StudyTimerControlJournal.read(kind), pending.sessionID == state.sessionID {
                call.resolve(["status": "controlPending"]); return
            }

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
        Task { @MainActor in
            for key in ["exam","focus"] where kind == nil || key == kind { StudyTimerControlJournal.clear(key) }
            for item in Activity<StudyTimerActivityAttributes>.activities where kind == nil || item.attributes.timerKind == kind {
                await item.end(nil, dismissalPolicy: .immediate)
            }
            call.resolve(["status": "ended"])
        }
    }
}
