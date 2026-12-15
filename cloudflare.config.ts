import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'pumpnmunch',
    compatibilityDate: '2026-12-15',
    domains: ['pumpnmunch.app', 'www.pumpnmunch.app'],
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      notFoundHandling: 'single-page-application',
    },
  },
});
