#!/usr/bin/env bash
# Gradle'sız derleme: Android SDK + JDK 17 yeter. Çıktı: Wavelength.apk
# aynikafa.keystore dosyasını sakla: aynı imza olmadan güncelleme üstüne kurulmaz.
set -euo pipefail
cd "$(dirname "$0")"
SDK="${ANDROID_HOME:-$(cygpath -m "$LOCALAPPDATA")/Android/Sdk}"
BT="$SDK/build-tools/36.0.0"; JAR="$SDK/platforms/android-36/android.jar"
rm -rf build; mkdir -p build/classes build/dex
"$BT/aapt2" compile --dir app/res -o build/res.zip
"$BT/aapt2" link -o build/base.apk -I "$JAR" --manifest app/AndroidManifest.xml -A app/assets \
  --min-sdk-version 26 --target-sdk-version 34 --version-code 4 --version-name 1.2.1 build/res.zip
javac -encoding UTF-8 -source 17 -target 17 -nowarn -classpath "$JAR" -d build/classes app/java/com/aynikafa/game/*.java
java -cp "$BT/lib/d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib "$JAR" --output build/dex $(find build/classes -name '*.class')
jar ufM build/base.apk -C build/dex classes.dex
"$BT/zipalign" -f -p 4 build/base.apk build/aligned.apk
[ -f aynikafa.keystore ] || keytool -genkeypair -keystore aynikafa.keystore -storepass android -keypass android \
  -alias oyun -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Ayni Kafa"
java -jar "$BT/lib/apksigner.jar" sign --ks aynikafa.keystore --ks-pass pass:android --out Wavelength.apk build/aligned.apk
java -jar "$BT/lib/apksigner.jar" verify --verbose Wavelength.apk | head -5
"$BT/aapt2" dump badging Wavelength.apk | grep -E "^package|sdkVersion|targetSdk|application-label:|permission|launchable"
