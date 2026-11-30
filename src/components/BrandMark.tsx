import { cn } from 'cn'

/**
 * The Local Mart admin mark: a crate with a sprout, filled with the theme's
 * primary colour (lime on the login page).
 */
export default function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-9 text-primary', className)} aria-hidden focusable="false">
      {/* Crate: top, left and right faces, lightest to darkest. */}
      <path d="M16 12.5 26.5 17.6 16 22.7 5.5 17.6Z" fill="currentColor" />
      <path d="M5.5 17.6 16 22.7v8.1L5.5 25.7Z" fill="currentColor" opacity=".78" />
      <path d="M26.5 17.6 16 22.7v8.1l10.5-5.1Z" fill="currentColor" opacity=".58" />
      {/* Sprout rising out of the crate. */}
      <path d="M16 15.5V9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M16 10.2c0-4.2 2.9-7.1 7.6-7.4.1 4.5-2.8 7.4-7.6 7.4Z" fill="currentColor" />
      <path d="M16 11.4c-.4-3.4-2.8-5.6-6.6-5.6.1 3.6 2.6 5.7 6.6 5.6Z" fill="currentColor" opacity=".78" />
    </svg>
  )
}
