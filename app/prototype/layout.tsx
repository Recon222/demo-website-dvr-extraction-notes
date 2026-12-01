import '@/components/prototype/prototype.css'

/**
 * PROTOTYPE route (prototype/scroll-phone) — outside the (default) group on purpose:
 * it brings its own header and rail, so it must not inherit the marketing chrome.
 * Throwaway: never merge this route.
 */
export default function PrototypeLayout({ children }: { children: React.ReactNode }) {
  return children
}
