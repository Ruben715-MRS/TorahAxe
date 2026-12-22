package com.torahaxe.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.util.Log;

import androidx.core.content.ContextCompat;

// Réveil de Chabbat : l'heure de la sonnerie, et les moments où Android a pu oublier les alarmes (redémarrage, mise à jour de l'app).
public class WakeAlarmReceiver extends BroadcastReceiver {
    static final String RING = "com.torahaxe.app.WAKE_ALARM_RING";

    @Override
    public void onReceive(Context context, Intent intent) {
        String action = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(action) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(action)) {
            WakeAlarmStore.armAll(context);
            return;
        }
        if (!RING.equals(action)) return;
        int seconds = Math.max(5, Math.min(intent.getIntExtra("seconds", 60), 300));
        WakeAlarmService.keepAwake(context, seconds);   // avant la fin de onReceive : ensuite le téléphone peut se rendormir
        try {
            ContextCompat.startForegroundService(context, new Intent(context, WakeAlarmService.class).putExtra("seconds", seconds).putExtra("sound", intent.getStringExtra("sound")));
        } catch (RuntimeException e) {
            WakeAlarmService.release();
            Log.e("WakeAlarm", "sonnerie impossible", e);
        }
    }
}
