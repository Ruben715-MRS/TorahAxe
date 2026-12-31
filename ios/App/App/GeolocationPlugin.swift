import Foundation
import Capacitor
import CoreLocation

// La position de l'iPhone pour les horaires, la boussole du Kotel et l'Atlas (js/location.js), par Core Location.
// Pourquoi un plugin : dans la WebView, navigator.permissions répond toujours « prompt », même si l'accès est accordé. Le suivi des
// déplacements (js/app/zmanim.js), qui ne lit la position que si elle est déjà autorisée, ne se déclenchait donc jamais.
// Équivalent Android : GeolocationPlugin.java. Même contrat que le plugin officiel @capacitor/geolocation :
//  - checkPermissions / requestPermissions : { location: 'granted' | 'denied' | 'prompt' } ;
//  - getCurrentPosition : { timestamp, coords: { latitude, longitude, accuracy } }, ou une erreur.
@objc(GeolocationPlugin)
public class GeolocationPlugin: CAPPlugin, CAPBridgedPlugin, CLLocationManagerDelegate {
    public let identifier = "GeolocationPlugin"
    public let jsName = "Geolocation"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "checkPermissions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "requestPermissions", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getCurrentPosition", returnType: CAPPluginReturnPromise)
    ]

    // Tout se passe sur le fil principal : Core Location y rappelle son délégué.
    private var manager: CLLocationManager?
    private var permissionCalls: [CAPPluginCall] = []
    private var positionCalls: [CAPPluginCall] = []
    private var timeout: DispatchWorkItem?

    private func locationManager() -> CLLocationManager {
        if let manager = manager { return manager }
        let created = CLLocationManager()
        created.delegate = self
        created.desiredAccuracy = kCLLocationAccuracyHundredMeters
        manager = created
        return created
    }

    private func state() -> String {
        switch locationManager().authorizationStatus {
        case .authorizedAlways, .authorizedWhenInUse: return "granted"
        case .notDetermined: return "prompt"
        default: return "denied"
        }
    }

    @objc override public func checkPermissions(_ call: CAPPluginCall) {
        DispatchQueue.main.async { call.resolve(["location": self.state()]) }
    }

    @objc override public func requestPermissions(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            guard self.state() == "prompt" else {
                call.resolve(["location": self.state()])
                return
            }
            self.permissionCalls.append(call)
            self.locationManager().requestWhenInUseAuthorization()
        }
    }

    public func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        // Aussi appelé à la création du gestionnaire, avant toute réponse.
        guard manager.authorizationStatus != .notDetermined else { return }
        let calls = permissionCalls
        permissionCalls = []
        calls.forEach { $0.resolve(["location": state()]) }
    }

    @objc func getCurrentPosition(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            // Jamais de fenêtre d'autorisation ici : le suivi lit la position en silence.
            guard self.state() == "granted" else {
                call.reject("Position non autorisée")
                return
            }
            self.positionCalls.append(call)
            guard self.positionCalls.count == 1 else { return }      // une mesure est déjà en cours
            let work = DispatchWorkItem { self.finish(nil) }
            self.timeout = work
            DispatchQueue.main.asyncAfter(deadline: .now() + 10, execute: work)
            self.locationManager().requestLocation()
        }
    }

    public func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        finish(locations.last)
    }

    public func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) {
        finish(nil)
    }

    private func finish(_ measured: CLLocation?) {
        timeout?.cancel()
        timeout = nil
        manager?.stopUpdatingLocation()
        // Sans nouvelle mesure, la dernière position connue convient si elle a moins de dix minutes (jamais celle d'avant le voyage).
        let recent = manager?.location.flatMap { -$0.timestamp.timeIntervalSinceNow < 600 ? $0 : nil }
        let calls = positionCalls
        positionCalls = []
        for call in calls {
            guard let location = measured ?? recent else {
                call.reject("Position indisponible")
                continue
            }
            call.resolve([
                "timestamp": location.timestamp.timeIntervalSince1970 * 1000,
                "coords": [
                    "latitude": location.coordinate.latitude,
                    "longitude": location.coordinate.longitude,
                    "accuracy": location.horizontalAccuracy
                ]
            ])
        }
    }
}
