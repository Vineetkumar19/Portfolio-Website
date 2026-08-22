/* ==========================================================================
   main.js — vanilla-JS port of the original DCLogic component:
   render from data, then drive the same physics/animation/interactions
   (carousel drag+momentum+snap, hero parallax, skills draw-in, experience
   hover-expand carousel, project detail modal).
   ========================================================================== */

(function () {
  'use strict';

  const data = loadData();
  const projects = data.projects;
  const experience = data.experience;
  const skills = data.skills;

  const $ = (id) => document.getElementById(id);

  /* ---------------- render: skills ---------------- */
  const skillCardsWrap = $('skillCards');
  skills.forEach((s, i) => {
    const num = String(i + 1).padStart(2, '0');
    const card = document.createElement('div');
    card.className = 'skill-card';
    card.tabIndex = 0;
    card.innerHTML =
      '<div class="num">' + num + '</div>' +
      '<div class="title">' + escapeHtml(s.title) + '</div>' +
      '<div class="desc">' + escapeHtml(s.desc) + '</div>';
    skillCardsWrap.appendChild(card);
  });

  /* ---------------- render: project cards (carousel) ---------------- */
  const track = $('carouselTrack');
  const cardEls = [];
  projects.forEach((p, i) => {
    const el = document.createElement('div');
    el.className = 'project-card';
    el.innerHTML =
      '<div class="frame">' +
        '<img src="' + p.img + '" alt="' + escapeHtml(p.name) + '" loading="lazy">' +
        '<div class="shade"></div>' +
        '<div class="cap">' +
          '<div class="name">' + escapeHtml(p.name) + '</div>' +
          '<div class="stack">' + escapeHtml(p.stack.join(' · ')) + '</div>' +
        '</div>' +
      '</div>';
    el.addEventListener('click', () => { if (!moved) open(i); });
    track.appendChild(el);
    cardEls.push(el);
  });

  /* ---------------- render: experience ---------------- */
  const expRow = $('experienceRow');
  experience.forEach((e) => {
    const el = document.createElement('article');
    el.className = 'exp-card';
    el.tabIndex = 0;
    el.innerHTML =
      '<div class="texture"></div>' +
      '<div class="shade"></div>' +
      '<div class="top-row"><span class="num">' + escapeHtml(e.num) + '</span><span class="note">' + escapeHtml(e.imageNote || '') + '</span></div>' +
      '<div class="body">' +
        '<div class="meta">' + escapeHtml(e.meta) + '</div>' +
        '<h3>' + escapeHtml(e.role) + '</h3>' +
        '<div class="org">' + escapeHtml(e.org) + '</div>' +
        '<div class="bullets"><ul>' + e.points.map(pt => '<li>' + escapeHtml(pt) + '</li>').join('') + '</ul></div>' +
      '</div>';
    expRow.appendChild(el);
  });

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* Touch layouts get touch wording for the carousel. */
  (function setLede() {
    const lede = document.querySelector('#projects .section-lede');
    if (!lede) return;
    const apply = () => {
      lede.textContent = (window.innerWidth <= 900)
        ? 'Swipe the rail left or right, or use the arrows below. The centre project is the live one.'
        : 'Move the cursor left or right to travel the rail, drag it, or use the arrow keys. The centre project is the live one.';
    };
    apply();
    window.addEventListener('resize', apply);
  })();

  /* ================= carousel physics (ported from DCLogic) ================= */
  const viewport = $('carouselViewport');
  const focusThumb = $('focusThumb');
  const focusName = $('focusName');
  const focusStack = $('focusStack');
  const focusCode = $('focusCode');
  const focusLive = $('focusLive');

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Below this width the CSS switches to a stacked vertical layout, so the JS
     must stop writing the desktop-only inline transforms and flex sizes. */
  const MOBILE_MAX = 900;
  const isMobile = () => window.innerWidth <= MOBILE_MAX;

  let offset = 0, vel = 0, target = null, cardW = 360, gap = 86;
  let mx = 0, my = 0, cx = 0, cy = 0;
  let dragging = false, startX = 0, startOffset = 0, moved = false;
  let focus = 0;

  function measure() {
    const w = window.innerWidth;
    cardW = Math.max(210, Math.min(360, w * 0.74));
    gap = -Math.round(cardW * 0.42);
  }
  measure();
  window.addEventListener('resize', measure);

  function syncFocusUI() {
    const f = projects[focus] || projects[0];
    if (focusThumb.getAttribute('src') !== f.img) focusThumb.src = f.img;
    focusName.textContent = f.name;
    focusStack.textContent = f.stack.join(' · ');
    focusCode.href = f.code;
    focusLive.href = f.live;
  }
  syncFocusUI();

  function goTo(i) {
    const n = projects.length;
    const sp = cardW + gap;
    const total = n * sp;
    let d = i * sp - offset;
    d = ((d + total / 2) % total + total) % total - total / 2;
    vel = 0;
    target = offset + d;
  }
  function step(dir) {
    const n = projects.length;
    goTo(((focus + dir) % n + n) % n);
  }

  function tick() {
    const n = projects.length;
    const sp = cardW + gap;
    const total = n * sp;

    if (target != null) {
      offset += (target - offset) * 0.11;
      if (Math.abs(target - offset) < 0.4) { offset = target; target = null; }
    } else if (!dragging) {
      offset += vel;
    }
    offset = ((offset % total) + total) % total;

    let best = 0, bestD = 1e9;
    for (let i = 0; i < cardEls.length; i++) {
      let p = i * sp - offset;
      p = ((p + total / 2) % total + total) % total - total / 2;
      const d = Math.abs(p);
      const t = Math.min(d / sp, 1);
      const el = cardEls[i];
      el.style.width = cardW + 'px';
      el.style.transform = 'perspective(1600px) translate(-50%,0) translateX(' + p.toFixed(1) + 'px) rotateY(' + ((p < 0 ? 1 : -1) * 20 * t).toFixed(2) + 'deg) scale(' + (1 - 0.2 * t).toFixed(3) + ')';
      el.style.opacity = (1 - 0.45 * t).toFixed(3);
      el.style.filter = t > 0.03 ? 'blur(' + (t * 1.6).toFixed(2) + 'px) saturate(' + (1 - 0.4 * t).toFixed(2) + ') brightness(' + (1 - 0.35 * t).toFixed(2) + ')' : 'none';
      el.style.zIndex = String(Math.max(1, Math.round(60 - t * 50)));
      el.style.pointerEvents = dragging ? 'none' : 'auto';
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best !== focus) { focus = best; syncFocusUI(); }

    /* hero + skills parallax — pointer parallax is desktop-only; on touch
       layouts the elements stay exactly where the CSS puts them. */
    const mob = isMobile();
    if (reduced || mob) { cx = 0; cy = 0; } else {
      cx += (mx - cx) * 0.06;
      cy += (my - cy) * 0.06;
    }
    const y = (reduced || mob) ? 0 : (window.scrollY || 0);
    const nameEl = $('heroName'), tagEl = $('heroTagline'), portraitEl = $('heroPortrait'), glowEl = $('heroGlow');
    const nameT = 'translate(-50%,-50%) translate(' + (cx * -46).toFixed(1) + 'px,' + (y * 0.22 + cy * -18).toFixed(1) + 'px)';
    if (nameEl) nameEl.style.transform = nameT;
    if (nameEl && tagEl) {
      tagEl.style.width = nameEl.offsetWidth + 'px';
      tagEl.style.transform = 'translate(-50%,-50%) translate(' + (cx * -46).toFixed(1) + 'px,' + (y * 0.22 + cy * -18 + nameEl.offsetHeight * 0.34 + (mob ? 12 : 20)).toFixed(1) + 'px)';
    }
    if (portraitEl) portraitEl.style.transform = 'translateX(-50%) translate(' + (cx * 20).toFixed(1) + 'px,' + (y * 0.06 + cy * 10).toFixed(1) + 'px)';
    if (glowEl) glowEl.style.transform = 'translate(-50%,-50%) translate(' + (cx * 34).toFixed(1) + 'px,' + (cy * 24).toFixed(1) + 'px)';

    const skillsPortrait = $('skillsPortrait');
    if (skillsPortrait) {
      if (mob) {
        skillsPortrait.style.transform = '';
      } else {
        const r = skillsPortrait.getBoundingClientRect();
        const prog = (window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight;
        skillsPortrait.style.transform = 'translateX(-50%) translateY(' + (reduced ? 0 : prog * 34).toFixed(1) + 'px)';
      }
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ---- pointer-driven carousel velocity ---- */
  viewport.addEventListener('mousemove', (e) => {
    const r = viewport.getBoundingClientRect();
    const rel = (e.clientX - r.left) / r.width - 0.5;
    const dead = Math.abs(rel) < 0.07 ? 0 : rel;
    vel = reduced ? 0 : dead * 15;
  });
  viewport.addEventListener('mouseleave', () => { vel = 0; });

  viewport.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      target = null;
      offset += e.deltaX;
    }
  }, { passive: false });

  viewport.addEventListener('pointerdown', (e) => {
    dragging = true;
    target = null;
    startX = e.clientX;
    startOffset = offset;
    viewport.classList.add('dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    moved = Math.abs(e.clientX - startX) > 6;
    offset = startOffset - (e.clientX - startX);
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    viewport.classList.remove('dragging');
    setTimeout(() => { moved = false; }, 60);
  });

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX / window.innerWidth - 0.5;
    my = e.clientY / window.innerHeight - 0.5;
  });

  let inProjects = false;
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { close(); return; }
    if (isOpen() || !inProjects) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
  });

  $('btnPrev').addEventListener('click', () => step(-1));
  $('btnNext').addEventListener('click', () => step(1));
  $('btnAbout').addEventListener('click', () => open(focus));

  /* ================= nav highlight + skills draw-in (IntersectionObserver) ================= */
  const navLinks = Array.from($('mainNav').children);
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const id = en.target.id;
      inProjects = id === 'projects';
      navLinks.forEach(a => { a.style.color = a.getAttribute('data-nav') === id ? '#F5EFE6' : '#8B8B8B'; });
    });
  }, { threshold: 0.35 });
  document.querySelectorAll('section[id]').forEach(s => io.observe(s));

  const curve1 = $('curve1'), curve2 = $('curve2');
  const io2 = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        if (curve1) curve1.style.strokeDashoffset = '0';
        if (curve2) curve2.style.strokeDashoffset = '0';
        io2.disconnect();
      }
    });
  }, { threshold: 0.25 });
  const skillsSection = document.getElementById('skills');
  if (skillsSection) io2.observe(skillsSection);

  /* ================= experience hover-expand row ================= */
  const expCards = Array.from(expRow.children);

  /* On mobile every card is stacked and fully open (CSS), so all inline
     sizing written by the desktop hover behaviour must be cleared. */
  function clearExpand() {
    expCards.forEach((el) => {
      el.style.flex = '';
      el.style.borderColor = '';
      el.style.boxShadow = '';
      const b = el.querySelector('.bullets');
      if (b) { b.style.maxHeight = ''; b.style.opacity = ''; b.style.marginTop = ''; }
    });
  }

  function expand(active) {
    if (isMobile()) { clearExpand(); return; }
    expCards.forEach((el, j) => {
      const on = j === active;
      el.style.flex = on ? '2.5 1 0%' : '0.85 1 0%';
      el.style.borderColor = on ? 'rgba(255,69,0,0.38)' : 'rgba(255,255,255,0.09)';
      el.style.boxShadow = on ? '0 30px 80px rgba(0,0,0,0.55)' : 'none';
      const b = el.querySelector('.bullets');
      if (b) {
        b.style.maxHeight = on ? '260px' : '0px';
        b.style.opacity = on ? '1' : '0';
        b.style.marginTop = on ? '18px' : '0px';
      }
    });
  }
  if (expCards.length >= 1) {
    expCards.forEach((el, i) => {
      el.addEventListener('mouseenter', () => expand(i));
      el.addEventListener('focus', () => expand(i));
    });
    expRow.addEventListener('mouseleave', () => expand(0));
    expand(0);
  }

  /* ================= skill card hover/focus expand (kept for keyboard users too) ================= */
  const skillCardEls = Array.from(skillCardsWrap.children);
  skillCardEls.forEach((card) => {
    const desc = card.querySelector('.desc');
    const showIt = () => { if (isMobile()) return; desc.style.maxHeight = '90px'; desc.style.opacity = '1'; desc.style.marginTop = '10px'; };
    const hideIt = () => { if (isMobile()) return; desc.style.maxHeight = '0px'; desc.style.opacity = '0'; desc.style.marginTop = '0px'; };
    card.addEventListener('mouseenter', showIt);
    card.addEventListener('mouseleave', hideIt);
    card.addEventListener('focus', showIt);
    card.addEventListener('blur', hideIt);
  });
  function clearSkillInline() {
    skillCardEls.forEach((card) => {
      const desc = card.querySelector('.desc');
      if (desc) { desc.style.maxHeight = ''; desc.style.opacity = ''; desc.style.marginTop = ''; }
    });
  }

  /* Re-settle both layouts whenever the viewport crosses the breakpoint
     (rotation, window resize, desktop <-> mobile emulation). */
  let wasMobile = isMobile();
  if (wasMobile) { clearExpand(); clearSkillInline(); }
  window.addEventListener('resize', () => {
    const nowMobile = isMobile();
    if (nowMobile === wasMobile) return;
    wasMobile = nowMobile;
    clearSkillInline();
    if (nowMobile) clearExpand(); else expand(0);
  });

  /* ================= project detail modal ================= */
  const overlay = $('detailOverlay');
  const modal = $('detailModal');
  let openIndex = null;

  function isOpen() { return openIndex != null; }

  function open(i) {
    if (moved) return;
    openIndex = i;
    const p = projects[i];
    $('detailImg').src = p.img;
    $('detailImg').alt = p.name;
    $('detailNum').textContent = p.num + ' — Project';
    $('detailName').textContent = p.name;
    $('detailOverview').textContent = p.overview;
    $('detailProblem').textContent = p.problem;
    $('detailArchitecture').textContent = p.architecture;
    $('detailFeatures').innerHTML = p.features.map(f => '<li>' + escapeHtml(f) + '</li>').join('');
    $('detailResponsibilities').textContent = p.responsibilities;
    $('detailStack').innerHTML = p.fullStack.map(t => '<span>' + escapeHtml(t) + '</span>').join('');
    $('detailCode').href = p.code;
    $('detailLive').href = p.live;
    $('detailNote').textContent = p.note || '';
    overlay.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function close() {
    openIndex = null;
    overlay.hidden = true;
    document.body.style.overflow = '';
  }
  overlay.addEventListener('click', close);
  modal.addEventListener('click', (e) => e.stopPropagation());
  $('detailClose').addEventListener('click', close);

})();
