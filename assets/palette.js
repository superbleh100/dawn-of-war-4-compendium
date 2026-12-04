// Color palette picker. Loaded before the CSS so the stored palette applies before the page paints.
// The choice is kept in this browser only (localStorage key "palette"). Nothing is sent anywhere.
(function () {
  var IDS = ["soot","codex","gunmetal","field","wiki"], KEY = 'palette', root = document.documentElement;
  var get = function () { try { var v = localStorage.getItem(KEY); return IDS.indexOf(v) > -1 ? v : IDS[0]; } catch (e) { return IDS[0]; } };
  var set = function (v) {
    if (IDS.indexOf(v) < 0) return;
    root.setAttribute('data-palette', v);
    try { if (v === IDS[0]) localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch (e) {}
  };
  root.setAttribute('data-palette', get());
  document.addEventListener('DOMContentLoaded', function () {
    var picks = document.querySelectorAll('[data-palette-pick]');
    for (var i = 0; i < picks.length; i++) {
      picks[i].value = get();
      picks[i].addEventListener('change', function (e) { set(e.target.value); for (var j = 0; j < picks.length; j++) picks[j].value = e.target.value; });
    }
  });
})();
