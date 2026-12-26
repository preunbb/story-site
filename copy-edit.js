const API = location.port === "8742" ? "" : "http://127.0.0.1:8742";
const STORY_KEY = "copyEditStoryFilter";
const ALL_STORIES = "all";

let latestState = null;
const pendingItems = new Map();
const applyingJobs = [];
const expandedOpenStories = new Set();
const expandedEmptyOpenStories = new Set();
const expandedDoneStories = new Set();
let editQueue = Promise.resolve();
let ignoreQueue = Promise.resolve();
let queuedWrites = 0;
let ignoreWrites = 0;
const ignoredIds = new Set();
let flashStatus = null;
let nextJobId = 1;
const IMPLEMENT_DEBOUNCE_MS = 1000;
let implementBatch = [];
let implementTimer = null;
let implementJobId = null;

const $ = (sel, root = document) => root.querySelector(sel);

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function applyingMessage(job) {
  const noun = job.count === 1 ? "change" : "changes";
  return `Applying ${job.count} ${noun} to fix "${job.label}" now...`;
}

function renderStatus() {
  const el = $("#status-stack");
  const lines = applyingJobs.map((job) => ({
    text: applyingMessage(job),
    kind: "applying",
  }));
  if (flashStatus?.text) lines.push(flashStatus);
  if (!lines.length) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  el.hidden = false;
  el.innerHTML = lines
    .map((line) => `<p class="status${line.kind ? ` ${esc(line.kind)}` : ""}">${esc(line.text)}</p>`)
    .join("");
}

function setStatus(text, kind) {
  flashStatus = text ? { text, kind: kind || "" } : null;
  renderStatus();
}

function hideNotif() {
  const bar = $("#notif-bar");
  if (!bar) return;
  bar.hidden = true;
  const text = $("#notif-text");
  if (text) text.textContent = "";
}

function showNotif(text) {
  const bar = $("#notif-bar");
  const label = $("#notif-text");
  if (!bar || !label) return;
  label.textContent = String(text || "Implement failed.");
  bar.hidden = false;
}

function errorTypeLabel(item) {
  const why = String(item?.why || "")
    .replace(/\s+/g, " ")
    .trim();
  return why || item?.categoryLabel || item?.category || "Other";
}

function failedItemMeta(row, batch) {
  const fromBatch = (batch || []).find((item) => String(item.id) === String(row.id));
  return {
    storyTitle:
      row.storyTitle ||
      fromBatch?.storyTitle ||
      row.storyId ||
      fromBatch?.storyId ||
      "Unknown story",
    type: errorTypeLabel(row) !== "Other" ? errorTypeLabel(row) : errorTypeLabel(fromBatch),
    error: row.error || "Implement failed.",
  };
}

function groupedImplementFailure(rows) {
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.storyTitle)) {
      groups.set(row.storyTitle, { types: [], errors: [] });
    }
    const group = groups.get(row.storyTitle);
    if (row.type && !group.types.includes(row.type)) group.types.push(row.type);
    if (row.error && !group.errors.includes(row.error)) group.errors.push(row.error);
  }
  return [...groups.entries()]
    .map(([storyTitle, group]) => {
      const types = group.types.join("; ") || "selected fixes";
      const typeText = /[.!?]$/.test(types) ? types : `${types}.`;
      const errors = group.errors.join(" ");
      return `${storyTitle}: ${typeText} ${errors}`.trim();
    })
    .join("\n");
}

function implementFailureMessage(state, batch) {
  const failed = state?.failed || [];
  if (!failed.length) return "Implement failed.";
  return groupedImplementFailure(failed.map((row) => failedItemMeta(row, batch)));
}

function implementCatchMessage(error, batch) {
  const rows = (batch || []).map((item) => ({
    storyTitle: item.storyTitle || item.storyId || "Unknown story",
    type: errorTypeLabel(item),
    error: String(error || "Implement failed."),
  }));
  if (!rows.length) return String(error || "Implement failed.");
  return groupedImplementFailure(rows);
}

function startApplyingJob(items) {
  const job = {
    id: nextJobId,
    label: categoryOf(items[0]).label,
    count: items.length,
  };
  nextJobId += 1;
  applyingJobs.push(job);
  flashStatus = null;
  renderStatus();
  return job.id;
}

function finishApplyingJob(jobId) {
  const index = applyingJobs.findIndex((job) => job.id === jobId);
  if (index !== -1) applyingJobs.splice(index, 1);
  renderStatus();
}

async function api(path, opts) {
  const res = await fetch(`${API}${path}`, opts);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.status);
  return data;
}

function whyText(item) {
  return String(item.why || "")
    .replace(/\s+/g, " ")
    .trim();
}

function categoryOf(item) {
  const why = whyText(item);
  return {
    id: item.category || "other",
    label: why || item.categoryLabel || item.category || "Other",
  };
}

function sortedOpen(rows) {
  return [...rows].sort((a, b) => {
    const left = categoryOf(a).label.localeCompare(categoryOf(b).label);
    if (left) return left;
    return String(a.current).localeCompare(String(b.current));
  });
}

function openSectionsOf(state) {
  return state?.openSections || [];
}

function selectedStoryId() {
  return $("#story-select")?.value || localStorage.getItem(STORY_KEY) || ALL_STORIES;
}

function visibleOpenSections(state) {
  const sections = openSectionsOf(state);
  const storyId = selectedStoryId();
  if (!storyId || storyId === ALL_STORIES) return sections;
  return sections.filter((section) => String(section.storyId) === String(storyId));
}

function fillStories(state) {
  const sel = $("#story-select");
  if (!sel) return;
  const current = selectedStoryId();
  sel.innerHTML = "";
  const all = document.createElement("option");
  all.value = ALL_STORIES;
  all.textContent = "All stories";
  sel.appendChild(all);
  const excludedIds = new Set(
    (state.openSections || []).filter((section) => section.wontFix || section.excluded).map((section) => String(section.storyId)),
  );
  for (const story of state.stories || []) {
    const opt = document.createElement("option");
    opt.value = String(story.id);
    const excluded = excludedIds.has(String(story.id));
    opt.textContent = excluded ? `${story.title} (#${story.id}) — excluded` : `${story.title} (#${story.id})`;
    opt.disabled = excluded;
    sel.appendChild(opt);
  }
  const known = [...sel.options].some((opt) => opt.value === String(current) && !opt.disabled);
  sel.value = known ? String(current) : ALL_STORIES;
}

function findOpenItem(state, errorId) {
  for (const section of openSectionsOf(state)) {
    const item = (section.open || []).find((row) => row.id === errorId);
    if (item) return { item, storyId: section.storyId, title: section.title, open: section.open };
  }
  return null;
}

function ignoreOpenItem(found) {
  ignoredIds.add(found.item.id);
  const openSections = openSectionsOf(latestState).map((section) => ({
    ...section,
    open: (section.open || []).filter((item) => item.id !== found.item.id),
  }));
  const doneSections = (latestState.doneSections || []).map((section) => ({
    ...section,
    done: [...(section.done || [])],
  }));
  let doneSection = doneSections.find((section) => String(section.storyId) === String(found.storyId));
  if (!doneSection) {
    doneSection = { storyId: found.storyId, title: found.title, done: [] };
    doneSections.unshift(doneSection);
  }
  doneSection.done = [{ ...found.item, status: "ignored" }, ...(doneSection.done || [])];
  render({
    ...latestState,
    openSections,
    doneSections,
    openCount: openSections.reduce((n, section) => n + (section.open?.length || 0), 0),
  });
  setStatus("Ignored. This error will not come back after Sync.", "ok");
  enqueueIgnore(async () => {
    try {
      await api(`/api/errors/${encodeURIComponent(found.item.id)}/ignore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storyId: found.storyId }),
      });
    } catch (e) {
      ignoredIds.delete(found.item.id);
      if (latestState) render(latestState);
      setStatus(String(e.message), "err");
    }
  });
}

function errorRow(item, storyId, excluded = false) {
  const actions = excluded
    ? ""
    : `<button type="button" class="btn implement" data-act="implement" data-id="${esc(item.id)}" data-story-id="${esc(storyId)}">Implement</button>
        <button type="button" class="btn ignore" data-act="ignore" data-id="${esc(item.id)}" data-story-id="${esc(storyId)}">Ignore</button>`;
  return `
      <td class="current">${esc(item.current)}</td>
      <td class="proposed">${esc(item.proposed)}</td>
      <td class="why">${esc(item.why || "")}</td>
      <td class="actions">${actions}</td>`;
}

function renderOpenTable(section) {
  const rows = sortedOpen(section.open || []);
  const excluded = section.wontFix || section.excluded;
  const table = document.createElement("table");
  table.className = "open-table grouped";
  table.innerHTML = `
    <thead>
      <tr>
        <th>Current</th>
        <th>Proposed</th>
        <th>Why</th>
        <th></th>
      </tr>
    </thead>
    <tbody></tbody>`;
  const body = table.querySelector("tbody");
  let lastCategory = null;
  for (const item of rows) {
    const cat = categoryOf(item);
    if (cat.id !== lastCategory) {
      const count = rows.filter((row) => categoryOf(row).id === cat.id).length;
      const head = document.createElement("tr");
      head.className = "category-row";
      const fixAll = !excluded && count > 1
        ? `<button type="button" class="btn fix-all" data-act="implement-category" data-category="${esc(cat.id)}" data-story-id="${esc(section.storyId)}">Fix all ${count}</button>`
        : "";
      head.innerHTML = `
        <td colspan="4">
          <div class="category-head">
            <strong>${esc(cat.label)}</strong>
            ${fixAll}
          </div>
        </td>`;
      body.appendChild(head);
      lastCategory = cat.id;
    }
    const tr = document.createElement("tr");
    tr.innerHTML = errorRow(item, section.storyId, excluded);
    body.appendChild(tr);
  }
  return table;
}

function formatCleanDate(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ""));
  if (!match) return "";
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function cleanAsOfLabel(section) {
  if ((section.open || []).length) return "";
  const formatted = formatCleanDate(section.cleanAsOf);
  return formatted ? `Completely edited as of ${formatted}` : "";
}

function storySummary(section, count, syncLabel) {
  const clean = cleanAsOfLabel(section);
  const excluded = section.wontFix || section.excluded;
  return `
      <summary>
        <span class="story-title">${esc(section.title)}</span>
        ${excluded ? `<span class="wont-fix-label">Excluded</span>` : ""}
        ${clean ? `<span class="clean-as-of">${esc(clean)}</span>` : ""}
        <span class="count">${count}</span>
        ${excluded ? "" : `<button type="button" class="btn sync" data-act="sync" data-story-id="${esc(section.storyId)}">${esc(syncLabel)}</button>`}
      </summary>`;
}

function renderOpen(state) {
  const wrap = $("#open-sections");
  const empty = $("#open-empty");
  const sections = visibleOpenSections(state);
  const total = sections
    .filter((section) => !section.wontFix)
    .reduce((n, section) => n + (section.open?.length || 0), 0);
  $("#open-count").textContent = String(total);
  wrap.innerHTML = "";
  empty.hidden = sections.length > 0;
  for (const section of sections) {
    const box = document.createElement("details");
    const excluded = section.wontFix || section.excluded;
    box.className = excluded ? "open-story wont-fix" : "open-story";
    const storyKey = String(section.storyId ?? section.title);
    const hasOpen = (section.open || []).length > 0;
    box.open = hasOpen
      ? expandedOpenStories.has(storyKey)
      : expandedEmptyOpenStories.has(storyKey);
    box.addEventListener("toggle", () => {
      if (hasOpen) {
        if (box.open) expandedOpenStories.add(storyKey);
        else expandedOpenStories.delete(storyKey);
      } else if (box.open) {
        expandedEmptyOpenStories.add(storyKey);
      } else {
        expandedEmptyOpenStories.delete(storyKey);
      }
    });
    box.innerHTML = storySummary(section, section.open?.length || 0, "Sync");
    if (hasOpen) {
      const tableWrap = document.createElement("div");
      tableWrap.className = "table-wrap";
      tableWrap.appendChild(renderOpenTable(section));
      box.appendChild(tableWrap);
    } else {
      const note = document.createElement("p");
      const clean = cleanAsOfLabel(section);
      note.className = clean ? "empty clean-as-of" : "empty";
      note.textContent = clean || "No open errors.";
      box.appendChild(note);
    }
    wrap.appendChild(box);
  }
}

function renderDone(state) {
  const wrap = $("#done-sections");
  const empty = $("#done-empty");
  const sections = state.doneSections || [];
  const total = sections.reduce((n, s) => n + (s.done?.length || 0), 0);
  $("#done-count").textContent = String(total);
  wrap.innerHTML = "";
  empty.hidden = total > 0;
  for (const section of sections) {
    const box = document.createElement("details");
    box.className = "done-story";
    const storyKey = String(section.storyId ?? section.title);
    box.open = expandedDoneStories.has(storyKey);
    box.addEventListener("toggle", () => {
      if (box.open) expandedDoneStories.add(storyKey);
      else expandedDoneStories.delete(storyKey);
    });
    const count = section.done?.length || 0;
    const rows = (section.done || [])
      .map((item) => {
        return `
        <tr>
          <td class="current">${esc(item.current)}</td>
          <td class="proposed">${esc(item.proposed)}</td>
          <td class="why">${esc(item.why || "")}</td>
          <td><span class="badge ${esc(item.status)}">${esc(item.status)}</span></td>
        </tr>`;
      })
      .join("");
    box.innerHTML = `
      ${storySummary(section, count, "Sync")}
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Current</th>
              <th>Proposed</th>
              <th>Why</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
    wrap.appendChild(box);
  }
}

function overlayState(state) {
  if (!state) return state;
  if (ignoredIds.size) {
    const openIds = new Set();
    for (const section of openSectionsOf(state)) {
      for (const item of section.open || []) openIds.add(item.id);
    }
    for (const id of [...ignoredIds]) {
      if (!openIds.has(id)) ignoredIds.delete(id);
    }
    if (ignoredIds.size) {
      state = {
        ...state,
        openSections: openSectionsOf(state).map((section) => ({
          ...section,
          open: (section.open || []).filter((item) => !ignoredIds.has(item.id)),
        })),
      };
    }
  }
  if (!pendingItems.size) return state;
  const ids = new Set(pendingItems.keys());
  const openSections = openSectionsOf(state).map((section) => ({
    ...section,
    open: (section.open || []).filter((item) => !ids.has(item.id)),
  }));
  const sections = (state.doneSections || []).map((section) => ({
    ...section,
    done: (section.done || []).filter((item) => !ids.has(item.id)),
  }));
  for (const item of pendingItems.values()) {
    const storyId = String(item.storyId ?? "");
    let section = sections.find((row) => String(row.storyId) === storyId);
    if (!section) {
      const openSection = openSectionsOf(state).find((row) => String(row.storyId) === storyId);
      section = {
        storyId: item.storyId,
        title: item.storyTitle || openSection?.title || `Story ${item.storyId}`,
        done: [],
      };
      sections.unshift(section);
    }
    section.done = [{ ...item, status: "applying" }, ...section.done];
  }
  return {
    ...state,
    openSections,
    doneSections: sections,
  };
}

function render(state) {
  latestState = state;
  const view = overlayState(state);
  fillStories(view);
  renderOpen(view);
  renderDone(view);
}

function enqueueEdit(task) {
  queuedWrites += 1;
  const run = editQueue.then(task, task).finally(() => {
    queuedWrites -= 1;
  });
  editQueue = run.catch(() => {});
  return run;
}

function enqueueIgnore(task) {
  ignoreWrites += 1;
  const run = ignoreQueue.then(task, task).finally(() => {
    ignoreWrites -= 1;
  });
  ignoreQueue = run.catch(() => {});
  return run;
}

function queueImplementItems(items, storyId, storyTitle) {
  const fresh = items.filter((item) => !pendingItems.has(item.id));
  if (!fresh.length) return;
  markPending(fresh, storyId, storyTitle);
  for (const item of fresh) {
    implementBatch.push({ ...item, storyId, storyTitle });
  }
  if (!implementJobId) implementJobId = startApplyingJob(implementBatch);
  else {
    const job = applyingJobs.find((row) => row.id === implementJobId);
    if (job) {
      job.count = implementBatch.length;
      job.label = implementBatch.length === 1 ? categoryOf(implementBatch[0]).label : "selected fixes";
      renderStatus();
    }
  }
  clearTimeout(implementTimer);
  implementTimer = setTimeout(flushImplementBatch, IMPLEMENT_DEBOUNCE_MS);
}

function flushImplementBatch() {
  const batch = implementBatch;
  const jobId = implementJobId;
  implementBatch = [];
  implementTimer = null;
  implementJobId = null;
  if (!batch.length) return;
  enqueueEdit(async () => {
    try {
      const state = await api("/api/implement", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: batch.map((item) => ({ storyId: item.storyId, errorId: item.id })),
        }),
      });
      clearPending(batch.map((item) => item.id));
      finishApplyingJob(jobId);
      render(state);
      if (state.failed?.length) {
        const message = implementFailureMessage(state, batch);
        showNotif(message);
        setStatus(
          `Implemented ${state.applied}. ${state.failed.length} failed: ${message}`,
          "err",
        );
      } else if (!applyingJobs.length) {
        hideNotif();
        setStatus(
          batch.length === 1
            ? "Implemented in the Google Doc."
            : `Implemented ${state.applied} error(s) in the Google Doc.`,
          "ok",
        );
      }
    } catch (e) {
      clearPending(batch.map((item) => item.id));
      finishApplyingJob(jobId);
      if (latestState) render(latestState);
      const message = implementCatchMessage(e.message, batch);
      showNotif(message);
      setStatus(message, "err");
    }
  });
}

function markPending(items, storyId, storyTitle) {
  for (const item of items) {
    pendingItems.set(item.id, { ...item, storyId, storyTitle });
  }
  if (latestState) render(latestState);
}

function clearPending(ids) {
  for (const id of ids) pendingItems.delete(id);
}

async function refresh() {
  render(await api("/api/state"));
}

function syncStory(storyId, btn) {
  if (!storyId) return;
  if (btn) btn.disabled = true;
  setStatus("Syncing this story…");
  enqueueEdit(async () => {
    try {
      const state = await api("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ storyId }),
      });
      render(state);
      const bits = [`Added ${state.added} error(s).`];
      if (state.skippedIgnored) bits.push(`${state.skippedIgnored} ignored item(s) stayed hidden.`);
      if (state.usedModel) bits.push(`Model pass: ${state.model}.`);
      else bits.push("No model API key, so Sync used local copy-edit rules.");
      if (state.modelError) bits.push(state.modelError);
      setStatus(bits.join(" "), "ok");
    } catch (e) {
      setStatus(String(e.message), "err");
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

function onPageClick(ev) {
  const btn = ev.target.closest("button[data-act]");
  if (!btn || !latestState) return;
  const blocked = openSectionsOf(latestState).find(
    (row) => String(row.storyId) === String(btn.dataset.storyId) && (row.wontFix || row.excluded),
  );
  if (blocked) return;
  if (btn.dataset.act === "sync") {
    ev.preventDefault();
    ev.stopPropagation();
    syncStory(btn.dataset.storyId, btn);
    return;
  }
  const storyId = btn.dataset.storyId;
  const section = openSectionsOf(latestState).find((row) => String(row.storyId) === String(storyId));
  if (btn.dataset.act === "implement-category") {
    const items = (section?.open || []).filter(
      (item) => categoryOf(item).id === btn.dataset.category && !pendingItems.has(item.id),
    );
    if (!items.length) return;
    queueImplementItems(items, section.storyId, section.title);
    return;
  }
  if (btn.dataset.act === "implement") {
    const found = findOpenItem(latestState, btn.dataset.id);
    if (!found || pendingItems.has(found.item.id)) return;
    queueImplementItems([found.item], found.storyId, found.title);
    return;
  }
  if (btn.dataset.act === "ignore") {
    const found = findOpenItem(latestState, btn.dataset.id);
    if (!found || pendingItems.has(found.item.id)) return;
    ignoreOpenItem(found);
  }
}

async function init() {
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && location.hostname !== "") {
    document.body.innerHTML = "<p style='padding:2rem'>This copy-edit UI is local only.</p>";
    return;
  }
  try {
    await refresh();
  } catch (e) {
    setStatus(
      `Copy-edit server is not running. Start it with npm run copy-edit-server. ${e.message}`,
      "err",
    );
    return;
  }

  $("#story-select")?.addEventListener("change", () => {
    localStorage.setItem(STORY_KEY, $("#story-select").value);
    if (latestState) render(latestState);
  });

  document.body.addEventListener("click", onPageClick);
  $("#notif-dismiss")?.addEventListener("click", hideNotif);
}

init();
