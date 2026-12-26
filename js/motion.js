(function () {
  if (!('IntersectionObserver' in window) || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.documentElement.classList.add('js-motion');

  // Home: cards in the same row arrive one after another.
  document.querySelectorAll('[data-reveal]').forEach(function (el) {
    var item = el.closest('.work-card-wrap') || el;
    var i = Array.prototype.indexOf.call(item.parentNode.children, item);
    if (i % 3 < 1) return;
    el.style.transitionDelay = (i % 3) * 0.08 + 's';
    el.addEventListener('transitionend', function done(e) {
      if (e.target !== el || e.propertyName !== 'opacity') return;
      el.style.transitionDelay = '';
      el.removeEventListener('transitionend', done);
    });
  });

  // Case studies: summaries, phone screens and certificates rise in as you reach them.
  var seen = new IntersectionObserver(function (entries) {
    entries.forEach(function (x) {
      if (!x.isIntersecting) return;
      var row = x.target.closest('.tm-row');
      (row ? row.querySelectorAll('.rise') : [x.target]).forEach(function (el) {
        el.classList.add('is-in');
        seen.unobserve(el);
      });
    });
  }, { rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('[aria-label="At a glance"] h3, .tm-phone, .cert').forEach(function (el) {
    var item = el.tagName === 'H3' ? el.parentNode : el;
    var i = Array.prototype.indexOf.call(item.parentNode.children, item);
    item.classList.add('rise');
    item.style.setProperty('--d', (i % 4) * 0.08 + 's');
    seen.observe(item);
  });

  // Taskmind: the sentence is spoken, then each task appears.
  var say = document.querySelector('.say');
  if (!say) return;
  var words = say.querySelectorAll('.say__line span');
  var tasks = say.querySelectorAll('.say__tasks li');
  var again = say.querySelector('.say__again');
  var timers = [];
  function play() {
    timers.forEach(clearTimeout); timers = [];
    say.querySelectorAll('.on').forEach(function (e) { e.classList.remove('on'); });
    say.classList.add('is-waiting');
    var t = 250;
    words.forEach(function (w) {
      timers.push(setTimeout(function () { w.classList.add('on'); }, t));
      t += 130;
      if (w.dataset.task) {
        var task = tasks[+w.dataset.task - 1];
        timers.push(setTimeout(function () { task.classList.add('on'); }, t + 120));
        t += 260;
      }
    });
    timers.push(setTimeout(function () { say.classList.remove('is-waiting'); }, t + 700));
  }
  again.hidden = false;
  again.addEventListener('click', play);
  say.classList.add('is-waiting');
  new IntersectionObserver(function (es, o) {
    if (es[0].isIntersecting) { o.disconnect(); play(); }
  }, { threshold: 0.45 }).observe(say);
})();
