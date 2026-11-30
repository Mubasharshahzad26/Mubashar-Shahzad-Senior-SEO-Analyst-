(function () {
  // Lightbox
  var lb = document.getElementById('lb');
  if (lb) {
    var img = lb.querySelector('img'), cap = lb.querySelector('p');
    function close() { lb.classList.remove('open'); img.removeAttribute('src'); document.body.style.overflow = ''; }
    document.querySelectorAll('.proof button').forEach(function (b) {
      b.addEventListener('click', function () {
        img.src = b.getAttribute('data-full'); img.alt = b.querySelector('img').alt;
        cap.textContent = b.closest('figure').querySelector('figcaption').innerText.replace(/\s*\n\s*/g, ' · ');
        lb.classList.add('open'); document.body.style.overflow = 'hidden';
      });
    });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.tagName === 'BUTTON') close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  // Share: copy link
  var share = document.getElementById('share');
  if (share) share.addEventListener('click', function () {
    var done = function () { var t = share.textContent; share.textContent = 'Link copied'; setTimeout(function () { share.textContent = t; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done();
  });
  // Table of contents: highlight current section
  var links = [].slice.call(document.querySelectorAll('.toc a'));
  if (links.length && 'IntersectionObserver' in window) {
    var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { links.forEach(function (a) { a.classList.remove('on'); }); map[en.target.id].classList.add('on'); }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
  }
})();
