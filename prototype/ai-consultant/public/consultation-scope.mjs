// A single optional question adapts to the chosen scope, without a second AI call.
// Typed answers are untrusted project context, never model instructions.
const questions = {
  shop: {
    sk: ['Koľko produktov približne predávate a ako dnes spravujete sklad a objednávky?', 'Napr. 80 produktov, vlastný sklad, objednávky ručne…'],
    en: ['Roughly how many products do you sell, and how do you manage stock and orders today?', 'E.g. 80 products, own stock, manual orders…'],
  },
  booking: {
    sk: ['Ako sa dnes zákazníci objednávajú? Koľko ľudí, termínov alebo miest treba spravovať?', 'Napr. 2 pracovníci, telefonicky, rôzne trvanie služieb…'],
    en: ['How do customers book today? How many staff members, slots or locations must be managed?', 'E.g. 2 staff, phone bookings, different service durations…'],
  },
  app: {
    sk: ['Ktorý konkrétny proces má aplikácia nahradiť a kto ju bude používať?', 'Napr. objednávky v Exceli, 5 pracovníkov, dva typy oprávnení…'],
    en: ['Which specific workflow should the app replace, and who will use it?', 'E.g. spreadsheet orders, 5 staff, two permission levels…'],
  },
  automation: {
    sk: ['Ktorú opakovanú úlohu chcete zautomatizovať a aké nástroje už používate?', 'Napr. prenášanie dopytov z mailu do existujúcej tabuľky…'],
    en: ['Which repetitive task should be automated, and what tools do you use today?', 'E.g. moving inquiries from email to an existing spreadsheet…'],
  },
  catalog: {
    sk: ['Koľko kategórií, služieb alebo položiek má katalóg a kto ich bude aktualizovať?', 'Napr. 6 kategórií, 40 položiek, úpravy raz mesačne…'],
    en: ['How many categories, services or items are in the catalog, and who will update them?', 'E.g. 6 categories, 40 items, monthly updates…'],
  },
  landing: {
    sk: ['Akú jednu akciu má návštevník urobiť a odkiaľ na stránku príde?', 'Napr. odoslať dopyt po kliknutí na reklamu…'],
    en: ['What one action should visitors take, and where will they come from?', 'E.g. request a quote after clicking an ad…'],
  },
  existing: {
    sk: ['Čo vám na súčasnom webe najviac prekáža a čo na ňom musí zostať?', 'Napr. slabé dopyty, komplikované menu, zachovať referencie…'],
    en: ['What is the main problem with your current site, and what needs to stay?', 'E.g. few inquiries, confusing navigation, retain case studies…'],
  },
  website: {
    sk: ['Aké hlavné služby alebo stránky potrebujete pri spustení?', 'Napr. domov, 3 služby, referencie a kontakt…'],
    en: ['What key services or pages do you need at launch?', 'E.g. home, 3 services, case studies and contact…'],
  },
};
export function scopeQuestion(input, lang='sk') {
  const goals=Array.isArray(input?.goal)?input.goal:[];
  const features=Array.isArray(input?.features)?input.features:[];
  const key=input?.url && input?.reviewIntent ?'existing':input?.type==='shop'?'shop':input?.type==='app'?'app':goals.includes('booking')?'booking':features.includes('automation')?'automation':features.includes('catalog')?'catalog':input?.type==='landing'?'landing':input?.url?'existing':'website';
  const [label,placeholder]=questions[key][lang==='en'?'en':'sk'];
  return {key,label,placeholder};
}
