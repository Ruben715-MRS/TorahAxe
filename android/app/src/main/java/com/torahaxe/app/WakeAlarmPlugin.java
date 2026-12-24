package com.torahaxe.app;

import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

// Réveil de Chabbat et de Yom Tov sur Android (js/notifications.js, js/app/wake-alarm.js). Sur iPhone, ce sont des notifications : pas d'équivalent Swift.
//  - set({ alarms: [{ at, seconds, sound }], title, text }) : remplace toutes les alarmes (liste vide : aucune) ; { ok } faux si l'autorisation manque.
//    `title` et `text` : la notification affichée pendant la sonnerie, dans la langue de l'app ;
//  - test({ at, seconds, sound }) : une sonnerie d'essai, à part ; { ok } ;
//  - status : { exact, volume } : l'autorisation « Alarmes et rappels », et le volume d'alarme en % ;
//  - askExact : ouvre l'écran d'Android qui donne cette autorisation.
@CapacitorPlugin(name = "WakeAlarm")
public class WakeAlarmPlugin extends Plugin {

    private static JSObject ok(boolean value) {
        JSObject r = new JSObject();
        r.put("ok", value);
        return r;
    }

    @PluginMethod
    public void set(PluginCall call) {
        WakeAlarmStore.setTexts(getContext(), call.getString("title"), call.getString("text"));
        call.resolve(ok(WakeAlarmStore.set(getContext(), call.getArray("alarms", new JSArray()))));
    }

    @PluginMethod
    public void test(PluginCall call) {
        Double at = call.getDouble("at");
        if (at == null || !WakeAlarmStore.canExact(getContext())) {
            call.resolve(ok(false));
            return;
        }
        WakeAlarmStore.armTest(getContext(), at.longValue(), call.getInt("seconds", 30), call.getString("sound"));
        call.resolve(ok(true));
    }

    @PluginMethod
    public void status(PluginCall call) {
        AudioManager audio = getContext().getSystemService(AudioManager.class);
        JSObject r = new JSObject();
        r.put("exact", WakeAlarmStore.canExact(getContext()));
        r.put("volume", 100 * audio.getStreamVolume(AudioManager.STREAM_ALARM) / audio.getStreamMaxVolume(AudioManager.STREAM_ALARM));
        call.resolve(r);
    }

    @PluginMethod
    public void askExact(PluginCall call) {
        Context c = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            getActivity().startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + c.getPackageName())));
        }
        call.resolve();
    }
}
