import SwiftUI
import WidgetKit

// Les widgets de TorahAxe (extension WidgetKit, iOS 18 et suivants, comme l'app). Les données viennent de l'app : voir TodayData.swift et
// js/widgetDataCore.js. Lot 1 : « Aujourd'hui » (T1, et T8 en une ligne et en rectangle) et « Prochain horaire » (T8, rond et rectangle).
// Lot 2 : « Zmanim du jour » (T2), « Chabbat et fêtes » (T3), « Étude du jour » (T4).
// Lot 3 : « Compte de l'Omer » (T5), « Dates personnelles » (T6), « Hilloulot » (T7), « À venir » (T9 : fêtes, jeûnes, Birkat haLévana).
// Lot 4 : « Fin de la téfila » (T10).
// Lot 5 : « Citation du jour » (QuoteWidget).
// Un WidgetBundle compte au plus dix widgets (l'activité en direct en est un) et ne peut pas en contenir un autre : en voici dix.
// OmerWidget et NextZmanWidget (leurs fichiers restent) ne sont pas enregistrés : le compte de l'Omer s'affiche dans « Aujourd'hui » et dans
// le rectangle « À venir », le prochain horaire dans « Aujourd'hui » et « Fin de la téfila ». Pour en remettre un, l'ajouter ici et en retirer un autre.
@main
struct TorahAxeWidgetsBundle: WidgetBundle {
    var body: some Widget {
        TodayWidget()
        ZmanimWidget()
        ShabbatWidget()
        StudyWidget()
        HilloulotWidget()
        DatesWidget()
        UpcomingWidget()
        TefilaWidget()
        QuoteWidget()
        PrayerActivityWidget()
    }
}
