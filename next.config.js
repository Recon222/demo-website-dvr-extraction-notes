/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets a dev server run beside a production build: NEXT_DIST_DIR=.next-dev pnpm dev -p 3001
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // `next lint` only lints a fixed default directory set (app, components, lib, pages, src).
  // Declare `features` so the colocated demo (features/demo/**) is actually linted instead
  // of being silently skipped.
  eslint: {
    dirs: ['app', 'components', 'lib', 'features'],
  },
};

module.exports = nextConfig;
