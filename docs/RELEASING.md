# Releasing

Android only updates an app that carries the same signature. Lose the key and nobody can update any more, so keep two copies in safe places. Never put it in the repository, a chat or a mail.

**Once: make the key** (needs Java):

```
keytool -genkeypair -storetype PKCS12 -keystore tripletdash.p12 -alias tripletdash -keyalg RSA -keysize 4096 -validity 12000 -dname "CN=TripletDash"
```

Put it into the repository settings under *Secrets and variables → Actions*:

- `KEYSTORE_BASE64`: the file as text. Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("tripletdash.p12")) | Set-Clipboard`. macOS: `base64 -i tripletdash.p12 | pbcopy`
- `KEYSTORE_PASSWORD`: the password you chose

**Every version**

1. Raise the version in `package.json`, `package-lock.json`, `www/support.js` and `android/app/build.gradle` (`versionCode` too) and describe it in `CHANGELOG.md`.
   Set `previousVersion` in `package.json` to the last published version. Its screens go into the app as a copy that people can return to. That is why the format of saved data may only grow: the previous version must still be able to read it. The Java code is not part of the copy, so new behaviour there must be asked for (such as `tidy` in `Radio.java`).
2. Make a tag such as `v1.0.0-beta.1`. The build makes a **draft** release with the signed APK.
3. Install that APK, try it, then press *Publish*.

## The website

Once: make the repository public, choose *Settings → Pages → Source: **GitHub Actions***, then run the workflow **Website** under *Actions*. Put the address of the site under *About* on the main page.

After that it takes care of itself. It is built again after a change in `site/` and after every published release. The download button always leads to the APK of the newest published release, test versions included. As long as there is none, the page says that the download follows soon.
