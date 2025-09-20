export const SAUCE_SET = new Set([
  'knoblauchsauce',
  'kräutersauce',
  'scharfe sauce',
  'joghurt sauce',
  'ketchup',
  'mayonnaise',
  'curry sauce',
  'süß-sauer sauce',
  'süss-sauer sauce',
]);

const normalize = (s) =>
  (s || "")
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue")
    .replace(/ß/g, "ss").trim();

const ICONS = {
  "hackfleisch-drehspiess": "🥙",
  "kichererbsen (nohut)": "🫘",
  "hirtenkaese": "🧀",
  "schmelzkaese": "🧀",
  "eisbergsalat": "🥬",
  "tomaten": "🍅",
  "tomate": "🍅",
  "gurken": "🥒",
  "gurke": "🥒",
  "zwiebeln": "🧅",
  "zwiebel": "🧅",
  "rotkraut": "🥬",
  "pommes": "🍟",
  "ananas": "🍍",
  "jalapenos": "🌶️",
  "peperoni": "🌶️",
  "knoblauchsauce": "🧄",
  "kraeutersauce": "🌿",
  "kräutersauce": "🌿",
  "scharfe sauce": "🌶️",
  "joghurt sauce": "🥛",
  "ketchup": "🍅",
  "mayonnaise": "🥚",
  "curry sauce": "🍛",
  "suess-sauer sauce": "🍯",
  "süß-sauer sauce": "🍯"
};

export function isSauceName(name) {
  if (!name) return false;
  const n = String(name).toLowerCase();
  return n.includes('sauce') || SAUCE_SET.has(n);
}

export function getIngredientIcon(name) {
  const key = normalize(name);
  if (ICONS[key]) return ICONS[key];
  const fuzzy = Object.keys(ICONS).find(k => key.includes(k));
  return fuzzy ? ICONS[fuzzy] : null;
}