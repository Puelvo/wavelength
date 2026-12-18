package com.aynikafa.game;

import android.app.Activity;
import android.os.Bundle;
import android.view.HapticFeedbackConstants;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebView;

/** Oyunu APK içindeki dosyalardan açan ince kabuk. İnternet izni yoktur. */
public class MainActivity extends Activity {
    private WebView web;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        web.setBackgroundColor(0xFFF3F5FC);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Haptics(), "Native");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("window.onAppBack ? onAppBack() : false", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String handled) {
                if (!"true".equals(handled)) finish();
            }
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private class Haptics {
        /** 0: ibre tıkı. 1-4: sonuç; puan kadar vuruş (1 = ıska). */
        @JavascriptInterface
        public void buzz(final int n) {
            if (n == 0) {
                tap(HapticFeedbackConstants.CLOCK_TICK, 0);
                return;
            }
            for (int i = 0; i < Math.min(n, 4); i++) tap(HapticFeedbackConstants.LONG_PRESS, i * 130L);
        }

        private void tap(final int kind, long delay) {
            web.postDelayed(new Runnable() {
                @Override
                public void run() {
                    web.performHapticFeedback(kind);
                }
            }, delay);
        }
    }
}
