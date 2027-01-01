package nl.tripletdash.app;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** One release on GitHub: finding, comparing and fetching it. Without Android parts, so it can be tested on a computer. */
final class Release {
    static final String REPO = "tripletdash/tripletdash.github.io";
    static final String LIST = "https://api.github.com/repos/" + REPO + "/releases?per_page=20";
    static final int LARGEST = 80000000;
    private static final Pattern NUMBER = Pattern.compile("(\\d{1,4})\\.(\\d{1,4})\\.(\\d{1,4})(?:-(alpha|beta|rc)\\.(\\d{1,4}))?");

    interface Progress {
        void at(int percent);
    }

    final String version;
    final String url;
    final String sha256;
    final int size;

    private Release(String version, String url, String sha256, int size) {
        this.version = version;
        this.url = url;
        this.sha256 = sha256;
        this.size = size;
    }

    /** Null when the text is not a version number of ours. A final version comes after its own test versions. */
    static long[] parts(String text) {
        Matcher m = NUMBER.matcher(text == null ? "" : text);
        if (!m.matches()) return null;
        String kind = m.group(4);
        long stage = kind == null ? 3 : kind.equals("rc") ? 2 : kind.equals("beta") ? 1 : 0;
        return new long[] {Long.parseLong(m.group(1)), Long.parseLong(m.group(2)), Long.parseLong(m.group(3)), stage, kind == null ? 0 : Long.parseLong(m.group(5))};
    }

    static boolean newer(String a, String b) {
        long[] x = parts(a);
        long[] y = parts(b);
        if (x == null || y == null) return false;
        for (int i = 0; i < x.length; i++) if (x[i] != y[i]) return x[i] > y[i];
        return false;
    }

    /** The newest published release after the present version, or null. */
    static Release newest(String json, String present) throws JSONException {
        JSONArray list = new JSONArray(json);
        Release best = null;
        for (int i = 0; i < list.length(); i++) {
            JSONObject row = list.getJSONObject(i);
            String tag = row.optString("tag_name");
            if (row.optBoolean("draft") || !tag.startsWith("v")) continue;
            String version = tag.substring(1);
            if (!newer(version, best == null ? present : best.version)) continue;
            JSONArray files = row.optJSONArray("assets");
            for (int k = 0; files != null && k < files.length(); k++) {
                JSONObject f = files.getJSONObject(k);
                String url = "https://github.com/" + REPO + "/releases/download/" + tag + "/TripletDash-" + version + ".apk";
                String digest = f.optString("digest");
                int size = f.optInt("size");
                // The address is put together here, not taken from the answer. Without a checksum there is no download.
                if (url.equalsIgnoreCase(f.optString("browser_download_url")) && digest.matches("sha256:[0-9a-f]{64}") && size > 0 && size <= LARGEST)
                    best = new Release(version, url, digest.substring(7), size);
            }
        }
        return best;
    }

    static boolean trusted(URL url) {
        String host = url.getHost().toLowerCase(java.util.Locale.ROOT);
        return url.getProtocol().equals("https") && (url.getPort() == -1 || url.getPort() == 443) && url.getUserInfo() == null
            && (host.equals("api.github.com") || host.equals("github.com") || host.endsWith(".githubusercontent.com"));
    }

    private static HttpURLConnection open(String address) throws IOException {
        URL url = new URL(address);
        for (int i = 0; i < 6; i++) {
            if (!trusted(url)) throw new SecurityException("host " + url.getHost());
            HttpURLConnection c = (HttpURLConnection) url.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(15000);
            c.setReadTimeout(20000);
            c.setUseCaches(false);
            // GitHub refuses requests without a name. No version, no phone, no cookies.
            c.setRequestProperty("User-Agent", "TripletDash");
            int code = c.getResponseCode();
            if (code == 200) return c;
            String next = code >= 301 && code <= 308 ? c.getHeaderField("Location") : null;
            c.disconnect();
            if (next == null) throw new IOException("HTTP " + code);
            url = new URL(url, next);
        }
        throw new IOException("redirects");
    }

    static String text(String address) throws IOException {
        HttpURLConnection c = open(address);
        try {
            InputStream in = c.getInputStream();
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] b = new byte[8192];
            int n;
            while ((n = in.read(b)) >= 0) {
                out.write(b, 0, n);
                if (out.size() > 4000000) throw new IOException("too large");
            }
            return out.toString("UTF-8");
        } finally {
            c.disconnect();
        }
    }

    void fetch(File target, Progress progress) throws Exception {
        HttpURLConnection c = open(url);
        try {
            MessageDigest sum = MessageDigest.getInstance("SHA-256");
            InputStream in = c.getInputStream();
            OutputStream out = new FileOutputStream(target);
            long total = 0;
            try {
                byte[] b = new byte[65536];
                int n;
                while ((n = in.read(b)) >= 0) {
                    total += n;
                    if (total > size) throw new SecurityException("size");
                    sum.update(b, 0, n);
                    out.write(b, 0, n);
                    progress.at((int) (100 * total / size));
                }
            } finally {
                out.close();
            }
            // Broken off halfway is a network problem, a different file is not.
            if (total < size) throw new IOException("incomplete");
            StringBuilder hex = new StringBuilder();
            for (byte x : sum.digest()) hex.append(String.format("%02x", x & 255));
            if (!hex.toString().equals(sha256)) throw new SecurityException("checksum");
        } finally {
            c.disconnect();
        }
    }
}
