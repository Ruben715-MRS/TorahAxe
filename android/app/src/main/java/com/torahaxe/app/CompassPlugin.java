package com.torahaxe.app;

import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Le cap de l'appareil pour la boussole du Kotel (js/app/kotel.js). Équivalent Android de ios/App/App/CompassPlugin.swift.
// Même contrat que sur iPhone :
//  - start : démarre le capteur ; résout { available: false } si l'appareil n'a pas de boussole ;
//  - stop : l'arrête (au retour de l'écran) ;
//  - événement « heading » : { magneticHeading, accuracy } (accuracy < 0 : mesure invalide).
// Le cap envoyé est le cap MAGNÉTIQUE, appareil tenu en portrait : la page applique elle-même la déclinaison et l'angle de l'écran.
// Aucune autorisation n'est nécessaire (le capteur de rotation n'en demande pas).
@CapacitorPlugin(name = "Compass")
public class CompassPlugin extends Plugin implements SensorEventListener {

    private SensorManager sensorManager;
    private Sensor rotation;
    private boolean running = false;
    private boolean wanted = false;      // l'écran de la boussole est ouvert : à reprendre au retour de l'arrière-plan
    private int lastAccuracy = SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM;
    private double lastSent = Double.NaN;      // NaN : rien envoyé, la prochaine mesure part toujours
    private final float[] matrix = new float[9];
    private final float[] orientation = new float[3];

    @PluginMethod
    public void start(PluginCall call) {
        if (sensorManager == null) {
            sensorManager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        }
        rotation = sensorManager == null ? null : sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        // Sans gyroscope, certains téléphones n'ont que la version géomagnétique (accéléromètre et magnétomètre).
        if (rotation == null && sensorManager != null) rotation = sensorManager.getDefaultSensor(Sensor.TYPE_GEOMAGNETIC_ROTATION_VECTOR);
        if (rotation == null) {
            JSObject r = new JSObject();
            r.put("available", false);
            call.resolve(r);
            return;
        }
        wanted = true;
        listen();
        JSObject r = new JSObject();
        r.put("available", running);
        call.resolve(r);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        wanted = false;
        halt();
        call.resolve();
    }

    private void listen() {
        // Un nouvel écran doit recevoir une mesure tout de suite, même si le téléphone n'a pas bougé depuis la dernière.
        lastSent = Double.NaN;
        if (running) halt();
        running = sensorManager.registerListener(this, rotation, SensorManager.SENSOR_DELAY_UI);
    }

    private void halt() {
        if (sensorManager != null && running) sensorManager.unregisterListener(this);
        running = false;
    }

    @Override
    protected void handleOnPause() {
        // Pas de capteur actif quand l'app est en arrière-plan.
        halt();
    }

    @Override
    protected void handleOnResume() {
        if (wanted && !running && rotation != null) listen();
    }

    @Override
    protected void handleOnDestroy() {
        halt();
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (rotation == null || event.sensor.getType() != rotation.getType()) return;
        SensorManager.getRotationMatrixFromVector(matrix, event.values);
        SensorManager.getOrientation(matrix, orientation);
        double azimuth = Math.toDegrees(orientation[0]);
        if (azimuth < 0) azimuth += 360;
        // Comme headingFilter = 1 sur iPhone : pas d'événement pour moins d'un degré de variation.
        double diff = Math.abs(azimuth - lastSent);
        if (diff > 180) diff = 360 - diff;
        if (diff < 1) return;          // toujours faux quand lastSent vaut NaN
        lastSent = azimuth;
        JSObject data = new JSObject();
        data.put("magneticHeading", azimuth);
        data.put("accuracy", accuracyDegrees(event.values, lastAccuracy));
        notifyListeners("heading", data);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
        lastAccuracy = accuracy;
    }

    // Incertitude en degrés, comme CLHeading.headingAccuracy. Android annonce souvent « non fiable » tant que le téléphone n'a pas
    // été calibré, voire toujours sur certains modèles, alors que le cap reste utilisable : on ne renvoie donc jamais -1 (la page
    // ignorerait toutes les mesures et resterait sur « Connexion à la boussole… »).
    private static double accuracyDegrees(float[] values, int accuracy) {
        if (values.length > 4 && values[4] > 0) return Math.toDegrees(values[4]);
        switch (accuracy) {
            case SensorManager.SENSOR_STATUS_ACCURACY_HIGH: return 5;
            case SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM: return 15;
            case SensorManager.SENSOR_STATUS_ACCURACY_LOW: return 30;
            default: return 60;
        }
    }
}
