import ActivityKit
import AppIntents
import SwiftUI
import WidgetKit

struct PrayerActivityWidget: Widget {
    var body: some WidgetConfiguration {
        ActivityConfiguration(for: PrayerActivityAttributes.self) { context in
            PrayerActivityCard(context: context)
                .activityBackgroundTint(Color(red: 0.08, green: 0.14, blue: 0.19))
                .activitySystemActionForegroundColor(.white)
                .widgetURL(WidgetShared.zmanimURL)
        } dynamicIsland: { context in
            DynamicIsland {
                DynamicIslandExpandedRegion(.leading) {
                    Text(context.attributes.name).font(.headline)
                }
                DynamicIslandExpandedRegion(.trailing) {
                    PrayerActivityTimer(context: context).font(.title2.monospacedDigit().weight(.bold))
                }
                DynamicIslandExpandedRegion(.bottom) {
                    HStack {
                        Text(axe("Fin à \(context.attributes.deadlineLabel)", "Ends at \(context.attributes.deadlineLabel)")).font(.caption)
                        Spacer()
                        finishButton(context.attributes, stale: context.isStale)
                    }
                }
            } compactLeading: {
                Image(systemName: "clock")
                    .foregroundStyle(PrayerActivityTimer.tint(context))
            } compactTrailing: {
                PrayerActivityTimer(context: context).font(.caption2.monospacedDigit().weight(.bold))
            } minimal: {
                Image(systemName: "clock").foregroundStyle(PrayerActivityTimer.tint(context))
            }
            .widgetURL(WidgetShared.zmanimURL)
            .keylineTint(PrayerActivityTimer.tint(context))
        }
    }
}

@MainActor
private func finishButton(_ attributes: PrayerActivityAttributes, stale: Bool) -> some View {
    Button(intent: FinishPrayerIntent(prayerID: attributes.prayerID)) {
        Label(stale ? axe("Fermer", "Close") : axe("Terminé", "Done"), systemImage: stale ? "xmark" : "checkmark")
            .font(.caption2.weight(.medium))
            .foregroundStyle(Color.white.opacity(0.8))
            .padding(.horizontal, 9)
            .padding(.vertical, 5)
            .background(Capsule().fill(Color.white.opacity(0.04)))
            .overlay(Capsule().strokeBorder(Color.white.opacity(0.27), lineWidth: 1))
            .frame(minWidth: 44, minHeight: 44)
            .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .accessibilityLabel(stale ? axe("Fermer l’activité", "Close the activity") : axe("Prière terminée", "Prayer finished"))
}

private struct PrayerActivityCard: View {
    let context: ActivityViewContext<PrayerActivityAttributes>

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            HStack {
                Text(axe("TorahAxe", "TorahAxis")).font(.caption.weight(.semibold))
                Spacer()
                if context.isStale {
                    Text(axe("Horaire dépassé", "Time passed")).font(.caption2)
                }
                finishButton(context.attributes, stale: context.isStale)
            }
            HStack(alignment: .center) {
                VStack(alignment: .leading, spacing: 3) {
                    Text(context.attributes.name).font(.headline)
                    Text(axe("Fin à \(context.attributes.deadlineLabel)", "Ends at \(context.attributes.deadlineLabel)")).font(.subheadline)
                }
                Spacer(minLength: 8)
                PrayerActivityTimer(context: context)
                    .font(.system(size: 36, weight: .bold, design: .rounded).monospacedDigit())
                    .lineLimit(1).minimumScaleFactor(0.7)
            }
            if !context.isStale {
                ProgressView(timerInterval: context.attributes.countdownStart...context.attributes.deadline,
                             countsDown: true) { EmptyView() } currentValueLabel: { EmptyView() }
                    .tint(PrayerActivityTimer.tint(context))
            }
        }
        .foregroundStyle(Color.white)
        .padding(.horizontal, 16)
        .padding(.top, 4)
        .padding(.bottom, 14)
    }
}

private struct PrayerActivityTimer: View {
    let context: ActivityViewContext<PrayerActivityAttributes>

    static func tint(_ context: ActivityViewContext<PrayerActivityAttributes>) -> Color {
        if context.isStale { return .secondary }
        return context.state.urgent ? Color(red: 1, green: 0.46, blue: 0.46) : Color(red: 1, green: 0.72, blue: 0.35)
    }

    var body: some View {
        Group {
            if context.isStale {
                Text("00:00")
            } else {
                // Un seul format pour tout le compte à rebours (minutes, puis secondes dans les dix dernières minutes) : il suit l'horloge
                // de l'appareil de la même façon aux deux étapes. Text(timerInterval:) restait figé à « 60:00 » après le passage en alerte.
                Text(.currentDate, format: .timer(countingDownIn: context.attributes.countdownStart..<context.attributes.deadline,
                     showsHours: false, maxPrecision: context.state.urgent ? .seconds(1) : .seconds(60)))
            }
        }
        .foregroundStyle(Self.tint(context))
    }
}
