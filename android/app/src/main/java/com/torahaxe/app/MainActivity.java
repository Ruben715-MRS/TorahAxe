package com.torahaxe.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;
import com.getcapacitor.Plugin;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Plugins natifs de l'app, à enregistrer avant super.onCreate (équivalents de CompassPlugin.swift et CalendarExportPlugin.swift).
        registerPlugin(CompassPlugin.class);
        registerPlugin(CalendarExportPlugin.class);
        registerDebugPlugin("com.torahaxe.app.WakeTestPlugin");
        super.onCreate(savedInstanceState);
    }

    // Un plugin du dossier src/debug (prototype du réveil de Chabbat) : la classe n'existe pas dans la version publiée, on l'ignore alors.
    private void registerDebugPlugin(String className) {
        try {
            registerPlugin(Class.forName(className).asSubclass(Plugin.class));
        } catch (ClassNotFoundException e) {
            // version publiée : rien à enregistrer
        }
    }
}
