# paisa.

A small, private money tracker for India. Expenses, income, accounts, scheduled bills, month history and category comparisons in rupees.

Plain HTML, CSS and JavaScript — no build step, no dependencies, no backend. An optional Android app wrapper lives in `android/` (see [Install as an app](#install-as-an-app)).

## Sign in with Google

The app opens on a sign-in gate. Choose **Continue with Google**. Your entries are then stored privately under your Google account, so they come back on any phone or laptop.

- Only you can read your entries (Firestore rules below).
- Sign out is available from **Settings → Sign out**. Signing out clears this browser's local copy; the account data remains in the cloud.
- On a brand-new account you get the same name / fresh / sample screen as before.

Firebase is configured in `cloud.js`. The web config in that file is public by design (it identifies the project, not you). For the data to be readable by the app you must finish the Firebase console setup:

1. Open <https://console.firebase.google.com> and open project **paisa-37**.
2. **Authentication → Sign-in method → Google → Enable** (and Save).
3. **Firestore Database → Create database** → Production mode, region `asia-south1`.
4. **Authentication → Settings → Authorized domains** → add the domain you will serve from:
   - for GitHub Pages: `mukeshpalani.github.io` (and the exact host, e.g. `www.mukeshpalani.github.io` is not needed unless you use a custom domain)
   - for local use: `localhost` and `127.0.0.1` are already allowed.
5. Deploy the security rules (replace the whole database.rules file content):

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```

The app reads/writes a single document at `users/{uid}` containing your whole state (transactions, accounts, bills, categories, modes, budget, name).

The rules above are also saved in [`firestore.rules`](firestore.rules) so you can copy the file contents directly.

### If sign-in shows an error

The gate prints a short `Code:` line under the message. Match it here:

| Code | What to do |
| --- | --- |
| `auth/operation-not-allowed` | Google is not enabled yet. Firebase → **Authentication → Sign-in method → Google → Enable → Save**. |
| `auth/unauthorized-domain` | Add the site's host (`mukeshpalani.github.io`) in **Authentication → Settings → Authorized domains**. |
| `auth/popup-blocked` | Allow pop-ups for the site in the browser's address-bar settings, then try again. |
| `auth/popup-closed-by-user` | The Google window was closed before finishing. Just try again. |
| `permission-denied` / "storage is locked" toast | The Firestore rules have not been published. Paste `firestore.rules` into **Firestore Database → Rules → Publish**. |

### About the API key in `cloud.js`

GitHub secret scanning may flag the `apiKey` line as a leaked "Google API Key". This is expected: a Firebase web app has to ship that key to the browser, so it is a project identifier, not a credential. It cannot read anyone's entries on its own — Firestore rules still require a signed-in user, and sign-in only works from the authorized domains.

To make the key safe even if it is copied, restrict it in **Google Cloud Console → APIs & Services → Credentials**:

- **Application restrictions → Websites** — add `https://mukeshpalani.github.io/*` (and `http://localhost/*` for local testing).
- **API restrictions → Restrict key** — allow only **Identity Toolkit API** and **Cloud Firestore API**.

Then dismiss the alert in **GitHub → Security → Secret scanning** as "Won't fix" (public Firebase config). The `.github/secret_scanning.yml` file keeps new pushes to `cloud.js` from raising it again.

## Open it

Double-click `index.html`. That is enough to use every feature (local data still works if you skip the gate).

The first-run screen asks for your name and lets you choose:

- **Start fresh** — zero balances, no entries. Add your own accounts and transactions.
- **Explore with sample data** — loads the demo figures from the design (₹9,745 spent, ₹85,000 income, ₹1,54,591 in HDFC, and so on).

You can switch between the two at any time from **Settings → Backup & data → Start over**.

## Run it locally (recommended)

A local server makes the app installable and lets the service worker cache it offline.

1. Double-click `start-local.bat`, **or** open a terminal in this folder and run:

   ```powershell
   python -m http.server 8000 --bind 127.0.0.1
   ```

2. Open <http://localhost:8000/>.

Stop the server with `Ctrl+C` (or close its console window).

> `file://` and `http://localhost:8000` are different origins. Data saved in one is **not** visible in the other. If you need to move, export a backup first. Use `localhost` rather than `127.0.0.1` so Google sign-in works.

## Where your data lives

If you are signed in, each account has its own Firestore copy at `users/{uid}`.

- Signing in on a new device asks Firestore for that account's data and loads it.
- Every change is pushed to the account (debounced) and also cached in this browser's localStorage under `paisa.v1`.
- If you are signed out, only this browser's local copy is used.

Without sign-in (or when Firestore is unreachable) the app still works from the local copy. Without a backup, clearing browser data deletes your entries.

## Screenshots

- [App home](screenshots/app-home.jpg) — the tracker with sample data (Home view).
- [Sign-in gate](screenshots/signin-gate.jpg) — shown before you choose "Continue with Google".
- [Sign-in error](screenshots/signin-error.jpg) — what the gate shows when Google sign-in is not enabled in Firebase yet, including the `auth/operation-not-allowed` code.

## Previous months, history and comparing

- Every entry is saved with its date and kept in your account — nothing is cleared when a new month starts.
- **Home** has a month switcher (`‹ December 2026 ›`) above the cash flow card. It shows that month's spending, income, net, transactions and bills. Tap the month name to jump to any saved month.
- **Stats** has its own month switcher for that month's category breakdown and trends. **Month history** lists every saved month with spent and income totals; tap one to open it.
- **Compare months** (Stats) lets you pick two or more months and compare spending month over month. It lists each month's total with the change, shows which categories increased (and by how much), and includes a category-by-category breakdown table.
- **Bills** repeats every month; use its month switcher to see upcoming or paid bills in other months.

## Edit and delete anything

- **Transactions** — tap an entry on Home to edit it. The editor has a delete button (tap twice to confirm) and lets you add or remove tags. On the Add screen, quick tags follow the category you pick, and past tags are suggested for reuse.
- **Tags** — tags are optional labels for grouping spending across categories and months (e.g. `goa-trip`, `work`, `gift`). Saved tags show as chips under each transaction. Tap a tag chip to see every entry with that tag across all months, plus how much was spent/received in total. Type a tag and press Enter, tap **+ Add**, or just save the entry — a pending tag is saved too.
- **Accounts** — Accounts tab → tap an account (or Settings → Accounts) to rename it, change its opening balance / credit limit, or delete it.
- **Bills** — Bills tab → tap a bill to edit or delete it. Bills repeat every month; change the amount once and it applies to upcoming months (months already paid keep the amount you paid). Deleting a bill stops it from repeating. The check button marks a month paid and creates an expense.
- **Categories** — Add screen → category picker → **+ Add new expense/income category**, or Settings → Categories. Rename, change the emoji, add your own, delete unused ones, or use ↑ ↓ in Settings → Categories to rearrange the order categories appear in.
- **Payment modes** — Settings → Payment modes. Add UPI apps, link them to accounts, rename or delete them.
- **Profile and budget** — Settings → Profile & budget.
- **Start over** — Settings → Profile & budget or Backup & data.

Accounts, categories and payment modes that are already used by an entry are protected from deletion, so your totals cannot silently break. Remove the related entries first if you really want them gone.

## Install as an app

Paisa is a Progressive Web App, plus there is a sideloadable Android APK.

- **Install button** — open the site in Chrome on Android. When Chrome offers installation, an **Install** pill appears in the top bar. Tap it to install with one tap. You can also open **Settings → Install app** at any time for the install button / Chrome instructions and the APK link.
- **Android / Chrome menu** — ⋮ menu → **Install app** (or **Add to Home screen**).
- **Android APK** — download <https://mukeshpalani.github.io/Paisa/download/paisa.apk> on your phone and open it to install. Allow installs from your browser if Android asks. It opens Paisa in a Trusted Web Activity (Chrome under the hood), so Google sign-in works normally.
- **iPhone / Safari** — Share → **Add to Home Screen**.
- **Windows / Chrome or Edge** — install icon in the address bar.

The service worker only runs over HTTPS or localhost, not when opening the file directly. After an update is deployed, Paisa shows a "New version ready — Refresh" toast.

### Full-screen APK and the helper site

A Trusted Web Activity only hides Chrome's address bar when Android can verify the app against the site. That needs `https://mukeshpalani.github.io/.well-known/assetlinks.json` at the **domain root**, which is why the two files in `helper-site/` belong in a separate public repo named `mukeshpalani.github.io` (see `helper-site/README.md` for steps). Without that repo the APK still works but shows a slim Chrome bar; the PWA install from Chrome is full-screen regardless.

### Rebuilding the APK

Requirements: Android Studio (for its JDK) and the Android SDK. From the repo root:

```powershell
powershell -ExecutionPolicy Bypass -File .\build-apk.ps1
```

The script finds the Android Studio JDK and SDK, creates `android/local.properties` if needed, builds a signed release APK, and copies it to `download/paisa.apk`.

- The signing key is created once at `android/keystore/paisa-release.jks` with its passwords in `android/keystore.properties`. Both are gitignored — **back them up and never commit them**. Updates must be signed with the same key, so keep them safe.
- The APK's package name is `com.mukeshpalani.paisa`; the SHA-256 fingerprint used by `helper-site/.well-known/assetlinks.json` is in the key details (`keytool -list -v -keystore android/keystore/paisa-release.jks -alias paisa`).
- Version code/name live in `android/app/build.gradle` (currently `1` / `1.0.0`). Bump them before shipping an update.

## Project files

```
index.html            app shell and views
styles.css            design system and responsive layout
app.js                state, calculations, charts, editors
cloud.js              Google sign-in and per-user Firestore storage
firestore.rules       security rules to paste into the Firebase console
manifest.webmanifest  installable app metadata, shortcuts and screenshots
sw.js                 offline cache
icons/                app icons
fonts/                self-hosted Plus Jakarta Sans
screenshots/          README and PWA install screenshots
android/              Android Trusted Web Activity wrapper (Gradle project)
build-apk.ps1         one-command signed APK builder
download/paisa.apk    latest built APK served by the site
helper-site/          files for the mukeshpalani.github.io asset-links repo
```

## Known limits

- Firestore has a per-document size limit (about 1 MB); a personal tracker is far below it.
- One Google account = one ledger. Sign out in Settings when sharing a device.
- Phone OTP sign-in requires Firebase's paid Blaze plan; Google sign-in and Firestore fit in the free tier.
