package com.torahaxe.app;

import android.app.AlarmManager;
import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONException;

// Prototype du réveil de Chabbat (écran : js/app/wake-alarm.js). Même contrat que ios/App/App/WakeTestPlugin.swift :
//  - status : { platform, methods, at, volume, exact, battery, log: [{ at, event, detail }] } ;
//  - schedule({ at, seconds }) : { ok, reason } ; reason « exact » : l'écran d'autorisation d'Android vient de s'ouvrir ;
//  - cancel.
@CapacitorPlugin(name = "WakeTest")
public class WakeTestPlugin extends Plugin {

    private boolean canExact() {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.S || getContext().getSystemService(AlarmManager.class).canScheduleExactAlarms();
    }

    @PluginMethod
    public void status(PluginCall call) {
        Context c = getContext();
        AudioManager audio = c.getSystemService(AudioManager.class);
        JSObject r = new JSObject();
        r.put("platform", "android");
        r.put("at", WakeTestStore.prefs(c).getLong("at", 0));
        r.put("volume", 100 * audio.getStreamVolume(AudioManager.STREAM_ALARM) / audio.getStreamMaxVolume(AudioManager.STREAM_ALARM));
        r.put("exact", canExact());
        r.put("battery", c.getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(c.getPackageName()));
        try {
            r.put("log", new JSArray(WakeTestStore.readLog(c).toString()));
        } catch (JSONException e) {
            r.put("log", new JSArray());
        }
        call.resolve(r);
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        Double at = call.getDouble("at");
        int seconds = call.getInt("seconds", 60);
        if (at == null || at <= System.currentTimeMillis() || seconds < 5 || seconds > 300) {
            call.reject("Heure ou durée invalide");
            return;
        }
        JSObject r = new JSObject();
        if (!canExact()) {
            getActivity().startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getContext().getPackageName())));
            r.put("ok", false);
            r.put("reason", "exact");
            call.resolve(r);
            return;
        }
        WakeTestStore.arm(getContext(), at.longValue(), seconds);
        WakeTestStore.log(getContext(), "scheduled", String.valueOf(seconds));
        r.put("ok", true);
        call.resolve(r);
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        WakeTestStore.disarm(getContext());
        getContext().stopService(new Intent(getContext(), WakeTestService.class));
        WakeTestStore.log(getContext(), "cancelled", "");
        call.resolve();
    }
}
