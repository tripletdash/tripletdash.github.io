package nl.tripletdash.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.ServiceConnection;
import android.net.Uri;
import android.os.Binder;
import android.os.Bundle;
import android.os.IBinder;
import android.os.Parcel;
import android.os.RemoteException;
import android.os.SystemClock;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import net.osmand.aidlapi.map.ALatLon;
import org.json.JSONArray;

/**
 * Small client for OsmAnd's public service for other apps (interface version 2).
 * Only search, start, stop, pause, voice and reading the route are used.
 * Numbers are the positions of the methods in OsmAnd's published interface.
 */
@CapacitorPlugin(name = "CarNav")
public class CarNav extends Plugin {
    private static final String SERVICE = "net.osmand.aidlapi.IOsmAndAidlInterface";
    private static final String CALLBACK = "net.osmand.aidlapi.IOsmAndAidlCallback";
    private static final String[] APPS = {"net.osmand.plus", "net.osmand", "net.osmand.dev"};
    private static final int NAVIGATE = 32;
    private static final int PAUSE = 37;
    private static final int RESUME = 38;
    private static final int STOP = 39;
    private static final int MUTE = 40;
    private static final int UNMUTE = 41;
    private static final int SEARCH = 42;
    private static final int INFO = 79;

    private volatile IBinder service;
    private boolean bound;
    private long boundAt;
    private MapBar bar;
    private volatile int page = -1;
    /** Counts bar sessions, so an old watcher ends when the bar is opened or closed again. */
    private volatile int session;

    private interface Work {
        void run() throws Exception;
    }

    private final ServiceConnection connection = new ServiceConnection() {
        @Override
        public void onServiceConnected(ComponentName name, IBinder binder) {
            service = binder;
        }

        @Override
        public void onServiceDisconnected(ComponentName name) {
            service = null;
        }
    };

    /** Calls still waiting for an answer. A stuck OsmAnd must not pile up work. */
    private final java.util.concurrent.atomic.AtomicInteger waiting = new java.util.concurrent.atomic.AtomicInteger();

    private void background(final PluginCall call, final Work work) {
        if (waiting.get() >= 6) {
            call.reject("NAV_BUSY");
            return;
        }
        waiting.incrementAndGet();
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    work.run();
                } catch (Exception error) {
                    call.reject("NAV_FAILED");
                } finally {
                    waiting.decrementAndGet();
                }
            }
        }, "tripletdash-nav").start();
    }

    private String installed() {
        for (String app : APPS) {
            if (getContext().getPackageManager().getLaunchIntentForPackage(app) != null) return app;
        }
        return null;
    }

    private synchronized void bind(String app) {
        // OsmAnd was closed by the phone: start over instead of talking to nobody.
        if (service != null && !service.isBinderAlive()) release();
        // A cold start of OsmAnd takes a while; do not interrupt it.
        if (bound && (service != null || SystemClock.elapsedRealtime() - boundAt < 20000)) return;
        release();
        Intent intent = new Intent();
        intent.setClassName(app, "net.osmand.aidl.OsmandAidlServiceV2");
        // 4096 = BIND_INCLUDE_CAPABILITIES: our app is on screen, so OsmAnd may use the location.
        boundAt = SystemClock.elapsedRealtime();
        bound = getContext().bindService(intent, connection, Context.BIND_AUTO_CREATE | Context.BIND_IMPORTANT | 4096);
    }

    private synchronized void release() {
        if (!bound) return;
        bound = false;
        service = null;
        try {
            getContext().unbindService(connection);
        } catch (RuntimeException ignored) {
            // Already gone.
        }
    }

    /** One call with at most one bundle and one callback. Returns the reply, positioned after the status. */
    private Parcel transact(int code, Bundle data, IBinder callback) throws RemoteException {
        IBinder target = service;
        if (target == null) throw new IllegalStateException("not connected");
        Parcel request = Parcel.obtain();
        Parcel reply = Parcel.obtain();
        try {
            request.writeInterfaceToken(SERVICE);
            if (data != null) {
                request.writeInt(1);
                request.writeBundle(data);
            }
            if (callback != null) request.writeStrongBinder(callback);
            if (!target.transact(code, request, reply, 0)) throw new IllegalStateException("unknown call");
            reply.readException();
            return reply;
        } catch (RemoteException error) {
            reply.recycle();
            throw error;
        } catch (RuntimeException error) {
            reply.recycle();
            throw error;
        } finally {
            request.recycle();
        }
    }

    private boolean accepted(int code, Bundle data, IBinder callback) throws RemoteException {
        Parcel reply = transact(code, data, callback);
        try {
            return reply.readInt() != 0;
        } finally {
            reply.recycle();
        }
    }

    private Bundle readInfo() throws RemoteException {
        Parcel reply = transact(INFO, null, null);
        try {
            return reply.readInt() == 0 ? null : reply.readBundle(ALatLon.class.getClassLoader());
        } finally {
            reply.recycle();
        }
    }

    /** installed: OsmAnd is present; connected: service answers; allowed: our app may use it. */
    @PluginMethod
    public void info(final PluginCall call) {
        background(call, new Work() {
            @Override
            public void run() throws Exception {
                JSObject out = new JSObject();
                String app = installed();
                out.put("installed", app != null);
                if (app == null) {
                    call.resolve(out);
                    return;
                }
                bind(app);
                for (int i = 0; i < 30 && service == null; i++) Thread.sleep(100);
                out.put("connected", service != null);
                Bundle data = service == null ? null : readInfo();
                out.put("allowed", data != null);
                if (data != null) {
                    data.setClassLoader(ALatLon.class.getClassLoader());
                    out.put("leftTime", data.getInt("leftTime"));
                    out.put("leftDistance", data.getInt("leftDistance"));
                    out.put("arrivalTime", data.getLong("arrivalTime"));
                    ALatLon here = (ALatLon) data.getParcelable("lastKnownLocation");
                    ALatLon map = (ALatLon) data.getParcelable("mapLocation");
                    // OsmAnd only carries out start and stop while its map exists in the background.
                    out.put("mapOpen", map != null);
                    place(out, here != null ? here : map);
                    ALatLon goal = (ALatLon) data.getParcelable("destinationLocation");
                    out.put("hasDestination", goal != null);
                    if (goal != null) {
                        out.put("goalLat", String.valueOf(goal.latitude));
                        out.put("goalLon", String.valueOf(goal.longitude));
                    }
                    Bundle turn = data.getBundle("turnInfo");
                    if (turn != null) {
                        out.put("turnDistance", turn.getInt("next_turn_distance", -1));
                        out.put("turnType", String.valueOf(turn.getString("next_turn_type", "")));
                        out.put("turnName", String.valueOf(turn.getString("next_turn_name", "")));
                        out.put("street", String.valueOf(turn.getString("current_turn_name", "")));
                    }
                }
                call.resolve(out);
            }
        });
    }

    private static void place(JSObject out, ALatLon point) {
        if (point == null || Double.isNaN(point.latitude)) return;
        out.put("lat", String.valueOf(point.latitude));
        out.put("lon", String.valueOf(point.longitude));
    }

    private static double number(PluginCall call, String key) {
        try {
            return Double.parseDouble(call.getString(key, "0"));
        } catch (NumberFormatException error) {
            return 0;
        }
    }

    private static final class Results extends Binder {
        private JSONArray list;

        @Override
        protected boolean onTransact(int code, Parcel data, Parcel reply, int flags) throws RemoteException {
            if (code == INTERFACE_TRANSACTION) {
                if (reply != null) reply.writeString(CALLBACK);
                return true;
            }
            if (code != 1) return super.onTransact(code, data, reply, flags);
            data.enforceInterface(CALLBACK);
            JSONArray found = new JSONArray();
            int count = data.readInt();
            for (int i = 0; i < count && i < 40; i++) {
                if (data.readInt() == 0) continue;
                Bundle row = data.readBundle(ALatLon.class.getClassLoader());
                if (row == null) continue;
                JSObject item = new JSObject();
                item.put("name", String.valueOf(row.getString("localName", "")));
                item.put("type", String.valueOf(row.getString("localTypeName", "")));
                item.put("lat", String.valueOf(row.getDouble("latitude")));
                item.put("lon", String.valueOf(row.getDouble("longitude")));
                found.put(item);
            }
            if (reply != null) reply.writeNoException();
            synchronized (this) {
                list = found;
                notifyAll();
            }
            return true;
        }

        synchronized JSONArray await(long limit) throws InterruptedException {
            long end = System.currentTimeMillis() + limit;
            while (list == null && System.currentTimeMillis() < end) wait(Math.max(1, end - System.currentTimeMillis()));
            return list;
        }
    }

    @PluginMethod
    public void search(final PluginCall call) {
        final String query = call.getString("query", "").trim();
        if (query.length() < 2 || query.length() > 120) {
            call.reject("INVALID");
            return;
        }
        background(call, new Work() {
            @Override
            public void run() throws Exception {
                Bundle data = new Bundle();
                data.putString("searchQuery", query);
                data.putInt("searchType", 3);
                data.putDouble("latitude", number(call, "lat"));
                data.putDouble("longitude", number(call, "lon"));
                data.putInt("radiusLevel", (int) Math.max(1, Math.min(7, number(call, "radius"))));
                data.putInt("totalLimit", 20);
                Results results = new Results();
                if (!accepted(SEARCH, data, results)) {
                    call.reject("NO_ACCESS");
                    return;
                }
                JSONArray list = results.await(25000);
                if (list == null) {
                    call.reject("TIMEOUT");
                    return;
                }
                JSObject out = new JSObject();
                out.put("results", list.toString());
                call.resolve(out);
            }
        });
    }

    @PluginMethod
    public void go(final PluginCall call) {
        final double lat = number(call, "lat");
        final double lon = number(call, "lon");
        if (Math.abs(lat) > 90 || Math.abs(lon) > 180 || (lat == 0 && lon == 0)) {
            call.reject("INVALID");
            return;
        }
        background(call, new Work() {
            @Override
            public void run() throws Exception {
                Bundle data = new Bundle();
                data.putString("startName", "");
                data.putDouble("startLat", 0);
                data.putDouble("startLon", 0);
                data.putString("destName", call.getString("name", ""));
                data.putDouble("destLat", lat);
                data.putDouble("destLon", lon);
                data.putString("profile", "car");
                data.putBoolean("force", true);
                data.putBoolean("needLocationPermission", false);
                if (accepted(NAVIGATE, data, null)) call.resolve();
                else call.reject("NO_ACCESS");
            }
        });
    }

    /** Same request through OsmAnd's own screen, for when its map is not open yet. */
    @PluginMethod
    public void launch(PluginCall call) {
        String app = installed();
        double lat = number(call, "lat");
        double lon = number(call, "lon");
        if (app == null || Math.abs(lat) > 90 || Math.abs(lon) > 180 || (lat == 0 && lon == 0)) {
            call.reject("INVALID");
            return;
        }
        Uri route = new Uri.Builder().scheme("osmand.api").authority("navigate")
            .appendQueryParameter("dest_lat", String.valueOf(lat)).appendQueryParameter("dest_lon", String.valueOf(lon))
            .appendQueryParameter("dest_name", call.getString("name", ""))
            .appendQueryParameter("profile", "car").appendQueryParameter("force", "true").build();
        if (open(call, new Intent(Intent.ACTION_VIEW, route).setPackage(app))) showBar(call);
    }

    /** Newer OsmAnd versions ask the user once which parts our app may use. */
    @PluginMethod
    public void access(PluginCall call) {
        String app = installed();
        if (app == null) {
            call.reject("NOT_INSTALLED");
            return;
        }
        open(call, new Intent("net.osmand.aidl.REQUEST_PERMISSIONS").setPackage(app)
            .putExtra("groups", new String[] {"search", "location", "navigation"}));
    }

    private boolean open(PluginCall call, Intent intent) {
        try {
            // "For result" because OsmAnd wants to know which app asks.
            getActivity().startActivityForResult(intent, 7351);
            call.resolve();
            return true;
        } catch (RuntimeException error) {
            call.reject("NOT_SUPPORTED");
            return false;
        }
    }

    @PluginMethod
    public void control(final PluginCall call) {
        String name = call.getString("action", "");
        final int code = name.equals("stop") ? STOP : name.equals("pause") ? PAUSE : name.equals("resume") ? RESUME
            : name.equals("mute") ? MUTE : name.equals("unmute") ? UNMUTE : 0;
        if (code == 0) {
            call.reject("INVALID");
            return;
        }
        background(call, new Work() {
            @Override
            public void run() throws Exception {
                if (accepted(code, new Bundle(), null)) call.resolve();
                else call.reject("NO_ACCESS");
            }
        });
    }

    /**
     * The same stop through OsmAnd's own screen, for when its map is closed: without a map it does not listen to the quiet one.
     * OsmAnd stays in front afterwards, so we come back by ourselves as soon as the route is gone.
     */
    @PluginMethod
    public void halt(PluginCall call) {
        String app = installed();
        if (app == null) {
            call.reject("NOT_INSTALLED");
            return;
        }
        Uri stop = new Uri.Builder().scheme("osmand.api").authority("stop_navigation").build();
        if (!open(call, new Intent(Intent.ACTION_VIEW, stop).setPackage(app))) return;
        showBar(call);
        new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    Thread.sleep(1500);
                    for (int i = 0; i < 12; i++) {
                        Bundle data = service == null ? null : readInfo();
                        if (data != null) {
                            data.setClassLoader(ALatLon.class.getClassLoader());
                            if (data.getParcelable("destinationLocation") == null || data.getInt("leftDistance") <= 0) break;
                        }
                        Thread.sleep(500);
                    }
                } catch (Exception ignored) {
                    // Coming back matters more than knowing why.
                }
                try {
                    comeBack();
                } catch (RuntimeException ignored) {
                    // Android may not allow it; the bar and the back button still work.
                }
            }
        }, "tripletdash-halt").start();
    }

    private void comeBack() {
        if (getActivity() == null) return;
        Intent back = new Intent(getContext(), getActivity().getClass());
        back.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        getContext().startActivity(back);
    }

    @PluginMethod
    public void openMap(PluginCall call) {
        String app = installed();
        if (app == null) {
            call.reject("NOT_INSTALLED");
            return;
        }
        getActivity().startActivity(getContext().getPackageManager().getLaunchIntentForPackage(app));
        showBar(call);
        call.resolve();
    }

    /** May this app draw its menu over the map? */
    @PluginMethod
    public void barState(PluginCall call) {
        JSObject out = new JSObject();
        out.put("allowed", Settings.canDrawOverlays(getContext()));
        call.resolve(out);
    }

    @PluginMethod
    public void barAccess(PluginCall call) {
        try {
            getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:" + getContext().getPackageName())));
            call.resolve();
        } catch (RuntimeException error) {
            call.reject("NOT_SUPPORTED");
        }
    }

    /** The page chosen on the bar, once. */
    @PluginMethod
    public void page(PluginCall call) {
        JSObject out = new JSObject();
        out.put("page", String.valueOf(page));
        page = -1;
        call.resolve(out);
    }

    private synchronized void showBar(PluginCall call) {
        String labels = call.getString("bar", "");
        if (labels.isEmpty() || !Settings.canDrawOverlays(getContext())) return;
        if (bar == null) bar = new MapBar(getContext().getApplicationContext(), new MapBar.Choice() {
            @Override
            public void open(int chosen) {
                if (chosen < 0) {
                    hideBar();
                    return;
                }
                page = chosen;
                // The bar goes once our own screen is back.
                comeBack();
            }
        });
        bar.show(labels.split("\\|"), call.getString("look", ""));
        watch(++session);
    }

    private synchronized void hideBar() {
        session++;
        if (bar != null) bar.hide();
    }

    /** Hides the bar while OsmAnd's map is not in front, and ends when OsmAnd is gone. */
    private void watch(final int mine) {
        new Thread(new Runnable() {
            @Override
            public void run() {
                boolean seen = false;
                int away = 0;
                int failed = 0;
                while (mine == session) {
                    try {
                        Thread.sleep(1000);
                        Bundle data = readInfo();
                        failed = 0;
                        // Without access or in an older OsmAnd we cannot know: leave the bar, it has a close button.
                        if (data == null || !data.containsKey("mapVisible")) continue;
                        boolean map = data.getBoolean("mapVisible");
                        seen |= map;
                        away = map ? 0 : away + 1;
                        if (seen && mine == session) bar.visible(away < 2);
                    } catch (Exception error) {
                        if (++failed >= 20 && mine == session) hideBar();
                    }
                }
            }
        }, "tripletdash-bar").start();
    }

    @Override
    protected void handleOnResume() {
        hideBar();
    }

    /** The user switched navigation off: let go of OsmAnd completely. */
    @PluginMethod
    public void disconnect(PluginCall call) {
        hideBar();
        release();
        call.resolve();
    }

    @Override
    protected void handleOnDestroy() {
        hideBar();
        release();
    }
}
