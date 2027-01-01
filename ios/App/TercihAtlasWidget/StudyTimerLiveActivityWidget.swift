import ActivityKit
import AppIntents
import SwiftUI
import WidgetKit

@available(iOS 16.2, *)
private struct StudyTimerDigits: View {
    var state: StudyTimerActivityAttributes.ContentState
    var stale: Bool = false

    private var staticClock: String {
        let sec = stale && state.countsDown && state.running ? 0 : max(0, state.frozenSeconds)
        return sec >= 3600
            ? String(format: "%d:%02d:%02d", sec / 3600, sec / 60 % 60, sec % 60)
            : String(format: "%02d:%02d", sec / 60, sec % 60)
    }

    var body: some View {
        Group {
            if state.running && !stale {
                Text(timerInterval: state.startDate...state.endDate, countsDown: state.countsDown, showsHours: true)
            } else {
                Text(staticClock)
            }
        }
        .monospacedDigit()
        .lineLimit(1)
        .minimumScaleFactor(0.65)
        .contentTransition(.numericText())
    }
}

@available(iOS 16.2, *)
struct StudyTimerLiveActivityWidget: Widget {
    private let timerURL = URL(string: "tercihatlas://open?tab=timer")!

    private func icon(_ context: ActivityViewContext<StudyTimerActivityAttributes>) -> String {
        context.state.running ? (context.attributes.timerKind == "exam" ? "timer" : "stopwatch") : "pause.circle.fill"
    }

    private func status(_ context: ActivityViewContext<StudyTimerActivityAttributes>) -> String {
        if context.isStale && context.state.countsDown && context.state.running { return "Süre doldu" }
        if !context.state.running, context.attributes.timerKind == "focus", context.state.countsDown,
           context.state.frozenSeconds == Int(context.state.endDate.timeIntervalSince(context.state.startDate).rounded()) {
            return context.state.phase == "Mola" ? "Mola hazır" : "Yeni tur hazır"
        }
        return context.state.running ? context.state.phase : "Duraklatıldı"
    }

    @ViewBuilder private func goalProgress(_ context: ActivityViewContext<StudyTimerActivityAttributes>) -> some View {
        if let daily = context.state.dailyMinutes, let goal = context.state.goalMinutes, goal > 0 {
            HStack(spacing: 6) {
                ProgressView(value: Double(min(daily,goal)), total: Double(goal)).tint(.cyan)
                Text("\(daily)/\(goal) dk").font(.caption2.monospacedDigit()).foregroundStyle(.secondary)
            }.accessibilityLabel("Günlük çalışma: \(daily) / \(goal) dakika")
        }
    }
    // Both system surfaces have a bounded height. One action row keeps every
    // control readable; the Lock Screen uses larger touch targets.
    @available(iOS 17.0, *)
    private func islandButton(_ title: String, kind: String, sessionID: String, action: String,
                              primary: Bool = false, stop: Bool = false, minWidth: CGFloat = 40, lockScreen: Bool = false) -> some View {
        Button(intent: StudyTimerControlIntent(kind: kind, sessionID: sessionID, action: action)) {
            Text(title)
                .font(.system(size: lockScreen ? 13 : 12, weight: .semibold))
                .lineLimit(1)
                .minimumScaleFactor(0.8)
                .padding(.horizontal, 5)
                .frame(minWidth: minWidth, maxWidth: .infinity)
                .frame(height: lockScreen ? 40 : 34)
                .foregroundStyle(primary ? Color.black : stop ? Color.white : Color.cyan)
                .background(primary ? Color.cyan : stop ? Color.white.opacity(0.19) : Color.cyan.opacity(0.19),
                            in: RoundedRectangle(cornerRadius: lockScreen ? 14 : 12))
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(title)
    }

    @ViewBuilder private func islandControls(_ context: ActivityViewContext<StudyTimerActivityAttributes>, lockScreen: Bool = false) -> some View {
        if #available(iOS 17.0, *), let sessionID = context.state.sessionID {
            let kind = context.attributes.timerKind
            let expired = context.isStale && context.state.countsDown && context.state.running
            let total = context.state.endDate.timeIntervalSince(context.state.startDate)
            let ready = !context.state.running && (status(context) == "Mola hazır" || status(context) == "Yeni tur hazır")
            HStack(spacing: lockScreen ? 6 : 5) {
                if expired && kind == "focus" && context.state.subject != nil {
                    let isBreak = context.state.phase == "Mola"
                    islandButton(isBreak ? "Yeni tur" : "5 dk mola", kind: kind, sessionID: sessionID,
                                 action: isBreak ? "round" : "break", primary: true, minWidth: 82, lockScreen: lockScreen)
                } else if !expired {
                    let title = context.state.running ? "Duraklat" : status(context) == "Mola hazır" ? "Molayı başlat" : status(context) == "Yeni tur hazır" ? "Yeni tur" : "Devam et"
                    islandButton(title, kind: kind, sessionID: sessionID,
                                 action: context.state.running ? "pause" : "resume", primary: true, minWidth: 76, lockScreen: lockScreen)
                }
                if context.state.countsDown && !expired && !ready {
                    ForEach([5, 10], id: \.self) { minutes in
                        if total + Double(minutes * 60) <= 480 * 60 {
                            islandButton("+\(minutes) dk", kind: kind, sessionID: sessionID,
                                         action: "plus\(minutes)", minWidth: 44, lockScreen: lockScreen)
                        }
                    }
                }
                islandButton("Bitir", kind: kind, sessionID: sessionID, action: "stop", stop: true, minWidth: 43, lockScreen: lockScreen)
            }
        }
    }

    var body: some WidgetConfiguration {
        ActivityConfiguration(for: StudyTimerActivityAttributes.self) { context in
            VStack(alignment: .leading, spacing: 8) {
                HStack(alignment: .center, spacing: 10) {
                    Image(systemName: icon(context))
                        .font(.system(size: 22, weight: .semibold))
                        .foregroundStyle(.cyan)
                        .frame(width: 28)
                    VStack(alignment: .leading, spacing: 3) {
                        Text("TercihAtlas · \(status(context))")
                            .font(.caption2.weight(.semibold))
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
                            .minimumScaleFactor(0.8)
                        Text(context.state.title)
                            .font(.system(size: 16, weight: .semibold))
                            .lineLimit(1)
                            .minimumScaleFactor(0.8)
                    }
                    Spacer(minLength: 8)
                    StudyTimerDigits(state: context.state, stale: context.isStale)
                        .font(.system(size: 27, weight: .bold, design: .rounded))
                        .multilineTextAlignment(.trailing)
                        .frame(maxWidth: 112, alignment: .trailing)
                }
                goalProgress(context)
                islandControls(context, lockScreen: true)
            }
            .padding(.horizontal, 14)
            .padding(.vertical, 11)
            .widgetURL(timerURL)
            .activityBackgroundTint(Color(red: 0.06, green: 0.09, blue: 0.15))
            .activitySystemActionForegroundColor(.white)
            .foregroundStyle(.white)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Label("TercihAtlas", systemImage: icon(context))
                        .font(.caption.weight(.semibold))
                        .foregroundStyle(.cyan)
                        .lineLimit(1)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    Text(status(context))
                        .font(.caption2.weight(.semibold))
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
                DynamicIslandExpandedRegion(.bottom) {
                  VStack(spacing: 5) {
                    HStack(alignment: .center) {
                        Text(context.state.title)
                            .font(.system(size: 15, weight: .semibold))
                            .lineLimit(1)
                        Spacer(minLength: 8)
                        StudyTimerDigits(state: context.state, stale: context.isStale)
                            .font(.system(size: 25, weight: .bold, design: .rounded))
                            .multilineTextAlignment(.trailing)
                            .frame(maxWidth: 115, alignment: .trailing)
                    }
                    goalProgress(context)
                    islandControls(context)
                  }
                  .padding(.bottom, 5)
                }
            } compactLeading: {
                Image(systemName: icon(context))
                    .foregroundStyle(.cyan)
            } compactTrailing: {
                StudyTimerDigits(state: context.state, stale: context.isStale)
                    .font(.system(size: 13, weight: .semibold, design: .rounded))
                    .multilineTextAlignment(.trailing)
                    .frame(width: 62, alignment: .trailing)
                    .foregroundStyle(.cyan)
            } minimal: {
                Image(systemName: icon(context))
                    .foregroundStyle(.cyan)
            }
            .widgetURL(timerURL)
            .keylineTint(.cyan)
        }
    }
}
