export interface NavItem {
  label: string
  to: string
}

export const NAV_ITEMS: readonly NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Menu', to: '/menu' },
  { label: 'Offers', to: '/#offers' },
  { label: 'Our Story', to: '/#about' },
  { label: 'Track Order', to: '/orders' },
]
