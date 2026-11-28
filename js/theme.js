/* Runs in <head> so the saved theme is applied before the page is drawn. */
(function () {
  var root = document.documentElement, saved = null;
  try { saved = localStorage.getItem('dominion-theme'); } catch (e) { }
  root.setAttribute('data-theme', saved && /^[a-z]+$/.test(saved) ? saved : 'dark');
  root.classList.add('js');
  /* old links like rankings.html or index.html: show the clean address instead (no reload) */
  var path = location.pathname;
  if (/\.html$/i.test(path) && window.history && history.replaceState) {
    try { history.replaceState(null, '', path.replace(/index\.html$/i, '').replace(/\.html$/i, '') + location.search + location.hash); } catch (e) { }
  }
})();
