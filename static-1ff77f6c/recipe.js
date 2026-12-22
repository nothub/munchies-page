import { formatAmount, formatCount, formatUnit, formatWeight } from './format.js';
import { t } from './words.js';

const recipe = document.querySelector('#recipe');
const { slug, unit } = recipe.dataset;
const base = Number(recipe.dataset.yield);
const status = document.querySelector('#status');
const portions = document.querySelector('#portions');

document.querySelector('#toolbar').hidden = false;

// Portions

function scale(n) {
  const factor = n / base;
  for (const el of recipe.querySelectorAll('[data-amount]')) {
    const { amount, to, grams = 0 } = el.dataset;
    el.textContent = formatAmount(amount * factor, to * factor, el.dataset.unit, grams * factor);
    const name = el.parentElement.querySelector('[data-singular]');
    if (name) name.textContent = amount * factor > 1 ? name.dataset.plural : name.dataset.singular;
  }
  for (const el of recipe.querySelectorAll('[data-total]')) {
    el.textContent = formatWeight(el.dataset.total * factor);
  }
  document.querySelector('#total-head').textContent = `${formatCount(n)} ${formatUnit(unit, n)}`;
  document.querySelector('#scale-hint').hidden = n === base;

  const url = new URL(location);
  if (n === base) url.searchParams.delete('n');
  else url.searchParams.set('n', n);
  history.replaceState(null, '', url);
}

function valid(n) {
  return n >= 0.5 && n <= 100;
}

function step(direction) {
  const n = Number(portions.value) || base;
  const next = direction > 0 ? Math.floor(n) + 1 : Math.ceil(n) - 1;
  portions.value = Math.min(100, Math.max(0.5, next));
  scale(Number(portions.value));
}

if (portions) {
  const wanted = Number(new URLSearchParams(location.search).get('n'));
  if (valid(wanted)) portions.value = wanted;
  scale(Number(portions.value));
  portions.addEventListener('input', () => {
    const n = Number(portions.value);
    if (valid(n)) scale(n);
  });
}

// Cooking mode

const cookButton = recipe.querySelector('[data-action="cook"]');
const boxes = [...recipe.querySelectorAll('input[type="checkbox"]')];
const key = `munchies.cooking.${slug}`;
let wakeLock = null;

// The session keeps the ticks when the phone unloads the page mid-recipe.
function save() {
  if (!cooking()) return sessionStorage.removeItem(key);
  sessionStorage.setItem(key, JSON.stringify(boxes.map((box) => box.checked)));
}

function cooking() {
  return document.body.classList.contains('cooking');
}

async function keepScreenOn() {
  if (!cooking() || document.visibilityState !== 'visible') return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (!cooking()) return lock.release();
    wakeLock = lock;
    status.textContent = t('cook.awake');
  } catch {
    status.textContent = t('cook.asleep');
  }
}

function setCooking(on) {
  document.body.classList.toggle('cooking', on);
  cookButton.setAttribute('aria-pressed', on);
  cookButton.textContent = t(on ? 'cook.stop' : 'cook.start');
  status.textContent = '';
  if (on) {
    keepScreenOn();
  } else {
    for (const box of boxes) box.checked = false;
    wakeLock?.release();
    wakeLock = null;
  }
}

const ticks = JSON.parse(sessionStorage.getItem(key));
for (const [i, box] of boxes.entries()) box.checked = Boolean(ticks?.[i]);
if (ticks) setCooking(true);

// The browser drops the lock whenever the page is hidden.
document.addEventListener('visibilitychange', keepScreenOn);
recipe.addEventListener('change', (e) => {
  if (e.target.type === 'checkbox') save();
});

// Buttons

const actions = {
  less: () => step(-1),
  more: () => step(1),
  cook: () => {
    setCooking(!cooking());
    save();
  },
};

recipe.addEventListener('click', (e) => {
  const button = e.target.closest('[data-action]');
  if (button) actions[button.dataset.action]();
});
