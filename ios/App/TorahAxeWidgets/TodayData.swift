import Foundation
import WidgetKit

// Le fichier que l'app dépose pour ses widgets (js/widgetDataCore.js et js/app/widgets.js, via App/WidgetBridgePlugin.swift).
enum WidgetShared {
    static let appGroup = "group.com.torahaxe.app"   // à garder identique à WidgetBridgePlugin.appGroup
    static let dataFile = "widget-data.json"         // et à WidgetBridgePlugin.dataFile

    static func url(_ route: String) -> URL { URL(string: "torahaxe://widget/\(route)")! }
    static let todayURL = url("today")
    static let zmanimURL = url("zmanim")
    static let shabbatURL = url("shabbat")
}

struct TodayFile: Decodable {
    struct Place: Decodable {
        let name: String
        let tz: String
        let israel: Bool
    }

    struct Feast: Decodable {
        let name: String
        let when: String
        let ongoing: Bool
        let days: Int
    }

    struct LockEvent: Decodable, Hashable {
        let id: String
        let name: String
        let days: Int
        let day: Int
        let total: Int

        var countdown: String {
            if days > 0 { return axe("J−\(days)", days == 1 ? "1 day" : "\(days) days") }
            return total > 1 ? axe("J\(day)/\(total)", "Day \(day)/\(total)") : axe("Aujourd’hui", "Today")
        }
    }

    struct LockFast: Decodable, Hashable {
        let id: String
        let name: String
        let dayStart: Double
        let dayEnd: Double
        let start: Double?
        let end: Double?
        let endTime: String?

        func isVisible(at date: Date) -> Bool {
            let ms = date.timeIntervalSince1970 * 1000
            return ms >= min(dayStart, start ?? dayStart) && ms < max(dayEnd, end ?? dayEnd)
        }

        func countdown(at date: Date) -> String {
            let ms = date.timeIntervalSince1970 * 1000
            if let end, ms >= end { return axe("Terminé", "Ended") }
            guard let endTime else { return axe("Aujourd’hui", "Today") }
            return endTime
        }

        func subtitle(at date: Date) -> String? {
            guard endTime != nil else { return nil }
            return date.timeIntervalSince1970 * 1000 < dayStart ? axe("Fin demain", "Ends tomorrow") : axe("Fin du jeûne", "End of fast")
        }
    }

    // Un jour hébraïque, de la sortie des étoiles de la veille à celle du jour (instants en millisecondes UTC).
    struct Period: Decodable {
        let start: Double
        let end: Double
        let weekday: Int              // 0 = dimanche … 6 = Chabbat
        let hebrew: String            // « 10 Kislev 5787 »
        let hebrewShort: String       // « 10 Kislev »
        let hebrewLetters: String     // « י׳ כסלו »
        let parasha: String?
        let parashaHe: String?
        let tachanun: String          // yes | morning | no
        let tachanunLabel: String
        let feast: Feast?
        let omer: Int?                // le jour du compte de l'Omer (1 → 49), 0 hors de la période
        let omerText: String?         // « 23 jours, soit 3 semaines et 2 jours »
        let hilloulot: [HilloulaName]?
        var lockEvents: [LockEvent]? = nil
    }

    struct HilloulaName: Decodable, Hashable {
        let fr: String
        let he: String
        let bio: String
    }

    // --- Lot 3 ---
    struct DayLabel: Decodable {
        let day: String               // « 2027-04-22 »
        let label: String             // « jeudi 22 avril »
    }

    struct UpcomingFeast: Decodable, Hashable {
        let name: String
        let kind: String              // moed | minor | fast
        let day: String
        let label: String
        let ongoing: Bool
    }

    struct Levana: Decodable {
        let firstDay: String
        let firstLabel: String
        let lastDay: String
        let lastLabel: String
        let start: Double
        let end: Double
    }

    struct Hilloula: Decodable, Hashable {
        let fr: String
        let he: String
        let bio: String
        let hebrew: String            // « 19 Kislev »
        let day: String
        let label: String
    }

    struct PersonalDate: Decodable, Hashable {
        let name: String
        let type: String              // hazkara | birthday | other
        let kind: String              // « Hazkara », « Anniversaire »
        let years: String
        let hebrew: String
        let day: String
        let label: String
    }

    struct Zman: Decodable, Hashable {
        let key: String
        let label: String
        let short: String
        let at: Double
        let time: String              // « 17:49 », dans le fuseau du lieu
        let day: String?              // le jour civil auquel il appartient, « 2026-11-19 »

        var date: Date { Date(timeIntervalSince1970: at / 1000) }
    }

    struct StudyItem: Decodable, Hashable {
        let text: String
        let sub: String
        let he: String?
    }

    struct Study: Decodable {
        let daf: StudyItem?
        let tehilim: StudyItem?
        let mishna: StudyItem?
        let mitsva: StudyItem?
        // Les autres études quotidiennes : absentes d'un fichier écrit par une version plus ancienne de l'app.
        let rambam: StudyItem?
        let tanya: StudyItem?
        let houmach: StudyItem?
        let chemirat: StudyItem?
    }

    // Un jour civil (de minuit à minuit, dans le fuseau du lieu) : son nom et l'étude du jour.
    struct CivilDay: Decodable {
        let day: String
        let start: Double
        let end: Double
        let label: String             // « jeudi 19 novembre »
        let study: Study
        var quote: Quote? = nil       // la citation du jour (widget « Citation du jour ») ; absente tant que l'app n'a pas chargé les citations
    }

    // La citation du jour : la parole, l'auteur, la première source (sans le nom de l'auteur) ; `resume` : l'idée du sage, pas ses mots.
    struct Quote: Decodable {
        let fr: String
        let auteur: String
        let ref: String
        let resume: Bool?
    }

    // Un Chabbat ou une fête, de l'allumage des bougies à la havdala.
    struct Holy: Decodable {
        let name: String              // « Chabbat Vayétsé », « Roch Hachana · Chabbat »
        let kind: String              // shabbat | yomtov | both
        let start: Double?
        let startTime: String?
        let startDay: String
        let end: Double?
        let endTime: String?
        let endDay: String
        let parasha: String?
        let haftara: String?

        var startDate: Date? { start.map { Date(timeIntervalSince1970: $0 / 1000) } }
        var endDate: Date? { end.map { Date(timeIntervalSince1970: $0 / 1000) } }
    }

    // Une fenêtre de prière (Chaharit, Minha, Arvit) : du début à la fin conseillée, puis, quand il y en a un, le délai d'après-coup.
    struct Tefila: Decodable, Hashable {
        struct Late: Decodable, Hashable {
            let end: Double
            let label: String         // « Midi solaire », « Aube »
            let time: String
            var endDate: Date { Date(timeIntervalSince1970: end / 1000) }
        }

        let key: String               // shacharit | mincha | arvit
        let name: String              // « Chaharit »
        let start: Double
        let startTime: String         // « 05:08 »
        let end: Double
        let endLabel: String          // « Fin de la Téfila », « Sortie des étoiles », « Hatsot laïla »
        let endTime: String           // « 10:47 », dans le fuseau du lieu
        let late: Late?

        // « de Chaharit », « de Minha », « d'Arvit » ; en anglais, « of Shacharit »
        var ofName: String { axe(key == "arvit" ? "d'\(name)" : "de \(name)", "of \(name)") }
        var startDate: Date { Date(timeIntervalSince1970: start / 1000) }
        var endDate: Date { Date(timeIntervalSince1970: end / 1000) }
    }

    // Où l'on en est de la prière à un instant donné.
    enum TefilaPhase {
        case inTime(Tefila)           // dans le temps : jusqu'à la fin conseillée
        case late(Tefila)             // après-coup : la fin conseillée est passée, il reste le délai d'après-coup
        case waiting(Tefila)          // aucune prière en cours : la prochaine commence plus tard
    }

    struct StudyCards: Decodable {
        let daf: Bool
        let tehilim: Bool
        let mishna: Bool
        let mitsva: Bool
        let chemirat: Bool?
    }

    let v: Int
    let generatedAt: Double
    let place: Place?
    let tz: String
    let periods: [Period]
    let zmanim: [Zman]
    let days: [CivilDay]?
    let holy: [Holy]?
    let tefilot: [Tefila]?
    let studyCards: StudyCards?
    let appearance: String?          // auto | light | dark (Réglages › Apparence des widgets)
    let omerStart: DayLabel?
    let feasts: [UpcomingFeast]?
    let lockFasts: [LockFast]?
    let levana: Levana?
    let hilloulotNext: [Hilloula]?
    let dates: [PersonalDate]?

    // Le nombre de jours entre aujourd'hui (dans le fuseau du lieu) et le jour « 2026-12-05 » ; négatif s'il est passé.
    func daysUntil(_ key: String, from date: Date) -> Int? {
        var cal = Calendar(identifier: .gregorian)
        cal.timeZone = TimeZone(identifier: tz) ?? .current
        let p = key.split(separator: "-").compactMap { Int($0) }
        guard p.count == 3, let target = cal.date(from: DateComponents(year: p[0], month: p[1], day: p[2])) else { return nil }
        return cal.dateComponents([.day], from: cal.startOfDay(for: date), to: target).day
    }

    static func load() -> TodayFile? {
        guard let dir = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: WidgetShared.appGroup),
              let data = try? Data(contentsOf: dir.appendingPathComponent(WidgetShared.dataFile)) else { return nil }
        return try? JSONDecoder().decode(TodayFile.self, from: data)
    }

    func period(at date: Date) -> Period? {
        let ms = date.timeIntervalSince1970 * 1000
        return periods.first { $0.start <= ms && ms < $0.end }
    }

    func civilDay(at date: Date) -> CivilDay? {
        let ms = date.timeIntervalSince1970 * 1000
        return days?.first { $0.start <= ms && ms < $0.end }
    }

    func upcoming(after date: Date, count: Int) -> [Zman] {
        let ms = date.timeIntervalSince1970 * 1000
        return Array(zmanim.filter { $0.at > ms }.prefix(count))
    }

    func previous(before date: Date) -> Zman? {
        let ms = date.timeIntervalSince1970 * 1000
        return zmanim.last { $0.at <= ms }
    }

    // Le Chabbat ou la fête en cours, sinon le prochain.
    func currentHoly(at date: Date) -> Holy? {
        let ms = date.timeIntervalSince1970 * 1000
        return holy?.first { ($0.end ?? .infinity) > ms }
    }

    // La prière en cours (dans le temps, sinon en après-coup), sinon la prochaine à commencer ; nil sans lieu ou si la liste est épuisée.
    func tefilaPhase(at date: Date) -> TefilaPhase? {
        let ms = date.timeIntervalSince1970 * 1000
        let list = tefilot ?? []
        if let t = list.first(where: { $0.start <= ms && ms < $0.end }) { return .inTime(t) }
        if let t = list.first(where: { $0.end <= ms && ms < ($0.late?.end ?? $0.end) }) { return .late(t) }
        if let t = list.filter({ $0.start > ms }).min(by: { $0.start < $1.start }) { return .waiting(t) }
        return nil
    }

    // Le rectangle de l'écran verrouillé passe directement à la prochaine prière, même avant son début.
    func priorityPrayer(at date: Date) -> Tefila? {
        tefilot?.first { $0.endDate > date }
    }

    // Tous les instants où un widget change d'aspect.
    var changeDates: [Date] {
        var ms: [Double] = zmanim.map(\.at)
        ms += periods.flatMap { [$0.start, $0.end] }
        ms += (days ?? []).flatMap { [$0.start, $0.end] }
        ms += (holy ?? []).flatMap { [$0.start, $0.end].compactMap { $0 } }
        ms += (tefilot ?? []).flatMap { [$0.start, $0.end] + [$0.late?.end].compactMap { $0 } }
        ms += (lockFasts ?? []).flatMap { [$0.dayStart, $0.dayEnd] + [$0.start, $0.end].compactMap { $0 } }
        return ms.map { Date(timeIntervalSince1970: $0 / 1000) }
    }
}

// Ce que montre un widget à un instant donné.
struct TodayEntry: TimelineEntry {
    enum State {
        case ready        // tout va bien
        case noData       // l'app n'a encore rien déposé (jamais ouverte depuis l'installation du widget)
        case stale        // les jours préparés sont épuisés : il faut rouvrir l'app
    }

    let date: Date
    let state: State
    let period: TodayFile.Period?
    let placeName: String?
    let next: [TodayFile.Zman]        // les prochains horaires, le premier d'abord
    let previous: TodayFile.Zman?     // le dernier horaire passé (pour la jauge du rond de l'écran verrouillé)
    let civilDay: TodayFile.CivilDay?
    let dayZmanim: [TodayFile.Zman]   // les horaires du jour civil
    let holy: TodayFile.Holy?
    let studyCards: TodayFile.StudyCards?
    var file: TodayFile? = nil        // tout le fichier, pour les widgets du lot 3

    var hasPlace: Bool { placeName != nil }
    var appearance: String? { file?.appearance }

    static func make(from file: TodayFile?, at date: Date) -> TodayEntry {
        guard let file else {
            return TodayEntry(date: date, state: .noData, period: nil, placeName: nil, next: [], previous: nil,
                              civilDay: nil, dayZmanim: [], holy: nil, studyCards: nil)
        }
        let period = file.period(at: date)
        let civil = file.civilDay(at: date)
        return TodayEntry(
            date: date,
            state: period == nil ? .stale : .ready,
            period: period,
            placeName: file.place.map { $0.name.isEmpty ? axe("Mon lieu", "My location") : $0.name },
            next: file.upcoming(after: date, count: 3),
            previous: file.previous(before: date),
            civilDay: civil,
            dayZmanim: civil.map { day in file.zmanim.filter { $0.day == day.day } } ?? [],
            holy: file.currentHoly(at: date),
            studyCards: file.studyCards,
            file: file
        )
    }

    // Pour la galerie des widgets et les aperçus : un jeudi de Kislev à Marseille.
    static let sample: TodayEntry = {
        let now = Date()
        let base = now.timeIntervalSince1970
        func zman(_ key: String, _ label: String, _ short: String, _ minutes: Double, _ time: String) -> TodayFile.Zman {
            TodayFile.Zman(key: key, label: label, short: short, at: (base + minutes * 60) * 1000, time: time, day: "2026-11-19")
        }
        let all = [
            zman("alot", axe("Aube", "Dawn"), axe("Aube", "Dawn"), -560, "06:08"), zman("misheyakir", axe("Talit & Téfilines", "Tallit & tefillin"), axe("Talit", "Tallit"), -520, "06:48"), zman("netz", axe("Lever", "Sunrise"), axe("Lever", "Sunrise"), -471, "07:37"),
            zman("shemaGra", axe("Fin du Chéma", "End of Shema"), axe("Chéma", "Shema"), -328, "10:00"), zman("tefilaGra", axe("Fin de la Téfila", "End of Tefillah"), axe("Téfila", "Tefillah"), -281, "10:47"),
            zman("chatzot", axe("Midi solaire", "Solar noon"), axe("Midi", "Midday"), -184, "12:24"), zman("minchaGedola", axe("Minha Guédola", "Minchah Gedolah"), axe("Minha", "Mincha"), -154, "12:54"),
            zman("plag", axe("Plag haMinha", "Plag HaMinchah"), "Plag", -47, "16:11"), zman("shkia", axe("Coucher", "Sunset"), axe("Couch.", "Sunset"), 12, "17:10"),
            zman("tzeit", axe("Sortie des étoiles", "Nightfall"), axe("Étoil.", "Stars"), 51, "17:49"), zman("chatzotLayla", axe("Minuit", "Midnight"), axe("Minuit", "Midnight"), 446, "00:24")
        ]
        let period = TodayFile.Period(
            start: (base - 3600) * 1000, end: (base + 3600 * 20) * 1000, weekday: 4,
            hebrew: "9 Kislev 5787", hebrewShort: "9 Kislev", hebrewLetters: "ט׳ כסלו",
            parasha: axe("Vayétsé", "Vayetzei"), parashaHe: "ויצא", tachanun: "yes", tachanunLabel: axe("Avec Tahanoun", "With Tachanun"),
            feast: TodayFile.Feast(name: axe("Hanouka", "Chanukah"), when: axe("Dans 16 jours", "In 16 days"), ongoing: false, days: 16),
            omer: 0, omerText: nil, hilloulot: [],
            lockEvents: [.init(id: "hanouka", name: axe("Hanouka", "Chanukah"), days: 16, day: 0, total: 8)]
        )
        let study = TodayFile.Study(
            daf: TodayFile.StudyItem(text: "Arakhin 2", sub: axe("Jours restants dans le traité : 32", "Days left in the tractate: 32"), he: "ערכין ב׳"),
            tehilim: TodayFile.StudyItem(text: "49–54", sub: axe("Jour 9 du mois hébraïque", "Day 9 of the Hebrew month"), he: nil),
            mishna: TodayFile.StudyItem(text: "Nega’im 1:4-5", sub: axe("305 jours avant la fin du cycle", "305 days until the end of the cycle"), he: nil),
            mitsva: TodayFile.StudyItem(text: axe("Permettre à l'ouvrier de manger de ce qu'il travaille", "To let a worker eat of what he is harvesting"), sub: axe("Mitsva positive n° 201 · Deutéronome 23:25-26", "Positive mitzvah no. 201 · Deuteronomy 23:25-26"), he: nil),
            rambam: TodayFile.StudyItem(text: axe("Les héritages 1-3", "Inheritances 1-3"), sub: axe("Jour 313 sur 339 · siyoum dans 26 j", "Day 313 of 339 · siyum in 26 d"), he: nil),
            tanya: TodayFile.StudyItem(text: axe("Likoutei Amarim · chapitre 4", "Likutei Amarim · chapter 4"), sub: axe("Leçon du jour · jour 1 sur 354", "Lesson of the day · day 1 of 354"), he: nil),
            houmach: TodayFile.StudyItem(text: axe("Vayétsé", "Vayetzei"), sub: axe("il reste 24 parachiot", "24 parashiyot left"), he: nil),
            chemirat: TodayFile.StudyItem(text: axe("Les lois de la médisance", "The laws of evil speech"), sub: axe("Jour 88 sur 144 · cycle 2", "Day 88 of 144 · cycle 2"), he: nil)
        )
        let day = TodayFile.CivilDay(day: "2026-11-19", start: (base - 3600 * 17) * 1000, end: (base + 3600 * 7) * 1000, label: axe("jeudi 19 novembre", "Thursday, November 19"), study: study,
                                     quote: TodayFile.Quote(fr: axe("Si je ne suis pas pour moi, qui sera pour moi ? Et quand je suis pour moi seul, que suis-je ? Et si ce n'est pas maintenant, quand ?", "If I am not for myself, who will be for me? And when I am only for myself, what am I? And if not now, when?"), auteur: axe("Hillel l'Ancien", "Hillel the Elder"), ref: "Pirkei Avot 1:14", resume: false))
        let holy = TodayFile.Holy(name: axe("Chabbat Vayétsé", "Shabbat Vayetzei"), kind: "shabbat", start: (base + 3600 * 23) * 1000, startTime: "16:52",
                                  startDay: axe("vendredi 20 novembre", "Friday, November 20"), end: (base + 3600 * 48) * 1000, endTime: "17:56", endDay: axe("samedi 21 novembre", "Saturday, November 21"),
                                  parasha: axe("Vayétsé", "Vayetzei"), haftara: axe("Osée 11:7–12:12", "Hosea 11:7–12:12"))
        return TodayEntry(
            date: now, state: .ready, period: period, placeName: "Marseille",
            next: Array(all[8...10]), previous: all[7], civilDay: day, dayZmanim: all, holy: holy,
            studyCards: TodayFile.StudyCards(daf: true, tehilim: true, mishna: true, mitsva: true, chemirat: true)
        )
    }()
}

struct TodayProvider: TimelineProvider {
    var prayerThresholds = false
    func placeholder(in context: Context) -> TodayEntry { .sample }

    func getSnapshot(in context: Context, completion: @escaping (TodayEntry) -> Void) {
        let file = TodayFile.load()
        if context.isPreview, file == nil { completion(.sample); return }
        completion(TodayEntry.make(from: file, at: Date()))
    }

    // Une entrée maintenant, puis à chaque instant où quelque chose change (un horaire, un jour hébraïque ou civil, un Chabbat) dans les
    // 36 prochaines heures : le widget avance tout seul, sans réveiller l'app. Au-delà, iOS redemande une frise (et l'app en redemande une
    // à chaque mise à jour des données).
    func getTimeline(in context: Context, completion: @escaping (Timeline<TodayEntry>) -> Void) {
        let now = Date()
        guard let file = TodayFile.load() else {
            completion(Timeline(entries: [TodayEntry.make(from: nil, at: now)], policy: .after(now.addingTimeInterval(6 * 3600))))
            return
        }
        let horizon = now.addingTimeInterval(36 * 3600)
        var dates: Set<Date> = [now]
        for d in file.changeDates where d > now && d <= horizon { dates.insert(d) }
        if prayerThresholds {
            for prayer in file.tefilot ?? [] {
                for interval in [3600.0, 600.0] {
                    let threshold = prayer.endDate.addingTimeInterval(-interval)
                    if threshold >= prayer.startDate && threshold > now && threshold <= horizon { dates.insert(threshold) }
                }
            }
        }
        let entries = dates.sorted().prefix(80).map { TodayEntry.make(from: file, at: $0) }
        let last = entries.last?.date ?? now
        completion(Timeline(entries: Array(entries), policy: .after(max(last, now.addingTimeInterval(15 * 60)))))
    }
}
