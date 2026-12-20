# Language and type in Puzzley

The EN or RO button shows the current language. Open it to choose **System** (the default), **English** or **Română**. The selected option is marked visually and with `aria-pressed`.

System scans the user's list in order for the first English or Romanian language tag. Regions and scripts do not affect the match. For example, French followed by Romanian (Moldova) and English selects Romanian. With no supported language, Puzzley uses English. The web version reads `navigator.languages`, falling back to `navigator.language`. Android supplies the list before the game or privacy page starts, using [system locales on API 33+](https://developer.android.com/reference/android/app/LocaleManager#getSystemLocales()), [system configuration on API 24–32](https://developer.android.com/reference/android/content/res/Configuration#getLocales()) and the single configured locale on API 21–23.

The only override is `puzzley:language` in the game's local storage. System removes it. Selecting a language while storage is unavailable displays a session-only warning. Progress keys and the Android asset origin are unchanged. Android refreshes on configuration changes and resume. The browser handles language changes and page restoration. A refresh updates an active board in place. Android's document picker and external camera app control their own language. Puzzley requests no Android camera or media permission. On iOS, the system uses the existing English and Romanian usage descriptions. The public support and privacy documents remain bilingual. The packaged privacy page follows the game.

## Font recommendation

Keep the existing offline **Nunito Bold → system-ui → sans-serif** stack. The WOFF costs 17,680 bytes. Its rounded terminals and broad forms suit the illustrated menu. Android's [SystemFonts API](https://developer.android.com/reference/android/graphics/fonts/SystemFonts#getAvailableFonts()) enumerates installed files from API 29. It supplies neither translations nor a guarantee of identical families across devices. [Android permits manufacturers to change fallback fonts](https://source.android.com/docs/core/fonts/custom-font-fallback). WebView also decides which local faces are available to CSS.

I checked Unicode maps with fontTools against the game's bilingual strings, book and scene titles, songs, Romanian uppercase and lowercase letters, symbols and celebration glyphs. The Android sample was the SDK Android 11 default x86_64 system image (x86_64-30_r11). These results describe that image. Character coverage alone does not verify shaping or the selected fallback on another device.

- Nunito 3.602 and Android Roboto Bold 2.138 contain Ăă Ââ Îî Șș Țț, including the comma-below forms U+0218–U+021B. Both need fallback for ↻, ▾, ★, ☆ and ✓. Nunito also needs ≤. Noto Sans Symbols covers these on this image. Noto Color Emoji covers the illustrated celebration emoji.
- Roboto Bold is the closest general-purpose option tested. It is more angular. Roboto Condensed and Noto Serif also cover Romanian but change proportions or add serifs. Coming Soon, Dancing Script Bold and Carrois Gothic SC lack Ăă Șș Țț on this image.
- Installed fonts work offline and would save the WOFF payload. A family swap would make layout depend on the device. For future languages, check new characters against the packaged font and device fallback. Test narrow and landscape screens on the oldest target and a second manufacturer's device. Bundle a licensed script subset only if fallback leaves missing glyphs or clips text. Use SVG for essential icons if symbol coverage proves unreliable.

### Layout sample

Standalone Chromium, 320 × 568 CSS px, Romanian, same build. The comparison loaded the Android image's local Roboto Bold file only for measurement. Both language dialogs measured 301 × 253 CSS px rounded, with no wrapped options. Canvas text widths at 18 px and weight 700 were as follows.

| Label | Nunito | Roboto |
|---|---:|---:|
| Joacă din nou | 113 | 116 |
| Limba sistemului | 144 | 139 |
| Confidențialitate | 142 | 143 |
| Păstrează progresul | 170 | 171 |

| Bundled Nunito | Android Roboto sample |
|---|---|
| ![Romanian language picker in Nunito](locale-nunito.png) | ![Romanian language picker in Roboto](locale-roboto.png) |

## Verification

Run `npm test` for the browser checks, including translation pairs and locale behavior. Run `python scripts/export-web.py` then `node tests/locale.cjs out/puzzley-web.html` for the offline export. After `npm run build:store`, run `node tests/locale.cjs out/mobile/index.html` and `npm run test:store`. The store tests also use three separate Chromium processes sharing a temporary profile, with intercepted offline assets and simulated Android locale lists at the app origin. To check the native toast and pre-JavaScript update notice without the SDK, run these commands from the repository root with a JDK.

```sh
mkdir -p out/native
javac -encoding UTF-8 -d out/native android/src/com/rusbogdan/puzzley/NativeLanguage.java tests/NativeLanguageTest.java
java -cp out/native com.rusbogdan.puzzley.NativeLanguageTest
```

On a device, separately change the ordered system languages, override in the game, force-stop and reopen, return to System, and switch languages during a puzzle. Check the tray, active selection, scores, privacy navigation and camera cancellation.
