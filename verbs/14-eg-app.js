(function () {
  var D = window.EGDATA;
  var TENSES = [
    { k: 'past', l: 'الماضي' },
    { k: 'presentBase', l: 'المضارع من غير بـ' },
    { k: 'presentB', l: 'المضارع بـ' },
    { k: 'future', l: 'المستقبل هـ' },
    { k: 'imperative', l: 'الأمر' }
  ];
  var firstDaily = D.verbs.filter(function (v) { return v.klass === 'يومي'; })[0] || D.verbs[0];
  var state = { n: firstDaily.n, tense: 'past', person: D.persons[0] };

  (function readParams() {
    try {
      var q = new URLSearchParams(window.location.search);
      var vn = parseInt(q.get('verb'), 10);
      if (vn && verb(vn)) state.n = vn;
      var t = q.get('tense');
      if (t && TENSES.filter(function (x) { return x.k === t; }).length) state.tense = t;
      var p = q.get('person');
      if (p && D.persons.indexOf(p) !== -1) state.person = p;
      if (state.tense === 'imperative' && !hasImp(state.person)) state.person = D.impPersons[0];
    } catch (e) {}
  })();

  function verb(n) {
    for (var i = 0; i < D.verbs.length; i++) if (D.verbs[i].n === n) return D.verbs[i];
    return null;
  }
  function hasImp(person) { return D.impPersons.indexOf(person) !== -1; }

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

  D.verbs.forEach(function (v) {
    var o = document.createElement('option');
    o.value = v.n;
    o.textContent = v.n + ' · ' + v.past + ' — ' + v.english;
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
      if (t.k === 'imperative' && !hasImp(state.person)) state.person = D.impPersons[0];
      render();
    });
    tenseBox.appendChild(b);
  });

  function buildPersons() {
    personBox.innerHTML = '';
    D.persons.forEach(function (p) {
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
    var form = (v.forms[state.tense] || {})[state.person] || '';
    var tr = (v.tr[state.tense] || {})[state.person] || '';
    elLabel.textContent = t.l + ' — ' + state.person;
    elOut.textContent = form || '—';
    elLat.textContent = tr;
    elMeta.innerHTML = '<div>' + v.past + ' · ' + v.presentB + '</div><div>' + v.english + '</div>';
    elBadge.textContent = v.klass;
    elBadge.className = 'badge' + (v.klass === 'نادر' ? ' rare' : '');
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
    var text = elOut.textContent;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
    }
    elCopy.textContent = 'اتنسخت';
    setTimeout(function () { elCopy.textContent = 'انسخ'; }, 1200);
  });

  render();
})();
