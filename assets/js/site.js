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
    langBtn.textContent = isTr ? 'EN' : 'TR';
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
