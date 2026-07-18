import { existsSync, readFileSync } from 'node:fs';

function read(path) {
  return readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
}

function exists(path) {
  return existsSync(new URL(`../${path}`, import.meta.url));
}

function assert(condition, message) {
  if (!condition) {
    console.error(message);
    process.exit(1);
  }
}

const files = {
  anatomyComponent: read('src/components/AnatomyBodyMap.tsx'),
  anatomyData: read('src/data/anatomyRegions.ts'),
  app: read('src/App.tsx'),
  bodyMap: read('src/components/MuscleBodyMap.tsx'),
  bottomNav: read('src/components/BottomNav.tsx'),
  defaults: read('src/data/defaults.ts'),
  exerciseValidation: read('src/domain/exerciseValidation.ts'),
  layout: read('src/components/Layout.tsx'),
  machineImages: read('src/data/machineImages.ts'),
  metadata: read('src/data/appMetadata.ts'),
  packageJson: read('package.json'),
  packageLock: read('package-lock.json'),
  palettes: read('src/data/palettes.ts'),
  plan: read('src/data/workoutPlan.ts'),
  progress: read('src/pages/Progress.tsx'),
  serviceWorker: read('public/sw.js'),
  settings: read('src/pages/Settings.tsx'),
  styles: read('src/styles.css'),
  thirdParty: read('THIRD_PARTY_ASSETS.md'),
  types: read('src/types.ts'),
  workout: read('src/pages/Workout.tsx'),
  workoutDomain: read('src/domain/workout.ts')
};

const productionCombined = Object.entries(files)
  .filter(([name]) => !['packageLock', 'packageJson', 'serviceWorker', 'thirdParty'].includes(name))
  .map(([, content]) => content)
  .join('\n');
const anatomySource = `${files.anatomyComponent}\n${files.anatomyData}`;

const focusGroups = ['legs', 'chest', 'back', 'shoulders', 'arms', 'core'];
const families = ['champagne', 'olive', 'forest', 'blue', 'lavender', 'cocoa', 'graphite', 'pearl'];
const shades = ['dark', 'deep', 'balanced', 'light'];
const semanticTokens = [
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
];
const expectedMedia = [
  ['leg-press', 'legs', '45-degree-sled', 'Leg_Press', 'leg-press-start.webp', 'leg-press-finish.webp'],
  [
    'leg-extension',
    'legs',
    'extension-machine',
    'Leg_Extensions',
    'leg-extension-start.webp',
    'leg-extension-finish.webp'
  ],
  ['leg-curl', 'legs', 'hamstring-curl', 'Seated_Leg_Curl', 'leg-curl-start.webp', 'leg-curl-finish.webp'],
  [
    'calf-raise',
    'legs',
    'seated-calf-station',
    'Standing_Calf_Raises',
    'calf-raise-start.webp',
    'calf-raise-finish.webp'
  ],
  [
    'chest-press',
    'chest',
    'plate-loaded-press',
    'Machine_Bench_Press',
    'chest-press-start.webp',
    'chest-press-finish.webp'
  ],
  ['pec-deck', 'chest', 'pec-deck-machine', 'Butterfly', 'pec-deck-start.webp', 'pec-deck-finish.webp'],
  [
    'lat-pulldown',
    'back',
    'pulldown-tower',
    'Wide-Grip_Lat_Pulldown',
    'lat-pulldown-start.webp',
    'lat-pulldown-finish.webp'
  ],
  [
    'seated-cable-row',
    'back',
    'cable-row-station',
    'Seated_Cable_Rows',
    'seated-cable-row-start.webp',
    'seated-cable-row-finish.webp'
  ],
  [
    'shoulder-press',
    'shoulders',
    'seated-press',
    'Machine_Shoulder_Military_Press',
    'shoulder-press-start.webp',
    'shoulder-press-finish.webp'
  ],
  ['biceps-curl', 'arms', 'curl-station', 'Barbell_Curl', 'biceps-curl-start.webp', 'biceps-curl-finish.webp'],
  [
    'triceps-pushdown',
    'arms',
    'cable-stack',
    'Triceps_Pushdown',
    'triceps-pushdown-start.webp',
    'triceps-pushdown-finish.webp'
  ],
  ['cable-crunch', 'core', 'cable-station', 'Cable_Crunch', 'cable-crunch-start.webp', 'cable-crunch-finish.webp']
];

assert(files.packageJson.includes('"react-muscle-highlighter"'), 'react-muscle-highlighter dependency is missing.');
assert(files.packageLock.includes('"react-muscle-highlighter"'), 'react-muscle-highlighter lockfile entry is missing.');
assert(files.thirdParty.includes('react-muscle-highlighter 1.2.0'), 'Third-party asset manifest must list react-muscle-highlighter.');
assert(files.thirdParty.includes('MIT'), 'Third-party asset manifest must list the muscle package licence.');
assert(files.thirdParty.includes('free-exercise-db'), 'Exercise media provenance is missing.');
assert(files.thirdParty.includes('Unlicense'), 'Exercise media licence is missing.');
assert(files.thirdParty.includes('public/assets/exercises/real-male/'), 'Exercise media local path is missing.');

assert(files.anatomyComponent.includes("from 'react-muscle-highlighter'"), 'Anatomy component must render react-muscle-highlighter.');
assert(files.anatomyComponent.includes('gender={BODY_MODEL_GENDER}'), 'Body model must use the shared gender constant.');
assert(files.anatomyData.includes("BODY_MODEL_GENDER = 'male'"), 'Body model must be locked to male.');
assert(!anatomySource.includes('female'), 'Production anatomy source must not expose a female body option.');
assert(files.anatomyComponent.includes('side={view}'), 'Body model must support front/back side switching.');
assert(files.anatomyComponent.includes("onViewChange?.('front')"), 'Front view control is missing.');
assert(files.anatomyComponent.includes("onViewChange?.('back')"), 'Back view control is missing.');
assert(files.anatomyData.includes('Open Legs workout'), 'Accessible muscle action labels are missing.');
assert(files.bodyMap.includes('AnatomyBodyMap'), 'MuscleBodyMap must delegate to the shared anatomy component.');
assert(!files.anatomyComponent.includes('<svg'), 'Anatomy component must not render a custom body SVG.');
assert(!files.anatomyData.includes('path:'), 'Custom anatomy path data must be removed.');
assert(!files.anatomyData.includes('anatomyFigures'), 'Custom anatomy figure data must be removed.');
assert(!/<(rect|circle|ellipse)\b/i.test(anatomySource), 'Body map must not use geometric muscle overlays.');
assert(!files.styles.includes('.muscle-region'), 'Old custom muscle-region CSS must be removed.');
assert(files.styles.includes('.body-highlighter-shell'), 'Package body styling is missing.');
assert(files.styles.includes('height: clamp(430px, 68vh, 560px)'), 'Workout body map must fill the available card height.');
assert(files.styles.includes('height: clamp(320px, 44vh, 380px)'), 'Home body map must use the larger compact height.');

[
  ['front', 'legs', ['quadriceps', 'adductors', 'tibialis', 'calves']],
  ['front', 'chest', ['chest']],
  ['front', 'back', ['trapezius', 'upper-back', 'lower-back']],
  ['front', 'shoulders', ['deltoids']],
  ['front', 'arms', ['biceps', 'forearm']],
  ['front', 'core', ['abs', 'obliques']],
  ['back', 'legs', ['hamstring', 'calves', 'gluteal']],
  ['back', 'back', ['trapezius', 'upper-back', 'lower-back']],
  ['back', 'shoulders', ['deltoids']],
  ['back', 'arms', ['triceps', 'forearm']],
  ['back', 'core', ['obliques']]
].forEach(([view, group, slugs]) => {
  slugs.forEach((slug) => {
    const mapPattern = new RegExp(`${group}: \\[[^\\]]*'${slug}'`, 's');
    assert(mapPattern.test(files.anatomyData), `${view} ${group} must map to ${slug}.`);
  });
});

assert(files.bottomNav.includes('Home'), 'Bottom navigation is missing Home.');
assert(files.bottomNav.includes('Workout'), 'Bottom navigation is missing Workout.');
assert(files.bottomNav.includes('Progress'), 'Bottom navigation is missing Progress.');
assert(files.bottomNav.includes('Profile'), 'Bottom navigation is missing Profile.');
assert(!files.bottomNav.includes("'records'") && !files.bottomNav.includes('Records'), 'Records must not be a bottom-navigation item.');
assert(!files.bottomNav.includes('About Gym Companion'), 'About must not be a bottom-navigation item.');

assert(files.types.includes("AppMode = 'simple' | 'professional'"), 'Simple/Professional mode type is missing.');
assert(files.types.includes('ThemeFamily'), 'Theme family type is missing.');
assert(files.types.includes('ThemeShade'), 'Theme shade type is missing.');
assert(files.types.includes('themeFamily: ThemeFamily'), 'Settings must persist theme family.');
assert(files.types.includes('themeShade: ThemeShade'), 'Settings must persist theme shade.');
assert(!files.types.includes('PaletteId'), 'Legacy PaletteId type must be removed.');
assert(files.defaults.includes('migrateLegacyPalette'), 'Legacy palette migration is missing.');
assert(files.defaults.includes('themeFamily: defaultThemeFamily'), 'Default theme family is missing.');
assert(files.defaults.includes('themeShade: defaultThemeShade'), 'Default theme shade is missing.');
assert(files.layout.includes('data-theme-family'), 'Layout must expose selected theme family.');
assert(files.layout.includes('data-theme-shade'), 'Layout must expose selected theme shade.');
assert(files.layout.includes('getThemeCssVariables'), 'Layout must apply computed semantic theme tokens.');

families.forEach((family) => {
  assert(files.palettes.includes(`id: '${family}'`), `${family} theme family is missing.`);
});
shades.forEach((shade) => {
  assert(files.palettes.includes(`id: '${shade}'`), `${shade} theme shade is missing.`);
});
assert(files.palettes.includes('familyDefinitions.flatMap'), 'Theme matrix must generate every family and shade combination.');
assert(files.palettes.includes('shadeDefinitions.map'), 'Theme matrix must include all shade combinations.');
assert(files.palettes.includes('defaultThemeFamily: ThemeFamily = \'champagne\''), 'Default theme family must be Champagne.');
assert(files.palettes.includes('defaultThemeShade: ThemeShade = \'balanced\''), 'Default theme shade must be Balanced.');
assert(files.settings.includes('familyDefinitions.map'), 'Profile must render clickable theme families.');
assert(files.settings.includes('shadeDefinitions.map'), 'Profile must render clickable theme shades.');
assert(files.settings.includes('themeFamily: family.id'), 'Theme family selection must update settings.');
assert(files.settings.includes('themeShade: shade.id'), 'Theme shade selection must update settings.');
semanticTokens.forEach((token) => {
  assert(files.palettes.includes(token), `${token} must be defined by themes.`);
  assert(files.styles.includes(token), `${token} must be used by CSS.`);
});

focusGroups.forEach((group) => {
  assert(files.plan.includes(`id: '${group}'`), `${group} workout group is missing.`);
});
['current', 'available', 'completed', 'future', 'skipped'].forEach((state) => {
  assert(files.types.includes(state) || files.anatomyComponent.includes(state), `${state} muscle map state is missing.`);
});

expectedMedia.forEach(([exerciseId, focusGroup, equipmentId, sourceDirectory, startFileName, finishFileName]) => {
  assert(files.plan.includes(`id: '${exerciseId}'`), `${exerciseId} is missing from the workout plan.`);
  assert(files.machineImages.includes(`exerciseId: '${exerciseId}'`), `${exerciseId} media metadata is missing.`);
  assert(files.machineImages.includes(`focusGroup: '${focusGroup}'`), `${exerciseId} media focus group is incorrect.`);
  assert(files.machineImages.includes(`equipmentId: '${equipmentId}'`), `${exerciseId} media equipment ID is incorrect.`);
  assert(files.machineImages.includes(`sourceDirectory: '${sourceDirectory}'`), `${exerciseId} source directory is incorrect.`);
  assert(files.machineImages.includes(`startFileName: '${startFileName}'`), `${exerciseId} start photo mapping is missing.`);
  assert(files.machineImages.includes(`finishFileName: '${finishFileName}'`), `${exerciseId} finish photo mapping is missing.`);
  assert(exists(`public/assets/exercises/real-male/${startFileName}`), `${startFileName} does not exist.`);
  assert(exists(`public/assets/exercises/real-male/${finishFileName}`), `${finishFileName} does not exist.`);
  assert(exists(`public/assets/exercises/real-male/${startFileName.replace('.webp', '.jpg')}`), `${startFileName} source JPEG does not exist.`);
  assert(exists(`public/assets/exercises/real-male/${finishFileName.replace('.webp', '.jpg')}`), `${finishFileName} source JPEG does not exist.`);
  assert(files.serviceWorker.includes(`/assets/exercises/real-male/${startFileName}`), `${startFileName} is not cached by the service worker.`);
  assert(files.serviceWorker.includes(`/assets/exercises/real-male/${finishFileName}`), `${finishFileName} is not cached by the service worker.`);
  assert(files.thirdParty.includes(sourceDirectory), `${sourceDirectory} is missing from THIRD_PARTY_ASSETS.md.`);
  assert(files.thirdParty.includes(startFileName), `${startFileName} is missing from THIRD_PARTY_ASSETS.md.`);
  assert(files.thirdParty.includes(finishFileName), `${finishFileName} is missing from THIRD_PARTY_ASSETS.md.`);
});
assert(files.machineImages.includes("license: 'Unlicense'"), 'Exercise media licence metadata is missing.');
assert(files.machineImages.includes("source: 'free-exercise-db exercise photographs'"), 'Exercise media source metadata is missing.');
assert(files.machineImages.includes('sourceRepository'), 'Exercise media source repository metadata is missing.');
assert(files.exerciseValidation.includes('validateWorkoutPlan'), 'Exercise plan validation is missing.');
assert(files.exerciseValidation.includes('expectedSourceDirectories'), 'Exercise source directory validation is missing.');
assert(files.exerciseValidation.includes('exercisePhotoRoot'), 'Exercise photo root validation is missing.');
assert(files.exerciseValidation.includes("media.license !== 'Unlicense'"), 'Exercise media licence validation is missing.');
assert(files.exerciseValidation.includes("frame.path.endsWith('.svg')"), 'Rejected SVG media validation is missing.');
assert(files.exerciseValidation.includes('expectedEquipmentIds'), 'Exercise equipment validation is missing.');
assert(files.exerciseValidation.includes("media.focusGroup !== group.id"), 'Exercise group/media validation is missing.');
assert(files.app.includes('reportWorkoutPlanValidation'), 'Workout plan validation must run in the app.');
assert(files.workout.includes('ExercisePhotoPair'), 'Workout screens must render paired exercise photos.');
assert(files.workout.includes('exercise.templateId'), 'Active workout screens must resolve photos from template IDs.');
assert(!files.machineImages.includes('/assets/machines'), 'Exercise media must not reference old machine photo assets.');
assert(!files.serviceWorker.includes('/assets/machines'), 'Service worker must not cache old machine photo assets.');

assert(files.workout.includes('Start Workout'), 'Start Workout action is missing.');
assert(files.workout.includes('Complete Set'), 'Complete Set action is missing.');
assert(files.workout.includes('Complete Muscle Group'), 'Complete Muscle Group action is missing.');
assert(files.workout.includes('Finish Workout'), 'Finish Workout action is missing.');
assert(files.workout.includes('Exercise Instructions'), 'Exercise instructions panel is missing.');
assert(files.workout.includes('restTimer'), 'Rest timer state is missing.');
assert(files.workoutDomain.includes('completeMuscleGroup'), 'Muscle-group completion helper is missing.');
assert(files.workoutDomain.includes('finishActiveWorkout'), 'Workout finish helper is missing.');
assert(files.progress.includes("settings.mode === 'professional'"), 'Professional Mode progress branch is missing.');
assert(files.progress.includes('Before & After'), 'Before & After progress photo section is missing.');
assert(files.settings.includes('Export workout data'), 'Export workout data action is missing.');
assert(files.settings.includes('Factory reset'), 'Factory reset action is missing.');
assert(files.settings.includes('window.confirm'), 'Destructive reset confirmation is missing.');

assert(files.settings.includes('About Gym Companion'), 'About Gym Companion link is missing from Profile.');
assert(files.metadata.includes("appName: 'Gym Companion'"), 'Application name metadata is missing.');
assert(files.metadata.includes("developerName: 'Sergii Shymanskyi'"), 'Creator metadata is missing.');
assert(files.metadata.includes("developerRole: 'Independent Developer'"), 'Developer role metadata is missing.');
assert(files.metadata.includes("developmentLocation: 'United Kingdom'"), 'Development location metadata is missing.');
assert(files.settings.includes('Created and developed by'), 'Creator credit text is missing.');
assert(files.settings.includes('designedAndDevelopedText'), 'Designed/developed footer is missing.');
assert(files.settings.includes('copyrightText'), 'Copyright footer is missing.');

assert(files.serviceWorker.includes("CACHE_VERSION = 'gym-companion-v13'"), 'Service-worker cache version must be incremented.');
assert(files.serviceWorker.includes('networkFirstHtml'), 'Service worker must use network-first HTML handling.');
assert(files.serviceWorker.includes("cache: 'no-store'"), 'HTML navigation must avoid stale index responses.');
assert(files.serviceWorker.includes('caches.delete'), 'Old cache deletion is missing.');

assert(!productionCombined.includes('.at('), 'Array.prototype.at() is not supported by the configured target.');
assert(!/[\u0400-\u04FF]/.test(productionCombined), 'Production UI source contains Cyrillic text.');
assert(!/[Ã‚ÃÃ‘Ã’ï¿½]/.test(productionCombined), 'Production UI source contains mojibake text.');
assert(!productionCombined.includes('muscles-front-back.svg'), 'Obsolete anatomy SVG must not be referenced.');

console.log('Gym Companion 2.0 verification checks passed.');
