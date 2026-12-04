// Color palette picker. Loaded before the CSS so the stored palette applies before the page paints.
// The choice is kept in this browser only (localStorage key "palette"). Nothing is sent anywhere.
(function () {
  var IDS = ["gunmetal","space-marines","necrons","orks","adeptus-mechanicus"], KEY = 'palette', root = document.documentElement;
  var get = function () { try { var v = localStorage.getItem(KEY); return IDS.indexOf(v) > -1 ? v : IDS[0]; } catch (e) { return IDS[0]; } };
  root.setAttribute('data-palette', get());
  document.addEventListener('DOMContentLoaded', function () {
    var box = document.querySelector('[data-pal]');
    if (!box) return;
    var btn = box.querySelector('.pal-btn'), menu = box.querySelector('.pal-menu');
    var items = Array.prototype.slice.call(menu.querySelectorAll('[data-palette-set]'));
    var mark = function (v) { items.forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-palette-set') === v)); }); };
    var open = function (on) {
      menu.hidden = !on; btn.setAttribute('aria-expanded', String(on));
      if (on) (menu.querySelector('[aria-checked="true"]') || items[0]).focus();
    };
    mark(get());
    btn.addEventListener('click', function () { open(menu.hidden); });
    items.forEach(function (b, i) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-palette-set');
        root.setAttribute('data-palette', v);
        try { if (v === IDS[0]) localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (e) {}
        mark(v); open(false); btn.focus();
      });
      b.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (n) { e.preventDefault(); items[(i + n + items.length) % items.length].focus(); }
      });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { open(false); btn.focus(); } });
    document.addEventListener('click', function (e) { if (!menu.hidden && !box.contains(e.target)) open(false); });
  });
})();
