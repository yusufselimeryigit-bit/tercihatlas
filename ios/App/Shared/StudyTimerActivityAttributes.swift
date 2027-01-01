import Foundation
import ActivityKit

/// Shared by the app and widget extension. Contains timer state only; no account identifiers.
@available(iOS 16.2, *)
struct StudyTimerActivityAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var title: String
        var phase: String
        var running: Bool
        var countsDown: Bool
        /// Wall-clock origin for a stopwatch or interval start for a countdown.
        var startDate: Date
        /// Countdown deadline, or eight-hour display horizon for a stopwatch.
        var endDate: Date
        var frozenSeconds: Int
        var sessionID: String? = nil
        var subject: String? = nil
        var durationMinutes: Int? = nil
        var breakMinutes: Int? = nil
        var dailyMinutes: Int? = nil
        var goalMinutes: Int? = nil
    }
    var timerKind: String
}

// LiveActivityIntent runs in this app's process, even when the app is not open.
// The local journal is consumed by the web timer on return; no external service.
import AppIntents

@available(iOS 16.2, *)
struct StudyTimerControlEvent: Codable {
    let id: String
    let kind: String
    let sessionID: String
    let action: String
    let running: Bool
    let elapsedSec: Int
    let remainingSec: Int
    let whenMs: Double
    let endMs: Double
    var subject: String? = nil
    var durationMinutes: Int? = nil
    var launchID: String? = nil
    var phase: String? = nil
    var breakMinutes: Int? = nil
    var completedWork: [StudyCompletedWork]? = nil
    var payload: [String: Any] {
        var data: [String: Any] = ["id": id, "kind": kind, "sessionID": sessionID, "action": action, "running": running,
         "elapsedSec": elapsedSec, "remainingSec": remainingSec, "whenMs": whenMs, "endMs": endMs]
        if let subject { data["subject"] = subject }
        if let durationMinutes { data["durationMinutes"] = durationMinutes }
        if let launchID { data["launchID"] = launchID }
        if let phase { data["phase"] = phase }
        if let breakMinutes { data["breakMinutes"] = breakMinutes }
        if let completedWork { data["completedWork"] = completedWork.map(\.payload) }
        return data
    }
}

@available(iOS 16.2, *)
struct StudyCompletedWork: Codable {
    let id: String
    let minutes: Int
    let subject: String
    let whenMs: Double
    var payload: [String: Any] { ["id":id,"minutes":minutes,"subject":subject,"whenMs":whenMs] }
}

@available(iOS 16.2, *)
@MainActor
enum StudyTimerControlJournal {
    private static let key = "tercihatlas.localTimerControl.v1."
    static func read(_ kind: String) -> StudyTimerControlEvent? {
        guard let data = UserDefaults.standard.data(forKey: key + kind) else { return nil }
        return try? JSONDecoder().decode(StudyTimerControlEvent.self, from: data)
    }
    static func store(_ event: StudyTimerControlEvent) {
        var event = event
        if let previous = read(event.kind), previous.sessionID == event.sessionID {
            event.launchID = event.launchID ?? previous.launchID
            event.subject = event.subject ?? previous.subject
            event.durationMinutes = event.durationMinutes ?? previous.durationMinutes
            event.phase = event.phase ?? previous.phase
            event.breakMinutes = event.breakMinutes ?? previous.breakMinutes
            event.completedWork = (previous.completedWork ?? []) + (event.completedWork ?? [])
        }
        if let data = try? JSONEncoder().encode(event) { UserDefaults.standard.set(data, forKey: key + event.kind) }
    }
    static func clear(_ kind: String) { UserDefaults.standard.removeObject(forKey: key + kind) }
    static func setFocusOccupied(_ occupied: Bool) { UserDefaults.standard.set(occupied, forKey: key + "focusOccupied") }
    static var focusOccupied: Bool { UserDefaults.standard.bool(forKey: key + "focusOccupied") }
    static func setDailyProgress(_ minutes: Int?, goal: Int?) {
        let ud = UserDefaults.standard
        if let minutes, let goal, minutes >= 0, goal > 0 {
            ud.set(minutes, forKey: key + "dailyMinutes")
            ud.set(goal, forKey: key + "goalMinutes")
            ud.set(Calendar.current.startOfDay(for: Date()).timeIntervalSince1970, forKey: key + "day")
        } else {
            for suffix in ["dailyMinutes","goalMinutes","day"] { ud.removeObject(forKey: key + suffix) }
        }
    }
    static var dailyProgress: (Int?, Int?) {
        let ud = UserDefaults.standard
        guard ud.object(forKey: key + "goalMinutes") != nil else { return (nil,nil) }
        let sameDay = ud.double(forKey: key + "day") == Calendar.current.startOfDay(for: Date()).timeIntervalSince1970
        return (sameDay ? ud.integer(forKey: key + "dailyMinutes") : 0, ud.integer(forKey: key + "goalMinutes"))
    }
    static func acknowledge(_ ids: [String]) {
        for kind in ["exam","focus"] {
            if let event = read(kind), ids.contains(event.id) { clear(kind) }
        }
    }
}

@available(iOS 17.0, *)
struct StudyTimerControlIntent: LiveActivityIntent {
    static var title: LocalizedStringResource = "TercihAtlas sayaç kontrolü"
    static var openAppWhenRun = false
    static var isDiscoverable = false
    @Parameter(title: "Sayaç") var kind: String
    @Parameter(title: "Oturum") var sessionID: String
    @Parameter(title: "İşlem") var action: String

    init() {}
    init(kind: String, sessionID: String, action: String) {
        self.kind = kind; self.sessionID = sessionID; self.action = action
    }

    @MainActor
    func perform() async throws -> some IntentResult {
        guard ["exam","focus"].contains(kind), ["pause","resume","stop","plus5","plus10","break","round"].contains(action),
              let active = Activity<StudyTimerActivityAttributes>.activities.first(where: {
                 $0.attributes.timerKind == kind && $0.content.state.sessionID == sessionID &&
                 ($0.activityState == .active || $0.activityState == .stale)
              }) else { return .result() }
        var state = active.content.state
        let now = Date()
        var total = max(0, Int(state.endDate.timeIntervalSince(state.startDate).rounded()))
        var remain = state.countsDown ? (state.running ? max(0,Int(ceil(state.endDate.timeIntervalSince(now)))) : state.frozenSeconds) : 0
        var elapsed = state.countsDown ? max(0,total-remain) : (state.running ? max(0,Int(now.timeIntervalSince(state.startDate))) : state.frozenSeconds)
        let previousPhase = state.phase == "Mola" ? "break" : "work"
        var finished: StudyCompletedWork?
        if action == "pause" && !state.running { return .result() }
        if action == "resume" && (state.running || (state.countsDown && remain == 0)) { return .result() }
        if action == "plus5" || action == "plus10" {
            let extra = action == "plus5" ? 300 : 600
            guard state.countsDown, remain > 0, total + extra <= 480 * 60 else { return .result() }
            total += extra
            remain += extra
            state.endDate = state.endDate.addingTimeInterval(Double(extra))
            state.frozenSeconds = remain
            if previousPhase == "break" { state.breakMinutes = total / 60 }
            else { state.durationMinutes = total / 60 }
        } else if action == "break" || action == "round" {
            guard kind == "focus", state.countsDown, remain == 0, state.running,
                  let subject = state.subject, let duration = state.durationMinutes,
                  (action == "break" ? previousPhase == "work" : previousPhase == "break") else { return .result() }
            if action == "break" {
                let minutes = max(1,total / 60)
                finished = StudyCompletedWork(id: sessionID + "-" + String(Int(state.startDate.timeIntervalSince1970)), minutes: minutes, subject: subject, whenMs: state.endDate.timeIntervalSince1970 * 1000)
                state.dailyMinutes = state.dailyMinutes.map { $0 + minutes }
                state.phase = "Mola"; state.title = "Mola"; total = 5 * 60; state.breakMinutes = 5
            } else {
                state.phase = "Odaklanma"; state.title = subject + " · Odak"; total = duration * 60
            }
            state.running = true; state.startDate = now; state.endDate = now.addingTimeInterval(Double(total))
            state.frozenSeconds = total; elapsed = 0; remain = total
        } else if action == "resume" {
            state.running = true
            state.startDate = now.addingTimeInterval(-Double(elapsed))
            state.endDate = state.startDate.addingTimeInterval(state.countsDown ? Double(total) : 8*3600)
        } else {
            state.running = false
            state.frozenSeconds = state.countsDown ? remain : elapsed
        }
        let event = StudyTimerControlEvent(id: UUID().uuidString, kind: kind, sessionID: sessionID, action: action,
            running: state.running, elapsedSec: elapsed, remainingSec: remain, whenMs: now.timeIntervalSince1970*1000,
            endMs: state.endDate.timeIntervalSince1970*1000, subject: state.subject, durationMinutes: state.durationMinutes,
            phase: state.phase == "Mola" ? "break" : "work", breakMinutes: state.breakMinutes, completedWork: finished.map { [$0] })
        StudyTimerControlJournal.store(event)
        let content = ActivityContent(state: state, staleDate: state.running && state.countsDown ? state.endDate : nil)
        if action == "stop" {
            if kind == "focus" { StudyTimerControlJournal.setFocusOccupied(false) }
            await active.end(content, dismissalPolicy: .immediate)
        } else {
            await active.update(content)
        }
        return .result()
    }
}


@available(iOS 17.0, *)
enum StudyShortcutSubject: String, AppEnum {
    case math, geometry, turkish, physics, chemistry, biology, literature, history, geography, philosophy, language
    static var typeDisplayRepresentation: TypeDisplayRepresentation = "Ders"
    static var caseDisplayRepresentations: [Self: DisplayRepresentation] = [
        .math:"Matematik", .geometry:"Geometri", .turkish:"Türkçe", .physics:"Fizik",
        .chemistry:"Kimya", .biology:"Biyoloji", .literature:"Edebiyat", .history:"Tarih",
        .geography:"Coğrafya", .philosophy:"Felsefe / Din", .language:"YDT (Dil)"
    ]
    var subjectName: String {
        switch self { case .math: "Matematik"; case .geometry: "Geometri"; case .turkish: "Türkçe"; case .physics: "Fizik"; case .chemistry: "Kimya"; case .biology: "Biyoloji"; case .literature: "Edebiyat"; case .history: "Tarih"; case .geography: "Coğrafya"; case .philosophy: "Felsefe / Din"; case .language: "YDT (Dil)" }
    }
}

/// A LiveActivityIntent runs in the containing app even from a widget or Siri.
/// No opening the web view, backend or account data is needed to start the local timer.
@available(iOS 17.0, *)
struct StartStudyTimerIntent: LiveActivityIntent {
    static var title: LocalizedStringResource = "Ders çalışması başlat"
    static var description = IntentDescription("Seçilen derste belirtilen dakikalık odak süresi başlatır.")
    static var openAppWhenRun = false
    @Parameter(title: "Ders", default: .math) var subject: StudyShortcutSubject
    @Parameter(title: "Dakika", default: 25, inclusiveRange: (1, 480)) var minutes: Int
    static var parameterSummary: some ParameterSummary {
        Summary("\(\.$subject) için \(\.$minutes) dakikalık çalışma başlat")
    }
    init() {}
    init(subject: StudyShortcutSubject, minutes: Int) { self.subject = subject; self.minutes = minutes }

    @MainActor
    func perform() async throws -> some IntentResult & ProvidesDialog {
        guard (1...480).contains(minutes) else { return .result(dialog: "Bir ile 480 dakika arasında süre seç.") }
        let now = Date()
        let existing = Activity<StudyTimerActivityAttributes>.activities.filter { $0.attributes.timerKind == "focus" && ($0.activityState == .active || $0.activityState == .stale) }
        if StudyTimerControlJournal.focusOccupied || !existing.isEmpty || StudyTimerControlJournal.read("focus") != nil {
            return .result(dialog: "Zaten bir çalışma sayacın var. Önce onu bitir.")
        }
        guard ActivityAuthorizationInfo().areActivitiesEnabled else {
            return .result(dialog: "Canlı Etkinlikler kapalı. TercihAtlas ayarlarından açıp tekrar dene.")
        }
        let id = UUID().uuidString
        let end = now.addingTimeInterval(Double(minutes * 60))
        let state = StudyTimerActivityAttributes.ContentState(title: subject.subjectName + " · Odak", phase: "Odaklanma",
            running: true, countsDown: true, startDate: now, endDate: end, frozenSeconds: minutes * 60,
            sessionID: id, subject: subject.subjectName, durationMinutes: minutes, breakMinutes: 5,
            dailyMinutes: StudyTimerControlJournal.dailyProgress.0, goalMinutes: StudyTimerControlJournal.dailyProgress.1)
        // Request before journaling: don't report success if the system denies a background activity.
        do {
            _ = try Activity.request(attributes: StudyTimerActivityAttributes(timerKind: "focus"),
                content: ActivityContent(state: state, staleDate: end), pushType: nil)
        } catch {
            return .result(dialog: "iOS bu çalışmayı arka planda başlatamadı. TercihAtlas'ı açıp başlatabilirsin.")
        }
        StudyTimerControlJournal.setFocusOccupied(true)
        StudyTimerControlJournal.store(StudyTimerControlEvent(id: UUID().uuidString, kind: "focus", sessionID: id,
            action: "start", running: true, elapsedSec: 0, remainingSec: minutes * 60,
            whenMs: now.timeIntervalSince1970 * 1000, endMs: end.timeIntervalSince1970 * 1000,
            subject: subject.subjectName, durationMinutes: minutes, launchID: id, phase: "work", breakMinutes: 5))
        return .result(dialog: "\(subject.subjectName) için \(minutes) dakikalık çalışma başladı.")
    }
}
