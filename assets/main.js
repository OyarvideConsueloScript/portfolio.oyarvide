/* main.js — animaciones e interacciones del portfolio (JS vanilla, sin dependencias). */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* aviso breve */
  const toast = msg => {
    const t = document.querySelector('.toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('is-on'), 1800);
  };
  $$('[data-toast]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); toast(b.dataset.toast); }));

  /* 1. Logo: los arcos se dibujan al entrar */
  if (!reduce) $$('[data-arc]').forEach((p, i) =>
    p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 900, delay: 120 * i, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'backwards' }));

  /* 2. Aparición al hacer scroll */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { threshold: 0.12 });
    reveals.forEach((el, i) => { el.style.setProperty('--delay', `${Math.min(i % 4, 3) * 60}ms`); io.observe(el); });
  } else reveals.forEach(el => el.classList.add('is-in'));

  /* 3. Parallax suave de la imagen de cada banda */
  const bands = $$('.band');
  let ticking = false;
  const parallax = () => {
    ticking = false; const vh = innerHeight;
    bands.forEach(b => {
      const r = b.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return;
      const t = (r.top + r.height / 2 - vh / 2) / vh;
      b.querySelector('.band__img')?.style.setProperty('--parallax', `${(t * -36).toFixed(1)}px`);
    });
  };
  if (!reduce && bands.length) { addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true }); parallax(); }

  /* 6. Volver arriba */
  $$('[data-top]').forEach(b => b.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })));

  /* 7. Polaroid: inclinación 3D siguiendo el puntero */
  if (!reduce) $$('.polaroid').forEach(p => {
    p.addEventListener('pointermove', e => {
      const r = p.getBoundingClientRect();
      p.style.setProperty('--tilt-y', `${(((e.clientX - r.left) / r.width) - 0.5) * 16}deg`);
      p.style.setProperty('--tilt-x', `${(0.5 - ((e.clientY - r.top) / r.height)) * 16}deg`);
    });
    p.addEventListener('pointerleave', () => { p.style.removeProperty('--tilt-x'); p.style.removeProperty('--tilt-y'); });
  });

  /* 8. Lightbox para imágenes de prueba (data-zoom) */
  $$('img[data-zoom]').forEach(im => {
    im.tabIndex = 0; im.setAttribute('role', 'button');
    const open = () => {
      const prev = document.activeElement;
      const lb = document.createElement('div'); lb.className = 'zoombox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', im.alt);
      const big = document.createElement('img'); big.src = im.currentSrc || im.src; big.alt = im.alt;
      const x = document.createElement('button'); x.type = 'button'; x.textContent = document.documentElement.lang === 'en' ? 'Close' : 'Cerrar';
      lb.append(big, x); document.body.append(lb); document.body.style.overflow = 'hidden'; x.focus();
      const close = () => { lb.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); prev && prev.focus && prev.focus(); };
      const key = ev => { if (ev.key === 'Escape') close(); if (ev.key === 'Tab') { ev.preventDefault(); x.focus(); } };
      lb.addEventListener('click', close); document.addEventListener('keydown', key);
    };
    im.addEventListener('click', open);
    im.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } });
  });

  /* 9. Botón flecha: vuelve a la página anterior (si no hay historial propio, va al enlace) */
  $$('[data-back]').forEach(a => a.addEventListener('click', ev => {
    try {
      if (history.length > 1 && document.referrer && new URL(document.referrer).origin === location.origin) { ev.preventDefault(); history.back(); }
    } catch (e) { /* sigue el enlace */ }
  }));

  /* 10. Certificados: el botón abre la imagen a página entera */
  $$('[data-cert]').forEach(btn => btn.addEventListener('click', () => {
    const prev = document.activeElement;
    const lb = document.createElement('div'); lb.className = 'zoombox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', btn.dataset.alt || '');
    const big = document.createElement('img'); big.src = btn.dataset.cert; big.alt = btn.dataset.alt || '';
    const x = document.createElement('button'); x.type = 'button'; x.textContent = document.documentElement.lang === 'en' ? 'Close' : 'Cerrar';
    lb.append(big, x); document.body.append(lb); document.body.style.overflow = 'hidden'; x.focus();
    const close = () => { lb.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); prev && prev.focus && prev.focus(); };
    const key = ev => { if (ev.key === 'Escape') close(); if (ev.key === 'Tab') { ev.preventDefault(); x.focus(); } };
    lb.addEventListener('click', close); document.addEventListener('keydown', key);
  }));
})();

/* Hora local de Buenos Aires en el recuadro de Sobre mí */
(() => {
  const el = document.querySelector('[data-tz]');
  if (!el) return;
  const fmt = () => {
    try {
      el.textContent = new Intl.DateTimeFormat('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' }).format(new Date()) + ' · ';
    } catch (e) { el.textContent = ''; }
  };
  fmt(); setInterval(fmt, 30000);
})();

/* Certificados en una fila: línea con nombre y fecha al pasar, enfocar o tocar */
(() => {
  const ul = document.querySelector('.screen--xp .tiles'); if (!ul) return;
  const cap = document.createElement('p'); cap.className = 'tiles__cap'; cap.setAttribute('aria-live', 'polite');
  ul.after(cap);
  const info = el => { const t = el.querySelector('.tile__t'), d = el.querySelector('.tile__d'); return t ? (t.textContent + (d ? ' · ' + d.textContent : '')) : ''; };
  const items = [...ul.querySelectorAll('.tile')];
  items.forEach(el => {
    const txt = info(el);
    if (el.tagName !== 'BUTTON') { el.setAttribute('tabindex', '0'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', txt); }
    else el.setAttribute('aria-label', (document.documentElement.lang === 'en' ? 'View certificate: ' : 'Ver certificado: ') + txt);
    const show = () => { items.forEach(x => x.classList.toggle('is-on', x === el)); cap.textContent = txt; };
    el.addEventListener('mouseenter', show); el.addEventListener('focus', show);
    el.addEventListener('mouseleave', () => { if (document.activeElement !== el) { el.classList.remove('is-on'); cap.textContent = ''; } });
    el.addEventListener('blur', () => { el._armed = false; el.classList.remove('is-on'); cap.textContent = ''; });
    /* en pantalla táctil, el primer toque muestra el nombre y el segundo abre el certificado */
    el.addEventListener('pointerdown', e => { el._touch = e.pointerType === 'touch'; });
    el.addEventListener('click', e => { if (el._touch && !el._armed) { e.stopImmediatePropagation(); el._armed = true; show(); } el._touch = false; }, true);
  });
})();
