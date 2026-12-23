package com.rusbogdan.puzzley;

import java.util.Locale;

/** Offline fallback before JavaScript is available. See web/world.js for the same language order. */
final class NativeLanguage {
    private NativeLanguage() {}

    private static final String[] CODES = {
        "en",
        "ro",
        "ar",
        "bn",
        "da",
        "de",
        "es",
        "fa",
        "fr",
        "hi",
        "id",
        "it",
        "ja",
        "ko",
        "mr",
        "ms",
        "nb",
        "nl",
        "pl",
        "pt",
        "ru",
        "sv",
        "ta",
        "te",
        "th",
        "tl",
        "tr",
        "uk",
        "ur",
        "vi",
        "zh"
    };
    private static final String[] UPDATE = {
        "Update Android System WebView, then reopen Puzzley.",
        "Actualizează Android System WebView, apoi redeschide Puzzley.",
        "قم بتحديث Android System WebView ، ثم أعد فتح اللعبة.",
        "অ্যান্ড্রয়েড সিস্টেম ওয়েবভিউ আপডেট করুন, তারপরে গেমটি পুনরায় চালু করুন।",
        "Opdater Android System WebView og åbn spillet igen.",
        "Aktualisieren Sie das Android-System WebView und öffnen Sie das Spiel erneut.",
        "Actualice Android System WebView y vuelva a abrir el juego.",
        "به روز رسانی سیستم آندروید WebView، و سپس بازی را بازگشایی کنید.",
        "Mettez à jour Android System WebView, puis rouvrez le jeu.",
        "एंड्रॉइड सिस्टम वेबव्यू अपडेट करें, फिर गेम को फिर से खोलें।",
        "Update Android System WebView, kemudian membuka kembali permainan.",
        "Aggiornare Android System WebView, quindi riaprire il gioco.",
        "AndroidシステムのWebViewを更新し、その後ゲームを再開してください。",
        "Android System WebView를 업데이트한 다음 게임을 다시 엽니다.",
        "अँड्रॉइड सिस्टम वेबव्यू अद्ययावत करा, नंतर गेम पुन्हा उघडा.",
        "Kemas kini Android System WebView, kemudian buka semula permainan.",
        "Oppdater Android System WebView og åpne spillet igjen.",
        "Update Android System WebView en open het spel opnieuw.",
        "Zaktualizuj Android System WebView, a następnie ponownie otwórz grę.",
        "Atualizar o Android System WebView e, em seguida, reabrir o jogo.",
        "Обновите Android System WebView, затем вновь откройте игру.",
        "Uppdatera Android System WebView och öppna spelet igen.",
        "Android கணினி WebView ஐப் புதுப்பிக்கவும், பின்னர் விளையாட்டை மீண்டும் திறக்கவும்.",
        "Android సిస్టమ్ WebView ను నవీకరించండి, ఆపై ఆటను తిరిగి తెరవండి.",
        "อัปเดต Android System WebView จากนั้นเปิดเกมอีกครั้ง",
        "I-update ang Android System WebView, pagkatapos ay muling buksan ang laro.",
        "Android System WebView'ı güncelleyin, sonra oyunu yeniden açın.",
        "Оновлення системи Android WebView, а потім знову відкрийте гру.",
        "اینڈرائیڈ سسٹم ویب ویو کو اپ ڈیٹ کریں، پھر گیم کو دوبارہ کھولیں۔",
        "Cập nhật Android System WebView, sau đó mở lại trò chơi.",
        "更新安卓系统WebView,然后重新打开游戏。"
    };
    private static final String[] CAMERA = {
        "Camera unavailable. Pick a photo instead.",
        "Camera nu este disponibilă. Alege o fotografie.",
        "الكاميرا غير متوفرة. اختر صورة بدلاً من ذلك.",
        "ক্যামেরাটি অনুপলব্ধ। পরিবর্তে একটি ছবি নির্বাচন করুন।",
        "Kameraet er ikke tilgængeligt. Vælg et foto.",
        "Die Kamera ist nicht verfügbar. Wählen Sie stattdessen ein Foto.",
        "La cámara no está disponible. En su lugar, elige una foto.",
        "دوربین در دسترس نیست. به جای آن یک عکس انتخاب کنید.",
        "La caméra est indisponible. Choisissez plutôt une photo.",
        "कैमरा अनुपलब्ध है। इसके बजाय एक फोटो चुनें।",
        "Kameranya tidak tersedia. Pilih foto sebagai gantinya.",
        "La fotocamera non è disponibile. Scegli invece una foto.",
        "カメラは利用できません。 代わりに写真を選んでください。",
        "카메라는 사용할 수 없습니다. 대신 사진을 선택한다.",
        "कॅमेरा उपलब्ध नाही. त्याऐवजी फोटो निवडा.",
        "Kamera tidak boleh didapati. Pilih gambar.",
        "Kameraet er utilgjengelig. Velg et bilde.",
        "De camera is niet beschikbaar. Kies in plaats daarvan een foto.",
        "Kamera jest niedostępna. Zamiast tego wybierz zdjęcie.",
        "A câmera não está disponível. Escolha uma foto em vez disso.",
        "Камера недоступна. Вместо этого выберите фотографию.",
        "Kameran är inte tillgänglig. Välj ett foto.",
        "கேமரா கிடைக்கவில்லை. அதற்கு பதிலாக ஒரு புகைப்படத்தைத் தேர்ந்தெடுக்கவும்.",
        "కెమెరా ఖాళీగా ఉంది. బదులుగా ఒక చిత్రాన్ని ఎంచుకోండి.",
        "กล้องไม่สามารถใช้งานได้ เลือกรูปแทน",
        "Hindi available ang camera. Pumili ng isang larawan sa halip.",
        "Kamera mevcut değil. Bunun yerine bir fotoğraf seçin.",
        "Камера недоступна. Замість цього виберіть фотографію.",
        "کیمرہ دستیاب نہیں ہے۔ اس کے بجائے تصویر کا انتخاب کریں۔",
        "Camera không có sẵn. Chọn một bức ảnh thay thế.",
        "摄像头无法使用。 选择一张照片。"
    };

    static int choose(String... tags) {
        for (String tag : tags) {
            String code = Locale.forLanguageTag(tag.replace('_', '-')).getLanguage();
            if ("in".equals(code)) code = "id";
            if ("fil".equals(code)) code = "tl";
            if ("no".equals(code)) code = "nb";
            for (int i = 0; i < CODES.length; i++) {
                if (CODES[i].equals(code)) return i;
            }
        }
        return 0;
    }

    static String cameraUnavailable(int language) {
        return CAMERA[language];
    }

    static String updatePage(int language) {
        StringBuilder page = new StringBuilder("<!doctype html><html lang='")
            .append(CODES[language])
            .append("'><meta charset='utf-8'><meta name='viewport' content='width=device-width, initial-scale=1'>")
            .append("<body style='font:1.2em sans-serif;background:#e2f6ff;padding:1.5em'><h1>Puzzley</h1>");
        for (int i = 0; i < CODES.length; i++) {
            page.append("<p dir='auto' lang='").append(CODES[i]).append("' data-language")
                .append(i == language ? ">" : " hidden>").append(UPDATE[i]).append("</p>");
        }
        return page.append("<script src='world.js'></script><script src='locale.js'></script></body></html>").toString();
    }
}
