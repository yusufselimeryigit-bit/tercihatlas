import WidgetKit
import SwiftUI
import AppIntents
import Security

// MARK: - Shared YKS 2027 Date & Schedule Engine

private enum YksSchedule {
    static let istanbulTZ = TimeZone(identifier: "Europe/Istanbul") ?? .current

    static func makeDate(year: Int, month: Int, day: Int, hour: Int = 10, minute: Int = 15) -> Date {
        var comps = DateComponents()
        comps.timeZone = istanbulTZ
        comps.year = year
        comps.month = month
        comps.day = day
        comps.hour = hour
        comps.minute = minute
        return Calendar(identifier: .gregorian).date(from: comps) ?? Date()
    }

    static var seasonStart: Date { makeDate(year: 2026, month: 9, day: 1, hour: 0, minute: 0) }
    static var appDate: Date { makeDate(year: 2027, month: 2, day: 6, hour: 10, minute: 0) }
    static var tytDate: Date { makeDate(year: 2027, month: 6, day: 19, hour: 10, minute: 15) }
    static var aytDate: Date { makeDate(year: 2027, month: 6, day: 20, hour: 10, minute: 15) }
    static var resultsDate: Date { makeDate(year: 2027, month: 7, day: 19, hour: 10, minute: 0) }
    static var prefDate: Date { makeDate(year: 2027, month: 7, day: 27, hour: 10, minute: 0) }

    static func daysBetween(_ from: Date, _ to: Date) -> Int {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = istanbulTZ
        let d1 = cal.startOfDay(for: from)
        let d2 = cal.startOfDay(for: to)
        return max(0, cal.dateComponents([.day], from: d1, to: d2).day ?? 0)
    }

    static func daysUntilYks(from now: Date = Date()) -> Int {
        daysBetween(now, tytDate)
    }

    static func seasonProgress(from now: Date = Date()) -> Double {
        let totalSpan = max(1, tytDate.timeIntervalSince(seasonStart))
        let elapsed = max(0, now.timeIntervalSince(seasonStart))
        return min(1.0, max(0.02, elapsed / totalSpan))
    }

    static func nextMidnight(after now: Date = Date()) -> Date {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = istanbulTZ
        return cal.date(byAdding: .day, value: 1, to: cal.startOfDay(for: now)) ?? now.addingTimeInterval(3600 * 6)
    }

    static let dailyQuotes: [String] = [
        "Bugün çözdüğün her soru, Haziran’daki rahatlığın.",
        "Küçük ama düzenli adımlar en büyük farkı yaratır.",
        "Yanlış yaptığın soru, sınavda kazanacağın netin habercisidir.",
        "Hedefin büyükse, disiplinli bir gün her şeyden değerlidir.",
        "Bir deneme daha, hayalindeki kampüse bir adım daha.",
        "Mükemmel günü bekleme; bugünü verimli kıl.",
        "Zorlandığın konu, seni rakiplerinden ayıracak konudur.",
        "Sıralamayı yetenek değil, istikrar belirler.",
        "Bugün masaya oturman bile yarınki zaferin yarısıdır.",
        "Odaklandığın 50 dakika, dağınık 3 saatten değerlidir.",
        "Kendine verdiğin sözü bugün de tut.",
        "Her tekrar, bilgiyi kalıcı hâle getirir.",
        "Süre yönetimi sınavın gizli anahtarıdır.",
        "Eksik konuyu kapatmak, +2 netten fazlasıdır.",
        "Büyük hedefler sessiz ve kararlı çalışmayla gelir.",
        "Bugünkü emeğin, tercih haftasındaki özgüvenin olacak.",
        "Yavaş ilerlemekten korkma; durmaktan kaçın.",
        "Deneme analizini yapmadan masadan kalkma.",
        "Bir yılın emeği, her gün atılan sağlam adımlarda gizli.",
        "Zihnini sakin tut, planına sadık kal.",
        "Bugün +1 net daha koyabilecek bir konu bitir.",
        "Başarı, herkesin yorulduğu yerde devam edebilmektir.",
        "Hedefini her gün gör, rotanı hiç kaybetme.",
        "Önce en zor dersi hallet; günün geri kalanı kolaylaşsın."
    ]

    static func quoteForDay(_ date: Date = Date()) -> String {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = istanbulTZ
        let dayOfYear = cal.ordinality(of: .day, in: .year, for: date) ?? 1
        return dailyQuotes[(dayOfYear - 1) % dailyQuotes.count]
    }

    struct MilestoneItem: Identifiable {
        let id: String
        let icon: String
        let title: String
        let dateLabel: String
        let targetDate: Date
        let tint: Color
    }

    static var milestones: [MilestoneItem] {
        [
            MilestoneItem(id: "app", icon: "doc.text.fill", title: "YKS Başvuruları", dateLabel: "Şubat 2027", targetDate: appDate, tint: Color(red: 0.345, green: 0.337, blue: 0.839)),
            MilestoneItem(id: "tyt", icon: "calendar.badge.clock", title: "TYT Oturumu", dateLabel: "19 Haz 2027", targetDate: tytDate, tint: Color(red: 0.0, green: 0.478, blue: 1.0)),
            MilestoneItem(id: "ayt", icon: "pencil.and.list.clipboard", title: "AYT & YDT", dateLabel: "20 Haz 2027", targetDate: aytDate, tint: Color(red: 0.686, green: 0.322, blue: 0.871)),
            MilestoneItem(id: "res", icon: "sparkles", title: "Sonuç Açıklama", dateLabel: "19 Tem 2027", targetDate: resultsDate, tint: Color(red: 1.0, green: 0.584, blue: 0.0)),
            MilestoneItem(id: "pref", icon: "checklist", title: "Tercih Dönemi", dateLabel: "27 Tem 2027", targetDate: prefDate, tint: Color(red: 0.204, green: 0.78, blue: 0.349))
        ]
    }
}

private enum DeepLink {
    static let home = URL(string: "tercihatlas://open?tab=preferences")!
    static let osym = URL(string: "tercihatlas://open?tab=osym")!
    static let calculator = URL(string: "tercihatlas://open?tab=calculator")!
    static let progression = URL(string: "tercihatlas://open?tab=progression")!
    static let timer = URL(string: "tercihatlas://open?tab=timer")!
    static let map = URL(string: "tercihatlas://open?tab=map")!
    static let timeline = URL(string: "tercihatlas://open?tab=timeline")!
}

// MARK: - Shared Styling Helpers

private extension View {
    @ViewBuilder
    func tercihAtlasWidgetBackground(accentTint: Color? = nil) -> some View {
        if #available(iOS 17.0, *) {
            self.containerBackground(for: .widget) {
                ZStack {
                    LinearGradient(
                        colors: [
                            Color(UIColor.systemBackground),
                            Color(UIColor.secondarySystemBackground)
                        ],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    )
                    if let accentTint {
                        RadialGradient(
                            colors: [accentTint.opacity(0.14), Color.clear],
                            center: .topTrailing,
                            startRadius: 8,
                            endRadius: 190
                        )
                    }
                }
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

// ============================================================================
// WIDGET 1: YKS 2027 Geri Sayım (Small, Medium, Lock Screen Circular/Rect/Inline)
// ============================================================================

struct YksCountdownEntry: TimelineEntry {
    let date: Date
    let daysLeft: Int
    let progress: Double
    let nextMilestoneTitle: String
    let nextMilestoneDate: String
}

struct YksCountdownProvider: TimelineProvider {
    private func buildEntry(for now: Date) -> YksCountdownEntry {
        let daysLeft = YksSchedule.daysUntilYks(from: now)
        let progress = YksSchedule.seasonProgress(from: now)

        let milestoneTitle: String
        let milestoneDate: String
        if now < YksSchedule.appDate {
            milestoneTitle = "YKS Başvuru"
            milestoneDate = "Şubat 2027"
        } else if now < YksSchedule.tytDate {
            milestoneTitle = "TYT & AYT"
            milestoneDate = "19–20 Haz"
        } else if now < YksSchedule.prefDate {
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

    func placeholder(in context: Context) -> YksCountdownEntry { buildEntry(for: Date()) }
    func getSnapshot(in context: Context, completion: @escaping (YksCountdownEntry) -> Void) { completion(buildEntry(for: Date())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<YksCountdownEntry>) -> Void) {
        let now = Date()
        completion(Timeline(entries: [buildEntry(for: now)], policy: .after(YksSchedule.nextMidnight(after: now))))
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
                        Capsule().fill(Color.primary.opacity(0.1)).frame(height: 5)
                        Capsule()
                            .fill(
                                LinearGradient(
                                    colors: [Color(red: 0.0, green: 0.478, blue: 1.0), Color(red: 0.345, green: 0.337, blue: 0.839)],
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

            Divider().opacity(0.35)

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

private struct LockInlineView: View {
    let entry: YksCountdownEntry

    var body: some View {
        Label("YKS 2027 · \(entry.daysLeft) gün kaldı", systemImage: "graduationcap.fill")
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
        case .accessoryInline:
            LockInlineView(entry: entry)
        default:
            SmallCountdownView(entry: entry)
        }
    }
}

struct TercihAtlasCountdownWidget: Widget {
    let kind: String = "TercihAtlasCountdownWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: YksCountdownProvider()) { entry in
            TercihAtlasWidgetEntryView(entry: entry)
                .widgetURL(DeepLink.timeline)
                .tercihAtlasWidgetBackground(accentTint: Color(red: 0.0, green: 0.478, blue: 1.0))
        }
        .configurationDisplayName("YKS 2027 Geri Sayım")
        .description("YKS 2027’ye kalan gün sayısını ve sınav takvimini ana ekranında ve kilit ekranında takip et.")
        .supportedFamilies([
            .systemSmall,
            .systemMedium,
            .accessoryCircular,
            .accessoryRectangular,
            .accessoryInline
        ])
        .disableMarginsIfAvailable()
    }
}

// ============================================================================
// WIDGET 2: Hedefim 2027 & Günlük Motivasyon (Configurable via Long-Press!)
// ============================================================================

@available(iOS 17.0, *)
enum ScoreTypeOption: String, AppEnum {
    case ea = "EA"
    case say = "SAY"
    case soz = "SÖZ"
    case dil = "DİL"
    case tyt = "TYT"

    static var typeDisplayRepresentation: TypeDisplayRepresentation {
        TypeDisplayRepresentation(name: "Puan Türü")
    }

    static var caseDisplayRepresentations: [ScoreTypeOption: DisplayRepresentation] {
        [
            .ea: "EA (Eşit Ağırlık)",
            .say: "SAY (Sayısal)",
            .soz: "SÖZ (Sözel)",
            .dil: "DİL (Yabancı Dil)",
            .tyt: "TYT (Ön Lisans)"
        ]
    }
}

@available(iOS 17.0, *)
struct TargetGoalConfigIntent: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "Hedef Üniversite Ayarları"
    static var description = IntentDescription("Ana ekranında görmek istediğin hedef üniversite, bölüm ve sıralamayı özelleştir.")

    @Parameter(title: "Hedef Üniversite", default: "Boğaziçi Üniversitesi")
    var university: String

    @Parameter(title: "Hedef Bölüm", default: "İşletme (İngilizce)")
    var department: String

    @Parameter(title: "Hedef Sıralama", default: "İlk 5.000")
    var targetRankText: String

    @Parameter(title: "Puan Türü", default: .ea)
    var scoreType: ScoreTypeOption
}

struct TargetGoalEntry: TimelineEntry {
    let date: Date
    let university: String
    let department: String
    let targetRankText: String
    let scoreType: String
    let daysLeft: Int
    let quote: String
}

@available(iOS 17.0, *)
struct TargetGoalProvider: AppIntentTimelineProvider {
    func placeholder(in context: Context) -> TargetGoalEntry {
        TargetGoalEntry(
            date: Date(),
            university: "Boğaziçi Üniversitesi",
            department: "İşletme (İngilizce)",
            targetRankText: "İlk 5.000",
            scoreType: "EA",
            daysLeft: YksSchedule.daysUntilYks(),
            quote: YksSchedule.quoteForDay()
        )
    }

    func snapshot(for configuration: TargetGoalConfigIntent, in context: Context) async -> TargetGoalEntry {
        buildEntry(for: configuration, now: Date())
    }

    func timeline(for configuration: TargetGoalConfigIntent, in context: Context) async -> Timeline<TargetGoalEntry> {
        let now = Date()
        return Timeline(entries: [buildEntry(for: configuration, now: now)], policy: .after(YksSchedule.nextMidnight(after: now)))
    }

    private func buildEntry(for cfg: TargetGoalConfigIntent, now: Date) -> TargetGoalEntry {
        let uni = cfg.university.trimmingCharacters(in: .whitespacesAndNewlines)
        let dept = cfg.department.trimmingCharacters(in: .whitespacesAndNewlines)
        let rank = cfg.targetRankText.trimmingCharacters(in: .whitespacesAndNewlines)
        return TargetGoalEntry(
            date: now,
            university: uni.isEmpty ? "Hedef Üniversiten" : uni,
            department: dept.isEmpty ? "Hedef Bölümün" : dept,
            targetRankText: rank.isEmpty ? "YKS 2027" : rank,
            scoreType: cfg.scoreType.rawValue,
            daysLeft: YksSchedule.daysUntilYks(from: now),
            quote: YksSchedule.quoteForDay(now)
        )
    }
}

private struct TargetGoalWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: TargetGoalEntry

    private let accentBlue = Color(red: 0.0, green: 0.478, blue: 1.0)
    private let accentIndigo = Color(red: 0.345, green: 0.337, blue: 0.839)

    var body: some View {
        switch family {
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 2.5) {
                HStack(spacing: 4) {
                    Image(systemName: "flag.fill")
                        .font(.system(size: 9.5, weight: .bold))
                    Text("HEDEF · \(entry.scoreType)")
                        .font(.system(size: 10, weight: .bold))
                    Spacer(minLength: 0)
                    Text("\(entry.daysLeft)g")
                        .font(.system(size: 10, weight: .bold, design: .rounded))
                        .monospacedDigit()
                }
                Text(entry.department)
                    .font(.system(size: 13.5, weight: .bold))
                    .lineLimit(1)
                Text("\(entry.university) · \(entry.targetRankText)")
                    .font(.system(size: 11, weight: .medium))
                    .foregroundStyle(.secondary)
                    .lineLimit(1)
            }

        case .systemMedium:
            VStack(alignment: .leading, spacing: 8) {
                HStack(spacing: 6) {
                    Image(systemName: "flag.fill")
                        .font(.system(size: 11.5, weight: .bold))
                        .foregroundStyle(accentBlue)
                    Text("HEDEFİM 2027")
                        .font(.system(size: 10.5, weight: .bold, design: .rounded))
                        .tracking(0.6)
                        .foregroundStyle(accentBlue)

                    Text(entry.scoreType)
                        .font(.system(size: 10, weight: .bold, design: .rounded))
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(accentBlue.opacity(0.14), in: Capsule())
                        .foregroundStyle(accentBlue)

                    Spacer(minLength: 0)

                    Text("\(entry.daysLeft)g kaldı")
                        .font(.system(size: 11, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(.secondary)
                }

                HStack(alignment: .center, spacing: 10) {
                    RoundedRectangle(cornerRadius: 3)
                        .fill(LinearGradient(colors: [accentBlue, accentIndigo], startPoint: .top, endPoint: .bottom))
                        .frame(width: 4, height: 42)

                    VStack(alignment: .leading, spacing: 2) {
                        Text(entry.department)
                            .font(.system(size: 16, weight: .bold, design: .rounded))
                            .foregroundStyle(.primary)
                            .lineLimit(1)
                        Text(entry.university)
                            .font(.system(size: 12.5, weight: .semibold))
                            .foregroundStyle(.secondary)
                            .lineLimit(1)
                    }

                    Spacer(minLength: 4)

                    Text(entry.targetRankText)
                        .font(.system(size: 11.5, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .padding(.horizontal, 9)
                        .padding(.vertical, 5)
                        .background(Color.primary.opacity(0.07), in: Capsule())
                        .foregroundStyle(.primary)
                }

                Spacer(minLength: 0)

                HStack(spacing: 6) {
                    Image(systemName: "sparkles")
                        .font(.system(size: 10.5, weight: .semibold))
                        .foregroundStyle(accentIndigo)
                    Text(entry.quote)
                        .font(.system(size: 11.5, weight: .medium))
                        .foregroundStyle(.secondary)
                        .lineLimit(2)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 7)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.primary.opacity(0.05), in: RoundedRectangle(cornerRadius: 11, style: .continuous))
            }
            .padding(14)

        default:
            VStack(alignment: .leading, spacing: 6) {
                HStack {
                    Text(entry.scoreType)
                        .font(.system(size: 10, weight: .bold, design: .rounded))
                        .padding(.horizontal, 7)
                        .padding(.vertical, 2.5)
                        .background(accentBlue.opacity(0.15), in: Capsule())
                        .foregroundStyle(accentBlue)
                    Spacer()
                    Text("\(entry.daysLeft)g")
                        .font(.system(size: 11, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(.secondary)
                }

                Spacer(minLength: 2)

                Text(entry.department)
                    .font(.system(size: 15, weight: .bold, design: .rounded))
                    .foregroundStyle(.primary)
                    .lineLimit(2)
                    .minimumScaleFactor(0.85)

                Text(entry.university)
                    .font(.system(size: 11.5, weight: .semibold))
                    .foregroundStyle(.secondary)
                    .lineLimit(2)

                Spacer(minLength: 2)

                HStack(spacing: 4) {
                    Image(systemName: "target")
                        .font(.system(size: 10.5, weight: .bold))
                        .foregroundStyle(accentBlue)
                    Text(entry.targetRankText)
                        .font(.system(size: 11, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(.primary)
                        .lineLimit(1)
                }
            }
            .padding(14)
        }
    }
}

@available(iOS 17.0, *)
struct TercihAtlasTargetGoalWidget: Widget {
    let kind: String = "TercihAtlasTargetGoalWidget"

    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: TargetGoalConfigIntent.self, provider: TargetGoalProvider()) { entry in
            TargetGoalWidgetView(entry: entry)
                .widgetURL(DeepLink.home)
                .tercihAtlasWidgetBackground(accentTint: Color(red: 0.345, green: 0.337, blue: 0.839))
        }
        .configurationDisplayName("Hedef Üniversite & Motivasyon")
        .description("Hedef bölümünü ve günlük YKS motivasyonunu ana ekranında taşı. Değiştirmek için widget’a basılı tutup Düzenle’ye dokun.")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryRectangular])
        .disableMarginsIfAvailable()
    }
}

// ============================================================================
// WIDGET 3: Günlük Çalışma Halkaları (Interactive Apple Fitness Rings iOS 17+!)
// ============================================================================

private enum StudyRingsStore {
    private static let dayKey = "ta_widget_rings_day_v1"
    private static let weekKey = "ta_widget_rings_week_v1"
    private static let questionsKey = "ta_widget_rings_questions_v1"
    private static let sessionsKey = "ta_widget_rings_sessions_v1"
    private static let examsKey = "ta_widget_rings_exams_v1"

    static let questionsGoal = 100
    static let sessionsGoal = 4
    static let examsGoal = 3

    struct Snapshot {
        let questions: Int
        let sessions: Int
        let exams: Int

        var questionsRatio: Double { min(1.0, Double(questions) / Double(questionsGoal)) }
        var sessionsRatio: Double { min(1.0, Double(sessions) / Double(sessionsGoal)) }
        var examsRatio: Double { min(1.0, Double(exams) / Double(examsGoal)) }
    }

    private static func todayStamp(_ now: Date = Date()) -> String {
        let f = DateFormatter()
        f.calendar = Calendar(identifier: .gregorian)
        f.timeZone = YksSchedule.istanbulTZ
        f.dateFormat = "yyyy-MM-dd"
        return f.string(from: now)
    }

    private static func weekStamp(_ now: Date = Date()) -> String {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = YksSchedule.istanbulTZ
        let year = cal.component(.yearForWeekOfYear, from: now)
        let week = cal.component(.weekOfYear, from: now)
        return "\(year)-W\(week)"
    }

    static func load(now: Date = Date()) -> Snapshot {
        let ud = UserDefaults.standard
        let curDay = todayStamp(now)
        let curWeek = weekStamp(now)

        if ud.string(forKey: dayKey) != curDay {
            ud.set(curDay, forKey: dayKey)
            ud.set(0, forKey: questionsKey)
            ud.set(0, forKey: sessionsKey)
        }
        if ud.string(forKey: weekKey) != curWeek {
            ud.set(curWeek, forKey: weekKey)
            ud.set(0, forKey: examsKey)
        }

        return Snapshot(
            questions: max(0, ud.integer(forKey: questionsKey)),
            sessions: max(0, ud.integer(forKey: sessionsKey)),
            exams: max(0, ud.integer(forKey: examsKey))
        )
    }

    static func addQuestions(_ delta: Int) {
        let cur = load()
        UserDefaults.standard.set(min(500, cur.questions + delta), forKey: questionsKey)
    }

    static func addSession(_ delta: Int) {
        let cur = load()
        UserDefaults.standard.set(min(16, cur.sessions + delta), forKey: sessionsKey)
    }

    static func addExam(_ delta: Int) {
        let cur = load()
        UserDefaults.standard.set(min(14, cur.exams + delta), forKey: examsKey)
    }

    static func resetToday() {
        let ud = UserDefaults.standard
        ud.set(todayStamp(), forKey: dayKey)
        ud.set(0, forKey: questionsKey)
        ud.set(0, forKey: sessionsKey)
        ud.set(0, forKey: examsKey)
    }
}

@available(iOS 17.0, *)
struct LogQuestionsIntent: AppIntent {
    static var title: LocalizedStringResource = "+20 Soru Ekle"
    func perform() async throws -> some IntentResult {
        StudyRingsStore.addQuestions(20)
        return .result()
    }
}

@available(iOS 17.0, *)
struct LogStudySessionIntent: AppIntent {
    static var title: LocalizedStringResource = "+1 Etüt Ekle"
    func perform() async throws -> some IntentResult {
        StudyRingsStore.addSession(1)
        return .result()
    }
}

@available(iOS 17.0, *)
struct LogMockExamIntent: AppIntent {
    static var title: LocalizedStringResource = "+1 Deneme Ekle"
    func perform() async throws -> some IntentResult {
        StudyRingsStore.addExam(1)
        return .result()
    }
}

@available(iOS 17.0, *)
struct ResetStudyRingsIntent: AppIntent {
    static var title: LocalizedStringResource = "Halkaları Sıfırla"
    func perform() async throws -> some IntentResult {
        StudyRingsStore.resetToday()
        return .result()
    }
}

struct StudyRingsEntry: TimelineEntry {
    let date: Date
    let questions: Int
    let sessions: Int
    let exams: Int
    let questionsRatio: Double
    let sessionsRatio: Double
    let examsRatio: Double
}

struct StudyRingsProvider: TimelineProvider {
    private func buildEntry(for now: Date) -> StudyRingsEntry {
        let s = StudyRingsStore.load(now: now)
        return StudyRingsEntry(
            date: now,
            questions: s.questions,
            sessions: s.sessions,
            exams: s.exams,
            questionsRatio: s.questionsRatio,
            sessionsRatio: s.sessionsRatio,
            examsRatio: s.examsRatio
        )
    }

    func placeholder(in context: Context) -> StudyRingsEntry {
        StudyRingsEntry(date: Date(), questions: 60, sessions: 3, exams: 2, questionsRatio: 0.6, sessionsRatio: 0.75, examsRatio: 0.67)
    }

    func getSnapshot(in context: Context, completion: @escaping (StudyRingsEntry) -> Void) {
        completion(buildEntry(for: Date()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<StudyRingsEntry>) -> Void) {
        let now = Date()
        completion(Timeline(entries: [buildEntry(for: now)], policy: .after(YksSchedule.nextMidnight(after: now))))
    }
}

private struct ActivityRingsGraphic: View {
    let outerRatio: Double
    let middleRatio: Double
    let innerRatio: Double
    let size: CGFloat

    private let pink = Color(red: 0.98, green: 0.067, blue: 0.31)
    private let green = Color(red: 0.204, green: 0.78, blue: 0.349)
    private let blue = Color(red: 0.0, green: 0.478, blue: 1.0)

    var body: some View {
        let lw = size * 0.105
        ZStack {
            ringLayer(ratio: outerRatio, color: pink, diameter: size, lineWidth: lw)
            ringLayer(ratio: middleRatio, color: green, diameter: size - lw * 2.45, lineWidth: lw)
            ringLayer(ratio: innerRatio, color: blue, diameter: size - lw * 4.9, lineWidth: lw)
        }
        .frame(width: size, height: size)
    }

    private func ringLayer(ratio: Double, color: Color, diameter: CGFloat, lineWidth: CGFloat) -> some View {
        ZStack {
            Circle()
                .stroke(color.opacity(0.18), lineWidth: lineWidth)
            if ratio > 0 {
                Circle()
                    .trim(from: 0, to: max(0.04, min(1.0, ratio)))
                    .stroke(color, style: StrokeStyle(lineWidth: lineWidth, lineCap: .round))
                    .rotationEffect(.degrees(-90))
            }
        }
        .frame(width: diameter, height: diameter)
    }
}

private struct StudyRingsWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: StudyRingsEntry

    private let pink = Color(red: 0.98, green: 0.067, blue: 0.31)
    private let green = Color(red: 0.204, green: 0.78, blue: 0.349)
    private let blue = Color(red: 0.0, green: 0.478, blue: 1.0)

    var body: some View {
        if family == .systemMedium {
            HStack(spacing: 14) {
                VStack(spacing: 6) {
                    ActivityRingsGraphic(
                        outerRatio: entry.questionsRatio,
                        middleRatio: entry.sessionsRatio,
                        innerRatio: entry.examsRatio,
                        size: 94
                    )
                    Text("Çalışma Halkaları")
                        .font(.system(size: 10.5, weight: .bold, design: .rounded))
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
                .frame(width: 108)

                VStack(alignment: .leading, spacing: 7) {
                    HStack {
                        ringStat(label: "Soru", value: "\(entry.questions)/\(StudyRingsStore.questionsGoal)", color: pink)
                        Spacer(minLength: 4)
                        ringStat(label: "Etüt", value: "\(entry.sessions)/\(StudyRingsStore.sessionsGoal)", color: green)
                        Spacer(minLength: 4)
                        ringStat(label: "Deneme", value: "\(entry.exams)/\(StudyRingsStore.examsGoal)", color: blue)
                    }

                    if #available(iOS 17.0, *) {
                        HStack(spacing: 6) {
                            Button(intent: LogQuestionsIntent()) {
                                Text("+20 Soru")
                                    .font(.system(size: 11, weight: .bold, design: .rounded))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 7)
                                    .background(pink.opacity(0.15), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                                    .foregroundStyle(pink)
                            }
                            .buttonStyle(.plain)

                            Button(intent: LogStudySessionIntent()) {
                                Text("+1 Etüt")
                                    .font(.system(size: 11, weight: .bold, design: .rounded))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 7)
                                    .background(green.opacity(0.15), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                                    .foregroundStyle(green)
                            }
                            .buttonStyle(.plain)
                        }

                        HStack(spacing: 6) {
                            Button(intent: LogMockExamIntent()) {
                                Text("+1 Haftalık Deneme")
                                    .font(.system(size: 11, weight: .bold, design: .rounded))
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, 6.5)
                                    .background(blue.opacity(0.14), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                                    .foregroundStyle(blue)
                            }
                            .buttonStyle(.plain)

                            Button(intent: ResetStudyRingsIntent()) {
                                Image(systemName: "arrow.counterclockwise")
                                    .font(.system(size: 11, weight: .bold))
                                    .frame(width: 30, height: 28)
                                    .background(Color.primary.opacity(0.07), in: RoundedRectangle(cornerRadius: 10, style: .continuous))
                                    .foregroundStyle(.secondary)
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .frame(maxWidth: .infinity)
            }
            .padding(14)
        } else {
            VStack(spacing: 8) {
                HStack {
                    Text("YKS Halkaları")
                        .font(.system(size: 11, weight: .bold, design: .rounded))
                        .foregroundStyle(.primary)
                    Spacer()
                    Image(systemName: "flame.fill")
                        .font(.system(size: 11, weight: .bold))
                        .foregroundStyle(pink)
                }

                ActivityRingsGraphic(
                    outerRatio: entry.questionsRatio,
                    middleRatio: entry.sessionsRatio,
                    innerRatio: entry.examsRatio,
                    size: 76
                )

                HStack(spacing: 8) {
                    miniLegend(val: "\(entry.questions)", color: pink)
                    miniLegend(val: "\(entry.sessions)e", color: green)
                    miniLegend(val: "\(entry.exams)d", color: blue)
                }
            }
            .padding(13)
        }
    }

    private func ringStat(label: String, value: String, color: Color) -> some View {
        VStack(alignment: .leading, spacing: 1) {
            Text(label)
                .font(.system(size: 9.5, weight: .semibold))
                .foregroundStyle(.secondary)
            Text(value)
                .font(.system(size: 13.5, weight: .heavy, design: .rounded))
                .monospacedDigit()
                .foregroundStyle(color)
                .lineLimit(1)
                .minimumScaleFactor(0.8)
        }
    }

    private func miniLegend(val: String, color: Color) -> some View {
        HStack(spacing: 3) {
            Circle().fill(color).frame(width: 6, height: 6)
            Text(val)
                .font(.system(size: 11, weight: .bold, design: .rounded))
                .monospacedDigit()
                .foregroundStyle(.primary)
        }
    }
}

struct TercihAtlasStudyRingsWidget: Widget {
    let kind: String = "TercihAtlasStudyRingsWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: StudyRingsProvider()) { entry in
            StudyRingsWidgetView(entry: entry)
                .widgetURL(DeepLink.progression)
                .tercihAtlasWidgetBackground(accentTint: Color(red: 0.98, green: 0.067, blue: 0.31))
        }
        .configurationDisplayName("Günlük Çalışma Halkaları")
        .description("Ana ekranından çıkmadan +20 Soru, +1 Etüt ve +1 Deneme ekleyip Apple Watch tarzı YKS halkalarını kapat.")
        .supportedFamilies([.systemSmall, .systemMedium])
        .disableMarginsIfAvailable()
    }
}

// ============================================================================
// WIDGET 4: Hızlı Araçlar & YKS 2027 Resmî Takvim (Small, Medium, Large)
// ============================================================================

struct QuickToolsEntry: TimelineEntry {
    let date: Date
    let daysLeft: Int
}

struct QuickToolsProvider: TimelineProvider {
    func placeholder(in context: Context) -> QuickToolsEntry { QuickToolsEntry(date: Date(), daysLeft: YksSchedule.daysUntilYks()) }
    func getSnapshot(in context: Context, completion: @escaping (QuickToolsEntry) -> Void) { completion(QuickToolsEntry(date: Date(), daysLeft: YksSchedule.daysUntilYks())) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<QuickToolsEntry>) -> Void) {
        let now = Date()
        completion(Timeline(entries: [QuickToolsEntry(date: now, daysLeft: YksSchedule.daysUntilYks(from: now))], policy: .after(YksSchedule.nextMidnight(after: now))))
    }
}

private struct QuickToolsWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: QuickToolsEntry

    private let blue = Color(red: 0.0, green: 0.478, blue: 1.0)
    private let orange = Color(red: 1.0, green: 0.584, blue: 0.0)
    private let green = Color(red: 0.204, green: 0.78, blue: 0.349)
    private let indigo = Color(red: 0.345, green: 0.337, blue: 0.839)

    var body: some View {
        switch family {
        case .systemLarge:
            VStack(alignment: .leading, spacing: 11) {
                HStack {
                    HStack(spacing: 6) {
                        Image(systemName: "calendar")
                            .font(.system(size: 13, weight: .bold))
                            .foregroundStyle(blue)
                        Text("YKS 2027 Takvimi")
                            .font(.system(size: 15, weight: .bold, design: .rounded))
                    }
                    Spacer()
                    Text("\(entry.daysLeft) gün kaldı")
                        .font(.system(size: 11.5, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .padding(.horizontal, 9)
                        .padding(.vertical, 4)
                        .background(blue.opacity(0.14), in: Capsule())
                        .foregroundStyle(blue)
                }

                VStack(spacing: 8) {
                    ForEach(YksSchedule.milestones) { item in
                        let rem = YksSchedule.daysBetween(entry.date, item.targetDate)
                        HStack(spacing: 10) {
                            Image(systemName: item.icon)
                                .font(.system(size: 13, weight: .semibold))
                                .foregroundStyle(.white)
                                .frame(width: 28, height: 28)
                                .background(item.tint, in: RoundedRectangle(cornerRadius: 8, style: .continuous))

                            VStack(alignment: .leading, spacing: 1) {
                                Text(item.title)
                                    .font(.system(size: 13, weight: .semibold))
                                    .foregroundStyle(.primary)
                                Text(item.dateLabel)
                                    .font(.system(size: 11, weight: .medium))
                                    .foregroundStyle(.secondary)
                            }

                            Spacer()

                            Text(rem == 0 ? "Bugün" : "\(rem) gün")
                                .font(.system(size: 12, weight: .bold, design: .rounded))
                                .monospacedDigit()
                                .foregroundStyle(item.tint)
                        }
                        .padding(.horizontal, 10)
                        .padding(.vertical, 6)
                        .background(Color.primary.opacity(0.045), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                    }
                }

                Spacer(minLength: 0)

                HStack(spacing: 8) {
                    compactLinkPill(title: "Puan", icon: "function", color: orange, url: DeepLink.calculator)
                    compactLinkPill(title: "Sayaç", icon: "timer", color: blue, url: DeepLink.timer)
                    compactLinkPill(title: "Fiş", icon: "list.number", color: green, url: DeepLink.osym)
                    compactLinkPill(title: "Harita", icon: "map.fill", color: indigo, url: DeepLink.map)
                }
            }
            .padding(16)

        case .systemMedium:
            VStack(alignment: .leading, spacing: 10) {
                HStack {
                    HStack(spacing: 6) {
                        Image(systemName: "graduationcap.fill")
                            .font(.system(size: 12.5, weight: .bold))
                            .foregroundStyle(blue)
                        Text("TercihAtlas · Hızlı Başlat")
                            .font(.system(size: 12.5, weight: .bold, design: .rounded))
                    }
                    Spacer()
                    Text("\(entry.daysLeft)g YKS")
                        .font(.system(size: 11, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(.secondary)
                }

                LazyVGrid(columns: [GridItem(.flexible(), spacing: 8), GridItem(.flexible(), spacing: 8)], spacing: 8) {
                    toolTile(title: "Puan Hesapla", subtitle: "16 ders + OBP", icon: "function", color: orange, url: DeepLink.calculator)
                    toolTile(title: "Sınav Sayacı", subtitle: "TYT · AYT · Odak", icon: "timer", color: blue, url: DeepLink.timer)
                    toolTile(title: "ÖSYM Fişi", subtitle: "24’lü AİS Asistanı", icon: "list.number", color: green, url: DeepLink.osym)
                    toolTile(title: "81 İl Harita", subtitle: "Taban & Maliyet", icon: "map.fill", color: indigo, url: DeepLink.map)
                }
            }
            .padding(14)

        default:
            VStack(spacing: 8) {
                HStack {
                    Text("Hızlı Başlat")
                        .font(.system(size: 11, weight: .bold, design: .rounded))
                    Spacer()
                    Text("\(entry.daysLeft)g")
                        .font(.system(size: 10.5, weight: .bold, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(blue)
                }

                LazyVGrid(columns: [GridItem(.flexible(), spacing: 7), GridItem(.flexible(), spacing: 7)], spacing: 7) {
                    smallTile(title: "Puan", icon: "function", color: orange, url: DeepLink.calculator)
                    smallTile(title: "Sayaç", icon: "timer", color: blue, url: DeepLink.timer)
                    smallTile(title: "Fiş", icon: "list.number", color: green, url: DeepLink.osym)
                    smallTile(title: "Harita", icon: "map.fill", color: indigo, url: DeepLink.map)
                }
            }
            .padding(13)
        }
    }

    private func toolTile(title: String, subtitle: String, icon: String, color: Color, url: URL) -> some View {
        Link(destination: url) {
            HStack(spacing: 9) {
                Image(systemName: icon)
                    .font(.system(size: 14, weight: .bold))
                    .foregroundStyle(.white)
                    .frame(width: 30, height: 30)
                    .background(color, in: RoundedRectangle(cornerRadius: 9, style: .continuous))
                VStack(alignment: .leading, spacing: 1) {
                    Text(title)
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(.primary)
                        .lineLimit(1)
                    Text(subtitle)
                        .font(.system(size: 9.5, weight: .medium))
                        .foregroundStyle(.secondary)
                        .lineLimit(1)
                }
                Spacer(minLength: 0)
            }
            .padding(.horizontal, 9)
            .padding(.vertical, 8)
            .background(Color.primary.opacity(0.055), in: RoundedRectangle(cornerRadius: 13, style: .continuous))
        }
    }

    private func smallTile(title: String, icon: String, color: Color, url: URL) -> some View {
        Link(destination: url) {
            VStack(spacing: 3) {
                Image(systemName: icon)
                    .font(.system(size: 14, weight: .bold))
                    .foregroundStyle(color)
                Text(title)
                    .font(.system(size: 10, weight: .bold, design: .rounded))
                    .foregroundStyle(.primary)
            }
            .frame(maxWidth: .infinity, minHeight: 46)
            .background(color.opacity(0.12), in: RoundedRectangle(cornerRadius: 12, style: .continuous))
        }
    }

    private func compactLinkPill(title: String, icon: String, color: Color, url: URL) -> some View {
        Link(destination: url) {
            HStack(spacing: 4) {
                Image(systemName: icon)
                    .font(.system(size: 11, weight: .bold))
                Text(title)
                    .font(.system(size: 11, weight: .bold, design: .rounded))
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 8)
            .background(color.opacity(0.14), in: RoundedRectangle(cornerRadius: 11, style: .continuous))
            .foregroundStyle(color)
        }
    }
}

struct TercihAtlasQuickToolsWidget: Widget {
    let kind: String = "TercihAtlasQuickToolsWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: QuickToolsProvider()) { entry in
            QuickToolsWidgetView(entry: entry)
                .tercihAtlasWidgetBackground(accentTint: Color(red: 0.204, green: 0.78, blue: 0.349))
        }
        .configurationDisplayName("Hızlı Araçlar & Sınav Takvimi")
        .description("Puan Hesapla, Sınav Sayacı, ÖSYM Fişi ve Türkiye Haritası’na tek dokunuşla aç; büyük boyda tüm YKS 2027 takvimini gör.")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
        .disableMarginsIfAvailable()
    }
}

// MARK: - Hata Defteri · local-only review schedule widget

private enum MistakeReviewStore {
    static func dueTimes() -> [Double]? {
        guard let group = Bundle.main.object(forInfoDictionaryKey: "MistakeWidgetKeychainGroup") as? String,
              !group.isEmpty, !group.contains("$(") else { return nil }
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: "com.tercihatlas.mistakes.widget",
            kSecAttrAccount as String: "review-schedule",
            kSecAttrAccessGroup as String: group,
            kSecAttrSynchronizable as String: false,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne
        ]
        var result: CFTypeRef?
        guard SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess,
              let data = result as? Data else { return nil }
        return try? JSONDecoder().decode([Double].self, from: data)
    }

    static func count(_ dueTimes: [Double]?, at date: Date) -> Int? {
        dueTimes.map { times in times.filter { $0 <= date.timeIntervalSince1970 }.count }
    }
}

struct MistakeReviewEntry: TimelineEntry {
    let date: Date
    let dueCount: Int?
}

struct MistakeReviewProvider: TimelineProvider {
    func placeholder(in context: Context) -> MistakeReviewEntry {
        MistakeReviewEntry(date: Date(), dueCount: 3)
    }
    func getSnapshot(in context: Context, completion: @escaping (MistakeReviewEntry) -> Void) {
        let now = Date()
        completion(context.isPreview ? placeholder(in: context) : MistakeReviewEntry(date: now, dueCount: MistakeReviewStore.count(MistakeReviewStore.dueTimes(), at: now)))
    }
    func getTimeline(in context: Context, completion: @escaping (Timeline<MistakeReviewEntry>) -> Void) {
        let now = Date()
        let times = MistakeReviewStore.dueTimes()
        let horizon = now.addingTimeInterval(7 * 24 * 3600)
        // Precompute entries for upcoming reviews even when the app is closed.
        var dates = [now]
        if let times {
            let future = Set(times.filter { $0 > now.timeIntervalSince1970 && $0 < horizon.timeIntervalSince1970 }).sorted()
            dates += future.prefix(96).map { Date(timeIntervalSince1970: $0) }
        }
        let entries = dates.map { MistakeReviewEntry(date: $0, dueCount: MistakeReviewStore.count(times, at: $0)) }
        completion(Timeline(entries: entries, policy: .after(dates.last?.addingTimeInterval(3600) ?? now.addingTimeInterval(3600))))
    }
}

private struct MistakeReviewWidgetView: View {
    @Environment(\.widgetFamily) private var family
    let entry: MistakeReviewEntry
    private var number: String { entry.dueCount.map(String.init) ?? "–" }
    private var subtitle: String {
        guard let count = entry.dueCount else { return "Uygulamayı aç" }
        return count == 0 ? "Bugün tekrar yok" : "\(count) soru tekrar zamanı"
    }

    var body: some View {
        switch family {
        case .accessoryInline:
            Label(subtitle, systemImage: "arrow.clockwise")
        case .accessoryCircular:
            ZStack {
                AccessoryWidgetBackground()
                VStack(spacing: 0) {
                    Image(systemName: "arrow.clockwise").font(.system(size: 11, weight: .bold))
                    Text(number).font(.system(size: 21, weight: .heavy, design: .rounded))
                        .monospacedDigit().minimumScaleFactor(0.5).lineLimit(1)
                    Text("TEKRAR").font(.system(size: 8, weight: .bold))
                }
            }
        case .accessoryRectangular:
            VStack(alignment: .leading, spacing: 3) {
                Label("Hata Defteri", systemImage: "arrow.clockwise")
                    .font(.system(size: 11, weight: .semibold)).lineLimit(1)
                Text(subtitle).font(.system(size: 15, weight: .heavy, design: .rounded))
                    .lineLimit(1).minimumScaleFactor(0.75)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
        default:
            VStack(alignment: .leading, spacing: 8) {
                Label("Hata Defteri", systemImage: "arrow.clockwise").font(.system(size: 13, weight: .bold))
                Spacer(minLength: 0)
                Text(number).font(.system(size: 42, weight: .heavy, design: .rounded))
                    .monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                Text(subtitle).font(.system(size: 12, weight: .semibold)).foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .padding(14)
        }
    }
}

struct TercihAtlasMistakeReviewWidget: Widget {
    let kind = "TercihAtlasMistakeReviewWidget"
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: MistakeReviewProvider()) { entry in
            MistakeReviewWidgetView(entry: entry)
                .widgetURL(URL(string: "tercihatlas://open?tab=mistakes")!)
                .tercihAtlasWidgetBackground(accentTint: Color(red: 1.0, green: 0.58, blue: 0.0))
        }
        .configurationDisplayName("Hata Defteri · Tekrar")
        .description("Tekrar zamanı gelen yanlış soruların sayısını kilit ekranından gör.")
        .supportedFamilies([.systemSmall, .accessoryCircular, .accessoryRectangular, .accessoryInline])
        .disableMarginsIfAvailable()
    }
}

// MARK: - Widget Bundle Entrypoint (5 Native Widgets!)

@main
struct TercihAtlasWidgetBundle: WidgetBundle {
    var body: some Widget {
        TercihAtlasCountdownWidget()
        if #available(iOS 17.0, *) {
            TercihAtlasTargetGoalWidget()
            TercihAtlasStudyStartWidget()
        }
        TercihAtlasStudyRingsWidget()
        TercihAtlasQuickToolsWidget()
        TercihAtlasMistakeReviewWidget()
        if #available(iOS 16.2, *) { StudyTimerLiveActivityWidget() }
        if #available(iOS 18.0, *) { TercihAtlasStudyStartControl() }
    }
}

@available(iOS 17.0, *)
struct StudyStartWidgetConfiguration: WidgetConfigurationIntent {
    static var title: LocalizedStringResource = "Hızlı Ders Çalışması"
    @Parameter(title: "Ders", default: .math) var subject: StudyShortcutSubject
    @Parameter(title: "Dakika", default: 25, inclusiveRange: (1, 480)) var minutes: Int
}

@available(iOS 17.0, *)
struct StudyStartWidgetEntry: TimelineEntry {
    let date: Date
    let subject: StudyShortcutSubject
    let minutes: Int
}

@available(iOS 17.0, *)
struct StudyStartWidgetProvider: AppIntentTimelineProvider {
    func placeholder(in context: Context) -> StudyStartWidgetEntry { .init(date: Date(), subject: .math, minutes: 25) }
    func snapshot(for configuration: StudyStartWidgetConfiguration, in context: Context) async -> StudyStartWidgetEntry {
        .init(date: Date(), subject: configuration.subject, minutes: min(480,max(1,configuration.minutes)))
    }
    func timeline(for configuration: StudyStartWidgetConfiguration, in context: Context) async -> Timeline<StudyStartWidgetEntry> {
        Timeline(entries: [await snapshot(for: configuration, in: context)], policy: .never)
    }
}

@available(iOS 17.0, *)
struct TercihAtlasStudyStartWidget: Widget {
    let kind = "TercihAtlasStudyStartWidget"
    var body: some WidgetConfiguration {
        AppIntentConfiguration(kind: kind, intent: StudyStartWidgetConfiguration.self, provider: StudyStartWidgetProvider()) { entry in
            VStack(alignment: .leading, spacing: 7) {
                Label("Odaklan", systemImage: "timer")
                    .font(.caption.weight(.semibold)).foregroundStyle(.secondary)
                Spacer(minLength: 0)
                Text(entry.subject.subjectName).font(.headline).lineLimit(1).minimumScaleFactor(0.7)
                Text("\(entry.minutes) dk").font(.system(size: 26, weight: .bold, design: .rounded)).monospacedDigit()
                Button(intent: StartStudyTimerIntent(subject: entry.subject, minutes: entry.minutes)) {
                    Label("Başlat", systemImage: "play.fill").font(.caption.weight(.semibold)).frame(maxWidth: .infinity)
                }.buttonStyle(.borderedProminent).tint(.indigo)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            .padding(14)
            .tercihAtlasWidgetBackground(accentTint: .indigo)
        }
        .configurationDisplayName("Hızlı Ders Çalışması")
        .description("Ders ve süreyi düzenle; Başlat ile TercihAtlas'ı açmadan gerçek bir çalışma sayacı başlat.")
        .supportedFamilies([.systemSmall,.systemMedium])
        .disableMarginsIfAvailable()
    }
}


// MARK: - Native Control Center action (iOS/iPadOS 18+)

@available(iOS 18.0, *)
struct StudyStartControlConfiguration: ControlConfigurationIntent {
    static var title: LocalizedStringResource = "Ders çalışma sayacı"
    static var description = IntentDescription("Denetim Merkezi'nden başlatılacak dersi ve süreyi seç.")
    @Parameter(title: "Ders", default: .math) var subject: StudyShortcutSubject
    @Parameter(title: "Dakika", default: 25, inclusiveRange: (1, 480)) var minutes: Int
}

/// This button performs the same native LiveActivityIntent as the Home Screen widget
/// and Siri. It does not open the web view or require a server, and the existing intent
/// rejects duplicate active sessions and respects the system Live Activities setting.
@available(iOS 18.0, *)
struct TercihAtlasStudyStartControl: ControlWidget {
    static let kind = "com.tercihatlas.app.study-start-control"
    var body: some ControlWidgetConfiguration {
        AppIntentControlConfiguration(kind: Self.kind, intent: StudyStartControlConfiguration.self) { configuration in
            let minutes = min(480, max(1, configuration.minutes))
            ControlWidgetButton(action: StartStudyTimerIntent(subject: configuration.subject, minutes: minutes)) {
                Label("\(configuration.subject.subjectName) · \(minutes) dk", systemImage: "timer")
            }
        }
        .displayName("Ders Çalışması Başlat")
        .description("Denetim Merkezi'nden seçtiğin derste doğrudan odak sayacı başlat.")
        .promptsForUserConfiguration()
    }
}
