package com.torahaxe.app;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.ContentValues;
import android.database.Cursor;
import android.net.Uri;
import android.provider.CalendarContract;
import android.provider.CalendarContract.Calendars;
import android.provider.CalendarContract.Events;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.TimeZone;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

// « Ajouter à mon calendrier » (js/app/ics-export.js, js/icsCore.js). Équivalent Android de ios/App/App/CalendarExportPlugin.swift.
//  - addEvents { calendarName, events: [{ title, notes, start: "AAAA-MM-JJ", end: "AAAA-MM-JJ" (dernier jour, inclus) }] } : résout { added, removed, calendar } ;
//    rejette avec le code « denied » si l'accès au calendrier est refusé, « empty » s'il n'y a rien à ajouter, « failed » sinon.
//  - facultatif : { tag: "torahaxe://plan/…", from, to } (un plan d'étude, js/app/plans.js) : l'étiquette est gardée dans SYNC_DATA1 ; seuls les événements qui la portent
//    déjà sont remplacés, entre from et to ; `events` vide les retire. Un ajout sans étiquette (les fêtes) laisse en place les événements des plans.
// Les événements vont dans un calendrier à part, « TorahAxe » (calendrier local de l'appareil, créé au premier ajout) : on le masque ou on le supprime
// d'un geste dans l'app Calendrier, et rien d'autre n'est touché. Un second ajout REMPLACE les événements de ce calendrier sur la période exportée.
// Tous les événements sont des journées entières, « disponible », sans alerte.
@CapacitorPlugin(
    name = "CalendarExport",
    permissions = {
        @Permission(strings = { Manifest.permission.READ_CALENDAR, Manifest.permission.WRITE_CALENDAR }, alias = "calendar")
    }
)
public class CalendarExportPlugin extends Plugin {

    private static final String ACCOUNT_NAME = "TorahAxe";
    private static final long DAY_MS = 24L * 60L * 60L * 1000L;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    private static class Item {
        String title;
        String notes;
        long start;      // minuit UTC du premier jour
        long end;        // minuit UTC du lendemain du dernier jour (fin exclusive, comme dans Agenda)
    }

    @PluginMethod
    public void addEvents(PluginCall call) {
        if (getPermissionState("calendar") != PermissionState.GRANTED) {
            requestPermissionForAlias("calendar", call, "calendarPermissionCallback");
            return;
        }
        run(call);
    }

    @PermissionCallback
    private void calendarPermissionCallback(PluginCall call) {
        if (getPermissionState("calendar") == PermissionState.GRANTED) {
            run(call);
        } else {
            call.reject("Accès au calendrier refusé.", "denied");
        }
    }

    private void run(final PluginCall call) {
        final String calendarName = call.getString("calendarName", ACCOUNT_NAME);
        final List<Item> items = parse(call.getArray("events"));
        final String tag = call.getString("tag", "");
        final Long from = day(call.getString("from", ""));
        final Long to = day(call.getString("to", ""));
        final boolean group = !tag.isEmpty() && from != null && to != null;
        if (items.isEmpty() && !group) {
            call.reject("Aucun événement à ajouter.", "empty");
            return;
        }
        executor.execute(() -> {
            try {
                JSObject result = write(items, calendarName, group ? tag : null, from, to);
                call.resolve(result);
            } catch (SecurityException e) {
                call.reject("Accès au calendrier refusé.", "denied");
            } catch (Exception e) {
                call.reject("Impossible d'écrire dans le calendrier : " + e.getMessage(), "failed");
            }
        });
    }

    private List<Item> parse(JSArray array) {
        List<Item> items = new ArrayList<>();
        if (array == null) return items;
        for (int i = 0; i < array.length(); i++) {
            try {
                JSONObject o = array.getJSONObject(i);
                Long start = day(o.optString("start", ""));
                Long end = day(o.optString("end", ""));
                String title = o.optString("title", "");
                if (start == null || end == null || title.isEmpty()) continue;
                Item item = new Item();
                item.title = title;
                item.notes = o.optString("notes", "");
                item.start = start;
                item.end = Math.max(start, end) + DAY_MS;
                items.add(item);
            } catch (JSONException ignored) {
                // événement illisible : ignoré, comme sur iPhone
            }
        }
        return items;
    }

    // « AAAA-MM-JJ » → minuit UTC de ce jour (une journée entière Agenda est en UTC : aucun décalage d'un fuseau à l'autre).
    private Long day(String s) {
        String[] p = s.split("-");
        if (p.length != 3) return null;
        try {
            int y = Integer.parseInt(p[0]);
            int m = Integer.parseInt(p[1]);
            int d = Integer.parseInt(p[2]);
            java.util.Calendar c = java.util.Calendar.getInstance(TimeZone.getTimeZone("UTC"));
            c.clear();
            c.set(y, m - 1, d, 0, 0, 0);
            return c.getTimeInMillis();
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static Uri asSyncAdapter(Uri uri) {
        return uri.buildUpon()
            .appendQueryParameter(CalendarContract.CALLER_IS_SYNCADAPTER, "true")
            .appendQueryParameter(Calendars.ACCOUNT_NAME, ACCOUNT_NAME)
            .appendQueryParameter(Calendars.ACCOUNT_TYPE, CalendarContract.ACCOUNT_TYPE_LOCAL)
            .build();
    }

    private JSObject write(List<Item> items, String calendarName, String tag, Long from, Long to) {
        ContentResolver resolver = getContext().getContentResolver();
        long calendarId = ensureCalendar(resolver, calendarName);

        long first = Long.MAX_VALUE;
        long last = Long.MIN_VALUE;
        for (Item item : items) {
            first = Math.min(first, item.start);
            last = Math.max(last, item.end);
        }

        if (tag != null) {
            first = from;
            last = to + DAY_MS;
        }

        // Remplacer : retirer les événements du calendrier « TorahAxe » sur la période exportée. Un plan ne retire que les siens ; les fêtes ne retirent pas ceux des plans.
        List<String> args = new ArrayList<>(Arrays.asList(String.valueOf(calendarId), String.valueOf(first), String.valueOf(last)));
        if (tag != null) args.add(tag);
        int removed = resolver.delete(
            asSyncAdapter(Events.CONTENT_URI),
            Events.CALENDAR_ID + " = ? AND " + Events.DTSTART + " >= ? AND " + Events.DTSTART + " < ? AND " + Events.SYNC_DATA1 + (tag != null ? " = ?" : " IS NULL"),
            args.toArray(new String[0])
        );

        int added = 0;
        for (Item item : items) {
            ContentValues v = new ContentValues();
            v.put(Events.CALENDAR_ID, calendarId);
            v.put(Events.TITLE, item.title);
            if (!item.notes.isEmpty()) v.put(Events.DESCRIPTION, item.notes);
            v.put(Events.ALL_DAY, 1);
            v.put(Events.DTSTART, item.start);
            v.put(Events.DTEND, item.end);
            v.put(Events.EVENT_TIMEZONE, "UTC");
            v.put(Events.AVAILABILITY, Events.AVAILABILITY_FREE);
            v.put(Events.HAS_ALARM, 0);
            if (tag != null) v.put(Events.SYNC_DATA1, tag);
            if (resolver.insert(asSyncAdapter(Events.CONTENT_URI), v) != null) added++;
        }

        JSObject result = new JSObject();
        result.put("added", added);
        result.put("removed", removed);
        result.put("calendar", calendarName);
        return result;
    }

    // Le calendrier local « TorahAxe » : celui déjà créé, sinon un nouveau (couleur or de l'app).
    private long ensureCalendar(ContentResolver resolver, String name) {
        Cursor c = resolver.query(
            Calendars.CONTENT_URI,
            new String[] { Calendars._ID },
            Calendars.ACCOUNT_NAME + " = ? AND " + Calendars.ACCOUNT_TYPE + " = ?",
            new String[] { ACCOUNT_NAME, CalendarContract.ACCOUNT_TYPE_LOCAL },
            null
        );
        if (c != null) {
            try {
                if (c.moveToFirst()) return c.getLong(0);
            } finally {
                c.close();
            }
        }
        ContentValues v = new ContentValues();
        v.put(Calendars.ACCOUNT_NAME, ACCOUNT_NAME);
        v.put(Calendars.ACCOUNT_TYPE, CalendarContract.ACCOUNT_TYPE_LOCAL);
        v.put(Calendars.NAME, name);
        v.put(Calendars.CALENDAR_DISPLAY_NAME, name);
        v.put(Calendars.CALENDAR_COLOR, 0xFFD4A017);
        v.put(Calendars.CALENDAR_ACCESS_LEVEL, Calendars.CAL_ACCESS_OWNER);
        v.put(Calendars.OWNER_ACCOUNT, ACCOUNT_NAME);
        v.put(Calendars.VISIBLE, 1);
        v.put(Calendars.SYNC_EVENTS, 1);
        v.put(Calendars.CALENDAR_TIME_ZONE, TimeZone.getDefault().getID());
        Uri uri = resolver.insert(asSyncAdapter(Calendars.CONTENT_URI), v);
        if (uri == null) throw new IllegalStateException("Aucun calendrier modifiable.");
        return ContentUris.parseId(uri);
    }
}
