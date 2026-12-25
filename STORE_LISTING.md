# Chrome Web Store listing copy (Booky v0.2.0)

Ready-to-paste text for the Chrome Web Store developer dashboard.

## Title

**Booky — Auto-sort Bookmarks (Built-in AI)**

Notes:
- Distinct from unrelated products named “booky.io” or generic “Bookmark AI” tools.
- Keep the “Booky —” brand prefix; the subtitle clarifies the Built-in AI default.

## Short description (≤132 characters)

```
Auto-sort Chrome bookmarks with free on-device AI. Drop links in Inbox; Booky files them (BYOK optional).
```

Character count: 98

## Detailed description

```
Booky keeps your Chrome bookmarks tidy without a Booky account or a mandatory API key.

How it works
1. Save (or drag) bookmarks into your Inbox folder.
2. Booky classifies each one using Chrome Built-in AI (Gemini Nano on-device) by default.
3. High-confidence matches move into your existing folders — or Booky creates a sensible new folder when nothing fits.
4. Low-confidence suggestions stay in Inbox with one-click Accept buttons so you stay in control.

Why Booky
• Free default: Chrome Built-in AI runs on your device — no API key, no Booky server.
• Graceful fallback: if Built-in AI isn’t available yet, Booky uses local keyword/site matching.
• Optional BYOK: Anthropic, OpenAI, Gemini, OpenRouter, Groq, Ollama, or any OpenAI-compatible endpoint.
• Learns from corrections: Undo a move (or drag a bookmark elsewhere) and Booky remembers.
• Side Panel + popup: review recent moves, undo mistakes, and clear the “needs review” queue.
• Your folders, your names: rename or nest folders anytime — Booky reads current names each sort.

Privacy in one line
On-device modes keep titles and URLs on your computer. Cloud providers only receive Inbox titles/URLs and folder names when you opt in — keys stay in local Chrome storage.

Open the toolbar popup or Side Panel to Sort now, Undo, and open Settings.
```

## Single-purpose statement

```
Booky automatically sorts bookmarks from a user-chosen Inbox folder into the user’s other bookmark folders using on-device or optional user-configured AI providers.
```

## Permission justifications

### bookmarks
Required to read the user’s bookmark tree, detect new items in the Inbox folder, move bookmarks into destination folders, and optionally create new category folders the user allows.

### storage
Required to persist extension settings, optional provider API keys (local only), activity/undo history, correction hints, and held low-confidence suggestions.

### alarms
Required to run a periodic Inbox sweep so bookmarks are still filed if the browser was idle when they were saved.

### sidePanel
Required to show Booky’s Side Panel UI for reviewing recent moves, undoing filings, and acting on low-confidence Inbox items with more space than the toolbar popup.

### Optional host permissions (`https://*/*`, `http://*/*`)
Not used by the default Chrome Built-in AI or local matcher. Requested only when the user configures a network LLM endpoint (for example Anthropic, OpenAI, Gemini, OpenRouter, Groq, Ollama, or a custom OpenAI-compatible server) so the extension can call that host directly from the browser.

## Category suggestion

Productivity

## Language

English (United States)

## Privacy policy URL

Host `docs/privacy.html` via GitHub Pages (or equivalent) and paste the public URL, for example:

`https://<your-github-user>.github.io/<repo>/privacy.html`

Contact email used in the policy: `manningwg@gmail.com`
