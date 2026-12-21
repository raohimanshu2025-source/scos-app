# Test signing key (NOT secret)

`debug.keystore` is the standard Android *debug* key (store/key password `android`, alias `androiddebugkey`),
kept in the repo only so every test APK from GitHub is signed with the same key. Then a new test APK
installs over the old one instead of failing with "App not installed".

It is for the test app only. A Google Play release must use a separate, secret upload key
(see RozanaPay's android.yml for how that is done with repo secrets).
