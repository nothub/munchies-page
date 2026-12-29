export const lang = document.documentElement.lang;

const words = JSON.parse(document.querySelector('#words').textContent);

// t returns a text of the page language, with each {name} replaced.
export function t(key, values = {}) {
  return words[key].replace(/\{(\w+)\}/g, (_, name) => values[name]);
}
