package com.torahaxe.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;

import androidx.core.app.NotificationCompat;
import androidx.core.app.ServiceCompat;

// Prototype du réveil de Chabbat : joue la sonnerie sur le volume « Alarme », la fait monter en 15 secondes, puis s'arrête SEUL à la durée choisie.
// Aucun bouton, aucun écran allumé exprès : personne n'a à toucher le téléphone.
public class WakeTestService extends Service {
    private static final String CHANNEL = "wake_test";
    private static final int NOTIFICATION_ID = 7342000;
    private static final long RAMP_MS = 15000;
    private static PowerManager.WakeLock wakeLock;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private MediaPlayer player;
    private long startedAt;

    static synchronized void keepAwake(Context c, int seconds) {
        release();
        wakeLock = c.getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "torahaxe:wake_test");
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
            play();
            handler.postDelayed(() -> finish("stopped"), seconds * 1000L);
        } catch (Exception e) {
            WakeTestStore.log(this, "error", e.toString());
            stopSelf();
        }
        return START_NOT_STICKY;
    }

    private void play() throws java.io.IOException {
        player = new MediaPlayer();
        player.setAudioAttributes(new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build());
        player.setDataSource(this, Uri.parse("android.resource://" + getPackageName() + "/" + R.raw.reveil));
        player.setLooping(true);
        player.setOnErrorListener((mp, what, extra) -> {
            finish("error");
            return true;
        });
        player.prepare();
        player.setVolume(0.1f, 0.1f);
        player.start();
        startedAt = SystemClock.elapsedRealtime();
        AudioManager audio = getSystemService(AudioManager.class);
        WakeTestStore.log(this, "ringing", String.valueOf(100 * audio.getStreamVolume(AudioManager.STREAM_ALARM) / audio.getStreamMaxVolume(AudioManager.STREAM_ALARM)));
        ramp();
    }

    private void ramp() {
        if (player == null) return;
        float v = Math.min(1f, 0.1f + 0.9f * (SystemClock.elapsedRealtime() - startedAt) / RAMP_MS);
        player.setVolume(v, v);
        if (v < 1f) handler.postDelayed(this::ramp, 250);
    }

    private void finish(String event) {
        WakeTestStore.log(this, event, String.valueOf((SystemClock.elapsedRealtime() - startedAt) / 1000));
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
            getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(CHANNEL, "Réveil (essai)", NotificationManager.IMPORTANCE_LOW));
        }
        return new NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_torahaxe)
            .setContentTitle("Réveil (essai)")
            .setContentText("La sonnerie s'arrête toute seule.")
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
