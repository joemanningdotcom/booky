# Booky — auto-sort your Chrome bookmarks

Save every bookmark into one **Inbox** folder. Booky files it into the right folder for you — using the folders you already have, or creating a sensible new one when nothing fits. Rename, merge, or nest folders whenever you like; Booky reads the current names every time it sorts, so it just follows along.

**v0.2.0 default:** [Chrome Built-in AI](https://developer.chrome.com/docs/ai/prompt-api) (Prompt API / Gemini Nano) — free, on-device, no API key. Optional Bring-Your-Own-Key providers (Claude, OpenAI, Gemini, Groq, OpenRouter, Ollama, or any OpenAI-compatible server) remain available. No account with Booky, no server in the middle.

## Install (unpacked)

1. Download this repo (**Code → Download ZIP** and unzip it, or `git clone`).
2. Open `chrome://extensions`, turn on **Developer mode** (top right).
3. **Load unpacked** → pick the folder.
4. Booky creates an **Inbox** folder on your Bookmarks Bar if you don't already have a folder called `Inbox`. (Change the name or pick a different folder in Settings.)
5. Save a bookmark into Inbox once. Chrome's bookmark bubble remembers the last folder you used, so from then on the star button defaults to Inbox.

Works in Chromium browsers that support Manifest V3. Chrome Built-in AI needs desktop Chrome 138+ (web: 148+) on a supported device; otherwise Booky falls back to local matching (or a provider you configure).

### Chrome Web Store package

```bash
./scripts/package.sh
```

Creates `dist/booky-0.2.0.zip` with only the extension runtime files. Store listing copy lives in [`STORE_LISTING.md`](STORE_LISTING.md); the privacy policy (for GitHub Pages) is [`docs/privacy.html`](docs/privacy.html).

## Classifier options

Right-click the Booky icon → **Options**.

| Provider | Notes |
|---|---|
| **Chrome Built-in AI** | **Default.** On-device Gemini Nano via `LanguageModel`. No key. Download the model once from Settings if Chrome reports it as downloadable. |
| **Anthropic (Claude)** | Default model `claude-haiku-5-5`; Opus / Sonnet remain selectable. |
| **OpenAI** | Fast/cheap presets such as `gpt-6-luna`, `gpt-6.1-terra`. |
| **Google Gemini** | `gemini-3.8-flash` / `gemini-3.5-flash-lite`, etc. |
| **Groq / OpenRouter / Ollama / Custom** | Same as before — any OpenAI-compatible `/v1` endpoint. |

Without a usable AI provider, Booky uses local keyword/site matching. If a configured provider fails, Booky uses the local matcher for that batch and shows why in the popup / Side Panel.

**Confidence threshold.** Suggestions below the threshold (default `0.7`) stay in Inbox with one-click Accept buttons instead of being auto-moved.

**Privacy.** Built-in AI and local matching keep titles/URLs on-device. BYOK keys live in `chrome.storage.local` (never synced) and are only sent to the endpoint you chose. Booky asks for permission to reach that host when you save Settings. Full policy: [`docs/privacy.html`](docs/privacy.html).

## How it behaves

- **Trigger:** a bookmark created in (or moved into) Inbox starts a short countdown (default 4 s). A background sweep also runs every 15 minutes and on browser start.
- **No wasted requests:** the model is only called for bookmarks it hasn't looked at yet. **Sort now** asks about everything again.
- **Built-in AI batches:** small batches (about 6 bookmarks) to fit Gemini Nano's context window.
- **Side Panel:** open from the popup for room to review recent moves, undo, and clear held Inbox items.
- **Learning:** Undo or drag a bookmark out of Booky's pick → recorded as a correction for next time.
- **Renaming:** folders are tracked by id, not name.

## Files

No build step — plain ES modules Chrome loads directly.

| File | Purpose |
|---|---|
| `manifest.json` | MV3 manifest (v0.2.0) |
| `background.js` | Service worker: events, debounce, sweep, confidence holds, side panel messages |
| `classifier.js` | Chrome Built-in AI + Anthropic/OpenAI-compatible backends + local heuristic |
| `providers.js` | Provider presets and suggested models |
| `panel-ui.js` | Shared popup / Side Panel rendering |
| `popup.*` / `sidepanel.*` | Toolbar popup and Side Panel |
| `options.*` | Settings page |
| `docs/privacy.html` | Privacy policy for store / GitHub Pages |
| `STORE_LISTING.md` | Chrome Web Store listing copy |
| `scripts/package.sh` | Store zip builder |

## Contributing

Issues and pull requests are welcome. Adding a cloud provider is usually a one-entry change in `providers.js` if it speaks OpenAI chat-completions. Edit files, reload on `chrome://extensions`, reopen the popup.

## License

[MIT](LICENSE)
