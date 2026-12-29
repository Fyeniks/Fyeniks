(() => {
  'use strict';
  const KEY = 'fyeniks_studio_draft_v4';
  const BASE = window.SITE?.portfolio?.items || [];
  const DEFAULT_HERO = {
    headline: "Let's expand your",
    accent: 'digital footprint.',
    about:
      'I’m a freelance video editor focused on VTubers, streamers, and online creators. I’m also a web developer, motion designer and aspiring illustrator with a passion for gaming, programming and music.',
  };
  const $ = (query) => document.querySelector(query);
  const initial = () => ({ items: [], added: [], featured: [0, 1, 0, 5, 6], hero: { ...DEFAULT_HERO } });
  const clone = (object) => JSON.parse(JSON.stringify(object));
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch (_) {}
  let draft =
    saved && typeof saved === 'object'
      ? saved
      : window.FYENIKS_EDIT_DATA && typeof window.FYENIKS_EDIT_DATA === 'object'
        ? clone(window.FYENIKS_EDIT_DATA)
        : initial();
  if (!Array.isArray(draft.items)) draft.items = [];
  if (!Array.isArray(draft.added)) draft.added = [];
  if (!draft.workflowImages || typeof draft.workflowImages !== 'object') draft.workflowImages = {};
  if (!Array.isArray(draft.featured)) draft.featured = initial().featured;
  if (!draft.hero || typeof draft.hero !== 'object') draft.hero = { ...DEFAULT_HERO };
  if (window.SITE.brand.previousBios.includes(draft.hero.about)) draft.hero.about = DEFAULT_HERO.about;
  let selection = null;
  let uploadImage = '';
  const text = (s) => String(s ?? '');
  function youtubeId(value) {
    const input = text(value).trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(input)) return input;
    try {
      const url = new URL(input);
      const host = url.hostname.replace(/^www\./, '');
      if (host === 'youtu.be') return url.pathname.slice(1).split('/')[0];
      if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
        if (url.pathname.startsWith('/shorts/') || url.pathname.startsWith('/embed/'))
          return url.pathname.split('/')[2];
        return url.searchParams.get('v') || '';
      }
    } catch (_) {}
    return '';
  }
  function validImageUrl(url) {
    const value = text(url).trim();
    if (!value) return '';
    if (/^data:image\/(png|jpeg|webp);base64,/i.test(value)) return value;
    if (/^https:\/\//i.test(value) || /^(assets|uploads)\/[\w./-]+$/i.test(value)) return value;
    return '';
  }
  const changeFor = (i) => (BASE[i]?.quickId ? draft.quick?.[BASE[i].quickId] : draft.items[i]);
  function allItems() {
    return BASE.map((item, i) => ({ ...item, ...(changeFor(i) || {}), __index: i, __added: false })).concat(
      draft.added.map((item, i) => ({ ...item, __index: i, __added: true }))
    );
  }
  const imageFor = (item) =>
    validImageUrl(item.image) ||
    (item.youtubeId
      ? `https://img.youtube.com/vi/${encodeURIComponent(item.youtubeId)}/hqdefault.jpg`
      : 'assets/avatar.png');
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(draft));
      notify('Saved locally. Export when you want to publish.');
    } catch (e) {
      notify('Browser storage is full. Export your changes, or try smaller images.', true);
    }
  }
  let announceTimer;
  function notify(message, isError = false) {
    const el = $('#editor-alert');
    el.textContent = message;
    el.className = isError ? 'editor-alert error' : 'editor-alert';
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      el.textContent = '';
      el.className = '';
    }, 5800);
  }
  function projectButton(item) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'editor-project';
    const thumb = document.createElement('span');
    thumb.className = 'editor-project-image';
    const img = document.createElement('img');
    img.src = imageFor(item);
    img.alt = '';
    img.loading = 'lazy';
    img.onerror = () => {
      img.src = 'assets/avatar.png';
    };
    thumb.append(img);
    const copy = document.createElement('span');
    copy.className = 'editor-project-info';
    const title = document.createElement('strong');
    title.textContent = item.title || 'Untitled project';
    const detail = document.createElement('small');
    detail.textContent =
      (item.creator || 'No creator') +
      ' · ' +
      ((item.projectType || '') === 'commission'
        ? 'Commission'
        : (item.projectType || '') === 'fan'
          ? 'Fan edit'
          : item.section || 'shorts') +
      ' · ' +
      (item.showOnPortfolio === false ? 'Hidden' : 'Visible');
    copy.append(title, detail);
    const icon = document.createElement('b');
    icon.textContent = 'Edit ↗';
    button.append(thumb, copy, icon);
    button.addEventListener('click', () => editProject(item.__index, item.__added));
    return button;
  }
  function renderProjects() {
    const list = $('#project-list');
    list.replaceChildren();
    const projects = allItems().filter(
      (item) =>
        item.section !== 'web-development' &&
        (item.__added || (item.title && (item.youtubeId || item.image || item.url)))
    );
    projects.forEach((item) => list.append(projectButton(item)));
    if (!projects.length) list.textContent = 'No projects yet. Add the first one!';
  }
  function showPreview(src) {
    $('#image-preview').src = src || 'assets/avatar.png';
  }
  function editProject(index, added = false) {
    selection = { index, added };
    const item = added ? draft.added[index] : { ...BASE[index], ...(changeFor(index) || {}) };
    $('#project-form').hidden = false;
    $('#project-form-title').textContent = added ? 'Edit added project' : 'Edit project';
    $('#edit-title').value = item.title || '';
    $('#edit-creator').value = item.creator || '';
    $('#edit-creator-url').value = item.twitchUrl || '';
    $('#edit-project-type').value =
      item.projectType ||
      (item.commissioned === true ? 'commission' : item.commissioned === false ? 'fan' : 'none');
    const stats = window.VIDEO_DATA[item.youtubeId];
    $('#edit-views').value = item.views ?? stats?.views ?? '';
    $('#edit-views').dataset.date = item.viewsDate || stats?.date || '';
    $('#edit-video').value = item.youtubeId || '';
    $('#edit-url').value = item.url || '';
    $('#edit-description').value = item.description || '';
    $('#edit-image').value = (item.image || '').startsWith('data:') ? '' : item.image || '';
    $('#edit-section').value = item.section || 'shorts';
    $('#edit-format').value = item.youtubeFormat || (item.section === 'long-form' ? 'video' : 'short');
    $('#edit-own-thumb').value =
      item.thumbnailByFyeniks === true || item.section === 'thumbnails'
        ? item.thumbnailStyle === 'Custom'
          ? 'Custom'
          : 'Simple'
        : '';
    $('#edit-visible').checked = item.showOnPortfolio !== false;
    $('#delete-project').hidden = !added;
    uploadImage = validImageUrl(item.image) || '';
    showPreview(imageFor(item));
    $('#project-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function closeProject() {
    selection = null;
    $('#project-form').hidden = true;
    $('#image-upload').value = '';
  }
  $('#quick-add').onclick = async () => {
    const input = $('#quick-input'),
      out = $('#quick-result'),
      btn = $('#quick-add');
    const { projects, errors } = window.FYQuick.parse(input.value, allItems());
    if (!projects.length) {
      out.textContent = errors.join(' ') || 'Paste a link first.';
      return;
    }
    btn.disabled = input.disabled = true;
    out.textContent = 'Getting video details…';
    await Promise.all(projects.map(window.FYQuick.enrich));
    btn.disabled = input.disabled = false;
    const before = draft.added.length;
    draft.added.push(...projects);
    try {
      localStorage.setItem(KEY, JSON.stringify(draft));
    } catch {
      draft.added.length = before;
      out.textContent = 'Unable to save. Check browser storage.';
      return;
    }
    renderProjects();
    renderFeatured();
    input.value = input.value
      .split(/\r?\n/)
      .filter((_, i) => errors.some((e) => e.startsWith('Line ' + (i + 1) + ' ')))
      .join('\n');
    out.textContent = 'Added ' + projects.length + '. Export changes to publish. ' + errors.join(' ');
  };
  $('#add-project').addEventListener('click', () => {
    draft.added.push({
      title: 'New project',
      creator: '@Creator',
      twitchUrl: '',
      projectType: 'fan',
      youtubeId: '',
      section: 'shorts',
      mediaType: 'youtube',
      youtubeFormat: 'short',
      showOnPortfolio: true,
    });
    const index = draft.added.length - 1;
    save();
    renderProjects();
    editProject(index, true);
  });
  $('#cancel-edit').addEventListener('click', closeProject);
  $('#delete-project').addEventListener('click', () => {
    if (!selection?.added) return;
    if (!confirm('Delete this new project from the draft?')) return;
    const offset = BASE.length + selection.index;
    draft.added.splice(selection.index, 1);
    draft.featured = draft.featured.map((n) => (n === offset ? 0 : n > offset ? n - 1 : n));
    save();
    renderProjects();
    renderFeatured();
    closeProject();
  });
  $('#save-project').addEventListener('click', () => {
    if (!selection) return;
    const title = $('#edit-title').value.trim(),
      creator = $('#edit-creator').value.trim(),
      id = youtubeId($('#edit-video').value);
    if (!title) {
      notify('Enter a project title.', true);
      return;
    }
    if ($('#edit-video').value.trim() && !id) {
      notify('Paste a valid YouTube URL or 11-character video ID.', true);
      return;
    }
    const urlInput = $('#edit-image').value.trim();
    const url = validImageUrl(urlInput);
    if (urlInput && !url) {
      notify('Thumbnail URL must start with https:// or be a relative path in assets/ or uploads/.', true);
      return;
    }
    const creatorUrlInput = $('#edit-creator-url').value.trim();
    const creatorUrlOk =
      !creatorUrlInput || /^https:\/\/(?:www\.)?twitch\.tv\/[A-Za-z0-9_]{1,25}\/?$/i.test(creatorUrlInput);
    if (!creatorUrlOk) {
      notify('Use a Twitch URL such as https://www.twitch.tv/ironmouse (or leave it blank).', true);
      return;
    }
    const projectUrl = $('#edit-url').value.trim();
    if (projectUrl) {
      try {
        const u = new URL(projectUrl);
        if (u.protocol !== 'https:' || !u.hostname) throw Error('Invalid HTTPS website URL');
      } catch (_) {
        notify('Enter a valid https:// website URL.', true);
        return;
      }
    }
    const projectType = $('#edit-project-type').value;
    const original = selection.added ? draft.added[selection.index] : BASE[selection.index];
    const image = uploadImage || url;
    const views = $('#edit-views').value;
    if (views !== '' && (!Number.isSafeInteger(Number(views)) || Number(views) < 0)) {
      notify('Use a whole number of views.', true);
      return;
    }
    const viewsDate = $('#edit-views').dataset.date || new Date().toISOString().slice(0, 10);
    const next = {
      quickTitle: false,
      quickCreator: false,
      thumbnailByFyeniks: !!$('#edit-own-thumb').value,
      thumbnailStyle: $('#edit-own-thumb').value,
      title,
      creator,
      views,
      viewsDate,
      twitchUrl: creatorUrlInput,
      projectType,
      commissioned: projectType === 'commission',
      youtubeId: id,
      section: $('#edit-section').value,
      youtubeFormat: $('#edit-format').value,
      showOnPortfolio: $('#edit-visible').checked,
      mediaType: id ? 'youtube' : image ? 'image' : 'website',
      image,
      url: projectUrl,
      description: $('#edit-description').value.trim().slice(0, 250),
    };
    if (selection.added) {
      draft.added[selection.index] = { ...original, ...next };
    } else if (original.quickId) {
      draft.quick ??= {};
      draft.quick[original.quickId] = next;
    } else draft.items[selection.index] = next;
    save();
    renderProjects();
    renderFeatured();
    closeProject();
  });
  $('#edit-image').addEventListener('input', () => {
    const url = validImageUrl($('#edit-image').value);
    if (url) {
      uploadImage = '';
      showPreview(url);
    }
  });
  $('#reset-image').addEventListener('click', () => {
    uploadImage = '';
    $('#edit-image').value = '';
    const id = youtubeId($('#edit-video').value);
    showPreview(id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : 'assets/avatar.png');
  });
  $('#edit-section').addEventListener('change', () => {
    if ($('#edit-section').value === 'long-form') $('#edit-format').value = 'video';
    else if ($('#edit-section').value === 'shorts') $('#edit-format').value = 'short';
  });
  $('#edit-views').oninput = () => {
    $('#edit-views').dataset.date = '';
  };
  $('#edit-video').addEventListener('change', () => {
    const stats = window.VIDEO_DATA[youtubeId($('#edit-video').value)];
    $('#edit-views').value = stats?.views ?? '';
    $('#edit-views').dataset.date = stats?.date || '';
    const raw = $('#edit-video').value.trim();
    if (/youtube\.com\/shorts\//i.test(raw)) $('#edit-format').value = 'short';
    else if (/youtube\.com\/(watch|embed)\b|youtu\.be\//i.test(raw)) $('#edit-format').value = 'video';
    if (!uploadImage && !$('#edit-image').value.trim()) {
      const id = youtubeId($('#edit-video').value);
      if (id) showPreview(`https://img.youtube.com/vi/${id}/hqdefault.jpg`);
    }
  });
  $('#image-upload').addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      notify('Choose a JPG, PNG or WebP image.', true);
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      notify('Choose an image smaller than 15 MB.', true);
      return;
    }
    try {
      const data = await new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(file);
        img.onload = () => {
          const max = 1200,
            scale = Math.min(1, max / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
          const result = canvas.toDataURL('image/webp', 0.76);
          URL.revokeObjectURL(url);
          resolve(result);
        };
        img.onerror = () => {
          URL.revokeObjectURL(url);
          reject(new Error('Image could not be read'));
        };
        img.src = url;
      });
      uploadImage = data;
      $('#edit-image').value = '';
      showPreview(data);
      notify('Thumbnail ready. Click Save project to keep it.');
    } catch (e) {
      notify('Could not process that image.', true);
    }
  });
  function renderFeatured() {
    const host = $('#featured-selects');
    host.replaceChildren();
    const items = allItems().filter(
      (i) => i.section === 'shorts' && i.youtubeId && !i.demo && i.showOnPortfolio !== false
    );
    const card = document.createElement('div');
    card.className = 'editor-featured-card';
    const title = document.createElement('label');
    title.htmlFor = 'favourite-short';
    title.textContent = '♥ Favourite';
    const select = document.createElement('select');
    select.id = title.htmlFor;
    select.add(new Option('Hide Favourite', ''));
    items.forEach((item) =>
      select.add(new Option([item.creator, item.title].filter(Boolean).join(' · '), item.youtubeId))
    );
    select.value = draft.favouriteId ?? window.SITE.portfolio.favouriteId ?? '';
    if (select.selectedIndex < 0) select.value = '';
    const img = document.createElement('img');
    function preview() {
      const item = items.find((i) => i.youtubeId === select.value);
      img.hidden = !item;
      if (item) {
        img.src = item.image || window.VIDEO_DATA[item.youtubeId]?.thumbnail || imageFor(item);
        img.alt = item.title;
        img.style.cssText = 'display:block;width:112px;height:199px;object-fit:cover';
      } else img.style.display = 'none';
    }
    select.addEventListener('change', () => {
      draft.favouriteId = select.value;
      save();
      preview();
    });
    card.append(title, img, select);
    host.append(card);
    preview();
    $('#hero-headline').value = draft.hero.headline ?? DEFAULT_HERO.headline;
    $('#hero-accent').value = draft.hero.accent ?? DEFAULT_HERO.accent;
    $('#hero-about').value = draft.hero.about ?? DEFAULT_HERO.about;
  }
  function renderWorkflowImages() {
    document.querySelectorAll('[data-workflow-preview]').forEach((img) => {
      const url = draft.workflowImages?.[img.dataset.workflowPreview] || '';
      img.hidden = !url;
      if (url) img.src = url;
    });
  }
  document.querySelectorAll('[data-workflow-upload]').forEach((input) =>
    input.addEventListener('change', async () => {
      const file = input.files?.[0];
      if (!file) return;
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 15 * 1024 * 1024) {
        notify('Choose a JPG, PNG or WebP image under 15 MB.', true);
        return;
      }
      try {
        const encoded = await new Promise((resolve, reject) => {
          const image = new Image(),
            url = URL.createObjectURL(file);
          image.onload = () => {
            const scale = Math.min(1, 1400 / Math.max(image.width, image.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));
            canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
            URL.revokeObjectURL(url);
            resolve(canvas.toDataURL('image/webp', 0.72));
          };
          image.onerror = () => {
            URL.revokeObjectURL(url);
            reject(Error('Unable to decode image'));
          };
          image.src = url;
        });
        draft.workflowImages[input.dataset.workflowUpload] = encoded;
        save();
        renderWorkflowImages();
        notify('Screenshot saved. Export changes to publish it.');
      } catch (_) {
        notify('Screenshot processing failed.', true);
      }
      input.value = '';
    })
  );
  $('#clear-workflow').addEventListener('click', () => {
    draft.workflowImages = {};
    save();
    renderWorkflowImages();
  });
  $('#save-home').addEventListener('click', () => {
    draft.hero = {
      headline: $('#hero-headline').value.trim().slice(0, 75),
      accent: $('#hero-accent').value.trim().slice(0, 75),
      about: $('#hero-about').value.trim().slice(0, 600),
    };
    save();
  });
  function download(name, contents, type) {
    const blob = new Blob([contents], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = name;
    a.href = url;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  function exportSite() {
    const json = JSON.stringify(draft, null, 2)
      .replace(/</g, '\\u003c')
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
    download(
      'site-overrides.js',
      '// Published content exported from the Fyeniks editor.\nwindow.FYENIKS_EDIT_DATA = ' + json + ';\n',
      'text/javascript'
    );
    notify('Exported site-overrides.js. Upload it beside index.html to publish your changes.');
  }
  $('#export').addEventListener('click', exportSite);
  $('#export-bottom').addEventListener('click', exportSite);
  $('#backup').addEventListener('click', () =>
    download('fyeniks-backup.json', JSON.stringify(draft, null, 2), 'application/json')
  );
  $('#import').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 8 * 1024 * 1024) throw Error('File too large');
      const val = JSON.parse(await file.text());
      if (!val || !Array.isArray(val.items) || !Array.isArray(val.added) || !Array.isArray(val.featured))
        throw Error('Invalid backup');
      draft = val;
      save();
      renderProjects();
      renderFeatured();
      closeProject();
      notify('Backup imported.');
    } catch (_) {
      notify('Could not import this backup.', true);
    }
    e.target.value = '';
  });
  $('#reset').addEventListener('click', () => {
    if (!confirm('Clear local edits and return to the published content?')) return;
    localStorage.removeItem(KEY);
    draft = window.FYENIKS_EDIT_DATA ? clone(window.FYENIKS_EDIT_DATA) : initial();
    renderProjects();
    renderFeatured();
    closeProject();
    notify('Local preview was reset. Refresh public pages to see published content.');
  });
  document.querySelectorAll('[data-tab]').forEach((tab) =>
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-tab]').forEach((el) => el.classList.toggle('is-active', el === tab));
      document
        .querySelectorAll('.editor-pane')
        .forEach((el) => (el.hidden = el.id !== 'pane-' + tab.dataset.tab));
      if (tab.dataset.tab === 'home') {
        renderFeatured();
        renderWorkflowImages();
      }
    })
  );
  renderProjects();
  renderFeatured();
  renderWorkflowImages();
})();
