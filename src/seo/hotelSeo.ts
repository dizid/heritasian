// Title, meta description and "At a glance" copy for hotel pages.
import { SITE_NAME } from './constants'

export interface HotelSeoInput {
  slug: string
  name: string
  city: string
  yearBuilt: number
  hhi: number
  tagline?: string | null
  description: string
}

interface HotelOverride {
  title?: string
  description?: string
  glanceHeading: string
  glance: string
}

const TITLE_MAX = 60
const DESCRIPTION_MIN = 120
const DESCRIPTION_MAX = 155

// Hand-written copy for the hotels with the most search impressions.
// Every fact here is also in that hotel's own record (description, highlights, timeline).
export const HOTEL_OVERRIDES: Record<string, HotelOverride> = {
  'atlanta-hotel-bangkok': {
    title: 'Atlanta Hotel Bangkok: 1952 Art Deco History',
    description: "The Atlanta Hotel has been on Bangkok's Sukhumvit Road since 1952. See its history, original Art Deco lobby and Heritage Hotel Index score.",
    glanceHeading: 'Atlanta Hotel Bangkok at a glance',
    glance: "The Atlanta Hotel stands on Sukhumvit Road, Bangkok. Dr. Charles Henn opened it in 1952, and Max Henn has managed it since 1985. It keeps its original Art Deco lobby, a vintage writing room and library, and Bangkok's oldest hotel swimming pool. Its Heritage Hotel Index score is 57.01/100 (notable).",
  },
  'mandarin-oriental-bangkok': {
    title: 'Mandarin Oriental Bangkok: History since 1876',
    description: "Founded in 1879 on the Chao Phraya, after the original Oriental opened in 1876. Explore the Mandarin Oriental Bangkok's history and Authors' Wing.",
    glanceHeading: 'How old is the Mandarin Oriental Bangkok?',
    glance: "The original hotel, The Oriental, opened in 1876 on the Chao Phraya riverside and was rebuilt in 1879 after a fire. The Authors' Wing, linked with Joseph Conrad, Somerset Maugham and Noel Coward, dates from 1890. The partnership with Mandarin Oriental Hotel Group began in 1985. Its Heritage Hotel Index score is 91.28/100 (landmark).",
  },
  'anantara-golden-triangle-chiang-rai': {
    title: 'Anantara Golden Triangle Chiang Rai: History',
    description: 'Anantara Golden Triangle in Chiang Rai opened in 1992 on a Bill Bensley-designed ridge above the Mekong. See its history and Heritage Hotel Index score.',
    glanceHeading: 'Anantara Golden Triangle Chiang Rai at a glance',
    glance: 'Designed by Bill Bensley, the resort opened in 1992 as Baan Boran on a ridge above the meeting of the Ruak and Mekong rivers, with views over Thailand, Laos and Myanmar. Its grounds house the Golden Triangle Asian Elephant Foundation. Its Heritage Hotel Index score is 65.1/100 (notable).',
  },
  '5-heeren-museum-residence-malacca': {
    glanceHeading: '5 Heeren Museum Residence at a glance',
    glance: 'A Peranakan townhouse at 5 Heeren Street, Malacca, built in 1725 by a wealthy Straits Chinese family. It opened as a museum residence in 2015 after a seven-year restoration. Its Heritage Hotel Index score is 71.82/100 (distinguished).',
  },
  'the-strand-yangon': {
    glanceHeading: 'The Strand Yangon at a glance',
    glance: 'The Sarkies brothers opened The Strand in Yangon in 1901. Adrian Zecha, founder of Aman, restored it in 1993, and it reopened in 2025 after a five-year closure. Its Heritage Hotel Index score is 83.15/100 (distinguished).',
  },
}

/** Longest title that still fits in 60 characters with the site name. */
function hotelTitle(h: HotelSeoInput): string {
  const room = TITLE_MAX - ` | ${SITE_NAME}`.length
  const place = h.name.includes(h.city) ? h.name : `${h.name}, ${h.city}`
  const candidates = [
    `${place}: Built ${h.yearBuilt} History & Score`,
    `${place}: Built ${h.yearBuilt}`,
    h.name.includes(h.city) ? h.name : `${h.name} — ${h.city}`,
  ]
  return candidates.find(title => title.length <= room) ?? h.name
}

/** First sentence, ignoring the full stop after abbreviations such as "Dr." or "St.". */
function firstSentence(text: string): string {
  return text.match(/^.*?(?<!\b(?:Dr|St|Mr|Mrs|Sir|Jr|No|Mt|[A-Z]))[.!?](?=\s+[A-Z"'“]|$)/)?.[0] ?? text
}

/** Cut at a word boundary (never mid-word) and drop dangling joining words. */
function trimToWords(text: string, max: number): string {
  if (text.length <= max) return text.replace(/[.!?]$/, '')
  return text
    .slice(0, max + 1)
    .replace(/\s+\S*$/, '')
    .replace(/(\s+(?:a|an|the|and|or|of|in|on|at|to|for|with|by|from|as|its|their|where|which|that|is|was|—|–|-))+$/i, '')
    .replace(/[\s,;:(—–-]+$/, '')
}

function hotelDescription(h: HotelSeoInput): string {
  const lead = `Built ${h.yearBuilt} in ${h.city}.`
  const endings = [
    `Heritage Hotel Index score: ${h.hhi}/100.`,
    `Heritage score: ${h.hhi}/100.`,
    `See its history and Heritage Hotel Index score of ${h.hhi}/100.`,
  ]
  // Whole sentences first: the opening sentence, then the tagline, then neither.
  const bodies = [firstSentence(h.description), h.tagline ?? '']
    .filter(Boolean)
    .map(body => (/[.!?]["'”’]?$/.test(body) ? body : `${body}.`))
  bodies.push('')

  for (const body of bodies) {
    for (const ending of endings) {
      const text = [lead, body, ending].filter(Boolean).join(' ')
      if (text.length >= DESCRIPTION_MIN && text.length <= DESCRIPTION_MAX) return text
    }
  }

  // Nothing fits whole: shorten the opening sentence at a word boundary.
  const ending = endings[1]
  const room = DESCRIPTION_MAX - lead.length - ending.length - 4
  return `${lead} ${trimToWords(firstSentence(h.description), room)}… ${ending}`
}

export function getHotelSeo(h: HotelSeoInput): { title: string; description: string } {
  const override = HOTEL_OVERRIDES[h.slug]
  return {
    title: override?.title ?? hotelTitle(h),
    description: override?.description ?? hotelDescription(h),
  }
}
