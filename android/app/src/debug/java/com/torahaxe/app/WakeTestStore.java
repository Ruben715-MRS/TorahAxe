package com.torahaxe.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

// Prototype du réveil de Chabbat : l'alarme en attente et le journal de ce qui s'est vraiment passé, gardés hors de la WebView
// (au moment de la sonnerie, la page n'est pas ouverte).
final class WakeTestStore {
    private static final int MAX_LOG = 40;

    private WakeTestStore() {}

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("wake_test", Context.MODE_PRIVATE);
    }

    // Une ligne de journal : { at, event, detail }.
    static synchronized void log(Context c, String event, String detail) {
        JSONArray log = readLog(c);
        try {
            log.put(new JSONObject().put("at", System.currentTimeMillis()).put("event", event).put("detail", detail));
        } catch (JSONException e) {
            return;
        }
        while (log.length() > MAX_LOG) log.remove(0);
        prefs(c).edit().putString("log", log.toString()).commit();
    }

    static JSONArray readLog(Context c) {
        try {
            return new JSONArray(prefs(c).getString("log", "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    // setAlarmClock : la même fonction que les vraies applications de réveil ; Android réveille le téléphone même en veille profonde.
    // Lève SecurityException si l'autorisation « Alarmes et rappels » manque.
    static void arm(Context c, long at, int seconds) {
        PendingIntent show = PendingIntent.getActivity(c, 7342001, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        c.getSystemService(AlarmManager.class).setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), ring(c));
        prefs(c).edit().putLong("at", at).putInt("seconds", seconds).commit();
    }

    static void disarm(Context c) {
        c.getSystemService(AlarmManager.class).cancel(ring(c));
        clearPending(c);
    }

    static void clearPending(Context c) {
        prefs(c).edit().remove("at").commit();
    }

    private static PendingIntent ring(Context c) {
        Intent i = new Intent(c, WakeTestReceiver.class).setAction(WakeTestReceiver.RING);
        return PendingIntent.getBroadcast(c, 7342000, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
