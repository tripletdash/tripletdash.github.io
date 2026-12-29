package nl.tripletdash.app;

import android.content.Context;
import android.content.SharedPreferences;
import android.graphics.Canvas;
import android.graphics.ColorFilter;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.RectF;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.TextView;

/** Our menu as a low bar over the map. Only drawn after the user allowed it. All work runs on the main thread. */
final class MapBar {
    interface Choice {
        void open(int page);
    }

    static final int DASHBOARD = 0;
    static final int BATTERY = 1;
    static final int CHARGE = 5;
    static final int DIAGNOSE = 7;
    private static final int[] PAGES = {DASHBOARD, BATTERY, CHARGE, DIAGNOSE};

    private final Context context;
    private final Choice choice;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final WindowManager windows;
    private final float dp;
    private LinearLayout bar;
    private WindowManager.LayoutParams place;

    MapBar(Context context, Choice choice) {
        this.context = context;
        this.choice = choice;
        windows = (WindowManager) context.getSystemService(Context.WINDOW_SERVICE);
        dp = context.getResources().getDisplayMetrics().density;
    }

    private int px(float value) {
        return Math.round(value * dp);
    }

    private SharedPreferences memory() {
        return context.getSharedPreferences("mapbar", Context.MODE_PRIVATE);
    }

    void show(final String[] labels, final String look) {
        main.post(new Runnable() {
            @Override
            public void run() {
                remove();
                build(labels, colors(look));
                try {
                    windows.addView(bar, place);
                } catch (RuntimeException error) {
                    // Permission withdrawn in the meantime: the map works without the bar.
                    bar = null;
                }
            }
        });
    }

    void hide() {
        main.post(new Runnable() {
            @Override
            public void run() {
                remove();
            }
        });
    }

    /** Out of the way while another app or screen is in front. */
    void visible(final boolean on) {
        main.post(new Runnable() {
            @Override
            public void run() {
                if (bar != null) bar.setVisibility(on ? View.VISIBLE : View.GONE);
            }
        });
    }

    private void remove() {
        if (bar == null) return;
        try {
            windows.removeView(bar);
        } catch (RuntimeException ignored) {
            // Already gone.
        }
        bar = null;
    }

    /** Background, edge, words, signs and corner size, to match the style of the app. */
    private static int[] colors(String look) {
        if ("light".equals(look)) return new int[] {0xF7FFFFFF, 0xFF8B9BAE, 0xFF0F1B2A, 0xFF0A6F8A, 16};
        if ("sport".equals(look)) return new int[] {0xF508080B, 0xFFB794FF, 0xFFFFFFFF, 0xFFB794FF, 4};
        if ("eighties".equals(look)) return new int[] {0xF72A2C26, 0xFF62655A, 0xFFF3EDD8, 0xFFFFB02E, 4};
        if ("future".equals(look)) return new int[] {0xF2171E48, 0xFF59F0FF, 0xFFEEF6FF, 0xFF59F0FF, 27};
        if ("classic".equals(look)) return new int[] {0xF70B261B, 0xFFB58A3C, 0xFFF6EED8, 0xFFF0D58C, 12};
        return new int[] {0xF20C131D, 0xFF24334A, 0xFFE8EFF8, 0xFF22D3EE, 16};
    }

    private void build(String[] labels, int[] look) {
        bar = new LinearLayout(context);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        GradientDrawable back = new GradientDrawable();
        back.setColor(look[0]);
        back.setCornerRadius(px(look[4]));
        back.setStroke(px(1), look[1]);
        bar.setBackground(back);

        View grip = new View(context);
        grip.setBackground(new Icon(-1, 0xFF5F738B));
        grip.setContentDescription("↕");
        grip.setOnTouchListener(new Drag());
        bar.addView(grip, new LinearLayout.LayoutParams(px(40), px(54)));
        for (int i = 0; i < PAGES.length; i++) {
            final int page = PAGES[i];
            TextView button = new TextView(context);
            button.setText(i < labels.length ? labels[i] : "");
            button.setTextColor(look[2]);
            // Fixed size: the bar must stay low, also with a large system font.
            button.setTextSize(android.util.TypedValue.COMPLEX_UNIT_PX, px(12));
            button.setSingleLine();
            button.setEllipsize(TextUtils.TruncateAt.END);
            button.setGravity(Gravity.CENTER);
            button.setPadding(px(2), px(6), px(2), px(5));
            Drawable icon = new Icon(page, look[3]);
            icon.setBounds(0, 0, px(23), px(23));
            button.setCompoundDrawables(null, icon, null, null);
            button.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View view) {
                    choice.open(page);
                }
            });
            bar.addView(button, new LinearLayout.LayoutParams(0, px(54), 1));
        }
        View close = new View(context);
        close.setBackground(new Icon(-2, 0xFF8094AB));
        close.setContentDescription("×");
        close.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View view) {
                choice.open(-1);
            }
        });
        bar.addView(close, new LinearLayout.LayoutParams(px(42), px(54)));

        int screen = context.getResources().getDisplayMetrics().widthPixels;
        // 2038 = TYPE_APPLICATION_OVERLAY. Touches next to the bar go to the map.
        place = new WindowManager.LayoutParams(Math.min(screen - px(12), px(520)), px(54), 2038,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL,
            PixelFormat.TRANSLUCENT);
        place.gravity = Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL;
        place.y = limit(memory().getInt("y", px(6)));
    }

    private int limit(int y) {
        int most = context.getResources().getDisplayMetrics().heightPixels - px(130);
        return Math.max(px(2), Math.min(Math.max(px(2), most), y));
    }

    private final class Drag implements View.OnTouchListener {
        private float from;
        private int start;

        @Override
        public boolean onTouch(View view, MotionEvent event) {
            if (bar == null) return false;
            int action = event.getActionMasked();
            if (action == MotionEvent.ACTION_DOWN) {
                from = event.getRawY();
                start = place.y;
            } else if (action == MotionEvent.ACTION_MOVE) {
                place.y = limit(start + Math.round(from - event.getRawY()));
                windows.updateViewLayout(bar, place);
            } else if (action == MotionEvent.ACTION_UP) {
                memory().edit().putInt("y", place.y).apply();
            }
            return true;
        }
    }

    /** The same simple line icons as the menu in the app, on a 24 by 24 grid. */
    private static final class Icon extends Drawable {
        private final int kind;
        private final Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG);
        private final Path path = new Path();

        Icon(int kind, int color) {
            this.kind = kind;
            paint.setColor(color);
            paint.setStyle(Paint.Style.STROKE);
            paint.setStrokeWidth(2);
            paint.setStrokeCap(Paint.Cap.ROUND);
            paint.setStrokeJoin(Paint.Join.ROUND);
            if (kind == DASHBOARD) {
                path.addArc(new RectF(3, 4, 21, 22), 160, 220);
                line(12, 13, 16, 9);
            } else if (kind == BATTERY) {
                path.addRect(4, 8, 19, 17, Path.Direction.CW);
                line(21.5f, 11, 21.5f, 14);
                line(8, 11, 8, 14);
                line(12, 11, 12, 14);
            } else if (kind == CHARGE) {
                line(13, 3, 6, 13, 11, 13, 10, 21, 18, 10, 13, 10);
                path.close();
            } else if (kind == DIAGNOSE) {
                line(4, 13, 8, 13, 10, 7, 14, 18, 16, 13, 20, 13);
            } else if (kind == -1) {
                line(12, 5, 12, 19);
                line(9, 8, 12, 5, 15, 8);
                line(9, 16, 12, 19, 15, 16);
            } else {
                line(7, 7, 17, 17);
                line(17, 7, 7, 17);
            }
        }

        private void line(float... points) {
            path.moveTo(points[0], points[1]);
            for (int i = 2; i < points.length; i += 2) path.lineTo(points[i], points[i + 1]);
        }

        @Override
        public void draw(Canvas canvas) {
            RectF box = new RectF(getBounds());
            // Grip and close are larger touch areas around a small sign.
            float size = Math.min(box.width(), box.height()) * (kind < 0 ? .55f : 1);
            canvas.save();
            canvas.translate(box.centerX() - size / 2, box.centerY() - size / 2);
            canvas.scale(size / 24, size / 24);
            canvas.drawPath(path, paint);
            canvas.restore();
        }

        @Override
        public void setAlpha(int alpha) {
            paint.setAlpha(alpha);
        }

        @Override
        public void setColorFilter(ColorFilter filter) {
            paint.setColorFilter(filter);
        }

        @Override
        public int getOpacity() {
            return PixelFormat.TRANSLUCENT;
        }
    }
}
