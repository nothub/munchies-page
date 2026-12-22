import { t } from './words.js';

const form = document.querySelector('#filter');
const query = document.querySelector('#query');
const cards = [...document.querySelectorAll('[data-search]')];

// The address keeps the filter, so going back from a recipe restores it.
const params = new URLSearchParams(location.search);
query.value = params.get('q') ?? '';
for (const box of form.elements.tag) box.checked = params.getAll('tag').includes(box.value);

function contains(card, word) {
  return card.dataset.search.includes(word);
}

// "lauch" should not find every recipe with Knoblauch, but "mehl" should find
// Dinkelmehl. So matches inside a word only count when no word starts that way.
function startsWord(card, word) {
  return card.dataset.search.split(/[^\p{L}\p{N}]+/u).some((part) => part.startsWith(word));
}

function filter() {
  const words = query.value.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean)
    .map((word) => ({ word, matches: cards.some((card) => startsWord(card, word)) ? startsWord : contains }));
  const tags = [...form.elements.tag].filter((box) => box.checked).map((box) => box.value);
  let count = 0;
  for (const card of cards) {
    const match = words.every(({ word, matches }) => matches(card, word))
      && tags.every((tag) => card.dataset.tags.includes(`|${tag}|`));
    card.hidden = !match;
    if (match) count++;
  }
  document.querySelector('#count').textContent = count === 1 ? t('found.one') : t('found.many', { n: count });

  const url = new URL(location);
  url.search = new URLSearchParams([...(query.value ? [['q', query.value]] : []), ...tags.map((tag) => ['tag', tag])]);
  history.replaceState(null, '', url);
}

form.hidden = false;
form.addEventListener('input', filter);
form.addEventListener('submit', (e) => e.preventDefault());
filter();
