"use strict";
(function () {
  const KEY = "ai-bootcamp-day1";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { store = {}; }
  store.fields = store.fields || {}; store.cycles = Math.max(2, store.cycles || 2);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { $("#save-note").textContent = "This browser will not save your notes. Download them before you close the page."; } };
  const say = (el, t) => { el.textContent = ""; setTimeout(() => { el.textContent = t; }, 60); };

  // Copy buttons
  $$(".prompt").forEach((p) => {
    const b = document.createElement("button"), s = document.createElement("p");
    b.type = "button"; b.textContent = "Copy: " + p.dataset.name; s.className = "status"; s.setAttribute("role", "status");
    p.after(b, s);
    b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(p.textContent.trim()); say(s, "Copied."); }
      catch (e) { const r = document.createRange(); r.selectNodeContents(p); const g = getSelection(); g.removeAllRanges(); g.addRange(r); say(s, "The text is selected. Press Control+C, or Command+C on a Mac."); }
    });
  });

  // First prompt, filled in from the form
  const build = () => {
    const v = (id, alt) => ($("#" + id).value.trim() || alt);
    $("#prompt-first").textContent =
      "I work at a university. Here is a real problem I want help with: " + v("problem", "[your problem]") +
      "\n\nThis is for: " + v("who", "[who will use or read the result]") +
      "\n\nA good result would: " + v("good", "[what good looks like]") +
      "\n\nBefore you answer, ask me the three questions whose answers would help you most. Wait for my reply. Then give me your best answer, and tell me which part of it you are least sure about.";
  };

  // Inquiry log
  const Q = [["q", "My question or task"], ["tried", "What I tried"], ["happened", "What happened"], ["next", "What I'll try next"]];
  const addCycle = (n) => {
    const f = document.createElement("fieldset"), l = document.createElement("legend"); l.textContent = "Round " + n; f.append(l);
    Q.forEach(([k, t]) => {
      const id = "log-" + n + "-" + k, lab = document.createElement("label"), a = document.createElement("textarea");
      lab.htmlFor = id; lab.textContent = t; a.id = id; a.rows = 2; a.dataset.save = ""; f.append(lab, a);
    });
    $("#cycles").append(f); return f;
  };
  for (let i = 1; i <= store.cycles; i++) addCycle(i);
  const load = () => $$("[data-save]").forEach((e) => { if (store.fields[e.id] !== undefined) { if (e.type === "checkbox") e.checked = store.fields[e.id]; else e.value = store.fields[e.id]; } });
  load(); build();
  document.addEventListener("input", (ev) => {
    const e = ev.target; if (!("save" in e.dataset)) return;
    store.fields[e.id] = e.type === "checkbox" ? e.checked : e.value; save(); build();
  });
  $("#add").addEventListener("click", () => { store.cycles++; save(); $("textarea", addCycle(store.cycles)).focus(); });
  $("#download").addEventListener("click", () => {
    const g = (id) => ($("#" + id) ? $("#" + id).value.trim() : "") || "(blank)";
    let t = "# My inquiry log\n\nAI Bootcamp 2.0, Day 1, January 5, 2027\n\n**My problem:** " + g("problem") + "\n";
    for (let i = 1; i <= store.cycles; i++) { t += "\n## Round " + i + "\n\n"; Q.forEach(([k, n]) => { t += "**" + n + ":** " + g("log-" + i + "-" + k) + "\n\n"; }); }
    t += "\n## My project\n\n" + g("project") + "\n";
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/markdown" })); a.download = "my-inquiry-log.md"; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000); say($("#save-note"), "Downloaded my-inquiry-log.md.");
  });
  $("#print").addEventListener("click", () => window.print());
  $("#clear").addEventListener("click", () => { $("#confirm").hidden = false; $("#clear-yes").focus(); });
  $("#clear-no").addEventListener("click", () => { $("#confirm").hidden = true; $("#clear").focus(); });
  $("#clear-yes").addEventListener("click", () => {
    store = { fields: {}, cycles: 2 }; try { localStorage.removeItem(KEY); } catch (e) { /* nothing saved */ }
    $$("[data-save]").forEach((e) => { if (e.type === "checkbox") e.checked = false; else e.value = ""; });
    $$("#cycles fieldset").slice(2).forEach((f) => f.remove()); build(); $("#confirm").hidden = true; $("#clear").focus(); say($("#save-note"), "Your notes are erased from this browser.");
  });

  // Mark the current step, on the day only. ?now=2027-01-05T11:00 previews it.
  const mark = () => {
    const q = new URLSearchParams(location.search).get("now"), d = q ? new Date(q) : new Date(); let hit = null;
    if (d.getFullYear() === 2027 && d.getMonth() === 0 && d.getDate() === 5) {
      const m = d.getHours() * 60 + d.getMinutes(), num = (s) => { const [h, x] = s.split(":").map(Number); return h * 60 + x; };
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
