# Google Play and App Store preparation

See the [0.5.0 release report](RELEASE.md) and [iOS instructions](../ios/README.md). The same bilingual listing can be used as a starting point for both stores.

**Local candidate awaiting publication review.** This is the free, offline Android edition: 162 original Povestara storybook illustrations, no ads, no in-app purchases, no accounts or tracking. A device photo or camera capture stays on the device. Unlike the public web and ordinary test APK, the Play edition hides URL input and has no Android internet permission. Do not copy the Play privacy disclosures to the network-capable web or test editions.

## Publisher details supplied by the owner

- Organization and proposed public developer name: TIMEL.ES SRL.
- Public support and privacy contact: office@timel.es.
- Intended launch: worldwide where the Play Console permits and the publisher qualifies.
- No account/app registration reported; candidate package is `com.rusbogdan.puzzley`. Keep it for test upgrade continuity unless the publisher chooses a company namespace before registering the listing.
- Suggested English and Romanian listings and 6–8 audience band pending publisher confirmation.

## Proposed listing

| | English | Română |
|---|---|---|
| Name | Puzzley | Puzzley |
| Short description | Storybook jigsaws with magical friends and your own photos. | Puzzle-uri cu prieteni fermecați și fotografiile tale. |
| Category | Games → Puzzle | Jocuri → Puzzle |

**English:** Pick a picture from nine illustrated collections in Povestara, or make a puzzle from a photo on your device. Start with ten pieces or go all the way to one hundred. Pieces snap together when they match. Start with a guide, hide it for a challenge, or turn on quarter-turns. Pick a layered soundtrack and replay any completed puzzle. Play at your own pace or turn on the optional timer to earn up to three stars at a pace suited to the selected age band. Play offline, with no ads, accounts or in-app purchases.

**Română:** Alege o imagine din nouă colecții ilustrate din Povestara sau creează un puzzle dintr-o fotografie de pe dispozitiv. Începe cu zece piese sau încearcă o provocare de o sută. Piesele potrivite se prind una de alta. Joacă-te cu imaginea ajutătoare sau ascunde-o, rotește piesele și alege o melodie. Poți rejuca oricând un puzzle terminat. Încearcă, dacă vrei, jocul cronometrat, cu până la trei stele și timpi adaptați grupei de vârstă alese. Jocul funcționează offline, fără reclame, conturi sau achiziții în aplicație.

## Before upload or publication

1. Set up and verify the company’s [organization developer account](https://support.google.com/googleplay/android-developer/answer/13628312), including D-U-N-S, matching Google payments profile details, website and contact verification; complete any required regional trader or distribution declarations. Confirm package ID, age bands and languages before submission. Never select a broad audience just to avoid Families review.
2. Publish the store kit’s public `privacy.html` and `support.html` together at a stable public HTTPS URL with the confirmed privacy contact and account identity as necessary. The same content is packaged locally in the store build. No sign-in, geographic wall or PDF-only policy. No hosting or publisher identification is implied by this draft.
3. Build the offline candidate with [the Android guide](../android/README.md). Sign the AAB on the authorized publisher’s machine with its Play upload key and enroll in Play App Signing. Do not post passwords or keys in chat or commit them. The downloadable debug APK is not a Play upload.
4. Use only bundled illustrations in screenshots. Verify 512 × 512 icon, 1024 × 500 feature graphic and current screenshot requirements against [Google’s preview guidance](https://support.google.com/googleplay/android-developer/answer/9866151). Use truthful in-game images with interface language matching the listing when possible.
5. The publisher reviews [App content](https://support.google.com/googleplay/android-developer/answer/9859455): pricing, ads (none), app access (no login), target audience, Families policy, content rating, privacy and Data safety. The technical candidate has no networking or SDK telemetry. Locally accessed media and camera behavior still need an accurate disclosure and Play reviewer/owner approval. Complete account/identity and any market-specific verification in Console; do not infer acceptance.
6. Install the exact signed candidate on a real Android phone/tablet, including recent Android with gesture navigation and older supported hardware. Play a preset offline, take and pick a photo, cancel both, verify rotation and resume, check in-app privacy navigation, system-bar insets, mute, text fit and tablet layout. Keep personal photos out of evidence.
7. For personal accounts created after November 13, 2023, [Google’s production access process](https://support.google.com/googleplay/android-developer/answer/14151465) requires at least 12 closed-test participants opted in continuously for at least 14 days. The account owner confirms what applies and performs submission. No test invitations or account changes have been made.

## App Store listing draft

- Name — Puzzley
- Subtitle — Storybook jigsaw puzzles / Puzzle-uri din povești
- Category — Games, Puzzle
- Keywords (English) — jigsaw,unicorn,panda,storybook,animals,offline,photo,shapes,magic
- Keywords (Romanian) — puzzle,unicorn,panda,povești,animale,fotografii,forme,magie
- Review notes — No login or purchase is required. Tap Play for the first puzzle. The book selector opens all nine collections. Options controls music, rotation and the optional timer. My photo opens a local picker or camera. You can play every built-in puzzle without granting photo or camera access. The privacy link is beneath the game menu.

Use the descriptions above. Confirm the publisher identity and review the [App Store screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications). Drafts in out/store include 1320 × 2868 iPhone and 2064 × 2752 iPad images, and 1080 × 1920 Android images. Capture final images in each intended language on native builds.

## Prepared listing artwork

- [512 × 512 icon](media/icon-512.png)
- [1024 × 500 feature graphic](media/feature-1024x500.png)
- Previous 0.4 phone screenshot drafts: [gallery](media/01-gallery.jpg), [gameplay](media/02-playing.jpg), captured from the offline Play game in a 1080 × 1920 mobile browser viewport. These contain bundled artwork only; replace or supplement them with physical phone/tablet screenshots if needed by the listing.
