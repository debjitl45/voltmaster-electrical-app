# Make a Google Play release

The **Play Store build** workflow makes a signed `.aab` file, the format Google Play asks for. You run it by hand. It never uploads anything to Google Play.

## Set up once

You need a JDK (for `keytool`) and the [GitHub CLI](https://cli.github.com). These commands are for PowerShell on Windows.

**1. Make your upload key.** It asks you to choose a password.

```powershell
keytool -genkeypair -keystore "$env:USERPROFILE\voltmaster-upload.jks" -alias upload -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=VoltMaster"
```

**2. Back up the key file and its password** somewhere safe, away from this computer. Never put them in this repo.

**3. Give both to GitHub as secrets.** The second command asks for the password.

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("$env:USERPROFILE\voltmaster-upload.jks")) | gh secret set UPLOAD_KEY_BASE64 -R debjitl45/voltmaster-electrical-app
```

```powershell
gh secret set UPLOAD_KEY_PASSWORD -R debjitl45/voltmaster-electrical-app
```

GitHub hides secrets from everyone, including you. To change one, set it again.

## Every release

1. Open **Actions**, choose **Play Store build**, then **Run workflow**.
2. Type the version users will see, such as `1.0.1`.
3. When it finishes, download the file at the bottom of the run and unzip it. It is kept for 30 days.
4. In Google Play Console, create a release and upload `app-release.aab`.

The internal version number (`versionCode`) goes up by itself with every run.

## Good to know

- The app ID is `com.voltmaster.electrical`. It cannot change after the first upload.
- Turn on Play App Signing when Google Play offers it. Google then keeps the key that phones check, and you can ask Google to replace a lost upload key.
- Do not rename `play-store.yml`. GitHub would start counting runs from 1 again, and Google Play refuses a number it has already seen.
- This repo is public, so anyone signed in to GitHub can download the finished file. It does not contain your key.
