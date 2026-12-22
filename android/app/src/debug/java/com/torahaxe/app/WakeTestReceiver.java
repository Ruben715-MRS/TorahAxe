package com.torahaxe.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import androidx.core.content.ContextCompat;

// Prototype du réveil de Chabbat : reçoit l'heure de la sonnerie, et le redémarrage du téléphone (Android oublie alors les alarmes).
public class WakeTestReceiver extends BroadcastReceiver {
    static final String RING = "com.torahaxe.app.WAKE_TEST_RING";

    @Override
    public void onReceive(Context context, Intent intent) {
        long at = WakeTestStore.prefs(context).getLong("at", 0);
        int seconds = WakeTestStore.prefs(context).getInt("seconds", 60);
        if (at == 0) return;
        if (RING.equals(intent.getAction())) {
            WakeTestStore.clearPending(context);
            WakeTestStore.log(context, "fired", String.valueOf((System.currentTimeMillis() - at) / 1000));
            WakeTestService.keepAwake(context, seconds);   // avant la fin de onReceive : ensuite le téléphone peut se rendormir
            try {
                ContextCompat.startForegroundService(context, new Intent(context, WakeTestService.class).putExtra("seconds", seconds));
            } catch (RuntimeException e) {
                WakeTestService.release();
                WakeTestStore.log(context, "error", e.toString());
            }
        } else if (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) {
            if (at <= System.currentTimeMillis()) {
                WakeTestStore.clearPending(context);
                WakeTestStore.log(context, "missed", "");
                return;
            }
            try {
                WakeTestStore.arm(context, at, seconds);
                WakeTestStore.log(context, "rearmed", "");
            } catch (SecurityException e) {
                WakeTestStore.log(context, "error", e.toString());
            }
        }
    }
}
