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
    var payload: [String: Any] {
        ["id": id, "kind": kind, "sessionID": sessionID, "action": action, "running": running,
         "elapsedSec": elapsedSec, "remainingSec": remainingSec, "whenMs": whenMs, "endMs": endMs]
    }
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
        if let data = try? JSONEncoder().encode(event) { UserDefaults.standard.set(data, forKey: key + event.kind) }
    }
    static func clear(_ kind: String) { UserDefaults.standard.removeObject(forKey: key + kind) }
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
        guard ["exam","focus"].contains(kind), ["pause","resume","stop"].contains(action),
              let active = Activity<StudyTimerActivityAttributes>.activities.first(where: {
                 $0.attributes.timerKind == kind && $0.content.state.sessionID == sessionID &&
                 ($0.activityState == .active || $0.activityState == .stale)
              }) else { return .result() }
        var state = active.content.state
        let now = Date()
        let total = max(0, Int(state.endDate.timeIntervalSince(state.startDate).rounded()))
        let remain = state.countsDown ? (state.running ? max(0,Int(ceil(state.endDate.timeIntervalSince(now)))) : state.frozenSeconds) : 0
        let elapsed = state.countsDown ? max(0,total-remain) : (state.running ? max(0,Int(now.timeIntervalSince(state.startDate))) : state.frozenSeconds)
        if action == "pause" && !state.running { return .result() }
        if action == "resume" && (state.running || (state.countsDown && remain == 0)) { return .result() }
        if action == "resume" {
            state.running = true
            state.startDate = now.addingTimeInterval(-Double(elapsed))
            state.endDate = state.startDate.addingTimeInterval(state.countsDown ? Double(total) : 8*3600)
        } else {
            state.running = false
            state.frozenSeconds = state.countsDown ? remain : elapsed
        }
        let event = StudyTimerControlEvent(id: UUID().uuidString, kind: kind, sessionID: sessionID, action: action,
            running: state.running, elapsedSec: elapsed, remainingSec: remain, whenMs: now.timeIntervalSince1970*1000,
            endMs: state.endDate.timeIntervalSince1970*1000)
        StudyTimerControlJournal.store(event)
        let content = ActivityContent(state: state, staleDate: state.running && state.countsDown ? state.endDate : nil)
        if action == "stop" {
            await active.end(content, dismissalPolicy: .immediate)
        } else {
            await active.update(content)
        }
        return .result()
    }
}
