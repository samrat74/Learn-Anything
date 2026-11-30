# Learn Anything (native shell)

This folder puts the Learn Anything page inside a native app, with Tauri.
It makes a Windows app and an iPad app from the same page.

This repository holds no lesson data, no keys and no personal data. Keep it that way.

## Build
1. Open the repository on GitHub, then the Actions tab.
2. Run "Windows app" or "iPad app (unsigned)" with the Run workflow button.
3. When the run ends, download the file from the Artifacts list.

## Put the iPad app on the iPad (from Windows, free)
1. Install iTunes from Apple's own website (not the Microsoft Store), then Sideloadly.
2. Connect the iPad with a USB cable. Unlock it and tap Trust.
3. Drag the .ipa file into Sideloadly, enter your Apple ID, and press Start.
4. On the iPad: Settings > General > VPN & Device Management > your Apple ID > Trust.
5. A free Apple ID signs the app for 7 days. Sign it again each week. Do not delete the app, or its data is lost.

## State of this build
The first build is a test of the pipeline. The tutor does not work yet: it needs the provider layer.
