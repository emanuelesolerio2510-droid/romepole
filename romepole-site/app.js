(() => {
  'use strict';
  const PHONE = '393519601891';
  const DAYS = ['Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato', 'Domenica'];
  const TYPES = { all: 'Tutti i corsi', intro: 'Intro', pole: 'Level 1–3', flow: 'Exotic / Flow', aerea: 'Aeree', flex: 'Flexy / Pilates' };

  // Planning sede San Paolo: per aggiornare gli orari modificare solo queste righe.
  // [giorno 1-7, inizio, fine, corso, tipologia]
  const PLAN = `
1|14.00|15.30|Aerial Hoop|aerea
1|16.00|17.30|Pole Level 1|pole
1|17.30|19.00|Pole Level 1/2 & 2|pole
1|19.00|20.30|Pole Level 3|pole
1|20.30|22.00|Intro to Pole|intro
2|09.30|10.30|Pilates|flex
2|11.30|13.00|Pole Level 1|pole
2|13.00|14.30|Intro to Pole|intro
2|14.30|16.00|Pole Level 1/2|pole
2|16.00|17.30|Pole Flow Choreography|flow
2|17.30|19.00|Flexibility|flex
2|19.00|20.30|Intro to Pole|intro
2|20.30|22.00|Pole Level 1 & 1/2|pole
3|10.30|12.00|Pole Level 1 & 1/2|pole
3|12.00|13.30|Pole Level 2|pole
3|13.30|15.00|Intro to Pole|intro
3|15.00|16.30|Aerial Hoop|aerea
3|17.30|19.00|Pole Level 1|pole
3|19.00|20.30|Pole Level 1/2|pole
3|20.30|22.00|Pole Level 2|pole
4|09.30|10.30|Pilates|flex
4|11.00|12.30|Pole Level 1|pole
4|12.30|14.00|Pole Level 1/2 & 2|pole
4|14.00|15.30|Flying Pole|aerea
4|16.00|17.30|Exotic Pole Choreography|flow
4|17.30|19.00|Intro to Pole|intro
4|19.00|20.30|Pole Level 1/2|pole
4|20.30|22.00|Pole Level 1|pole
5|11.00|12.30|Intro to Pole|intro
5|12.30|14.00|Pole Level 1|pole
5|14.30|16.00|Pole Flow Choreography|flow
5|16.00|17.30|Pole Level 1/2|pole
5|17.30|19.00|Pole Level 1|pole
5|19.00|20.30|Intro to Pole|intro
5|20.30|22.00|Pole Level 1/2|pole
6|10.30|12.00|Flexibility|flex
6|12.00|13.30|Pole Level 1|pole
6|13.30|15.00|Pole Level 1/2|pole
6|15.00|16.30|Intro to Pole|intro
6|16.30|18.00|Pole Level 2 & 3|pole
6|18.30|20.00|Aerial Chains|aerea
7|14.30|16.00|Pole Level 1|pole
7|16.00|17.30|Pole Level 1/2|pole
7|17.30|19.00|Intro to Pole|intro`.trim().split('\n').map(r => {
    const [d, start, end, name, type] = r.split('|');
    return { day: +d, start, end, name, type };
  });

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
  const external = a => { a.target = '_blank'; a.rel = 'noopener'; };

  /* ---------- date, sempre sul fuso di Roma ---------- */
  function romeNow() {
    const p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(x => (p[x.type] = x.value));
    const date = new Date(Date.UTC(+p.year, p.month - 1, +p.day));
    return { date, time: `${p.hour}.${p.minute}`, day: date.getUTCDay() || 7 };
  }
  const HOLIDAYS = ['01-01', '01-06', '04-25', '05-01', '06-02', '06-29', '08-15', '11-01', '12-08', '12-25', '12-26'];
  function nextDate(slot) {
    const now = romeNow();
    for (let i = 0; i < 40; i++) {
      const d = new Date(now.date.getTime() + i * 864e5);
      if ((d.getUTCDay() || 7) !== slot.day) continue;
      if (i === 0 && slot.start <= now.time) continue;
      if (slot.name === 'Aerial Chains' && ![2, 4].includes(Math.ceil(d.getUTCDate() / 7))) continue;
      return { d, offset: i, holiday: HOLIDAYS.includes(d.toISOString().slice(5, 10)) };
    }
  }
  const fmt = d => new Intl.DateTimeFormat('it-IT', { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(d);
  function bookingText(s) {
    const n = nextDate(s);
    return `Ciao! Vorrei prenotare la lezione di ${s.name} di ${DAYS[s.day - 1]} ${fmt(n.d)} alle ${s.start} presso la sede San Paolo.`;
  }

  /* ---------- link WhatsApp generici ---------- */
  const MESSAGES = {
    info: 'Ciao! Vorrei prenotare una lezione presso la sede San Paolo.',
    prova: 'Ciao! Vorrei prenotare la mia lezione di prova presso la sede San Paolo.',
    sede: 'Ciao! Vorrei qualche informazione sui corsi della sede San Paolo.',
    soon: 'Ciao! Vorrei essere avvisata/o quando apre la seconda sede.'
  };
  $$('[data-wa]').forEach(a => { a.href = wa(MESSAGES[a.dataset.wa]); external(a); });

  /* ---------- calendario ---------- */
  const today = romeNow().day;
  const state = { day: today, type: 'all' };

  function chips(box, entries, key) {
    box.innerHTML = entries.map(([v, l]) => `<button class="chip" data-v="${v}">${l}</button>`).join('');
    box.addEventListener('click', e => {
      const b = e.target.closest('.chip');
      if (!b) return;
      state[key] = key === 'day' ? +b.dataset.v : b.dataset.v;
      render();
    });
  }
  chips($('#days'), [[0, 'Tutta la settimana'], ...DAYS.map((d, i) => [i + 1, i + 1 === today ? `Oggi · ${d.slice(0, 3)}` : d])], 'day');
  chips($('#types'), Object.entries(TYPES), 'type');

  function slotHTML(s) {
    const n = nextDate(s);
    const info = [];
    if (s.type === 'flow') info.push('max 10 posti');
    if (s.name === 'Aerial Hoop' || s.name === 'Flying Pole') info.push('open level');
    if (s.name === 'Aerial Chains') info.push('2° e 4° sabato del mese');
    if (s.name === 'Pilates') info.push('60 minuti');
    info.push(`prossima: ${fmt(n.d)}${n.holiday ? ' (festivo, chiedi conferma)' : ''}`);
    return `<li class="slot t-${s.type}">
      <div class="time">${s.start}<span>${s.end}</span></div>
      <div class="name">${s.name}<small>${info.join(' · ')}</small></div>
      <a class="book" target="_blank" rel="noopener" href="${wa(bookingText(s))}" aria-label="Prenota ${s.name}, ${DAYS[s.day - 1]} alle ${s.start}">Prenota</a>
    </li>`;
  }

  function render() {
    $$('#days .chip').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === state.day));
    $$('#types .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === state.type));
    // sul telefono il giorno selezionato deve restare visibile nella riga che scorre
    const strip = $('#days'), active = $('[aria-pressed="true"]', strip);
    strip.scrollLeft += active.getBoundingClientRect().left - strip.getBoundingClientRect().left - (strip.clientWidth - active.offsetWidth) / 2;
    const list = PLAN.filter(s => (!state.day || s.day === state.day) && (state.type === 'all' || s.type === state.type));
    const box = $('#schedule');
    box.classList.toggle('week', !state.day);
    $('#count').textContent = `${list.length} ${list.length === 1 ? 'lezione' : 'lezioni'}`;
    if (!list.length) {
      box.innerHTML = `<div class="card empty"><p>Nessuna lezione di questo tipo ${DAYS[state.day - 1].toLowerCase()}.</p><button class="btn btn-ghost" id="all-week">Mostra tutta la settimana</button></div>`;
      $('#all-week').onclick = () => { state.day = 0; render(); };
      return;
    }
    box.innerHTML = DAYS.map((name, i) => {
      if (state.day && state.day !== i + 1) return '';
      const rows = list.filter(s => s.day === i + 1);
      return `<div class="day"><h3>${name}${i + 1 === today ? '<small>oggi</small>' : ''}</h3><ul class="slots">${rows.map(slotHTML).join('')}</ul></div>`;
    }).join('');
  }
  render();

  $$('[data-filter]').forEach(b => b.addEventListener('click', () => {
    state.type = b.dataset.filter; state.day = 0;
    selectTab('sp'); render();
    $('#orari').scrollIntoView();
  }));

  function selectTab(id) {
    ['sp', 'new'].forEach(k => {
      $(`#tab-${k}`).setAttribute('aria-selected', k === id);
      $(`#panel-${k}`).hidden = k !== id;
    });
  }
  ['sp', 'new'].forEach(k => $(`#tab-${k}`).addEventListener('click', () => selectTab(k)));

  /* ---------- prossima lezione ---------- */
  const upcoming = PLAN.map(s => ({ s, n: nextDate(s) })).sort((a, b) => a.n.offset - b.n.offset || a.s.start.localeCompare(b.s.start));
  const first = upcoming.find(x => !x.n.holiday);
  if (first) {
    const when = first.n.offset === 0 ? 'Oggi' : first.n.offset === 1 ? 'Domani' : DAYS[first.s.day - 1];
    $('#next-title').textContent = first.s.name;
    $('#next-when').textContent = `${when} ${fmt(first.n.d)}, ${first.s.start}–${first.s.end}`;
    $('#next-cta').href = wa(bookingText(first.s));
    $('#next').hidden = false;
  }

  /* ---------- quiz ---------- */
  const QUESTIONS = [
    { q: 'Hai già esperienza?', o: [['zero', 'Parto da zero', 'Mai toccato un palo'], ['base', 'Qualche base', 'Ho già fatto Intro o Level 1'], ['avanzata', 'Mi alleno da un po’', 'Level 2 o superiore']] },
    { q: 'Che energia cerchi oggi?', o: [['forza', 'Forza e tecnica', 'Figure, giri, inversioni'], ['flow', 'Espressione e musica', 'Coreografia e floorwork'], ['volo', 'Voglia di volare', 'Cerchio, flying, catene'], ['relax', 'Allungare e sciogliere', 'Flessibilità e controllo']] },
    // Con una sola sede aperta, la terza domanda riguarda il momento preferito.
    { q: 'Quando preferisci allenarti?', o: [['mattina', 'Mattina', 'Inizio prima delle 12'], ['pomeriggio', 'Pomeriggio', 'Tra le 12 e le 17'], ['sera', 'Sera', 'Dalle 17 in poi'], ['weekend', 'Nel weekend', 'Sabato e domenica']] }
  ];
  const WHEN = {
    mattina: s => s.day < 6 && s.start < '12.00',
    pomeriggio: s => s.day < 6 && s.start >= '12.00' && s.start < '17.00',
    sera: s => s.day < 6 && s.start >= '17.00',
    weekend: s => s.day >= 6
  };
  function suggest([level, mood]) {
    const by = (...names) => s => names.includes(s.name);
    if (mood === 'relax') return { title: 'Flexibility & Pilates', text: 'Per sciogliere le tensioni e guadagnare mobilità, con calma e costanza.', match: s => s.type === 'flex' };
    if (mood === 'volo') {
      if (level === 'avanzata') return { title: 'Discipline Aeree', text: 'Cerchio, flying pole e catene: scegli la tua sospensione.', match: s => s.type === 'aerea' };
      return { title: 'Aerial Hoop', text: 'Il cerchio aereo è open level: un bel modo per iniziare a volare.', match: by('Aerial Hoop') };
    }
    if (level === 'zero') return { title: 'Intro to Pole', text: mood === 'flow' ? 'Prima le basi: da lì la strada verso Flow ed Exotic si apre con naturalezza.' : 'Si parte da presa, primi giri e condizionamento. Nessun prerequisito.', match: s => s.type === 'intro' };
    if (mood === 'flow') return { title: 'Pole Flow & Exotic', text: 'Musicalità, floorwork ed espressività, in classi da massimo 10 posti. La segreteria ti conferma se il livello è adatto a te.', match: s => s.type === 'flow' };
    if (level === 'base') return { title: 'Pole Level 1', text: 'Il passo giusto per consolidare giri e prime figure.', match: s => s.name.startsWith('Pole Level 1') };
    return { title: 'Pole Level 2 & 3', text: 'Inversioni e combo dinamiche. La segreteria ti aiuta a scegliere il livello preciso.', match: by('Pole Level 2', 'Pole Level 3', 'Pole Level 2 & 3', 'Pole Level 1/2 & 2') };
  }

  const answers = [];
  const quiz = $('#quiz-body');
  function step(focus) {
    $('#bar').style.width = `${(answers.length / QUESTIONS.length) * 100}%`;
    if (answers.length < QUESTIONS.length) {
      const { q, o } = QUESTIONS[answers.length];
      quiz.innerHTML = `<div class="fade"><p class="eyebrow">Domanda ${answers.length + 1} di ${QUESTIONS.length}</p><p class="q" tabindex="-1">${q}</p>
        <div class="options">${o.map(([v, l, h]) => `<button class="option" data-v="${v}">${l}<small>${h}</small></button>`).join('')}</div>
        ${answers.length ? '<button class="back">← Indietro</button>' : ''}</div>`;
    } else {
      const r = suggest(answers);
      const all = PLAN.filter(r.match);
      let picks = all.filter(WHEN[answers[2]]);
      const exact = picks.length > 0;
      if (!exact) picks = all;
      picks = picks.map(s => ({ s, n: nextDate(s) })).sort((a, b) => a.n.offset - b.n.offset || a.s.start.localeCompare(b.s.start)).slice(0, 3).map(x => x.s);
      quiz.innerHTML = `<div class="fade result"><p class="eyebrow">Il corso per te</p><h3 class="q" tabindex="-1">${r.title}</h3><p>${r.text}</p>
        ${exact ? '' : '<p class="muted">Nella fascia scelta non ci sono lezioni: ecco le prossime alternative.</p>'}
        <ul class="picks slots">${picks.map(slotHTML).join('')}</ul>
        <div class="actions"><a class="btn btn-primary" target="_blank" rel="noopener" href="${wa(bookingText(picks[0]))}">Prenota ${picks[0].name}</a><button class="btn btn-ghost restart">Rifai il quiz</button></div></div>`;
    }
    if (focus) $('.q', quiz).focus({ preventScroll: true });
  }
  quiz.addEventListener('click', e => {
    const o = e.target.closest('.option');
    if (o) answers.push(o.dataset.v);
    else if (e.target.closest('.back')) answers.pop();
    else if (e.target.closest('.restart')) answers.length = 0;
    else return;
    step(true);
  });
  step(false);

  /* ---------- tour della sala: il video si scarica solo al tocco ---------- */
  const video = $('#tour-video'), play = $('#tour-play');
  video.controls = false;
  play.hidden = false;
  play.addEventListener('click', () => {
    play.hidden = true;
    video.controls = true;
    video.play().catch(() => { /* restano i comandi del player */ });
  });
  video.addEventListener('play', () => { play.hidden = true; video.controls = true; });

  /* ---------- invita un'amica ---------- */
  $('#share').addEventListener('click', async () => {
    const text = 'Proviamo insieme una lezione al Rome Pole Dance Studio?';
    const url = location.protocol.startsWith('http') ? location.href.split('#')[0] : 'https://www.instagram.com/romepoledancestudio/';
    if (navigator.share) { try { await navigator.share({ text, url }); } catch { /* condivisione annullata */ } }
    else window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener');
  });

  /* ---------- navbar, menu, palo, comparsa ---------- */
  const nav = $('#nav'), burger = $('#burger');
  const menu = open => { nav.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu'); };
  burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && menu(false));

  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
    nav.classList.toggle('solid', scrollY > 30);
    let current = '';
    $$('main section[id]').forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) current = s.id; });
    $$('#menu a').forEach(a => a.classList.toggle('active', a.hash === `#${current}`));
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(el => io.observe(el));
  }
  $('#year').textContent = romeNow().date.getUTCFullYear();
})();
