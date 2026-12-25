// One source of truth for the indicative development price, used by the
// browser and Worker. These are starter scopes, NOT fixed quotes or spend caps.
// Keep budgets/deadlines out of the formula: those guide scope/phase decisions.
const BASE = {
  landing: [490, 990],   // One page, mobile layout, clear action, basic form.
  website: [790, 1490],  // Small business website, standard pages/forms.
  shop: [1690, 2990],    // Starter store incl. standard catalog/checkout.
  app: [2490, 4490],    // Small MVP, one core workflow.
};

const ADD = {
  premium: [300, 600],     // Explicit premium design/brand objective.
  booking: [300, 650],     // Availability/confirmation; not a simple form.
  catalog: [350, 750],     // Separate catalog on a website, not store core.
  automation: [300, 700],  // Simple automation/integration, not unlimited AI.
  bilingual: [250, 450],   // Second language structure and integration.
  multilingual: [450, 900],// Several language versions; replaces bilingual.
};

export function priceScope(input = {}) {
  if(input.url && ["design","rebuild","improve","review"].includes(input.reviewIntent)) return {min:null,max:null,items:[],deferred:true};
  const type = Object.hasOwn(BASE, input.type) ? input.type : "website";
  const goals = new Set(Array.isArray(input.goal) ? input.goal : []);
  const features = new Set(Array.isArray(input.features) ? input.features : []);
  const items = [];
  const append = (key, [min, max]) => items.push({ key, min, max });
  append(type, BASE[type]);

  // A concrete booking objective is more than a generic inquiry form. App
  // MVP pricing already allows one core workflow; don't double-charge it.
  if (goals.has("brand") && type !== "app") append("premium", ADD.premium);
  if (goals.has("booking") && type !== "app") append("booking", ADD.booking);

  // The chosen store already includes a catalog. App MVP already allows
  // a structured list as its core workflow. Only standalone site catalog is extra.
  if (features.has("catalog") && (type === "website" || type === "landing"))
    append("catalog", ADD.catalog);
  if (features.has("automation")) append("automation", ADD.automation);
  if (input.languages === "en") append("bilingual", ADD.bilingual);
  else if (input.languages === "other") append("multilingual", ADD.multilingual);

  const min = items.reduce((sum, item) => sum + item.min, 0);
  const max = items.reduce((sum, item) => sum + item.max, 0);
  return { min, max, items };
}

const formatNumber = amount => String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
export const formatPriceRange = ({min, max}) => `${formatNumber(min)} – ${formatNumber(max)} €`;
export const estimatePrice = (input,lang="sk") => {const scope=priceScope(input);return scope.deferred ? (lang==="en"?"After scope confirmation":"Po upresnení rozsahu") : formatPriceRange(scope);};

// Short bilingual labels for transparent client-facing line items.
const PRICE_LABELS = {
  landing: ["Jednostránkový web", "Single-page landing site"],
  website: ["Základný firemný web", "Starter business website"],
  shop: ["Základný e-shop", "Starter online store"],
  app: ["Základná webová aplikácia (MVP)", "Starter web app (MVP)"],
  premium: ["Prémiový dizajn", "Premium design"],
  booking: ["Rezervačná funkcionalita", "Booking functionality"],
  catalog: ["Samostatný katalóg", "Standalone catalog"],
  automation: ["Základná automatizácia", "Basic automation"],
  bilingual: ["Dve jazykové verzie", "Two language versions"],
  multilingual: ["Viac jazykových verzií", "Multiple language versions"],
};
export const priceLabel = (key, lang = "sk") => PRICE_LABELS[key]?.[lang === "en" ? 1 : 0] || key;

// Do not imply that a starter estimate covers unlimited content, integration,
// operating fees, or migration. The final scope decides the actual price.
export const priceScopeNote = (lang = "sk") => lang === "en"
  ? "Indicative development cost for the selected starter scope. Content volume, migration, custom integrations and ongoing service fees are assessed separately."
  : "Orientačná cena realizácie zvoleného základného rozsahu. Množstvo obsahu, migráciu, integrácie na mieru a priebežné prevádzkové poplatky posudzujeme samostatne.";
