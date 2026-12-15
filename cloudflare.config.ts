import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'pumpnmunch',
    compatibilityDate: '2026-12-15',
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
