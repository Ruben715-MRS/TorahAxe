import SwiftUI
import WidgetKit

// Les widgets de TorahAxe (extension WidgetKit, iOS 17 et suivants). Les données viennent de l'app : voir TodayData.swift et
// js/widgetDataCore.js. Lot 1 : « Aujourd'hui » (T1, et T8 en une ligne et en rectangle) et « Prochain horaire » (T8, rond et rectangle).
// Lot 2 : « Zmanim du jour » (T2), « Chabbat et fêtes » (T3), « Étude du jour » (T4).
// Lot 3 : « Compte de l'Omer » (T5), « Dates personnelles » (T6), « Hilloulot » (T7), « À venir » (T9 : fêtes, jeûnes, Birkat haLévana).
// Lot 4 : « Fin de la téfila » (T10).
// Lot 5 : « Citation du jour » (QuoteWidget).
// Un WidgetBundle compte au plus dix widgets : le dixième emplacement du bundle principal est donc un second bundle (PersonalWidgetsBundle),
// qui garde les widgets du lot 3 et laisse de la place pour la suite.
@main
struct TorahAxeWidgetsBundle: WidgetBundle {
    var body: some Widget {
        TodayWidget()
        NextZmanWidget()
        ZmanimWidget()
        ShabbatWidget()
        StudyWidget()
        TefilaWidget()
        UpcomingWidget()
        QuoteWidget()
        PersonalWidgetsBundle().body   // un WidgetBundle ne se glisse pas tel quel dans un autre : on en prend le corps (un seul emplacement)
    }
}

// Compte de l'Omer, dates personnelles, hilloulot.
struct PersonalWidgetsBundle: WidgetBundle {
    var body: some Widget {
        OmerWidget()
        DatesWidget()
        HilloulotWidget()
    }
}
