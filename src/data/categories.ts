import type { Category } from '@/types/product.types'
import { photo } from './images'

export const DEMO_CATEGORIES: Category[] = [
  { id: 'espresso', name: 'Espresso', description: 'Bold, concentrated shots pulled to perfection.', image: photo('espressoBeans', 700), isActive: true },
  { id: 'cappuccino', name: 'Cappuccino', description: 'Equal parts espresso, steamed milk and velvet foam.', image: photo('cappuccinoTable', 700), isActive: true },
  { id: 'latte', name: 'Latte', description: 'Silky steamed milk with a gentle espresso heart.', image: photo('latteArtTop2', 700), isActive: true },
  { id: 'americano', name: 'Americano', description: 'Espresso lengthened with hot water — clean and bright.', image: photo('americanoTop', 700), isActive: true },
  { id: 'mocha', name: 'Mocha', description: 'Espresso meets Belgian dark chocolate.', image: photo('mochaCup', 700), isActive: true },
  { id: 'cold-coffee', name: 'Cold Coffee', description: 'Chilled, creamy and made for warm afternoons.', image: photo('icedLatte', 700), isActive: true },
  { id: 'cold-brew', name: 'Cold Brew', description: 'Steeped for 18 hours for a smooth, low-acid cup.', image: photo('coldBrewPour', 700), isActive: true },
  { id: 'frappuccino', name: 'Frappuccino', description: 'Blended, frosty and indulgent.', image: photo('frappeDuo', 700), isActive: true },
  { id: 'filter-coffee', name: 'Filter Coffee', description: 'Slow-brewed single origins and South Indian kaapi.', image: photo('pourOver', 700), isActive: true },
  { id: 'coffee-beans', name: 'Premium Coffee Beans', description: 'Freshly roasted beans to brew at home.', image: photo('beanPackaging', 700), isActive: true },
  { id: 'signature', name: 'Signature Coffee', description: 'House creations you will only find at Velvet Bean.', image: photo('latteOnBeans', 700), isActive: true },
]
