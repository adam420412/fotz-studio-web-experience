module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      // Explicit samples prevent an accidental Lighthouse run on 1,000+ pages.
      url: ['http://localhost/', 'http://localhost/uslugi', 'http://localhost/agencja-marketingowa/warszawa', 'http://localhost/social-media/warszawa', 'http://localhost/uslugi/strony-internetowe/krakow', 'http://localhost/seo/audyt', 'http://localhost/blog/czym-sa-kampanie-reklamowe-i-jak-skutecznie-je-prowadzic'],
      numberOfRuns: 2,
      settings: { onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] },
    },
    assert: {
      assertions: {
        'categories:seo': ['error', { minScore: 0.95 }],
        'image-alt': ['error', { minScore: 1 }],
        'document-title': ['error', { minScore: 1 }],
        'meta-description': ['error', { minScore: 1 }],
        'categories:accessibility': ['warn', { minScore: 0.9 }],
        'categories:performance': ['warn', { minScore: 0.7 }],
      },
    },
    upload: { target: 'filesystem', outputDir: './reports/lighthouse' },
  },
};
