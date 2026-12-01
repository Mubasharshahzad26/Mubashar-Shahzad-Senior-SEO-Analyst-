(function () {
  // Screenshot lightbox
  var lb = document.getElementById('ap-lb');
  if (lb) {
    var img = lb.querySelector('img');
    var cap = lb.querySelector('p');
    var opener = null;
    var close = function () {
      lb.classList.remove('open');
      img.removeAttribute('src');
      document.body.style.overflow = '';
      if (opener) opener.focus();
    };
    document.querySelectorAll('.ap-fig button, .ap-hero-shot button').forEach(function (b) {
      b.addEventListener('click', function () {
        opener = b;
        img.src = b.getAttribute('data-full');
        img.alt = b.querySelector('img').alt;
        cap.textContent = b.closest('figure').querySelector('figcaption b').textContent;
        lb.classList.add('open');
        document.body.style.overflow = 'hidden';
        lb.querySelector('button').focus();
      });
    });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.tagName === 'BUTTON') close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && lb.classList.contains('open')) close();
    });
  }

  // Contents: highlight the section being read
  var links = [].slice.call(document.querySelectorAll('.ap-toc a'));
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) { a.classList.remove('on'); });
          map[en.target.id].classList.add('on');
        }
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }
})();
