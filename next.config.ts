import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Direcciones viejas: llevan al juego que quedó.
  async redirects() {
    return [
      { source: '/a-sus-espaldas/palabras', destination: '/palabras', permanent: false },
      { source: '/a-sus-espaldas/gestos', destination: '/gestos', permanent: false },
      { source: '/a-sus-espaldas/:ruta*', destination: '/', permanent: false },
      { source: '/tres-anos', destination: '/', permanent: false },
    ];
  },
  // En Vercel las variables se llaman SUPABASE_*. Aquí se exponen al navegador con el prefijo
  // NEXT_PUBLIC_. Solo URL y llave pública: nunca la llave secreta.
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? '',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_PUBLISHABLE_KEY ?? '',
  },
};

export default nextConfig;
