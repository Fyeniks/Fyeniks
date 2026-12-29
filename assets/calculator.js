(() => {
  'use strict';
  const trigger = document.getElementById('fy-calculator-trigger');
  const dialog = document.getElementById('fy-calculator-dialog');
  if (!trigger || !dialog) return;
  const $ = (id) => document.getElementById('fy-calc-' + id);
  const number = (id) => Math.max(0, Number($(id).value) || 0);
  const rounded = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
  const money = (n) => rounded(n).toFixed(2) + ' ' + window.FYMoney.code;
  // Keep the PDF and clipboard amounts plain, group digits only on screen.
  const readableAmount = (text) => text.replace(/\B(?=(\d{3})+\.)/g, '\u202f');
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
  let copyText = '';
  const api = window.FYOrders;

  // Keep the copied quote and PDF on the same per-edit breakdown.
  function editBreakdown(quote, rate) {
    const main = quote.lines[0];
    const percent = rounded(main.discount * 100);
    const price = (n) => money(n / rate);
    const equation = (cost, extra) =>
      price(cost) + (extra ? ' + ' + price(extra) + ' complexity = ' + price(cost + extra) : '');
    const netLabel = percent ? 'After ' + percent + '% off' : 'Edit';
    if (!quote.mixed) {
      if (!['shorts', 'long-form'].includes(main.id) || main.cost == null) return [];
      const quantity = Math.max(1, Math.trunc(Number(quote.group.snapshot().inputs.qty) || 1));
      const extra = quote.group.fees().costs[0];
      const unit = quantity > 1 ? ' (' + price(main.cost / quantity) + ' each x ' + quantity + ')' : '';
      return [
        {
          name: quantity > 1 ? 'Edits' : 'Edit',
          lines: [netLabel + unit + ': ' + equation(main.cost, extra)],
          amount: price(main.cost + extra),
        },
      ];
    }
    let base = 0,
      allocated = 0;
    return quote.mixed.map((r, i) => {
      base += r.base;
      const through = i === quote.mixed.length - 1 ? main.cost : rounded(base * (1 - main.discount));
      const discounted = rounded(through - allocated);
      allocated = through;
      const lines = [netLabel + ': ' + equation(discounted, r.extra)];
      for (const a of r.adds) lines.push(a.name + ': ' + equation(a.cost, a.extra));
      return {
        name: r.label,
        lines,
        amount: price(discounted + r.extra + r.adds.reduce((sum, a) => sum + a.cost + a.extra, 0)),
      };
    });
  }

  // Local, text-based A4 export. Use the same calculated amounts as the preview.
  function downloadEstimate(quotes, rate, totals, total, schedule) {
    const stamp = new Date().toLocaleDateString('en-CA');
    const pages = [];

    const ink = '0.96 0.96 0.98',
      muted = '0.76 0.76 0.81',
      accent = '0.22 0.96 0.96';
    const dark = '0.047 0.047 0.053',
      mint = '0.27 1 0.73',
      violet = '0.76 0.65 1',
      rule = '0.21 0.21 0.24';
    let page, y;
    const plain = (value) =>
      String(value)
        .replace(/[−\p{Dash_Punctuation}]/gu, '-')
        .replace(/×/g, 'x')
        .replace(/·/g, ' / ')
        .replace(/[^ -~]/g, ' ');
    // Standard PDF Helvetica glyph widths in thousandths of an em.
    const metrics = [
      [
        278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556,
        556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778,
        722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278,
        278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
        556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
      ],
      [
        278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556,
        556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778,
        722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333,
        278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
        611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
      ],
    ];
    const width = (str, size, bold) =>
      ([...str].reduce((n, c) => n + metrics[+bold][c.charCodeAt(0) - 32], 0) * size) / 1000;
    function textAt(str, x, top, size = 10, bold = false, color = ink, right = false) {
      str = plain(str);
      if (right) x -= width(str, size, bold);
      const escaped = str.replace(/[()\\]/g, '\\$&');
      page.push(
        'BT /F' +
          (bold ? 2 : 1) +
          ' ' +
          size +
          ' Tf ' +
          color +
          ' rg ' +
          x.toFixed(2) +
          ' ' +
          (842 - top) +
          ' Td (' +
          escaped +
          ') Tj ET'
      );
    }
    function bar(top, height, color) {
      page.push(color + ' rg 38 ' + (842 - top - height) + ' 519 ' + height + ' re f');
    }
    function start() {
      page = [];
      pages.push(page);
      page.push(dark + ' rg 0 0 595 842 re f');
      page.push(accent + ' rg 54 814 m 58 799 l 73 795 l 58 791 l 54 776 l 50 791 l 35 795 l 50 799 l f');
      textAt('FYENIKS', 83, 55, 23, true);
      textAt('PROJECT ESTIMATE', 557, 44, 11, true, accent, true);
      textAt(stamp + '   /   ' + window.FYMoney.code, 557, 61, 10, false, muted, true);
      bar(77, 1, rule);
      page.push(violet + ' rg 38 764 104 2 re f');
      y = 96;
    }
    function room(h) {
      if (y + h > 779) start();
    }
    function heading(title, price, tone) {
      bar(y, 30, '0.105 0.102 0.135');
      page.push(tone + ' rg 38 ' + (812 - y) + ' 3 30 re f');
      textAt(title, 49, y + 20, 11, true, tone);
      textAt(price, 547, y + 20, 11, true, ink, true);
      y += 36;
    }
    function wrap(str) {
      const arr = [''];
      for (const word of plain(str).split(/\s+/)) {
        const line = (arr[arr.length - 1] + ' ' + word).trim();
        if (width(line, 9, false) > 470) arr.push(word);
        else arr[arr.length - 1] = line;
      }
      return str ? arr : [];
    }
    function entry(label, price, notes = [], bold = false) {
      textAt(label, 48, y + 13, 10, bold);
      textAt(price, 547, y + 13, 10, true, bold ? accent : ink, true);
      y += 19;
      for (const line of notes) {
        textAt(line, 48, y + 8, 9, false, muted);
        y += 12;
      }
      y += 1;
      bar(y, 0.5, rule);
      y += 3;
    }
    start();
    for (const q of quotes) {
      const tone = q.group.color
        .slice(1)
        .match(/../g)
        .map((pair) => (parseInt(pair, 16) / 255).toFixed(3))
        .join(' ');
      room(105);
      heading(q.title, q.amount, tone);
      function reserve(h) {
        if (y + h > 770) {
          start();
          heading(q.title + ' (continued)', '', tone);
        }
      }
      for (const l of q.lines) {
        const note = wrap(l.details);
        reserve(26 + note.length * 12);
        entry(l.title, money(l.cost / rate), note);
      }
      const edits = editBreakdown(q, rate);
      if (edits.length && (q.mixed || q.lines[0].discount || q.group.fees().costs[0])) {
        if (q.mixed) {
          reserve(105);
          textAt('EDIT DETAILS   /   Included above, before service fees', 48, y + 17, 9, true, violet);
          y += 27;
        }
        for (const edit of edits) {
          const notes = edit.lines.flatMap(wrap);
          reserve(23 + 12 * notes.length);
          entry(
            q.mixed ? edit.name : 'Editing incl. complexity (before extras and fees)',
            edit.amount,
            notes,
            true
          );
        }
      }
      y += 10;
    }
    const rows = totals.filter((r, i) => !i || r[1]);
    room(110 + rows.length * 23);
    textAt('SUMMARY', 38, y + 15, 12, true, accent);
    y += 25;
    for (const [label, amt] of rows) entry(label, money(amt));
    y += 6;
    bar(y, 36, mint);
    textAt('Estimated total', 48, y + 23, 13, true, dark);
    textAt(money(total), 547, y + 23, 13, true, dark, true);
    textAt('Stripe - ' + schedule, 38, y + 54, 9, true, muted);
    textAt('Final price and project details will be confirmed in messages.', 38, y + 70, 9, false, muted);
    const objects = [
      '',
      '<< /Type /Catalog /Pages 2 0 R >>',
      '',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
    ];
    const ids = [];
    pages.forEach((commands, i) => {
      page = commands;
      bar(790, 1, rule);
      textAt('fyeniks.xyz', 38, 808, 10, true, accent);
      textAt(i + 1 + ' / ' + pages.length, 557, 808, 10, false, muted, true);
      const stream = page.join('\n') + '\n';
      const id = objects.length;
      ids.push(id + ' 0 R');
      objects.push(
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' +
          (id + 1) +
          ' 0 R >>',
        '<< /Length ' + stream.length + ' >>\nstream\n' + stream + 'endstream'
      );
    });
    objects[2] = '<< /Type /Pages /Count ' + ids.length + ' /Kids [' + ids.join(' ') + '] >>';
    let pdf = '%PDF-1.4\n',
      xref = 'xref\n0 ' + objects.length + '\n0000000000 65535 f \n';
    for (let i = 1; i < objects.length; i++) {
      xref += String(pdf.length).padStart(10, '0') + ' 00000 n \n';
      pdf += i + ' 0 obj\n' + objects[i] + '\nendobj\n';
    }
    pdf +=
      xref +
      'trailer\n<< /Size ' +
      objects.length +
      ' /Root 1 0 R >>\nstartxref\n' +
      pdf.length +
      '\n%%EOF\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
    a.download = 'Fyeniks-estimate-' + stamp.replace(/\//g, '-') + '.pdf';
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  let lastChoice;
  // Anchor the native spinner at the current cents, including converted amounts.
  function setupCost(field) {
    field.step = '1';
    field.placeholder = '0.00';
    const selectZero = () => {
      if (field.valueAsNumber === 0) field.value = '';
    };
    field.addEventListener('focus', selectZero);
    field.addEventListener('click', selectZero);
    field.addEventListener('blur', () => {
      if (!field.validity.badInput && (!field.value || field.valueAsNumber === 0)) field.value = '0.00';
    });
    syncStep(field);
  }
  function syncStep(field) {
    const cents = Math.max(0, Math.round((field.valueAsNumber || 0) * 100) % 100);
    const min = String(cents / 100);
    if (field.min !== min) field.min = min;
  }
  function row(id, amount, negative = false) {
    const el = $(`${id}-row`);
    el.hidden = rounded(amount) === 0;
    if (!el.hidden)
      $(
        id === 'saving'
          ? 'saving'
          : id === 'fixed-discount'
            ? 'fixed-saving'
            : id === 'rush'
              ? 'rush-value'
              : id === 'privacy'
                ? 'privacy-value'
                : id === 'other'
                  ? 'other-value'
                  : id === 'extra'
                    ? 'extra-value'
                    : 'fee'
      ).textContent = (negative ? '−' : '+') + readableAmount(money(amount));
  }
  // Preserve edited rows when switching between bundles of the same format.
  function makeExtras(row, kind, index, defaults) {
    const panel = document.createElement('details');
    panel.className = 'edit-options';
    panel.innerHTML = `<summary></summary><div>
      <label>Thumbnail<select class="thumb-style"></select></label>
      <label>Thumbnail complexity<input type="number" min="0" step=".01" value="0" inputmode="decimal"></label>
      <label>VOD hours · Edit Preparation<input type="number" min="0" step="1" value="0"></label>
      <label>VOD complexity<input type="number" min="0" step=".01" value="0" inputmode="decimal"></label>
    </div>`;
    const [thumb, tc, hours, vc] = panel.querySelectorAll('select,input');
    thumb.add(new Option('None', ''));
    for (const c of defaults.covers) thumb.add(new Option(c.kind, c.kind));
    if (defaults.cover && (!defaults.firstOnly || index === 0)) thumb.value = defaults.cover;
    hours.value = index === 0 ? defaults.hours : 0;
    hours.disabled = !defaults.vod;
    if (!defaults.vod) hours.parentElement.hidden = true;
    for (const input of [thumb, tc, hours, vc]) {
      input.setAttribute(
        'aria-label',
        kind + ' ' + (index + 1) + ' ' + input.parentElement.firstChild.textContent
      );
    }
    setupCost(tc);
    setupCost(vc);
    const fields = { panel, thumb, tc, hours, vc, tcPLN: 0, vcPLN: 0 };
    tc.oninput = () => {
      fields.tcPLN = Number(tc.value) * window.FYMoney.rate;
      update();
    };
    vc.oninput = () => {
      fields.vcPLN = Number(vc.value) * window.FYMoney.rate;
      update();
    };
    thumb.onchange = hours.oninput = update;
    row.el.append(panel);
    row.fields = fields;
  }
  function readExtras(row, defaults) {
    const { panel, thumb, tc, hours, vc, tcPLN, vcPLN } = row.fields;
    const rate = window.FYMoney.rate;
    if (row.rate !== rate) {
      if (defaults.vod)
        hours.parentElement.firstChild.nodeValue = 'VOD hours · ' + money(defaults.vod.cost / rate) + ' / h';
      tc.value = (tcPLN / rate).toFixed(2);
      vc.value = (vcPLN / rate).toFixed(2);
      defaults.covers.forEach(
        (c, i) => (thumb.options[i + 1].textContent = c.kind + ' · ' + money(c.cost / rate))
      );
    }
    syncStep(tc);
    syncStep(vc);
    const cover = defaults.covers.find((c) => c.kind === thumb.value);
    const h = hours.validity.valid ? Number(hours.value) : 0;
    tc.disabled = !cover;
    vc.disabled = !h;
    const adds = [];
    if (cover)
      adds.push({
        id: 'thumbnails',
        name: cover.kind + ' thumbnail',
        base: cover.base,
        cost: cover.cost,
        extra: tcPLN,
        qty: 1,
      });
    if (h)
      adds.push({
        id: 'vod-scrubbing',
        name: 'VOD ' + h + ' h',
        base: defaults.vod.base * h,
        cost: rounded(defaults.vod.cost * h),
        extra: vcPLN,
        qty: h,
      });
    const label = adds
      .map((a) => a.name + ' · ' + money(a.cost / rate) + (a.extra ? ' + ' + money(a.extra / rate) : ''))
      .join(' / ');
    panel.querySelector('summary').textContent = label || '+ Add thumbnail or VOD';
    panel.classList.toggle('has-options', !!adds.length);
    row.adds = adds;
  }
  function bundleRows(group) {
    const box = group.box;
    const main = group.selection()[0];
    const count = main.bundle?.quantity || 0;
    const mix = box.querySelector('.mix');
    const active = count > 1;
    mix.hidden = !active;
    box.querySelector('.calc-only').hidden = active;
    box.querySelector('[data-part="main-package"]').firstChild.nodeValue = active
      ? 'Default package'
      : 'Package';
    const table = group.costTable;
    const complexity = table.querySelector('[data-part="complexity"]');
    complexity.disabled = complexity.closest('label').hidden = active;
    table.hidden = active;
    if (active) {
      box.querySelector('[data-part="edit-extras"]').hidden = true;
      for (const input of table.querySelectorAll('input')) input.disabled = true;
    }
    if (!active) return null;
    box.querySelector('[data-part="vod-hours"]').disabled = true;
    const rate = window.FYMoney.rate;
    const choices = window.SITE.commission.sections
      .find((s) => s.id === main.id)
      .tiers.filter((t) => t.enabled !== false);
    const kind = main.id === 'shorts' ? 'Short' : 'Video';
    const cache = (group.mixCache ??= new Map());
    if (!cache.has(main.id)) cache.set(main.id, []);
    const rows = cache.get(main.id);
    const holder = mix.querySelector('.mix-body');
    const defaults = group.extras();
    defaults.firstOnly = group.firstOnly;
    if (!mix.querySelector('.mix-tools')) {
      const tools = document.createElement('div');
      tools.className = 'mix-tools';
      tools.innerHTML =
        '<select aria-label="Set thumbnails for all edits"><option value="">All thumbnails…</option></select>';
      const bulk = tools.querySelector('select');
      bulk.add(new Option('No thumbnails', 'none'));
      for (const c of defaults.covers) bulk.add(new Option(c.kind + ' for all', c.kind));
      bulk.onchange = () => {
        if (!bulk.value) return;
        for (const row of holder.querySelectorAll('.mix-line:not([hidden]) .thumb-style'))
          row.value = bulk.value === 'none' ? '' : bulk.value;
        bulk.value = '';
        update();
      };
      const expand = document.createElement('button');
      expand.type = 'button';
      expand.textContent = 'Expand extras';
      expand.onclick = () => {
        const panels = [...holder.querySelectorAll('.mix-line:not([hidden]) details')];
        const open = panels.some((panel) => !panel.open);
        for (const panel of panels) panel.open = open;
        expand.textContent = open ? 'Collapse extras' : 'Expand extras';
      };
      holder.addEventListener(
        'toggle',
        () =>
          (expand.textContent = holder.querySelector('.mix-line:not([hidden]) details:not([open])')
            ? 'Expand extras'
            : 'Collapse extras'),
        true
      );
      const jump = document.createElement('select');
      jump.setAttribute('aria-label', 'Jump to edit');
      jump.onchange = () => {
        if (jump.value) {
          const line = holder.children[Number(jump.value) - 1];
          line.scrollIntoView({ block: 'center' });
          line.querySelector('select').focus({ preventScroll: true });
          jump.selectedIndex = 0;
        }
      };
      tools.append(expand, jump);
      mix.querySelector('.mix-scroll').before(tools);
    }
    if (holder.dataset.service !== main.id) {
      holder.replaceChildren();
      holder.dataset.service = main.id;
    }
    const jump = mix.querySelector('.mix-tools select:last-child');
    if (jump.dataset.pack !== kind + count) {
      jump.dataset.pack = kind + count;
      jump.replaceChildren(new Option('Jump to…', ''));
      for (let i = 1; i <= count; i++) jump.add(new Option(kind + ' ' + i, String(i)));
    }
    mix.querySelector('.mix-label').textContent =
      count + ' ' + kind.toLowerCase() + 's · ' + window.FYMoney.code;
    mix.querySelector('.mix-discount').textContent =
      '−' + Math.round(main.bundle.discount * 100) + '% on base prices';
    for (let i = rows.length; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'mix-line';
      el.innerHTML =
        '<span></span><select></select><input type="number" step="0.01" min="0" required inputmode="decimal"><input type="number" step="0.01" min="0" value="0" inputmode="decimal">';
      const [num, select, base, extra] = el.children;
      num.className = 'edit-index';
      num.textContent = kind + ' ' + String(i + 1).padStart(2, '0');
      const amount = document.createElement('strong');
      amount.className = 'edit-amount';
      el.append(amount);
      for (const [field, title] of [
        [select, 'Package'],
        [base, 'Base price'],
        [extra, 'Complexity +'],
      ]) {
        const caption = document.createElement('span');
        caption.className = 'edit-caption';
        caption.textContent = title;
        el.append(caption);
      }
      const reset = document.createElement('button');
      reset.type = 'button';
      reset.className = 'reset-edit';
      reset.textContent = '↺ Use default';
      reset.setAttribute('aria-label', 'Use default package and price for ' + kind + ' ' + (i + 1));
      el.append(reset);
      for (const choice of choices) select.add(new Option(choice.name, choice.name));
      [select, base, extra].forEach((input, k) =>
        input.setAttribute(
          'aria-label',
          kind + ' ' + (i + 1) + ' ' + ['package', 'base price', 'complexity'][k]
        )
      );
      const row = { el, select, base, extra, amount, reset, extraPLN: 0 };
      reset.onclick = () => {
        row.chosen = undefined;
        row.manual = false;
        update();
        select.focus({ preventScroll: true });
      };
      select.onchange = () => {
        row.chosen = select.value;
        row.manual = false;
        update();
      };
      base.oninput = () => {
        row.chosen = select.value;
        row.manual = true;
        row.basePLN = base.valueAsNumber * window.FYMoney.rate;
        update();
      };
      setupCost(extra);
      extra.oninput = () => {
        row.extraPLN = Number(extra.value) * window.FYMoney.rate;
        update();
      };
      makeExtras(row, kind, i, defaults);
      const saved = group.savedMixes?.[main.id]?.[i];
      if (saved) {
        row.chosen = choices.some((t) => t.name === saved.chosen) ? saved.chosen : undefined;
        row.manual = !!saved.manual;
        row.basePLN = saved.base ?? NaN;
        row.extraPLN = saved.extra || 0;
        row.fields.thumb.value = saved.cover || '';
        row.fields.hours.value = saved.hours ?? 0;
        row.fields.tcPLN = saved.tc || 0;
        row.fields.vcPLN = saved.vc || 0;
        row.fields.panel.open = !!saved.open;
      }
      rows.push(row);
    }
    rows.forEach((row, i) => {
      const { select, base, extra, el } = row;
      if (el.parentNode !== holder) holder.append(el);
      el.hidden = i >= count;
      if (el.hidden) return;
      select.value = row.chosen || main.item?.name || choices[0].name;
      if (!row.manual)
        row.basePLN = parseFloat(choices.find((t) => t.name === select.value).price.replace(',', '.'));
      if (row.rate !== rate || !row.manual)
        base.value = Number.isFinite(row.basePLN) ? (row.basePLN / rate).toFixed(2) : '';
      if (row.rate !== rate) extra.value = (row.extraPLN / rate).toFixed(2);
      syncStep(extra);
      readExtras(row, defaults);
      const subtotal =
        row.basePLN * (1 - main.bundle.discount) +
        row.extraPLN +
        row.adds.reduce((sum, a) => sum + a.cost + a.extra, 0);

      row.reset.hidden = !row.chosen && !row.manual;
      row.amount.textContent =
        Number.isFinite(subtotal) &&
        ![...el.querySelectorAll('input:enabled')].some((input) => !input.validity.valid)
          ? money(subtotal / rate)
          : 'Check inputs';
      row.amount.title = 'Edit with bundle discount, extras and complexity, before service fees';
      row.rate = rate;
    });
    return rows.slice(0, count).map((r, i) => ({
      adds: r.adds,
      label: kind + ' ' + (i + 1) + ' · ' + r.select.value,
      base: r.base.validity.valid ? r.basePLN : NaN,
      extra: r.extra.validity.valid ? r.extraPLN : NaN,
    }));
  }
  const groups = [];
  const palette = ['#63eddf', '#c4a0ff', '#ffbf62', '#ff94bd', '#99e583', '#8dbbff'];
  const root = document.getElementById('calc-lines');
  const tabs = $('services');
  let active,
    removed,
    serial = 0;
  const storageKey = 'fyeniks.quote.v1';
  const display = (pln) => (pln == null ? '' : (pln / window.FYMoney.rate).toFixed(2));
  const pln = (input) => (input.value === '' ? null : input.valueAsNumber * window.FYMoney.rate);
  let restoring = false,
    previous = '';
  function capture(g) {
    const mixes = { ...g.savedMixes };
    for (const [id, rows] of g.mixCache || []) {
      const saved = rows.map((r) => ({
        chosen: r.chosen,
        manual: r.manual,
        base: r.basePLN,
        extra: r.extraPLN,
        cover: r.fields.thumb.value,
        hours: r.fields.hours.value,
        tc: r.fields.tcPLN,
        vc: r.fields.vcPLN,
        open: r.fields.panel.open,
      }));
      mixes[id] = saved.concat((mixes[id] || []).slice(saved.length));
    }
    return { ...g.snapshot(), firstOnly: g.firstOnly, mixes, color: g.color };
  }
  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey));
      if (data?.version === 1 && Array.isArray(data.groups) && data.groups.length) return data;
    } catch {}
    return null;
  }
  function persist() {
    if (restoring || !groups.length) return;
    try {
      const raw = JSON.stringify({
        version: 1,
        groups: groups.map(capture),
        active: groups.indexOf(active),
        processing: $('processing').checked,
        fixed: pln($('fixed-discount')),
        form: lastChoice,
      });
      if (raw === previous) return;
      localStorage.setItem(storageKey, raw);
      previous = raw;
      $('status').textContent = 'Saved on this device';
    } catch {
      $('status').textContent = 'Storage unavailable · copy before leaving';
    }
  }
  function restore() {
    const data = load();
    if (!data) return;
    restoring = true;
    try {
      for (const state of data.groups) addService(state);
      activate(groups[data.active] || groups[0]);
      $('processing').checked = data.processing !== false;
      $('fixed-discount').value = display(data.fixed);
      lastChoice = data.form;
    } catch {
      groups.splice(0);
      tabs.replaceChildren();
      root.replaceChildren();
      $('status').textContent = 'Could not load estimate';
    } finally {
      restoring = false;
    }
  }
  function reset() {
    if (!window.confirm('Start a new estimate? This clears all services and prices in your saved estimate.'))
      return;
    groups.splice(0);
    root.replaceChildren();
    tabs.replaceChildren();
    removed = null;
    $('undo').hidden = true;
    $('processing').checked = true;
    $('fixed-discount').value = '0';
    lastChoice = '';
    $('import').hidden = !api.snapshot().id;
    addService().service.focus();
    dialog.scrollTop = 0;
  }
  $('new').onclick = reset;
  $('duplicate').onclick = () => {
    const state = capture(active);
    delete state.color;
    addService(state).tab.focus();
  };
  $('jump').onclick = () => {
    const bad = (g) =>
      [...g.box.querySelectorAll('input:enabled:invalid')].find(
        (el) => !el.closest('[hidden]:not([data-mount])')
      );
    const problem = groups.find((g) => !g.service.value || bad(g));
    if (problem) {
      if (active !== problem) {
        activate(problem);
        update();
      }
      const field = problem.service.value ? bad(problem) : problem.service;
      const panel = field.closest('details');
      if (panel) panel.open = true;
      field.scrollIntoView({ block: 'center' });
      field.focus({ preventScroll: true });
      field.reportValidity();
      return;
    }
    const summary = dialog.querySelector('.calc-controls');
    if (window.innerWidth > 800) {
      summary.querySelector('.fy-calc-breakdown').scrollIntoView({ block: 'end', behavior: 'smooth' });
      return;
    }
    summary.scrollTop = 0;
    summary.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  window.addEventListener('pagehide', persist);
  dialog.addEventListener(
    'toggle',
    (event) => {
      if (event.target.matches('.edit-options')) persist();
    },
    true
  );
  function activate(group) {
    active = group;
    groups.forEach((g) => (g.expanded = g === group));
    dialog.querySelector('.calc-controls').scrollTop = 0;
    dialog.querySelector('.calc-editor').scrollTop = 0;
  }
  function addService(state = {}) {
    const mount = document.createElement('div');
    mount.dataset.mount = '';
    root.append(mount);
    const group = api.singleService(mount, true, update, state);
    group.costTable = group.box.querySelector('.complexity-fields');
    group.costTable.querySelectorAll('input').forEach(setupCost);
    group.firstOnly = !!(state.firstOnly && state.cover);
    group.mount = mount;
    group.savedMixes = state.mixes || {};
    group.key = ++serial;
    group.color =
      (palette.includes(state.color) ? state.color : null) ||
      palette.find((color) => !groups.some((g) => g.color === color)) ||
      palette[(serial - 1) % palette.length];
    group.tab = document.createElement('button');
    group.tab.type = 'button';
    group.tab.innerHTML = '<span></span><small></small><strong></strong>';
    group.tab.style.setProperty('--chip', group.color);
    group.box.style.setProperty('--service-color', group.color);
    group.tab.onclick = () => {
      activate(group);
      update();
    };
    groups.push(group);
    tabs.append(group.tab);
    activate(group);
    if (!restoring) update();
    return group;
  }
  $('add').onclick = () => {
    const empty = groups.find((g) => !g.service.value);
    if (empty) {
      activate(empty);
      update();
      empty.service.focus();
      return;
    }
    addService().service.focus();
  };
  $('remove').onclick = () => {
    if (groups.length < 2) return;
    const index = groups.indexOf(active);
    removed = { group: active, index };
    groups.splice(index, 1);
    active.mount.remove();
    active.tab.remove();
    activate(groups[Math.min(index, groups.length - 1)]);
    $('undo').hidden = false;
    update();
    (tabs.hidden ? active.service : active.tab).focus();
  };
  $('undo').onclick = () => {
    if (!removed) return;
    const { group, index } = removed;
    tabs.insertBefore(group.tab, groups[index]?.tab || null);
    root.insertBefore(group.mount, groups[index]?.mount || null);
    groups.splice(index, 0, group);
    activate(group);
    removed = null;
    $('undo').hidden = true;
    update();
    (tabs.hidden ? active.service : active.tab).focus();
  };
  function groupQuote(group, index) {
    const selected = group === active;
    const accent = group.service.value ? api.serviceColor(group.service.value) : group.color;
    group.box.style.setProperty('--service-color', accent);
    group.tab.style.setProperty('--chip', accent);
    group.mount.hidden = !selected;

    group.tab.setAttribute('aria-pressed', String(selected));
    group.box.querySelectorAll('[data-part]').forEach((el) => {
      el.id = 'calc-' + el.dataset.part + (selected ? '' : '-s' + group.key);
    });
    group.refresh();
    group.costTable.querySelectorAll('input').forEach(syncStep);
    const mixed = bundleRows(group);
    const estimate = api.estimateOrder(group, mixed);
    const { lines } = estimate;
    const table = group.costTable;
    table.querySelector('.cost-code').textContent = window.FYMoney.code;
    const rows = [
      lines[0],
      ...['thumbnails', 'vod-scrubbing'].map((id) => lines.find((l) => l.addon && l.id === id)),
    ];
    table.querySelectorAll('label').forEach((label, i) => {
      const item = rows[i];
      if (!item || label.hidden) return;
      if (!i) label.querySelector('.cost-name').textContent = group.service.value ? item.title : 'Service';
      label.querySelector('strong').textContent =
        item.base == null ? 'Not set' : money(item.base / window.FYMoney.rate);
      label.querySelector('small').textContent =
        item.discount && item.cost != null ? 'After discount ' + money(item.cost / window.FYMoney.rate) : '';
    });
    const invalid =
      lines.some((l) => l.cost == null) ||
      !group.service.value ||
      [...group.box.querySelectorAll('input[type=number]:not(:disabled)')].some(
        (el) => !el.closest('[hidden]:not([data-mount])') && !el.validity.valid
      );
    const title = index + 1 + '. ' + (group.service.value ? lines[0].title : 'Choose a service');
    const amount = invalid ? 'Pending' : money(estimate.subtotal / window.FYMoney.rate);
    group.tab.firstChild.textContent = title;
    group.tab.children[1].textContent =
      group.selection()[0].bundle?.name || group.selection()[0].item?.name || '';
    group.tab.lastChild.textContent = readableAmount(amount);
    if (selected) {
      $('remove').hidden = groups.length === 1;
      $('active').textContent = 'Service ' + (index + 1) + ' of ' + groups.length;
      $('active').style.color = accent;
    }
    return { group, title, amount, lines, mixed, invalid, net: estimate.subtotal };
  }
  function update() {
    tabs.hidden = groups.length === 1;
    $('active').hidden = tabs.hidden;
    const quotes = groups.map(groupQuote);
    $('top').hidden = !active?.box.querySelector('.mix:not([hidden]) .mix-line');
    const lines = quotes.flatMap((q) => q.lines);
    const rate = window.FYMoney.rate;
    const details = [];
    const target = document.getElementById('calc-items');
    target.replaceChildren();
    const incomplete = quotes.some((q) => q.invalid) || !$('fixed-discount').validity.valid;
    const net = rounded(quotes.reduce((s, q) => s + q.net, 0));
    const estimate = { subtotal: net, fee: rounded(net * 0.05) };
    estimate.total = rounded(net + estimate.fee);
    for (const quote of quotes) {
      const { group, title, amount, mixed } = quote;
      const block = document.createElement('details');
      block.className = 'quote-block';
      block.style.setProperty(
        '--chip',
        group.service.value ? api.serviceColor(group.service.value) : group.color
      );
      block.open = group.expanded ?? group === active;
      block.ontoggle = () => {
        if (block.isConnected) group.expanded = block.open;
      };
      const head = document.createElement('summary');
      const value = document.createElement('strong');
      value.textContent = readableAmount(amount);
      const heading = document.createElement('span');
      heading.textContent = title;
      head.append(heading, value);
      block.append(head);
      details.push(title);
      for (const line of quote.lines) {
        const row = document.createElement('div'),
          label = document.createElement('span'),
          info = document.createElement('small'),
          cost = document.createElement('b');
        if (line.id && line.addon) label.style.color = api.serviceColor(line.id);
        label.textContent = line.title;
        info.textContent = line.details;
        label.append(info);
        cost.textContent = line.cost == null ? 'Pending' : money(line.cost / rate);
        row.append(label, cost);
        block.append(row);
        details.push('  ' + [line.title, line.details, cost.textContent].filter(Boolean).join(' · '));
        cost.textContent = readableAmount(cost.textContent);
      }
      target.append(block);
      const edits = editBreakdown(quote, rate);
      if (edits.length) {
        details.push('  Edit details (included above, before service fees)');
        for (const edit of edits) {
          if (mixed) details.push('  ' + edit.name);
          details.push(...edit.lines.map((line) => '    ' + line));
          if (edit.lines.length > 1) details.push('    With extras: ' + edit.amount);
        }
      }
      details.push('Service subtotal: ' + amount, '');
    }
    const subtotal = rounded(lines.reduce((sum, l) => sum + (l.base || 0), 0) / rate);
    const afterDiscount = rounded(lines.reduce((sum, l) => sum + (l.kind ? 0 : l.cost || 0), 0) / rate);
    const saving = rounded(subtotal - afterDiscount);
    const sumKind = (kind) =>
      rounded(
        lines.filter((l) => l.kind === kind).reduce((sum, l) => sum + (l.cost || 0), 0) / window.FYMoney.rate
      );
    const rush = sumKind('rush'),
      privacy = sumKind('privacy'),
      extra = sumKind('extra');
    const includeFee = $('processing').checked;
    const processing = includeFee ? rounded((estimate.fee || 0) / window.FYMoney.rate) : 0;
    const beforeFinal = rounded((includeFee ? estimate.total : estimate.subtotal) / window.FYMoney.rate);
    const fixedSaving = rounded(Math.min(number('fixed-discount'), beforeFinal));
    const total = rounded(Math.max(0, beforeFinal - fixedSaving));
    const schedule = window.FYMoney.plan(
      rounded(Math.max(0, (includeFee ? estimate.total : net) - fixedSaving * rate))
    );
    document.getElementById('calc-plan').textContent = incomplete || !schedule ? '' : 'Stripe · ' + schedule;
    $('subtotal').textContent = readableAmount(money(subtotal));
    row('saving', saving, true);
    row('rush', rush);
    row('privacy', privacy);
    row('extra', extra);
    row('fee', processing);
    row('fixed-discount', fixedSaving, true);
    const issue = quotes.findIndex((q) => q.invalid);
    $('total').textContent =
      issue < 0 && incomplete
        ? 'Check discount'
        : incomplete
          ? groups[issue].service.value
            ? 'Check service ' + (issue + 1)
            : 'Choose a service'
          : readableAmount(money(total));

    $('live').textContent = $('total').textContent;
    $('copy').textContent = 'Copy calculation';
    $('copy').disabled = $('pdf').disabled = incomplete;
    $('pdf').onclick = () =>
      downloadEstimate(
        quotes,
        rate,
        [
          ['Base subtotal', subtotal],
          ['Discounts', -saving],
          ['Rush fee', rush],
          ['Privacy fee', privacy],
          ['Complexity', extra],
          ['Payment processing (5%)', processing],
          ['Final discount', -fixedSaving],
        ],
        total,
        schedule
      );
    $('jump').classList.toggle('needs-fix', incomplete);
    details.push('Base subtotal: ' + money(subtotal));
    if (saving) details.push('Discounts: −' + money(saving));
    if (rush) details.push(`Total rush fees: +${money(rush)}`);
    if (privacy) details.push(`Total privacy fees: +${money(privacy)}`);
    if (extra) details.push(`Total complexity: +${money(extra)}`);
    if (processing) details.push(`Payment processing (5%): +${money(processing)}`);
    if (fixedSaving) details.push(`Final discount: −${money(fixedSaving)}`);
    details.push(`Estimated final price: ${money(total)}`);
    if (schedule) details.push('Stripe: ' + schedule);
    copyText = ['✦ Fyeniks price calculation:', '', ...details].join('\n');
    persist();
    dialog.dispatchEvent(
      new CustomEvent('fy-calculator-updated', {
        detail: { subtotal, saving, rush, privacy, extra, processing, fixedSaving, total },
      })
    );
  }
  $('next').onclick = $('jump').onclick;
  $('top').onclick = () => dialog.querySelector('.calc-editor').scrollTo({ top: 0, behavior: 'smooth' });
  document.getElementById('back-edit').onclick = () => dialog.scrollTo({ top: 0, behavior: 'smooth' });
  dialog.querySelectorAll('input,select').forEach((el) => el.addEventListener('input', update));
  $('import').onclick = () => {
    lastChoice = JSON.stringify(api.snapshot());
    addService({ ...api.snapshot(), firstOnly: true });
    $('import').hidden = true;
  };
  trigger.addEventListener('click', () => {
    if (!groups.length) restore();
    const state = api.snapshot();
    const key = JSON.stringify(state);
    if (lastChoice !== key) {
      if (!groups.length) addService({ ...state, firstOnly: true, id: state.id || api.first });
      else {
        $('import').hidden = !state.id;
        $('import').textContent = '+ Add selection from form';
      }
      if (lastChoice == null || !state.id) lastChoice = key;
    }
    $('import').hidden = !state.id || key === lastChoice;
    update();
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('.calc-editor').scrollTop = 0;
    trigger.setAttribute('aria-expanded', 'true');
  });
  $('close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
  });
  $('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(copyText);
      $('copy').textContent = 'Copied ✓';
      setTimeout(() => ($('copy').textContent = 'Copy calculation'), 1800);
    } catch (_) {
      const el = document.createElement('textarea');
      el.value = copyText;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.append(el);
      el.select();
      try {
        document.execCommand('copy');
        $('copy').textContent = 'Copied ✓';
      } catch (__) {
        $('copy').textContent = 'Copy unavailable';
      }
      el.remove();
      setTimeout(() => ($('copy').textContent = 'Copy calculation'), 1800);
    }
  });
  const amounts = ['fixed-discount'];
  function switchUnit(ratio) {
    for (const id of amounts) {
      const el = $(id);
      el.step = '0.01';
      window.FYMoney.convertInput(el, ratio);
      const label = el.parentNode.firstChild;
      label.nodeValue = label.nodeValue.replace(/\([A-Z]{3}\)/, '(' + window.FYMoney.code + ')');
    }
    for (const g of groups) g.convert(ratio);
    if (removed) removed.group.convert(ratio);
    if (groups.length) update();
  }
  switchUnit(1 / window.FYMoney.rate);
  window.addEventListener('currencychange', (e) => switchUnit(e.detail.ratio));
})();
