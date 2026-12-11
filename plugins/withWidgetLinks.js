/**
 * Android widget'larına "dokununca ilgili ekranı aç" davranışı ekler.
 *
 * Neden gerekli: expo-widgets (SDK 58) iOS'ta widgetURL ile adres açar, Android'de ise dokunuşu
 * yalnızca widget'ın kendi alıcısına (AppWidgetProvider) bildirir; uygulamayı açmaz.
 * Bu eklenti, expo-widgets'ın ürettiği her alıcı sınıfını genişletir: dokunuşun hedefi
 * "nuvio:///" ile başlıyorsa uygulama o adresle açılır (Expo Router ilgili ekrana gider).
 * Diğer dokunuşlar expo-widgets'ın kendi işleyişine bırakılır.
 *
 * Sıra: config eklentilerinde değişiklikler kayıt sırasının tersine çalışır. Bu eklenti
 * app.json'da "expo-widgets"den ÖNCE yazılmalıdır ki expo-widgets dosyaları ürettikten sonra çalışsın.
 */
const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('expo/config-plugins');

const SCHEME_PREFIX = 'nuvio:///';

function providerKt(pkg, className, widgetName) {
  return `package ${pkg}

import android.content.Context
import android.content.Intent
import android.net.Uri
import expo.modules.widgets.ExpoWidgetsAppWidgetProvider

// plugins/withWidgetLinks.js tarafından üretildi: nuvio:/// hedefli dokunuşlar uygulamayı o adreste açar.
class ${className} : ExpoWidgetsAppWidgetProvider(${JSON.stringify(widgetName)}) {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action == "expo.modules.widgets.ACTION_WIDGET_INTERACTION") {
      val target = intent.getStringExtra("expo.modules.widgets.extra.TARGET")
      if (target != null && target.startsWith(${JSON.stringify(SCHEME_PREFIX)})) {
        val open = Intent(Intent.ACTION_VIEW, Uri.parse(target))
          .setPackage(context.packageName)
          .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        try {
          context.startActivity(open)
        } catch (e: Exception) {
          context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
            it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(it)
          }
        }
        return
      }
    }
    super.onReceive(context, intent)
  }
}
`;
}

function findKtFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findKtFiles(p));
    else if (entry.name.endsWith('.kt')) out.push(p);
  }
  return out;
}

const PATTERN = /^package\s+(\S+)[\s\S]*?class\s+(\w+)\s*:\s*ExpoWidgetsAppWidgetProvider\((".*?")\)\s*$/;

module.exports = function withWidgetLinks(config) {
  return withDangerousMod(config, [
    'android',
    async (cfg) => {
      const javaDir = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'java');
      let count = 0;
      for (const file of findKtFiles(javaDir)) {
        const src = fs.readFileSync(file, 'utf8');
        const m = src.trim().match(PATTERN);
        if (!m) continue;
        fs.writeFileSync(file, providerKt(m[1], m[2], JSON.parse(m[3])));
        count++;
      }
      if (count === 0 && process.env.EXPO_WIDGET_LINKS_STRICT !== '0') {
        throw new Error('withWidgetLinks: expo-widgets alıcı sınıfı bulunamadı. app.json eklenti sırasını kontrol edin.');
      }
      return cfg;
    },
  ]);
};
