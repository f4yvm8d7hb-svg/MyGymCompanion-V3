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
  dashboard: read('src/pages/Dashboard.tsx'),
  workout: read('src/pages/Workout.tsx'),
  progress: read('src/pages/Progress.tsx'),
  settings: read('src/pages/Settings.tsx'),
  metadata: read('src/data/appMetadata.ts'),
  defaults: read('src/data/defaults.ts'),
  palettes: read('src/data/palettes.ts'),
  plan: read('src/data/workoutPlan.ts'),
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

assert(files.settings.includes('Export workout data'), 'Export workout data action is missing.');
assert(files.settings.includes('Reset current workout'), 'Reset current workout action is missing.');
assert(files.settings.includes('Reset workout history'), 'Reset workout history action is missing.');
assert(files.settings.includes('Factory reset'), 'Factory reset action is missing.');
assert(files.settings.includes('window.confirm'), 'Destructive reset confirmation is missing.');

assert(files.app.includes('mgc.activeWorkout.v2'), 'Active workout persistence key is missing.');
assert(files.app.includes('mgc.workoutHistory.v2'), 'Workout history persistence key is missing.');
assert(files.app.includes('mgc.settings'), 'Settings persistence key is missing.');
assert(files.app.includes('mgc.strengthRecords.v2'), 'Strength records persistence key is missing.');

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
