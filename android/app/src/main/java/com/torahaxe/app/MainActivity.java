package com.torahaxe.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Plugins natifs de l'app, à enregistrer avant super.onCreate (équivalents de CompassPlugin.swift et CalendarExportPlugin.swift).
        registerPlugin(CompassPlugin.class);
        registerPlugin(GeolocationPlugin.class);
        registerPlugin(CalendarExportPlugin.class);
        registerPlugin(WakeAlarmPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
