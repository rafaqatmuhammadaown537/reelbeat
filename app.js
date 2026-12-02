'use strict';
/* Reelbeat: plan beat-synced short-form reels.
   Runs fully in the browser. Data stays in localStorage. */

var $ = function (s) { return document.querySelector(s); };
var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

/* ---------------- storage ---------------- */
var store = {
  get: function (k, fallback) {
    try {
      var v = JSON.parse(localStorage.getItem(k));
      return v === null || v === undefined ? fallback : v;
    } catch (e) { return fallback; }
  },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
var KEY_PLANS = 'reelbeat_plans';
var KEY_SETTINGS = 'reelbeat_settings';

/* ---------------- vibes + templates ---------------- */
var VIBES = {
  street: {
    name: 'Street food POV',
    hooks: [
      'POV: you found {idea} and it costs almost nothing',
      '{idea} is doing numbers for a reason',
      'Do not walk past {idea} without trying this',
      'Rating {idea} like it owes me money'
    ],
    shots: [
      { label: 'Exterior push-in', move: 'Slow walk toward the stall, keep it steady', overlay: 'the spot nobody told you about' },
      { label: 'The money shot', move: 'Close-up on the dish being made, let the sizzle talk', overlay: 'listen to this' },
      { label: 'Vendor interaction', move: 'Hand over the food, quick eye contact with the camera', overlay: 'one plate, extra spicy' },
      { label: 'First bite', move: 'Snap zoom on the bite, then hold still 2 seconds', overlay: 'oh no' },
      { label: 'Detail close-up', move: 'Macro shot of the texture, steam if you can get it', overlay: 'look at that pull' },
      { label: 'Crowd check', move: 'Pan across the queue or the seating area', overlay: 'always this packed' },
      { label: 'Price reveal', move: 'Tilt down to the bill or menu board', overlay: 'and the damage is...' }
    ],
    outros: [
      { label: 'Verdict', move: 'Straight to camera, thumbs up or shake head', overlay: 'worth it or not, you decide' }
    ],
    tags: ['#streetfood', '#foodpakistan', '#povfood', '#desifood', '#foodieworld']
  },
  cafe: {
    name: 'Cafe aesthetic',
    hooks: [
      'The calmest {idea} in the city',
      'Saving {idea} for a slow morning',
      'Your sign to try {idea} this week',
      'Cafe hopping? Start with {idea}'
    ],
    shots: [
      { label: 'Door to table', move: 'Walk in with the camera, end on the table setup', overlay: 'first impressions' },
      { label: 'Menu moment', move: 'Slow pan over the menu or counter display', overlay: 'decisions decisions' },
      { label: 'Drink pour', move: 'Top-down shot of the pour, natural light only', overlay: 'the pour is everything' },
      { label: 'Flat lay', move: 'Overhead of the full spread, style it quickly', overlay: 'ok this table' },
      { label: 'Ambience cut', move: 'Wide shot of the room, let the background audio breathe', overlay: 'the vibe' },
      { label: 'Sip and smile', move: 'One relaxed sip, look at the cup not the camera', overlay: 'would order again' },
      { label: 'Window light', move: 'Slow push on the table by the window', overlay: 'golden hour if you time it' }
    ],
    outros: [
      { label: 'Save-worthy end card', move: 'Final wide shot, text overlay with the name', overlay: 'save this for the weekend' }
    ],
    tags: ['#cafelife', '#cafehopping', '#aestheticfood', '#coffeelover', '#slowliving']
  },
  recipe: {
    name: 'Recipe steps',
    hooks: [
      '{idea} in under a minute',
      'The easiest {idea} you will make this month',
      'Stop ordering {idea}, make it like this',
      '3 ingredients in, {idea} out'
    ],
    shots: [
      { label: 'Ingredient flat lay', move: 'Overhead shot of everything you will use', overlay: 'grab these' },
      { label: 'Prep close-up', move: 'Chopping or measuring, tight framing', overlay: 'the prep' },
      { label: 'The key step', move: 'The step people get wrong, film it clearly', overlay: 'do not skip this part' },
      { label: 'Sizzle moment', move: 'Heat hit, capture the sound and steam', overlay: 'here we go' },
      { label: 'Mix or fold', move: 'Sped-up 1.5x motion, hands in frame', overlay: 'almost there' },
      { label: 'Plating', move: 'Slide the dish onto the plate in one motion', overlay: 'plating time' },
      { label: 'Final dish', move: 'Slow rotate or top-down hero shot', overlay: 'the result' }
    ],
    outros: [
      { label: 'Taste + tip', move: 'One bite, then the tip on screen', overlay: 'full recipe in caption' }
    ],
    tags: ['#recipe', '#easyrecipes', '#homecooking', '#foodreels', '#quickrecipes']
  },
  tips: {
    name: 'Quick food tips',
    hooks: [
      'Stop making this {idea} mistake',
      'Nobody tells you this about {idea}',
      'This {idea} tip saved me money',
      'Try this {idea} trick before your next order'
    ],
    shots: [
      { label: 'The problem', move: 'Show the mistake happening in real time', overlay: 'this is what everyone does' },
      { label: 'Why it fails', move: 'Point to the result, keep it honest', overlay: 'and this is why it flops' },
      { label: 'The fix, step 1', move: 'Start the better way, first move only', overlay: 'instead, do this' },
      { label: 'The fix, step 2', move: 'Continue, one clear action per shot', overlay: 'then this' },
      { label: 'The fix, step 3', move: 'Finish the improved version', overlay: 'last step' },
      { label: 'Side by side', move: 'Split frame or quick before/after pan', overlay: 'see the difference' },
      { label: 'Proof moment', move: 'Show the real payoff, taste, money or time', overlay: 'the difference is wild' }
    ],
    outros: [
      { label: 'Follow CTA', move: 'Direct to camera, one line', overlay: 'more tips like this, follow' }
    ],
    tags: ['#foodtips', '#kitchentips', '#lifehacks', '#foodhack', '#learnontiktok']
  }
};
var BASE_TAGS = ['#reels', '#reelitfeelit', '#viralfood', '#foodphotography'];

/* ---------------- helpers ---------------- */
function slugTags(idea) {
  var words = String(idea || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(function (w) { return w.length > 3; });
  if (!words.length) return [];
  var a = words.slice(0, 2).map(function (w) { return w[0].toUpperCase() + w.slice(1); }).join('');
  return ['#' + a];
}
function fmt(n) { return (Math.round(n * 10) / 10).toFixed(1); }
function pick(arr, seedStr) {
  var s = 0;
  for (var i = 0; i < String(seedStr || '').length; i++) s = (s + String(seedStr).charCodeAt(i) * (i + 7)) % 99991;
  return arr[s % arr.length];
}
function fill(t, idea) { return String(t).replace(/\{idea\}/g, idea); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ---------------- template generator (no AI needed) ---------------- */
function buildTemplatePlan(idea, vibeKey, duration) {
  var vibe = VIBES[vibeKey] || VIBES.street;
  duration = Math.max(6, Math.min(60, Number(duration) || 15));
  var hookDur = duration >= 8 ? 2 : 1.5;
  var outroDur = duration >= 8 ? 2 : 1.5;
  var middle = duration - hookDur - outroDur;
  var n = Math.max(2, Math.min(7, Math.round(middle / 2.5)));
  while (n > 2 && middle / n < 1.2) n--;
  var per = middle / n;

  var hookRaw = pick(vibe.hooks, idea + 'h');
  var altRaw = vibe.hooks[(vibe.hooks.indexOf(hookRaw) + 1) % vibe.hooks.length];
  var hookA = fill(hookRaw, idea);
  var hookB = fill(altRaw, idea);
  var shots = [];
  var t = 0;
  shots.push({ label: 'Hook', move: 'Fast, eye-level, straight into the action', overlay: hookA, dur: hookDur });
  t += hookDur;
  for (var i = 0; i < n; i++) {
    var tpl = vibe.shots[i % vibe.shots.length];
    var d = (i === n - 1) ? (middle - per * (n - 1)) : per; // last middle shot absorbs rounding
    shots.push({ label: fill(tpl.label, idea), move: tpl.move, overlay: fill(tpl.overlay, idea), dur: d });
    t += d;
  }
  var out = vibe.outros[0];
  shots.push({ label: out.label, move: out.move, overlay: fill(out.overlay, idea), dur: outroDur });

  var total = shots.reduce(function (s, x) { return s + x.dur; }, 0);
  var captions = [
    fill(pick(vibe.hooks, idea + 'c1'), idea) + ' Save this one.',
    idea + ' did not disappoint. Would you go? Where should I review next?',
    'Rating: solid. If you try ' + idea + ', tag me so I can see it.'
  ];
  var hashtags = slugTags(idea).concat(vibe.tags, BASE_TAGS).slice(0, 12);

  return {
    id: uid(), created: new Date().toISOString(), source: 'template',
    idea: idea, vibe: vibe.name, duration: duration,
    hook: hookA,
    hooks: [hookA, hookB],
    shots: shots.map(function (s, idx) { return Object.assign({ n: idx + 1, start: null }, s); }),
    captions: captions, hashtags: hashtags, totalSeconds: total
  };
}

/* compute start times from durations */
function withStarts(plan) {
  var t = 0;
  plan.shots.forEach(function (s) { s.start = t; t += s.dur; });
  return plan;
}

/* ---------------- AI (optional, OpenAI-compatible) ---------------- */
function aiEnabled() {
  var c = store.get(KEY_SETTINGS, {});
  return !!(c.baseUrl && c.apiKey && c.model);
}
function aiSettings() { return store.get(KEY_SETTINGS, {}); }

function aiPrompt(idea, vibeName, duration) {
  return 'You plan short-form vertical videos (reels) for small food creators. ' +
    'Video idea: "' + idea + '". Vibe: ' + vibeName + '. Total audio length: ' + duration + ' seconds.\n' +
    'Return ONLY valid JSON, no markdown, in exactly this shape:\n' +
    '{"hook":"one spoken/text hook under 60 chars","shots":[{"label":"short shot name","move":"camera action","overlay":"on-screen text under 30 chars","dur":2.5}],"captions":["caption 1","caption 2","caption 3"],"hashtags":["#tag"]}\n' +
    'Rules: 4 to 7 shots, all dur values are numbers in seconds, shots must sum to the audio length. Captions under 150 chars. 8 to 12 hashtags mixing niche and broad tags.';
}

function callAI(idea, vibeName, duration) {
  var c = aiSettings();
  var url = c.baseUrl.replace(/\/+$/, '') + '/chat/completions';
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + c.apiKey },
    body: JSON.stringify({
      model: c.model,
      messages: [{ role: 'system', content: 'You are a short-form video planner. Reply with JSON only.' }, { role: 'user', content: aiPrompt(idea, vibeName, duration) }],
      temperature: 0.8
    })
  }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }).then(function (data) {
    var txt = data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : '';
    txt = String(txt).replace(/```json|```/g, '').trim();
    var j = JSON.parse(txt);
    if (!j.shots || !j.shots.length) throw new Error('bad ai shape');
    var shots = j.shots.map(function (s, i) {
      return {
        n: i + 1, label: String(s.label || 'Shot ' + (i + 1)),
        move: String(s.move || ''), overlay: String(s.overlay || ''),
        dur: Math.max(0.5, Number(s.dur) || 2)
      };
    });
    var total = shots.reduce(function (s, x) { return s + x.dur; }, 0);
    if (Math.abs(total - duration) > 0.05) { // rescale to fit the audio length
      var k = duration / total;
      shots.forEach(function (s) { s.dur = Math.round(s.dur * k * 10) / 10; });
      var t2 = shots.reduce(function (s, x) { return s + x.dur; }, 0);
      shots[shots.length - 1].dur = Math.round((shots[shots.length - 1].dur + (duration - t2)) * 10) / 10;
    }
    return {
      id: uid(), created: new Date().toISOString(), source: 'ai',
      idea: idea, vibe: vibeName, duration: duration,
      hook: String(j.hook || '').slice(0, 120),
      hooks: [String(j.hook || '').slice(0, 120), String(j.hook || '').slice(0, 120)],
      shots: shots,
      captions: (j.captions || []).slice(0, 3).map(function (x) { return String(x); }),
      hashtags: (j.hashtags || []).slice(0, 14).map(function (x) { return String(x); }),
      totalSeconds: duration
    };
  });
}

/* ---------------- rendering ---------------- */
function el(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

function toast(msg) {
  var t = $('#toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(toast._h);
  toast._h = setTimeout(function () { t.classList.add('hidden'); }, 2600);
}

function copyText(text, label) {
  var done = function () { toast(label + ' copied'); };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
  } else { fallbackCopy(text); done(); }
}
function fallbackCopy(text) {
  var ta = document.createElement('textarea');
  ta.value = text; document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
}

/* Combined caption + hashtags copy with a brief inline "Copied" flash on the
   button itself (~1s). Works on mobile Safari and Chrome: prefers the async
   Clipboard API (HTTPS + user gesture), falls back to a hidden textarea +
   execCommand when clipboard.writeText is absent or rejected (older Safari,
   non-secure contexts, standalone PWAs). The flash is local to the button so
   it never fights the global toast used by copyText(). */
function copyCombo(text, btn) {
  var flash = function () {
    var original = btn.textContent;
    btn.textContent = 'Copied';
    btn.classList.add('copied');
    btn.disabled = true;
    setTimeout(function () {
      btn.textContent = original;
      btn.classList.remove('copied');
      btn.disabled = false;
    }, 1000);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(flash, function () { fallbackCopy(text); flash(); });
  } else { fallbackCopy(text); flash(); }
}

function renderPlan(plan) {
  var box = $('#plan-result');
  box.textContent = '';
  $('#plan-empty').classList.add('hidden');

  // hook
  var hookCard = el('div', 'card');
  hookCard.appendChild(el('h3', null, 'Hooks (A/B test them)'));
  (plan.hooks && plan.hooks.length ? plan.hooks : [plan.hook]).forEach(function (h, i) {
    var line = el('div', 'copyline');
    line.appendChild(el('p', null, h));
    var btn = el('button', 'mini', 'Copy ' + (i === 0 ? 'A' : 'B'));
    btn.type = 'button';
    btn.addEventListener('click', function () { copyText(h, 'Hook ' + (i === 0 ? 'A' : 'B')); });
    line.appendChild(btn);
    hookCard.appendChild(line);
  });
  box.appendChild(hookCard);

  // timeline
  var tlCard = el('div', 'card');
  tlCard.appendChild(el('h3', null, 'Beat map'));
  var tl = el('div', 'timeline');
  plan.shots.forEach(function (s, i) {
    var b = el('div', 'tl-block' + (i === 0 ? ' hook' : '') + (i === plan.shots.length - 1 ? ' outro' : ''));
    b.style.flexGrow = String(Math.max(0.5, s.dur));
    if (s.dur >= 2.5) b.appendChild(el('span', null, fmt(s.dur) + 's'));
    b.title = s.n + '. ' + s.label;
    tl.appendChild(b);
  });
  tlCard.appendChild(tl);
  var sum = plan.shots.reduce(function (s, x) { return s + x.dur; }, 0);
  var sumLine = el('p', 'tl-sum' + (Math.abs(sum - plan.duration) > 0.3 ? ' bad' : ''), plan.shots.length + ' shots · ' + fmt(sum) + 's of ' + fmt(plan.duration) + 's audio');
  tlCard.appendChild(sumLine);
  box.appendChild(tlCard);

  // shot list
  var listCard = el('div', 'card');
  listCard.appendChild(el('h3', null, 'Shot list'));
  plan.shots.forEach(function (s) {
    var row = el('div', 'shot');
    row.appendChild(el('div', 'shot-num', String(s.n)));
    var body = el('div', 'shot-body');
    body.appendChild(el('p', 'shot-label', s.label));
    var meta = el('p', 'shot-meta');
    var b1 = document.createElement('b'); b1.textContent = 'Camera: ';
    meta.appendChild(b1); meta.appendChild(document.createTextNode(s.move || '-'));
    var b2 = document.createElement('b'); b2.textContent = ' · Text: ';
    meta.appendChild(b2); meta.appendChild(document.createTextNode(s.overlay || '-'));
    body.appendChild(meta);
    row.appendChild(body);
    row.appendChild(el('span', 'shot-time', fmt(s.start) + 's'));
    listCard.appendChild(row);
  });
  box.appendChild(listCard);

  // captions
  var capCard = el('div', 'card');
  capCard.appendChild(el('h3', null, 'Captions'));
  plan.captions.forEach(function (c) {
    var line = el('div', 'copyline');
    line.appendChild(el('p', null, c));
    var btn = el('button', 'mini', 'Copy');
    btn.type = 'button';
    btn.addEventListener('click', function () { copyText(c, 'Caption'); });
    line.appendChild(btn);
    capCard.appendChild(line);
  });
  box.appendChild(capCard);

  // hashtags
  var tagCard = el('div', 'card');
  tagCard.appendChild(el('h3', null, 'Hashtags'));
  var tagStr = plan.hashtags.join(' ');
  var tagLine = el('div', 'copyline tags');
  tagLine.appendChild(el('p', null, tagStr));
  var tagBtn = el('button', 'mini', 'Copy');
  tagBtn.type = 'button';
  tagBtn.addEventListener('click', function () { copyText(tagStr, 'Hashtags'); });
  tagLine.appendChild(tagBtn);
  tagCard.appendChild(tagLine);
  box.appendChild(tagCard);

  // combined caption + hashtags preview with one Copy button beside it.
  // Plain text only: all captions joined by a blank line, then a blank line,
  // then the hashtags on one line. One tap copies the whole thing and flashes
  // a short "Copied" on the button for ~1s.
  var comboCaptions = (plan.captions && plan.captions.length) ? plan.captions.slice() : [];
  var comboTags = (plan.hashtags && plan.hashtags.length) ? plan.hashtags.slice() : [];
  var comboText = comboCaptions.join('\n\n') + (comboCaptions.length && comboTags.length ? '\n\n' : '') + comboTags.join(' ');
  var comboCard = el('div', 'card combo-card');
  comboCard.appendChild(el('h3', null, 'Caption + hashtags'));
  var comboLine = el('div', 'copyline combo-line');
  var comboPreview = el('div', 'combo-preview');
  comboCaptions.forEach(function (c) { comboPreview.appendChild(el('p', 'combo-cap', c)); });
  if (comboTags.length) comboPreview.appendChild(el('p', 'combo-tags', comboTags.join(' ')));
  comboLine.appendChild(comboPreview);
  var comboBtn = el('button', 'mini', 'Copy');
  comboBtn.type = 'button';
  comboBtn.setAttribute('aria-label', 'Copy caption and hashtags together');
  comboBtn.addEventListener('click', function () { copyCombo(comboText, comboBtn); });
  comboLine.appendChild(comboBtn);
  comboCard.appendChild(comboLine);
  box.appendChild(comboCard);

  // actions
  var act = el('div', 'result-actions');
  var saveBtn = el('button', 'btn-ghost', 'Save');
  saveBtn.type = 'button';
  saveBtn.addEventListener('click', function () { savePlan(plan); });
  var mdBtn = el('button', 'btn-ghost', 'Export .md');
  mdBtn.type = 'button';
  mdBtn.addEventListener('click', function () { downloadPlanMD(plan); });
  var copyBtn = el('button', 'btn-ghost', 'Copy full plan');
  copyBtn.type = 'button';
  copyBtn.addEventListener('click', function () { copyText(planToText(plan), 'Plan'); });
  var shareBtn = el('button', 'btn-ghost', 'Share link');
  shareBtn.type = 'button';
  shareBtn.addEventListener('click', function () { sharePlan(plan); });
  act.appendChild(saveBtn); act.appendChild(shareBtn); act.appendChild(mdBtn); act.appendChild(copyBtn);
  box.appendChild(act);

  box.classList.remove('hidden');
  box._plan = plan;
}

/* ---------------- export + save ---------------- */
function planToText(plan) {
  var lines = ['Reelbeat plan', 'Idea: ' + plan.idea, 'Vibe: ' + plan.vibe, 'Audio: ' + fmt(plan.duration) + 's', '', 'HOOKS'];
  (plan.hooks && plan.hooks.length ? plan.hooks : [plan.hook]).forEach(function (h, i) { lines.push('- ' + String.fromCharCode(65 + i) + ': ' + h); });
  lines.push('', 'SHOT LIST');
  plan.shots.forEach(function (s) {
    lines.push(fmt(s.start) + 's - ' + s.label + ' (' + fmt(s.dur) + 's)');
    lines.push('   camera: ' + s.move);
    lines.push('   on-screen text: ' + s.overlay);
  });
  lines.push('', 'CAPTIONS');
  plan.captions.forEach(function (c) { lines.push('- ' + c); });
  lines.push('', 'HASHTAGS', plan.hashtags.join(' '));
  return lines.join('\n');
}
function download(filename, text, type) {
  var blob = new Blob([text], { type: type || 'text/plain' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 200);
}
function downloadPlanMD(plan) {
  var md = planToText(plan).replace('SHOT LIST', '## Shot list').replace('HOOK', '## Hook').replace('CAPTIONS', '## Captions').replace('HASHTAGS', '## Hashtags');
  md = '# Reelbeat · ' + plan.idea + '\n\n' + md;
  download('reelbeat-' + plan.idea.replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 30) + '.md', md, 'text/markdown');
  toast('Exported');
}
function planShareHash(plan) {
  var compact = { idea: plan.idea, vibe: plan.vibe, duration: plan.duration, hook: plan.hook, hooks: plan.hooks,
    shots: plan.shots, captions: plan.captions, hashtags: plan.hashtags, source: plan.source };
  return '#p=' + btoa(unescape(encodeURIComponent(JSON.stringify(compact))));
}
function sharePlan(plan) {
  var hash = planShareHash(plan);
  history.replaceState(null, '', location.pathname + hash);
  copyText(location.origin + location.pathname + hash, 'Share link');
}
function loadSharedPlan() {
  var m = location.hash.match(/^#p=(.+)$/);
  if (!m) return false;
  try {
    var p = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    if (!p || !p.shots) return false;
    withStarts(p);
    renderPlan(p);
    $('#plan-empty').classList.add('hidden');
    toast('Shared plan loaded');
    return true;
  } catch (e) { return false; }
}
function savePlan(plan) {
  var plans = store.get(KEY_PLANS, []);
  var idx = plans.findIndex(function (p) { return p.id === plan.id; });
  if (idx === -1) plans.unshift(plan);
  else plans[idx] = plan;
  store.set(KEY_PLANS, plans);
  refreshSaved();
  toast('Plan saved');
}
function refreshSaved() {
  var plans = store.get(KEY_PLANS, []);
  var list = $('#saved-list');
  list.textContent = '';
  var count = $('#saved-count');
  if (plans.length) { count.textContent = String(plans.length); count.hidden = false; }
  else { count.hidden = true; }
  if (!plans.length) {
    list.appendChild(el('div', 'empty-small', 'No saved plans yet. Generate one and tap Save.'));
    return;
  }
  plans.forEach(function (p) {
    var item = el('div', 'saved-item');
    var info = el('div', 'saved-info');
    info.appendChild(el('p', 'saved-title', p.idea));
    var d = new Date(p.created);
    info.appendChild(el('p', 'saved-sub', p.vibe + ' · ' + fmt(p.duration) + 's · ' + (isNaN(d) ? '' : d.toLocaleDateString())));
    item.appendChild(info);
    var del = el('button', 'mini', 'Delete');
    del.type = 'button';
    del.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var rest = store.get(KEY_PLANS, []).filter(function (x) { return x.id !== p.id; });
      store.set(KEY_PLANS, rest);
      refreshSaved();
      toast('Deleted');
    });
    item.appendChild(del);
    item.addEventListener('click', function () {
      withStarts(p);
      renderPlan(p);
      showView('plan');
      $('#plan-empty').classList.add('hidden');
    });
    list.appendChild(item);
  });
}

/* ---------------- navigation ---------------- */
function showView(name) {
  $$('.view').forEach(function (v) { v.classList.remove('active'); });
  var target = $('#view-' + name);
  if (target) target.classList.add('active');
  $$('.nav-btn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-view') === name); });
  if (name === 'saved') refreshSaved();
  if (name === 'settings') loadSettingsForm();
  $('main').scrollTop = 0;
}

/* ---------------- settings ---------------- */
function loadSettingsForm() {
  var c = store.get(KEY_SETTINGS, {});
  $('#ai-base').value = c.baseUrl || '';
  $('#ai-key').value = c.apiKey || '';
  $('#ai-model').value = c.model || '';
  var badge = $('#ai-badge');
  var on = aiEnabled();
  badge.textContent = on ? 'on' : 'off';
  badge.className = 'badge ' + (on ? 'on' : 'off');
}
function saveSettingsForm() {
  store.set(KEY_SETTINGS, {
    baseUrl: $('#ai-base').value.trim(),
    apiKey: $('#ai-key').value.trim(),
    model: $('#ai-model').value.trim()
  });
  loadSettingsForm();
  toast(aiEnabled() ? 'AI connected' : 'Saved (AI off until all three fields are set)');
}
function testAI() {
  var c = { baseUrl: $('#ai-base').value.trim(), apiKey: $('#ai-key').value.trim(), model: $('#ai-model').value.trim() };
  if (!c.baseUrl || !c.apiKey || !c.model) { toast('Fill endpoint, key and model first'); return; }
  var btn = $('#test-ai-btn');
  btn.textContent = 'Testing...'; btn.disabled = true;
  var saved = store.get(KEY_SETTINGS, {});
  store.set(KEY_SETTINGS, c);
  callAI('test coffee cart', 'Cafe aesthetic', 15).then(function () {
    toast('AI connection works');
    btn.textContent = 'Test'; btn.disabled = false;
  }).catch(function () {
    store.set(KEY_SETTINGS, saved);
    toast('AI test failed, settings not saved');
    btn.textContent = 'Test'; btn.disabled = false;
  });
}

/* ---------------- boot ---------------- */
function init() {
  // vibe chips
  var chips = $('#vibe-chips');
  var keys = Object.keys(VIBES);
  var current = store.get('reelbeat_vibe', 'street');
  if (keys.indexOf(current) === -1) current = 'street';
  keys.forEach(function (k) {
    var c = el('button', 'chip' + (k === current ? ' on' : ''), VIBES[k].name);
    c.type = 'button';
    c.setAttribute('role', 'radio');
    c.setAttribute('aria-checked', k === current ? 'true' : 'false');
    c.addEventListener('click', function () {
      current = k;
      store.set('reelbeat_vibe', k);
      $$('#vibe-chips .chip').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); });
      c.classList.add('on'); c.setAttribute('aria-checked', 'true');
    });
    chips.appendChild(c);
  });

  var dur = $('#duration');
  var durOut = $('#duration-out');
  dur.addEventListener('input', function () { durOut.textContent = dur.value + 's'; });

  $('#plan-form').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var idea = $('#idea').value.trim();
    if (!idea) { toast('Describe the video first'); return; }
    var duration = Number(dur.value);
    var btn = $('#generate-btn');
    btn.textContent = aiEnabled() ? 'Thinking...' : 'Generating...';
    btn.disabled = true;
    var vibeName = VIBES[current].name;
    var finish = function (plan) {
      withStarts(plan);
      renderPlan(plan);
      btn.textContent = 'Generate plan'; btn.disabled = false;
      $('#plan-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    var fail = function () {
      finish(buildTemplatePlan(idea, current, duration));
      toast('AI unavailable, used the built-in planner');
    };
    if (aiEnabled()) {
      callAI(idea, vibeName, duration).then(finish).catch(fail);
    } else {
      // small delay keeps the button state visible and feels responsive
      setTimeout(function () { finish(buildTemplatePlan(idea, current, duration)); }, 250);
    }
  });

  $$('.nav-btn').forEach(function (b) {
    b.addEventListener('click', function () { showView(b.getAttribute('data-view')); });
  });

  $('#settings-form').addEventListener('submit', function (ev) { ev.preventDefault(); saveSettingsForm(); });
  $('#test-ai-btn').addEventListener('click', testAI);
  $('#clear-ai-btn').addEventListener('click', function () {
    store.set(KEY_SETTINGS, {});
    loadSettingsForm();
    toast('AI disconnected');
  });
  $('#clear-plans-btn').addEventListener('click', function () {
    store.set(KEY_PLANS, []);
    refreshSaved();
    toast('All saved plans deleted');
  });
  $('#export-all-btn').addEventListener('click', function () {
    var plans = store.get(KEY_PLANS, []);
    if (!plans.length) { toast('Nothing saved yet'); return; }
    download('reelbeat-backup.json', JSON.stringify(plans, null, 2), 'application/json');
  });

  refreshSaved();
  loadSettingsForm();

  // a plan opened from a shared link takes over the screen
  if (loadSharedPlan()) $('#idea').value = $('#plan-result')._plan ? $('#plan-result')._plan.idea : '';

  // offline app shell
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  // install prompt
  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    var b = $('#install-btn');
    if (b) b.hidden = false;
  });
  var ib = $('#install-btn');
  if (ib) ib.addEventListener('click', function () {
    if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt = null; }
  });

  // status bar clock for the desktop emulator frame
  function tickClock() {
    var c = $('#sb-time');
    if (!c) return;
    var d = new Date();
    c.textContent = ((d.getHours() % 12) || 12) + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tickClock();
  setInterval(tickClock, 30000);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
