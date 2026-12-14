import WidgetKit
import SwiftUI

struct YksCountdownEntry: TimelineEntry {
    let date: Date
    let daysLeft: Int
    let progress: Double
    let nextMilestoneTitle: String
    let nextMilestoneDate: String
}

struct YksCountdownProvider: TimelineProvider {
    private static let istanbulTZ = TimeZone(identifier: "Europe/Istanbul") ?? .current

    private func makeDate(year: Int, month: Int, day: Int, hour: Int = 10, minute: Int = 15) -> Date {
        var comps = DateComponents()
        comps.timeZone = Self.istanbulTZ
        comps.year = year
        comps.month = month
        comps.day = day
        comps.hour = hour
        comps.minute = minute
        return Calendar(identifier: .gregorian).date(from: comps) ?? Date()
    }

    private func buildEntry(for now: Date) -> YksCountdownEntry {
        let cal = Calendar(identifier: .gregorian)
        let seasonStart = makeDate(year: 2026, month: 9, day: 1, hour: 0, minute: 0)
        let tytDate = makeDate(year: 2027, month: 6, day: 19, hour: 10, minute: 15)
        let appDate = makeDate(year: 2027, month: 2, day: 6, hour: 10, minute: 0)
        let prefDate = makeDate(year: 2027, month: 7, day: 27, hour: 10, minute: 0)

        let todayStart = cal.startOfDay(for: now)
        let examStart = cal.startOfDay(for: tytDate)
        let daysRaw = cal.dateComponents([.day], from: todayStart, to: examStart).day ?? 0
        let daysLeft = max(0, daysRaw)

        let totalSpan = max(1, tytDate.timeIntervalSince(seasonStart))
        let elapsed = max(0, now.timeIntervalSince(seasonStart))
        let progress = min(1.0, max(0.02, elapsed / totalSpan))

        let milestoneTitle: String
        let milestoneDate: String
        if now < appDate {
            milestoneTitle = "YKS Başvuru"
            milestoneDate = "Şubat 2027"
        } else if now < tytDate {
            milestoneTitle = "TYT & AYT"
            milestoneDate = "19–20 Haz"
        } else if now < prefDate {
            milestoneTitle = "Tercih Dönemi"
            milestoneDate = "Temmuz 2027"
        } else {
            milestoneTitle = "TercihAtlas"
            milestoneDate = "YKS 2027"
        }

        return YksCountdownEntry(
            date: now,
            daysLeft: daysLeft,
            progress: progress,
            nextMilestoneTitle: milestoneTitle,
            nextMilestoneDate: milestoneDate
        )
    }

    func placeholder(in context: Context) -> YksCountdownEntry {
        buildEntry(for: Date())
    }

    func getSnapshot(in context: Context, completion: @escaping (YksCountdownEntry) -> Void) {
        completion(buildEntry(for: Date()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<YksCountdownEntry>) -> Void) {
        let now = Date()
        let entry = buildEntry(for: now)
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = Self.istanbulTZ
        let nextMidnight = cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: now)) ?? now.addingTimeInterval(3600 * 6)
        completion(Timeline(entries: [entry], policy: .after(nextMidnight)))
    }
}

private struct SmallCountdownView: View {
    let entry: YksCountdownEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack(spacing: 6) {
                Image(systemName: "graduationcap.fill")
                    .font(.system(size: 13, weight: .bold))
                    .foregroundStyle(Color(red: 0.0, green: 0.478, blue: 1.0))
                Text("TercihAtlas")
                    .font(.system(size: 12.5, weight: .bold, design: .rounded))
                    .foregroundStyle(.primary)
                Spacer(minLength: 0)
            }

            Spacer(minLength: 2)

            VStack(alignment: .leading, spacing: 1) {
                Text("\(entry.daysLeft)")
                    .font(.system(size: 46, weight: .heavy, design: .rounded))
                    .monospacedDigit()
                    .foregroundStyle(.primary)
                    .minimumScaleFactor(0.75)
                    .lineLimit(1)
                Text(entry.daysLeft == 0 ? "SINAV GÜNÜ!" : "GÜN KALDI")
                    .font(.system(size: 10.5, weight: .bold, design: .rounded))
                    .tracking(0.8)
                    .foregroundStyle(Color(red: 0.0, green: 0.478, blue: 1.0))
            }

            Spacer(minLength: 2)

            VStack(alignment: .leading, spacing: 5) {
                GeometryReader { geo in
                    ZStack(alignment: .leading) {
                        Capsule()
                            .fill(Color.primary.opacity(0.1))
                            .frame(height: 5)
                        Capsule()
                            .fill(
                                LinearGradient(
                                    colors: [
                                        Color(red: 0.0, green: 0.478, blue: 1.0),
                                        Color(red: 0.345, green: 0.337, blue: 0.839)
                                    ],
                                    startPoint: .leading,
                                    endPoint: .trailing
                                )
                            )
                            .frame(width: max(8, geo.size.width * entry.progress), height: 5)
                    }
                }
                .frame(height: 5)

                HStack {
                    Text("YKS 2027")
                        .font(.system(size: 10.5, weight: .semibold))
                        .foregroundStyle(.secondary)
                    Spacer()
                    Text("19 Haz")
                        .font(.system(size: 10.5, weight: .semibold))
                        .foregroundStyle(.secondary)
                }
            }
        }
        .padding(14)
    }
}

private struct MediumCountdownView: View {
    let entry: YksCountdownEntry

    var body: some View {
        HStack(spacing: 14) {
            VStack(alignment: .leading, spacing: 4) {
                HStack(spacing: 6) {
                    Image(systemName: "graduationcap.fill")
                        .font(.system(size: 13, weight: .bold))
                        .foregroundStyle(Color(red: 0.0, green: 0.478, blue: 1.0))
                    Text("TercihAtlas")
                        .font(.system(size: 13, weight: .bold, design: .rounded))
                }

                Spacer(minLength: 0)

                Text("\(entry.daysLeft)")
                    .font(.system(size: 50, weight: .heavy, design: .rounded))
                    .monospacedDigit()
                    .foregroundStyle(.primary)
                    .minimumScaleFactor(0.75)
                    .lineLimit(1)

                Text(entry.daysLeft == 0 ? "SINAV GÜNÜ!" : "GÜN KALDI · YKS 2027")
                    .font(.system(size: 10, weight: .bold, design: .rounded))
                    .tracking(0.6)
                    .foregroundStyle(Color(red: 0.0, green: 0.478, blue: 1.0))
            }
            .frame(maxWidth: .infinity, alignment: .leading)

            Divider()
                .opacity(0.35)

            VStack(alignment: .leading, spacing: 8) {
                milestoneRow(icon: "calendar.badge.clock", title: "TYT Oturumu", detail: "19 Haziran 2027", tint: Color(red: 0.0, green: 0.478, blue: 1.0))
                milestoneRow(icon: "pencil.and.list.clipboard", title: "AYT & YDT", detail: "20 Haziran 2027", tint: Color(red: 0.345, green: 0.337, blue: 0.839))
                milestoneRow(icon: "checklist", title: "Tercih Dönemi", detail: "Temmuz 2027", tint: Color(red: 0.204, green: 0.78, blue: 0.349))

                HStack(spacing: 6) {
                    GeometryReader { geo in
                        ZStack(alignment: .leading) {
                            Capsule().fill(Color.primary.opacity(0.1)).frame(height: 5)
                            Capsule()
                                .fill(Color(red: 0.0, green: 0.478, blue: 1.0))
                                .frame(width: max(8, geo.size.width * entry.progress), height: 5)
                        }
                    }
                    .frame(height: 5)
                    Text("%\(Int((entry.progress * 100).rounded()))")
                        .font(.system(size: 10.5, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(.secondary)
                }
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .padding(15)
    }

    private func milestoneRow(icon: String, title: String, detail: String, tint: Color) -> some View {
        HStack(spacing: 7) {
            Image(systemName: icon)
                .font(.system(size: 12, weight: .semibold))
                .foregroundStyle(tint)
                .frame(width: 16)
            VStack(alignment: .leading, spacing: 0.5) {
                Text(title)
                    .font(.system(size: 11.5, weight: .semibold))
                    .foregroundStyle(.primary)
                    .lineLimit(1)
                Text(detail)
                    .font(.system(size: 10, weight: .medium))
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }
        }
    }
}

private struct LockCircularView: View {
    let entry: YksCountdownEntry

    var body: some View {
        Gauge(value: entry.progress) {
            Text("YKS")
                .font(.system(size: 9, weight: .bold))
        } currentValueLabel: {
            Text("\(entry.daysLeft)")
                .font(.system(size: 16, weight: .heavy, design: .rounded))
                .monospacedDigit()
        }
        .gaugeStyle(.accessoryCircular)
    }
}

private struct LockRectangularView: View {
    let entry: YksCountdownEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            HStack(spacing: 4) {
                Image(systemName: "graduationcap.fill")
                    .font(.system(size: 10, weight: .bold))
                Text("TercihAtlas · YKS 2027")
                    .font(.system(size: 11, weight: .semibold))
                    .lineLimit(1)
            }
            Text("\(entry.daysLeft) Gün Kaldı")
                .font(.system(size: 15, weight: .heavy, design: .rounded))
                .monospacedDigit()
            ProgressView(value: entry.progress)
                .progressViewStyle(.linear)
        }
    }
}

struct TercihAtlasWidgetEntryView: View {
    @Environment(\.widgetFamily) private var family
    let entry: YksCountdownEntry

    var body: some View {
        switch family {
        case .systemMedium:
            MediumCountdownView(entry: entry)
        case .accessoryCircular:
            LockCircularView(entry: entry)
        case .accessoryRectangular:
            LockRectangularView(entry: entry)
        default:
            SmallCountdownView(entry: entry)
        }
    }
}

private extension View {
    @ViewBuilder
    func tercihAtlasWidgetBackground() -> some View {
        if #available(iOS 17.0, *) {
            self.containerBackground(for: .widget) {
                LinearGradient(
                    colors: [
                        Color(UIColor.systemBackground),
                        Color(UIColor.secondarySystemBackground)
                    ],
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            }
        } else {
            self.background(Color(UIColor.systemBackground))
        }
    }
}

private extension WidgetConfiguration {
    func disableMarginsIfAvailable() -> some WidgetConfiguration {
        if #available(iOS 17.0, *) {
            return self.contentMarginsDisabled()
        } else {
            return self
        }
    }
}

struct TercihAtlasCountdownWidget: Widget {
    let kind: String = "TercihAtlasCountdownWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: YksCountdownProvider()) { entry in
            TercihAtlasWidgetEntryView(entry: entry)
                .tercihAtlasWidgetBackground()
        }
        .configurationDisplayName("YKS 2027 Geri Sayım")
        .description("YKS 2027’ye kalan gün sayısını ve sınav takvimini ana ekranında ve kilit ekranında takip et.")
        .supportedFamilies([
            .systemSmall,
            .systemMedium,
            .accessoryCircular,
            .accessoryRectangular
        ])
        .disableMarginsIfAvailable()
    }
}

@main
struct TercihAtlasWidgetBundle: WidgetBundle {
    var body: some Widget {
        TercihAtlasCountdownWidget()
    }
}
