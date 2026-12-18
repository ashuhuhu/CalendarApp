/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional nutrition backend; see src/features/eats/nutrition.ts. */
  readonly VITE_NUTRITION_URL?: string
  /** Optional calendar proxy (server/calendar-proxy) for linking an iCloud calendar. */
  readonly VITE_CALENDAR_PROXY_URL?: string
}
