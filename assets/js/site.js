(() => {
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  // Language switcher
  const titles = {
    en: root.dataset.titleEn || 'Samet Çolak | Links',
    tr: root.dataset.titleTr || 'Samet Çolak | Bağlantılar'
  };
  const langBtn = document.getElementById('lang-toggle');

  const paintLang = () => {
    if (!langBtn) return;
    const isTr = root.lang === 'tr';
    const label = langBtn.querySelector('span');
    if (label) {
      label.textContent = isTr ? 'EN' : 'TR';
    } else {
      langBtn.textContent = isTr ? 'EN' : 'TR';
    }
    langBtn.setAttribute('aria-label', isTr ? 'Switch to English' : 'Türkçeye geç');
    if (titles[root.lang]) document.title = titles[root.lang];
  };

  if (langBtn) {
    langBtn.addEventListener('click', () => {
      root.lang = root.lang === 'tr' ? 'en' : 'tr';
      store('site-lang', root.lang);
      paintLang();
    });
    paintLang();
  }

  // Copy email to clipboard + bilingual Toast notification
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  const copyToClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        // Fallback below
      }
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (e) {
      copied = false;
    }
    document.body.removeChild(textarea);
    return copied;
  };

  const hideToast = () => {
    if (toastEl) toastEl.classList.remove('show');
  };

  const scheduleHideToast = (delay = 5000) => {
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, delay);
  };

  const showToast = () => {
    if (!toastEl) return;
    toastEl.classList.add('show');
    scheduleHideToast(5000);
  };

  if (toastEl) {
    toastEl.addEventListener('mouseenter', () => clearTimeout(toastTimer));
    toastEl.addEventListener('mouseleave', () => scheduleHideToast(2500));
    toastEl.addEventListener('focusin', () => clearTimeout(toastTimer));
    toastEl.addEventListener('focusout', () => scheduleHideToast(2500));
  }

  document.querySelectorAll('[data-copy-email]').forEach((link) => {
    link.addEventListener('click', (e) => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const email = link.getAttribute('data-copy-email');
      if (!email) return;
      copyToClipboard(email).finally(() => {
        showToast();
      });
    });
  });

  // Cinematic Background Starfield
  const bgEl = document.getElementById('bg');
  if (bgEl && !reduced) {
    let canvas = bgEl.querySelector('canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      bgEl.prepend(canvas);
    }
    const ctx = canvas.getContext('2d');
    let width = 0, height = 0;
    let stars = [];

    const initStars = () => {
      stars = [];
      const count = Math.floor(Math.min(width, 1200) * 0.08) + 40;
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.1 + 0.4,
          baseAlpha: Math.random() * 0.45 + 0.25,
          vy: -(Math.random() * 0.08 + 0.03),
          twinkleSpeed: Math.random() * 0.02 + 0.01,
          twinklePhase: Math.random() * Math.PI * 2
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initStars();
    };

    window.addEventListener('resize', resize, { passive: true });
    resize();

    let animId;
    let t = 0;
    const render = () => {
      t += 1;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.y += s.vy;
        if (s.y < -5) {
          s.y = height + 5;
          s.x = Math.random() * width;
        }

        const alpha = Math.max(0.05, Math.min(1, s.baseAlpha + Math.sin(t * s.twinkleSpeed + s.twinklePhase) * 0.2));
        ctx.fillStyle = `rgba(226, 232, 240, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    };

    render();
  }
})();
