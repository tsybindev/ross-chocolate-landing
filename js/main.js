/* ==========================================================================
   Семейная мастерская Росс — интерактив лендинга
   Без зависимостей. Все модули изолированы и не падают при отсутствии узла.
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;

  /* ---------- Настройки ссылок ---------- */
  var LINKS = {
    vk: 'https://vk.ru/club243371037',
    // Когда появится Telegram, вставьте ссылку сюда — она автоматически
    // появится в подвале рядом с ВКонтакте.
    telegram: ''
  };

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function $(selector, context) {
    return (context || doc).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.prototype.slice.call((context || doc).querySelectorAll(selector));
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function rafThrottle(fn) {
    var ticking = false;
    return function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        fn();
      });
    };
  }

  function formatNumber(value) {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function trapFocus(dialog) {
    dialog.addEventListener('keydown', function (event) {
      if (event.key !== 'Tab') return;

      var focusable = $$(
        'a[href], button:not([disabled]), summary, input, select, textarea, [tabindex]:not([tabindex="-1"])',
        dialog
      ).filter(function (el) {
        return el.getClientRects().length > 0;
      });
      if (!focusable.length) return;

      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      var active = doc.activeElement;

      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- 1. Шапка, прогресс скролла, кнопка «Наверх» ---------- */
  function initHeader() {
    var header = $('#site-header');
    var progress = $('#scroll-progress');
    var toTop = $('#to-top');

    var onScroll = rafThrottle(function () {
      var y = window.scrollY || window.pageYOffset || 0;
      var docHeight = doc.documentElement.scrollHeight;
      var nearBottom = y + window.innerHeight > docHeight - 320;

      if (header) {
        header.classList.toggle('is-scrolled', y > 24);
      }

      if (progress) {
        var max = doc.documentElement.scrollHeight - window.innerHeight;
        var ratio = max > 0 ? clamp(y / max, 0, 1) : 0;
        progress.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      }

      if (toTop) {
        toTop.classList.toggle('is-visible', y > 720 && !nearBottom);
      }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', function () {
        window.scrollTo({
          top: 0,
          behavior: reduceMotion.matches ? 'auto' : 'smooth'
        });
      });
    }
  }

  /* ---------- 2. Мобильное меню ---------- */
  function initMenu() {
    var menu = $('#mobile-menu');
    var burger = $('#burger');
    if (!menu || !burger) return;

    function openMenu() {
      if (typeof menu.showModal === 'function') {
        if (!menu.open) menu.showModal();
      } else {
        menu.setAttribute('open', '');
      }
      root.classList.add('is-locked');
      burger.setAttribute('aria-expanded', 'true');
      var closeButton = $('[data-menu-close]', menu);
      if (closeButton) closeButton.focus({ preventScroll: true });
    }

    function closeMenu() {
      if (typeof menu.close === 'function' && menu.open) {
        menu.close();
      } else {
        menu.removeAttribute('open');
      }
      root.classList.remove('is-locked');
      burger.setAttribute('aria-expanded', 'false');
    }

    burger.addEventListener('click', openMenu);

    $$('[data-menu-close]', menu).forEach(function (button) {
      button.addEventListener('click', closeMenu);
    });

    $$('[data-menu-link]', menu).forEach(function (link) {
      link.addEventListener('click', function () {
        closeMenu();
      });
    });

    menu.addEventListener('click', function (event) {
      if (event.target === menu) closeMenu();
    });

    menu.addEventListener('close', function () {
      root.classList.remove('is-locked');
      burger.setAttribute('aria-expanded', 'false');
    });

    trapFocus(menu);
  }

  /* ---------- 3. Модальное окно набора ---------- */
  function initModal() {
    var modal = $('#set-modal');
    if (!modal) return;

    var titleEl = $('#set-modal-title');
    var badgeEl = $('#set-modal-badge');
    var qtyEl = $('#set-modal-qty');
    var taglineEl = $('#set-modal-tagline');
    var descEl = $('#set-modal-desc');
    var detailsEl = $('#set-modal-details');
    var priceEl = $('#set-modal-price');
    var linkEl = $('#set-modal-link');
    var imgEl = $('#set-modal-img');
    var sourceEl = $('#set-modal-source');
    var mediaEl = $('.set-modal__media', modal);
    var closeBtn = $('[data-modal-close]', modal);
    var lastTrigger = null;

    function setText(el, text) {
      if (el) el.textContent = text || '';
    }

    function fillModal(card) {
      var cardImg = $('.set-card__media img', card);
      var cardSource = $('.set-card__media source', card);

      if (imgEl && cardImg) {
        if (mediaEl) {
          mediaEl.classList.toggle(
            'is-portrait',
            card.classList.contains('set-card--portrait')
          );
        }
        if (sourceEl && cardSource) {
          sourceEl.srcset = cardSource.getAttribute('srcset') || '';
          sourceEl.sizes = '(max-width: 900px) 92vw, 560px';
        }
        imgEl.srcset = cardImg.getAttribute('srcset') || '';
        imgEl.sizes = '(max-width: 900px) 92vw, 560px';
        imgEl.src = cardImg.currentSrc || cardImg.getAttribute('src') || '';
        imgEl.alt = cardImg.getAttribute('alt') || '';
        imgEl.width = cardImg.getAttribute('width') || 800;
        imgEl.height = cardImg.getAttribute('height') || 600;
      }

      setText(titleEl, card.dataset.name);
      setText(badgeEl, card.dataset.badge);
      setText(qtyEl, card.dataset.quantity);
      setText(taglineEl, card.dataset.tagline);
      setText(descEl, card.dataset.description);
      setText(priceEl, card.dataset.priceLabel);

      if (detailsEl) {
        detailsEl.innerHTML = '';
        (card.dataset.details || '').split('|').forEach(function (item) {
          var text = item.trim();
          if (!text) return;
          var li = doc.createElement('li');
          li.textContent = text;
          detailsEl.appendChild(li);
        });
      }

      if (linkEl) {
        linkEl.href = LINKS.vk;
        linkEl.setAttribute(
          'aria-label',
          'Заказать в VK — набор «' + (card.dataset.name || '') + '»'
        );
      }
    }

    function openModal(card, trigger) {
      fillModal(card);
      lastTrigger = trigger || doc.activeElement;

      if (typeof modal.showModal === 'function') {
        if (!modal.open) modal.showModal();
      } else {
        modal.setAttribute('open', '');
      }
      root.classList.add('is-locked');
    }

    function closeModal() {
      if (typeof modal.close === 'function' && modal.open) {
        modal.close();
      } else {
        modal.removeAttribute('open');
        root.classList.remove('is-locked');
      }
    }

    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeModal();
    });

    modal.addEventListener('close', function () {
      root.classList.remove('is-locked');
      if (lastTrigger && doc.contains(lastTrigger)) {
        lastTrigger.focus({ preventScroll: true });
      }
      lastTrigger = null;
    });

    trapFocus(modal);

    $$('.set-card').forEach(function (card) {
      var moreBtn = $('[data-open-set]', card);

      if (moreBtn) {
        moreBtn.addEventListener('click', function (event) {
          event.stopPropagation();
          openModal(card, moreBtn);
        });
      }

      card.addEventListener('click', function (event) {
        if (event.target.closest('a, button')) return;
        openModal(card, moreBtn || card);
      });
    });
  }

  /* ---------- 4. Фильтр каталога по бюджету ---------- */
  function initFilters() {
    var grid = $('#catalog-grid');
    if (!grid) return;

    var cards = $$('.set-card', grid);
    var buttons = $$('.filter');
    var countEl = $('#catalog-count');

    function applyFilter(filter) {
      var visible = 0;

      cards.forEach(function (card) {
        var matches = filter === 'all' || card.dataset.budget === filter;
        card.hidden = !matches;
        card.classList.remove('is-entering');

        if (matches) {
          card.classList.add('is-revealed');
          card.style.setProperty('--card-delay', visible * 45 + 'ms');
          window.requestAnimationFrame(function () {
            if (!card.hidden) card.classList.add('is-entering');
          });
          visible += 1;
        }
      });

      grid.dataset.activeFilter = filter;

      if (countEl) {
        countEl.textContent =
          'Показано ' + visible + ' из ' + cards.length + ' наборов';
      }

      buttons.forEach(function (button) {
        var active = button.dataset.filter === filter;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        applyFilter(button.dataset.filter || 'all');
      });
    });
  }

  /* ---------- 5. Появление блоков при скролле ---------- */
  function initReveal() {
    var elements = $$('[data-reveal]');
    if (!elements.length) return;

    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      elements.forEach(function (el) {
        el.classList.add('is-revealed');
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.08 }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------- 6. Счётчики ---------- */
  function initCounters() {
    var elements = $$('[data-count]');
    if (!elements.length) return;

    function run(el) {
      var target = parseInt(el.dataset.count, 10) || 0;
      if (reduceMotion.matches) {
        el.textContent = formatNumber(target);
        return;
      }

      var duration = 1300;
      var start = 0;

      function tick(now) {
        if (!start) start = now;
        var progress = clamp((now - start) / duration, 0, 1);
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = formatNumber(Math.round(target * eased));
        if (progress < 1) {
          window.requestAnimationFrame(tick);
        } else {
          el.textContent = formatNumber(target);
        }
      }

      window.requestAnimationFrame(tick);
    }

    if (!('IntersectionObserver' in window)) {
      elements.forEach(run);
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          run(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.5 }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ---------- 7. Активный пункт меню ---------- */
  function initNavSpy() {
    var links = $$('.site-nav__link');
    if (!links.length || !('IntersectionObserver' in window)) return;

    var map = new Map();
    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href.charAt(0) !== '#') return;
      var section = doc.querySelector(href);
      if (section) map.set(section, link);
    });
    if (!map.size) return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (link) {
            link.classList.remove('is-active');
          });
          var activeLink = map.get(entry.target);
          if (activeLink) activeLink.classList.add('is-active');
        });
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    );

    map.forEach(function (_, section) {
      observer.observe(section);
    });
  }

  /* ---------- 8. FAQ: закрывать соседние вопросы ---------- */
  function initFaq() {
    var items = $$('.faq-item');
    if (!items.length) return;

    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      });
    });
  }

  /* ---------- 9. Скроллителлинг «Путь сладкого подарка» ---------- */
  function initJourney() {
    var journey = $('#journey');
    var scene = $('#journey-scene');
    var mascot = $('#journey-mascot');
    var bubble = $('#journey-bubble');
    var bubbleText = $('#journey-bubble-text');
    var label = $('#journey-step-label');
    var pathBase = $('#journey-path-base');
    var pathProgress = $('#journey-path-progress');
    var milestones = $$('.journey__milestone', journey || doc);
    var steps = $$('.step', journey || doc);

    if (!journey || !scene || !mascot || !steps.length) return;

    var VIEW_W = 400;
    var VIEW_H = 560;
    // Четыре опорные точки — по одной на каждый шаг (t = 0, 1/3, 2/3, 1).
    var anchors = [
      [120, 470],
      [285, 380],
      [120, 260],
      [270, 150]
    ];
    var quotes = [
      'Этот я бы выбрал сам!',
      'Пишите — я передам мастеру!',
      'Я лично проверю каждую коробку!',
      'Ура! Праздник можно пробовать!'
    ];

    function crPoint(p0, p1, p2, p3, u) {
      var u2 = u * u;
      var u3 = u2 * u;
      return {
        x:
          0.5 *
          (2 * p1[0] +
            (-p0[0] + p2[0]) * u +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * u2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * u3),
        y:
          0.5 *
          (2 * p1[1] +
            (-p0[1] + p2[1]) * u +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * u2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * u3)
      };
    }

    function pointAt(t) {
      t = clamp(t, 0, 1);
      var scaled = Math.min(t, 0.999999) * 3;
      var index = Math.floor(scaled);
      var u = scaled - index;
      var p0 = anchors[Math.max(index - 1, 0)];
      var p1 = anchors[index];
      var p2 = anchors[index + 1];
      var p3 = anchors[Math.min(index + 2, anchors.length - 1)];
      return crPoint(p0, p1, p2, p3, u);
    }

    function buildPathD() {
      var d =
        'M ' + anchors[0][0].toFixed(2) + ' ' + anchors[0][1].toFixed(2);
      for (var i = 0; i < anchors.length - 1; i += 1) {
        var p0 = anchors[Math.max(i - 1, 0)];
        var p1 = anchors[i];
        var p2 = anchors[i + 1];
        var p3 = anchors[Math.min(i + 2, anchors.length - 1)];
        var c1x = p1[0] + (p2[0] - p0[0]) / 6;
        var c1y = p1[1] + (p2[1] - p0[1]) / 6;
        var c2x = p2[0] - (p3[0] - p1[0]) / 6;
        var c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d +=
          ' C ' +
          c1x.toFixed(2) +
          ' ' +
          c1y.toFixed(2) +
          ', ' +
          c2x.toFixed(2) +
          ' ' +
          c2y.toFixed(2) +
          ', ' +
          p2[0].toFixed(2) +
          ' ' +
          p2[1].toFixed(2);
      }
      return d;
    }

    var pathD = buildPathD();
    if (pathBase) pathBase.setAttribute('d', pathD);
    if (pathProgress) pathProgress.setAttribute('d', pathD);

    // Длина пути по параметру t (для синхронного прогресса и маскота).
    var SAMPLES = 96;
    var lengths = [0];
    var previous = pointAt(0);
    for (var s = 1; s <= SAMPLES; s += 1) {
      var current = pointAt(s / SAMPLES);
      lengths.push(
        lengths[s - 1] + Math.hypot(current.x - previous.x, current.y - previous.y)
      );
      previous = current;
    }
    var totalLength = lengths[SAMPLES] || 1;
    // Точная длина контура в пользовательских единицах SVG. Прогресс рисуем
    // в тех же единицах (без non-scaling-stroke), иначе dash-паттерн
    // «рассыпается» при другом соотношении сторон сцены.
    var exactLength = pathProgress ? pathProgress.getTotalLength() : totalLength;
    if (!exactLength) exactLength = totalLength;
    var progressGap = exactLength * 1.1;

    function lengthAt(t) {
      var position = clamp(t, 0, 1) * SAMPLES;
      var i = Math.floor(position);
      var fraction = position - i;
      var a = lengths[Math.min(i, SAMPLES)];
      var b = lengths[Math.min(i + 1, SAMPLES)];
      return a + (b - a) * fraction;
    }

    var activeStep = -1;
    var bubbleTimer = 0;

    if (pathProgress) {
      pathProgress.style.strokeDasharray = '0 ' + progressGap.toFixed(2);
      pathProgress.style.strokeDashoffset = '0';
    }

    function setBubble(text) {
      if (!bubble || !bubbleText) return;
      if (bubbleText.textContent === text) return;

      if (reduceMotion.matches) {
        bubbleText.textContent = text;
        return;
      }

      bubble.classList.add('is-changing');
      window.clearTimeout(bubbleTimer);
      bubbleTimer = window.setTimeout(function () {
        bubbleText.textContent = text;
        bubble.classList.remove('is-changing');
      }, 170);
    }

    function updateJourney() {
      var journeyRect = journey.getBoundingClientRect();
      if (
        journeyRect.bottom < -120 ||
        journeyRect.top > window.innerHeight + 120
      ) {
        return;
      }

      var line =
        window.innerHeight * (window.innerWidth <= 940 ? 0.62 : 0.55);
      var index = 0;
      var local = 0;
      var found = false;
      var bestDistance = Infinity;

      steps.forEach(function (step, i) {
        var rect = step.getBoundingClientRect();
        var center = (rect.top + rect.bottom) / 2;
        var distance = Math.abs(center - line);

        if (line >= rect.top && line <= rect.bottom) {
          index = i;
          local = clamp((line - rect.top) / Math.max(rect.height, 1), 0, 1);
          found = true;
        } else if (!found && distance < bestDistance) {
          bestDistance = distance;
          index = i;
          local = line < rect.top ? 0 : 1;
        }
      });

      var t = clamp((index + local) / steps.length, 0, 1);
      var sceneRect = scene.getBoundingClientRect();
      var point = pointAt(t);
      var px = (point.x / VIEW_W) * sceneRect.width;
      var py = (point.y / VIEW_H) * sceneRect.height;
      var ahead = pointAt(Math.min(t + 0.015, 1));
      var behind = pointAt(Math.max(t - 0.015, 0));
      var dx = ((ahead.x - behind.x) / VIEW_W) * sceneRect.width;
      var dy = ((ahead.y - behind.y) / VIEW_H) * sceneRect.height;
      var angle = clamp(
        (Math.atan2(dy, dx) * 180) / Math.PI * 0.28,
        -13,
        13
      );

      mascot.style.setProperty('--mx', px.toFixed(2) + 'px');
      mascot.style.setProperty('--my', py.toFixed(2) + 'px');
      mascot.style.setProperty('--rot', angle.toFixed(2) + 'deg');

      if (pathProgress) {
        var shown = (lengthAt(t) / totalLength) * exactLength;
        pathProgress.style.strokeDasharray =
          shown.toFixed(2) + ' ' + progressGap.toFixed(2);
        pathProgress.style.strokeDashoffset = '0';
      }

      if (index !== activeStep) {
        activeStep = index;
        if (label) {
          label.textContent =
            'Шаг 0' + (index + 1) + ' из 0' + steps.length;
        }
        setBubble(quotes[index] || quotes[0]);
        milestones.forEach(function (milestone, i) {
          milestone.classList.toggle('is-active', i === index);
          milestone.classList.toggle('is-passed', i < index);
        });
        steps.forEach(function (step, i) {
          step.classList.toggle('is-active', i === index);
        });
      }
    }

    var scheduleJourney = rafThrottle(updateJourney);
    window.addEventListener('scroll', scheduleJourney, { passive: true });
    window.addEventListener('resize', scheduleJourney);
    window.addEventListener('load', scheduleJourney);
    if (doc.fonts && doc.fonts.ready) {
      doc.fonts.ready.then(scheduleJourney).catch(function () {});
    }

    updateJourney();
  }

  /* ---------- 10. Снег на canvas (hero и финальный CTA) ---------- */
  function initSnow(canvas, options) {
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;

    var parent = canvas.parentElement;
    if (!parent) return;

    var settings = options || {};
    var baseCount = settings.count || 48;
    var w = 0;
    var h = 0;
    var dpr = 1;
    var flakes = [];
    var rafId = 0;
    var visible = true;
    var lastTime = 0;

    function createFlakes() {
      flakes = [];
      var count = Math.round(baseCount * (w < 600 ? 0.55 : 1));
      for (var i = 0; i < count; i += 1) {
        var tone = Math.random();
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.7 + Math.random() * 1.8,
          vy: 0.16 + Math.random() * 0.5,
          vx: (Math.random() - 0.5) * 0.2,
          phase: Math.random() * Math.PI * 2,
          amp: 0.25 + Math.random() * 0.65,
          alpha: 0.18 + Math.random() * 0.55,
          color:
            tone < 0.24
              ? '231,182,109'
              : tone < 0.62
                ? '255,236,205'
                : '255,250,242'
        });
      }
    }

    function resize() {
      var rect = parent.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;

      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!flakes.length) {
        createFlakes();
      } else {
        flakes.forEach(function (flake) {
          flake.x = Math.min(flake.x, w);
          flake.y = Math.min(flake.y, h);
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < flakes.length; i += 1) {
        var flake = flakes[i];
        var x = flake.x + Math.sin(flake.phase) * flake.amp * 6;
        ctx.beginPath();
        ctx.arc(x, flake.y, flake.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + flake.color + ',' + flake.alpha + ')';
        ctx.fill();
      }
    }

    function frame(now) {
      if (!visible || doc.hidden) {
        rafId = 0;
        return;
      }

      var delta = Math.min(34, (now - lastTime) || 16) / 16.667;
      lastTime = now;

      for (var i = 0; i < flakes.length; i += 1) {
        var flake = flakes[i];
        flake.y += flake.vy * delta;
        flake.x +=
          flake.vx * delta + Math.sin(flake.phase) * flake.amp * 0.12 * delta;
        flake.phase += 0.008 * delta;

        if (flake.y - flake.r > h) {
          flake.y = -flake.r * 2;
          flake.x = Math.random() * w;
        }
        if (flake.x < -12) flake.x = w + 8;
        if (flake.x > w + 12) flake.x = -8;
      }

      draw();
      rafId = window.requestAnimationFrame(frame);
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function start() {
      if (reduceMotion.matches) {
        stop();
        draw();
        return;
      }
      if (!rafId && visible && !doc.hidden) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(frame);
      }
    }

    resize();

    if ('ResizeObserver' in window) {
      var resizeObserver = new ResizeObserver(function () {
        resize();
        if (reduceMotion.matches) draw();
      });
      resizeObserver.observe(parent);
    } else {
      window.addEventListener('resize', function () {
        resize();
        if (reduceMotion.matches) draw();
      });
    }

    if ('IntersectionObserver' in window) {
      var intersectionObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            visible = entry.isIntersecting;
            if (visible) {
              start();
            } else {
              stop();
            }
          });
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(parent);
    } else {
      visible = true;
      start();
    }

    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) {
        stop();
      } else {
        start();
      }
    });

    if (typeof reduceMotion.addEventListener === 'function') {
      reduceMotion.addEventListener('change', function () {
        if (reduceMotion.matches) {
          stop();
          draw();
        } else {
          start();
        }
      });
    }

    if (reduceMotion.matches) draw();
  }

  /* ---------- 11. Telegram (подключается одной ссылкой) ---------- */
  function initTelegram() {
    if (!LINKS.telegram) return;
    var social = $('.site-footer__social');
    if (!social) return;

    var link = doc.createElement('a');
    link.className = 'site-footer__vk';
    link.href = LINKS.telegram;
    link.target = '_blank';
    link.rel = 'noopener';
    link.innerHTML =
      '<span>Мы в Telegram</span>' +
      '<img class="site-footer__vk-arrow" src="assets/icons/arrow-up-right.svg" alt="" width="15" height="15">';

    var note = social.querySelector('p');
    social.insertBefore(link, note || null);
  }

  /* ---------- 12. 3D-сцена: синхронизация fallback ---------- */
  function initHeroStage() {
    var stage = $('#hero-stage');
    var canvas = $('#hero-canvas');
    if (!stage || !canvas) return;

    var caption = $('.hero__stage-caption');

    function sync() {
      var fallback = canvas.classList.contains('is-fallback');
      stage.classList.toggle('is-ready', canvas.classList.contains('is-ready') && !fallback);
      stage.classList.toggle('is-fallback', fallback);
      if (caption) {
        caption.textContent = fallback
          ? 'Новогодний набор ручной работы'
          : 'Шоколадный ёлочный шар ручной работы';
      }
    }

    if ('MutationObserver' in window) {
      new MutationObserver(sync).observe(canvas, {
        attributes: true,
        attributeFilter: ['class']
      });
    }
    sync();

    // 3D-сцена — прогрессивное улучшение: бандл грузится асинхронно сразу
    // после инициализации. Пока он в пути, показываем лоадер; если WebGL
    // или скрипт недоступны — остаётся fallback-фото.
    function loadScene() {
      if (window.RossHeroScene || doc.querySelector('script[data-hero-scene]')) {
        return;
      }
      var script = doc.createElement('script');
      script.src = 'js/hero-scene.js';
      script.async = true;
      script.dataset.heroScene = 'true';
      script.addEventListener('error', function () {
        canvas.classList.add('is-fallback');
        sync();
      });
      doc.body.appendChild(script);
    }

    window.setTimeout(loadScene, 0);
  }

  /* ---------- 13. Первый экран ---------- */
  function markLoaded() {
    window.requestAnimationFrame(function () {
      root.classList.add('is-loaded');
    });
  }

  function init() {
    initHeader();
    initMenu();
    initModal();
    initFilters();
    initReveal();
    initCounters();
    initNavSpy();
    initFaq();
    initJourney();
    initHeroStage();
    initTelegram();

    initSnow($('#snow-canvas'), { count: 52 });
    initSnow($('#snow-canvas-cta'), { count: 44 });

    markLoaded();
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
