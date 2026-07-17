import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), 'utf8');
const assert = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

const metadata = read('src/data/appMetadata.ts');
const settings = read('src/pages/Settings.tsx');
const bottomNav = read('src/components/BottomNav.tsx');
const styles = read('src/styles.css');

assert(metadata.includes("appName: 'Gym Companion'"), 'appName metadata is missing.');
assert(metadata.includes("appVersion: '2.0'"), 'appVersion metadata is missing.');
assert(metadata.includes("developerName: 'Sergii Shymanskyi'"), 'developerName metadata is incorrect.');
assert(metadata.includes("developerRole: 'Independent Developer'"), 'developerRole metadata is incorrect.');
assert(metadata.includes("developmentLocation: 'United Kingdom'"), 'developmentLocation metadata is incorrect.');

assert(settings.includes('About Gym Companion'), 'About Gym Companion is not accessible from Profile.');
assert(settings.includes("setProfileView('about')"), 'Profile does not navigate to About.');
assert(settings.includes('appMetadata.appName'), 'About screen does not display the application name from metadata.');
assert(settings.includes('formattedVersion'), 'About screen does not display the current version.');
assert(settings.includes('appMetadata.developerName'), 'About screen does not display the creator credit.');
assert(settings.includes('appMetadata.developerRole'), 'About screen does not display the developer role.');
assert(settings.includes('copyrightText'), 'About screen does not display copyright information.');

const navLabels = [...bottomNav.matchAll(/label: '([^']+)'/g)].map((match) => match[1]);
assert(navLabels.length === 4, `Expected exactly 4 bottom-navigation items, found ${navLabels.length}.`);
assert(navLabels.includes('Profile'), 'Profile is not present in bottom navigation.');
assert(!navLabels.some((label) => /about/i.test(label)), 'About must not appear in bottom navigation.');

assert(styles.includes('.about-screen'), 'About screen styles are missing.');
assert(styles.includes('var(--glass') && styles.includes('var(--ink)') && styles.includes('var(--muted)'), 'About styles do not use palette tokens.');
assert(styles.includes('@media (max-width: 380px)') && styles.includes('.about-data-card'), 'About screen iPhone responsive styles are missing.');

console.log('About Gym Companion checks passed.');
