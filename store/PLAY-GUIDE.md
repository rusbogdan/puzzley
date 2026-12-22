> Historical kit. Use [publication.md](../publication.md) for the current candidate. Earlier signing and testing claims apply only to the old kit.

# Puzzley · Your first Google Play release

Start in [Google Play Console](https://play.google.com/console/). Use the account authorized to publish for TIMEL.ES SRL. The signed file is ready for **internal testing**. No release has been submitted to Google.

| Console field | Value |
| --- | --- |
| App name / story world | Puzzley / Alidomia |
| Game category and proposed price | Puzzle · Free |
| Package | `com.rusbogdan.puzzley` |
| Release / version code | 0.5.1 / 6 |
| Android target / minimum | API 36 / API 21, with an updated Android System WebView |
| Default and additional language | English (United States) and Romanian |
| Contact | office@timel.es |
| Privacy policy | [https://rusbogdan.github.io/puzzley/privacy.html](https://rusbogdan.github.io/puzzley/privacy.html) |
| Support website | [https://rusbogdan.github.io/puzzley/support.html](https://rusbogdan.github.io/puzzley/support.html) |

## 1. Find the upload and protect the key

Open `out/Play-0.5.1` in the local repository, or unzip `out/Play-0.5.1.zip`. Use **Puzzley-Play.aab** for the App bundles field. The other files are listing materials. Keep the ZIP private. The public APK is a separate preview app with a different package and test certificate.

The upload key is already set up in `%LOCALAPPDATA%\Puzzley\PlayUpload` on the signing PC. Its password is protected by this Windows profile. Copying that encrypted password to a new PC will not make it usable there.

1. Connect your private offline drive. Create an empty, unsynced folder on it. Generate and save a separate backup password in your password manager, at least 20 random printable ASCII characters without spaces.
2. Open PowerShell in the repository root. Replace the example folder below with the one you just created. Enter the new password twice at the hidden prompts.
3. Wait for **Verified upload certificate**. Store the drive separately from the password and disconnect it. This re-encrypts a copy of the same key. The alias is `puzzley-upload`. Never post a private key, the password or its backup to GitHub or chat.

```powershell
pwsh -File .\android\backup-upload.ps1 -DestinationDirectory "E:\Private\Puzzley"
```

Google will keep a separate app signing key for installs through Play. If an upload key is ever lost, use [Play App Signing and upload key reset](https://support.google.com/googleplay/android-developer/answer/9842756).

## 2. Verify the publisher

1. If the company already has an account, select it. Check **Developer account → Account details** and resolve any pending identity or contact checks. Avoid opening a duplicate account.
2. For a new company account, choose **Organization**. Have the authorized representative accept the agreement and pay the one-time US$25 registration fee. See [account setup](https://support.google.com/googleplay/android-developer/answer/6112435).
3. Match the company's registered legal name and address to its D-U-N-S record and Google payments profile. Prepare the organization website, phone, monitored developer email and any documents requested. Verify control of the company website if prompted. The game support page is separate from proof of the company domain. See [organization verification](https://support.google.com/googleplay/android-developer/answer/13628312).
4. Confirm which developer name and contact details Google will display. Complete any trader, regional or distribution declarations shown for your intended countries. Review rights to the game, artwork, name and music before accepting declarations.

## 3. Create the game once

1. Open **All apps → Create app**. Choose **English (United States)**, enter **Puzzley**, select **Game**, and confirm **Free** if that is the intended launch model. Once offered free, the game cannot switch to paid under the same package. See [pricing rules](https://support.google.com/googleplay/android-developer/answer/6334373).
2. Enter **office@timel.es** if requested. Read the policy, export and signing declarations before agreeing. Click **Create app**. Follow the [app setup instructions](https://support.google.com/googleplay/android-developer/answer/9859152) if Console groups these tasks differently.
3. The first bundle establishes the permanent package. If asked, use `com.rusbogdan.puzzley`. Stop if it is already claimed or Console reports an unexpected certificate or package. Check for an existing listing first.
4. After the upload, check **Android developer verification → Package name registration**. Confirm that Google registered this package to the right account. If it is pending or ineligible for automatic registration, follow the ownership prompts in [Google’s package registration guide](https://support.google.com/googleplay/android-developer/answer/16984799?hl=en).

## 4. Install the Play version on your phone

1. Go to **Test and release → Testing → Internal testing → Testers**. Create a list with the Google account used in the Play Store on your phone. Select the list, set the feedback email to **office@timel.es** and save.
2. Open **Releases → Create new release**. For this first Play release, choose the default Google-generated app signing key unless the company specifically needs a shared signing identity across stores. Keep the local upload key private. [Signing options](https://support.google.com/googleplay/android-developer/answer/9842756)
3. Drag **Puzzley-Play.aab** into **App bundles**. Wait for processing. Confirm package, version **0.5.1 (6)**, target **36** and the absence of unexpected permissions. Resolve any blocking errors before continuing. [Target API guidance](https://developer.android.com/google/play/requirements/target-sdk)
4. Use **0.5.1 (6) · Alidomia** as the internal release name. Paste the corresponding `listing/<language>/release-notes.txt` inside the language tags Console provides. If only English is available, add Romanian in step 5 and use it in the next release draft.
5. Save, preview and roll out **to internal testing**. Complete any dashboard prerequisite Google displays. Return to **Testers**, copy the opt-in link and open it on your phone with the listed Google account. Accept the invitation and install from the Play link. Allow processing time if the link is initially unavailable. [Internal testing guide](https://support.google.com/googleplay/android-developer/answer/9845334)
6. Launch **Puzzley**. **Puzzley Preview** can coexist and keeps separate progress. An old sideloaded 0.4 build can conflict because it used the same package with another certificate. Use another device if its progress matters. Uninstalling deletes local progress.

## 5. Fill in the listing

Open **Grow users → Store presence → Main store listing** or use the dashboard’s store listing task. In **Store settings**, choose **Game → Puzzle**, add the contact email and paste the support URL from the table. Confirm the email receives messages.

| Field | File in the extracted kit |
| --- | --- |
| App name | `listing/en-US/title.txt` |
| Short description | `listing/en-US/short.txt` |
| Full description | `listing/en-US/full.txt` |
| App icon | `media/icon-512.png` |
| Feature graphic | `media/feature-1024x500.png` |
| Phone screenshots | All five files under `media/en-US/` in numeric order |

Save English. Use **Manage translations → Add language → Romanian**. Repeat using `listing/ro-RO/` and `media/ro-RO/`. Keep the shared icon and feature graphic. Preview both listings. These are native Android emulator screenshots at 1080 × 1920. Use actual tablet captures if Console asks for tablet-specific media. See [Google’s image requirements](https://support.google.com/googleplay/android-developer/answer/9866151).

## 6. Complete App content

Use **Policy and programs → App content** and work through every outstanding item on the dashboard. These suggested answers describe the reviewed offline build. The publisher must confirm the final answers. [Google’s review checklist](https://support.google.com/googleplay/android-developer/answer/9859455)

- **Privacy policy** — Paste the public [privacy URL](https://rusbogdan.github.io/puzzley/privacy.html). Open it while signed out. Verify the publisher, contact, photo handling, retention and deletion instructions. The store build also has a local policy link. [User data requirements](https://support.google.com/googleplay/android-developer/answer/10144311)
- **App access** — All core features are available without signing in. There are no credentials. If reviewer notes are requested, use the text below.
- **Ads and advertising ID** — No ads or advertising ID use in this build. There is no ad or analytics SDK.
- **Content ratings** — Start the IARC questionnaire with a monitored email. Choose a game and answer for all nine books and the optional photo feature. There is no chat, public posting, gambling or in-app purchasing. Review the ratings calculated for each territory.
- **Target audience and content** — The timer offers 4–6, 7–9 and 10+ settings. If the intended audience is children aged 4–12, the corresponding Console groups are **5 and under**, **6–8** and **9–12**. Confirm developmental suitability and actual marketing before selecting any groups. The timer is not an age gate. Child audiences trigger [Families requirements](https://support.google.com/googleplay/android-developer/answer/9893335). In particular review camera use, parental expectations and third-party services. Consult [target audience guidance](https://support.google.com/googleplay/android-developer/answer/9867159?hl=en).
- **Data safety** — Based on the offline build, the proposed answer to collecting or sharing required data types is **No**. Confirm against [Google’s definitions](https://support.google.com/googleplay/android-developer/answer/10787469) before certifying. The manifest declares no permissions, including Internet. No accounts, telemetry or remote image input are present. Android’s picker supplies a single selected file. The external camera app writes a capture to a temporary destination. Puzzle processing and progress stay on device. Old camera files are cleared on a later launch after one day or by the OS. Review any transfers to another app or provider separately. Reassess if you add an SDK, network features or cloud saves.
- **Other declarations** — Answer all applicable questions, including government, news, financial and health features. None of those services are part of this game. Resolve any additional country-specific prompts.

### Reviewer notes

> No login or purchase is required. Select a picture, choose 10 pieces and tap Play. Drag a piece onto the board or tap Hint. The book selector opens nine collections. Options controls music, rotation and the timer. My photo opens an optional picker or camera. All included puzzles work without photos. The privacy policy is below the main menu.

## 7. Check the actual Play install

- [ ] Cold launch and reopen in airplane mode. Check Alidomia below the logo, switch languages, open all nine books and verify the policy link.
- [ ] Finish a 10-piece puzzle. Restart, confirm saved progress, then try 100 pieces, both cut styles, zoom, hints, timer, rotation and guide toggling.
- [ ] Use a non-sensitive test image. Try choosing, cancelling and taking a photo. Check denial or unavailable camera behavior, large images, backgrounding and returning to play.
- [ ] Test a small screen and a recent gesture-navigation phone. Rotate mid-game and check edge controls, sound interruptions and suspend/resume. Test an older device if available and check responsiveness, heating and battery drain. Use disposable test progress to check deletion.
- [ ] Review the pre-launch report when available, Android vitals and tester feedback. Resolve launch failures, freezes, permission surprises or layout issues before promotion.

For a **personal developer account created after November 13, 2023**, a separate closed test requires at least **12 testers continuously opted in for 14 days**. Use **Testing → Closed testing**, invite testers, get real feedback and apply for production access from the dashboard. Internal testing does not count toward that requirement. This rule is specific to those personal accounts. Follow any additional requirements shown for your organization. [Testing rules](https://support.google.com/googleplay/android-developer/answer/14151465)

## 8. Submit when ready

1. Confirm all dashboard tasks and package registration are complete. Check the free price, the two listings and the intended countries under **Test and release → Production → Countries/regions**. Select only markets the company can support and is eligible to serve.
2. Promote the tested release to **Production** or create a release and use **Add from library** to select version code **6**. Reuse the tested bundle. If you changed the build, use a higher unused version code and retest it.
3. Review both sets of release notes, device coverage, warnings, policy declarations and release availability. Fix blocking errors. Review any other queued changes under **Publishing overview**.
4. Proceed with **Start rollout to production** and **Send changes for review** as prompted only when ready for public availability. The first release may go live after approval. Monitor review status, the contact inbox and Android vitals. See [release and rollout instructions](https://support.google.com/googleplay/android-developer/answer/9859348).
5. For updates, keep the same package and upload key. Increment the version code, rebuild, sign with `pwsh -File android/sign-upload.ps1` and repeat internal testing.
