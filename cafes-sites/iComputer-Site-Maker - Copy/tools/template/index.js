(function () {
  'use strict';

  var input = document.getElementById('searchInput');
  var filters = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('.card'));
  var countEl = document.getElementById('resultCount');
  var emptyEl = document.getElementById('emptyState');
  var currentFilter = 'all';

  function normalize(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  function apply() {
    var query = normalize(input ? input.value : '').trim();
    var shown = 0;

    cards.forEach(function (card) {
      var haystack = normalize(card.getAttribute('data-name') + ' ' + card.getAttribute('data-address'));
      var matchesQuery = !query || haystack.indexOf(query) !== -1;
      var matchesFilter = currentFilter === 'all' || card.getAttribute('data-cat') === currentFilter;
      var visible = matchesQuery && matchesFilter;
      card.style.display = visible ? '' : 'none';
      if (visible) shown += 1;
    });

    if (countEl) countEl.textContent = String(shown);
    if (emptyEl) emptyEl.classList.toggle('show', shown === 0);
  }

  if (input) input.addEventListener('input', apply);

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentFilter = btn.getAttribute('data-filter');
      filters.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      apply();
    });
  });

  apply();
})();
