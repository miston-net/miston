# miston## Publishing Miston

The stable channel builds Windows x64 and the Android ARM64 APK. On a version tag, both jobs must succeed before the release becomes public. The website reads published releases; the apps use latest.json (Windows) and android.json (Android). A release must be newer than the installed version.

In Settings → Environments, create the release environment. Restrict it to trusted release tags. Configure the following environment variables and secrets. Keep repository credentials and private signing material out of source control.

| Environment variable | Value |
| --- | --- |
| WINDOWS_SOURCE_REPO and ANDROID_SOURCE_REPO | The owner/repository paths of the maintained **Miston** source trees |
| WINDOWS_SOURCE_REF and ANDROID_SOURCE_REF | Audited commit SHAs for each build |
| MICROSOFT_CLIENT_ID | Miston’s public client application ID |
| ANDROID_CERT_SHA256 | Lowercase SHA-256 certificate fingerprint, with no spaces or colons |

| Environment secret | Purpose |
| --- | --- |
| SOURCE_READ_TOKEN | Read-only access to both source repositories |
| TAURI_SIGNING_PRIVATE_KEY | The key matching the public key embedded in Miston Windows |
| TAURI_SIGNING_PRIVATE_KEY_PASSWORD | Key password if used |
| ANDROID_KEYSTORE_BASE64 | Base64 representation of the production Android keystore |
| ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS, ANDROID_KEY_PASSWORD | Android signing configuration |

Back up signing keys. Use the same Android application ID and signing certificate for each upgrade. If migrating an already-distributed Android build, confirm its signer before the first release. For Windows the updater signature authenticates the downloaded release; Authenticode signing for the installer is separate.

Before tagging, ensure the pinned sources include the latest launcher changes and all required build inputs. Pick a new stable version higher than the installed builds. Update the two source refs when changing sources. Push its vMAJOR.MINOR.PATCH tag to this repository; the workflow derives launcher versions from it.

Before distributing the first updater-enabled build, run an upgrade rehearsal on Windows and an Android device. Check the two optional prompts, the third-opening download, installer permissions, game and hosting activity, and retained player data.

## Verifying Windows downloads

Use a trusted copy of verify.mjs from this repository. Download Miston-Windows-x64.exe, Miston-Windows-x64.exe.sig, windows.record and windows.record.sig from the same release. In their folder run the following command with the expected release version.

    node verify.mjs Miston-Windows-x64.exe 2.9.1 windows.record

The verifier checks both signatures with the pinned Miston public key and compares the signed version and SHA-256 digest against the actual installer. Stop if any check fails. This is separate from Windows Authenticode. SHA256SUMS.txt covers the downloadable release files and can be checked with sha256sum --check SHA256SUMS.txt. A checksum by itself cannot prove who published a file.

Android uses the APK signing certificate pinned in the release environment. The release job checks it with apksigner. Keep the same signing certificate for future updates. Never upload private keys to this repository.
