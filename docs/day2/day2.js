"use strict";
(function () {
  const KEY = "ai-bootcamp-day2";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  const say = (el, t) => { el.textContent = ""; setTimeout(() => { el.textContent = t; }, 60); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { $("#save-note").textContent = "This browser will not save your notes. Download them before you close the page."; } };

  $$(".prompt").forEach((p) => {
    const b = document.createElement("button"), s = document.createElement("p");
    b.type = "button"; b.textContent = "Copy: " + p.dataset.name; s.className = "status"; s.setAttribute("role", "status");
    p.after(b, s);
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(p.textContent.trim()); say(s, "Copied."); }
      catch (e) { const r = document.createRange(); r.selectNodeContents(p); const g = getSelection(); g.removeAllRanges(); g.addRange(r); say(s, "The text is selected. Press Control+C, or Command+C on a Mac."); }
    });
  });

  // Put the three answers into the pooled prompt
  const base = $("#pooled").textContent, blanks = ["[paste your first answer]", "[paste your second answer]", "[paste your third answer]"];
  const build = () => { let t = base; blanks.forEach((b, i) => { const v = $("#a" + (i + 1)).value.trim(); if (v) t = t.replace(b, () => v); }); $("#pooled").textContent = t; };
  $$("[data-save]").forEach((e) => { if (store[e.id] !== undefined) e.value = store[e.id]; });
  build();
  document.addEventListener("input", (ev) => { const e = ev.target; if (!("save" in e.dataset)) return; store[e.id] = e.value; save(); build(); });

  $("#download").addEventListener("click", () => {
    let t = "# My notes: Trust but Verify\n\nAI Bootcamp 2.0, Day 2, January 6, 2027\n";
    $$("[data-save]").forEach((e) => { t += "\n## " + e.dataset.label + "\n\n" + (e.value.trim() || "(blank)") + "\n"; });
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/markdown" })); a.download = "my-trust-but-verify-notes.md"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); say($("#save-note"), "Downloaded my-trust-but-verify-notes.md.");
  });
  $("#print").addEventListener("click", () => window.print());
  $("#clear").addEventListener("click", () => { $("#confirm").hidden = false; $("#clear-yes").focus(); });
  $("#clear-no").addEventListener("click", () => { $("#confirm").hidden = true; $("#clear").focus(); });
  $("#clear-yes").addEventListener("click", () => {
    store = {}; try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ }
    $$("[data-save]").forEach((e) => { e.value = ""; }); build(); $("#confirm").hidden = true; $("#clear").focus(); say($("#save-note"), "Your notes are erased from this browser.");
  });

  // Mark the current step, on the day only. ?now=2027-01-06T11:00 previews it.
  const mark = () => {
    const q = new URLSearchParams(location.search).get("now"), d = q ? new Date(q) : new Date(); let hit = null;
    const num = (s) => { const [h, x] = s.split(":").map(Number); return h * 60 + x; };
    if (d.getFullYear() === 2027 && d.getMonth() === 0 && d.getDate() === 6) {
      const m = d.getHours() * 60 + d.getMinutes();
      $$("#schedule li").forEach((li) => { if (m >= num(li.dataset.from) && m < num(li.dataset.to)) hit = li; });
    }
    $$("#schedule li").forEach((li) => {
      const on = li === hit, tag = $(".now", li);
      if (on && !tag) { const s = document.createElement("span"); s.className = "now"; s.textContent = "The group is here now. "; li.prepend(s); li.setAttribute("aria-current", "step"); }
      if (!on && tag) { tag.remove(); li.removeAttribute("aria-current"); }
    });
  };
  mark(); setInterval(mark, 30000);
  $$(".js").forEach((e) => { e.hidden = false; });
})();
