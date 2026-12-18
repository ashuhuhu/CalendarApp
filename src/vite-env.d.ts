/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional nutrition backend; see src/features/eats/nutrition.ts. */
  readonly VITE_NUTRITION_URL?: string
}
