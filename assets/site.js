// Shared behaviour: mobile menu, dropdown dismissal, footer year.
(function () {
  var btn = document.querySelector('.hamburger');
  var nav = document.getElementById('site-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Close' : 'Menu';
    });
  }
  // Close the Learn dropdown on Escape or when focus/click leaves it.
  var drop = document.querySelector('.nav-drop');
  if (drop) {
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drop.open) { drop.open = false; drop.querySelector('summary').focus(); }
    });
    document.addEventListener('click', function (e) { if (!drop.contains(e.target)) drop.open = false; });
  }
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
