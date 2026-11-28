/* Runs in <head> so the saved theme is applied before the page is drawn. */
(function () {
  var root = document.documentElement, saved = null;
  try { saved = localStorage.getItem('dominion-theme'); } catch (e) { }
  root.setAttribute('data-theme', saved && /^[a-z]+$/.test(saved) ? saved : 'dark');
  root.classList.add('js');
})();
