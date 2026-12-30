import { extendTailwindMerge } from 'tailwind-merge'

type ClassValue = string | false | null | undefined | 0

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      shadow: ['soft', 'luxe', 'gold'],
    },
  },
})

/** Joins truthy class names; later Tailwind utilities override conflicting earlier ones. */
export const cn = (...classes: ClassValue[]): string => twMerge(classes.filter(Boolean).join(' '))
