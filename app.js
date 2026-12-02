(() => {
  "use strict";

  /* ---------- data prep ---------- */
  const CHAPTERS = window.CH;
  const BY_ID = {};
  const ALL_MCQ = [], ALL_CARDS = [], ALL_EXAM = [];
  CHAPTERS.forEach((ch, ci) => {
    ch.num = ci + 1;
    BY_ID[ch.id] = ch;
    ch.mcq.forEach((m, i) => { m.id = `${ch.id}-m${i}`; m.ch = ch; ALL_MCQ.push(m); });
    ch.cards = ch.cards.map(([f, b], i) => ({ id: `${ch.id}-c${i}`, f, b, ch }));
    ch.cards.forEach(c => ALL_CARDS.push(c));
    ch.exam.forEach((e, i) => { e.id = `${ch.id}-e${i}`; e.ch = ch; ALL_EXAM.push(e); });
  });

  /* ---------- storage ---------- */
  const KEY = "ss-kolokvij-v1";
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { S = {}; }
  S.read ||= {}; S.mcq ||= {}; S.cards ||= {}; S.exam ||= {}; S.best ||= {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

  /* ---------- theme ---------- */
  const root = document.documentElement;
  try { const t = localStorage.getItem("ss-theme"); if (t) root.dataset.theme = t; } catch {}
  document.getElementById("themeBtn").onclick = () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("ss-theme", root.dataset.theme); } catch {}
  };

  /* ---------- helpers ---------- */
  const $app = document.getElementById("app");
  const $title = document.getElementById("title");
  const $back = document.getElementById("backBtn");
  $back.onclick = () => history.length > 1 ? history.back() : (location.hash = "#/");
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const pct = (a, b) => b ? Math.round(100 * a / b) : 0;
  const bar = p => `<div class="bar"><i style="width:${p}%"></i></div>`;
  const setNav = n => document.querySelectorAll(".bottomnav a").forEach(a => a.classList.toggle("active", a.dataset.nav === n));
  const header = (t, back) => { $title.textContent = t; $back.hidden = !back; };

  function chStats(ch) {
    const m = ch.mcq.filter(q => S.mcq[q.id]?.last === 1).length;
    const c = ch.cards.filter(k => S.cards[k.id] === 1).length;
    const e = ch.exam.filter(x => S.exam[x.id] === 1).length;
    const r = S.read[ch.id] ? 1 : 0;
    const total = ch.mcq.length + ch.cards.length + ch.exam.length + 1;
    return { m, c, e, r, p: pct(m + c + e + r, total) };
  }
  function globalStats() {
    const m = ALL_MCQ.filter(q => S.mcq[q.id]?.last === 1).length;
    const c = ALL_CARDS.filter(k => S.cards[k.id] === 1).length;
    const e = ALL_EXAM.filter(x => S.exam[x.id] === 1).length;
    const r = CHAPTERS.filter(ch => S.read[ch.id]).length;
    return { m, c, e, r, p: pct(m + c + e + r, ALL_MCQ.length + ALL_CARDS.length + ALL_EXAM.length + CHAPTERS.length) };
  }
  const wrongIds = () => ALL_MCQ.filter(q => S.mcq[q.id]?.last === 0);

  /* ---------- router ---------- */
  let cleanup = null;
  function route() {
    if (cleanup) { cleanup(); cleanup = null; }
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    window.scrollTo(0, 0);
    const [view, a, b] = parts;
    if (!view) return home();
    if (view === "ch" && BY_ID[a]) return chapter(BY_ID[a], b || "snov");
    if (view === "quiz") return quizSetup(a || "all");
    if (view === "cards") return cards(a || "all");
    if (view === "questions") return questionsAll();
    if (view === "exam") return examSetup();
    home();
  }
  window.addEventListener("hashchange", route);

  /* ---------- home ---------- */
  function home() {
    header("Strežniški sistemi", false); setNav("home");
    const g = globalStats();
    const w = wrongIds().length;
    $app.innerHTML = `
      <div class="card hero">
        <h2>Priprava na kolokvij</h2>
        <p>${CHAPTERS.length} poglavij · ${ALL_MCQ.length} vprašanj · ${ALL_CARDS.length} kartic · ${ALL_EXAM.length} izpitnih vprašanj</p>
        ${bar(g.p)}
        <div class="stats">
          <div><b>${g.p}%</b>skupaj</div>
          <div><b>${g.m}/${ALL_MCQ.length}</b>kviz pravilno</div>
          <div><b>${g.e}/${ALL_EXAM.length}</b>izpitna znam</div>
        </div>
      </div>
      <div class="grid2">
        <a class="action" href="#/exam"><span class="ic">📝</span><b>Simulacija kolokvija</b><small>20 naključnih vprašanj s časom</small></a>
        <a class="action" href="#/questions"><span class="ic">🎓</span><b>Izpitna vprašanja</b><small>vseh ${ALL_EXAM.length} z vzorčnimi odgovori</small></a>
        <a class="action" href="#/quiz/all"><span class="ic">✅</span><b>Mešani kviz</b><small>izberi poglavja in število</small></a>
        <a class="action" href="#/cards/all"><span class="ic">🃏</span><b>Vse kartice</b><small>${g.c}/${ALL_CARDS.length} znaš</small></a>
        ${w ? `<a class="action" href="#/quiz/wrong" style="grid-column:1/-1"><span class="ic">🔁</span><b>Ponovi napačne (${w})</b><small>vprašanja, ki si jih nazadnje zgrešil</small></a>` : ""}
      </div>
      <h2 class="section">Poglavja</h2>
      ${CHAPTERS.map(ch => { const s = chStats(ch); return `
        <a class="card chapter" href="#/ch/${ch.id}">
          <div class="ic">${ch.icon}</div>
          <div class="body">
            <b>${ch.num}. ${esc(ch.title)}${ch.extra ? '<span class="badge">dodatno</span>' : ""}</b>
            <small>${S.read[ch.id] ? "✓ prebrano · " : ""}kviz ${s.m}/${ch.mcq.length} · kartice ${s.c}/${ch.cards.length} · izpitna ${s.e}/${ch.exam.length}</small>
            ${bar(s.p)}
          </div>
        </a>`; }).join("")}
      <p class="center muted mt"><button class="chip" id="reset">Ponastavi napredek</button></p>`;
    document.getElementById("reset").onclick = () => {
      if (confirm("Res izbrišem ves napredek?")) { S = { read: {}, mcq: {}, cards: {}, exam: {}, best: {} }; save(); home(); }
    };
  }

  /* ---------- chapter ---------- */
  function tabs(ch, active) {
    const t = [["snov", "📖 Snov"], ["vprasanja", "🎓 Izpitna vprašanja"], ["kviz", "✅ Kviz"], ["kartice", "🃏 Kartice"]];
    return `<div class="tabs">${t.map(([k, l]) => `<a href="#/ch/${ch.id}/${k}" class="${k === active ? "active" : ""}">${l}</a>`).join("")}</div>`;
  }
  function chapter(ch, tab) {
    header(`${ch.num}. ${ch.title}`, true); setNav("home");
    if (tab === "kviz") return runQuiz(shuffle(ch.mcq), { title: ch.title, ch, prefix: tabs(ch, "kviz") });
    if (tab === "kartice") return cards(ch.id, tabs(ch, "kartice"));
    if (tab === "vprasanja") {
      $app.innerHTML = tabs(ch, "vprasanja") + examList(ch.exam);
      bindExamList(); return;
    }
    const idx = CHAPTERS.indexOf(ch), next = CHAPTERS[idx + 1];
    $app.innerHTML = `${tabs(ch, "snov")}
      <article class="card read">${ch.read}</article>
      <button class="btn block ${S.read[ch.id] ? "ghost" : ""}" id="markRead">${S.read[ch.id] ? "✓ Prebrano" : "Označi kot prebrano"}</button>
      <div class="row mt">
        <a class="btn ghost" href="#/ch/${ch.id}/vprasanja">🎓 Izpitna</a>
        <a class="btn ghost" href="#/ch/${ch.id}/kviz">✅ Kviz</a>
      </div>
      ${next ? `<a class="btn ghost block mt" href="#/ch/${next.id}">Naslednje: ${esc(next.title)} ›</a>` : ""}`;
    document.getElementById("markRead").onclick = e => {
      S.read[ch.id] = !S.read[ch.id]; save();
      e.target.textContent = S.read[ch.id] ? "✓ Prebrano" : "Označi kot prebrano";
      e.target.classList.toggle("ghost", !!S.read[ch.id]);
    };
  }

  /* ---------- exam (open) questions ---------- */
  function examList(list, showCh) {
    return `<p class="muted" style="font-size:.88rem">Najprej si odgovor povej na glas ali ga napiši, nato odpri vzorčni odgovor in se oceni.</p>` +
      list.map(e => `
      <details class="card eq" data-id="${e.id}">
        <summary><span>${showCh ? `<span class="qtag">${e.ch.num}. ${esc(e.ch.title)}</span><br>` : ""}${esc(e.q)}</span><span class="mark">${S.exam[e.id] === 1 ? "✅" : S.exam[e.id] === 0 ? "🔁" : ""}</span></summary>
        <div class="ans">${e.a}
          <div class="row"><button class="btn bad" data-v="0">Še ne znam</button><button class="btn ok" data-v="1">Znam</button></div>
        </div>
      </details>`).join("");
  }
  function bindExamList() {
    $app.querySelectorAll(".eq").forEach(d => d.querySelectorAll("button[data-v]").forEach(b => b.onclick = () => {
      const v = +b.dataset.v; S.exam[d.dataset.id] = v; save();
      d.querySelector(".mark").textContent = v ? "✅" : "🔁";
      d.open = false;
      const nxt = d.nextElementSibling; if (nxt && nxt.classList.contains("eq")) { nxt.open = true; nxt.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }));
  }
  function questionsAll() {
    header("Izpitna vprašanja", true); setNav("home");
    let filter = "all";
    const draw = () => {
      let list = ALL_EXAM;
      if (filter === "todo") list = list.filter(e => S.exam[e.id] !== 1);
      if (filter === "rand") list = shuffle(list);
      $app.innerHTML = `<div class="chips">
        <button class="chip ${filter === "all" ? "on" : ""}" data-f="all">Po vrsti</button>
        <button class="chip ${filter === "rand" ? "on" : ""}" data-f="rand">Naključno</button>
        <button class="chip ${filter === "todo" ? "on" : ""}" data-f="todo">Samo še ne znam</button></div>` +
        (list.length ? examList(list, true) : `<div class="card center">🎉 Vsa izpitna vprašanja označena kot znana!</div>`);
      $app.querySelectorAll(".chip[data-f]").forEach(c => c.onclick = () => { filter = c.dataset.f; draw(); });
      bindExamList();
    };
    draw();
  }

  /* ---------- quiz ---------- */
  function quizSetup(scope) {
    setNav("quiz");
    if (BY_ID[scope]) { location.replace(`#/ch/${scope}/kviz`); return; }
    if (scope === "wrong") {
      header("Ponovi napačne", true);
      const w = wrongIds();
      if (!w.length) { $app.innerHTML = `<div class="card center">🎉 Ni napačnih vprašanj. <br><br><a class="btn" href="#/quiz/all">Na kviz</a></div>`; return; }
      return runQuiz(shuffle(w), { title: "Ponovi napačne" });
    }
    header("Mešani kviz", true);
    const sel = new Set(CHAPTERS.map(c => c.id));
    let count = 20;
    const draw = () => {
      const pool = ALL_MCQ.filter(q => sel.has(q.ch.id));
      $app.innerHTML = `<div class="card">
        <b>Poglavja</b>
        <div class="chips mt">${CHAPTERS.map(c => `<button class="chip ${sel.has(c.id) ? "on" : ""}" data-c="${c.id}">${c.icon} ${esc(c.title)}</button>`).join("")}</div>
        <b>Število vprašanj</b>
        <div class="chips mt">${[10, 20, 40, 0].map(n => `<button class="chip ${count === n ? "on" : ""}" data-n="${n}">${n || "vsa (" + pool.length + ")"}</button>`).join("")}</div>
        <button class="btn block mt" id="go" ${pool.length ? "" : "disabled"}>Začni kviz</button>
      </div>`;
      $app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { sel.has(b.dataset.c) ? sel.delete(b.dataset.c) : sel.add(b.dataset.c); draw(); });
      $app.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { count = +b.dataset.n; draw(); });
      document.getElementById("go").onclick = () => {
        let qs = shuffle(pool); if (count) qs = qs.slice(0, count);
        runQuiz(qs, { title: "Mešani kviz" });
      };
    };
    draw();
  }

  function runQuiz(questions, opts) {
    const exam = !!opts.exam;
    const items = questions.map(q => {
      const order = shuffle(q.o.map((_, i) => i));
      return { q, order, pick: null };
    });
    let i = 0, start = Date.now(), timerId = null;
    const prefix = opts.prefix || "";

    if (exam) {
      timerId = setInterval(() => {
        const el = document.getElementById("timer");
        if (!el) return;
        const left = opts.seconds - Math.floor((Date.now() - start) / 1000);
        if (left <= 0) { clearInterval(timerId); finish(); return; }
        el.textContent = `⏱ ${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
      }, 500);
      cleanup = () => clearInterval(timerId);
    }

    function draw() {
      const it = items[i], q = it.q;
      const answered = it.pick !== null;
      const correctIdx = q.c;
      $app.innerHTML = `${prefix}
        <div class="card">
          <div class="qhead"><span>Vprašanje ${i + 1} / ${items.length}</span>${exam ? `<span class="timer" id="timer"></span>` : `<span>${items.filter(x => x.pick !== null && x.pick === x.q.c).length} ✓</span>`}</div>
          ${bar(pct(i, items.length))}
          <div class="qtag mt">${q.ch.icon} ${esc(q.ch.title)}</div>
          <div class="qtext">${esc(q.q)}</div>
          ${it.order.map(oi => {
            let cls = "";
            if (answered && !exam) cls = oi === correctIdx ? "correct" : oi === it.pick ? "wrong" : "";
            if (exam && oi === it.pick) cls = "picked";
            return `<button class="opt ${cls}" data-o="${oi}" ${answered && !exam ? "disabled" : ""}>${esc(q.o[oi])}</button>`;
          }).join("")}
          ${answered && !exam ? `<div class="explain ${it.pick === correctIdx ? "ok" : "bad"}">${it.pick === correctIdx ? "✅ Pravilno! " : "❌ Napačno. "}${esc(q.e || "")}</div>` : ""}
          <div class="row">
            ${exam && i > 0 ? `<button class="btn ghost" id="prev">‹ Nazaj</button>` : ""}
            ${(answered || exam) ? `<button class="btn" id="next">${i === items.length - 1 ? "Zaključi" : "Naprej ›"}</button>` : ""}
          </div>
        </div>`;
      $app.querySelectorAll(".opt").forEach(b => b.onclick = () => {
        if (!exam && it.pick !== null) return;
        it.pick = +b.dataset.o;
        if (!exam) record(q, it.pick === q.c);
        draw();
      });
      const nx = document.getElementById("next");
      if (nx) nx.onclick = () => { if (i < items.length - 1) { i++; draw(); window.scrollTo(0, 0); } else finish(); };
      const pv = document.getElementById("prev");
      if (pv) pv.onclick = () => { i--; draw(); };
    }

    function record(q, ok) {
      const r = S.mcq[q.id] || { c: 0, w: 0 };
      ok ? r.c++ : r.w++; r.last = ok ? 1 : 0;
      S.mcq[q.id] = r; save();
    }

    function finish() {
      if (timerId) clearInterval(timerId);
      if (exam) items.forEach(it => { if (it.pick !== null) record(it.q, it.pick === it.q.c); });
      const ok = items.filter(it => it.pick === it.q.c).length;
      const p = pct(ok, items.length);
      const secs = Math.round((Date.now() - start) / 1000);
      if (exam) { S.best.exam = Math.max(S.best.exam || 0, p); save(); }
      const wrong = items.filter(it => it.pick !== it.q.c);
      const grade = p >= 90 ? "odlično 🎉" : p >= 75 ? "prav dobro 👍" : p >= 60 ? "dobro" : p >= 50 ? "zadostno" : "še malo vaje 💪";
      $app.innerHTML = `${prefix}
        <div class="card score">
          <div class="muted">${esc(opts.title)}</div>
          <div class="big">${p}%</div>
          <div>${ok} / ${items.length} pravilno · ${grade}</div>
          <div class="muted" style="font-size:.85rem">čas: ${Math.floor(secs / 60)} min ${secs % 60} s</div>
          <div class="row mt">
            ${wrong.length ? `<button class="btn" id="retryWrong">🔁 Ponovi napačne (${wrong.length})</button>` : ""}
            <button class="btn ghost" id="again">Znova</button>
          </div>
        </div>
        ${wrong.length ? `<h2 class="section">Napačni odgovori</h2>` + wrong.map(it => `
          <div class="card review">
            <div class="qtag">${it.q.ch.icon} ${esc(it.q.ch.title)}</div>
            <div class="q">${esc(it.q.q)}</div>
            ${it.pick !== null ? `<div class="a-bad">${esc(it.q.o[it.pick])}</div>` : `<div class="muted">(brez odgovora)</div>`}
            <div class="a-ok">✓ ${esc(it.q.o[it.q.c])}</div>
            <div class="muted">${esc(it.q.e || "")}</div>
          </div>`).join("") : ""}`;
      const rw = document.getElementById("retryWrong");
      if (rw) rw.onclick = () => runQuiz(shuffle(wrong.map(w => w.q)), { title: "Ponovi napačne", prefix });
      document.getElementById("again").onclick = () => runQuiz(shuffle(questions), opts);
      window.scrollTo(0, 0);
    }
    draw();
  }

  /* ---------- exam simulation ---------- */
  function examSetup() {
    header("Simulacija kolokvija", true); setNav("exam");
    const n = 20, mins = 20;
    $app.innerHTML = `<div class="card">
      <h3 style="margin-top:0">📝 Simulacija kolokvija</h3>
      <ul>
        <li><b>${n}</b> naključnih vprašanj iz vseh poglavij</li>
        <li>časovna omejitev <b>${mins} min</b></li>
        <li>rezultat in pravilni odgovori šele na koncu</li>
        <li>med vprašanji se lahko vračaš</li>
      </ul>
      ${S.best.exam != null ? `<p class="muted">Najboljši rezultat: <b>${S.best.exam}%</b></p>` : ""}
      <label class="sw"><input type="checkbox" id="noExtra" checked> Brez dodatnega poglavja (strežniški OS)</label>
      <button class="btn block" id="go">Začni</button>
    </div>
    <div class="card">
      <b>🎓 Ustni / pisni del</b>
      <p class="muted" style="font-size:.9rem">Kolokvij ima verjetno tudi odprta vprašanja. Izžrebaj 3 naključna in nanje odgovori sam, nato preveri.</p>
      <button class="btn ghost block" id="draw3">Izžrebaj 3 izpitna vprašanja</button>
      <div id="drawn"></div>
    </div>`;
    document.getElementById("go").onclick = () => {
      const noExtra = document.getElementById("noExtra").checked;
      const pool = ALL_MCQ.filter(q => !(noExtra && q.ch.extra));
      runQuiz(shuffle(pool).slice(0, n), { title: "Simulacija kolokvija", exam: true, seconds: mins * 60 });
    };
    document.getElementById("draw3").onclick = () => {
      document.getElementById("drawn").innerHTML = examList(shuffle(ALL_EXAM.filter(e => !e.ch.extra)).slice(0, 3), true).replace(/^<p[^>]*>.*?<\/p>/, "");
      bindExamList();
    };
  }

  /* ---------- flashcards ---------- */
  function cards(scope, prefix = "") {
    const ch = BY_ID[scope];
    if (!ch) { header("Kartice", true); setNav("cards"); }
    let onlyUnknown = false;
    let deck, pos, known, flipped;
    const base = ch ? ch.cards : ALL_CARDS;
    const reset = () => {
      deck = shuffle(onlyUnknown ? base.filter(c => S.cards[c.id] !== 1) : base);
      pos = 0; known = 0; flipped = false;
    };
    reset();
    const draw = () => {
      const kn = base.filter(c => S.cards[c.id] === 1).length;
      if (pos >= deck.length) {
        $app.innerHTML = `${prefix}<div class="card score">
          <div class="big">🎉</div>
          <div>Krog končan: ${known} / ${deck.length} znaš.</div>
          <div class="muted">Skupaj znaš ${kn} / ${base.length} kartic.</div>
          <div class="row mt"><button class="btn" id="unk">Samo neznane</button><button class="btn ghost" id="all">Vse znova</button></div></div>`;
        document.getElementById("unk").onclick = () => { onlyUnknown = true; reset(); draw(); };
        document.getElementById("all").onclick = () => { onlyUnknown = false; reset(); draw(); };
        return;
      }
      const c = deck[pos];
      $app.innerHTML = `${prefix}
        <div class="qhead"><span>${pos + 1} / ${deck.length}</span><span>znaš ${kn}/${base.length}</span></div>
        ${bar(pct(pos, deck.length))}
        <label class="sw"><input type="checkbox" id="ou" ${onlyUnknown ? "checked" : ""}> Samo kartice, ki jih še ne znam</label>
        <div class="fc-wrap"><div class="fc ${flipped ? "flipped" : ""}" id="fc">
          <div class="face front">${!ch ? `<div class="qtag">${c.ch.icon} ${esc(c.ch.title)}</div>` : ""}${esc(c.f)}<span class="hint">tapni za obrat</span></div>
          <div class="face back">${esc(c.b)}</div>
        </div></div>
        <div class="row">
          <button class="btn bad" id="no">✗ Ne znam</button>
          <button class="btn ok" id="yes">✓ Znam</button>
        </div>`;
      const fc = document.getElementById("fc");
      fc.onclick = () => { flipped = !flipped; fc.classList.toggle("flipped", flipped); };
      document.getElementById("ou").onchange = e => { onlyUnknown = e.target.checked; reset(); draw(); };
      const answer = v => {
        S.cards[c.id] = v; save();
        if (v) known++; else deck.push(c); // ponovi neznano na koncu kroga
        if (!v && deck.filter(x => x === c).length > 3) deck.pop();
        pos++; flipped = false; draw();
      };
      document.getElementById("no").onclick = () => answer(0);
      document.getElementById("yes").onclick = () => answer(1);
    };
    const onKey = e => {
      if (e.key === " " || e.key === "Enter") { document.getElementById("fc")?.click(); e.preventDefault(); }
      if (e.key === "ArrowRight") document.getElementById("yes")?.click();
      if (e.key === "ArrowLeft") document.getElementById("no")?.click();
    };
    document.addEventListener("keydown", onKey);
    cleanup = () => document.removeEventListener("keydown", onKey);
    draw();
  }

  route();
})();
