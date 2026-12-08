(function () {
  var D = window.EGDATA || { p: [], i: [], v: [] };
  var TENSES = [
    { k: 'past', l: 'الماضي', off: 0 },
    { k: 'presentBase', l: 'المضارع من غير بـ', off: 8 },
    { k: 'presentB', l: 'المضارع بـ', off: 16 },
    { k: 'future', l: 'المستقبل هـ', off: 24 },
    { k: 'imperative', l: 'الأمر', off: 32 }
  ];
  var P = D.p || [], IMP = D.i || [], V = D.v || [];
  var firstDaily = null;
  for (var q = 0; q < V.length; q++) { if (V[q][4] === 'يومي') { firstDaily = V[q]; break; } }
  var state = { n: (firstDaily || V[0] || [1])[0], tense: 'past', person: P[0] };

  function verb(n) {
    for (var i = 0; i < V.length; i++) if (V[i][0] === n) return V[i];
    return null;
  }
  function hasImp(person) { return IMP.indexOf(person) !== -1; }
  function cell(v, tenseKey, person) {
    var t = TENSES.filter(function (x) { return x.k === tenseKey; })[0];
    if (!t || !v) return '';
    var pi = (tenseKey === 'imperative') ? IMP.indexOf(person) : P.indexOf(person);
    if (pi < 0) return '';
    return (v[5].split(','))[t.off + pi] || '';
  }
  function trCell(v, tenseKey, person) {
    var t = TENSES.filter(function (x) { return x.k === tenseKey; })[0];
    if (!t || !v) return '';
    var pi = (tenseKey === 'imperative') ? IMP.indexOf(person) : P.indexOf(person);
    if (pi < 0) return '';
    return (v[6].split(','))[t.off + pi] || '';
  }

  (function readParams() {
    try {
      var qs = new URLSearchParams(window.location.search);
      var vn = parseInt(qs.get('verb'), 10);
      if (vn && verb(vn)) state.n = vn;
      var t = qs.get('tense');
      if (t && TENSES.filter(function (x) { return x.k === t; }).length) state.tense = t;
      var p = qs.get('person');
      if (p && P.indexOf(p) !== -1) state.person = p;
      if (state.tense === 'imperative' && !hasImp(state.person)) state.person = IMP[0];
    } catch (e) {}
  })();

  if (typeof document === 'undefined') return;
  var selVerb = document.getElementById('verb');
  var elOut = document.getElementById('out');
  var elLat = document.getElementById('lat');
  var elMeta = document.getElementById('meta');
  var elNote = document.getElementById('note');
  var elCopy = document.getElementById('copy');
  var elLabel = document.getElementById('label');
  var elBadge = document.getElementById('badge');
  var personBox = document.getElementById('persons');
  var tenseBox = document.getElementById('tenses');

  V.forEach(function (v) {
    var o = document.createElement('option');
    o.value = v[0];
    o.textContent = v[0] + ' · ' + v[1] + ' — ' + v[3];
    selVerb.appendChild(o);
  });

  TENSES.forEach(function (t) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pill' + (t.k === state.tense ? ' on' : '');
    b.setAttribute('data-tense', t.k);
    b.textContent = t.l;
    b.addEventListener('click', function () {
      state.tense = t.k;
      if (t.k === 'imperative' && !hasImp(state.person)) state.person = IMP[0];
      render();
    });
    tenseBox.appendChild(b);
  });

  function buildPersons() {
    personBox.innerHTML = '';
    P.forEach(function (p) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pill' + (p === state.person ? ' on' : '');
      b.textContent = p;
      var allowed = state.tense !== 'imperative' || hasImp(p);
      if (!allowed) b.disabled = true;
      b.addEventListener('click', function () {
        if (!allowed) return;
        state.person = p;
        render();
      });
      personBox.appendChild(b);
    });
  }

  function render() {
    var v = verb(state.n);
    var t = TENSES.filter(function (x) { return x.k === state.tense; })[0];
    elLabel.textContent = t.l + ' — ' + state.person;
    elOut.textContent = cell(v, state.tense, state.person) || '—';
    elLat.textContent = trCell(v, state.tense, state.person);
    elMeta.innerHTML = v ? '<div>' + v[1] + ' · ' + v[2] + '</div><div>' + v[3] + '</div>' : '';
    if (v) {
      elBadge.textContent = v[4];
      elBadge.className = 'badge' + (v[4] === 'نادر' ? ' rare' : '');
    }
    elNote.textContent = state.tense === 'imperative'
      ? 'الأمر للمخاطب بس: أنت، أنتِ، أنتم. مفيش أمر لغير المخاطب.'
      : '';
    buildPersons();
    [].forEach.call(tenseBox.children, function (b) {
      b.className = 'pill' + (b.getAttribute('data-tense') === state.tense ? ' on' : '');
    });
    selVerb.value = String(state.n);
  }

  selVerb.addEventListener('change', function () {
    state.n = parseInt(selVerb.value, 10);
    render();
  });

  elCopy.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(elOut.textContent);
    elCopy.textContent = 'اتنسخت';
    setTimeout(function () { elCopy.textContent = 'انسخ'; }, 1200);
  });

  render();
})();
