// Small enhancements only: the site works without this file.
(function () {
  // Tell the stylesheet how tall the band and header are, so the home hero fits one screen exactly.
  var bar = document.querySelector('.bar'), notice = document.querySelector('.notice'), root = document.documentElement;
  function measure() {
    if (bar) root.style.setProperty('--bar-h', bar.offsetHeight + 'px');
    root.style.setProperty('--notice-h', (notice ? notice.offsetHeight : 0) + 'px');
  }
  measure();
  window.addEventListener('resize', measure);

  var menu = document.querySelector('.menu'), dd = document.querySelector('.dd');
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (menu && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    if (dd && dd.contains(document.activeElement)) { dd.classList.add('shut'); dd.querySelector('a').focus(); }
  });
  if (dd) dd.addEventListener('mouseleave', function () { dd.classList.remove('shut'); });
  if (dd) dd.addEventListener('focusout', function (e) { if (!dd.contains(e.relatedTarget)) dd.classList.remove('shut'); });
  document.addEventListener('click', function (e) {
    if (menu && menu.open && !menu.contains(e.target)) menu.open = false;
  });
})();
