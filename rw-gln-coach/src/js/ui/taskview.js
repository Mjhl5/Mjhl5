/* RW GLN Coach – interaktive Aufgabe (Lernmodus mit Hinweis-Treppe oder Prüfungsmodus) */
(function (RW) {
  'use strict';
  const U = RW.U, C = RW.Checker, A = RW.Accounts, D = RW.DOM;
  const LV = { 1: 'leicht', 2: 'mittel', 3: 'schwer' };

  function partHTML(p, i, id, exam) {
    const pv = p.pts || C.points(p);
    const pts = exam ? ' <span class="chip">' + String(pv).replace('.', ',') + ' P</span>' : '';
    let h = '<div class="part" data-p="' + i + '"><div class="part-label">' + U.esc(p.label || 'Antwort') + pts + '</div>';
    if (p.type === 'booking') {
      const rows = Math.max(2, exam ? 3 : 2);
      h += '<div class="bk"><div class="bk-head"><div>Soll-Konto · Betrag</div><div>Haben-Konto · Betrag</div></div><div class="bk-rows">';
      for (let r = 0; r < rows; r++) h += rowHTML();
      h += '</div><div class="bk-tools"><button type="button" class="btn ghost small" data-act="addrow">+ Zeile</button><label><input type="checkbox" class="none"> Keine Buchung nötig</label></div></div>';
    } else if (p.type === 'number') {
      h += '<div class="numrow"><input class="num" inputmode="decimal" autocomplete="off" placeholder="0,00" aria-label="' + U.esc(p.label) + '"><span class="muted">' + U.esc(p.unit === undefined ? '€' : p.unit) + '</span></div>';
    } else if (p.type === 'choice') {
      h += '<div class="opts" role="radiogroup">' + p.options.map(function (o, oi) { return '<label class="opt"><input type="radio" name="' + id + '-p' + i + '" value="' + oi + '"><span>' + U.esc(o) + '</span></label>'; }).join('') + '</div>';
    } else if (p.type === 'text') {
      h += '<textarea class="txt" placeholder="Antworte in ganzen Sätzen …" aria-label="' + U.esc(p.label) + '"></textarea>';
    } else if (p.type === 'grid') {
      h += '<div class="scroll"><table class="grid-in"><thead><tr><th></th>' + p.cols.map(function (c) { return '<th>' + U.esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        p.rows.map(function (row, ri) {
          return '<tr><td>' + U.esc(row.label) + '</td>' + row.cells.map(function (c, ci) {
            if (c.answer !== undefined) return '<td><input class="gc" data-k="' + ri + ':' + ci + '" inputmode="decimal" autocomplete="off" aria-label="' + U.esc(row.label + ' ' + p.cols[ci]) + '"></td>';
            return '<td>' + (c.given === '' || c.given === undefined ? '' : U.num(c.given, c.dec === undefined ? 2 : c.dec)) + '</td>';
          }).join('') + '</tr>';
        }).join('') + '</tbody></table></div>';
    }
    return h + '<div class="fb" aria-live="polite"></div></div>';
  }
  function rowHTML() {
    const side = function (s, l) { return '<div class="side" data-l="' + l + '"><div><input class="k" data-s="' + s + '" list="rw-acc" inputmode="numeric" autocomplete="off" placeholder="Konto" aria-label="' + l + '-Konto"><span class="accname"></span></div><input class="b" data-s="' + s + '" inputmode="decimal" autocomplete="off" placeholder="Betrag €" aria-label="' + l + '-Betrag"></div>'; };
    return '<div class="bk-row">' + side('S', 'Soll') + side('H', 'Haben') + '</div>';
  }

  function mount(host, task, opt) {
    opt = opt || {};
    const exam = opt.mode === 'exam';
    const id = 'tv' + U.uid();
    const st = { attempts: 0, hints: 0, revealed: false, done: false, first: null, ok: task.parts.map(function () { return false; }) };
    const isOrig = !!task.orig;
    const hasBooking = task.parts.some(function (p) { return p.type === 'booking'; });
    host.innerHTML = '<article class="task" id="' + id + '">' +
      '<div class="task-head"><h3>' + (task.examNo ? 'Aufgabe ' + task.examNo + ': ' : '') + U.esc(task.title) + '</h3><div class="row">' +
      (opt.chips === false ? '' : (exam ? '' : '<span class="chip">' + LV[task.level || 1] + '</span>') + '<span class="chip ' + (isOrig ? 'green' : 'blue') + '">' + (isOrig ? (task.exam ? 'Prüfung' : 'Original') : 'Neu erzeugt') + '</span>') + '</div></div>' +
      '<div class="task-text">' + task.text + '</div>' + (task.source && !exam ? '<div class="task-text src">' + U.esc(task.source) + '</div>' : '') +
      task.parts.map(function (p, i) { return partHTML(p, i, id, exam); }).join('') +
      (exam ? '' : '<div class="hintbox" hidden></div><div class="explain" hidden></div><div class="task-foot">' +
        (opt.hideHelp ? '' : '<button type="button" class="btn" data-act="hint"' + (task.hints && task.hints.length ? '' : ' hidden') + '>Hinweis</button><button type="button" class="btn ghost" data-act="tutor">Tutor fragen</button>') + (hasBooking ? '<button type="button" class="btn ghost" data-act="kr">Kontenrahmen</button>' : '') + '<span class="grow"></span>' +
        '<button type="button" class="btn ghost" data-act="reveal" hidden>Lösung zeigen</button><button type="button" class="btn primary" data-act="check">Prüfen</button><button type="button" class="btn green" data-act="next" hidden>' + U.esc(opt.nextLabel || 'Weiter') + '</button></div>') + '</article>';
    const root = D.$('#' + id, host);
    D.datalist();

    function partEl(i) { return D.$('.part[data-p="' + i + '"]', root); }
    function answer(i) {
      const p = task.parts[i], el = partEl(i);
      if (p.type === 'booking') {
        const lines = [];
        D.$$('.bk-row', el).forEach(function (row) {
          ['S', 'H'].forEach(function (s) {
            const k = D.$('.k[data-s="' + s + '"]', row).value, b = D.$('.b[data-s="' + s + '"]', row).value;
            if (k.trim() || b.trim()) lines.push({ s: s, k: k, b: b });
          });
        });
        return { lines: lines, none: D.$('.none', el).checked };
      }
      if (p.type === 'number') return D.$('.num', el).value;
      if (p.type === 'choice') { const c = D.$('input:checked', el); return c ? +c.value : undefined; }
      if (p.type === 'text') return D.$('.txt', el).value;
      if (p.type === 'grid') { const o = {}; D.$$('.gc', el).forEach(function (x) { o[x.getAttribute('data-k')] = x.value; }); return o; }
    }
    function givenText(i, inp) {
      const p = task.parts[i];
      if (p.type === 'booking') {
        if (inp.none) return 'keine Buchung';
        return inp.lines.map(function (l) { return (l.s === 'S' ? 'S ' : 'H ') + A.parseNr(l.k) + ' ' + (l.b || '?'); }).join(' | ');
      }
      if (p.type === 'choice') return inp === undefined ? '' : p.options[inp];
      if (p.type === 'grid') return 'Tabelle';
      return String(inp || '').slice(0, 90);
    }
    function lock(i) { D.$$('input,textarea,button[data-act=addrow]', partEl(i)).forEach(function (x) { x.disabled = true; }); }
    function weighted(results) {
      let s = 0, m = 0;
      task.parts.forEach(function (p, i) { const w = p.pts || C.points(p); s += results[i].score * w; m += w; });
      return m ? s / m : 0;
    }
    function showFeedback(results, reveal) {
      task.parts.forEach(function (p, i) {
        const el = partEl(i), fb = D.$('.fb', el), r = results[i];
        el.classList.toggle('ok', r.correct); el.classList.toggle('bad', !r.correct);
        let h = '';
        if (r.correct) h = '<span class="ok">✓ Richtig' + (r.equivalent ? ' – gleichwertiger Weg (Storno + Neubuchung)' : '') + '</span>';
        else {
          h = '<span class="bad">✗ ' + (r.types[0] === 'leer' ? 'Noch keine Antwort' : 'Noch nicht richtig') + '</span>';
          const items = r.issues.map(function (is) { return reveal && is.reveal ? is.reveal : is.hint; }).filter(Boolean);
          if (items.length) h += '<ul>' + items.map(function (t) { return '<li>' + U.esc(t) + '</li>'; }).join('') + '</ul>';
          if (p.type === 'text' && r.found && r.found.length && !reveal) h += '<div class="small muted">Schon drin: ' + U.esc(r.found.join(', ')) + '</div>';
        }
        if (reveal) {
          h += '<div style="margin-top:8px"><b>Lösung:</b> ';
          if (p.type === 'booking') {
            h += D.bookingTable(p.sol[0]);
            if (p.sol[0].length) h += '<details class="why"><summary>Warum steht welches Konto auf welcher Seite?</summary><ul>' + p.sol[0].map(function (l) { return '<li>' + U.esc(A.sideReason(l[1], l[0])) + '</li>'; }).join('') + '</ul></details>';
            if (p.net) h += '<div class="small muted">Gleichwertig ist auch: Rückbuchung (Storno) + Neubuchung.</div>';
          } else if (p.type === 'grid') {
            h += '<div class="small">' + p.rows.map(function (row) { return U.esc(row.label) + ': ' + row.cells.filter(function (c) { return c.answer !== undefined; }).map(function (c) { return U.num(c.answer, c.dec === undefined ? 2 : c.dec); }).join(' / '); }).join(' · ') + '</div>';
          } else h += U.esc(C.solutionText(p));
          h += '</div>';
        }
        fb.innerHTML = h;
      });
    }
    function finish(results) {
      st.done = true;
      task.parts.forEach(function (_, i) { lock(i); });
      const ex = D.$('.explain', root);
      if (task.explain) { ex.innerHTML = '<b>' + (st.revealed ? 'So geht’s' : 'Erklärung') + ':</b> ' + task.explain; ex.hidden = false; }
      D.$('[data-act=check]', root).hidden = true; D.$('[data-act=reveal]', root).hidden = true; const hb = D.$('[data-act=hint]', root); if (hb) hb.hidden = true;
      const nx = D.$('[data-act=next]', root); nx.hidden = false; nx.focus();
      if (opt.onDone) opt.onDone({ score: st.first.score, hints: st.hints, revealed: st.revealed, attempts: st.attempts, results: st.first.results });
    }
    function snapshot(results) {
      return { score: weighted(results), results: results.map(function (r, i) { const p = task.parts[i]; const inp = answer(i); return { part: p, res: r, given: givenText(i, inp), expected: C.solutionText(p) }; }) };
    }
    function check() {
      if (st.done) return;
      const results = task.parts.map(function (p, i) { return st.ok[i] ? { correct: true, score: 1, types: [], issues: [] } : C.check(p, answer(i)); });
      const allEmpty = results.every(function (r, i) { return !st.ok[i] && r.types[0] === 'leer'; });
      if (allEmpty) { D.toast('Trag zuerst eine Antwort ein.'); return; }
      st.attempts++;
      if (!st.first) st.first = snapshot(results);
      results.forEach(function (r, i) { if (r.correct && !st.ok[i]) { st.ok[i] = true; lock(i); } });
      const allOk = results.every(function (r) { return r.correct; });
      if (opt.oneShot && !allOk) { showFeedback(results, true); finish(results); if (opt.onCheck) opt.onCheck(results, false, st); return; }
      showFeedback(results, false);
      if (opt.onCheck) opt.onCheck(results, allOk, st);
      if (allOk) { finish(results); return; }
      if (!opt.oneShot) D.$('[data-act=reveal]', root).hidden = false;
      if (st.attempts >= 2 && !opt.hideHelp) D.toast('Tipp: Hol dir einen Hinweis oder frag den Tutor, warum.');
    }
    function reveal() {
      if (st.done) return;
      st.revealed = true;
      const results = task.parts.map(function (p, i) { return st.ok[i] ? { correct: true, score: 1, types: [], issues: [] } : C.check(p, answer(i)); });
      if (!st.first) { st.first = snapshot(results); st.first.score = 0; }
      showFeedback(results, true);
      finish(results);
    }
    function hint() {
      const hs = task.hints || [];
      const box = D.$('.hintbox', root);
      if (st.hints >= hs.length) { D.$('[data-act=reveal]', root).hidden = false; D.toast('Keine weiteren Hinweise – du kannst dir jetzt die Lösung ansehen.'); return; }
      st.hints++;
      box.innerHTML = '<b>Hinweis ' + st.hints + ' von ' + hs.length + '</b><ol>' + hs.slice(0, st.hints).map(function (h) { return '<li>' + U.esc(h) + '</li>'; }).join('') + '</ol>';
      box.hidden = false;
      D.$('[data-act=hint]', root).textContent = st.hints < hs.length ? 'Nächster Hinweis' : 'Hinweise';
      if (st.hints >= hs.length) D.$('[data-act=reveal]', root).hidden = false;
    }
    root.addEventListener('click', function (e) {
      const b = e.target.closest('[data-act]'); if (!b || !root.contains(b)) return;
      const act = b.getAttribute('data-act');
      if (act === 'addrow') { b.closest('.bk').querySelector('.bk-rows').insertAdjacentHTML('beforeend', rowHTML()); }
      else if (act === 'check') check();
      else if (act === 'reveal') reveal();
      else if (act === 'hint') hint();
      else if (act === 'kr') D.kontenrahmen();
      else if (act === 'next') { if (opt.onNext) opt.onNext(); }
      else if (act === 'tutor') {
        const i = st.ok.indexOf(false) >= 0 ? st.ok.indexOf(false) : 0;
        const r = C.check(task.parts[i], answer(i));
        RW.App.openTutor({ task: task, part: task.parts[i], given: givenText(i, answer(i)), issues: r.issues, revealed: st.revealed || st.done, allowExplain: st.revealed || st.done });
      }
    });
    root.addEventListener('input', function (e) {
      if (e.target.classList.contains('k')) {
        const nr = A.parseNr(e.target.value); const a = nr ? A.get(nr) : null;
        e.target.parentNode.querySelector('.accname').textContent = a ? a.name : (nr.length >= 4 ? 'unbekannte Nummer' : '');
      }
    });
    root.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !exam && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'radio') { e.preventDefault(); if (st.done) { if (opt.onNext) opt.onNext(); } else check(); }
    });
    return { el: root, answers: function () { return task.parts.map(function (_, i) { return answer(i); }); }, check: check, reveal: reveal, state: st };
  }

  RW.TaskView = { mount: mount };
})(typeof window !== 'undefined' ? (window.RW = window.RW || {}) : (globalThis.RW = globalThis.RW || {}));
