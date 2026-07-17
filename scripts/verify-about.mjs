import { readFileSync } from 'node:fs';

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
}

function assert(condition, message) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}

const files = {
  app: read('src/App.tsx'),
  bottomNav: read('src/components/BottomNav.tsx'),
  bodyMap: read('src/components/MuscleBodyMap.tsx'),
  layout: read('src/components/Layout.tsx'),
  dashboard: read('src/pages/Dashboard.tsx'),
  workout: read('src/pages/Workout.tsx'),
  progress: read('src/pages/Progress.tsx'),
  settings: read('src/pages/Settings.tsx'),
  metadata: read('src/data/appMetadata.ts'),
  defaults: read('src/data/defaults.ts'),
  palettes: read('src/data/palettes.ts'),
  plan: read('src/data/workoutPlan.ts'),
  profileDomain: read('src/domain/profile.ts'),
  workoutDomain: read('src/domain/workout.ts'),
  styles: read('src/styles.css'),
  types: read('src/types.ts')
};

const combined = Object.values(files).join('\n');

assert(files.bottomNav.includes('Home'), 'Bottom navigation is missing Home.');
assert(files.bottomNav.includes('Workout'), 'Bottom navigation is missing Workout.');
assert(files.bottomNav.includes('Progress'), 'Bottom navigation is missing Progress.');
assert(files.bottomNav.includes('Profile'), 'Bottom navigation is missing Profile.');
assert(!files.bottomNav.includes("'records'") && !files.bottomNav.includes('Records'), 'Records must not be a bottom-navigation item.');
assert(!files.bottomNav.includes('About Gym Companion'), 'About must not be a bottom-navigation item.');

assert(files.types.includes("AppMode = 'simple' | 'professional'"), 'Simple/Professional mode type is missing.');
assert(files.defaults.includes("mode: 'simple'"), 'Simple Mode must be the default mode.');
assert(files.settings.includes('Simple Mode') && files.settings.includes('Professional Mode'), 'Mode selector is missing.');
assert(files.settings.includes('Switching modes never deletes'), 'Mode switching data-safety copy is missing.');
assert(files.app.includes('setSettings={setSettings}'), 'Home must receive the shared settings setter.');
assert(files.dashboard.includes('home-mode-selector'), 'Home quick mode selector is missing.');
assert(files.dashboard.includes("updateMode('simple')"), 'Home quick selector cannot switch to Simple Mode.');
assert(files.dashboard.includes("updateMode('professional')"), 'Home quick selector cannot switch to Professional Mode.');
assert(files.dashboard.includes("setSettings((current) => ({ ...current, mode }))"), 'Home mode selector must update shared persistent mode state.');

['Champagne Graphite', 'Soft Olive', 'Lavender Smoke', 'Monochrome Pearl'].forEach((palette) => {
  assert(files.palettes.includes(palette), `${palette} palette is missing.`);
  assert(files.settings.includes('Appearance & Palette'), 'Appearance & Palette section is missing.');
});

[
  '--background-primary',
  '--background-secondary',
  '--surface-primary',
  '--surface-secondary',
  '--surface-elevated',
  '--text-primary',
  '--text-secondary',
  '--text-muted',
  '--accent-primary',
  '--accent-secondary',
  '--muscle-current',
  '--muscle-completed',
  '--muscle-future',
  '--success',
  '--warning',
  '--danger',
  '--border-subtle',
  '--shadow-soft'
].forEach((token) => {
  assert(files.styles.includes(token), `${token} semantic design token is missing.`);
});

['legs', 'chest', 'back', 'shoulders', 'arms', 'core'].forEach((group) => {
  assert(files.plan.includes(`id: '${group}'`), `${group} workout group is missing.`);
});

[
  'current',
  'available',
  'completed',
  'future',
  'skipped'
].forEach((state) => {
  assert(files.bodyMap.includes(state) || files.types.includes(state), `${state} muscle-map state is missing.`);
});

assert(files.bodyMap.includes('regionPaths'), 'Body map anatomical region paths are missing.');
assert(files.bodyMap.includes('BodyFigure'), 'Body map single body figure is missing.');
assert(files.bodyMap.includes('className="anatomy-svg"'), 'Body map must render the inline anatomy SVG.');
assert(files.bodyMap.includes('data-region-kind="anatomical-path"'), 'Muscle regions must be SVG anatomical paths.');
assert(files.bodyMap.includes('Front body muscle map'), 'Front body map title is missing.');
assert(files.bodyMap.includes('Back body muscle map'), 'Back body map title is missing.');
assert(files.bodyMap.includes("setView('front')"), 'Front view control is missing.');
assert(files.bodyMap.includes("setView('back')"), 'Back view control is missing.');
assert(!files.bodyMap.includes('atlas-source'), 'Body map must not use the old two-body atlas image crop.');
assert(!files.bodyMap.includes('muscle-hotspot'), 'Body map must not use rounded hotspot overlays.');
assert(!files.bodyMap.includes('<img'), 'Body map must not render an image-backed duplicate atlas.');
assert(files.styles.includes('.muscle-region.current path'), 'Current muscle path styling is missing.');
assert(files.styles.includes('fill: var(--muscle-current)'), 'Current muscles must use the semantic current token.');
assert(files.styles.includes('fill: var(--muscle-completed)'), 'Completed muscles must use the semantic completed token.');
assert(files.styles.includes('fill: var(--muscle-future)'), 'Future muscles must use the semantic future token.');
assert(!files.styles.includes('.atlas-source'), 'Old atlas-source CSS must be removed.');
assert(!files.styles.includes('.muscle-hotspot'), 'Old hotspot CSS must be removed.');

assert(files.workout.includes('Start Workout'), 'Start Workout action is missing.');
assert(files.workout.includes('Complete Set'), 'Complete Set action is missing.');
assert(files.workout.includes('Complete Muscle Group'), 'Complete Muscle Group action is missing.');
assert(files.workout.includes('Finish Workout'), 'Finish Workout action is missing.');
assert(files.workout.includes('Exercise Instructions'), 'Exercise instructions panel is missing.');
assert(files.workout.includes('restTimer'), 'Rest timer state is missing.');
assert(files.workoutDomain.includes('completeMuscleGroup'), 'Muscle-group completion helper is missing.');
assert(files.workoutDomain.includes('finishActiveWorkout'), 'Workout finish helper is missing.');
assert(files.workoutDomain.includes('getRestTimerRemaining'), 'Persisted rest timer helper is missing.');

assert(files.progress.includes("settings.mode === 'professional'"), 'Professional Mode progress branch is missing.');
assert(files.progress.includes("settings.mode === 'professional' ? 'Training analytics' : 'Workout consistency'"), 'Simple Mode progress branch is missing.');
assert(files.progress.includes('No strength records yet'), 'Professional empty state is missing.');
assert(files.progress.includes('No completed workouts yet'), 'Workout history empty state is missing.');
assert(files.progress.includes('Before & After'), 'Before & After progress photo section is missing.');
assert(files.progress.includes('BeforeAfterSection'), 'Before & After photo component is missing.');
assert(files.progress.indexOf('<BeforeAfterSection') > -1, 'Before & After section is not rendered.');
assert(
  files.progress.indexOf('<BeforeAfterSection') < files.progress.indexOf("{settings.mode === 'professional' &&"),
  'Before & After section must remain visible outside Professional Mode analytics.'
);
assert(files.progress.includes('getBeforeAfterPhotos'), 'Existing progress photos must be reused for comparison.');
assert(files.progress.includes('No photo yet'), 'Before & After empty photo placeholder is missing.');
assert(files.progress.includes('Replace'), 'Photo replacement control is missing.');
assert(files.progress.includes('window.confirm'), 'Photo removal confirmation is missing.');

assert(files.settings.includes('Export workout data'), 'Export workout data action is missing.');
assert(files.settings.includes('Reset current workout'), 'Reset current workout action is missing.');
assert(files.settings.includes('Reset workout history'), 'Reset workout history action is missing.');
assert(files.settings.includes('Factory reset'), 'Factory reset action is missing.');
assert(files.settings.includes('window.confirm'), 'Destructive reset confirmation is missing.');

assert(files.app.includes('mgc.activeWorkout.v2'), 'Active workout persistence key is missing.');
assert(files.app.includes('mgc.workoutHistory.v2'), 'Workout history persistence key is missing.');
assert(files.app.includes('mgc.settings'), 'Settings persistence key is missing.');
assert(files.app.includes('mgc.strengthRecords.v2'), 'Strength records persistence key is missing.');
assert(files.app.includes('mgc.progressPhotos'), 'Progress photo persistence key is missing.');

assert(files.profileDomain.includes("return firstLetter ?? 'S'"), 'Avatar fallback must default to S.');
assert(files.profileDomain.includes('[A-Za-z]'), 'Avatar label must prefer a name letter instead of numeric values.');
assert(files.layout.includes('getAvatarLabel(settings.name)'), 'Header avatar must use shared avatar label helper.');
assert(files.settings.includes('getAvatarLabel(settings.name)'), 'Profile avatar must use shared avatar label helper.');
assert(!files.layout.includes('settings.name.slice'), 'Header avatar must not render the raw first character.');
assert(!files.settings.includes('settings.name.slice'), 'Profile avatar must not render the raw first character.');

assert(files.settings.includes('About Gym Companion'), 'About Gym Companion link is missing from Profile.');
assert(files.metadata.includes("appName: 'Gym Companion'"), 'Application name metadata is missing.');
assert(files.metadata.includes("developerName: 'Sergii Shymanskyi'"), 'Creator metadata is missing.');
assert(files.metadata.includes("developerRole: 'Independent Developer'"), 'Developer role metadata is missing.');
assert(files.metadata.includes("developmentLocation: 'United Kingdom'"), 'Development location metadata is missing.');
assert(files.settings.includes('Created and developed by'), 'Creator credit text is missing.');
assert(files.settings.includes('designedAndDevelopedText'), 'Designed/developed footer is missing.');
assert(files.settings.includes('copyrightText'), 'Copyright footer is missing.');

assert(!combined.includes('.at('), 'Array.prototype.at() is not supported by the configured target.');
assert(!/[А-Яа-яЁёІіЇїЄєҐґ]/.test(combined), 'Production UI source contains Cyrillic text.');

console.log('Gym Companion 2.0 verification checks passed.');
