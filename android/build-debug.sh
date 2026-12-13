#!/usr/bin/env bash
# Builds a signed debug APK, or the offline Play candidate via build-play-bundle.sh.
set -euo pipefail

HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd -- "$HERE/.." && pwd)"
WEB="${PUZZLEY_WEB_DIR:-$ROOT/web}"
MODE="${PUZZLEY_ANDROID_MODE:-debug}"
case "$MODE" in
    debug) OUTPUT="${1:-$ROOT/out/puzzley-debug.apk}" ;;
    play) OUTPUT="${1:-$ROOT/out/puzzley-play-unsigned.aab}"
          : "${BUNDLETOOL_JAR:?Set BUNDLETOOL_JAR to an official bundletool release JAR}"
          BUNDLETOOL_JAR="$(realpath "$BUNDLETOOL_JAR")" ;;
    *) echo "Unsupported Android build mode: $MODE" >&2; exit 2 ;;
esac
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
KEY="${PUZZLEY_DEBUG_KEYSTORE:-$ROOT/out/puzzley-debug.jks}"
if [[ -z "$SDK" ]]; then
    echo 'Set ANDROID_SDK_ROOT to a local Android SDK.' >&2
    exit 2
fi
BT="$SDK/build-tools/36.0.0"
PLATFORM="$SDK/platforms/android-36/android.jar"
for tool in aapt2 d8 zipalign apksigner; do
    if [[ ! -x "$BT/$tool" ]]; then echo "Missing build-tools;36.0.0: $tool" >&2; exit 2; fi
done
if [[ ! -f "$PLATFORM" || ! -f "$WEB/index.html" ]]; then
    echo 'Need platforms;android-36 and a Puzzley web directory with index.html.' >&2
    exit 2
fi
command -v java >/dev/null
command -v keytool >/dev/null
command -v zip >/dev/null

# The default is a JDK. A pinned Eclipse compiler can be supplied for a JRE-only image.
if [[ -n "${PUZZLEY_ECJ_JAR:-}" ]]; then compiler=(java -jar "$PUZZLEY_ECJ_JAR"); else
    command -v javac >/dev/null
    compiler=(javac)
fi

stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
mkdir -p "$stage/classes" "$stage/dex" "$stage/assets/web"
cp -R -- "$WEB/." "$stage/assets/web/"
MANIFEST="$HERE/AndroidManifest.xml"
if [[ "$MODE" == play ]]; then
    # Build from the same assets but prevent network requests at both the UI and OS permission boundaries.
    grep -q 'data-store-mode="false"' "$stage/assets/web/index.html"
    sed 's/data-store-mode="false"/data-store-mode="true"/' "$stage/assets/web/index.html" > "$stage/store.html"
    mv "$stage/store.html" "$stage/assets/web/index.html"
    cp -- "$ROOT/store/privacy.html" "$stage/assets/web/privacy.html"
    MANIFEST="$stage/AndroidManifest.xml"
    sed '/android:name="android.permission.INTERNET"/d' "$HERE/AndroidManifest.xml" > "$MANIFEST"
    if grep -q 'android.permission.INTERNET' "$MANIFEST"; then exit 2; fi
fi
mapfile -t javaFiles < <(find "$HERE/src" -name '*.java' -type f | LC_ALL=C sort)
"${compiler[@]}" -source 8 -target 8 -encoding UTF-8 \
    -bootclasspath "$PLATFORM" -d "$stage/classes" "${javaFiles[@]}"
mapfile -t classes < <(find "$stage/classes" -name '*.class' -type f | LC_ALL=C sort)
"$BT/d8" --min-api 21 --lib "$PLATFORM" --debug --output "$stage/dex" "${classes[@]}"
"$BT/aapt2" compile --dir "$HERE/res" -o "$stage/res.zip"
if [[ "$MODE" == play ]]; then
    "$BT/aapt2" link -I "$PLATFORM" --manifest "$MANIFEST" --proto-format \
        -A "$stage/assets" -R "$stage/res.zip" -o "$stage/proto.apk"
    mkdir -p "$stage/base/manifest" "$stage/base/dex"
    unzip -q "$stage/proto.apk" -d "$stage/base"
    mv "$stage/base/AndroidManifest.xml" "$stage/base/manifest/AndroidManifest.xml"
    mv "$stage/dex/classes.dex" "$stage/base/dex/"
    (cd -- "$stage/base"; LC_ALL=C zip -q -r "$stage/base.zip" .)
    mkdir -p -- "$(dirname -- "$OUTPUT")"
    java -jar "$BUNDLETOOL_JAR" build-bundle --modules="$stage/base.zip" --output="$stage/verified.aab"
    java -jar "$BUNDLETOOL_JAR" validate --bundle="$stage/verified.aab"
    mv -- "$stage/verified.aab" "$OUTPUT"
    printf 'Unsigned Play candidate: %s\n' "$OUTPUT"
    exit 0
fi
"$BT/aapt2" link -I "$PLATFORM" --manifest "$MANIFEST" \
    --debug-mode -A "$stage/assets" -R "$stage/res.zip" -o "$stage/unsigned.apk"
zip -j -q "$stage/unsigned.apk" "$stage/dex/classes.dex"
"$BT/zipalign" -f -p 4 "$stage/unsigned.apk" "$stage/aligned.apk"

mkdir -p -- "$(dirname -- "$KEY")" "$(dirname -- "$OUTPUT")"
if [[ ! -f "$KEY" ]]; then
    (umask 077; keytool -genkeypair -keystore "$KEY" -storetype PKCS12 -alias androiddebugkey \
        -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 10000 \
        -dname "CN=Puzzley Local Debug" >/dev/null)
fi
"$BT/apksigner" sign --ks "$KEY" --ks-key-alias androiddebugkey --ks-pass pass:android \
    --key-pass pass:android --out "$OUTPUT" "$stage/aligned.apk"
"$BT/apksigner" verify --verbose "$OUTPUT"
"$BT/zipalign" -c -p 4 "$OUTPUT"
printf 'APK: %s\n' "$OUTPUT"
