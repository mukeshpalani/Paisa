# paisa.

A small, private money tracker for India. Expenses, income, accounts, scheduled bills and monthly insights in rupees.

Plain HTML, CSS and JavaScript — no build step, no dependencies, no backend.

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

2. Open <http://127.0.0.1:8000/>.

Stop the server with `Ctrl+C` (or close its console window).

> `file://` and `http://127.0.0.1:8000` are different origins. Data saved in one is **not** visible in the other. If you need to move, export a backup first.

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

## Edit and delete anything

- **Transactions** — tap an entry on Home to edit it. The editor has a delete button (tap twice to confirm).
- **Accounts** — Accounts tab → tap an account (or Settings → Accounts) to rename it, change its opening balance / credit limit, or delete it.
- **Bills** — Bills tab → tap a bill to edit or delete it. The check button marks it paid and creates an expense.
- **Categories** — Settings → Categories. Rename, change the emoji, add your own, or delete unused ones.
- **Payment modes** — Settings → Payment modes. Add UPI apps, link them to accounts, rename or delete them.
- **Profile and budget** — Settings → Profile & budget.
- **Start over** — Settings → Profile & budget or Backup & data.

Accounts, categories and payment modes that are already used by an entry are protected from deletion, so your totals cannot silently break. Remove the related entries first if you really want them gone.

## Install as an app

- **Android / Chrome** — open the site, ⋮ menu → **Install app**.
- **iPhone / Safari** — Share → **Add to Home Screen**.
- **Windows / Chrome or Edge** — install icon in the address bar.

The service worker only runs over HTTPS or localhost, not when opening the file directly.

## Project files

```
index.html            app shell and views
styles.css            design system and responsive layout
app.js                state, calculations, charts, editors
cloud.js              Google sign-in and per-user Firestore storage
firestore.rules       security rules to paste into the Firebase console
manifest.webmanifest  installable app metadata
sw.js                 offline cache
icons/                app icons
fonts/                self-hosted Plus Jakarta Sans
```

## Known limits

- Firestore has a per-document size limit (about 1 MB); a personal tracker is far below it.
- One Google account = one ledger. Sign out in Settings when sharing a device.
- Phone OTP sign-in requires Firebase's paid Blaze plan; Google sign-in and Firestore fit in the free tier.
