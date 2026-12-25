import { saveSettings } from './settings.js';
import { send, renderShell, renderPending, renderLog } from './panel-ui.js';

const $ = (id) => document.getElementById(id);

function render(status) {
  const ok = renderShell(status, {
    enabled: $('enabled'),
    dot: $('dot'),
    mode: $('mode'),
    count: $('count'),
    inboxName: $('inboxName'),
    inboxName2: $('inboxName2'),
    sortNow: $('sortNow'),
    lastError: $('lastError'),
    lastRun: $('lastRun'),
    chromeAiNote: $('chromeAiNote'),
  });
  if (!ok) return;
  renderPending(status, $('pending'), $('pendingSection'), render);
  renderLog(status, $('log'), $('empty'), render, 12);
}

$('sortNow').addEventListener('click', async () => {
  $('sortNow').disabled = true;
  $('sortNow').textContent = 'Sorting…';
  try {
    render(await send({ type: 'sortNow' }));
  } finally {
    $('sortNow').textContent = 'Sort now';
  }
});

$('enabled').addEventListener('change', async (ev) => {
  await saveSettings({ enabled: ev.target.checked });
  render(await send({ type: 'status' }));
});

$('openOptions').addEventListener('click', (ev) => {
  ev.preventDefault();
  chrome.runtime.openOptionsPage();
});

$('openSidePanel').addEventListener('click', async () => {
  try {
    // Prefer opening from the popup's own window context (user gesture).
    const win = await chrome.windows.getCurrent();
    await chrome.sidePanel.open({ windowId: win.id });
    window.close();
  } catch (err) {
    const res = await send({ type: 'openSidePanel' }).catch((e) => ({ error: String(e?.message || e) }));
    if (res?.error) {
      $('lastError').hidden = false;
      $('lastError').textContent = res.error;
    }
  }
});

send({ type: 'status' }).then(render);
