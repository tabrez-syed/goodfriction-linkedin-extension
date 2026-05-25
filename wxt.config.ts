import { defineConfig } from 'wxt';

const chromeUserDataDir = process.env.GF_CHROME_USER_DATA_DIR ?? './.wxt/chrome-data';

export default defineConfig({
  manifest: {
    name: 'Good Friction — LinkedIn Detox With a Nudge, Not a Blocker',
    description: 'A nudge, not a blocker. Pagination break + session counter for LinkedIn — one small moment of choice, returned.',
    version: '0.2.1',
    permissions: ['storage'],
    host_permissions: ['*://*.linkedin.com/*']
  },
  webExt: {
    chromiumArgs: [`--user-data-dir=${chromeUserDataDir}`]
  }
});
