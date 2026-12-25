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
  renderLog(status, $('log'), $('empty'), render, 40);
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

$('refresh').addEventListener('click', async () => {
  render(await send({ type: 'status' }));
});

$('enabled').addEventListener('change', async (ev) => {
  await saveSettings({ enabled: ev.target.checked });
  render(await send({ type: 'status' }));
});

$('openOptions').addEventListener('click', (ev) => {
  ev.preventDefault();
  chrome.runtime.openOptionsPage();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.log || changes.suggestions || changes.state || changes.seen)) {
    send({ type: 'status' }).then(render).catch(() => {});
  }
  if (area === 'sync' && (changes.enabled || changes.provider || changes.confidenceThreshold)) {
    send({ type: 'status' }).then(render).catch(() => {});
  }
});

send({ type: 'status' }).then(render);
