import SwiftUI
import WidgetKit

// Les widgets de TorahAxe (extension WidgetKit, iOS 18 et suivants, comme l'app). Les données viennent de l'app : voir TodayData.swift et
// js/widgetDataCore.js. Lot 1 : « Aujourd'hui » (T1, et T8 en une ligne et en rectangle) et « Prochain horaire » (T8, rond et rectangle).
// Lot 2 : « Zmanim du jour » (T2), « Chabbat et fêtes » (T3), « Étude du jour » (T4).
// Lot 3 : « Compte de l'Omer » (T5), « Dates personnelles » (T6), « Hilloulot » (T7), « À venir » (T9 : fêtes, jeûnes, Birkat haLévana).
// Lot 4 : « Fin de la téfila » (T10).
// Lot 5 : « Citation du jour » (QuoteWidget).
// Le constructeur limite les déclarations d'un bloc à dix. Le corps d'un second bundle regroupe les dernières déclarations.
// OmerWidget n'est pas enregistré : le compte s'affiche dans Aujourd'hui et sur le rectangle À venir.
@main
struct TorahAxeWidgetsBundle: WidgetBundle {
    var body: some Widget {
        TodayWidget()
        NextZmanWidget()
        ZmanimWidget()
        ShabbatWidget()
        StudyWidget()
        HilloulotWidget()
        DatesWidget()
        UpcomingWidget()
        TefilaWidget()
        TorahAxeAdditionalWidgets().body
    }
}

private struct TorahAxeAdditionalWidgets: WidgetBundle {
    var body: some Widget {
        QuoteWidget()
        PrayerActivityWidget()
    }
}
