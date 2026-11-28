/* ==========================================================================
   admin.js — hardcoded-password-gated content editor.
   No backend: all edits are written to localStorage (STORE_KEY in data.js),
   which the public site (index.html / js/main.js) reads on load.
   ========================================================================== */

(function () {
  'use strict';

  const SESSION_KEY = 'vdp_admin_session_v2';
  let state = loadData();

  const $ = (id) => document.getElementById(id);
  const loginScreen = $('loginScreen');
  const adminScreen = $('adminScreen');

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function isLoggedIn() { return sessionStorage.getItem(SESSION_KEY) === '1'; }
  function setLoggedIn() { sessionStorage.setItem(SESSION_KEY, '1'); }
  function clearLoggedIn() { sessionStorage.removeItem(SESSION_KEY); }

  function enterAdmin() {
    loginScreen.style.display = 'none';
    adminScreen.style.display = 'block';
    renderAll();
  }

  if (isLoggedIn()) enterAdmin();

  $('loginBtn').addEventListener('click', doLogin);
  $('pwInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') doLogin(); });
  function doLogin() {
    const val = $('pwInput').value;
    if (!getAdminPassword()) {
      // First visit in this browser: the typed password becomes the admin password.
      if (val.length < 8) {
        $('loginError').textContent = 'First sign-in: choose a password of at least 8 characters.';
        $('loginError').style.display = 'block';
        return;
      }
      setAdminPassword(val);
    }
    if (val === getAdminPassword()) {
      setLoggedIn();
      $('loginError').style.display = 'none';
      enterAdmin();
    } else {
      $('loginError').textContent = 'Incorrect password.';
      $('loginError').style.display = 'block';
    }
  }

  $('logoutBtn').addEventListener('click', (e) => {
    e.preventDefault();
    clearLoggedIn();
    location.reload();
  });

  /* ---------------- tabs ---------------- */
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      $('tab-' + btn.getAttribute('data-tab')).classList.add('active');
    });
  });

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function csv(arr) { return (arr || []).join(', '); }
  function splitCsv(str) { return String(str || '').split(',').map(s => s.trim()).filter(Boolean); }
  function splitLines(str) { return String(str || '').split('\n').map(s => s.trim()).filter(Boolean); }

  function persist() { saveData(state); }

  /* ---------------- render everything ---------------- */
  function renderAll() {
    renderProjects();
    renderExperience();
    renderSkills();
  }

  /* ===== Projects ===== */
  function renderProjects() {
    const wrap = $('projectList');
    wrap.innerHTML = '';
    if (!state.projects.length) {
      wrap.innerHTML = '<p style="color:#8B8B8B;font-size:13px;">No projects yet.</p>';
      return;
    }
    state.projects.forEach((p, i) => {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML =
        '<div class="item-head"><strong>' + escapeHtml(p.num) + ' — ' + escapeHtml(p.name) + '</strong>' +
        '<div class="item-actions">' +
        '<button class="secondary" data-act="edit" data-i="' + i + '">Edit</button>' +
        '<button class="danger" data-act="del" data-i="' + i + '">Delete</button>' +
        '</div></div>' +
        '<div style="font-size:12.5px;color:#8B8B8B;">' + escapeHtml(csv(p.stack)) + '</div>';
      wrap.appendChild(card);
    });
    wrap.querySelectorAll('[data-act="del"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-i'));
        if (!confirm('Delete "' + state.projects[i].name + '"?')) return;
        state.projects.splice(i, 1);
        renumber(state.projects);
        persist(); renderProjects();
        showToast('Project deleted.');
      });
    });
    wrap.querySelectorAll('[data-act="edit"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-i'));
        fillProjectForm(state.projects[i]);
        editingProjectIndex = i;
        $('projectForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  function renumber(list) {
    list.forEach((item, i) => { item.num = String(i + 1).padStart(2, '0'); });
  }

  function fillProjectForm(p) {
    $('p_name').value = p.name || '';
    $('p_img').value = p.img || '';
    $('p_code').value = p.code || '';
    $('p_live').value = p.live || '';
    $('p_stack').value = csv(p.stack);
    $('p_fullstack').value = csv(p.fullStack);
    $('p_overview').value = p.overview || '';
    $('p_problem').value = p.problem || '';
    $('p_architecture').value = p.architecture || '';
    $('p_features').value = (p.features || []).join('\n');
    $('p_responsibilities').value = p.responsibilities || '';
    $('p_note').value = p.note || '';
  }
  function clearProjectForm() { fillProjectForm({}); editingProjectIndex = null; }

  let editingProjectIndex = null;
  $('projectForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const entry = {
      num: '00',
      name: $('p_name').value.trim(),
      img: $('p_img').value.trim(),
      code: $('p_code').value.trim(),
      live: $('p_live').value.trim(),
      stack: splitCsv($('p_stack').value),
      fullStack: splitCsv($('p_fullstack').value),
      overview: $('p_overview').value.trim(),
      problem: $('p_problem').value.trim(),
      architecture: $('p_architecture').value.trim(),
      features: splitLines($('p_features').value),
      responsibilities: $('p_responsibilities').value.trim(),
      note: $('p_note').value.trim()
    };
    if (!entry.name || !entry.img) { showToast('Name and image are required.'); return; }
    if (editingProjectIndex != null) {
      state.projects[editingProjectIndex] = entry;
      showToast('Project updated.');
    } else {
      state.projects.push(entry);
      showToast('Project added.');
    }
    renumber(state.projects);
    persist();
    clearProjectForm();
    renderProjects();
  });

  /* ===== Experience ===== */
  function renderExperience() {
    const wrap = $('experienceList');
    wrap.innerHTML = '';
    if (!state.experience.length) {
      wrap.innerHTML = '<p style="color:#8B8B8B;font-size:13px;">No experience entries yet.</p>';
      return;
    }
    state.experience.forEach((e, i) => {
      const card = document.createElement('div');
      card.className = 'item-card';
      card.innerHTML =
        '<div class="item-head"><strong>' + escapeHtml(e.num) + ' — ' + escapeHtml(e.role) + '</strong>' +
        '<div class="item-actions">' +
        '<button class="secondary" data-act="edit" data-i="' + i + '">Edit</button>' +
        '<button class="danger" data-act="del" data-i="' + i + '">Delete</button>' +
        '</div></div>' +
        '<div style="font-size:12.5px;color:#8B8B8B;">' + escapeHtml(e.org) + ' · ' + escapeHtml(e.meta || '') + '</div>';
      wrap.appendChild(card);
    });
    wrap.querySelectorAll('[data-act="del"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-i'));
        if (!confirm('Delete "' + state.experience[i].role + '"?')) return;
        state.experience.splice(i, 1);
        renumber(state.experience);
        persist(); renderExperience();
        showToast('Experience entry deleted.');
      });
    });
    wrap.querySelectorAll('[data-act="edit"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const i = Number(btn.getAttribute('data-i'));
        fillExperienceForm(state.experience[i]);
        editingExperienceIndex = i;
        $('experienceForm').scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }

  function fillExperienceForm(e) {
    $('e_role').value = e.role || '';
    $('e_org').value = e.org || '';
    $('e_meta').value = e.meta || '';
    $('e_imagenote').value = e.imageNote || '';
    $('e_points').value = (e.points || []).join('\n');
  }
  function clearExperienceForm() { fillExperienceForm({}); editingExperienceIndex = null; }

  let editingExperienceIndex = null;
  $('experienceForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const entry = {
      num: '00',
      role: $('e_role').value.trim(),
      org: $('e_org').value.trim(),
      meta: $('e_meta').value.trim(),
      imageNote: $('e_imagenote').value.trim(),
      points: splitLines($('e_points').value)
    };
    if (!entry.role || !entry.org) { showToast('Role and organization are required.'); return; }
    if (editingExperienceIndex != null) {
      state.experience[editingExperienceIndex] = entry;
      showToast('Experience entry updated.');
    } else {
      state.experience.push(entry);
      showToast('Experience entry added.');
    }
    renumber(state.experience);
    persist();
    clearExperienceForm();
    renderExperience();
  });

  /* ===== Skills (fixed 5 slots) ===== */
  function renderSkills() {
    const wrap = $('skillList');
    wrap.innerHTML = '';
    while (state.skills.length < 5) state.skills.push({ title: '', desc: '' });
    state.skills.slice(0, 5).forEach((s, i) => {
      const row = document.createElement('div');
      row.className = 'field-row';
      row.style.marginBottom = '10px';
      row.innerHTML =
        '<div class="field"><label>Slot ' + (i + 1) + ' — Title</label><input type="text" data-skill-title="' + i + '" value="' + escapeHtml(s.title) + '"></div>' +
        '<div class="field" style="flex:2 1 320px;"><label>Slot ' + (i + 1) + ' — Description</label><input type="text" data-skill-desc="' + i + '" value="' + escapeHtml(s.desc) + '"></div>';
      wrap.appendChild(row);
    });
  }
  $('saveSkillsBtn').addEventListener('click', () => {
    for (let i = 0; i < 5; i++) {
      const t = document.querySelector('[data-skill-title="' + i + '"]');
      const d = document.querySelector('[data-skill-desc="' + i + '"]');
      state.skills[i] = { title: t.value.trim(), desc: d.value.trim() };
    }
    persist();
    showToast('Skills saved.');
  });

  /* ===== Settings ===== */
  $('savePasswordBtn').addEventListener('click', () => {
    const val = $('newPassword').value;
    if (!val || val.length < 4) { showToast('Password must be at least 4 characters.'); return; }
    setAdminPassword(val);
    $('newPassword').value = '';
    showToast('Password updated.');
  });

  $('resetBtn').addEventListener('click', () => {
    if (!confirm('This discards every edit made through this panel. Continue?')) return;
    resetData();
    state = loadData();
    renderAll();
    showToast('Content reset to the original design.');
  });

})();
