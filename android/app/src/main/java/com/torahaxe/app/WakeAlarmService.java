package com.torahaxe.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.util.Log;

import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;

// Réveil de Chabbat : joue la sonnerie sur le volume « Alarme », la fait monter en 15 secondes, puis s'arrête SEUL à la durée choisie.
// Aucun bouton, aucun écran allumé exprès : personne n'a à toucher le téléphone.
public class WakeAlarmService extends Service {
    private static final String CHANNEL = "wake_alarm";
    private static final int NOTIFICATION_ID = 7342000;
    private static final long RAMP_MS = 15000;
    private static PowerManager.WakeLock wakeLock;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private MediaPlayer player;
    private long startedAt;

    static synchronized void keepAwake(Context c, int seconds) {
        release();
        wakeLock = c.getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "torahaxe:wake_alarm");
        wakeLock.setReferenceCounted(false);
        wakeLock.acquire((seconds + 15) * 1000L);   // la limite : même en cas de panne, la batterie n'est pas vidée
    }

    static synchronized void release() {
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        wakeLock = null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        int seconds = intent == null ? 60 : intent.getIntExtra("seconds", 60);
        try {
            ServiceCompat.startForeground(this, NOTIFICATION_ID, notification(),
                Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK : 0);
            silence();   // une sonnerie déjà en cours est remplacée
            play(soundId(intent == null ? null : intent.getStringExtra("sound")));
            handler.postDelayed(this::finish, seconds * 1000L);
        } catch (Exception e) {
            Log.e("WakeAlarm", "sonnerie impossible", e);
            stopSelf();
        }
        return START_NOT_STICKY;
    }

    // L'air choisi (res/raw, voir js/wakeTunesCore.js) ; la sonnerie d'origine s'il n'existe pas ou plus.
    private int soundId(String name) {
        int id = name != null && name.matches("reveil[a-z_]*") ? getResources().getIdentifier(name, "raw", getPackageName()) : 0;
        return id != 0 ? id : R.raw.reveil;
    }

    private void play(int sound) throws java.io.IOException {
        player = new MediaPlayer();
        player.setAudioAttributes(new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build());
        player.setDataSource(this, Uri.parse("android.resource://" + getPackageName() + "/" + sound));
        player.setLooping(true);
        player.setOnErrorListener((mp, what, extra) -> {
            finish();
            return true;
        });
        player.prepare();
        player.setVolume(0.1f, 0.1f);
        player.start();
        startedAt = SystemClock.elapsedRealtime();
        ramp();
    }

    private void ramp() {
        if (player == null) return;
        float v = Math.min(1f, 0.1f + 0.9f * (SystemClock.elapsedRealtime() - startedAt) / RAMP_MS);
        player.setVolume(v, v);
        if (v < 1f) handler.postDelayed(this::ramp, 250);
    }

    private void finish() {
        silence();
        ServiceCompat.stopForeground(this, ServiceCompat.STOP_FOREGROUND_REMOVE);
        stopSelf();
    }

    private void silence() {
        handler.removeCallbacksAndMessages(null);
        if (player != null) player.release();
        player = null;
    }

    private Notification notification() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(CHANNEL, WakeAlarmStore.title(this), NotificationManager.IMPORTANCE_LOW));
        }
        return new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_torahaxe)
            .setContentTitle(WakeAlarmStore.title(this))
            .setContentText(WakeAlarmStore.text(this))
            .setOngoing(true)
            .build();
    }

    @Override
    public void onDestroy() {
        silence();
        release();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
