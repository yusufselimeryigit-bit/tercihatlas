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
    }
    var timerKind: String
}
