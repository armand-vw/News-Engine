import type { CountryId, RegionId, TopicId } from '../shared/config.ts'

export interface SourceConfig {
  id: string
  name: string
  homepage: string
  priority: number
}

export const SOURCES: Record<string, SourceConfig> = {
  'bbc-news': { id: 'bbc-news', name: 'BBC News', homepage: 'https://www.bbc.com/news', priority: 5 },
  'the-guardian': { id: 'the-guardian', name: 'The Guardian', homepage: 'https://www.theguardian.com', priority: 5 },
  'al-jazeera': { id: 'al-jazeera', name: 'Al Jazeera', homepage: 'https://www.aljazeera.com', priority: 5 },
  npr: { id: 'npr', name: 'NPR', homepage: 'https://www.npr.org', priority: 4 },
  'cbs-news': { id: 'cbs-news', name: 'CBS News', homepage: 'https://www.cbsnews.com', priority: 4 },
  'nbc-news': { id: 'nbc-news', name: 'NBC News', homepage: 'https://www.nbcnews.com', priority: 4 },
  'abc-news': { id: 'abc-news', name: 'ABC News', homepage: 'https://abcnews.go.com', priority: 4 },
  dw: { id: 'dw', name: 'DW', homepage: 'https://www.dw.com', priority: 4 },
  'france-24': { id: 'france-24', name: 'France 24', homepage: 'https://www.france24.com', priority: 4 },
  euronews: { id: 'euronews', name: 'Euronews', homepage: 'https://www.euronews.com', priority: 3 },
  'sky-news': { id: 'sky-news', name: 'Sky News', homepage: 'https://news.sky.com', priority: 4 },
  'cbc-news': { id: 'cbc-news', name: 'CBC News', homepage: 'https://www.cbc.ca/news', priority: 4 },
  'abc-news-australia': {
    id: 'abc-news-australia',
    name: 'ABC News Australia',
    homepage: 'https://www.abc.net.au/news',
    priority: 4,
  },
  rnz: { id: 'rnz', name: 'RNZ', homepage: 'https://www.rnz.co.nz', priority: 3 },
  'the-hindu': { id: 'the-hindu', name: 'The Hindu', homepage: 'https://www.thehindu.com', priority: 4 },
  'the-times-of-india': {
    id: 'the-times-of-india',
    name: 'The Times of India',
    homepage: 'https://timesofindia.indiatimes.com',
    priority: 3,
  },
  ndtv: { id: 'ndtv', name: 'NDTV', homepage: 'https://www.ndtv.com', priority: 3 },
  'south-china-morning-post': {
    id: 'south-china-morning-post',
    name: 'South China Morning Post',
    homepage: 'https://www.scmp.com',
    priority: 4,
  },
  'the-japan-times': {
    id: 'the-japan-times',
    name: 'The Japan Times',
    homepage: 'https://www.japantimes.co.jp',
    priority: 4,
  },
  'the-straits-times': {
    id: 'the-straits-times',
    name: 'The Straits Times',
    homepage: 'https://www.straitstimes.com',
    priority: 4,
  },
  'channel-news-asia': {
    id: 'channel-news-asia',
    name: 'CNA',
    homepage: 'https://www.channelnewsasia.com',
    priority: 4,
  },
  'yonhap-news-agency': {
    id: 'yonhap-news-agency',
    name: 'Yonhap News Agency',
    homepage: 'https://en.yna.co.kr',
    priority: 3,
  },
  'anadolu-agency': {
    id: 'anadolu-agency',
    name: 'Anadolu Agency',
    homepage: 'https://www.aa.com.tr/en',
    priority: 3,
  },
  tass: { id: 'tass', name: 'TASS', homepage: 'https://tass.com', priority: 2 },
  'the-moscow-times': {
    id: 'the-moscow-times',
    name: 'The Moscow Times',
    homepage: 'https://www.themoscowtimes.com',
    priority: 3,
  },
  'kyiv-post': { id: 'kyiv-post', name: 'Kyiv Post', homepage: 'https://www.kyivpost.com', priority: 3 },
  'the-jerusalem-post': {
    id: 'the-jerusalem-post',
    name: 'The Jerusalem Post',
    homepage: 'https://www.jpost.com',
    priority: 3,
  },
  'the-national': {
    id: 'the-national',
    name: 'The National',
    homepage: 'https://www.thenationalnews.com',
    priority: 3,
  },
  'daily-news-egypt': {
    id: 'daily-news-egypt',
    name: 'Daily News Egypt',
    homepage: 'https://www.dailynewsegypt.com',
    priority: 2,
  },
  allafrica: { id: 'allafrica', name: 'AllAfrica', homepage: 'https://allafrica.com', priority: 3 },
  'buenos-aires-times': {
    id: 'buenos-aires-times',
    name: 'Buenos Aires Times',
    homepage: 'https://www.batimes.com.ar',
    priority: 3,
  },
  'mexico-news-daily': {
    id: 'mexico-news-daily',
    name: 'Mexico News Daily',
    homepage: 'https://mexiconewsdaily.com',
    priority: 3,
  },
  'the-rio-times': {
    id: 'the-rio-times',
    name: 'The Rio Times',
    homepage: 'https://www.riotimesonline.com',
    priority: 2,
  },
  mercopress: { id: 'mercopress', name: 'MercoPress', homepage: 'https://en.mercopress.com', priority: 2 },
  'jamaica-gleaner': {
    id: 'jamaica-gleaner',
    name: 'Jamaica Gleaner',
    homepage: 'https://jamaica-gleaner.com',
    priority: 3,
  },
  'world-health-organization': {
    id: 'world-health-organization',
    name: 'World Health Organization',
    homepage: 'https://www.who.int',
    priority: 4,
  },
}

export const EXTRA_SOURCE_PRIORITIES: Record<string, number> = {
  reuters: 5,
  'the-associated-press': 5,
  'associated-press': 5,
  'agence-france-presse': 4,
  afp: 4,
  bloomberg: 4,
  'the-new-york-times': 5,
  'the-washington-post': 5,
  'financial-times': 5,
  'the-wall-street-journal': 4,
  cnn: 4,
  politico: 4,
  'the-economist': 4,
  'the-independent': 4,
  'the-telegraph': 4,
  'the-times': 4,
  'los-angeles-times': 4,
  'boston-globe': 4,
  'foreign-policy': 4,
  haaretz: 5,
  axios: 3,
  'the-hill': 3,
  time: 3,
  forbes: 3,
  newsweek: 3,
  'usa-today': 3,
  'al-monitor': 3,
  'daily-mail': 2,
  'new-york-post': 2,
}

export interface LocationTag {
  countries?: CountryId[]
  regions?: RegionId[]
}

interface DirectFeed extends LocationTag {
  kind: 'rss'
  id: string
  sourceId: string
  url: string
  topics: TopicId[]
  maxItems: number
  userAgent?: 'browser' | 'bot'
}

interface GoogleNewsFeed extends LocationTag {
  kind: 'gnews'
  id: string
  query?: string
  edition: { hl: string; gl: string; ceid: string }
  topics: TopicId[]
  maxItems: number
}

export type FeedConfig = DirectFeed | GoogleNewsFeed

function rss(
  sourceId: string,
  id: string,
  url: string,
  topics: TopicId[],
  maxItems = 6,
  locations: LocationTag = {},
  userAgent: DirectFeed['userAgent'] = 'browser',
): DirectFeed {
  return { kind: 'rss', id, sourceId, url, topics, maxItems, userAgent, ...locations }
}

const bbc = (id: string, path: string, topics: TopicId[], maxItems = 8): DirectFeed =>
  rss('bbc-news', `bbc-${id}`, `https://feeds.bbci.co.uk/news/${path}`, topics, maxItems)

const guardian = (id: string, path: string, topics: TopicId[], maxItems = 6, locations: LocationTag = {}): DirectFeed =>
  rss('the-guardian', `guardian-${id}`, `https://www.theguardian.com/${path}`, topics, maxItems, locations, 'bot')

const france24 = (id: string, path: string, topics: TopicId[], maxItems = 5, locations: LocationTag = {}): DirectFeed =>
  rss('france-24', `france24-${id}`, `https://www.france24.com/en/${path}/rss`, topics, maxItems, locations)

const gnewsEdition = (
  id: string,
  country: CountryId,
  edition: GoogleNewsFeed['edition'],
  maxItems = 8,
): GoogleNewsFeed => ({
  kind: 'gnews',
  id: `gnews-${id}`,
  edition,
  topics: [],
  maxItems,
  countries: [country],
})

const gnewsTopic = (
  id: string,
  query: string,
  topics: TopicId[],
  maxItems: number,
  locations: LocationTag = {},
): GoogleNewsFeed => ({
  kind: 'gnews',
  id: `gnews-${id}`,
  query,
  edition: { hl: 'en-US', gl: 'US', ceid: 'US:en' },
  topics,
  maxItems,
  ...locations,
})

export const FEEDS: FeedConfig[] = [
  bbc('world', 'world/rss.xml', ['world']),
  bbc('politics', 'politics/rss.xml', ['politics', 'world']),
  bbc('business', 'business/rss.xml', ['business']),
  bbc('technology', 'technology/rss.xml', ['technology']),
  bbc('science', 'science_and_environment/rss.xml', ['science', 'climate']),
  bbc('health', 'health/rss.xml', ['health']),
  rss('bbc-news', 'bbc-sport', 'https://feeds.bbci.co.uk/sport/rss.xml', ['sports'], 6),
  bbc('culture', 'entertainment_and_arts/rss.xml', ['culture']),

  guardian('world', 'world/rss', ['world'], 7),
  guardian('politics', 'politics/rss', ['politics', 'world'], 5, { countries: ['gb'] }),
  guardian('us', 'us-news/rss', ['world', 'politics'], 5, { countries: ['us'] }),
  guardian('business', 'business/rss', ['business'], 5),
  guardian('technology', 'technology/rss', ['technology'], 5),
  guardian('science', 'science/rss', ['science'], 5),
  guardian('environment', 'environment/rss', ['climate', 'science'], 5),
  guardian('sport', 'sport/rss', ['sports'], 6),
  guardian('culture', 'culture/rss', ['culture'], 5),

  rss('al-jazeera', 'aljazeera-all', 'https://www.aljazeera.com/xml/rss/all.xml', [], 12),
  rss('npr', 'npr-news', 'https://feeds.npr.org/1001/rss.xml', [], 6),
  rss('npr', 'npr-world', 'https://feeds.npr.org/1004/rss.xml', ['world'], 6),
  rss('npr', 'npr-business', 'https://feeds.npr.org/1006/rss.xml', ['business'], 5),
  rss('npr', 'npr-technology', 'https://feeds.npr.org/1019/rss.xml', ['technology'], 5),

  rss('cbs-news', 'cbs-main', 'https://www.cbsnews.com/latest/rss/main', [], 6),
  rss('cbs-news', 'cbs-world', 'https://www.cbsnews.com/latest/rss/world', ['world'], 6),
  rss('cbs-news', 'cbs-politics', 'https://www.cbsnews.com/latest/rss/politics', ['politics'], 6),
  rss('cbs-news', 'cbs-technology', 'https://www.cbsnews.com/latest/rss/technology', ['technology'], 5),
  rss('cbs-news', 'cbs-health', 'https://www.cbsnews.com/latest/rss/health', ['health'], 5),

  rss('nbc-news', 'nbc-news', 'https://feeds.nbcnews.com/nbcnews/public/news', [], 6),
  rss('nbc-news', 'nbc-world', 'https://feeds.nbcnews.com/nbcnews/public/world', ['world'], 6),
  rss('nbc-news', 'nbc-politics', 'https://feeds.nbcnews.com/nbcnews/public/politics', ['politics'], 5),
  rss('nbc-news', 'nbc-business', 'https://feeds.nbcnews.com/nbcnews/public/business', ['business'], 5),
  rss('nbc-news', 'nbc-technology', 'https://feeds.nbcnews.com/nbcnews/public/tech', ['technology'], 5),
  rss('nbc-news', 'nbc-health', 'https://feeds.nbcnews.com/nbcnews/public/health', ['health'], 5),

  rss('abc-news', 'abc-news-top', 'https://abcnews.go.com/abcnews/topstories', [], 6, { countries: ['us'] }),
  rss('abc-news', 'abc-news-politics', 'https://abcnews.go.com/abcnews/politicsheadlines', ['politics'], 5, {
    countries: ['us'],
  }),
  rss('abc-news', 'abc-news-business', 'https://abcnews.go.com/abcnews/businessheadlines', ['business'], 5),
  rss('abc-news', 'abc-news-technology', 'https://abcnews.go.com/abcnews/technologyheadlines', ['technology'], 5),
  rss('abc-news', 'abc-news-health', 'https://abcnews.go.com/abcnews/healthheadlines', ['health'], 5),
  rss('abc-news', 'abc-news-sports', 'https://abcnews.go.com/abcnews/sportsheadlines', ['sports'], 5),

  rss('dw', 'dw-world', 'https://rss.dw.com/rdf/rss-en-world', ['world'], 7),
  rss('dw', 'dw-business', 'https://rss.dw.com/rdf/rss-en-bus', ['business'], 5),
  rss('dw', 'dw-sports', 'https://rss.dw.com/rdf/rss-en-sports', ['sports'], 5),

  france24('world', 'world', ['world'], 6),
  france24('europe', 'europe', ['world'], 5, { regions: ['europe'] }),
  france24('middle-east', 'middle-east', ['world'], 5, { regions: ['middle-east'] }),
  france24('africa', 'africa', ['world'], 5, { regions: ['africa'] }),
  france24('asia', 'asia-pacific', ['world'], 5, { regions: ['asia'] }),
  france24('americas', 'americas', ['world'], 5, { regions: ['latin-america', 'north-america'] }),
  france24('business', 'business', ['business'], 5),
  france24('tech', 'tech', ['technology'], 5),
  france24('sport', 'sport', ['sports'], 5),

  rss('euronews', 'euronews-news', 'https://www.euronews.com/rss?level=theme&name=news', [], 8),
  rss('euronews', 'euronews-business', 'https://www.euronews.com/rss?level=theme&name=business', ['business'], 5),

  rss('sky-news', 'sky-home', 'https://feeds.skynews.com/feeds/rss/home.xml', [], 6),
  rss('sky-news', 'sky-world', 'https://feeds.skynews.com/feeds/rss/world.xml', ['world'], 6),
  rss('sky-news', 'sky-politics', 'https://feeds.skynews.com/feeds/rss/politics.xml', ['politics'], 5, {
    countries: ['gb'],
  }),
  rss('sky-news', 'sky-business', 'https://feeds.skynews.com/feeds/rss/business.xml', ['business'], 5),
  rss('sky-news', 'sky-technology', 'https://feeds.skynews.com/feeds/rss/technology.xml', ['technology'], 5),
  rss('sky-news', 'sky-sports', 'https://feeds.skynews.com/feeds/rss/sports.xml', ['sports'], 5),

  rss('cbc-news', 'cbc-top', 'https://www.cbc.ca/webfeed/rss/rss-topstories', [], 8, { countries: ['ca'] }),
  rss('cbc-news', 'cbc-world', 'https://www.cbc.ca/webfeed/rss/rss-world', ['world'], 6),
  rss('cbc-news', 'cbc-canada', 'https://www.cbc.ca/webfeed/rss/rss-canada', ['world', 'politics'], 6, {
    countries: ['ca'],
  }),

  rss('abc-news-australia', 'abc-au-top', 'https://www.abc.net.au/news/feed/45910/rss.xml', [], 8, {
    countries: ['au'],
  }),
  rss('abc-news-australia', 'abc-au-just-in', 'https://www.abc.net.au/news/feed/51120/rss.xml', [], 6, {
    countries: ['au'],
  }),
  rss('rnz', 'rnz-news', 'https://www.rnz.co.nz/rss/news.xml', [], 7, { countries: ['nz'] }),

  rss(
    'the-hindu',
    'hindu-international',
    'https://www.thehindu.com/news/international/feeder/default.rss',
    ['world'],
    6,
  ),
  rss(
    'the-hindu',
    'hindu-national',
    'https://www.thehindu.com/news/national/feeder/default.rss',
    ['world', 'politics'],
    6,
    {
      countries: ['in'],
    },
  ),
  rss('the-hindu', 'hindu-business', 'https://www.thehindu.com/business/feeder/default.rss', ['business'], 5, {
    countries: ['in'],
  }),
  rss('the-hindu', 'hindu-sport', 'https://www.thehindu.com/sport/feeder/default.rss', ['sports'], 5),
  rss('the-times-of-india', 'toi-top', 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms', [], 8, {
    countries: ['in'],
  }),
  rss('the-times-of-india', 'toi-world', 'https://timesofindia.indiatimes.com/rssfeeds/296589292.cms', ['world'], 6),
  rss('ndtv', 'ndtv-top', 'https://feeds.feedburner.com/ndtvnews-top-stories', [], 6, { countries: ['in'] }),

  rss('south-china-morning-post', 'scmp-world', 'https://www.scmp.com/rss/5/feed', ['world'], 10),
  rss('the-japan-times', 'japantimes-news', 'https://www.japantimes.co.jp/feed/', ['world'], 8),
  rss('the-straits-times', 'straits-world', 'https://www.straitstimes.com/news/world/rss.xml', ['world'], 5),
  rss('the-straits-times', 'straits-asia', 'https://www.straitstimes.com/news/asia/rss.xml', ['world'], 5, {
    regions: ['asia'],
  }),
  rss(
    'the-straits-times',
    'straits-singapore',
    'https://www.straitstimes.com/news/singapore/rss.xml',
    ['world', 'politics'],
    5,
    {
      countries: ['sg'],
    },
  ),
  rss('channel-news-asia', 'cna-news', 'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml', [], 8, {
    countries: ['sg'],
  }),
  rss(
    'channel-news-asia',
    'cna-asia',
    'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml&category=10416',
    ['world'],
    6,
    { regions: ['asia'] },
  ),
  rss('yonhap-news-agency', 'yonhap-news', 'https://en.yna.co.kr/RSS/news.xml', ['world'], 8, { countries: ['kr'] }),

  rss('anadolu-agency', 'aa-world', 'https://www.aa.com.tr/en/rss/default?cat=world', ['world'], 6),
  rss('anadolu-agency', 'aa-news', 'https://www.aa.com.tr/en/rss/default?cat=guncel', [], 6, { countries: ['tr'] }),
  rss('tass', 'tass-news', 'https://tass.com/rss/v2.xml', ['world'], 8),
  rss('the-moscow-times', 'moscow-times', 'https://www.themoscowtimes.com/rss/news', ['world'], 8, {
    countries: ['ru'],
  }),
  rss('kyiv-post', 'kyiv-post', 'https://www.kyivpost.com/feed', ['world'], 8, { countries: ['ua'] }),
  rss('the-jerusalem-post', 'jpost', 'https://www.jpost.com/rss/rssfeedsfrontpage.aspx', ['world'], 8, {
    countries: ['il'],
  }),
  rss(
    'the-national',
    'the-national',
    'https://www.thenationalnews.com/arc/outboundfeeds/rss/?outputType=xml',
    ['world'],
    6,
    {
      countries: ['ae'],
    },
  ),
  rss('daily-news-egypt', 'daily-news-egypt', 'https://www.dailynewsegypt.com/feed/', ['world'], 6, {
    countries: ['eg'],
  }),
  rss('allafrica', 'allafrica', 'https://allafrica.com/tools/headlines/rdf/latest/headlines.rdf', ['world'], 10, {
    regions: ['africa'],
  }),

  rss('buenos-aires-times', 'buenos-aires-times', 'https://www.batimes.com.ar/feed', ['world'], 6, {
    countries: ['ar'],
  }),
  rss('mexico-news-daily', 'mexico-news-daily', 'https://mexiconewsdaily.com/feed/', ['world'], 6, {
    countries: ['mx'],
  }),
  rss('the-rio-times', 'rio-times', 'https://www.riotimesonline.com/feed/', ['world'], 6, { countries: ['br'] }),
  rss('mercopress', 'mercopress', 'https://en.mercopress.com/rss/', ['world'], 6, { regions: ['latin-america'] }),
  rss('jamaica-gleaner', 'jamaica-gleaner', 'https://jamaica-gleaner.com/feed/rss.xml', ['world'], 6, {
    countries: ['jm'],
  }),
  rss('world-health-organization', 'who-news', 'https://www.who.int/rss-feeds/news-english.xml', ['health'], 6),

  gnewsEdition('top-us', 'us', { hl: 'en-US', gl: 'US', ceid: 'US:en' }, 12),
  gnewsTopic('war', 'war OR ceasefire OR "peace talks" OR "military conflict" when:2d', ['war'], 12),
  gnewsTopic('politics', 'politics OR election OR parliament OR government when:1d', ['politics'], 10),
  gnewsTopic('business', 'business OR economy OR markets when:1d', ['business'], 8),
  gnewsTopic('technology', 'technology OR "artificial intelligence" OR cybersecurity when:2d', ['technology'], 8),
  gnewsTopic('science', 'science OR "space mission" OR "research discovery" when:3d', ['science'], 6),
  gnewsTopic('health', 'health OR medicine OR "disease outbreak" when:2d', ['health'], 6),
  gnewsTopic('climate', '"climate change" OR "extreme weather" OR environment when:2d', ['climate'], 6),
  gnewsTopic('sports', 'sports OR football OR cricket OR tennis when:1d', ['sports'], 8),
  gnewsTopic('culture', 'culture OR film OR music OR arts when:2d', ['culture'], 6),
  gnewsTopic('qatar', 'Qatar when:3d', [], 6, { countries: ['qa'] }),

  gnewsEdition('gb', 'gb', { hl: 'en-GB', gl: 'GB', ceid: 'GB:en' }),
  gnewsEdition('ca', 'ca', { hl: 'en-CA', gl: 'CA', ceid: 'CA:en' }),
  gnewsEdition('au', 'au', { hl: 'en-AU', gl: 'AU', ceid: 'AU:en' }),
  gnewsEdition('in', 'in', { hl: 'en-IN', gl: 'IN', ceid: 'IN:en' }),
  gnewsEdition('pk', 'pk', { hl: 'en-PK', gl: 'PK', ceid: 'PK:en' }),
  gnewsEdition('za', 'za', { hl: 'en-ZA', gl: 'ZA', ceid: 'ZA:en' }),
  gnewsEdition('ng', 'ng', { hl: 'en-NG', gl: 'NG', ceid: 'NG:en' }),
  gnewsEdition('ke', 'ke', { hl: 'en-KE', gl: 'KE', ceid: 'KE:en' }),
  gnewsEdition('sg', 'sg', { hl: 'en-SG', gl: 'SG', ceid: 'SG:en' }),
  gnewsEdition('id', 'id', { hl: 'en-ID', gl: 'ID', ceid: 'ID:en' }),
  gnewsEdition('il', 'il', { hl: 'en-IL', gl: 'IL', ceid: 'IL:en' }),
]

export function googleNewsUrl(feed: GoogleNewsFeed): string {
  const params = new URLSearchParams({
    hl: feed.edition.hl,
    gl: feed.edition.gl,
    ceid: feed.edition.ceid,
  })
  if (feed.query) {
    params.set('q', feed.query)
    return `https://news.google.com/rss/search?${params.toString()}`
  }
  return `https://news.google.com/rss?${params.toString()}`
}
