// Audits distinct templates, not thousands of near-identical city pages.
// Override the origin with FOTZ_AUDIT_SITE to compare a preview before release.
export default {
  site: process.env.FOTZ_AUDIT_SITE || 'https://www.fotz-studio.pl',
  outputPath: process.env.FOTZ_AUDIT_OUTPUT || './reports/unlighthouse',
  urls: process.env.FOTZ_AUDIT_PATHS?.split(',').filter(Boolean) || [
    '/', '/uslugi', '/social-media/warszawa', '/agencja-social-media/warszawa',
    '/social-media/content', '/uslugi/strony-internetowe/krakow', '/uslugi/sklepy-internetowe/warszawa', '/agencja-marketingowa/warszawa',
    '/performance-marketing/google-ads/warszawa', '/seo/audyt', '/seo/pozycjonowanie-warszawa', '/performance-marketing/facebook-ads/warszawa',
    '/performance-marketing/tiktok-ads/poznan', '/wizualizacje-3d', '/kalkulator-cen', '/faq',
    '/cennik', '/dla-kogo/instytucje', '/dla-kogo/automotive', '/blog/strona-internetowa-dla-malej-firmy',
  ],
  scanner: { device: 'mobile', samples: 1, throttle: true, dynamicSampling: false },
  // One Lighthouse worker avoids CPU contention distorting measurements.
  puppeteerClusterOptions: { maxConcurrency: 1 },
  ci: { reporter: 'jsonExpanded', buildStatic: true, budget: { seo: 95, accessibility: 90, performance: 70 } },
};
