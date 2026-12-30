import { photo } from './images'

export interface Testimonial {
  id: string
  name: string
  role: string
  quote: string
  rating: number
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Ishita Verma',
    role: 'Product Designer, Bengaluru',
    quote:
      'The Velvet Gold Latte is pure poetry — saffron, cardamom and the silkiest milk. My Sunday ritual is incomplete without it.',
    rating: 5,
  },
  {
    id: 't2',
    name: 'Karthik Subramanian',
    role: 'Home barista',
    quote:
      'Their House Blend beans arrive within two days of roasting. The crema I get at home now rivals the café. Exceptional quality.',
    rating: 5,
  },
  {
    id: 't3',
    name: 'Neha Joshi',
    role: 'Founder, Studio Nine',
    quote:
      'We order takeaway for our whole team every Friday. Ordering is seamless and everything is ready the minute we walk in.',
    rating: 5,
  },
  {
    id: 't4',
    name: 'Rahul Desai',
    role: 'Food blogger',
    quote:
      'Few places in India take cold brew this seriously. Eighteen hours of steeping shows — smooth, chocolatey and never bitter.',
    rating: 4,
  },
]

export interface Highlight {
  id: string
  title: string
  description: string
  icon: 'leaf' | 'flame' | 'award' | 'truck'
}

export const WHY_CHOOSE_US: Highlight[] = [
  { id: 'h1', title: 'Ethically Sourced', description: 'Direct-trade relationships with 14 estates across India and Ethiopia.', icon: 'leaf' },
  { id: 'h2', title: 'Roasted Weekly', description: 'Small-batch roasting in Bengaluru so every cup is at its peak.', icon: 'flame' },
  { id: 'h3', title: 'Award-Winning Baristas', description: 'Our team includes two India Barista Championship finalists.', icon: 'award' },
  { id: 'h4', title: 'Hot to Your Door', description: 'Insulated packaging and a 40-minute delivery promise.', icon: 'truck' },
]

export const HERO_STATS = [
  { value: '30+', label: 'Handcrafted drinks' },
  { value: '4.9★', label: 'Average rating' },
  { value: '50k+', label: 'Cups served monthly' },
] as const

export const HOME_IMAGES = {
  hero: photo('heroCup', 1920),
  about: photo('barista', 1100),
  aboutSecondary: photo('espressoPrep', 700),
  interior: photo('interiorGreen', 1400),
  newsletter: photo('beansTexture', 1600),
  offers: photo('latteCheers', 1100),
  auth: photo('interiorBar', 1200),
  admin: photo('interiorSeating', 800),
} as const
