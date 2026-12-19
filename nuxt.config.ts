// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/fonts',
    '@nuxt/eslint',
    'nuxt-auth-utils',
    '@vite-pwa/nuxt',
  ],

  css: ['~/assets/css/main.css'],

  hooks: {
    'vite:extendConfig'(config) {
      // Nuxt 4.7 still injects deprecated css.devSourcemap; replace it with dev.sourcemap.css.
      if (config.css) Reflect.deleteProperty(config.css, 'devSourcemap')
    },
  },

  vite: {
    dev: {
      sourcemap: { css: false },
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'TheLocalPro',
      titleTemplate: '%s · TheLocalPro',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#ffffff', media: '(prefers-color-scheme: light)' },
        { name: 'theme-color', content: '#0f172a', media: '(prefers-color-scheme: dark)' },
        {
          name: 'description',
          content:
            'Find verified local pros. Get clear quotes. Book with confidence. TheLocalPro matches homeowners with licensed, insured, background-checked pros and protects payments with escrow.',
        },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'TheLocalPro' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'format-detection', content: 'telephone=no' },
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://images.unsplash.com', crossorigin: '' },
        { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
        { rel: 'apple-touch-startup-image', href: '/splash/apple-splash-1170x2532.png', media: '(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3)' },
      ],
    },
  },

  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL ?? '',
    public: {
      appName: 'TheLocalPro',
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
    },
  },

  // Crisp light-first Attio-inspired aesthetic with full dark-mode parity.
  colorMode: {
    preference: 'light',
    fallback: 'light',
  },

  image: {
    domains: ['images.unsplash.com'],
    format: ['webp'],
  },

  nitro: {
    experimental: {
      tasks: true,
      websocket: true,
    },
  },

  routeRules: {
    '/api/health/**': { cache: false },
    '/api/auth/**': { cache: false },
    '/api/dashboard': { cache: false },
    '/active-jobs': { cache: false },
  },

  pwa: {
    registerType: 'autoUpdate',
    includeAssets: ['favicon.ico', 'robots.txt', 'offline.html'],
    manifest: {
      id: '/',
      name: 'TheLocalPro',
      short_name: 'TheLocalPro',
      description: 'Find verified local pros. Get clear quotes. Book with confidence.',
      lang: 'en',
      dir: 'ltr',
      start_url: '/active-jobs',
      scope: '/',
      display: 'standalone',
      display_override: ['window-controls-overlay', 'standalone', 'minimal-ui'],
      orientation: 'any',
      theme_color: '#ffffff',
      background_color: '#f8fafc',
      categories: ['business', 'productivity', 'lifestyle'],
      icons: [
        { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      ],
      shortcuts: [
        { name: 'Active jobs', short_name: 'Active', url: '/active-jobs', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
        { name: 'Inbox', short_name: 'Messages', url: '/inbox', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
        { name: 'Find a pro', short_name: 'Find', url: '/find-pros', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
        { name: 'Post a job', short_name: 'Post', url: '/post-job', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
      ],
    },
    generateSW: {
      cleanupOutdatedCaches: true,
      globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,woff,woff2,ttf,webmanifest}'],
      navigateFallback: '/offline.html',
      navigateFallbackDenylist: [/^\/api\//, /^\/_ipx\//, /^\/__/],
      runtimeCaching: [
        {
          urlPattern: ({ request, url }) =>
            request.mode === 'navigate'
            && !url.pathname.startsWith('/api/')
            && !['/active-jobs', '/saved', '/login', '/register', '/verify-email'].some(route => url.pathname === route || url.pathname.startsWith(`${route}/`)),
          handler: 'NetworkFirst',
          options: {
            cacheName: 'localpro-pages',
            networkTimeoutSeconds: 3,
            expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 },
            cacheableResponse: { statuses: [200] },
          },
        },
        {
          urlPattern: /\/_ipx\//,
          handler: 'CacheFirst',
          options: { cacheName: 'localpro-images', expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 }, cacheableResponse: { statuses: [0, 200] } },
        },
        {
          urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
          handler: 'CacheFirst',
          options: { cacheName: 'unsplash-images', expiration: { maxEntries: 120, maxAgeSeconds: 60 * 60 * 24 * 30 }, cacheableResponse: { statuses: [0, 200] } },
        },
        {
          urlPattern: /\/(icons|splash)\//,
          handler: 'CacheFirst',
          options: { cacheName: 'localpro-brand-assets', expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 365 } },
        },
      ],
    },
    devOptions: { enabled: false },
  },
})
