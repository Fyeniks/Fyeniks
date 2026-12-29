/* Zmiany z edytora */
(function () {
  'use strict';
  const site = window.SITE;
  if (!site) return;
  const KEY = 'fyeniks_studio_draft_v4';
  let draft = window.FYENIKS_EDIT_DATA;
  try {
    const local = window.localStorage.getItem(KEY);
    if (local) draft = JSON.parse(local);
  } catch (_) {}
  window.FYENIKS_ACTIVE_EDIT_DATA = draft || null;
  const text = (v) => String(v ?? '').slice(0, 600);
  const safeUrl = (v) => {
    const u = String(v || '').trim();
    return /^data:image\/(?:png|jpeg|webp);base64,/i.test(u) ||
      /^https:\/\//i.test(u) ||
      /^(?:assets|uploads)\/[\w./-]+$/i.test(u)
      ? u
      : '';
  };
  const originals = Array.isArray(site.portfolio?.items) ? site.portfolio.items : [];
  const items = originals.map((base, i) => {
    const change = base.quickId
      ? draft?.quick?.[base.quickId]
      : Array.isArray(draft?.items)
        ? draft.items[i]
        : null;
    if (!change || typeof change !== 'object') return base;
    const item = { ...base, quickTitle: false, quickCreator: false };
    for (const key of [
      'views',
      'viewsDate',
      'title',
      'creator',
      'youtubeId',
      'section',
      'image',
      'url',
      'description',
      'mediaType',
      'youtubeFormat',
      'creatorUrl',
      'twitchUrl',
      'projectType',
      'thumbnailStyle',
    ]) {
      if (typeof change[key] === 'string')
        item[key] = ['image', 'url', 'creatorUrl', 'twitchUrl'].includes(key)
          ? safeUrl(change[key])
          : text(change[key]);
    }
    if (typeof change.thumbnailByFyeniks === 'boolean') item.thumbnailByFyeniks = change.thumbnailByFyeniks;
    if (typeof change.showOnPortfolio === 'boolean') item.showOnPortfolio = change.showOnPortfolio;
    if (typeof change.commissioned === 'boolean') item.commissioned = change.commissioned;
    return item;
  });
  if (Array.isArray(draft?.added))
    for (const item of draft.added) {
      if (!item || typeof item !== 'object') continue;
      if (item.youtubeId && items.some((i) => i.quickId && i.youtubeId === item.youtubeId)) continue;
      items.push({
        quickTitle: item.quickTitle === true,
        quickCreator: item.quickCreator === true,
        thumbnailByFyeniks: item.thumbnailByFyeniks === true,
        thumbnailStyle: item.thumbnailStyle,
        views: item.views,
        viewsDate: item.viewsDate,
        title: text(item.title),
        creator: text(item.creator),
        youtubeId: text(item.youtubeId),
        image: safeUrl(item.image),
        creatorUrl: safeUrl(item.creatorUrl),
        twitchUrl: safeUrl(item.twitchUrl),
        projectType: text(item.projectType || 'none'),
        commissioned: item.projectType === 'commission',
        section: text(item.section) || 'shorts',
        mediaType: text(item.mediaType) || 'youtube',
        url: safeUrl(item.url),
        description: text(item.description),
        youtubeFormat: text(item.youtubeFormat) || (item.section === 'long-form' ? 'video' : 'short'),
        showOnPortfolio: item.showOnPortfolio !== false,
      });
    }
  if (site.portfolio) site.portfolio.items = items;
  if (document.body?.dataset.page === 'home') {
    const heading = document.getElementById('v3-hero-title');
    if (heading && draft?.hero?.headline && draft?.hero?.accent) {
      let first = text(draft.hero.headline),
        accent = text(draft.hero.accent);
      if (
        (first === 'Your moments.' && accent === 'My edits.') ||
        (first === 'Behind' && accent === 'the edit.')
      ) {
        first = site.brand.aboutTitle;
        accent = site.brand.aboutAccent;
      }
      heading.replaceChildren(document.createTextNode(first), document.createElement('br'));
      const em = document.createElement('em');
      em.textContent = accent;
      heading.append(em);
    }
    const about = document.querySelector('.fy-about-bio');
    if (about && typeof draft?.hero?.about === 'string' && draft.hero.about.trim()) {
      if (!site.brand.previousBios.includes(draft.hero.about)) about.textContent = text(draft.hero.about);
    }
    for (const key of ['photoshop', 'premiere', 'aftereffects']) {
      const surface = document.querySelector(`[data-workflow-image="${key}"]`);
      const img = surface?.querySelector('.workflow-real-shot');
      const url = safeUrl(draft?.workflowImages?.[key]);
      if (img && url) {
        img.src = url;
        img.hidden = false;
        surface.classList.add('has-real-shot');
      }
    }
  }
})();

/* Opinie */
(() => {
  const reviews = window.REVIEWS || [];
  const root = document.getElementById('reviews');
  if (!root || !reviews.length) return;
  root.hidden = false;
  const make = (parent, tag, content = '') => {
    const el = document.createElement(tag);
    el.textContent = content;
    parent.append(el);
    return el;
  };
  async function avatar(holder, r) {
    let src = r.avatar;
    if (!src && r.twitch && /^[a-z0-9_]{1,25}$/i.test(r.twitch)) {
      try {
        const res = await fetch('https://decapi.me/twitch/avatar/' + r.twitch, {
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
        });
        if (!res.ok) return;
        const url = new URL((await res.text()).trim());
        if (url.protocol !== 'https:' || !url.hostname.endsWith('.jtvnw.net')) return;
        src = url.href;
      } catch {
        return;
      }
    }
    if (!src) return;
    const img = new Image();
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.onload = () => holder.replaceChildren(img);
    img.src = src;
  }
  for (const [index, r] of reviews.entries()) {
    const card = make(root, 'figure'),
      by = make(card, 'figcaption');
    const icon = make(by, 'span', ['•ᴗ•', 'ᵕ‿ᵕ', '•⩊•', '^ᴗ^'][index % 4]);
    icon.setAttribute('aria-hidden', 'true');
    avatar(icon, r);
    const person = make(by, 'div');
    make(person, 'strong', '@' + (r.nick || r.twitch));
    const n = Math.min(5, Math.max(0, Math.round(r.stars) || 0));
    const stars = make(person, 'div', '★'.repeat(n) + '☆'.repeat(5 - n));
    stars.setAttribute('aria-label', n + ' out of 5 stars');
    if (r.demo) make(by, 'small', 'DEMO');
    make(card, 'blockquote', '“' + r.text + '”');
  }
})();

/* Menu i portfolio */
(() => {
  const site = window.SITE,
    page = document.body.dataset.page;
  const nav = {
    work: ['Portfolio', 'index.html'],
    commission: ['Commissions', 'commission.html'],
    links: ['Links', 'links.html'],
    tos: ['T.O.S.', 'tos.html'],
    home: ['About', 'about.html'],
    contact: ['Contact', 'contact.html'],
  };
  document.body.insertAdjacentHTML(
    'afterbegin',
    `
<header class="bar"><div class="wrap">
<a class="logo" href="index.html"><img src="assets/avatar.png" alt="">Fyeniks</a>
<nav>${Object.entries(nav)
      .map(
        ([id, [label, url]]) => `<a href="${url}" ${id === page ? 'aria-current="page"' : ''}>${label}</a>`
      )
      .join('')}</nav>
<a id="hubTwitchStatus" target="_blank" rel="noopener"><span data-twitch-text>Twitch</span></a>
</div></header>`
  );
  if (page !== 'work' && page !== '404')
    document
      .querySelector('main')
      .insertAdjacentHTML(
        'afterbegin',
        `<div class="crumb"><a href="index.html">Home</a> &nbsp;/&nbsp; ${nav[page]?.[0] || '404'}</div>`
      );
  if (page === 'commission' && site.promo.enabled) {
    const promo = document.createElement('b');
    promo.textContent = site.promo.text;
    document.querySelector('.page-heading').append(promo);
  }
  if (page !== 'work') return;
  const $ = (s) => document.querySelector(s);
  const add = (el, tag, txt) => {
    const a = document.createElement(tag);
    a.textContent = txt;
    el.append(a);
    return a;
  };
  const all = site.portfolio.items;

  const originalCount = site.portfolio.originalCount ?? all.length;
  const items = [...all.slice(originalCount).reverse(), ...all.slice(0, originalCount)].filter(
    (i) =>
      i &&
      i.section !== 'web-development' &&
      i.showOnPortfolio !== false &&
      (i.youtubeId || i.image || i.url || i.videoSrc)
  );
  if (window.SHOW_DEMOS) items.push(...(window.DEMO_PROJECTS || []));
  // Galeria miniaturek korzysta z tych samych wpisów co filmy.
  const coverOf = (i) => ({
    ...i,
    thumbnailStyle: i.thumbnailStyle === 'Custom' ? 'Custom' : 'Simple',
    section: 'thumbnails',
    verticalCover: i.section === 'shorts' || i.youtubeFormat === 'short',
    image:
      i.image ||
      window.VIDEO_DATA[i.youtubeId]?.thumbnail ||
      (i.youtubeId ? 'https://i.ytimg.com/vi/' + encodeURIComponent(i.youtubeId) + '/hqdefault.jpg' : ''),
    url: i.youtubeId ? 'https://www.youtube.com/watch?v=' + encodeURIComponent(i.youtubeId) : i.url,
    youtubeId: '',
    videoSrc: '',
    views: null,
    duration: 0,
    description: '',
  });
  const assigned = new Map(
    items
      .filter((i) => ['shorts', 'long-form'].includes(i.section) && i.thumbnailByFyeniks === true)
      .map((i) => [i, coverOf(i)])
  );
  const covers = [...assigned.values()].filter((i) => i.image);
  for (let n = 0; n < items.length; n++) if (items[n].section === 'thumbnails') items[n] = coverOf(items[n]);
  items.push(...covers);
  const cats = {
    shorts: 'Shorts',
    'long-form': 'Videos',
    thumbnails: 'Thumbnails',
    'other-projects': 'Other',
  };
  const options = {
    all: 'All',
    ...Object.fromEntries(Object.entries(cats).filter(([id]) => items.some((i) => i.section === id))),
    fan: 'Fan edits',
    commission: 'Commissions',
    concept: 'Personal',
  };
  const colors = ['#5269fa', '#8752e7', '#d035ce', '#e54b51', '#d9a327', '#22998d'];
  let filter = 'all',
    kind = 'all';
  const coverFormats = new Set(),
    coverStyles = new Set();
  const dialog = $('#viewer'),
    media = $('#media'),
    search = $('input');
  const artwork = items.filter((i) => i.section === 'thumbnails');
  let gallery = [],
    activeGallery = [],
    imageIndex = -1;
  const browse = add(dialog, 'div', '');
  browse.className = 'image-browse';
  browse.hidden = true;
  const prevImage = add(browse, 'button', '←');
  const position = add(browse, 'span', '');
  const nextImage = add(browse, 'button', '→');
  position.setAttribute('aria-live', 'polite');
  prevImage.setAttribute('aria-label', 'Previous thumbnail');
  nextImage.setAttribute('aria-label', 'Next thumbnail');
  function moveImage(direction) {
    if (!dialog.open || browse.hidden) return;
    open(
      activeGallery[(imageIndex + direction + activeGallery.length) % activeGallery.length],
      activeGallery
    );
  }
  prevImage.onclick = () => moveImage(-1);
  nextImage.onclick = () => moveImage(1);
  dialog.addEventListener('keydown', (e) => {
    if (browse.hidden || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault();
    moveImage(e.key === 'ArrowRight' ? 1 : -1);
  });
  function open(i, collection = gallery) {
    const still = i.section === 'thumbnails';
    activeGallery = still ? collection : [];
    imageIndex = activeGallery.indexOf(i);
    browse.hidden = imageIndex < 0 || activeGallery.length < 2;
    position.textContent = still ? imageIndex + 1 + ' / ' + activeGallery.length : '';
    dialog.classList.toggle('image-viewer', still);
    media.replaceChildren();
    const yt = /^[\w-]{11}$/.test(i.youtubeId);
    dialog.querySelector('strong').textContent = i.title;
    const data = videoStats(i);
    $('#info').textContent = [
      i.demo ? 'DEMO' : '',
      i.creator,
      still ? i.thumbnailStyle + ' thumbnail · ' + (i.verticalCover ? '9:16' : '16:9') : typeName(i),
      data.views != null
        ? data.views.toLocaleString('en-US') +
          (i.demo ? ' demo' : ' YouTube') +
          (data.views === 1 ? ' view' : ' views') +
          (data.date ? ' · ' + data.date : '')
        : '',
    ]
      .filter(Boolean)
      .join('   /   ');
    const a = dialog.querySelector('a');
    a.href = yt ? 'https://www.youtube.com/watch?v=' + i.youtubeId : i.url || i.image;
    a.textContent = yt
      ? 'Open on YouTube ↗'
      : i.url
        ? i.section === 'thumbnails'
          ? 'Source ↗'
          : 'Visit website ↗'
        : 'Open image ↗';
    a.hidden = !!i.videoSrc || (!yt && !i.url && !i.image);
    const player = add(media, yt ? 'iframe' : i.videoSrc ? 'video' : 'img', '');
    player.title = i.title;
    if (i.verticalCover) {
      player.className = 'portrait-preview';
      player.alt = i.title;
    }
    player.allowFullscreen = true;
    player.controls = true;
    player.src = yt
      ? 'https://www.youtube-nocookie.com/embed/' + i.youtubeId + '?autoplay=1'
      : i.videoSrc || i.image;
    if (i.videoSrc) {
      player.playsInline = true;
      player.loop = !!i.demo;
      player.autoplay = true;
      player.poster = i.image || '';
    }
    dialog.classList.toggle('short', i.section === 'shorts' || !!i.verticalCover);
    if (!dialog.open) dialog.showModal();
    schedule();
  }
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclose = () => media.replaceChildren();
  dialog.onclick = (e) => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      dialog.close();
  };

  const videoMetadata = (item) => window.VIDEO_DATA[item.youtubeId] || {};
  function videoStats(item) {
    const data = { ...videoMetadata(item) };
    if (item.views != null) {
      data.views = item.views === '' ? null : Number(item.views);
      data.date = item.viewsDate || '';
    }
    return data;
  }
  const minimumPortfolioViews = window.MIN_PORTFOLIO_VIEWS ?? 20;
  function viewMilestone(total) {
    // Zaokrąglamy w dół do jednej cyfry znaczącej, żeby nie zawyżać wyniku.
    const digits = String(total).length;
    const step = 10 ** (digits - 1);
    const milestone = Math.floor(total / step) * step;
    const suffixes = ['', 'K', 'M', 'B', 'T'];
    const scale = Math.min(suffixes.length - 1, Math.floor((digits - 1) / 3));
    return milestone / 1000 ** scale + suffixes[scale] + '+';
  }

  function renderPortfolioReach() {
    const badge = $('#portfolio-reach');
    if (!badge) return;
    const viewsByVideo = new Map();
    for (const item of items) {
      if (item.demo || !['shorts', 'long-form'].includes(item.section)) continue;
      const id = item.youtubeId || item.videoSrc || item.url;
      const { views } = videoStats(item);
      if (!id || !Number.isSafeInteger(views) || views <= 0) continue;
      // Ten sam film może występować w portfolio więcej niż raz.
      viewsByVideo.set(id, Math.max(viewsByVideo.get(id) || 0, views));
    }
    const total = [...viewsByVideo.values()].reduce((sum, views) => sum + views, 0);
    badge.hidden = total < minimumPortfolioViews;
    if (badge.hidden) return;
    badge.querySelector('strong').textContent = viewMilestone(total);
    badge.title = 'Combined views on my Shorts and YouTube edits';
  }
  renderPortfolioReach();
  function typeName(i) {
    return i.projectType === 'commission' || i.commissioned
      ? '✓ Commission'
      : i.projectType === 'fan'
        ? 'Fan edit'
        : options[i.projectType] || '';
  }
  function addViews(el, i) {
    const data = videoStats(i);
    if (!Number.isFinite(data.views)) return;
    const count = add(el, 'span', '');
    count.className = 'views';
    count.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
    count.append(data.views.toLocaleString('en-US'));
    count.title =
      data.views.toLocaleString('en-US') +
      (i.demo ? ' sample views' : ' YouTube views') +
      (data.date ? ' · ' + data.date : '');
    count.setAttribute('aria-label', count.title);
  }
  const launch = (i) =>
    i.youtubeId || i.videoSrc || i.image ? open(i) : window.open(i.url, '_blank', 'noopener');
  function thumbnail(root, i) {
    const b = add(root, 'button', '');
    b.className = 'poster';
    const img = add(b, 'img', '');
    img.alt = '';
    const sources = [
      i.image,
      videoMetadata(i).thumbnail,
      ...(i.youtubeId
        ? ['maxresdefault', 'hqdefault'].map(
            (q) => 'https://i.ytimg.com/vi/' + encodeURIComponent(i.youtubeId) + '/' + q + '.jpg'
          )
        : []),
      'assets/avatar.png',
    ].filter(Boolean);
    function next() {
      if (!sources.length) return;
      const src = sources.shift();
      img.className = !i.image && i.section === 'shorts' && src !== 'assets/avatar.png' ? 'portrait' : '';
      img.src = src;
    }
    img.onerror = next;
    img.onload = () => {
      if (img.naturalWidth <= 120) next();
    };
    next();
    b.setAttribute('aria-label', 'Open ' + i.title);
    b.onclick = () => launch(i);
    return b;
  }
  // Kolor twórcy pozostaje ten sam po filtrowaniu i zmianie slajdu.
  const palette = [
    '#ff42ab',
    '#fd46ff',
    '#ab75ff',
    '#ff963c',
    '#18ecff',
    '#589aff',
    '#ff5574',
    '#ffcb24',
    '#10ffb4',
  ];
  const accent = (i) => (i === videos[0] ? '#ffda32' : palette[items.indexOf(i) % palette.length]);
  const videos = items.filter((i) => i.section === 'shorts' && !i.demo && (i.youtubeId || i.videoSrc));
  const draft = window.FYENIKS_ACTIVE_EDIT_DATA;
  const favourite = videos.find((i) => i.youtubeId === (draft?.favouriteId ?? site.portfolio.favouriteId));
  const ranked = videos
    .filter((i) => Number.isFinite(videoStats(i).views))
    .sort((a, b) => videoStats(b).views - videoStats(a).views);
  const mostViewed = ranked[0];
  const slides = [
    { item: videos[0], label: '★ Featured' },
    { item: mostViewed, label: '↗ Most viewed' },
    { item: favourite, label: '♥ Favourite' },
  ].filter((s) => s.item);
  const picks = slides.map((s) => s.item);
  let pos = 0;
  function featured() {
    const deck = $('#deck');
    deck.replaceChildren();
    if (!picks.length) {
      $('.spot').hidden = true;
      return;
    }
    for (let offset of [-1, 1, 0]) {
      if (offset && picks.length === 1) continue;
      if (offset === -1 && picks.length === 2) continue;
      const i = picks[(pos + offset + picks.length) % picks.length];
      const b = thumbnail(deck, i);
      b.style.setProperty('--tone', accent(i));
      if (!offset) $('.spot').style.setProperty('--featured', accent(i));
      if (offset) {
        b.classList.add(offset < 0 ? 'left' : 'right');
        b.onclick = () => cycle(offset);
        b.setAttribute('aria-label', 'Feature ' + i.creator);
      } else {
        b.classList.add('center');
        add(b, 'span', slides[pos].label).className = 'sticker';
        add(b, 'i', '').className = 'playicon';
      }
    }
    const label = $('.switch span'),
      current = picks[pos];
    label.textContent = current.creator || current.title;
    add(label, 'small', typeName(current) || 'Shorts');
    label.title = current.title;
    document.querySelectorAll('.switch button').forEach((b) => (b.hidden = picks.length < 2));
  }
  function cycle(n) {
    pos = (pos + n + picks.length) % picks.length;
    featured();
    schedule();
  }
  const spot = $('.spot');
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches,
    timer;
  function schedule() {
    clearTimeout(timer);
    if (!paused && picks.length > 1 && !document.hidden && !dialog.open)
      timer = setTimeout(() => {
        if ($('#deck').matches(':hover,:focus-within')) schedule();
        else cycle(1);
      }, 5500);
  }
  document.addEventListener('visibilitychange', schedule);
  dialog.addEventListener('close', schedule);
  spot.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      cycle(e.key === 'ArrowRight' ? 1 : -1);
      $('#deck .center').focus();
    }
  });
  schedule();
  $('.switch button').onclick = () => cycle(-1);
  $('.switch button:last-child').onclick = () => cycle(1);
  $('.available').hidden = !site.services.some((x) => x.showOnHub && x.status === 'open');
  featured();
  function drawPrint(grid, i) {
    const tile = add(grid, 'button', '');
    tile.className = 'print-tile';
    tile.style.setProperty('--tone', accent(i));
    tile.setAttribute(
      'aria-label',
      'Enlarge ' + i.thumbnailStyle + ' thumbnail · ' + i.creator + ' · ' + i.title
    );
    tile.title = i.title;
    const mat = add(tile, 'span', '');
    mat.className = 'print-mat';
    const img = add(mat, 'img', '');
    img.className = i.verticalCover ? 'print-tall' : 'print-wide';
    img.alt = i.title;
    img.loading = 'lazy';
    img.src = i.image;
    add(mat, 'span', i.verticalCover ? '9:16' : '16:9').className = 'print-ratio';
    if (i.demo) add(mat, 'span', 'DEMO').className = 'print-demo';
    const caption = add(tile, 'span', '');
    caption.className = 'print-credit';
    add(caption, 'strong', i.creator || i.title);
    const tag = add(caption, 'span', i.thumbnailStyle);
    tag.className = 'print-style ' + i.thumbnailStyle.toLowerCase();
    const zoom = add(caption, 'span', '');
    zoom.className = 'print-zoom';
    zoom.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M6 10h8M10 6v8"/></svg>';
    tile.onclick = () => open(i);
  }
  // Liczba kolumn zależy od szerokości ekranu. Pokazujemy po trzy rzędy.
  const rowBatches = new Map();
  function limitRows(grid) {
    const key = grid.id;
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const limit = 3 * cols * (rowBatches.get(key) || 1);
    const cards = Array.from(grid.children);
    cards.forEach((card, i) => {
      card.hidden = i >= limit;
    });
    const button = grid.parentElement.querySelector('.more-work');
    button.hidden = cards.length <= 3 * cols;
    const more = cards.length > limit;
    button.textContent = more ? 'Show more' : 'Show less';
    button.dataset.direction = more ? 'down' : 'up';
    button.setAttribute('aria-expanded', String(limit > 3 * cols));
  }
  function setupRows(grid, key) {
    grid.id = 'work-' + key;
    const button = add(grid.parentElement, 'button', 'Show more');
    button.type = 'button';
    button.className = 'more-work';
    button.setAttribute('aria-controls', grid.id);
    button.onclick = () => {
      const collapse = button.dataset.direction === 'up';
      rowBatches.set(grid.id, collapse ? 1 : (rowBatches.get(grid.id) || 1) + 1);
      limitRows(grid);
      if (collapse) grid.parentElement.querySelector('h2').scrollIntoView({ block: 'start' });
    };
    limitRows(grid);
  }
  let resizeFrame;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() =>
      document.querySelectorAll('#entries [id^="work-"]').forEach(limitRows)
    );
  });
  function renderCovers(group, grid, heading, source) {
    const tools = add(group, 'div', '');
    tools.className = 'print-heading';
    group.insertBefore(tools, grid);
    const buttons = [];
    function choices(label, values, selected) {
      const controls = add(tools, 'div', '');
      controls.setAttribute('role', 'group');
      controls.setAttribute('aria-label', 'Filter thumbnails by ' + label.toLowerCase());
      controls.className = label === 'Format' ? 'print-formats' : 'print-styles';
      const all = add(controls, 'button', label === 'Format' ? 'All formats' : 'All styles');
      all.type = 'button';
      all.value = 'all';
      all.onclick = () => {
        selected.clear();
        rowBatches.delete(grid.id);
        refreshCovers();
      };
      buttons.push([all, selected]);
      for (const value of values) {
        const b = add(controls, 'button', value);
        b.type = 'button';
        b.value = value;
        b.onclick = () => {
          if (selected.has(value)) selected.delete(value);
          else selected.add(value);
          rowBatches.delete(grid.id);
          refreshCovers();
        };
        buttons.push([b, selected]);
      }
    }
    choices('Format', ['Shorts', 'Videos'], coverFormats);
    choices('Style', ['Simple', 'Custom'], coverStyles);
    const empty = add(group, 'p', 'No thumbnails match these filters.');
    empty.className = 'print-empty';
    empty.setAttribute('role', 'status');
    function refreshCovers() {
      for (const [b, selected] of buttons)
        b.setAttribute('aria-pressed', String(b.value === 'all' ? !selected.size : selected.has(b.value)));
      gallery = source.filter(
        (i) =>
          (!coverFormats.size || coverFormats.has(i.verticalCover ? 'Shorts' : 'Videos')) &&
          (!coverStyles.size || coverStyles.has(i.thumbnailStyle))
      );
      grid.replaceChildren();
      for (const i of gallery) drawPrint(grid, i);
      if (grid.id) limitRows(grid);
      empty.hidden = gallery.length > 0;
      heading.querySelector('small').textContent = String(gallery.length).padStart(2, '0');
    }
    refreshCovers();
  }
  function render() {
    const q = search.value.toLowerCase().trim().replace(/^@/, '');
    const results = items.filter(
      (i) =>
        (i.section === 'thumbnails' ||
          ((filter === 'all' || filter === i.section) && (kind === 'all' || kind === i.projectType))) &&
        [
          i.title,
          i.creator,
          i.description,
          i.section === 'thumbnails' ? i.thumbnailStyle : '',
          cats[i.section],
          options[i.projectType],
          ...(i.tags || []),
        ]
          .join(' ')
          .toLowerCase()
          .includes(q)
    );
    gallery = results.filter((i) => i.section === 'thumbnails');
    const root = $('#entries');
    root.replaceChildren();
    const count = results.length - gallery.length;
    $('#count').textContent = count + ' project' + (count === 1 ? '' : 's');
    for (const b of $('#types').children) b.setAttribute('aria-pressed', b.value === kind);
    for (const b of $('#filters').children) b.setAttribute('aria-pressed', b.value === filter);
    if (!results.length) {
      add(root, 'button', 'No matches. Show all projects ↺').onclick = () => {
        filter = kind = 'all';
        coverFormats.clear();
        coverStyles.clear();
        rowBatches.clear();
        search.value = '';
        render();
      };
      return;
    }
    if (!count && (kind !== 'all' || filter !== 'all')) add(root, 'p', 'No projects match these filters.');
    const groups = new Map();
    for (const i of results) {
      if (!groups.has(i.section)) {
        const group = add(root, 'section', '');
        const heading = add(group, 'h2', cats[i.section] || 'Projects');
        add(heading, 'small', String(results.filter((x) => x.section === i.section).length).padStart(2, '0'));
        const grid = add(group, 'div', '');
        grid.className = 'video-grid ' + (i.section === 'shorts' ? 'vertical' : 'wide');
        if (i.section === 'thumbnails') {
          group.className = 'print-gallery';
          grid.className = 'covers';
          heading.insertAdjacentHTML(
            'afterbegin',
            '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m3 18 5-5 4 4 5-7 5 6"/></svg>'
          );
          renderCovers(group, grid, heading, gallery);
        }
        groups.set(i.section, grid);
      }
      if (i.section === 'thumbnails') continue;
      const el = add(groups.get(i.section), 'article', ''),
        video = i.youtubeId || i.videoSrc;

      el.style.setProperty('--tone', accent(i));
      const poster = thumbnail(el, i);
      if (!video || i.section !== 'shorts') poster.classList.add('landscape');

      const seconds = i.duration || videoMetadata(i).duration;
      if (i.demo) add(poster, 'span', 'Demo').className = 'demo-tag';
      else if (picks.includes(i)) {
        const labels = slides.filter((s) => s.item === i).map((s) => s.label);
        const badge = add(poster, 'span', labels[0]);
        badge.className = 'demo-tag pick';
        badge.title = labels.join(' / ');
      }
      addViews(poster, i);
      if (seconds)
        add(
          poster,
          'span',
          Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
        ).className = 'duration';
      add(poster, 'i', '').className = video ? 'playicon' : 'visit-icon';
      const line = add(el, 'div', '');
      line.className = 'byline';
      const linked = /^https:\/\/(www\.)?twitch\.tv\//.test(i.twitchUrl);
      const label = add(line, linked ? 'a' : 'span', i.creator || cats[i.section]);
      if (linked) {
        label.href = i.twitchUrl;
        label.target = '_blank';
        label.rel = 'noopener';
      }
      add(line, 'small', typeName(i) || cats[i.section]).className = i.projectType;
      const h = add(el, 'h3', '');
      add(h, 'button', i.title).onclick = () => launch(i);
      if (video && i.thumbnailByFyeniks === true && (i.image || i.youtubeId)) {
        const show = add(el, 'button', 'Thumbnail by Fyeniks ↗');
        show.className = 'cover-link';
        show.onclick = () => open(assigned.get(i), artwork);
      }
      if (!video && i.description) add(el, 'p', i.description);
    }
    for (const [key, grid] of groups)
      if (['shorts', 'long-form', 'thumbnails'].includes(key)) setupRows(grid, key);
  }
  function filters(host, labels, choose) {
    Object.entries(labels)
      .filter(
        ([id]) =>
          ['all', 'long-form', 'commission'].includes(id) ||
          items.some((i) => i.section === id || i.projectType === id)
      )
      .forEach(([id, label]) => {
        const b = add($(host), 'button', label);
        b.value = id;
        b.onclick = () => {
          choose(id);
          rowBatches.delete('work-shorts');
          rowBatches.delete('work-long-form');
          render();
        };
      });
  }
  filters(
    '#filters',
    { all: 'All formats', shorts: 'Shorts', 'long-form': 'Videos', 'other-projects': 'Other' },
    (id) => (filter = id)
  );
  filters(
    '#types',
    { all: 'All work', fan: 'Fan edits', commission: '✓ Commissioned', concept: 'Personal' },
    (id) => (kind = id)
  );
  search.oninput = () => {
    rowBatches.clear();
    render();
  };
  render();
  Promise.all(
    items
      .filter((i) => i.youtubeId && (i.quickTitle || i.quickCreator))
      .map(async (i) => {
        if (!(await window.FYQuick.enrich(i))) return false;
        const cover = assigned.get(i);
        if (cover) Object.assign(cover, { title: i.title, creator: i.creator });
        return true;
      })
  ).then((changes) => {
    if (changes.some(Boolean)) {
      render();
      featured();
    }
  });
})();
/* Waluty */
(() => {
  'use strict';
  const fallback = { date: '2026-12-17', PLN: 1, EUR: 4.4504, USD: 4.1587 };
  const codes = ['PLN', 'EUR', 'USD'];
  const valid = (t) =>
    t &&
    /^\d{4}-\d{2}-\d{2}$/.test(t.date) &&
    t.PLN === 1 &&
    codes.every((k) => Number.isFinite(t[k]) && t[k] > 0);
  const read = () => {
    try {
      const match = document.cookie.match(/(?:^|;\s*)fyeniks_currency=([A-Z]{3})(?:;|$)/);
      const value = match?.[1] || localStorage.getItem('fyeniks_currency');
      if (codes.includes(value)) return value;
    } catch {}
    try {
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (zone === 'Europe/Warsaw' || zone === 'Poland') return 'PLN';
      if (
        /^(Europe\/|Atlantic\/(Canary|Azores|Madeira|Reykjavik|Faroe)|Asia\/(Nicosia|Famagusta))/.test(zone)
      )
        return 'EUR';
      if (/^(America\/|US\/|Canada\/|Pacific\/Honolulu|Atlantic\/Bermuda)/.test(zone)) return 'USD';
      if (!zone || zone === 'UTC' || zone === 'Etc/UTC') {
        const region = new Intl.Locale(navigator.language).region;
        if ('US CA MX BR AR CL CO PE UY VE'.split(' ').includes(region)) return 'USD';
        if (
          'DE FR GB IE NL BE ES PT IT AT CH CZ SK LT LV EE FI SE NO DK GR HU RO BG HR SI UA IS'
            .split(' ')
            .includes(region)
        )
          return 'EUR';
      }
    } catch {}
    return 'PLN';
  };
  let code = read(),
    table = fallback,
    fetching = false;
  try {
    const cache = JSON.parse(localStorage.getItem('fyeniks_rates'));
    if (valid(cache) && cache.date >= fallback.date) table = cache;
  } catch {}
  const format = (pln, exact = true) => {
    const value = Number(pln) / table[code];
    return (
      value.toLocaleString('en-US', {
        minimumFractionDigits: exact || code !== 'PLN' ? 2 : 0,
        maximumFractionDigits: 2,
      }) +
      ' ' +
      code
    );
  };
  const convertText = (str) =>
    str.replace(/(\d+(?:[,.]\d+)?)\s*PLN\b/g, (_, n) => format(Number(n.replace(',', '.')), false));
  const select = document.createElement('select');
  select.setAttribute('aria-label', 'Display currency');
  select.id = 'display-currency';
  const budget = document.querySelector('#inquiry-currency');
  const converter = document.querySelector('.contact-fx');
  const inputs = [...document.querySelectorAll('[data-fx]')];
  let source = inputs[0];
  function showRates() {
    if (!converter) return;
    document.getElementById('fx-source').textContent = 'NBP · ' + table.date + ' ↗';
    document.getElementById('fx-rates').textContent =
      '1 EUR ≈ ' + table.EUR.toFixed(4) + ' PLN   ·   1 USD ≈ ' + table.USD.toFixed(4) + ' PLN';
    const raw = source.value.trim().replace(',', '.');
    const amount = /^(?:[0-9]+[.]?[0-9]*|[.][0-9]+)$/.test(raw) ? Number(raw) : NaN;
    for (const input of inputs) {
      input.setAttribute('aria-invalid', String(input === source && !!raw && !Number.isFinite(amount)));
      if (input !== source)
        input.value = Number.isFinite(amount)
          ? ((amount * table[source.dataset.fx]) / table[input.dataset.fx]).toFixed(2)
          : '';
    }
  }
  if (converter) {
    document.getElementById('fx-open').onclick = () => {
      converter.showModal();
      source.focus();
      source.select();
    };
    converter.querySelector('button').onclick = () => converter.close();
    converter.addEventListener('click', (event) => {
      if (event.target !== converter) return;
      const r = converter.getBoundingClientRect();
      if (
        event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom
      )
        converter.close();
    });
    source.value = '100';
    for (const input of inputs) {
      input.onfocus = () => input.select();
      input.oninput = () => {
        source = input;
        showRates();
      };
    }
    showRates();
    window.addEventListener('focus', () => refresh());
  }
  const controls = [select, budget].filter(Boolean);
  for (const node of controls) {
    node.replaceChildren(...codes.map((c) => new Option(c, c)));
    node.value = code;
    node.addEventListener('change', () => change(node.value, true));
  }
  const tools = document.createElement('div');
  tools.className = 'header-tools';
  const twitch = document.querySelector('#hubTwitchStatus');
  twitch.before(tools);
  tools.append(select, twitch);
  const note = document.createElement('a');
  note.className = 'fx-note';
  note.target = '_blank';
  note.rel = 'noopener';
  note.href = 'https://nbp.pl/en/statistic-and-financial-reporting/rates/table-a/';
  document.querySelector('.page-heading')?.append(note);
  const sources = [];
  // Keep the unrounded base amount across currency switches.
  const amounts = new WeakMap();
  function convertInput(input, ratio) {
    const value = input.value.trim();
    if (!/^\d+(?:[.,]\d+)?$/.test(value)) {
      amounts.delete(input);
      return;
    }
    if (ratio === 1) return;
    const saved = amounts.get(input);
    const pln = saved?.display === value ? saved.pln : Number(value.replace(',', '.')) * ratio * table[code];
    input.value = (pln / table[code]).toFixed(2);
    amounts.set(input, { pln, display: input.value });
  }
  document.addEventListener('input', (e) => amounts.delete(e.target));
  function render(previous) {
    for (const node of controls) node.value = code;
    select.title = 'Display currency · ' + code;
    note.hidden =
      !!converter || code === 'PLN' || !['commission', 'contact', 'tos'].includes(document.body.dataset.page);
    note.textContent =
      'Approximate prices · 1 ' + code + ' = ' + table[code].toFixed(4) + ' PLN · NBP ' + table.date + ' ↗';
    for (const [node, original] of sources) node.nodeValue = convertText(original);
    const ratio = previous / table[code];
    const input = document.querySelector('[name="budget"]');
    if (input) convertInput(input, ratio);
    window.dispatchEvent(new CustomEvent('currencychange', { detail: { ratio, code } }));
  }
  function change(next, save) {
    const previous = table[code];
    code = next;
    if (save) {
      try {
        document.cookie =
          'fyeniks_currency=' +
          code +
          '; Max-Age=31536000; Path=/; SameSite=Lax' +
          (location.protocol === 'https:' ? '; Secure' : '');
      } catch {}
      try {
        localStorage.setItem('fyeniks_currency', code);
      } catch {}
    }
    render(previous);
    refresh();
  }
  async function refresh() {
    if (fetching || (!converter && code === 'PLN') || Date.now() - (table.checked || 0) < 3600000) return;
    fetching = true;
    const controller = new AbortController(),
      timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch('https://api.nbp.pl/api/exchangerates/tables/a/?format=json', {
        credentials: 'omit',
        signal: controller.signal,
      });
      if (!response.ok) return;
      const [a] = await response.json();
      const next = { PLN: 1, date: a.effectiveDate, checked: Date.now() };
      for (const row of a.rates) if (codes.includes(row.code)) next[row.code] = row.mid;
      if (!valid(next) || next.date < table.date) return;
      const previous = table[code];
      table = next;
      showRates();
      try {
        localStorage.setItem('fyeniks_rates', JSON.stringify(table));
      } catch {}
      if (previous !== table[code] || code !== 'PLN') render(previous);
    } catch {
    } finally {
      clearTimeout(timeout);
      fetching = false;
    }
  }
  function plan(pln) {
    const cents = Math.round(pln * 100);
    if (cents <= 0) return '';
    if (cents <= 10000) return '100% upfront';
    if (cents <= 50000) return '50% upfront / 50% before final delivery';
    return '40% upfront / 30% after the first preview / 30% before final delivery';
  }
  window.FYMoney = {
    plan,
    format,
    convertInput,
    convertText,
    get code() {
      return code;
    },
    get rate() {
      return table[code];
    },
  };
  document.addEventListener('DOMContentLoaded', () => {
    for (const root of document.querySelectorAll('#commission-sections,#tos-list')) {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const n = walker.currentNode;
        if (!n.parentElement.closest('.payment-terms') && /\d\s*PLN\b/.test(n.nodeValue))
          sources.push([n, n.nodeValue]);
      }
    }
    render(table[code]);
    refresh();
  });
  const sync = () => {
    const c = read();
    if (c !== code) change(c, false);
  };
  window.addEventListener('pageshow', sync);
  window.addEventListener('storage', (e) => {
    if (e.key === 'fyeniks_currency') sync();
  });
})();

/* Stopka */
(() => {
  'use strict';
  const foot = document.querySelector('footer');
  if (!foot) return;
  document.body.append(foot);
  foot.className = 'pixel-footer';
  foot.innerHTML = `
    <canvas aria-hidden="true"></canvas>
    <div class="foot-row">
      <div class="foot-copy">
        <a href="index.html" class="logo"><img alt="" src="assets/avatar.png">Fyeniks</a>
        <div class="foot-links"><a href="contact.html">Contact ↗</a><a href="links.html">Links</a><a href="tos.html">Terms of Service</a><span data-cookie-settings-slot></span></div>
        <small>© <span data-current-year></span> Fyeniks</small>
      </div>
      <button class="to-top" type="button" aria-label="Back to top" title="Back to top">
        <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M7 1h2v2h2v2h2v2h-3V5H6v2H3V5h2V3h2zM7 8h2v2h2v2h2v2h-3v-2H6v2H3v-2h2v-2h2z"/></svg>
      </button>
    </div>`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const key = foot.querySelector('.to-top');
  key.onclick = () => {
    document.querySelector('.bar .logo')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' });
  };
  const canvas = foot.querySelector('canvas'),
    ctx = canvas.getContext('2d');
  if (!ctx) return;
  const mask = document.createElement('canvas'),
    ink = mask.getContext('2d', { willReadFrequently: true });
  const palette = ['#ff50b5', '#39e7ff', '#f6cc50', '#ae78ff', '#74ffbf', '#fff'];
  let w = 0,
    h = 0,
    cell,
    cols,
    rows,
    solid,
    occupied,
    balls = [],
    tiles = [],
    active = false,
    frame = 0,
    last = 0,
    elapsed = 0;
  const modes = ['balls', 'triangles', 'squares'];
  const mode = window.SITE?.footerParticles;
  const shapes = {
    triangles: ['0001000', '0001000', '0011100', '0011100', '0111110', '1111111'],
    squares: Array(6).fill('111111'),
  };
  const sprites = new Map();
  function sprite(shape, color) {
    const key = shape + color;
    if (!sprites.has(key)) {
      const icon = document.createElement('canvas'),
        pixels = shapes[shape];
      icon.width = pixels[0].length;
      icon.height = pixels.length;
      const pen = icon.getContext('2d');
      pen.fillStyle = color;
      pixels.forEach((row, y) =>
        [...row].forEach((v, x) => {
          if (v === '1') pen.fillRect(x, y, 1, 1);
        })
      );
      sprites.set(key, icon);
    }
    return sprites.get(key);
  }
  let pointer = null,
    blinkAt = 0;
  const rand = (n) => Math.random() * n;
  const pick = () => palette[Math.floor(rand(palette.length))];
  function spawn(ball, initial = false) {
    ball.x = rand(cols - 2) + 1;
    ball.y = initial ? rand(rows * 0.48) : rand(7) + 2;
    ball.vx = rand(7) - 3.5;
    ball.vy = rand(10) + 4;
    ball.color = pick();
    ball.age = 0;
    ball.rest = 0;
    ball.shape = modes.includes(mode) ? mode : modes[Math.floor(rand(3))];
    ball.icon = ball.shape === 'balls' ? null : sprite(ball.shape, ball.color);
    ball.cooldown = 0;
    return ball;
  }
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cell = w < 600 ? 4 : 7;
    pointer = null;
    cols = Math.ceil(w / cell);
    rows = Math.ceil(h / cell);
    mask.width = cols;
    mask.height = rows;
    ink.font = '100px Grid, sans-serif';
    const sample = ink.measureText('FYENIKS');
    const size =
      ((cols - 4) * 100) / (sample.actualBoundingBoxLeft + sample.actualBoundingBoxRight || sample.width);
    ink.font = size + 'px Grid, sans-serif';
    const metrics = ink.measureText('FYENIKS');
    ink.fillStyle = 'white';
    ink.fillText('FYENIKS', 2 + metrics.actualBoundingBoxLeft, rows - 1 - metrics.actualBoundingBoxDescent);
    const bitmap = ink.getImageData(0, 0, cols, rows),
      alpha = bitmap.data;
    solid = new Uint8Array(cols * rows);
    occupied = new Uint8Array(cols * rows);
    for (let k = 0; k < solid.length; k++) {
      solid[k] = alpha[k * 4 + 3] > 95 ? 1 : 0;
      alpha[k * 4 + 3] = 255 * solid[k];
    }
    ink.putImageData(bitmap, 0, 0);
    const step = w < 650 ? 10 : 14;
    tiles = [];
    blinkAt = elapsed + 0.3;
    const density = [1, 0.88, 0.66, 0.46, 0.25, 0.12, 0.045];
    for (let x = 0; x < w; x += step)
      density.forEach((chance, row) => {
        tiles.push({ x, y: row * step, s: step, on: Math.random() < chance, until: 0 });
      });
    balls = Array.from({ length: Math.min(720, Math.round(cols * (w < 600 ? 1.05 : 1.65))) }, () =>
      spawn({}, true)
    );
    last = 0;
    draw();
  }
  function step(dt) {
    const origin = canvas.getBoundingClientRect();
    const obstacles = [];
    for (const element of [
      key,
      ...foot.querySelectorAll('.foot-copy a,.foot-copy button,.foot-copy small'),
    ]) {
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.height === 0) continue;
      obstacles.push({
        left: (box.left - origin.left - 3) / cell,
        right: (box.right - origin.left + 3) / cell,
        top: (box.top - origin.top - 3) / cell,
        bottom: (box.bottom - origin.top + (element === key ? 7 : 4)) / cell,
      });
    }
    const hit = (x, y) => {
      for (const rect of obstacles)
        if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) return rect;
      return null;
    };
    const block = (x, y) => {
      const k = Math.floor(x) + Math.floor(y) * cols;
      return x < 0 || x >= cols || y < 0 || hit(x, y) || !!solid[k] || !!occupied[k];
    };
    occupied.fill(0);
    for (const b of balls) occupied[Math.floor(b.y) * cols + Math.floor(b.x)] = 1;
    for (const b of balls) {
      occupied[Math.floor(b.y) * cols + Math.floor(b.x)] = 0;
      const inside = hit(b.x, b.y);
      if (inside) {
        b.y = inside.top - 0.05;
        b.vy = -80 / cell;
        b.vx = ((rand(1) < 0.5 ? -1 : 1) * 65) / cell;
      }
      b.age += dt;
      b.cooldown = Math.max(0, b.cooldown - dt);
      b.vy = Math.min(b.vy + (780 * dt) / cell, 340 / cell);
      b.vx *= Math.exp(-1.25 * dt);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy)) * dt * 1.3));
      for (let j = 0; j < n; j++) {
        const x = b.x + (b.vx * dt) / n,
          y = b.y + (b.vy * dt) / n;
        if (!block(x, b.y)) b.x = x;
        else if (hit(x, b.y)) b.vx *= -0.72;
        else b.vx *= -0.48;
        if (!block(b.x, y)) {
          b.y = y;
          b.rest = 0;
        } else if (hit(b.x, y)) {
          const { left, right } = hit(b.x, y);
          if (b.vy > 0) {
            const outward = b.x < (left + right) / 2 ? -1 : 1;
            b.vx = (outward * (60 + rand(85))) / cell;
            b.vy = -Math.max(58 / cell, b.vy * 0.57);
          } else b.vy = Math.abs(b.vy) * 0.55;
          b.rest = 0;
        } else if (b.vy > 13) {
          b.vy *= -0.24;
          b.vx += rand(9) - 4.5;
        } else if (b.vy < 0) {
          if (b.cooldown > 0 && y >= 0 && !solid[Math.floor(y) * cols + Math.floor(b.x)]) b.y = y;
          else b.vy *= -0.23;
        } else {
          b.vy = 0;
          b.rest += dt / n;
          const sign = Math.random() < 0.5 ? 1 : -1;
          for (const d of [sign, -sign]) {
            if (!block(b.x + d, b.y) && !block(b.x + d, y)) {
              b.x += d;
              b.y = y;
              b.rest = 0;
              break;
            }
          }
        }
        if (b.y >= rows) break;
      }
      if (b.y >= rows || b.rest > 10 || b.age > 22) spawn(b);
      occupied[Math.floor(b.y) * cols + Math.floor(b.x)] = 1;
    }
  }
  const pageColor = getComputedStyle(document.body).backgroundColor;
  function draw() {
    ctx.clearRect(0, 0, w, h);
    if (elapsed >= blinkAt) {
      blinkAt = elapsed + 0.26 + rand(0.14);
      for (let i = 0; i < Math.ceil(w / 265); i++) {
        const t = tiles[Math.floor(rand(tiles.length))];
        if (t.y > 0 && t.until <= elapsed) t.until = elapsed + 0.45 + rand(0.75);
      }
    }
    ctx.fillStyle = pageColor;
    for (const t of tiles) if (t.on !== t.until > elapsed) ctx.fillRect(t.x, t.y, t.s, t.s);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(mask, 0, 0, cols * cell, rows * cell);
    for (const b of balls) {
      if (b.icon) {
        ctx.drawImage(
          b.icon,
          Math.round(b.x * cell - b.icon.width / 2),
          Math.round(b.y * cell - b.icon.height / 2)
        );
        continue;
      }
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x * cell, b.y * cell, cell * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function tick(now) {
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    elapsed += dt;
    step(dt);
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (active && !document.hidden && !reduce.matches) frame = requestAnimationFrame(tick);
  }
  foot.addEventListener(
    'pointermove',
    (e) => {
      if (reduce.matches || !active || !cell) return;
      const rect = canvas.getBoundingClientRect(),
        prev = pointer;
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top, t: e.timeStamp };
      if (!prev) return;
      // Sweep the whole path between events so quick flicks cannot skip particles.
      const dx = pointer.x - prev.x,
        dy = pointer.y - prev.y,
        len = Math.hypot(dx, dy);
      if (len < 0.2) return;
      const speed = Math.min(1, len / Math.max(4, pointer.t - prev.t));
      const radius = 27 + speed * 27;
      for (const b of balls) {
        if (b.cooldown > 0) continue;
        const x = b.x * cell - prev.x,
          y = b.y * cell - prev.y;
        const u = Math.max(0, Math.min(1, (x * dx + y * dy) / (len * len)));
        const distance = Math.hypot(x - u * dx, y - u * dy);
        if (distance >= radius) continue;
        const impulse = (0.55 + 0.45 * (1 - distance / radius)) * (320 + speed * 420);
        const angle = rand(2.4) - 1.2;
        b.vx = ((Math.sin(angle) + (0.48 * dx) / len) * impulse) / cell;
        b.vy = (-(0.55 + 0.48 * Math.cos(angle) + rand(0.18)) * impulse) / cell;
        b.cooldown = 0.18;
        b.rest = 0;
        b.age = 0;
      }
    },
    { passive: true }
  );
  for (const name of ['pointerleave', 'pointercancel', 'pointerup'])
    foot.addEventListener(name, () => (pointer = null));
  new ResizeObserver(resize).observe(canvas);
  document.fonts.load('100px Grid', 'FYENIKS').then(resize, resize);
  new IntersectionObserver(
    ([entry]) => {
      active = entry.isIntersecting;
      sync();
    },
    { rootMargin: '100px' }
  ).observe(foot);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', sync);
})();

/* Usługi i formularz */
(function () {
  'use strict';

  const site = window.SITE;
  if (!site) return;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const escapeHtml = (value = '') =>
    String(value)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');

  const isExternal = (href) => /^https?:\/\//i.test(href);
  const linkAttrs = (href) => (isExternal(href) ? ' rel="noopener noreferrer"' : '');

  // Brand SVGs from Simple Icons v14 (simpleicons.org), bundled locally.
  const logos = {
    discord:
      'M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z',
    instagram:
      'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077',
    tiktok:
      'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
    twitch:
      'M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714Z',
    x: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
    youtube:
      'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  };
  const icon = (name) => {
    const logo = logos[name];
    const shape = logo
      ? `<path fill="currentColor" stroke="none" d="${logo}"/>`
      : name === 'mail'
        ? '<rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/>'
        : '<rect x="2" y="6" width="20" height="15" rx="2.5"/><path d="M8 6V3h8v3M2 12q10 3 20 0M12 13v2"/>';
    return `<svg class="fy-symbol fy-symbol-${escapeHtml(name)}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${shape}</svg>`;
  };
  const cardAction = (copy) =>
    !copy
      ? '<span class="card-arrow">↗</span>'
      : `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/></svg>`;

  const analyticsId = String(site.analytics?.measurementId || '').trim();
  if (/^G-[A-Z0-9]+$/i.test(analyticsId)) {
    const consentKey = 'fyeniks_analytics_consent';
    const getConsent = () => {
      try {
        return (
          document.cookie.match(/(?:^|;\s*)fyeniks_analytics_consent=(granted|denied)(?:;|$)/)?.[1] ||
          window.localStorage.getItem(consentKey) ||
          ''
        );
      } catch (_) {
        return '';
      }
    };
    const saveConsent = (value) => {
      try {
        document.cookie =
          consentKey +
          '=' +
          value +
          '; Max-Age=15552000; Path=/; SameSite=Lax' +
          (location.protocol === 'https:' ? '; Secure' : '');
        window.localStorage.setItem(consentKey, value);
      } catch (_) {}
    };
    const clearAnalyticsCookies = () => {
      document.cookie.split(';').forEach((cookie) => {
        const name = cookie.split('=')[0].trim();
        if (name === '_ga' || name.startsWith('_ga_')) {
          document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
          document.cookie = `${name}=; Max-Age=0; path=/; domain=.${location.hostname}; SameSite=Lax`;
        }
      });
    };
    const loadAnalytics = () => {
      if (document.querySelector('script[data-fyeniks-ga4]')) return;
      window.dataLayer = window.dataLayer || [];
      window.gtag =
        window.gtag ||
        function () {
          window.dataLayer.push(arguments);
        };
      window.gtag('js', new Date());
      window.gtag('config', analyticsId, { anonymize_ip: true });
      const gaScript = document.createElement('script');
      gaScript.async = true;
      gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsId)}`;
      gaScript.dataset.fyeniksGa4 = 'true';
      document.head.appendChild(gaScript);
    };
    const removeConsentBanner = () => document.querySelector('.analytics-consent')?.remove();
    const showConsentBanner = () => {
      if (document.querySelector('.analytics-consent')) return;
      const banner = document.createElement('aside');
      banner.className = 'analytics-consent';
      banner.setAttribute('role', 'dialog');
      banner.setAttribute('aria-label', 'Analytics cookie preferences');
      banner.innerHTML = `
        <span class="tape">Cookie break</span>
        <div class="cookie-art" aria-hidden="true">
          <svg viewBox="0 0 24 24" shape-rendering="crispEdges">
            <path fill="#9b5330" d="M7 3h7v4h3v3h4v7h-2v3h-3v2H7v-2H4v-3H2V8h2V5h3Z"/>
            <path fill="#ffbe58" d="M7 2h7v4h3v3h4v6h-2v3h-3v2H7v-2H4v-3H2V8h2V5h3Z"/>
            <path fill="#ffe29a" d="M7 2h7v2H7v2H5v3H3V7h1V5h3Z"/>
            <path fill="#532535" d="M8 6h3v3H8zM5 12h2v2H5zM13 11h3v3h-3zM9 16h2v2H9zM17 15h1v1h-1zM16 3h2v2h-2zM21 5h2v2h-2z"/>
          </svg>
        </div>
        <div class="analytics-consent-copy">
          <strong>Can I count your visit?</strong>
          <p>Google Analytics helps me see which pages people visit. Your currency choice is saved either way.</p>
          <div class="analytics-consent-actions">
            <button type="button" data-consent-reject>Decline →</button>
            <button type="button" class="is-primary" data-consent-accept>Accept →</button>
          </div>
          <small>Change your choice in Cookie settings below.</small>
        </div>`;
      document.body.appendChild(banner);
      $('[data-consent-accept]', banner)?.addEventListener('click', () => {
        saveConsent('granted');
        removeConsentBanner();
        loadAnalytics();
      });
      $('[data-consent-reject]', banner)?.addEventListener('click', () => {
        const analyticsWasLoaded = Boolean(document.querySelector('script[data-fyeniks-ga4]'));
        saveConsent('denied');
        clearAnalyticsCookies();
        removeConsentBanner();
        if (analyticsWasLoaded) window.location.reload();
      });
    };

    const installConsentSettingsLink = () => {
      const footer = document.querySelector('footer');
      if (!footer || footer.querySelector('[data-cookie-settings]')) return;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cookie-settings-link';
      button.dataset.cookieSettings = 'true';
      button.textContent = 'COOKIE SETTINGS';
      button.addEventListener('click', () => showConsentBanner());
      const slot = footer.querySelector('[data-cookie-settings-slot]') || footer;
      slot.appendChild(button);
    };

    const analyticsConsent = getConsent();
    if (analyticsConsent === 'granted') loadAnalytics();
    else if (analyticsConsent === 'denied') clearAnalyticsCookies();
    else {
      if (document.readyState === 'loading')
        document.addEventListener('DOMContentLoaded', showConsentBanner, { once: true });
      else showConsentBanner();
    }
    if (document.readyState === 'loading')
      document.addEventListener('DOMContentLoaded', installConsentSettingsLink, { once: true });
    else installConsentSettingsLink();
  }

  const setText = (selector, value) =>
    $$(selector).forEach((el) => {
      el.textContent = value ?? '';
    });

  const normalizeStatus = (status) => {
    const value = String(status || 'open')
      .trim()
      .toLowerCase();
    return ['open', 'selective', 'closed'].includes(value) ? value : 'open';
  };

  const statusLabel = (status) => normalizeStatus(status).toUpperCase();

  const statusMarkup = (status) => {
    const normalized = normalizeStatus(status);
    return `<strong class="service-status status-${normalized}"><i class="status-dot" aria-hidden="true"></i>${statusLabel(normalized)}</strong>`;
  };

  setText('[data-brand]', site.brand.name);
  setText('[data-role]', site.brand.role);
  setText('[data-profile-kicker]', site.brand.profileKicker);
  setText('[data-role-line]', site.brand.roleLine);
  setText('[data-eyebrow]', site.brand.eyebrow);
  setText('[data-about-index]', site.brand.aboutIndex);
  setText('[data-about]', site.brand.about || site.brand.tagline);
  const aboutLead = $('[data-about]');
  if (aboutLead && Array.isArray(site.brand.aboutLines) && site.brand.aboutLines.length) {
    aboutLead.innerHTML = site.brand.aboutLines
      .map(
        (line, index) =>
          `<span class="about-authored-line${index < site.brand.aboutLines.length - 1 ? ' about-authored-line-justify' : ' about-authored-line-last'}">${escapeHtml(line)}</span>`
      )
      .join('');
  }
  setText('[data-tagline]', site.brand.tagline);

  $$('[data-current-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  $$('.launch-promo').forEach((promo) => {
    const config = site.promo || {};
    if (config.enabled === false) {
      promo.remove();
      return;
    }
    const text = config.text || 'LAUNCH PRICES ARE LOWER';
    const href = config.href || 'commission.html';
    promo.setAttribute('href', href);
    const groupMarkup = Array.from({ length: 5 }, () => `<span>${escapeHtml(text)}</span>`).join('');
    promo.innerHTML = `<span class="launch-promo-track"><span class="launch-promo-group">${groupMarkup}</span><span class="launch-promo-group" aria-hidden="true">${groupMarkup}</span></span>`;
  });

  const hubLocalTime = $('#hubLocalTime');
  if (hubLocalTime) {
    const polishClock = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Warsaw',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    const updatePolishClock = () => {
      hubLocalTime.textContent = polishClock.format(new Date());
    };
    updatePolishClock();
    window.setInterval(updatePolishClock, 1000);
  }

  const hubTwitchStatus = $('#hubTwitchStatus');
  if (hubTwitchStatus && site.twitchStatus?.enabled !== false) {
    const channel = String(site.twitchStatus?.channel || 'fyeniks').trim();
    const displayChannel = channel ? channel.charAt(0).toUpperCase() + channel.slice(1) : 'Fyeniks';
    const endpointTemplate = String(
      site.twitchStatus?.endpoint || 'https://decapi.me/twitch/uptime?channel={channel}'
    );
    const endpoint = endpointTemplate.replace('{channel}', encodeURIComponent(channel));
    const copy = $('[data-twitch-text]', hubTwitchStatus);

    hubTwitchStatus.href = site.links?.twitch || `https://twitch.tv/${encodeURIComponent(channel)}`;

    const setStatus = (status) => {
      hubTwitchStatus.classList.remove('is-loading', 'is-error', 'is-live', 'is-offline');
      hubTwitchStatus.classList.add(`is-${status}`);
      if (!copy) return;
      if (status === 'live') copy.textContent = `Live`;
      else if (status === 'offline') copy.textContent = `Offline`;
      else if (status === 'error') copy.textContent = `Twitch`;
      else copy.textContent = `Twitch`;
    };

    const refreshTwitchStatus = () => {
      fetch(endpoint, { cache: 'no-store' })
        .then((response) => {
          if (!response.ok) throw new Error(`Twitch status HTTP ${response.status}`);
          return response.text();
        })
        .then((raw) => {
          const value = String(raw || '').trim();
          const offline = !value || /offline|not live/i.test(value);
          setStatus(offline ? 'offline' : 'live');
        })
        .catch(() => setStatus('error'));
    };

    setStatus('loading');
    refreshTwitchStatus();
    window.setInterval(refreshTwitchStatus, 60000);
  } else if (hubTwitchStatus) {
    hubTwitchStatus.hidden = true;
  }

  const navMarkup = site.nav
    .filter((item) => item.href !== 'contact.html')
    .map((item) => `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`)
    .join('');

  const navRoot = $('#site-nav');
  if (navRoot) navRoot.innerHTML = navMarkup;

  const aboutTitle = $('[data-about-title]');
  if (aboutTitle) {
    aboutTitle.innerHTML = `${escapeHtml(site.brand.aboutTitle)}<br><em>${escapeHtml(site.brand.aboutAccent)}</em>`;
  }

  const services = $('#service-list');
  if (services) {
    const hubServices = (site.services || []).filter((service) => service.showOnHub !== false);
    services.style.setProperty('--service-count', String(Math.max(hubServices.length, 1)));
    services.dataset.count = String(hubServices.length);
    services.innerHTML = hubServices
      .map(
        (service) =>
          `<div class="service-row"><span class="service-name">${escapeHtml(service.name)}</span>${statusMarkup(service.status)}</div>`
      )
      .join('');
  }

  const homeSocials = $('#about-socials');
  if (homeSocials) {
    homeSocials.innerHTML = site.socials
      .filter((item) => item.showOnHome !== false)
      .map((item) => {
        const href = site.links[item.key];
        const discord = item.key === 'discord';
        const accessibleLabel = discord ? 'Copy Discord username: Fyeniks' : `${item.label}: ${item.handle}`;
        if (discord)
          return `<button type="button" class="about-social about-social-discord" data-social-key="discord" data-copy-discord="Fyeniks" aria-label="${escapeHtml(accessibleLabel)}" title="Copy Discord username">
          <span class="social-icon">${icon(item.icon)}</span>
        </button>`;
        return `<a class="about-social about-social-${escapeHtml(item.key)}" data-social-key="${escapeHtml(item.key)}" href="${escapeHtml(href)}"${linkAttrs(href)} aria-label="${escapeHtml(accessibleLabel)}" data-tooltip="${escapeHtml(item.label)}">
          <span class="social-icon">${icon(item.icon)}</span>
        </a>`;
      })
      .join('');
  }

  // Discord has no public username-based profile URL: a numeric ID would be needed.
  // Copying the username is useful and avoids linking to a page that cannot exist.
  document.addEventListener('click', async (event) => {
    const trigger = event.target.closest('[data-copy-discord]');
    if (!trigger) return;
    const username = trigger.dataset.copyDiscord || 'Fyeniks';
    let copied = false;
    try {
      await navigator.clipboard.writeText(username);
      copied = true;
    } catch (_) {
      const input = document.createElement('textarea');
      input.value = username;
      input.style.cssText = 'position:fixed;opacity:0;left:-9999px';
      document.body.appendChild(input);
      input.select();
      try {
        copied = document.execCommand('copy');
      } catch (_) {}
      input.remove();
    }
    let toast = document.querySelector('#fy-link-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'fy-link-toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = copied
      ? `Discord username copied: ${username}`
      : `Discord username: ${username} (select to copy)`;
    toast.classList.add('is-visible');
    clearTimeout(window.__fyToastTimeout);
    window.__fyToastTimeout = setTimeout(() => toast.classList.remove('is-visible'), 4500);
  });

  const pageKey = document.body.dataset.page;
  const page = pageKey && site.pages[pageKey];
  if (page) {
    setText('[data-page-kicker]', page.kicker);
    setText('[data-page-title]', page.title);
    setText('[data-page-intro]', page.intro);
    document.title = `${page.title} | ${site.brand.name}`;
  }

  const linksGrid = $('#links-grid');
  if (linksGrid) {
    linksGrid.innerHTML = site.socials
      .filter((item) => item.showOnLinks !== false)
      .map((item) => {
        const href = site.links[item.key];
        const featuredClass = item.featured ? ` link-card-featured link-card-${item.featured}` : '';
        const discord = item.key === 'discord';
        const tag = discord ? 'button' : 'a';
        const attrs = discord
          ? ' type="button" data-copy-discord="Fyeniks" title="Copy Discord username"'
          : ` href="${escapeHtml(href)}"${linkAttrs(href)}`;
        return `<${tag} class="link-card${featuredClass}" data-link-key="${escapeHtml(item.key)}"${attrs}>
          <span class="link-card-icon">${icon(item.icon)}</span>
          <span><small>${escapeHtml(item.label)}</small><strong>${escapeHtml(item.handle)}</strong></span>
          <b aria-hidden="true">${cardAction(discord)}</b>
        </${tag}>`;
      })
      .join('');
  }

  const commissionNav = $('#commission-section-nav');
  const commissionSectionsRoot = $('#commission-sections');

  if (commissionNav && commissionSectionsRoot && site.commission) {
    const sections = (Array.isArray(site.commission.sections) ? site.commission.sections : []).filter(
      (section) => {
        const service = (site.services || []).find((item) => item.name === section.serviceName);
        return service?.showOnCommission !== false;
      }
    );
    const fees = Array.isArray(site.commission.fees) ? site.commission.fees : [];

    const findServiceStatus = (serviceName) => {
      const service = (site.services || []).find((item) => item.name === serviceName);
      return service ? statusMarkup(service.status) : '';
    };

    // Avoid showing fixed EUR/USD conversions from a dated exchange-rate snapshot.
    const approxCurrencyText = () => '';
    const tierNumericPrice = (tier) => {
      const price = String(tier.price || '');
      if (!/PLN/i.test(price)) return null;
      const match = price.replace(',', '.').match(/([0-9]+(?:\.[0-9]+)?)/);
      return match ? Number(match[1]) : null;
    };

    const tierMarkup = (tier, section) => {
      const accent = String(tier.accent || '')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '');
      const isDisabled = tier.enabled === false;
      return `<article class="pricing-tier pricing-tier-direct${accent ? ` pricing-tier-accent-${accent}` : ''}${isDisabled ? ' pricing-tier-disabled' : ''}${isDisabled ? '' : ' fy-clickable-card'}"${isDisabled ? '' : ` tabindex="0" role="link" aria-label="Request ${escapeHtml(tier.name)}"`}>
        <div class="pricing-tier-direct-copy">
          <span class="pricing-tier-name">${escapeHtml(tier.name.replace('Complex', 'Custom'))}</span>
          ${tier.summary ? `<p class="pricing-tier-summary">${escapeHtml(tier.summary)}</p>` : ''}
          ${isDisabled ? '<span class="pricing-tier-unavailable">CURRENTLY UNAVAILABLE</span>' : ''}
        </div>
        <div class="pricing-tier-direct-price"><span>STARTING AT</span><strong>${escapeHtml(tier.price || 'Custom quote')}</strong>${section.id === 'thumbnails' && tierNumericPrice(tier) !== null ? '<small class="thumbnail-unit">per thumbnail</small>' : ''}</div>
        <div class="pricing-tier-direct-time"><span>DELIVERY</span><strong>${escapeHtml(tier.turnaround || 'By arrangement')}</strong></div>
        <div class="pricing-tier-direct-action">
          ${isDisabled ? '<span class="tier-disabled-action">Unavailable</span>' : `<a href="contact.html?service=${encodeURIComponent(section.id)}&amp;tier=${encodeURIComponent(tier.name)}" aria-label="Request ${escapeHtml(tier.name)}">Get this edit <span aria-hidden="true">↗</span></a>`}
        </div>
      </article>`;
    };

    const formatPln = (amount) => {
      const value = Number(amount);
      if (!Number.isFinite(value)) return '';
      const rounded = Math.round(value * 100) / 100;
      const decimals = Number.isInteger(rounded) ? 0 : 2;
      return `${rounded.toFixed(decimals).replace('.', ',')} PLN`;
    };

    const packsMarkup = (section) => {
      const packs = Array.isArray(section.packs) ? section.packs : [];
      if (!packs.length) return '';
      const eligibleTiers = (section.tiers || [])
        .filter((tier) => tier.enabled !== false)
        .map(tierNumericPrice)
        .filter((price) => price != null && Number.isFinite(price));
      const lowestTierPrice = eligibleTiers.length ? Math.min(...eligibleTiers) : null;

      return `<div class="fy-bundles">
        <div class="fy-bundle-grid">
        ${packs
          .map((pack) => {
            const discount = Math.max(0, Math.min(1, Number(pack.discount || 0)));
            const percent = Math.round(discount * 100);
            const count = Number(pack.quantity) || 0;
            const included = Array.isArray(pack.bundleItems)
              ? pack.bundleItems.filter((item) => Number(item.price) > 0)
              : [];
            const isBundle = included.length > 0;
            const isVod = section.id === 'vod-scrubbing';
            const hasSpecialThumbnailDiscount = section.id === 'thumbnails' && !isBundle;
            let metricLabel = '';
            let metricValue = '';
            let meta = '';
            let oldPrice = '';
            let inclusions = '';

            if (isVod) {
              metricLabel = 'WITH A SHORTS OR YOUTUBE EDIT';
              metricValue = percent + '% off';
              meta = pack.note;
            } else if (isBundle) {
              const regular = included.reduce((sum, item) => sum + Number(item.price || 0), 0);
              metricLabel = 'BUNDLE TOTAL';
              metricValue = formatPln(regular * (1 - discount));
              oldPrice = discount ? formatPln(regular) : '';
              meta = 'The price includes all services listed below.';
              inclusions = `<ul class="fy-bundle-includes">${included
                .map((item) => `<li>${escapeHtml(item.label)}</li>`)
                .join('')}</ul>`;
            } else if (hasSpecialThumbnailDiscount) {
              metricLabel = 'WITH AN EDITING ORDER';
              metricValue = `${percent}% off`;
              meta = pack.note;
            } else if (count && lowestTierPrice != null) {
              metricLabel = `FROM · ${count} ${count === 1 ? 'EDIT' : 'EDITS'}`;
              const regular = count * lowestTierPrice;
              metricValue = formatPln(regular * (1 - discount));
              oldPrice = discount ? formatPln(regular) : '';
              meta = 'Based on the lowest-priced eligible edit. You can mix edit types.';
            } else {
              metricLabel = 'DISCOUNT';
              metricValue = percent ? `${percent}% off` : 'Custom quote';
              meta = 'Final price confirmed before payment';
            }

            const byMessage = ['shorts', 'long-form'].includes(section.id);
            const target = byMessage
              ? 'contact.html#contact-links'
              : `contact.html?service=${encodeURIComponent(section.id)}&amp;pack=${encodeURIComponent(pack.name)}`;
            return `<article class="fy-bundle-card fy-clickable-card${pack.featured ? ' is-featured' : ''}" tabindex="0" role="link" aria-label="${byMessage ? 'Discuss' : 'Choose'} ${escapeHtml(pack.name || 'bundle')}">
            <header class="fy-bundle-head">
              <div>
                <span class="fy-bundle-overline">${escapeHtml(pack.count || 'BUNDLE DEAL')}</span>
                <h5>${escapeHtml(pack.name || 'Bundle')}</h5>
              </div>
              ${percent ? `<span class="fy-bundle-discount">SAVE ${percent}%</span>` : ''}
            </header>
            <div class="fy-bundle-amount">
              <span class="fy-bundle-amount-label">${escapeHtml(metricLabel)}</span>
              <div class="fy-bundle-price-row"><strong>${escapeHtml(metricValue)}</strong>${oldPrice ? `<del>${escapeHtml(oldPrice)}</del>` : ''}</div>
              <p>${escapeHtml(meta)}</p>
            </div>
            ${inclusions}
            <a class="fy-bundle-order" href="${target}">${byMessage ? 'Discuss this bundle' : 'Choose this bundle'} <span aria-hidden="true">↗</span></a>
          </article>`;
          })
          .join('')}
        </div>
      </div>`;
    };

    const addOnsMarkup = (section) => {
      const addOns = Array.isArray(section.addOns) ? section.addOns : [];
      if (!addOns.length) return '';
      const safeAccent = (value) =>
        String(value || '')
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, '');
      return `<div class="commission-addons">
        <div class="commission-addons-head"><span>ADD-ONS</span><strong>Optional extras</strong></div>
        <div class="commission-addon-grid">
          ${addOns
            .map((addOn) => {
              const note = addOn.note || '';
              const accent = safeAccent(addOn.accent);
              return `<article class="commission-addon-card${accent ? ` commission-addon-accent-${accent}` : ''}">
              <div class="commission-addon-copy">
                <span class="commission-addon-label">${escapeHtml(addOn.label)}</span>
                ${addOn.description || note ? `<p>${escapeHtml(addOn.description || note)}</p>` : ''}
              </div>
              <strong class="commission-addon-value">${escapeHtml(addOn.value || '')}</strong>
            </article>`;
            })
            .join('')}
        </div>
      </div>`;
    };

    const feesMarkup = (section) => {
      const sectionFees = Array.isArray(section.fees) ? section.fees : fees;
      const feeNotes = site.commission.feeNotes || {};
      if (!sectionFees.length) return '';
      return `<div class="commission-fees">
        <div class="commission-fee-table">
          ${sectionFees
            .map((fee) => {
              const note = fee.note || feeNotes[fee.label] || '';
              return `<div class="commission-fee-row">
              <span class="commission-fee-copy"><span class="commission-fee-label">${escapeHtml(fee.label)}</span>${note ? `<small>${escapeHtml(note)}</small>` : ''}</span>
              <strong>${escapeHtml(fee.value)}</strong>
            </div>`;
            })
            .join('')}
        </div>
      </div>`;
    };

    const secondaryGroupMarkup = (label, subtitle, content, kind) => {
      if (!content) return '';
      return `<details class="commission-secondary-group commission-secondary-${escapeHtml(kind)}"${kind === 'packs' ? ' open' : ''}>
        <summary>
          <span class="commission-secondary-summary-copy">
            <small>${escapeHtml(label)}</small>
            <strong>${escapeHtml(subtitle)}</strong>
          </span>
          <span class="commission-secondary-chevron" aria-hidden="true"></span>
        </summary>
        <div class="commission-secondary-body">${content}</div>
      </details>`;
    };

    commissionNav.innerHTML =
      sections
        .map(
          (section, index) =>
            `<a href="#commission-${escapeHtml(section.id)}" data-commission-jump="${escapeHtml(section.id)}">
        <span>${String(index + 1).padStart(2, '0')}</span>${escapeHtml(section.label || section.title)}
      </a>`
        )
        .join('') +
      `<a href="#commission-custom-inquiry" data-commission-jump="custom-inquiry" class="commission-custom-inquiry-tab">
      <span>${String(sections.length + 1).padStart(2, '0')}</span>Custom Inquiry
    </a>`;

    commissionSectionsRoot.innerHTML = sections
      .map((section) => {
        const tiers = Array.isArray(section.tiers) ? section.tiers : [];
        return `<section class="commission-service-section" id="commission-${escapeHtml(section.id)}" data-commission-section="${escapeHtml(section.id)}">
        <div class="commission-service-head">
          <div>
            <div class="commission-service-kicker">${escapeHtml(section.kicker || section.label || '')}</div>
            <div class="commission-title-row">
              <h2>${escapeHtml(section.title || section.label || '')}</h2>
              ${findServiceStatus(section.serviceName)}
            </div>
            ${section.intro ? `<p class="commission-service-intro">${escapeHtml(section.intro)}</p>` : ''}
          </div>
        </div>

        <div class="commission-pricing-column">
          <div class="pricing-tier-list">${tiers.map((tier) => tierMarkup(tier, section)).join('')}</div>
          <div class="commission-secondary-stack">
            ${secondaryGroupMarkup('BUNDLE DEALS', 'Choose a bundle and save', packsMarkup(section), 'packs')}
            ${secondaryGroupMarkup('OPTIONAL EXTRAS', 'Customize your order', addOnsMarkup(section), 'addons')}
            ${secondaryGroupMarkup('EXTRA FEES', 'When additional fees apply', feesMarkup(section), 'fees')}
          </div>

        </div>
      </section>`;
      })
      .join('');

    commissionSectionsRoot.addEventListener('click', (event) => {
      const disabledSummary =
        event.target.closest && event.target.closest('.pricing-tier-disabled > summary');
      if (disabledSummary) {
        event.preventDefault();
        return;
      }

      const turnaroundHelp = event.target.closest && event.target.closest('.pricing-turnaround-help');
      if (!turnaroundHelp) return;
      event.preventDefault();
      event.stopPropagation();
    });

    // Clicking anywhere on a pricing/bundle card selects its package.
    // Preserve normal button/link interaction and keyboard accessibility.
    commissionSectionsRoot.addEventListener('click', (event) => {
      if (event.target.closest('a,button,input,select,textarea,summary')) return;
      const card = event.target.closest('.fy-clickable-card');
      const link = card?.querySelector('.pricing-tier-direct-action a, .fy-bundle-order');
      if (link) window.location.assign(link.href);
    });
    commissionSectionsRoot.addEventListener('keydown', (event) => {
      if (!['Enter', ' '].includes(event.key) || event.target !== event.target.closest('.fy-clickable-card'))
        return;
      const link = event.target.querySelector('.pricing-tier-direct-action a, .fy-bundle-order');
      if (link) {
        event.preventDefault();
        window.location.assign(link.href);
      }
    });

    commissionNav.addEventListener('click', (event) => {
      const link = event.target.closest('[data-commission-jump]');
      if (!link) return;
      const id = link.dataset.commissionJump;
      const target = document.getElementById(`commission-${id}`);
      if (!target) return;
      event.preventDefault();
      setActiveCommissionSection(id);
      target.scrollIntoView({ behavior: 'smooth', block: id === 'custom-inquiry' ? 'center' : 'start' });
      history.replaceState(null, '', `#commission-${id}`);
    });

    const navLinks = [...commissionNav.querySelectorAll('[data-commission-jump]')];
    const renderedSections = sections
      .map((section) => document.getElementById(`commission-${section.id}`))
      .filter(Boolean);
    const customInquiryTarget = document.getElementById('commission-custom-inquiry');
    if (customInquiryTarget) renderedSections.push(customInquiryTarget);
    const setActiveCommissionSection = (id) => {
      navLinks.forEach((link) => {
        const active = link.dataset.commissionJump === id;
        link.classList.toggle('is-active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    };
    if (navLinks[0]) setActiveCommissionSection(navLinks[0].dataset.commissionJump);

    const isAtCommissionBottom = () =>
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 28;

    if ('IntersectionObserver' in window && renderedSections.length) {
      const visible = new Map();
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => visible.set(entry.target.id, entry.intersectionRatio));
          const customRatio = visible.get('commission-custom-inquiry') || 0;
          if (isAtCommissionBottom() || customRatio >= 0.2) {
            setActiveCommissionSection('custom-inquiry');
            return;
          }
          const best = [...visible.entries()]
            .filter(([id, ratio]) => id !== 'commission-custom-inquiry' && ratio > 0)
            .sort((a, b) => b[1] - a[1])[0];
          if (best) setActiveCommissionSection(best[0].replace('commission-', ''));
        },
        { rootMargin: '-18% 0px -42% 0px', threshold: [0, 0.1, 0.2, 0.35, 0.6] }
      );
      renderedSections.forEach((section) => observer.observe(section));
    }

    window.addEventListener(
      'scroll',
      () => {
        if (isAtCommissionBottom()) setActiveCommissionSection('custom-inquiry');
      },
      { passive: true }
    );
  }

  /* FAQ */
  const faq = $('#faq-list');
  if (faq) {
    faq.innerHTML = site.faq
      .map(
        (item, index) =>
          `<article class="faq-item">
        <button type="button" aria-expanded="${index === 0 ? 'true' : 'false'}">
          <span>${String(index + 1).padStart(2, '0')}</span>
          <b>${escapeHtml(item.q)}</b>
          <em aria-hidden="true">+</em>
        </button>
        <div class="faq-answer" ${index === 0 ? '' : 'hidden'}>${escapeHtml(item.a)}</div>
      </article>`
      )
      .join('');

    faq.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      const answer = button.parentElement.querySelector('.faq-answer');
      const isOpen = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!isOpen));
      answer.hidden = isOpen;
    });
  }

  const tos = $('#tos-list');
  if (tos) {
    tos.innerHTML = site.tos
      .map(
        (item, index) =>
          `<article class="tos-card${item.paymentSchedule ? ' payment-terms' : ''}" id="tos-${index + 1}">
            <span>${String(index + 1).padStart(2, '0')}</span>
            <h2${item.paymentSchedule ? ' id="payments"' : ''}>${escapeHtml(item.title)}</h2>
            ${item.text
              .split('\n\n')
              .map((line) => `<p>${escapeHtml(line)}</p>`)
              .join('')}
            ${item.checklist ? `<ul>${item.checklist.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul>` : ''}
            ${
              item.paymentSchedule
                ? `<dl class="payment-stages">${item.stages.map(([total, terms]) => `<div><dt>${escapeHtml(total)}</dt><dd>${escapeHtml(terms)}</dd></div>`).join('')}</dl>
            <p>${escapeHtml(item.note)}</p>`
                : ''
            }
          </article>`
      )
      .join('');
  }

  const inquiryForm = $('#commission-form');
  if (inquiryForm) {
    const platformSelect = $('#inquiry-platform');
    const handleInput = $('#inquiry-handle');
    const detailsInput = $('#inquiry-details');
    const currencySelect = $('#inquiry-currency');
    const status = $('#inquiry-status');
    const fallback = $('#inquiry-copy-fallback');
    const submitButton = $('#send-inquiry');
    const emailLink = $('#email-inquiry');
    const availableServices = (site.commission?.sections || []).filter((section) => {
      const settings = (site.services || []).find((item) => item.name === section.serviceName);
      return settings?.showOnCommission !== false;
    });
    const params = new URLSearchParams(location.search);
    const requestedService = params.get('service');
    const requestedTier = params.get('tier');
    const requestedPack = params.get('pack');

    const editing = (id) => ['shorts', 'long-form'].includes(id);
    const money = (n) => window.FYMoney.format(n);
    const round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
    const serviceById = (id) => availableServices.find((s) => s.id === id);
    const enabled = (item) => item.enabled !== false;
    const vodId = 'vod-scrubbing';
    const deal = (id) => serviceById(id)?.packs?.find(enabled);
    function options(select, list, empty, selected) {
      select.replaceChildren(new Option(empty, ''), ...list.map((i) => new Option(i.name, i.name)));
      if (list.some((i) => i.name === selected)) select.value = selected;
      select.disabled = !list.length;
      select.closest('label').hidden = select.disabled;
    }
    function serviceColor(id) {
      return (
        {
          shorts: '#63eddf',
          'long-form': '#c4a0ff',
          thumbnails: '#ffce68',
          'vod-scrubbing': '#56f4c3',
          custom: '#ff96c6',
        }[id] || '#63eddf'
      );
    }

    function makeGroup(root, calc, notify, state = {}) {
      const box = document.getElementById('service-template').content.firstElementChild.cloneNode(true);
      const $ = (key) => box.querySelector('[data-part="' + key.slice(1) + '"]');
      root.append(box);
      const controls = box.querySelector('.calc-only');
      controls.hidden = !calc;
      if (!calc) {
        for (const part of ['vod-hours', 'main-hours']) {
          const input = $('#' + part);
          const field = document.createElement('div');
          field.className = 'vod-duration';
          field.innerHTML = `<label for="${part}">VOD hours</label><div class="hour-stepper"><button type="button" aria-label="Remove one VOD hour">−</button><button type="button" aria-label="Add one VOD hour">+</button></div>`;
          input.closest('label').replaceWith(field);
          const [minus, plus] = field.querySelectorAll('button');
          plus.before(input);
          input.inputMode = 'numeric';
          input.onfocus = () => input.select();
          for (const [button, delta] of [
            [minus, -1],
            [plus, 1],
          ]) {
            button.onclick = () => {
              input.value = Math.max(1, Math.round(input.valueAsNumber || 0) + delta);
              input.dispatchEvent(new Event('input', { bubbles: true }));
            };
          }
        }
        const note = document.createElement('p');
        note.className = 'estimate-note';
        note.textContent = 'Estimated prices · Final details by message.';
        $('#edit-extras').querySelector('h4').after(note);
      }
      const [price, qty, pct] = controls.querySelectorAll('input');
      for (const input of [price, qty, pct]) input.disabled = !calc;
      let manual = false;
      const rush = $('#rush'),
        privacy = $('#privacy');
      rush.checked = !!state.rush;
      privacy.checked = !!state.privacy;
      rush.onchange = privacy.onchange = notify;
      const costs = [$('#complexity'), $('#thumb-cost'), $('#vod-cost')];
      box.querySelector('.complexity-fields').hidden = !calc;
      costs.forEach((el) => {
        el.oninput = notify;
      });
      const fees = () => ({
        rush: rush.checked,
        privacy: privacy.checked,
        costs: costs.map((el) =>
          el.disabled ? 0 : Math.max(0, Number(el.value) || 0) * window.FYMoney.rate
        ),
      });
      const service = $('#inquiry-service'),
        tier = $('#inquiry-tier'),
        pack = $('#inquiry-pack'),
        hours = $('#main-hours');
      if (!calc) {
        pack.disabled = true;
        pack.closest('label').remove();
      }
      const vodHours = $('#vod-hours'),
        vodCheck = $('#vod-request'),
        coverCheck = $('#cover-request');
      service.add(new Option('Choose a service', ''));
      for (const s of availableServices) service.add(new Option(s.serviceName, s.id));
      service.add(new Option('Other / Custom project', 'custom'));
      const editPrep = serviceById(vodId)?.tiers.find((t) => enabled(t) && t.accent === 'edit-prep');
      $('#vod-package-name').textContent = editPrep?.name || '';
      const style = $('#cover-style');
      let covers = [];
      const editCount = () => (calc ? Math.max(1, Math.trunc(Number(qty.value) || 1)) : 1);
      const coverTier = () => covers.find((c) => c.kind === style.value);
      const rates = document.createElement('div');
      if (!calc) {
        rates.className = 'thumbnail-rates';
        rates.dataset.part = 'cover-settings';
        rates.setAttribute('role', 'radiogroup');
        rates.setAttribute('aria-label', 'Thumbnail style');
        $('#cover-settings').replaceWith(rates);
        rates.onchange = (e) => {
          if (e.target.checked && !e.target.disabled) {
            style.value = e.target.value;
            notify();
          }
        };
      }
      function populate(t = '', p = '') {
        const previous = style.value || state.style || 'Simple';
        const prefix = service.value === 'shorts' ? 'thumb-shorts-' : 'thumb-';
        covers = [];
        style.replaceChildren();
        rates.replaceChildren();
        for (const [suffix, kind] of [
          ['clean', 'Simple'],
          ['custom', 'Custom'],
        ]) {
          const item = serviceById('thumbnails')?.tiers.find((t) => t.accent === prefix + suffix);
          if (!item) continue;
          if (!calc) {
            const row = document.createElement('label');
            row.innerHTML = '<input type="radio" name="thumbnailStyle"><span></span><strong></strong>';
            row.firstChild.value = kind;
            row.querySelector('span').textContent = kind;
            row.dataset.price = item.price;
            row.dataset.available = String(enabled(item));
            if (!enabled(item))
              row.querySelector('span').insertAdjacentHTML('beforeend', ' <small>Unavailable</small>');
            rates.append(row);
          }
          if (!enabled(item)) continue;
          covers.push({ ...item, kind, name: item.name.replace('Complex', 'Custom') });
          style.add(new Option(kind, kind));
        }
        if (covers.some((c) => c.kind === previous)) style.value = previous;
        const s = serviceById(service.value);
        options(tier, (s?.tiers || []).filter(enabled), 'Not sure yet', t);
        if (calc)
          options(pack, editing(service.value) ? (s.packs || []).filter(enabled) : [], 'No bundle', p);
        hours.disabled = service.value !== vodId;
        hours.closest('label,.vod-duration').hidden = hours.disabled;
        $('#main-package').classList.toggle('inquiry-full', pack.disabled && hours.disabled);
        if (calc) {
          tier.options[0].textContent = 'Custom price';
          if (!t) tier.selectedIndex = tier.options.length > 1 ? 1 : 0;
        }
      }
      function selection() {
        const id = service.value;
        const s = serviceById(id);
        const bundle = calc ? s?.packs?.find((p) => p.name === pack.value && enabled(p)) : undefined;
        const rows = [
          {
            id,
            item: s?.tiers?.find((t) => t.name === tier.value && enabled(t)),
            bundle,
            hours,
            title: service.selectedOptions[0].textContent,
          },
        ];
        if (editing(id)) {
          if (coverCheck.checked && coverTier())
            rows.push({
              id: 'thumbnails',
              item: coverTier(),
              title: editCount() > 1 ? 'Thumbnails' : 'Thumbnail',
              customQty: editCount(),
            });
          if (vodCheck.checked && editPrep)
            rows.push({ id: vodId, item: editPrep, hours: vodHours, title: 'VOD Scrubbing' });
        }
        if (calc) {
          rows[0].customPrice = manual ? price.valueAsNumber * window.FYMoney.rate : undefined;
          rows[0].customQty = +qty.value;
          rows[0].customDiscount = +pct.value / 100;
        }
        return rows;
      }
      function refresh() {
        if (!calc) box.style.setProperty('--service-color', serviceColor(service.value));
        for (const [id, check, item] of [
          ['thumbnails', coverCheck, coverTier()],
          [vodId, vodCheck, editPrep],
        ]) {
          const card = $('#' + id + '-option');

          card.hidden = check.disabled = !editing(service.value) || !item;
          if (check.disabled) {
            check.checked = false;
            continue;
          }
          const discount = deal(id)?.discount || 0;
          const rate = round(parseFloat(item.price.replace(',', '.')) * (1 - discount));
          card.querySelector('small').textContent =
            '+' +
            money(rate) +
            (id === vodId ? ' / h' : service.value === 'shorts' ? ' · Shorts' : ' · Video');
          if (id === 'thumbnails' && !calc) {
            card.querySelector('small').textContent = coverCheck.checked
              ? 'Per thumbnail'
              : money(rate) + ' per thumbnail';
          } else if (id === 'thumbnails' && editCount() > 1) {
            card.querySelector('small').textContent =
              editCount() + ' × ' + money(rate) + ' = ' + money(rate * editCount());
          }
          card.querySelector('b').textContent = discount ? '−' + Math.round(discount * 100) + '%' : '';
        }
        $('#edit-extras').hidden = coverCheck.disabled && vodCheck.disabled;
        costs.forEach((el, i) => {
          el.parentElement.hidden = el.disabled =
            !calc || (i === 1 && !coverCheck.checked) || (i === 2 && !vodCheck.checked);
        });
        $('#cover-settings').hidden = !coverCheck.checked;
        style.disabled = !calc || !coverCheck.checked;
        for (const row of rates.children) {
          const radio = row.firstChild;
          radio.disabled = !coverCheck.checked || row.dataset.available !== 'true';
          radio.checked = coverCheck.checked && radio.value === style.value;
          row.lastChild.textContent = money(
            round(parseFloat(row.dataset.price) * (1 - (deal('thumbnails')?.discount || 0)))
          );
        }
        const count = editCount();
        if (calc) $('#cover-settings').dataset.count = count === 1 ? '1 thumbnail' : count + ' thumbnails';
        if (calc)
          for (const [i, c] of covers.entries()) {
            const price = round(parseFloat(c.price) * (1 - (deal('thumbnails')?.discount || 0)));
            style.options[i].textContent = c.kind + ' · ' + money(price);
          }
        $('#vod-settings').hidden = !vodCheck.checked;
        vodHours.disabled = !vodCheck.checked;
        if (!calc)
          for (const input of [hours, vodHours]) {
            input.previousElementSibling.disabled = input.disabled || !(input.valueAsNumber > 1);
            input.nextElementSibling.disabled = input.disabled;
          }
        if (calc) {
          qty.closest('label').hidden = service.value === vodId;
          price.closest('label').firstChild.nodeValue = 'Unit price (' + window.FYMoney.code + ')';
          if (!manual)
            price.value = ((parseFloat(selection()[0].item?.price) || 0) / window.FYMoney.rate).toFixed(2);
        }
      }
      function resetBundle() {
        const bundle = selection()[0].bundle;
        qty.value = bundle?.quantity || 1;
        pct.value = 100 * (bundle?.discount || 0);
      }
      service.value = state.id || '';
      populate(state.tier, state.pack);
      coverCheck.checked = !!state.cover;
      vodCheck.checked = !!state.vod;
      hours.value = state.hours ?? 1;
      vodHours.value = state.vodHours ?? 1;
      resetBundle();
      if (calc && state.inputs) {
        const saved = state.inputs;
        const amount = (v) => (v == null ? '' : (v / window.FYMoney.rate).toFixed(2));
        manual = saved.manual;
        if (manual) price.value = amount(saved.price);
        qty.value = saved.qty;
        pct.value = saved.pct;
        costs.forEach((field, i) => (field.value = amount(saved.costs[i])));
        tier.value = state.tier;
      }
      service.onchange = () => {
        manual = false;
        populate();
        resetBundle();
        notify();
      };
      tier.onchange = () => {
        manual = false;
        notify();
      };
      pack.onchange = () => {
        resetBundle();
        notify();
      };
      price.oninput = () => {
        manual = true;
        notify();
      };
      qty.oninput = pct.oninput = () => {
        pack.value = '';
        notify();
      };
      style.onchange = coverCheck.onchange = vodCheck.onchange = hours.oninput = vodHours.oninput = notify;
      const toPLN = (field) => (field.value === '' ? null : field.valueAsNumber * window.FYMoney.rate);
      const snapshot = () => ({
        inputs: calc
          ? { manual, price: toPLN(price), qty: qty.value, pct: pct.value, costs: costs.map(toPLN) }
          : undefined,
        rush: rush.checked,
        privacy: privacy.checked,
        id: service.value,
        tier: tier.value,
        pack: pack.value,
        cover: coverCheck.checked,
        style: style.value,
        vod: vodCheck.checked,
        hours: hours.value,
        vodHours: vodHours.value,
      });
      function extras() {
        const priced = (tier, id) => {
          const base = parseFloat(tier.price.replace(',', '.'));
          return { base, cost: round(base * (1 - (deal(id)?.discount || 0))) };
        };
        return {
          covers: covers.map((c) => ({ kind: c.kind, ...priced(c, 'thumbnails') })),
          cover: coverCheck.checked ? style.value : '',
          vod: editPrep ? priced(editPrep, vodId) : null,
          hours: vodCheck.checked ? Number(vodHours.value) || 0 : 0,
        };
      }
      return {
        box,
        service,
        refresh,
        selection,
        snapshot,
        fees,
        extras,
        convert: (ratio) => {
          costs.forEach((el) => window.FYMoney.convertInput(el, ratio));
          if (manual) window.FYMoney.convertInput(price, ratio);
        },
      };
    }
    function singleService(root, calc, notify, state) {
      root.replaceChildren();
      const group = makeGroup(root, calc, notify, state);
      group.box.style.setProperty('--service-color', '#51e7e1');
      for (const el of group.box.querySelectorAll('[data-part]'))
        el.id = (calc ? 'calc-' : '') + el.dataset.part;
      return group;
    }
    function estimateOrder(group = order, mixed = null) {
      const lines = group
        .selection()
        .filter((_, i) => !mixed || i === 0)
        .map(({ id, item, bundle, hours, title, customPrice, customQty, customDiscount }, index) => {
          const vod = id === vodId;
          const discount = index
            ? deal(id)?.discount || 0
            : Math.min(1, Math.max(0, customDiscount ?? bundle?.discount ?? 0));
          const unitMinimum = group === order && id === 'thumbnails';
          const minimum = unitMinimum;
          const qty = unitMinimum
            ? 1
            : vod
              ? hours.valueAsNumber
              : Math.max(1, Math.trunc(customQty ?? bundle?.quantity ?? 1));
          const tierPrice = (t) => parseFloat(t?.price?.replace(',', '.'));
          const price = customPrice ?? tierPrice(item);
          const known = Number.isFinite(price) && price >= 0 && (!vod || hours.validity.valid) && qty > 0;
          const base =
            mixed && !index
              ? mixed.every((r) => Number.isFinite(r.base) && Number.isFinite(r.extra))
                ? round(mixed.reduce((sum, r) => sum + r.base, 0))
                : null
              : known
                ? round(price * qty)
                : null;
          const cost = base !== null ? round(base * (1 - discount)) : null;

          const details =
            unitMinimum && index && id === 'thumbnails'
              ? [item.kind, 'per thumbnail', discount ? '−' + Math.round(discount * 100) + '%' : null]
                  .filter(Boolean)
                  .join(' · ')
              : [
                  mixed && !index
                    ? [...new Set(mixed.map((r) => r.label.split(' · ')[1]))].join(' + ')
                    : customPrice != null
                      ? (item?.name || 'Custom') + ' at ' + money(customPrice)
                      : item?.name || 'To be confirmed',
                  bundle?.name,
                  !vod && qty > 1 ? '× ' + qty : null,
                  minimum ? 'per thumbnail' : vod && known ? qty + ' h' : null,
                  discount ? '−' + Math.round(discount * 100) + '%' : null,
                ]
                  .filter(Boolean)
                  .join(' · ');
          return {
            color: serviceColor(id),
            id,
            title,
            details,
            cost,
            base,
            discount,
            minimum,
            addon: index > 0,
          };
        });
      const { rush, privacy, costs } = group.fees();
      if (mixed) {
        costs[0] = round(mixed.reduce((sum, r) => sum + (r.extra || 0), 0));
        const extras = mixed.flatMap((r) => r.adds);
        for (const [k, id] of ['thumbnails', 'vod-scrubbing'].entries()) {
          const items = extras.filter((a) => a.id === id);
          const sum = (key) => round(items.reduce((n, a) => n + a[key], 0));
          costs[k + 1] = sum('extra');
          if (!items.length) continue;
          const vod = k === 1;
          const qty = vod
            ? sum('qty') + ' h'
            : Array.from(
                new Set(items.map((a) => a.name)),
                (name) => items.filter((a) => a.name === name).length + ' × ' + name.split(' ')[0]
              ).join(' + ');
          const discount = deal(id)?.discount || 0;
          lines.push({
            id,
            title: vod ? 'VOD Scrubbing' : 'Thumbnails',
            details: qty + (discount ? ' · −' + Math.round(discount * 100) + '%' : ''),
            addon: true,
            base: sum('base'),
            cost: sum('cost'),
            discount,
          });
        }
      }
      const net = lines.some((l) => l.cost === null)
        ? null
        : round(lines.reduce((sum, l) => sum + l.cost, 0));
      function charge(kind, label, value) {
        lines.push({ kind, color: '#ff9db7', title: label, details: '', cost: value, base: 0, addon: true });
      }
      if (rush) charge('rush', 'Rush Fee (+35%)', net === null ? null : round(net * 0.35));
      if (privacy) charge('privacy', 'Privacy Fee (+25%)', net === null ? null : round(net * 0.25));
      costs.forEach((value, k) => {
        if (value) charge('extra', ['Complexity', 'Thumbnail complexity', 'VOD complexity'][k], round(value));
      });
      const complete = lines.every((l) => l.cost !== null);
      const subtotal = round(lines.reduce((sum, l) => sum + (l.cost ?? 0), 0));
      const fee = complete ? round(subtotal * 0.05) : null;
      return {
        lines,
        subtotal,
        fee,
        minimum: lines.some((l) => l.minimum),
        total: complete ? round(subtotal + fee) : null,
      };
    }
    const { briefs, packageBriefs, extraBriefs, styleReferences } = site.contactForm;
    const references = $('#style-references');
    references.textContent = styleReferences;

    function updateBrief() {
      const [service, ...extras] = order.selection();
      const main = packageBriefs[service.item?.name] || briefs[service.id] || briefs.custom;
      const hints = extras.map(({ id }) => extraBriefs[id]);
      $('#inquiry-guidance').textContent = [main, ...hints].filter(Boolean).join(' ');
      references.hidden = !service.id || service.id === vodId || !styleReferences;
      detailsInput.placeholder = service.id === vodId
        ? 'Paste your VOD links and describe the moments you’re looking for.'
        : 'Tell me about your project.';
    }

    function renderServiceLines(lines) {
      const summary = $('#service-summary');
      summary.replaceChildren();
      lines.forEach(
        ({ title, details, cost, base, discount, color, addon, kind: costKind, minimum: unit }) => {
          const line = document.createElement('div');
          line.className = addon ? 'group-extra' : 'group-title';
          if (!costKind && order.service.value) {
            line.classList.add('service-entry');
            line.style.setProperty('--item-color', color);
          }
          const name = document.createElement('dt'),
            amount = document.createElement('dd'),
            info = document.createElement('small');
          name.textContent = title;
          info.textContent = details;
          name.append(info);
          if (discount) info.className = 'order-saving';
          if (discount && cost !== null) {
            const old = document.createElement('del');
            old.textContent = money(base);
            amount.append(old);
          }
          amount.append(cost === null ? 'Quote' : money(cost) + (unit ? '+' : ''));
          line.append(name, amount);
          summary.append(line);
        }
      );
    }

    function sync() {
      order.refresh();
      const optional = order.service.value === 'custom';
      for (const field of ['deadline', 'budget']) {
        inquiryForm.elements.namedItem(field).required = !optional;
        const marker = document.getElementById(field + '-marker');
        marker.textContent = optional ? '(optional)' : '*';
        marker.classList.toggle('field-optional', optional);
      }
      const { lines, fee, total, minimum } = estimateOrder();
      renderServiceLines(lines);
      updateBrief();
      $('#plan-preview').textContent =
        total === null || minimum
          ? 'Schedule confirmed with final quote'
          : 'Estimated split · ' + window.FYMoney.plan(total);
      $('#summary-processing').textContent = fee === null ? 'After quote' : '+' + money(fee);
      $('#order-summary .order-estimate span').textContent = minimum ? 'Minimum estimate' : 'Estimated total';
      $('#estimate-scope').textContent = minimum ? 'Based on 1 thumbnail. ' : '';
      const invalidHours = order.box.querySelector('.vod-duration input:enabled:invalid');
      const summaryPrice = $('#summary-price');
      summaryPrice.toggleAttribute('data-pending', total === null || !!invalidHours);
      summaryPrice.textContent = invalidHours
        ? 'Enter whole hours (min. 1)'
        : total !== null
          ? money(total) + (minimum ? '+' : '')
          : lines.some((l) => l.id === 'custom')
            ? 'Custom quote'
            : 'Select a package';
    }
    window.addEventListener('currencychange', sync);
    const bundleLink =
      [vodId, 'thumbnails'].includes(requestedService) &&
      requestedPack &&
      (requestedPack === deal(requestedService)?.name ||
        requestedPack === 'VOD + Editing Rate' ||
        requestedPack === 'Edited Video Thumbnail');
    const edit = availableServices.find((s) => editing(s.id));
    const order = singleService(
      $('#order-lines'),
      false,
      sync,
      bundleLink && edit
        ? { id: edit.id, cover: requestedService === 'thumbnails', vod: requestedService === vodId }
        : {
            id: serviceById(requestedService) || requestedService === 'custom' ? requestedService : '',
            tier: requestedTier,
          }
    );
    sync();
    window.FYOrders = {
      singleService,
      serviceColor,
      estimateOrder,
      snapshot: order.snapshot,
      first: availableServices[0]?.id,
    };
    platformSelect.addEventListener('change', () => {
      const discord = platformSelect.value === 'Discord';
      $('#inquiry-handle-label').textContent = discord ? 'Discord username *' : 'X / Twitter handle *';
      handleInput.placeholder = discord ? 'Your Discord username' : '@yourhandle';
    });

    const buildInquiry = (requireConsent = false, format = 'discord') => {
      for (const name of ['name', 'handle', 'details']) {
        const field = inquiryForm.elements.namedItem(name);
        field.setCustomValidity(field.value.trim() ? '' : 'Please fill out this field.');
      }
      // Copying or opening email doesn't require third-party delivery consent.
      const budgetField = inquiryForm.elements.namedItem('budget');
      const amount = budgetField.value.trim().replace(',', '.');
      budgetField.setCustomValidity(
        !amount || (/^\d+(?:\.\d{1,2})?$/.test(amount) && Number(amount) > 0)
          ? ''
          : 'Enter a positive amount, e.g. 300 or 300.50.'
      );
      const valid = inquiryForm.reportValidity();
      if (!valid) return null;
      const data = new FormData(inquiryForm);
      const estimate = estimateOrder();
      const serviceName = estimate.lines
        .filter((l) => !l.addon)
        .map((l) => l.title)
        .join(' + ');
      const rawBudget = String(data.get('budget') || '')
        .trim()
        .replace(/\s*(PLN|EUR|USD|€|\$)\s*$/i, '')
        .trim();
      const budget = rawBudget ? `${rawBudget} ${currencySelect.value}` : 'Not specified';
      const subject = `Fyeniks commission inquiry: ${serviceName}`;
      const values = [
        ...estimate.lines.map((l, i) => [
          l.kind ? 'Fee' : l.addon ? 'Add-on' : 'Service',
          l.title +
            (l.details ? ' · ' + l.details : '') +
            ' · ' +
            (l.cost === null ? 'Quote' : money(l.cost) + (l.minimum ? '+' : '')),
        ]),
        ['Processing fee (5%)', estimate.fee === null ? 'After quote' : money(estimate.fee)],
        [
          estimate.minimum ? 'Minimum estimate' : 'Estimated price',
          estimate.total == null
            ? 'Custom quote needed'
            : money(estimate.total) + (estimate.minimum ? '+' : ''),
        ],
        ...(estimate.minimum ? [['Scope', 'Final quantities and price to be confirmed in messages.']] : []),
        null,
        [
          'Stripe',
          estimate.minimum || estimate.total === null
            ? 'Schedule confirmed with final quote'
            : window.FYMoney.plan(estimate.total),
        ],
        ['Creator', String(data.get('name')).trim()],
        ['Email', String(data.get('email')).trim()],
        [String(data.get('platform') || 'Contact'), String(data.get('handle')).trim()],
        ['Deadline', data.get('deadline') || 'Not specified'],
        ['Budget', budget],
      ];
      const details = String(data.get('details')).trim().split(/\r?\n/);
      // Discord supports Markdown quotes and bold. X DMs and mailto bodies are plain-text,
      // so don't add literal ** that those clients would render as punctuation.
      const discord = format === 'discord';
      const safeBold = (value) => `**${String(value).replace(/\*\*/g, '')}**`;
      const formattedLines = values.map((item) =>
        !item ? '' : discord ? `> ${item[0]}: ${safeBold(item[1])}` : `${item[0]}: ${item[1]}`
      );
      const body = [
        '✦ Fyeniks commission inquiry:',
        '',
        ...formattedLines,
        '',
        discord ? '> **Project details:**' : 'Project details:',
        ...details.map((line) => (discord ? `> ${line}` : line)),
      ].join('\n');
      return { subject, body, contact: String(data.get('email') || '').trim() };
    };
    const mailtoHref = ({ subject, body }) => {
      const recipient = String(site.links?.email || 'mailto:').split('?')[0];
      return `${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    };
    inquiryForm.addEventListener('input', (event) => {
      event.target.setCustomValidity?.('');
      status.textContent = '';
      status.dataset.state = '';
      fallback.hidden = true;
    });
    emailLink.addEventListener('click', (event) => {
      const inquiry = buildInquiry(false, 'email');
      if (!inquiry) {
        event.preventDefault();
        return;
      }
      emailLink.href = mailtoHref(inquiry);
    });
    // A separate message format for each destination, with consistent validated data.
    $$('[data-copy-inquiry]', inquiryForm).forEach((button) =>
      button.addEventListener('click', async () => {
        const format = button.dataset.copyInquiry || 'discord';
        const inquiry = buildInquiry(false, format);
        if (!inquiry) return;
        const message = inquiry.body;
        try {
          await navigator.clipboard.writeText(message);
          status.textContent = `Message for ${format === 'x' ? 'X' : format === 'email' ? 'email' : 'Discord'} copied.`;
          status.dataset.state = 'success';
        } catch (_) {
          fallback.value = message;
          fallback.hidden = false;
          fallback.focus();
          fallback.select();
          status.textContent = 'Copy the prepared message from the field below.';
        }
      })
    );
    inquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const inquiry = buildInquiry(false, 'email');
      if (inquiry) window.location.href = mailtoHref(inquiry);
    });
  }

  const contactLinks = $('#contact-links');
  if (contactLinks) {
    const contactOrder = ['discord', 'x', 'email'];
    contactLinks.innerHTML = site.socials
      .filter((item) => contactOrder.includes(item.key))
      .sort((a, b) => contactOrder.indexOf(a.key) - contactOrder.indexOf(b.key))
      .map((item) => {
        const href = site.links[item.key];
        const discord = item.key === 'discord';
        const note =
          !discord && item.contactNote ? `<em class="contact-note">${escapeHtml(item.contactNote)}</em>` : '';
        const featured = !discord && item.contactNote ? ' contact-link-featured' : '';
        const tag = discord ? 'button' : 'a';
        const attrs = discord
          ? ' type="button" data-copy-discord="Fyeniks" title="Copy Discord username"'
          : ` href="${escapeHtml(href)}"${linkAttrs(href)}`;
        return `<${tag} class="contact-link${featured}" data-link-key="${escapeHtml(item.key)}"${attrs}>
          <span class="contact-icon">${icon(item.icon)}</span>
          <span class="contact-link-copy">
            <span class="contact-link-label-row"><small>${escapeHtml(item.label)}</small>${note}</span>
            <strong>${escapeHtml(item.handle)}</strong>
          </span>
          <b aria-hidden="true">${cardAction(discord)}</b>
        </${tag}>`;
      })
      .join('');
  }

  const emailButton = $('[data-email-button]');
  if (emailButton) emailButton.href = site.links.email;

  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const elements = document.querySelectorAll(
      '.portfolio-spotlight, .portfolio-card, .commission-service-section, .order-fieldset'
    );
    if (elements.length) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px 30px 0px', threshold: 0.04 }
      );
      elements.forEach((element) => {
        element.classList.add('reveal-ready');
        revealObserver.observe(element);
      });
    }
  }

  const card = $('#hubCard');
  const stage = card && card.closest('.hub-stage');
  if (card && stage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let tiltFrame = 0;
    let pointerX = window.innerWidth * 0.5;
    let pointerY = window.innerHeight * 0.5;

    const cancelPendingTilt = () => {
      if (tiltFrame) {
        cancelAnimationFrame(tiltFrame);
        tiltFrame = 0;
      }
    };

    const drawTilt = () => {
      tiltFrame = 0;
      if (window.innerWidth < 900) return;

      const nx = Math.max(-1, Math.min(1, (pointerX / window.innerWidth - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (pointerY / window.innerHeight - 0.5) * 2));

      const rotateY = nx * 2.1;
      const rotateX = -ny * 1.6;
      card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(4px)`;
    };

    const requestTilt = () => {
      cancelPendingTilt();
      tiltFrame = requestAnimationFrame(drawTilt);
    };

    document.addEventListener(
      'pointermove',
      (event) => {
        if (window.innerWidth < 900) return;
        pointerX = event.clientX;
        pointerY = event.clientY;
        requestTilt();
      },
      { passive: true }
    );

    window.addEventListener('resize', requestTilt, { passive: true });
  }
})();
