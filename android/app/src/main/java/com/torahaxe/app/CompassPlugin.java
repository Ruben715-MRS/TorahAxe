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
    private int lastAccuracy = SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM;
    private double lastSent = -1000;
    private final float[] matrix = new float[9];
    private final float[] orientation = new float[3];

    @PluginMethod
    public void start(PluginCall call) {
        if (sensorManager == null) {
            sensorManager = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        }
        rotation = sensorManager == null ? null : sensorManager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        if (rotation == null) {
            JSObject r = new JSObject();
            r.put("available", false);
            call.resolve(r);
            return;
        }
        if (!running) {
            running = sensorManager.registerListener(this, rotation, SensorManager.SENSOR_DELAY_UI);
        }
        JSObject r = new JSObject();
        r.put("available", running);
        call.resolve(r);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        halt();
        call.resolve();
    }

    private void halt() {
        if (sensorManager != null && running) sensorManager.unregisterListener(this);
        running = false;
    }

    @Override
    protected void handleOnPause() {
        // Pas de capteur actif quand l'app est en arrière-plan : la page relance start() au retour de l'écran.
        halt();
    }

    @Override
    protected void handleOnDestroy() {
        halt();
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event.sensor.getType() != Sensor.TYPE_ROTATION_VECTOR) return;
        SensorManager.getRotationMatrixFromVector(matrix, event.values);
        SensorManager.getOrientation(matrix, orientation);
        double azimuth = Math.toDegrees(orientation[0]);
        if (azimuth < 0) azimuth += 360;
        // Comme headingFilter = 1 sur iPhone : pas d'événement pour moins d'un degré de variation.
        double diff = Math.abs(azimuth - lastSent);
        if (diff > 180) diff = 360 - diff;
        if (diff < 1) return;
        lastSent = azimuth;
        JSObject data = new JSObject();
        data.put("magneticHeading", azimuth);
        data.put("accuracy", accuracyDegrees(lastAccuracy));
        notifyListeners("heading", data);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
        lastAccuracy = accuracy;
    }

    // Précision Android (0 à 3) en degrés d'incertitude, comme CLHeading.headingAccuracy ; -1 : invalide.
    private static double accuracyDegrees(int accuracy) {
        switch (accuracy) {
            case SensorManager.SENSOR_STATUS_ACCURACY_HIGH: return 5;
            case SensorManager.SENSOR_STATUS_ACCURACY_MEDIUM: return 15;
            case SensorManager.SENSOR_STATUS_ACCURACY_LOW: return 30;
            default: return -1;
        }
    }
}
