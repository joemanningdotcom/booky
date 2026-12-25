// Shared rendering for the toolbar popup and the Side Panel.

export function send(msg) {
  return chrome.runtime.sendMessage(msg);
}

export function timeAgo(ts) {
  const s = Math.max(0, (Date.now() - ts) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function leaf(path) {
  const parts = String(path || '').split(' / ');
  return parts[parts.length - 1];
}

export function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function escapeAttr(s) {
  return escapeHtml(s);
}

export function modeLabel(status) {
  if (status.mode === 'chrome-ai') return '· Built-in AI';
  if (status.mode === 'llm') return `· ${status.model || status.providerLabel || 'AI'}`;
  return '· local matching';
}

export function methodLabel(method) {
  if (method === 'local') return 'local';
  if (method === 'chrome-ai') return 'Built-in AI';
  return 'AI';
}

/** Fill header / inbox summary / error / last-run fields. Pass element getters. */
export function renderShell(status, el) {
  if (status.error) {
    if (el.lastError) {
      el.lastError.textContent = status.error;
      el.lastError.hidden = false;
    }
    return false;
  }
  if (el.enabled) el.enabled.checked = status.enabled;
  if (el.dot) {
    const tone = !status.enabled ? 'off' : status.mode === 'local' ? 'local' : 'on';
    el.dot.className = 'dot ' + tone;
  }
  if (el.mode) el.mode.textContent = modeLabel(status);
  if (el.count) el.count.textContent = status.inboxCount;
  if (el.inboxName) el.inboxName.textContent = status.inboxName;
  if (el.inboxName2) el.inboxName2.textContent = status.inboxName;
  if (el.sortNow) el.sortNow.disabled = status.inboxCount === 0;

  if (el.lastError) {
    el.lastError.hidden = !status.lastError;
    el.lastError.textContent = status.lastError || '';
  }
  if (el.lastRun) {
    el.lastRun.textContent = status.lastRun ? `Last run ${timeAgo(status.lastRun)}` : '';
  }
  if (el.chromeAiNote) {
    const show = status.mode === 'chrome-ai' && status.chromeAi && status.chromeAi.availability !== 'available';
    el.chromeAiNote.hidden = !show;
    if (show) {
      el.chromeAiNote.textContent = status.chromeAi.detail || status.chromeAi.label;
    }
  }
  return true;
}

export function renderPending(status, listEl, sectionEl, onRefresh) {
  const pending = status.pending || [];
  if (sectionEl) sectionEl.hidden = pending.length === 0;
  listEl.innerHTML = '';

  for (const p of pending) {
    const li = document.createElement('li');
    if (p.held) li.classList.add('held');

    const chips = [];
    if (p.suggestion) {
      const label = p.suggestion.wouldCreate
        ? `Create “${leaf(p.suggestion.toPath)}”`
        : leaf(p.suggestion.toPath);
      const conf = typeof p.suggestion.confidence === 'number'
        ? ` ${(p.suggestion.confidence * 100).toFixed(0)}%`
        : '';
      chips.push(
        `<button class="chip suggest" data-action="suggest" title="${escapeAttr(p.suggestion.reason || '')}">${escapeHtml(label)}<span class="score">${escapeHtml(conf)}</span></button>`,
      );
    } else if (status.mode === 'local') {
      for (const g of p.guesses || []) {
        chips.push(
          `<button class="chip" data-folder="${escapeAttr(g.folderId)}" title="${escapeAttr(g.why || '')}">${escapeHtml(leaf(g.path))} <span class="score">${g.score.toFixed(1)}</span></button>`,
        );
      }
    }

    const options = ['<option value="">Move to…</option>']
      .concat((status.folders || []).map((f) => `<option value="${escapeAttr(f.id)}">${escapeHtml(f.path)}</option>`))
      .concat('<option value="__new__">＋ New folder…</option>')
      .join('');

    const notThere = p.rejectedPaths?.length ? ` Not: ${p.rejectedPaths.map(leaf).join(', ')}.` : '';
    let explain;
    if (p.held && p.suggestion) {
      const pct = typeof p.suggestion.confidence === 'number'
        ? `${(p.suggestion.confidence * 100).toFixed(0)}%`
        : 'low';
      explain = `Held in Inbox — ${methodLabel(p.suggestion.method)} suggested “${leaf(p.suggestion.toPath)}” at ${pct} (threshold ${(status.confidenceThreshold * 100).toFixed(0)}%). Click to accept, or pick another folder.`;
    } else if (status.mode === 'local') {
      explain = p.guesses?.length
        ? `Best guess scored ${p.guesses[0].score.toFixed(1)}; needs ${status.minScore} to file automatically.`
        : 'Nothing similar in your folders yet.';
    } else if (p.seen) {
      explain = `${status.providerLabel || 'The model'} looked at this and didn't find a confident fit — pick a folder, or Sort now to ask again.`;
    } else {
      explain = 'Queued — it will be filed on the next run (or click Sort now).';
    }
    explain += notThere;

    li.innerHTML = `
      <div class="row">
        <a class="title" href="${escapeAttr(p.url)}" target="_blank" title="${escapeAttr(p.url)}">${escapeHtml(p.title || p.url)}</a>
        ${p.held ? '<span class="pill hold">needs review</span>' : ''}
      </div>
      <div class="chips">${chips.join('')}<select class="picker">${options}</select></div>
      <div class="reason muted">${escapeHtml(explain)}</div>
    `;

    for (const btn of li.querySelectorAll('.chip')) {
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        let res;
        if (btn.dataset.action === 'suggest' && p.suggestion) {
          res = await send({
            type: 'fileTo',
            bookmarkId: p.id,
            folderId: p.suggestion.folderId || undefined,
            newFolderName: p.suggestion.newFolderName || undefined,
          });
        } else {
          res = await send({ type: 'fileTo', bookmarkId: p.id, folderId: btn.dataset.folder });
        }
        onRefresh(res);
      });
    }
    li.querySelector('.picker').addEventListener('change', async (ev) => {
      const v = ev.target.value;
      if (!v) return;
      if (v === '__new__') {
        const name = prompt('New folder name:');
        if (!name?.trim()) { ev.target.value = ''; return; }
        onRefresh(await send({ type: 'fileTo', bookmarkId: p.id, newFolderName: name.trim() }));
      } else {
        onRefresh(await send({ type: 'fileTo', bookmarkId: p.id, folderId: v }));
      }
    });
    listEl.appendChild(li);
  }
}

export function renderLog(status, listEl, emptyEl, onRefresh, limit = 12) {
  listEl.innerHTML = '';
  const entries = (status.log || []).slice(0, limit);
  if (emptyEl) emptyEl.hidden = entries.length > 0;
  for (const e of entries) {
    const li = document.createElement('li');
    li.className = e.undone ? 'undone' : '';
    const conf = typeof e.confidence === 'number' ? ` · ${(e.confidence * 100).toFixed(0)}%` : '';
    li.innerHTML = `
      <div class="row">
        <a class="title" href="${escapeAttr(e.url)}" target="_blank" title="${escapeAttr(e.url)}">${escapeHtml(e.title || e.url)}</a>
        ${e.undone ? '<span class="pill">undone</span>' : '<button class="undo" title="Wrong folder — put it back and re-sort without that folder">Undo</button>'}
      </div>
      <div class="meta">
        → <b>${escapeHtml(e.toPath)}</b>${e.createdFolder ? ' <span class="pill new">new folder</span>' : ''}
        <span class="muted">· ${methodLabel(e.method)}${conf} · ${timeAgo(e.ts)}</span>
      </div>
      ${e.reason ? `<div class="reason muted">${escapeHtml(e.reason)}</div>` : ''}
    `;
    li.querySelector('.undo')?.addEventListener('click', async () => {
      li.querySelector('.undo').disabled = true;
      onRefresh(await send({ type: 'undo', ts: e.ts, bookmarkId: e.bookmarkId }));
    });
    listEl.appendChild(li);
  }
}
