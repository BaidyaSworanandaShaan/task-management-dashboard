import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

/** Teach tailwind-merge the custom scales so text-body isn't dropped. */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['title', 'heading', 'subheading', 'body', 'caption', 'overline'],
      radius: ['input', 'card'],
      shadow: ['card', 'lift', 'float'],
    },
  },
})

/** Merge conditional class names and resolve conflicting Tailwind classes. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
