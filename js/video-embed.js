(function () {
  'use strict';
  var frames = document.querySelectorAll('.yt-frame[data-yt-id]');
  Array.prototype.forEach.call(frames, function (frame) {
    var id = frame.getAttribute('data-yt-id');
    var title = frame.getAttribute('data-yt-title') || 'YouTube video';
    var btn = frame.querySelector('.yt-btn');
    var img = frame.querySelector('.yt-thumb');
    if (!btn) return;

    // Prefer the large thumbnail; fall back to the standard one if YouTube has no large version.
    if (img) {
      var fallback = function () {
        if (img.getAttribute('data-fallback') === '1') { img.style.display = 'none'; return; }
        img.setAttribute('data-fallback', '1');
        img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
      };
      img.addEventListener('error', fallback);
      img.addEventListener('load', function () { if (img.naturalWidth && img.naturalWidth < 200) fallback(); });
      if (img.complete && img.naturalWidth && img.naturalWidth < 200) fallback();
    }

    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
      f.title = title;
      f.allow = 'accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.setAttribute('allowfullscreen', '');
      f.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      frame.appendChild(f);
      frame.removeChild(btn);
    });
  });
})();
