import Foundation

// Les données d'exemple des widgets du lot 3 (Omer, dates personnelles, hilloulot, À venir), pour la galerie des widgets et les aperçus
// d'Xcode : un fichier comme celui de l'app, écrit autour d'aujourd'hui pour que les « dans N jours » restent justes.
enum Lot3Sample {
    static func file(now: Date = Date(), omer: Int = 0) -> TodayFile? {
        let cal = Calendar.current
        func key(_ days: Int) -> String {
            let d = cal.date(byAdding: .day, value: days, to: now) ?? now
            let c = cal.dateComponents([.year, .month, .day], from: d)
            return String(format: "%04ld-%02ld-%02ld", c.year ?? 2026, c.month ?? 1, c.day ?? 1)
        }
        let ms = now.timeIntervalSince1970 * 1000
        let omerText = omer > 0 ? "\"\(axe("\(omer) jours, soit 3 semaines et 2 jours", "\(omer) days, which are 3 weeks and 2 days"))\"" : "null"
        let json = """
        {"v":3,"generatedAt":\(ms),"place":{"name":"Marseille","tz":"\(TimeZone.current.identifier)","israel":false},"tz":"\(TimeZone.current.identifier)",
         "periods":[{"start":\(ms - 3_600_000),"end":\(ms + 72_000_000),"weekday":0,"hebrew":"19 Kislev 5787","hebrewShort":"19 Kislev",
           "hebrewLetters":"י״ט כסלו","parasha":"\(axe("Vayéchev", "Vayeshev"))","parashaHe":"וישב","tachanun":"yes","tachanunLabel":"\(axe("Avec Tahanoun", "With Tachanun"))","feast":null,
           "omer":\(omer),"omerText":\(omerText),
           "hilloulot":[{"fr":"\(axe("Rabbi Dov Ber, le Maguid de Mézéritch", "Rabbi Dov Ber, the Maggid of Mezritch"))","he":"המגיד ממזריטש","bio":"\(axe("Successeur du Baal Chem Tov et maître de la deuxième génération 'hassidique.", "Successor of the Baal Shem Tov and master of the second Chassidic generation."))"}]}],
         "zmanim":[],
         "omerStart":{"day":"\(key(150))","label":"\(axe("jeudi 22 avril", "Thursday, April 22"))"},
         "feasts":[{"name":"\(axe("Hanouka", "Chanukah"))","kind":"minor","day":"\(key(6))","label":"\(axe("samedi 5 décembre", "Saturday, December 5"))","ongoing":false},
                   {"name":"\(axe("Jeûne du 10 Tévet", "Fast of the 10th of Tevet"))","kind":"fast","day":"\(key(21))","label":"\(axe("dimanche 20 décembre", "Sunday, December 20"))","ongoing":false},
                   {"name":"\(axe("Tou Bichvat", "Tu BiShvat"))","kind":"minor","day":"\(key(55))","label":"\(axe("samedi 23 janvier", "Saturday, January 23"))","ongoing":false}],
         "levana":{"firstDay":"\(key(-3))","firstLabel":"\(axe("lundi 16 novembre", "Monday, November 16"))","lastDay":"\(key(4))","lastLabel":"\(axe("lundi 23 novembre", "Monday, November 23"))",
                   "start":\(ms - 259_200_000),"end":\(ms + 345_600_000)},
         "hilloulotNext":[{"fr":"\(axe("Rabbi Dov Ber, le Maguid de Mézéritch", "Rabbi Dov Ber, the Maggid of Mezritch"))","he":"המגיד ממזריטש","bio":"\(axe("Successeur du Baal Chem Tov.", "Successor of the Baal Shem Tov."))","hebrew":"19 Kislev","day":"\(key(0))","label":"\(axe("aujourd'hui", "today"))"},
                          {"fr":"\(axe("Rabbi Moché ben Maïmon (Rambam)", "Rabbi Moshe ben Maimon (Rambam)"))","he":"הרמב\\"ם","bio":"\(axe("Médecin, philosophe et codificateur.", "Physician, philosopher and codifier."))","hebrew":"\(axe("20 Tévet", "20 Tevet"))","day":"\(key(31))","label":"\(axe("mercredi 30 décembre", "Wednesday, December 30"))"}],
         "dates":[{"name":"\(axe("Grand-père Élie", "Grandpa Eli"))","type":"hazkara","kind":"\(axe("Hazkara", "Yahrzeit"))","years":"\(axe("17 ans depuis le décès", "17 years since passing"))","hebrew":"\(axe("3 Tévet", "3 Tevet"))","day":"\(key(14))","label":"\(axe("dimanche 13 décembre", "Sunday, December 13"))"},
                  {"name":"Sarah","type":"birthday","kind":"\(axe("Anniversaire", "Birthday"))","years":"\(axe("9 ans", "9 years"))","hebrew":"\(axe("2 Chevat", "2 Shevat"))","day":"\(key(42))","label":"\(axe("lundi 11 janvier", "Monday, January 11"))"}]}
        """
        return try? JSONDecoder().decode(TodayFile.self, from: Data(json.utf8))
    }

    static func entry(now: Date = Date(), omer: Int = 0) -> TodayEntry {
        let file = file(now: now, omer: omer)
        var e = TodayEntry.make(from: file, at: now)
        if file == nil { e = TodayEntry.sample }
        return e
    }
}
