package com.torahaxe.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.content.Context;
import android.location.Location;
import android.location.LocationManager;
import android.os.CancellationSignal;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;

import androidx.core.content.ContextCompat;
import androidx.core.location.LocationManagerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.util.List;

// La position de l'appareil pour les horaires, la boussole du Kotel et l'Atlas (js/location.js).
// Équivalent Android de ios/App/App/GeolocationPlugin.swift (voir là-bas pourquoi la WebView ne suffit pas). Même contrat :
//  - checkPermissions / requestPermissions : { location: 'granted' | 'denied' | 'prompt' | 'prompt-with-rationale' } ;
//  - getCurrentPosition : { timestamp, coords: { latitude, longitude, accuracy } }, ou une erreur. N'ouvre jamais de fenêtre.
// La position approximative suffit : elle compte comme « granted ».
@CapacitorPlugin(
    name = "Geolocation",
    permissions = {
        @Permission(strings = { Manifest.permission.ACCESS_COARSE_LOCATION }, alias = "coarse"),
        @Permission(strings = { Manifest.permission.ACCESS_FINE_LOCATION }, alias = "fine")
    }
)
public class GeolocationPlugin extends Plugin {

    private static final long TIMEOUT_MS = 10000;
    private static final long RECENT_MS = 10 * 60 * 1000;

    private JSObject permissionResult() {
        JSObject r = new JSObject();
        r.put("location", getPermissionState("coarse").toString());
        return r;
    }

    @Override
    @PluginMethod
    public void checkPermissions(PluginCall call) {
        call.resolve(permissionResult());
    }

    @Override
    @PluginMethod
    public void requestPermissions(PluginCall call) {
        if (getPermissionState("coarse") == PermissionState.GRANTED) call.resolve(permissionResult());
        else requestPermissionForAliases(new String[] { "coarse", "fine" }, call, "locationPermissionCallback");
    }

    @PermissionCallback
    private void locationPermissionCallback(PluginCall call) {
        call.resolve(permissionResult());
    }

    @PluginMethod
    public void getCurrentPosition(PluginCall call) {
        if (getPermissionState("coarse") != PermissionState.GRANTED) {
            call.reject("Position non autorisée");
            return;
        }
        LocationManager manager = (LocationManager) getContext().getSystemService(Context.LOCATION_SERVICE);
        if (manager == null) {
            call.reject("Position indisponible");
            return;
        }
        new Handler(Looper.getMainLooper()).post(() -> new Reading(manager, call).start());
    }

    // Une lecture : toutes les sources actives (réseau, GPS…) sont interrogées ensemble, la première réponse l'emporte.
    // Tout se passe sur le fil principal.
    private class Reading {
        private final LocationManager manager;
        private final PluginCall call;
        private final CancellationSignal cancel = new CancellationSignal();
        private final Handler handler = new Handler(Looper.getMainLooper());
        private int waiting = 0;
        private boolean done = false;

        Reading(LocationManager manager, PluginCall call) {
            this.manager = manager;
            this.call = call;
        }

        @SuppressLint("MissingPermission")      // vérifiée dans getCurrentPosition ; le GPS sans position précise lève SecurityException
        void start() {
            handler.postDelayed(() -> finish(null), TIMEOUT_MS);
            List<String> providers = manager.getProviders(true);
            waiting = 1;      // retient la fin tant que toutes les sources ne sont pas lancées
            for (String provider : providers) {
                if (LocationManager.PASSIVE_PROVIDER.equals(provider)) continue;
                try {
                    waiting++;
                    LocationManagerCompat.getCurrentLocation(manager, provider, cancel, ContextCompat.getMainExecutor(getContext()), this::received);
                } catch (SecurityException | IllegalArgumentException e) {
                    waiting--;
                }
            }
            received(null);
        }

        private void received(Location location) {
            waiting--;
            if (location != null || waiting == 0) finish(location);
        }

        private void finish(Location measured) {
            if (done) return;
            done = true;
            handler.removeCallbacksAndMessages(null);
            cancel.cancel();
            Location location = measured != null ? measured : lastRecent();
            if (location == null) {
                call.reject("Position indisponible");
                return;
            }
            JSObject coords = new JSObject();
            coords.put("latitude", location.getLatitude());
            coords.put("longitude", location.getLongitude());
            coords.put("accuracy", location.getAccuracy());
            JSObject r = new JSObject();
            r.put("timestamp", location.getTime());
            r.put("coords", coords);
            call.resolve(r);
        }

        // Sans nouvelle mesure, la dernière position connue convient si elle a moins de dix minutes (jamais celle d'avant le voyage).
        @SuppressLint("MissingPermission")
        private Location lastRecent() {
            Location best = null;
            for (String provider : manager.getProviders(true)) {
                try {
                    Location l = manager.getLastKnownLocation(provider);
                    if (l == null || SystemClock.elapsedRealtimeNanos() - l.getElapsedRealtimeNanos() > RECENT_MS * 1000000L) continue;
                    if (best == null || l.getElapsedRealtimeNanos() > best.getElapsedRealtimeNanos()) best = l;
                } catch (SecurityException e) { /* source réservée à la position précise */ }
            }
            return best;
        }
    }
}
