#!/usr/bin/env bash
# Builds a signed debug APK, use build-play-bundle.sh for Play.
set -euo pipefail

HERE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd -- "$HERE/.." && pwd)"
WEB="${PUZZLEY_WEB_DIR:-$ROOT/web}"
if [[ "${PUZZLEY_ANDROID_MODE:-debug}" == play ]]; then
    exec bash "$HERE/build-play-bundle.sh" "$@"
fi
OUTPUT="${1:-$ROOT/out/puzzley-debug.apk}"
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
mapfile -t javaFiles < <(find "$HERE/src" -name '*.java' -type f | LC_ALL=C sort)
"${compiler[@]}" -source 8 -target 8 -encoding UTF-8 \
    -bootclasspath "$PLATFORM" -d "$stage/classes" "${javaFiles[@]}"
mapfile -t classes < <(find "$stage/classes" -name '*.class' -type f | LC_ALL=C sort)
"$BT/d8" --min-api 21 --lib "$PLATFORM" --debug --output "$stage/dex" "${classes[@]}"
"$BT/aapt2" compile --dir "$HERE/res" -o "$stage/res.zip"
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
