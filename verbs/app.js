(function () {
  var D = window.DATA;
  var state = { n: D.verbs[0].n, tense: 'past', person: D.persons[0] };

  function verb(n) {
    for (var i = 0; i < D.verbs.length; i++) if (D.verbs[i].n === n) return D.verbs[i];
    return null;
  }
  function formOf(n, tense, person) {
    var v = verb(n);
    if (!v) return null;
    var t = v.forms[tense];
    if (!t) return null;
    return t[person] || null;
  }
  function hasImperative(person) { return D.impPersons.indexOf(person) !== -1; }

  window.formOf = formOf;
  window.hasImperative = hasImperative;
  window.verb = verb;

  if (typeof document === 'undefined') return;

  var selVerb = document.getElementById('verb');
  var elOut = document.getElementById('out');
  var elMeta = document.getElementById('meta');
  var elNote = document.getElementById('note');
  var elCopy = document.getElementById('copy');
  var elLabel = document.getElementById('label');
  var TEN = { past: 'الماضي', present: 'المضارع', imperative: 'الأمر' };
  var personBox = document.getElementById('persons');
  var tenseBox = document.getElementById('tenses');

  D.verbs.forEach(function (v) {
    var o = document.createElement('option');
    o.value = v.n;
    o.textContent = v.n + ' · ' + v.past + ' — ' + v.english;
    selVerb.appendChild(o);
  });

  D.persons.forEach(function (p) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pill'; b.dataset.person = p; b.textContent = p;
    personBox.appendChild(b);
  });

  function paint() {
    Array.prototype.forEach.call(personBox.children, function (b) {
      b.classList.toggle('on', b.dataset.person === state.person);
      b.classList.toggle('off', state.tense === 'imperative' && !hasImperative(b.dataset.person));
    });
    Array.prototype.forEach.call(tenseBox.children, function (b) {
      b.classList.toggle('on', b.dataset.tense === state.tense);
    });
    var v = verb(state.n);
    var f = formOf(state.n, state.tense, state.person);
    elLabel.textContent = TEN[state.tense] + ' — ' + state.person;
    if (f) {
      elOut.textContent = f;
      elNote.textContent = '';
      elCopy.disabled = false;
    } else {
      elOut.textContent = '—';
      elNote.textContent = 'الأمر لا يكون إلا للمخاطب: أنتَ، أنتِ، أنتما، أنتم، أنتنّ.';
      elCopy.disabled = true;
    }
    elMeta.textContent = '';
    [['الجذر', v.past.replace(/[\u064e\u064f\u0650\u0651\u0652\u064b\u064c\u064d\u0670]/g, '')],
     ['المضارع', v.present], ['الأمر', v.imp || '—'], ['النوع', v.klass]].forEach(function (row) {
      var d = document.createElement('div');
      d.textContent = row[0] + ': ' + row[1];
      elMeta.appendChild(d);
    });
  }

  selVerb.addEventListener('change', function () { state.n = parseInt(selVerb.value, 10); paint(); });
  personBox.addEventListener('click', function (e) {
    var b = e.target.closest('.pill'); if (!b) return;
    state.person = b.dataset.person; paint();
  });
  tenseBox.addEventListener('click', function (e) {
    var b = e.target.closest('.pill'); if (!b) return;
    state.tense = b.dataset.tense; paint();
  });
  elCopy.addEventListener('click', function () {
    var t = elOut.textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(t);
    elCopy.textContent = 'نُسخت';
    setTimeout(function () { elCopy.textContent = 'انسخ'; }, 1200);
  });

  paint();
})();
