package fr.damcigogne.roue;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.speech.tts.TextToSpeech;
import android.webkit.JavascriptInterface;
import java.util.Locale;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

public class MainActivity extends Activity {
  private WebView web;
  private TextToSpeech voice;

  // la WebView n'a pas de voix : la page passe par celle d'Android
  private class Voice {
    @JavascriptInterface
    public void speak(String text) {
      if (voice != null) voice.speak(text, TextToSpeech.QUEUE_FLUSH, null, "roue");
    }
  }

  @Override
  protected void onDestroy() {
    if (voice != null) voice.shutdown();
    super.onDestroy();
  }

  @Override
  protected void onCreate(Bundle state) {
    super.onCreate(state);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    web = new WebView(this);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setUseWideViewPort(true);
    s.setLoadWithOverviewMode(true);
    voice = new TextToSpeech(this, status -> { if (status == TextToSpeech.SUCCESS) voice.setLanguage(Locale.FRANCE); });
    web.addJavascriptInterface(new Voice(), "AndroidTTS");
    web.setWebViewClient(new WebViewClient());
    web.setWebChromeClient(new WebChromeClient());
    setContentView(web);
    web.requestFocus();
    web.loadUrl("https://balance-ta-roue.dam-cigogne.workers.dev/");
  }

  @Override
  public void onWindowFocusChanged(boolean focus) {
    super.onWindowFocusChanged(focus);
    if (focus) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
  }

  @Override
  public void onBackPressed() {
    if (web.canGoBack()) web.goBack(); else super.onBackPressed();
  }
}
