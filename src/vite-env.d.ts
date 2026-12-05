/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  readonly VITE_USE_SUPABASE_DATA?: string;
  readonly VITE_USE_MENTOR_API?: string;
  readonly VITE_PUBLIC_APP_URL?: string;
  readonly VITE_MOCK_USER_ROLE?: string;
  readonly VITE_ACADEMY_NAME?: string;
  readonly VITE_ACADEMY_LOGO_URL?: string;
  readonly VITE_ACADEMY_DESCRIPTION?: string;
  readonly VITE_ACADEMY_HERO_TITLE?: string;
  readonly VITE_ACADEMY_HERO_SUBTITLE?: string;
  readonly VITE_ACADEMY_HERO_BODY?: string;
  readonly VITE_ACADEMY_DESCRIPTION_EN?: string;
  readonly VITE_ACADEMY_HERO_TITLE_EN?: string;
  readonly VITE_ACADEMY_HERO_SUBTITLE_EN?: string;
  readonly VITE_ACADEMY_HERO_BODY_EN?: string;
  readonly VITE_ACADEMY_COLOR?: string;
  readonly VITE_ACADEMY_CONTACT_URL?: string;
  readonly VITE_ACADEMY_CURRENCY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare module '*?url' {
  const src: string;
  export default src;
}
