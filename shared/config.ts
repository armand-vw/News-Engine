export const TOPICS = [
  { id: 'world', label: 'World' },
  { id: 'politics', label: 'Politics' },
  { id: 'war', label: 'War' },
  { id: 'business', label: 'Business' },
  { id: 'technology', label: 'Technology' },
  { id: 'science', label: 'Science' },
  { id: 'health', label: 'Health' },
  { id: 'climate', label: 'Climate' },
  { id: 'sports', label: 'Sports' },
  { id: 'culture', label: 'Culture' },
] as const satisfies readonly { id: string; label: string }[]

export type TopicId = (typeof TOPICS)[number]['id']
export const TOPIC_IDS = TOPICS.map((topic) => topic.id) as [TopicId, ...TopicId[]]
export const TOPIC_LABELS = Object.fromEntries(TOPICS.map((topic) => [topic.id, topic.label])) as Record<
  TopicId,
  string
>

export const REGIONS = [
  { id: 'africa', label: 'Africa' },
  { id: 'asia', label: 'Asia' },
  { id: 'europe', label: 'Europe' },
  { id: 'latin-america', label: 'Latin America' },
  { id: 'middle-east', label: 'Middle East' },
  { id: 'north-america', label: 'North America' },
  { id: 'oceania', label: 'Oceania' },
] as const satisfies readonly { id: string; label: string }[]

export type RegionId = (typeof REGIONS)[number]['id']
export const REGION_IDS = REGIONS.map((region) => region.id) as [RegionId, ...RegionId[]]
export const REGION_LABELS = Object.fromEntries(REGIONS.map((region) => [region.id, region.label])) as Record<
  RegionId,
  string
>

export const COUNTRIES = [
  { id: 'eg', label: 'Egypt', region: 'africa' },
  { id: 'ke', label: 'Kenya', region: 'africa' },
  { id: 'ng', label: 'Nigeria', region: 'africa' },
  { id: 'za', label: 'South Africa', region: 'africa' },
  { id: 'cn', label: 'China', region: 'asia' },
  { id: 'in', label: 'India', region: 'asia' },
  { id: 'id', label: 'Indonesia', region: 'asia' },
  { id: 'jp', label: 'Japan', region: 'asia' },
  { id: 'pk', label: 'Pakistan', region: 'asia' },
  { id: 'sg', label: 'Singapore', region: 'asia' },
  { id: 'kr', label: 'South Korea', region: 'asia' },
  { id: 'fr', label: 'France', region: 'europe' },
  { id: 'de', label: 'Germany', region: 'europe' },
  { id: 'it', label: 'Italy', region: 'europe' },
  { id: 'ru', label: 'Russia', region: 'europe' },
  { id: 'es', label: 'Spain', region: 'europe' },
  { id: 'tr', label: 'Turkey', region: 'europe' },
  { id: 'gb', label: 'United Kingdom', region: 'europe' },
  { id: 'ua', label: 'Ukraine', region: 'europe' },
  { id: 'ar', label: 'Argentina', region: 'latin-america' },
  { id: 'br', label: 'Brazil', region: 'latin-america' },
  { id: 'jm', label: 'Jamaica', region: 'latin-america' },
  { id: 'mx', label: 'Mexico', region: 'latin-america' },
  { id: 'ir', label: 'Iran', region: 'middle-east' },
  { id: 'il', label: 'Israel', region: 'middle-east' },
  { id: 'ps', label: 'Palestine', region: 'middle-east' },
  { id: 'qa', label: 'Qatar', region: 'middle-east' },
  { id: 'sa', label: 'Saudi Arabia', region: 'middle-east' },
  { id: 'ae', label: 'United Arab Emirates', region: 'middle-east' },
  { id: 'ca', label: 'Canada', region: 'north-america' },
  { id: 'us', label: 'United States', region: 'north-america' },
  { id: 'au', label: 'Australia', region: 'oceania' },
  { id: 'nz', label: 'New Zealand', region: 'oceania' },
] as const satisfies readonly { id: string; label: string; region: RegionId }[]

export type CountryId = (typeof COUNTRIES)[number]['id']
export const COUNTRY_IDS = COUNTRIES.map((country) => country.id) as [CountryId, ...CountryId[]]
export const COUNTRY_LABELS = Object.fromEntries(COUNTRIES.map((country) => [country.id, country.label])) as Record<
  CountryId,
  string
>
export const COUNTRY_REGIONS = Object.fromEntries(COUNTRIES.map((country) => [country.id, country.region])) as Record<
  CountryId,
  RegionId
>

export type LocationId = CountryId | RegionId

export function isRegionId(id: string): id is RegionId {
  return (REGION_IDS as readonly string[]).includes(id)
}

export function isCountryId(id: string): id is CountryId {
  return (COUNTRY_IDS as readonly string[]).includes(id)
}

export function isLocationId(id: string): id is LocationId {
  return isCountryId(id) || isRegionId(id)
}

export function locationLabel(id: LocationId): string {
  if (isRegionId(id)) return REGION_LABELS[id]
  return COUNTRY_LABELS[id]
}
