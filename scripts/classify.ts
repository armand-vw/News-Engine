import {
  COUNTRY_IDS,
  COUNTRY_REGIONS,
  REGION_IDS,
  TOPIC_IDS,
  type CountryId,
  type RegionId,
  type TopicId,
} from '../shared/config.ts'

const TOPIC_RULES: Record<TopicId, RegExp> = {
  world:
    /\b(world|global|international|foreign policy|united nations|un general assembly|summit|diplomat|diplomacy|treaty|border dispute)\b/i,
  politics:
    /\b(election|elections|electoral|parliament|parliamentary|congress|senate|president|prime minister|minister|government|governor|policy|legislation|lawmakers?|vote|voting|ballot|campaign trail|coalition|impeachment|referendum|sanctions|diplomatic|cabinet|opposition leader)\b/i,
  war: /\b(war|wars|warfare|ceasefire|cease-fire|conflict|military|missile|missiles|airstrike|air strike|air strikes|drone strike|drone attack|invasion|troops|offensive|artillery|shelling|hostage|hostages|militants?|insurgents?|battle|battles|weapons?|arms deal|armistice|front line|frontline)\b/i,
  business:
    /\b(business|economy|economic|economies|market|markets|stock|stocks|shares|trade|tariffs?|inflation|bank|banking|finance|financial|oil prices|crude|earnings|revenue|profit|merger|acquisition|ipo|jobs report|unemployment|gdp|budget|retail|sales|airline|airlines|investors?|investment|central bank|interest rates?|recession|export|exports|import|imports)\b/i,
  technology:
    /\b(technology|tech|artificial intelligence|ai|ai models?|chatgpt|openai|software|chips?|semiconductors?|cyber|cybersecurity|cyberattack|internet|smartphone|iphone|android|google|apple|microsoft|meta platforms|startup|startups|robotics|robot|robots|data breach|privacy|quantum computing|social media|algorithm|algorithms|app store|streaming platform)\b/i,
  science:
    /\b(science|scientists?|researchers?|new study|research team|discovery|discovered|nasa|space mission|spacecraft|telescope|astronomers?|physics|biologists?|archaeologists?|fossil|dna|species|quantum|rocket launch|satellite|asteroid|exoplanet|scientific)\b/i,
  health:
    /\b(health|hospital|hospitals|disease|diseases|virus|outbreak|vaccine|vaccines|vaccination|cancer|mental health|doctors?|patients?|medicine|medical|world health organization|fda|cdc|epidemic|pandemic|infection|infections|surgery|drug trial|clinical trial|healthcare|public health)\b/i,
  climate:
    /\b(climate|global warming|greenhouse gas|emissions|carbon|renewable|renewables|solar power|wind power|fossil fuel|fossil fuels|coal plant|extreme weather|heatwave|heat wave|wildfire|wildfires|flood|floods|flooding|drought|hurricane|typhoon|cyclone|environment|environmental|biodiversity|cop30|cop29|deforestation|glacier|sea level)\b/i,
  sports:
    /\b(sport|sports|football|soccer|basketball|cricket|tennis|rugby|golf|olympic|olympics|league|match|matches|tournament|championship|cup final|fifa|uefa|formula 1|f1|boxing|ufc|nfl|nba|mlb|premier league|world cup|athlete|athletes|grand slam|test series|wicket|goalkeeper|striker|coach|grandstand)\b/i,
  culture:
    /\b(culture|cultural|film|films|movie|movies|cinema|music|album|concert|art|arts|artist|artists|museum|gallery|theatre|theater|book|books|novel|festival|celebrity|oscar|oscars|grammy|grammys|fashion|netflix|tv series|television|actor|actress|director|box office|exhibition|author|poet|opera)\b/i,
}

interface CountryRule {
  id: CountryId
  pattern: RegExp
  codes?: RegExp
}

const COUNTRY_RULES: CountryRule[] = [
  {
    id: 'us',
    pattern:
      /\b(united states|america|american|americans|washington|white house|pentagon|capitol hill|congress|senate|supreme court)\b/i,
    codes: /(?:^|[^A-Za-z])(U\.S\.(?:A\.)?|US|USA)(?=$|[^A-Za-z])/,
  },
  { id: 'ca', pattern: /\b(canada|canadian|canadians|ottawa|toronto|vancouver|montreal|alberta|ontario|quebec)\b/i },
  {
    id: 'gb',
    pattern:
      /\b(united kingdom|britain|british|london|england|scotland|wales|northern ireland|westminster|downing street)\b/i,
    codes: /(?:^|[^A-Za-z])(UK)(?=$|[^A-Za-z])/,
  },
  { id: 'fr', pattern: /\b(france|french|paris|macron|elysee|marseille|lyon)\b/i },
  { id: 'de', pattern: /\b(germany|german|germans|berlin|bundestag|chancellor|munich|frankfurt)\b/i },
  { id: 'it', pattern: /\b(italy|italian|italians|rome|milan|meloni|vatican)\b/i },
  { id: 'es', pattern: /\b(spain|spanish|madrid|barcelona|valencia|seville)\b/i },
  { id: 'ua', pattern: /\b(ukraine|ukrainian|ukrainians|kyiv|kiev|zelensky|zelenskyy|kharkiv|odesa|donbas|crimea)\b/i },
  { id: 'ru', pattern: /\b(russia|russian|russians|moscow|kremlin|putin|siberia|st petersburg)\b/i },
  { id: 'tr', pattern: /\b(turkey|türkiye|turkish|ankara|istanbul|erdogan|türk)\b/i },
  {
    id: 'il',
    pattern: /\b(israel|israeli|israelis|jerusalem|tel aviv|netanyahu|idf|knesset|haifa|west jerusalem)\b/i,
  },
  { id: 'ps', pattern: /\b(palestine|palestinian|palestinians|gaza|west bank|rafah|hamas|ramallah)\b/i },
  { id: 'ir', pattern: /\b(iran|iranian|iranians|tehran|khamenei|isfahan|hormuz)\b/i },
  { id: 'sa', pattern: /\b(saudi arabia|saudi|saudis|riyadh|jeddah|mbs)\b/i },
  {
    id: 'ae',
    pattern: /\b(united arab emirates|emirati|emiratis|dubai|abu dhabi|sharjah)\b/i,
    codes: /(?:^|[^A-Za-z])(UAE)(?=$|[^A-Za-z])/,
  },
  { id: 'qa', pattern: /\b(qatar|qatari|doha)\b/i },
  { id: 'eg', pattern: /\b(egypt|egyptian|egyptians|cairo|alexandria|suez)\b/i },
  { id: 'in', pattern: /\b(india|indian|indians|new delhi|delhi|mumbai|kolkata|chennai|bengaluru|modi)\b/i },
  { id: 'pk', pattern: /\b(pakistan|pakistani|pakistanis|islamabad|karachi|lahore|rawalpindi|imran khan)\b/i },
  { id: 'cn', pattern: /\b(china|chinese|beijing|shanghai|shenzhen|xi jinping|hong kong)\b/i },
  { id: 'jp', pattern: /\b(japan|japanese|tokyo|osaka|kyoto|ishiba)\b/i },
  { id: 'kr', pattern: /\b(south korea|korean|seoul|busan|yoon suk yeol|lee jae-myung)\b/i },
  { id: 'id', pattern: /\b(indonesia|indonesian|indonesians|jakarta|bali|prabowo)\b/i },
  { id: 'sg', pattern: /\b(singapore|singaporean|singaporeans)\b/i },
  { id: 'au', pattern: /\b(australia|australian|australians|sydney|melbourne|canberra|brisbane|perth|albanese)\b/i },
  { id: 'nz', pattern: /\b(new zealand|new zealander|wellington|auckland|christchurch|luxon)\b/i },
  {
    id: 'za',
    pattern: /\b(south africa|south african|south africans|johannesburg|cape town|pretoria|durban|ramaphosa)\b/i,
  },
  { id: 'ng', pattern: /\b(nigeria|nigerian|nigerians|lagos|abuja|tinubu)\b/i },
  { id: 'ke', pattern: /\b(kenya|kenyan|kenyans|nairobi|mombasa|ruto)\b/i },
  { id: 'br', pattern: /\b(brazil|brazilian|brazilians|brasilia|são paulo|sao paulo|rio de janeiro|lula)\b/i },
  { id: 'mx', pattern: /\b(mexico|mexican|mexicans|mexico city|guadalajara|monterrey|sheinbaum)\b/i },
  { id: 'ar', pattern: /\b(argentina|argentine|argentinian|buenos aires|milei)\b/i },
  { id: 'jm', pattern: /\b(jamaica|jamaican|jamaicans|kingston|montego bay)\b/i },
]

const REGION_RULES: Record<RegionId, RegExp> = {
  africa: /\b(africa|african|africans|sub-saharan)\b/i,
  asia: /\b(asia|asian|asia-pacific|indo-pacific|asean)\b/i,
  europe: /\b(europe|european|europeans|european union|brussels|eu summit|eurozone|schengen)\b/i,
  'latin-america': /\b(latin america|latin american|south america|south american|central america|caribbean)\b/i,
  'middle-east': /\b(middle east|middle eastern|gulf states|gulf region|levant|red sea)\b/i,
  'north-america': /\b(north america|north american)\b/i,
  oceania: /\b(oceania|pacific islands|melanesia|polynesia)\b/i,
}

export interface LocationSeed {
  countries?: readonly CountryId[]
  regions?: readonly RegionId[]
}

export function classifyTopics(text: string, seed: readonly TopicId[] = []): TopicId[] {
  const result = [...new Set(seed)]
  for (const topic of TOPIC_IDS) {
    if (!result.includes(topic) && TOPIC_RULES[topic].test(text)) {
      result.push(topic)
    }
  }
  if (result.length === 0) result.push('world')
  return result
}

export function detectLocations(
  text: string,
  seed: LocationSeed = {},
): { countries: CountryId[]; regions: RegionId[] } {
  const countries = new Set<CountryId>(seed.countries ?? [])
  const regions = new Set<RegionId>(seed.regions ?? [])

  for (const rule of COUNTRY_RULES) {
    if (rule.pattern.test(text) || rule.codes?.test(text)) {
      countries.add(rule.id)
    }
  }

  for (const rule of COUNTRY_RULES) {
    const pattern = REGION_RULES[COUNTRY_REGIONS[rule.id]]
    if (countries.has(rule.id) || pattern.test(text)) {
      regions.add(COUNTRY_REGIONS[rule.id])
    }
  }

  for (const region of REGION_IDS) {
    if (REGION_RULES[region].test(text)) regions.add(region)
  }

  return {
    countries: COUNTRY_IDS.filter((id) => countries.has(id)),
    regions: REGION_IDS.filter((id) => regions.has(id)),
  }
}

export function mergeLocations(
  first: { countries: readonly CountryId[]; regions: readonly RegionId[] },
  second: { countries: readonly CountryId[]; regions: readonly RegionId[] },
): { countries: CountryId[]; regions: RegionId[] } {
  const countries = new Set<CountryId>([...first.countries, ...second.countries])
  const regions = new Set<RegionId>([...first.regions, ...second.regions])
  for (const country of countries) regions.add(COUNTRY_REGIONS[country])
  return {
    countries: COUNTRY_IDS.filter((id) => countries.has(id)),
    regions: REGION_IDS.filter((id) => regions.has(id)),
  }
}
