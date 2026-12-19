# Paisa helper site files

These two files need to live at the root of `https://mukeshpalani.github.io/` so Android can verify the Paisa APK and open it without a Chrome address bar.

They belong in a separate public GitHub repo named **`mukeshpalani.github.io`**:

```
mukeshpalani.github.io/
  .nojekyll
  .well-known/assetlinks.json
```

Steps:

1. Create the public repo `mukeshpalani.github.io` on GitHub (empty, no README needed).
2. Copy the contents of this folder into the repo root and push to `main`.
3. In the repo: **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
4. Wait for Pages to publish, then check that
   <https://mukeshpalani.github.io/.well-known/assetlinks.json> loads.

The SHA-256 fingerprint in `assetlinks.json` belongs to `android/keystore/paisa-release.jks` (alias `paisa`): `5D:60:82:32:CA:6E:06:98:C7:A1:DE:FD:63:3D:95:D5:D6:8E:C2:DD:79:95:1F:20:C2:FC:FD:63:8D:AB:90:26`. If you ever create a new signing key, update the fingerprint here too.
