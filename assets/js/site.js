(function () {
  'use strict';

  // Hidden phrases in posts: reveal on click, Enter or Space.
  document.querySelectorAll('.spoiler').forEach(function (el) {
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', 'Reveal hidden text');
    function reveal() {
      el.classList.remove('spoiler');
      ['role', 'tabindex', 'aria-label'].forEach(function (a) { el.removeAttribute(a); });
    }
    el.addEventListener('click', reveal);
    el.addEventListener('keydown', function (e) {
      if (el.classList.contains('spoiler') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); reveal(); }
    });
  });

  var dialog = document.getElementById('search');
  var opener = document.querySelector('[data-search-open]');
  if (!dialog || !opener || !dialog.showModal) return;

  var input = dialog.querySelector('input');
  var status = dialog.querySelector('.search-status');
  var list = dialog.querySelector('.search-results');
  var ready = null;
  var index = null;

  function script(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src; s.onload = resolve; s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function load() {
    if (!ready) {
      ready = Promise.all([script(dialog.dataset.lunr), script(dialog.dataset.index)]).then(function () {
        index = window.lunr(function () {
          this.ref('id');
          this.field('title', { boost: 10 });
          this.field('body');
          window.searchDocuments.forEach(function (d, i) { this.add({ id: i, title: d.title, body: d.body }); }, this);
        });
      }).catch(function (err) { ready = null; throw err; });
    }
    return ready;
  }

  function find(text) {
    var words = window.lunr.tokenizer(text).map(String).map(function (t) { return t.replace(/^\W+|\W+$/g, ''); }).filter(Boolean);
    if (!words.length) return [];
    return index.query(function (q) {
      words.forEach(function (w) {
        q.term(window.lunr.stemmer(new window.lunr.Token(w)).toString(), { boost: 10 });
        q.term(w, { wildcard: window.lunr.Query.wildcard.TRAILING });
      });
    });
  }

  function render() {
    var text = input.value.trim();
    list.textContent = '';
    status.textContent = '';
    if (!text) return;
    load().then(function () {
      if (input.value.trim() !== text) return;
      var results = find(text);
      list.textContent = '';
      status.textContent = results.length ? results.length + (results.length === 1 ? ' post' : ' posts') : 'No posts match. Try a different word.';
      results.forEach(function (r) {
        var d = window.searchDocuments[r.ref];
        var li = document.createElement('li');
        var a = document.createElement('a');
        var time = document.createElement('span');
        a.href = d.url; a.textContent = d.title; time.textContent = d.date;
        li.append(a, time);
        list.appendChild(li);
      });
    }).catch(function () { status.textContent = 'Search did not load. Check your connection and type again.'; });
  }

  opener.hidden = false;
  opener.addEventListener('click', function () { dialog.showModal(); input.focus(); load().catch(function () {}); });
  dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
  input.addEventListener('input', render);
})();
