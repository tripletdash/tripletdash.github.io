package nl.tripletdash.app;

import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.session.MediaController;
import android.media.session.MediaSessionManager;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.provider.Settings;
import android.view.KeyEvent;
import android.view.WindowManager;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/** Media keys, volume, what is playing, and keeping the screen on. Titles of other apps need the user's permission. */
@CapacitorPlugin(name = "CarScreen")
public class CarScreen extends Plugin {
    private String track = "";
    private String artist = "";
    private final BroadcastReceiver receiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            String title = intent.getStringExtra("track");
            String by = intent.getStringExtra("artist");
            if (title == null) return;
            track = limit(title);
            artist = limit(by);
        }
    };

    static String limit(String text) {
        if (text == null) return "";
        return text.length() > 200 ? text.substring(0, 200) : text;
    }

    @Override
    public void load() {
        IntentFilter filter = new IntentFilter("com.spotify.music.metadatachanged");
        filter.addAction("com.spotify.music.playbackstatechanged");
        // 2 = RECEIVER_EXPORTED: the broadcast comes from another app.
        ContextCompat.registerReceiver(getContext(), receiver, filter, 2);
        // 4 = RECEIVER_NOT_EXPORTED. Many radios sleep instead of starting again.
        ContextCompat.registerReceiver(getContext(), waking, new IntentFilter(Intent.ACTION_SCREEN_ON), 4);
    }

    private final BroadcastReceiver waking = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (BootReceiver.choices(context).getBoolean("wake", false)) BootReceiver.open(context);
        }
    };

    /** Without values: read the choices. With values: store them. */
    @PluginMethod
    public void autostart(PluginCall call) {
        Boolean boot = call.getBoolean("boot", null);
        Boolean wake = call.getBoolean("wake", null);
        if (boot != null) BootReceiver.choices(getContext()).edit().putBoolean("boot", boot).apply();
        if (wake != null) BootReceiver.choices(getContext()).edit().putBoolean("wake", wake).apply();
        JSObject result = new JSObject();
        result.put("boot", BootReceiver.choices(getContext()).getBoolean("boot", false));
        result.put("wake", BootReceiver.choices(getContext()).getBoolean("wake", false));
        result.put("allowed", Settings.canDrawOverlays(getContext()));
        call.resolve(result);
    }

    static final String[] ICONS = {"std", "dark", "light", "sport", "eighties", "future", "classic"};

    /** Shows one of the seven icons. Called only while the app is left and no car is connected. */
    @PluginMethod
    public void icon(PluginCall call) {
        String wanted = call.getString("name", "");
        if (!Arrays.asList(ICONS).contains(wanted)) {
            call.reject("INVALID");
            return;
        }
        PackageManager manager = getContext().getPackageManager();
        // First the new one, so the app always keeps an icon.
        show(manager, wanted, true);
        for (String name : ICONS) if (!name.equals(wanted)) show(manager, name, false);
        call.resolve();
    }

    private void show(PackageManager manager, String name, boolean on) {
        ComponentName icon = new ComponentName(getContext(), "nl.tripletdash.app.Icon_" + name);
        int now = manager.getComponentEnabledSetting(icon);
        // Untouched means as in the manifest: only the standard icon is on.
        boolean isOn = now == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT ? name.equals("std") : now == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
        if (isOn != on) manager.setComponentEnabledSetting(icon, on ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
    }

    /** Android's own page about this app: restricted settings, permissions. */
    @PluginMethod
    public void appInfo(PluginCall call) {
        try {
            getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                Uri.parse("package:" + getContext().getPackageName())));
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("NOT_SUPPORTED");
        }
    }

    private AudioManager audio() {
        return (AudioManager) getContext().getSystemService(Context.AUDIO_SERVICE);
    }

    @PluginMethod
    public void key(PluginCall call) {
        String name = call.getString("key", "");
        int code;
        if (name.equals("play")) code = KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE;
        else if (name.equals("next")) code = KeyEvent.KEYCODE_MEDIA_NEXT;
        else if (name.equals("previous")) code = KeyEvent.KEYCODE_MEDIA_PREVIOUS;
        else {
            call.reject("INVALID");
            return;
        }
        audio().dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_DOWN, code));
        audio().dispatchMediaKeyEvent(new KeyEvent(KeyEvent.ACTION_UP, code));
        call.resolve();
    }

    private boolean mayReadTitles() {
        String list = Settings.Secure.getString(getContext().getContentResolver(), "enabled_notification_listeners");
        if (list == null) return false;
        for (String x : list.split(":")) {
            ComponentName name = ComponentName.unflattenFromString(x);
            if (name != null && name.getPackageName().equals(getContext().getPackageName())) return true;
        }
        return false;
    }

    /** The player that is busy now, or else the last one. Only with the user's permission. */
    private MediaController player() {
        if (!mayReadTitles()) return null;
        try {
            MediaSessionManager manager = (MediaSessionManager) getContext().getSystemService(Context.MEDIA_SESSION_SERVICE);
            MediaController first = null;
            for (MediaController c : manager.getActiveSessions(new ComponentName(getContext(), TitleAccess.class))) {
                PlaybackState state = c.getPlaybackState();
                if (state != null && state.getState() == PlaybackState.STATE_PLAYING) return c;
                if (first == null) first = c;
            }
            return first;
        } catch (RuntimeException error) {
            return null;
        }
    }

    private String nameOf(String app) {
        try {
            PackageManager manager = getContext().getPackageManager();
            return limit(String.valueOf(manager.getApplicationLabel(manager.getApplicationInfo(app, 0))));
        } catch (PackageManager.NameNotFoundException error) {
            return "";
        }
    }

    private SharedPreferences sound() {
        return getContext().getSharedPreferences("sound", Context.MODE_PRIVATE);
    }

    @PluginMethod
    public void music(PluginCall call) {
        JSObject result = new JSObject();
        String title = track;
        String by = artist;
        String app = track.isEmpty() ? "" : "Spotify";
        MediaController now = player();
        if (now != null) {
            MediaMetadata data = now.getMetadata();
            String t = data == null ? null : data.getString(MediaMetadata.METADATA_KEY_TITLE);
            if (t == null && data != null) t = data.getString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE);
            String a = data == null ? null : data.getString(MediaMetadata.METADATA_KEY_ARTIST);
            if (a == null && data != null) a = data.getString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE);
            title = limit(t);
            by = limit(a);
            app = nameOf(now.getPackageName());
        }
        result.put("track", title);
        result.put("artist", by);
        result.put("app", app);
        result.put("titles", mayReadTitles());
        result.put("playing", audio().isMusicActive());
        level(result);
        call.resolve(result);
    }

    private void level(JSObject result) {
        AudioManager audio = audio();
        int now = audio.getStreamVolume(AudioManager.STREAM_MUSIC);
        result.put("volume", now);
        result.put("max", audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC));
        result.put("fixed", audio.isVolumeFixed());
        // Turned up with the car's own knob: the remembered level is no longer needed.
        if (now > 0 && sound().contains("before")) sound().edit().remove("before").apply();
    }

    /** One step up or down, or silence and back to the level before it. The answer is the real level. */
    @PluginMethod
    public void volume(PluginCall call) {
        String what = call.getString("to", "");
        AudioManager audio = audio();
        int now = audio.getStreamVolume(AudioManager.STREAM_MUSIC);
        int most = audio.getStreamMaxVolume(AudioManager.STREAM_MUSIC);
        int wanted;
        if (what.equals("up")) wanted = now == 0 ? Math.max(1, sound().getInt("before", 1)) : now + Math.max(1, most / 30);
        else if (what.equals("down")) wanted = now - Math.max(1, most / 30);
        else if (what.equals("mute")) wanted = now > 0 ? 0 : sound().getInt("before", Math.max(1, most / 4));
        else {
            call.reject("INVALID");
            return;
        }
        wanted = Math.max(0, Math.min(most, wanted));
        try {
            if (wanted == 0 && now > 0) sound().edit().putInt("before", now).apply();
            audio.setStreamVolume(AudioManager.STREAM_MUSIC, wanted, 0);
        } catch (RuntimeException error) {
            // “Do not disturb” can refuse this.
            call.reject("REFUSED");
            return;
        }
        JSObject result = new JSObject();
        level(result);
        call.resolve(result);
    }

    /** Apps the user can choose from. Players come first; a radio's own FM app often does not say it is one. */
    @PluginMethod
    public void musicApps(final PluginCall call) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                PackageManager manager = getContext().getPackageManager();
                Set<String> players = new HashSet<>();
                for (ResolveInfo x : manager.queryIntentServices(new Intent("android.media.browse.MediaBrowserService"), 0)) players.add(x.serviceInfo.packageName);
                for (ResolveInfo x : manager.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_APP_MUSIC), 0)) players.add(x.activityInfo.packageName);
                JSArray list = new JSArray();
                Set<String> seen = new HashSet<>();
                seen.add(getContext().getPackageName());
                for (ResolveInfo x : manager.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0)) {
                    String app = x.activityInfo.packageName;
                    if (!seen.add(app)) continue;
                    JSObject row = new JSObject();
                    row.put("id", app);
                    row.put("name", limit(String.valueOf(x.loadLabel(manager))));
                    row.put("player", players.contains(app));
                    list.put(row);
                }
                JSObject result = new JSObject();
                result.put("apps", list);
                call.resolve(result);
            }
        }, "tripletdash-apps").start();
    }

    @PluginMethod
    public void openMusic(PluginCall call) {
        try {
            String app = call.getString("app", "");
            Intent intent = app.isEmpty() ? new Intent(Intent.ACTION_VIEW, Uri.parse("spotify:")) : getContext().getPackageManager().getLaunchIntentForPackage(app);
            if (intent == null) {
                call.reject("UNAVAILABLE");
                return;
            }
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(intent);
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("UNAVAILABLE");
        }
    }

    /** Android's page where the user gives or takes back access to the titles. */
    @PluginMethod
    public void titleAccess(PluginCall call) {
        try {
            getActivity().startActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS"));
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("NOT_SUPPORTED");
        }
    }

    /** The Play Store page of the built-in browser, for devices with an old one. */
    @PluginMethod
    public void browserPage(PluginCall call) {
        try {
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=com.google.android.webview")));
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("NOT_SUPPORTED");
        }
    }

    @PluginMethod
    public void awake(PluginCall call) {
        final boolean on = call.getBoolean("on", false);
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                int flag = WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON;
                if (on) getActivity().getWindow().addFlags(flag);
                else getActivity().getWindow().clearFlags(flag);
            }
        });
        call.resolve();
    }

    /** Dark or light icons in Android's own bars, to match the chosen look. */
    @PluginMethod
    public void bars(PluginCall call) {
        final boolean light = call.getBoolean("light", false);
        final int top;
        final int bottom;
        try {
            top = android.graphics.Color.parseColor(call.getString("top", "#070B11"));
            bottom = android.graphics.Color.parseColor(call.getString("bottom", "#0C131D"));
        } catch (RuntimeException error) {
            call.reject("INVALID");
            return;
        }
        getActivity().runOnUiThread(new Runnable() {
            @Override
            public void run() {
                android.view.Window window = getActivity().getWindow();
                // 16 = light navigation bar, known from Android 8 on and ignored before.
                int dark = android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 16;
                int now = window.getDecorView().getSystemUiVisibility();
                window.getDecorView().setSystemUiVisibility(light ? now | dark : now & ~dark);
                window.getDecorView().setBackgroundColor(top);
                window.setStatusBarColor(top);
                window.setNavigationBarColor(bottom);
            }
        });
        call.resolve();
    }

    /** Saves a text file in Downloads and opens Android's share sheet for it. */
    @PluginMethod
    public void share(final PluginCall call) {
        final String name = call.getString("name", "");
        final String text = call.getString("text", "");
        final String mail = call.getString("mail", "");
        final String subject = call.getString("subject", "");
        if (!name.matches("TripletDash-[A-Za-z0-9-]{1,40}\\.txt") || text.length() > 8000000) {
            call.reject("INVALID");
            return;
        }
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    ContentValues values = new ContentValues();
                    values.put("_display_name", name);
                    values.put("mime_type", "text/plain");
                    final Uri file = getContext().getContentResolver().insert(Uri.parse("content://media/external/downloads"), values);
                    OutputStream out = getContext().getContentResolver().openOutputStream(file);
                    try {
                        out.write(text.getBytes("UTF-8"));
                    } finally {
                        out.close();
                    }
                    final Intent intent = new Intent(Intent.ACTION_SEND);
                    intent.setType("text/plain");
                    intent.putExtra(Intent.EXTRA_STREAM, file);
                    intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    if (!mail.isEmpty()) intent.putExtra(Intent.EXTRA_EMAIL, new String[] {mail});
                    if (!subject.isEmpty()) intent.putExtra(Intent.EXTRA_SUBJECT, subject);
                    getActivity().runOnUiThread(new Runnable() {
                        @Override
                        public void run() {
                            JSObject result = new JSObject();
                            result.put("name", name);
                            try {
                                getActivity().startActivity(Intent.createChooser(intent, null));
                            } catch (RuntimeException ignored) {
                                // The file is still in Downloads.
                            }
                            call.resolve(result);
                        }
                    });
                } catch (Exception error) {
                    call.reject("SHARE_FAILED");
                }
            }
        }, "tripletdash-share").start();
    }

    @Override
    protected void handleOnDestroy() {
        try {
            getContext().unregisterReceiver(receiver);
            getContext().unregisterReceiver(waking);
        } catch (RuntimeException ignored) {
            // Already gone.
        }
    }
}
