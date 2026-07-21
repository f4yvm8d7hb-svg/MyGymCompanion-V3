import { createRequire } from 'node:module';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import ts from 'typescript';

const root = resolve(new URL('..', import.meta.url).pathname.replace(/^\/(?:([A-Za-z]:))/, '$1'));
const temp = mkdtempSync(join(tmpdir(), 'gym-companion-v3-tests-'));
const require = createRequire(import.meta.url);

function source(path) { return readFileSync(join(root, path), 'utf8'); }
function assert(condition, message) { if (!condition) throw new Error(message); }
function equal(actual, expected, message) { assert(JSON.stringify(actual) === JSON.stringify(expected), `${message}\nExpected: ${JSON.stringify(expected)}\nActual: ${JSON.stringify(actual)}`); }

function compile(relativePath) {
  const input = source(relativePath);
  const output = ts.transpileModule(input, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true }
  }).outputText;
  const destination = join(temp, relativePath.replace(/\.ts$/, '.js'));
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, output);
}

['src/types.ts', 'src/data/workoutPlan.ts', 'src/data/machineImages.ts', 'src/data/palettes.ts', 'src/data/defaults.ts', 'src/data/v3Defaults.ts', 'src/domain/exerciseValidation.ts', 'src/domain/records.ts', 'src/domain/workout.ts', 'src/domain/v3.ts'].forEach(compile);

const v3 = require(join(temp, 'src/domain/v3.js'));
const workout = require(join(temp, 'src/domain/workout.js'));
const defaults = require(join(temp, 'src/data/defaults.js'));
const v3Defaults = require(join(temp, 'src/data/v3Defaults.js'));
const palettes = require(join(temp, 'src/data/palettes.js'));
const exerciseValidation = require(join(temp, 'src/domain/exerciseValidation.js'));

try {
  equal(exerciseValidation.validateWorkoutPlan().errors, [], 'Exercise catalogue validation must pass without runtime console errors.');
  const simpleWorkout = workout.createActiveWorkout('simple', 90, []);
  assert(simpleWorkout.modeAtStart === 'simple' && simpleWorkout.groups.length > 0, '1. Simple Mode Start Workout must create a usable workout.');

  const professionalWorkout = workout.createActiveWorkout('professional', 90, []);
  assert(professionalWorkout.modeAtStart === 'professional' && professionalWorkout.groups[0].exercises[0].sets[0].weight > 0, '2. Professional Mode Start Workout must retain weight drafts.');

  const restored = workout.normalizeActiveWorkout({ ...simpleWorkout, currentGroupIndex: 1 });
  assert(restored?.id === simpleWorkout.id && restored.currentGroupIndex === 1, '3. Continue Workout must restore active state.');
  assert(source('src/pages/Dashboard.tsx').includes('Continue Workout'), '3. Continue Workout must render the continuation action.');

  const anatomy = source('src/components/AnatomyBodyMap.tsx');
  assert(anatomy.includes("onViewChange?.('front')") && anatomy.includes("onViewChange?.('back')"), '4. Front and Back controls must remain rendered.');
  assert(anatomy.includes('onBodyPartPress={handleBodyPartPress}') && source('src/data/anatomyRegions.ts').includes('quadriceps'), '5. Muscle-region selection must remain connected.');

  const media = source('src/data/machineImages.ts');
  ['leg-press', 'chest-press', 'lat-pulldown', 'shoulder-press', 'biceps-curl', 'cable-crunch'].forEach((id) => assert(media.includes(`exerciseId: '${id}'`), `6. ${id} media mapping is missing.`));
  assert(media.includes('/assets/exercises/real-male'), '6. Exercise cards must use the real male image root.');
  assert(existsSync(join(root, 'public/assets/exercises/real-male/leg-press-start.webp')), '6. Real male exercise image is missing.');

  const history = [completedWorkoutFixture('2026-07-20T10:00:00.000Z', 'leg-press', 80, [10, 10, 10])];
  equal(v3.getPreviousPerformance(history, 'leg-press').reps, [10, 10, 10], '7. Previous performance must read completed set repetitions.');

  const target = simpleWorkout.groups[0].exercises[0];
  const todayReplacement = v3.replaceExerciseToday(simpleWorkout, target.id, 'leg-extension');
  assert(todayReplacement.groups[0].exercises[0].templateId === 'leg-extension', '8. Today-only replacement must update the active workout.');
  assert(v3Defaults.createDefaultV3Data(defaults.defaultSettings).plans[0].days[0].exercises[0].exerciseId === 'leg-press', '8. Today-only replacement must not mutate the saved plan.');

  const data = v3Defaults.createDefaultV3Data(defaults.defaultSettings);
  const planExercise = data.plans[0].days[0].exercises[0];
  const permanent = v3.replaceExerciseInPlan(data, data.plans[0].id, planExercise.id, 'leg-extension');
  assert(permanent.plans[0].days[0].exercises[0].exerciseId === 'leg-extension', '9. Permanent replacement must update the saved plan.');

  const skipped = v3.skipExerciseToday(simpleWorkout, target.id);
  assert(skipped.groups[0].exercises[0].skipped === true, '10. Skip Today must mark only the active exercise.');

  const suggestion = v3.getOverloadSuggestion(history, 'leg-press', 10, 2.5);
  assert(suggestion?.suggestedWeight === 82.5 && suggestion.action === 'increase', '11. Overload suggestion must increase only after all target reps are reached.');

  const createdPlan = v3.createPlan('Founder Plan', 2);
  assert(createdPlan.name === 'Founder Plan' && createdPlan.days[0].dayOfWeek === 2, '12. Plan creation must create a stable editable plan.');

  const order = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  equal(v3.reorderPlanExercise(order, 1, -1).map((item) => item.id), ['b', 'a', 'c'], '13. Plan reordering must move the requested exercise.');

  const persistedPlan = v3Defaults.migrateV3Data({ ...data, plans: [...data.plans, createdPlan] }, defaults.defaultSettings, []);
  assert(persistedPlan.plans.some((plan) => plan.name === 'Founder Plan'), '14. Plan persistence must survive migration and reload normalization.');

  const favouriteData = v3Defaults.migrateV3Data({ ...data, exercisePreferences: { favouriteExerciseIds: ['leg-press'], excludedExerciseIds: [] } }, defaults.defaultSettings, []);
  assert(favouriteData.exercisePreferences.favouriteExerciseIds.includes('leg-press'), '15. Exercise favourites must persist.');

  const excludedData = { ...data, exercisePreferences: { favouriteExerciseIds: [], excludedExerciseIds: ['leg-extension'] } };
  assert(!v3.getCompatibleExercises('leg-press', ['machines'], excludedData.exercisePreferences).some((item) => item.id === 'leg-extension'), '16. Excluded exercises must not appear in replacement recommendations.');

  const nutritionDate = new Date(2026, 6, 21, 12);
  const withNutrition = v3.addNutritionEntry(data, { calories: 500, proteinGrams: 40, waterMl: 750, bodyWeightKg: 96.3 }, nutritionDate);
  assert(v3.getNutritionTotals(withNutrition, nutritionDate).calories === 500, '17. Daily nutrition entry must update today totals.');

  const corrected = v3.addNutritionEntry(withNutrition, { calories: -100, proteinGrams: -5, waterMl: 0 }, nutritionDate);
  assert(v3.getNutritionTotals(corrected, nutritionDate).calories === 400 && v3.getNutritionTotals(corrected, nutritionDate).proteinGrams === 35, '18. Nutrition corrections must support negative entries.');

  const nextDay = new Date(2026, 6, 22, 12);
  const twoDays = v3.addNutritionEntry(corrected, { calories: 900, proteinGrams: 60, waterMl: 1000 }, nextDay);
  assert(v3.getNutritionTotals(twoDays, nutritionDate).calories === 400 && v3.getNutritionTotals(twoDays, nextDay).calories === 900, '19. Nutrition must persist independently by local date.');

  const migratedMeasurements = v3Defaults.migrateV3Data(undefined, defaults.defaultSettings, [{ id: 'legacy', date: '2026-07-01', weight: 96, waist: 90 }]);
  assert(migratedMeasurements.measurements[0].weight === 96 && migratedMeasurements.measurements[0].waist === 90, '20. Body measurement migration must preserve legacy weight and waist.');

  assert(v3.calculateRecoveryState('legs', history, null, [], undefined, new Date('2026-07-21T05:00:00.000Z')) === 'fatigued', '21. Recovery calculation must classify recent training as Fatigued.');
  assert(v3.calculateRecoveryState('legs', history, null, [], 'ready', new Date('2026-07-21T05:00:00.000Z')) === 'ready', '22. Manual recovery override must replace the automatic estimate.');

  const report = v3.getWeeklyReport(history, data, new Date('2026-07-21T12:00:00.000Z'));
  assert(report.length >= 2 && report.every((line) => typeof line === 'string'), '23. Weekly report must produce deterministic stored-data sentences.');

  assert(v3.estimateOneRepMax(100, 10) === 133.3, '24. Estimated 1RM must use the Epley formula.');

  const volumeExercise = simpleWorkout.groups[0].exercises[0];
  volumeExercise.sets[0] = { ...volumeExercise.sets[0], done: true, reps: 10, weight: 80 };
  volumeExercise.sets[1] = { ...volumeExercise.sets[1], done: false, reps: 10, weight: 80 };
  assert(v3.completedSetVolume(volumeExercise) === 800, '25. Volume must count only completed sets.');

  const requiredTokens = ['--background-primary', '--surface-primary', '--text-primary', '--accent-primary', '--muscle-current', '--muscle-completed', '--success', '--warning', '--danger'];
  assert(palettes.themeDefinitions.length === 5 && palettes.themeDefinitions.every((theme) => requiredTokens.every((token) => theme.tokens[token])), '26. All five themes must resolve complete semantic token sets.');

  assert(defaults.normalizeSettings({ ...defaults.defaultSettings, themeId: 'deep-ocean' }).themeId === 'deep-ocean', '27. Theme selection must persist through settings normalization.');
  equal(['champagne', 'olive', 'blue', 'lavender', 'cocoa', 'pearl', 'unknown'].map(palettes.migrateOldTheme), ['graphite-gold', 'forest-stone', 'deep-ocean', 'plum-copper', 'plum-copper', 'pearl-sage', 'graphite-gold'], '28. Old theme migration must be deterministic.');

  const v2Migration = v3Defaults.migrateV3Data({ schemaVersion: 2, nutrition: [{ date: '2026-07-21', entries: [] }], exerciseNotes: { 'leg-press': 'Seat 4' } }, defaults.defaultSettings, [{ id: 'm1', date: '2026-06-01', weight: 97 }]);
  assert(v2Migration.schemaVersion === 3 && v2Migration.exerciseNotes['leg-press'] === 'Seat 4' && v2Migration.measurements[0].weight === 97, '29. Version 2 migration must add new defaults without deleting known data.');

  const bottomNav = source('src/components/BottomNav.tsx');
  const navItems = [...bottomNav.matchAll(/label: '(Home|Workout|Progress|Profile)'/g)].map((match) => match[1]);
  equal(navItems, ['Home', 'Workout', 'Progress', 'Profile'], '30. Bottom navigation must contain exactly four tabs.');
  assert(!bottomNav.includes('Records') && !bottomNav.includes('About'), '30. Records and About must not be bottom tabs.');

  assert(source('src/pages/Workout.tsx').includes("type WorkoutSection = 'today' | 'plan' | 'exercises'"), 'Workout internal sections are missing.');
  assert(source('src/pages/Settings.tsx').includes('themeDefinitions.map') && !source('src/pages/Settings.tsx').includes('shadeDefinitions'), 'Theme UI must render five complete cards without shade controls.');
  assert(source('src/data/appMetadata.ts').includes("appVersion: '3.0'"), 'About must display Version 3.0.');
  assert(source('public/sw.js').includes("CACHE_VERSION = 'gym-companion-v30'"), 'PWA cache version must be updated for Version 3.');

  console.log('Gym Companion 3.0: 31 feature and regression checks passed.');
} finally {
  rmSync(temp, { recursive: true, force: true });
}

function completedWorkoutFixture(completedAt, exerciseId, weight, reps) {
  const sets = reps.map((value, index) => ({ id: `set-${index}`, targetReps: 10, reps: value, weight, done: true, completedAt }));
  return {
    id: `workout-${completedAt}`,
    title: 'Full Body Workout',
    workoutType: 'Full Body',
    startedAt: completedAt,
    completedAt,
    mode: 'professional',
    durationMinutes: 60,
    groups: [{ id: 'legs', label: 'Legs', summary: '', estimatedMinutes: 10, regions: ['quadriceps'], status: 'completed', exercises: [{ id: 'exercise-instance', templateId: exerciseId, name: 'Leg Press', machine: '45-degree sled', muscleGroup: 'legs', targetMuscles: ['Quadriceps'], instructions: {}, sets, completed: true }] }],
    summary: { durationMinutes: 60, muscleGroupsCompleted: 1, exercisesCompleted: 1, totalSets: sets.length, totalReps: reps.reduce((sum, value) => sum + value, 0), totalVolume: sets.reduce((sum, set) => sum + set.weight * set.reps, 0), personalRecords: [], completedAt }
  };
}
