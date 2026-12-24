package com.torahaxe.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

// Les alarmes du réveil de Chabbat, gardées hors de la WebView : au redémarrage du téléphone, Android les oublie et WakeAlarmReceiver les remet.
final class WakeAlarmStore {
    static final int MAX = 12;
    private static final int REQUEST_BASE = 7342000;      // REQUEST_BASE … + MAX - 1 : les réveils ; REQUEST_TEST : « Essayer la sonnerie »
    private static final int REQUEST_TEST = REQUEST_BASE + 50;
    private static final int REQUEST_SHOW = REQUEST_BASE + 60;

    private WakeAlarmStore() {}

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("wake_alarm", Context.MODE_PRIVATE);
    }

    static boolean canExact(Context c) {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.S || c.getSystemService(AlarmManager.class).canScheduleExactAlarms();
    }

    // La liste [{ at, seconds, sound }] remplace la précédente. Faux si l'autorisation « Alarmes et rappels » manque (la liste est gardée quand même).
    static boolean set(Context c, JSONArray alarms) {
        prefs(c).edit().putString("alarms", alarms.toString()).commit();
        return armAll(c);
    }

    // Les textes de la notification : gardés ici, car la sonnerie part sans que l'app soit ouverte. En français tant que l'app ne les a pas donnés.
    static void setTexts(Context c, String title, String text) {
        if (title != null && text != null) prefs(c).edit().putString("title", title).putString("text", text).commit();
    }

    static String title(Context c) {
        return prefs(c).getString("title", "Réveil de Chabbat");
    }

    static String text(Context c) {
        return prefs(c).getString("text", "La sonnerie s'arrête toute seule.");
    }

    static boolean armAll(Context c) {
        AlarmManager manager = c.getSystemService(AlarmManager.class);
        for (int i = 0; i < MAX; i++) manager.cancel(ring(c, REQUEST_BASE + i, 0, null));
        if (!canExact(c)) return false;
        try {
            JSONArray alarms = new JSONArray(prefs(c).getString("alarms", "[]"));
            for (int i = 0; i < Math.min(alarms.length(), MAX); i++) {
                JSONObject a = alarms.getJSONObject(i);
                if (a.getLong("at") > System.currentTimeMillis()) arm(c, REQUEST_BASE + i, a.getLong("at"), a.getInt("seconds"), a.optString("sound"));
            }
            return true;
        } catch (JSONException e) {
            return false;
        }
    }

    static void armTest(Context c, long at, int seconds, String sound) {
        arm(c, REQUEST_TEST, at, seconds, sound);
    }

    // setAlarmClock : la fonction des applications de réveil ; Android sort le téléphone de la veille profonde à l'heure dite.
    private static void arm(Context c, int request, long at, int seconds, String sound) {
        PendingIntent show = PendingIntent.getActivity(c, REQUEST_SHOW, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        c.getSystemService(AlarmManager.class).setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), ring(c, request, seconds, sound));
    }

    private static PendingIntent ring(Context c, int request, int seconds, String sound) {
        Intent i = new Intent(c, WakeAlarmReceiver.class).setAction(WakeAlarmReceiver.RING).putExtra("seconds", seconds).putExtra("sound", sound);
        return PendingIntent.getBroadcast(c, request, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
