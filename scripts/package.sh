#!/usr/bin/env bash
# Build a Chrome Web Store–ready zip of Booky's runtime files only.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

VERSION="$(python3 - <<'PY'
import json
print(json.load(open("manifest.json"))["version"])
PY
)"

OUT_DIR="${ROOT}/dist"
ZIP_NAME="booky-${VERSION}.zip"
ZIP_PATH="${OUT_DIR}/${ZIP_NAME}"

mkdir -p "$OUT_DIR"
rm -f "$ZIP_PATH"

# Runtime allowlist — keep in sync with what Chrome loads from the unpacked folder.
FILES=(
  manifest.json
  background.js
  bookmarks.js
  classifier.js
  providers.js
  settings.js
  panel-ui.js
  popup.html
  popup.js
  options.html
  options.js
  sidepanel.html
  sidepanel.js
  ui.css
  icons/icon16.png
  icons/icon32.png
  icons/icon48.png
  icons/icon128.png
)

MISSING=0
for f in "${FILES[@]}"; do
  if [[ ! -e "$f" ]]; then
    echo "error: missing required file: $f" >&2
    MISSING=1
  fi
done
if [[ "$MISSING" -ne 0 ]]; then
  exit 1
fi

# Validate manifest JSON + required MV3 fields before zipping.
python3 - <<'PY'
import json
m = json.load(open("manifest.json"))
assert m.get("manifest_version") == 3, "manifest_version must be 3"
assert m.get("version"), "version required"
assert m.get("name"), "name required"
assert "service_worker" in (m.get("background") or {}), "background.service_worker required"
perms = set(m.get("permissions") or [])
assert "bookmarks" in perms and "storage" in perms, "core permissions missing"
if m.get("side_panel"):
    assert "sidePanel" in perms, "sidePanel permission required when side_panel is declared"
# Default Built-in AI should not hard-require a cloud host.
assert not m.get("host_permissions"), \
    "fixed host_permissions should be empty for the Built-in AI default; use optional_host_permissions"
print(f"manifest ok: {m['name']} v{m['version']}")
PY

zip -X -q "$ZIP_PATH" "${FILES[@]}"

echo "Wrote $ZIP_PATH"
echo "Contents:"
unzip -l "$ZIP_PATH"

python3 - "$ZIP_PATH" <<'PY'
import sys, zipfile
zip_path = sys.argv[1]
allowed = {
  "manifest.json",
  "background.js",
  "bookmarks.js",
  "classifier.js",
  "providers.js",
  "settings.js",
  "panel-ui.js",
  "popup.html",
  "popup.js",
  "options.html",
  "options.js",
  "sidepanel.html",
  "sidepanel.js",
  "ui.css",
  "icons/icon16.png",
  "icons/icon32.png",
  "icons/icon48.png",
  "icons/icon128.png",
}
with zipfile.ZipFile(zip_path) as z:
    names = z.namelist()
extra = sorted(set(names) - allowed)
missing = sorted(allowed - set(names))
if extra:
    raise SystemExit(f"zip contains unexpected entries: {extra}")
if missing:
    raise SystemExit(f"zip missing required entries: {missing}")
banned_prefixes = (".git", "docs/", "scripts/", "dist/")
banned_names = {"README.md", "STORE_LISTING.md", "LICENSE", ".gitignore"}
banned = [
    n for n in names
    if n in banned_names or any(n == p or n.startswith(p) for p in banned_prefixes)
]
if banned:
    raise SystemExit(f"zip contains excluded paths: {banned}")
print(f"zip check ok: {len(names)} files")
PY

echo "Package ready for Chrome Web Store upload: $ZIP_PATH"
