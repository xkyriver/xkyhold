/// <reference types="vite/client" />
declare const __APP_VERSION__: string
/** When this version came out, DD/MM/YYYY (vite.config.ts). */
declare const __APP_DATE__: string
/** The build this page came from (vite.config.ts). */
declare const __APP_BUILD__: string

interface ImportMetaEnv {
  readonly VITE_GOOGLE_CLIENT_ID?: string
  /** Development only: prefills the backup password with a throwaway value. */
  readonly VITE_TEST_REPO_PASSWORD?: string
}
