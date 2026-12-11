/**
 * iOS derlemesi için expo-modules-jsi 58.0.24'e tek satırlık uyumluluk düzeltmesi.
 *
 * Sorun: Xcode 26.1–26.3 (Swift 6 modu) JavaScriptObject.swift içindeki withEncodedValue'da
 * `slot` işaretçisinin JavaScriptActor.assumeIsolated kapanışına taşınmasını
 * "sending 'slot' risks causing data races" hatası sayıyor.
 * Düzeltme: işaretçi kapanışa adres (UInt, Sendable) olarak taşınır ve içeride geri çevrilir.
 * Kapanış aynı iş parçacığında, eşzamanlı çalıştığı için davranış değişmez.
 *
 * Yalnızca CI'da (derle.yml) node_modules üzerinde çalışır; paket sürümü ya da kod farklıysa
 * hiçbir şey değiştirmeden hata verir ki düzeltme sessizce yanlış yere uygulanmasın.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..', 'node_modules', 'expo-modules-jsi');
const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
const file = join(root, 'apple', 'Sources', 'ExpoModulesJSI', 'Runtime', 'Values', 'JavaScriptObject.swift');

const before = `    try runtime._withUnsafeGuaranteedRef { runtime in
      try JavaScriptActor.assumeIsolated {
        try encode(JavaScriptValue.Slot(slot), runtime)
      }
    }`;
const after = `    // Nuvio CI düzeltmesi: işaretçi kapanışa Sendable bir adres olarak taşınır.
    let slotAddress = UInt(bitPattern: slot)
    try runtime._withUnsafeGuaranteedRef { runtime in
      try JavaScriptActor.assumeIsolated {
        let slot = UnsafeMutablePointer<facebook.jsi.Value>(bitPattern: slotAddress)!
        try encode(JavaScriptValue.Slot(slot), runtime)
      }
    }`;

const src = readFileSync(file, 'utf8');
if (src.includes('Nuvio CI düzeltmesi')) {
  console.log('expo-modules-jsi: düzeltme zaten uygulanmış');
  process.exit(0);
}
if (version !== '58.0.24') {
  console.error(`expo-modules-jsi sürümü ${version}; düzeltme 58.0.24 için yazıldı. Önce düzeltmesiz derlemeyi deneyin.`);
  process.exit(1);
}
const count = src.split(before).length - 1;
if (count !== 1) {
  console.error(`expo-modules-jsi: beklenen kod ${count} kez bulundu (1 olmalı); dosya değiştirilmedi.`);
  process.exit(1);
}
writeFileSync(file, src.replace(before, after));
console.log('expo-modules-jsi: JavaScriptObject.swift withEncodedValue düzeltmesi uygulandı');
