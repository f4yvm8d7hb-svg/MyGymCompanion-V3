import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { spawn } from 'node:child_process';

const artifactDir = join(process.cwd(), 'test-artifacts', 'male-exercise-review-20260717');
const screenshotDir = join(artifactDir, 'screenshots');
const distDir = join(process.cwd(), 'dist');
const cdpPort = 9237;
const appPort = 5188;
const appUrl = `http://127.0.0.1:${appPort}`;
const viewportWidth = 390;
const viewportHeight = 1400;

mkdirSync(screenshotDir, { recursive: true });

const edgeCandidates = [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
];

const browserPath = edgeCandidates.find((path) => existsSync(path));
if (!browserPath) {
  throw new Error('No Edge or Chrome executable was found for visual review screenshots.');
}

const workoutGroups = [
  {
    id: 'legs',
    label: 'Legs',
    summary: 'Lower-body drive, knee strength, hamstrings, and calves.',
    estimatedMinutes: 16,
    regions: ['quadriceps', 'hamstrings', 'glutes', 'calves'],
    exercises: [
      ['leg-press', 'Leg Press', '45-degree sled', ['Quadriceps', 'Glutes', 'Hamstrings']],
      ['leg-extension', 'Leg Extension', 'Extension machine', ['Quadriceps']],
      ['leg-curl', 'Leg Curl', 'Hamstring curl', ['Hamstrings']],
      ['calf-raise', 'Calf Raise', 'Seated calf station', ['Calves']]
    ]
  },
  {
    id: 'chest',
    label: 'Chest',
    summary: 'Controlled pressing and chest isolation.',
    estimatedMinutes: 10,
    regions: ['chest'],
    exercises: [
      ['chest-press', 'Chest Press', 'Plate-loaded press', ['Chest', 'Triceps', 'Front delts']],
      ['pec-deck', 'Pec Deck', 'Pec deck machine', ['Chest']]
    ]
  },
  {
    id: 'back',
    label: 'Back',
    summary: 'Pulling strength for lats, upper back, and posture.',
    estimatedMinutes: 11,
    regions: ['lats', 'trapezius', 'rearDeltoids', 'lowerBack'],
    exercises: [
      ['lat-pulldown', 'Lat Pulldown', 'Pulldown tower', ['Lats', 'Biceps', 'Upper back']],
      ['seated-cable-row', 'Seated Cable Row', 'Cable row station', ['Lats', 'Mid back', 'Biceps']]
    ]
  },
  {
    id: 'shoulders',
    label: 'Shoulders',
    summary: 'Stable overhead pressing and shoulder control.',
    estimatedMinutes: 8,
    regions: ['shoulders', 'rearDeltoids', 'trapezius'],
    exercises: [['shoulder-press', 'Shoulder Press', 'Seated press', ['Shoulders', 'Triceps']]]
  },
  {
    id: 'arms',
    label: 'Arms',
    summary: 'Direct arm work for biceps, triceps, and grip.',
    estimatedMinutes: 10,
    regions: ['biceps', 'triceps', 'forearms'],
    exercises: [
      ['biceps-curl', 'Biceps Curl', 'Curl station', ['Biceps', 'Forearms']],
      ['triceps-pushdown', 'Triceps Pushdown', 'Cable stack', ['Triceps']]
    ]
  },
  {
    id: 'core',
    label: 'Core',
    summary: 'Bracing, controlled trunk flexion, and rotation.',
    estimatedMinutes: 7,
    regions: ['abs', 'obliques', 'lowerBack'],
    exercises: [['cable-crunch', 'Cable Crunch', 'Cable station', ['Abs', 'Obliques']]]
  }
];

function set(id, reps = 10, weight = 40) {
  return { id, targetReps: reps, reps, weight, done: false };
}

function exercise([templateId, name, machine, targetMuscles]) {
  return {
    id: templateId,
    templateId,
    name,
    machine,
    muscleGroup: '',
    targetMuscles,
    completed: false,
    instructions: {
      setup: 'Review the illustrated setup before beginning.',
      movement: 'Move smoothly through the demonstrated range.',
      breathing: 'Exhale through the effort and inhale on the return.',
      safety: 'Keep the movement controlled.',
      avoid: 'Do not use momentum.'
    },
    sets: [set(`${templateId}-1`), set(`${templateId}-2`), set(`${templateId}-3`)]
  };
}

const seededWorkout = {
  id: 'visual-review-workout',
  title: 'Full Body Workout',
  workoutType: 'Full Body',
  startedAt: new Date().toISOString(),
  modeAtStart: 'professional',
  currentGroupIndex: 0,
  groups: workoutGroups.map((group) => ({
    id: group.id,
    label: group.label,
    summary: group.summary,
    estimatedMinutes: group.estimatedMinutes,
    regions: group.regions,
    status: 'current',
    startedAt: new Date().toISOString(),
    exercises: group.exercises.map((item) => ({ ...exercise(item), muscleGroup: group.id }))
  })),
  restTimer: { remainingSeconds: 60, durationSeconds: 60, isRunning: false },
  completed: false
};

const profileDir = join(artifactDir, 'edge-profile');
const server = await startStaticServer(appPort);
const browser = spawn(browserPath, [
  '--headless=new',
  `--remote-debugging-port=${cdpPort}`,
  `--user-data-dir=${profileDir}`,
  `--window-size=${viewportWidth},${viewportHeight}`,
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check',
  'about:blank'
]);

browser.stderr.on('data', (chunk) => {
  writeFileSync(join(artifactDir, 'edge-stderr.txt'), chunk, { flag: 'a' });
});

try {
  await waitForCdp();
  const pageInfo = await getPageInfo();
  const cdp = await connect(pageInfo.webSocketDebuggerUrl);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: viewportWidth,
    height: viewportHeight,
    deviceScaleFactor: 2,
    mobile: true
  });
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      localStorage.setItem('mgc.activeWorkout.v2', ${JSON.stringify(JSON.stringify(seededWorkout))});
      localStorage.setItem('mgc.settings', JSON.stringify({
        name: 'Founder Review',
        mode: 'professional',
        unit: 'kg',
        restTimerSeconds: 60,
        themeFamily: 'champagne',
        themeShade: 'balanced'
      }));
    `
  });
  await cdp.send('Page.navigate', { url: appUrl });
  await cdp.waitForEvent('Page.loadEventFired', 15000);
  await delay(1200);

  await clickText(cdp, 'Workout');
  await delay(800);

  const captures = [];
  for (const group of workoutGroups) {
    await clickSequenceGroup(cdp, group.label);
    await delay(900);
    const fileName = `${String(captures.length + 1).padStart(2, '0')}-${group.id}.png`;
    const filePath = join(screenshotDir, fileName);
    await screenshot(cdp, filePath);
    captures.push({ group: group.label, filePath });
    await clickBackToMap(cdp);
    await delay(650);
  }

  writeFileSync(
    join(artifactDir, 'screenshot-report.json'),
    JSON.stringify({ appUrl, captures, generatedAt: new Date().toISOString() }, null, 2)
  );
  cdp.close();
  console.log(captures.map((capture) => `${capture.group}: ${capture.filePath}`).join('\n'));
} finally {
  browser.kill();
  server.close();
}

function startStaticServer(port) {
  const mimeTypes = {
    '.css': 'text/css',
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.webmanifest': 'application/manifest+json'
  };

  const server = createServer((request, response) => {
    const url = new URL(request.url ?? '/', `http://127.0.0.1:${port}`);
    const requested = url.pathname === '/' ? '/index.html' : url.pathname;
    const filePath = normalize(join(distDir, requested));

    if (!filePath.startsWith(distDir) || !existsSync(filePath) || !statSync(filePath).isFile()) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }

    response.writeHead(200, {
      'Content-Type': mimeTypes[extname(filePath)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    createReadStream(filePath).pipe(response);
  });

  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () => resolve(server));
  });
}

async function waitForCdp() {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${cdpPort}/json/version`);
      if (response.ok) return;
    } catch {
      await delay(250);
    }
  }
  throw new Error('Timed out waiting for browser CDP endpoint.');
}

async function getPageInfo() {
  const response = await fetch(`http://127.0.0.1:${cdpPort}/json/list`);
  const pages = await response.json();
  const page = pages.find((item) => item.type === 'page');
  if (!page?.webSocketDebuggerUrl) throw new Error('No browser page WebSocket was available.');
  return page;
}

async function connect(url) {
  const socket = new WebSocket(url);
  const callbacks = new Map();
  const eventWaiters = new Map();
  let id = 0;

  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && callbacks.has(message.id)) {
      const { resolve, reject } = callbacks.get(message.id);
      callbacks.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
      return;
    }

    if (message.method && eventWaiters.has(message.method)) {
      const waiters = eventWaiters.get(message.method);
      waiters.splice(0).forEach((resolve) => resolve(message.params));
    }
  });

  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });

  return {
    send(method, params = {}) {
      const messageId = ++id;
      socket.send(JSON.stringify({ id: messageId, method, params }));
      return new Promise((resolve, reject) => callbacks.set(messageId, { resolve, reject }));
    },
    waitForEvent(method, timeout = 5000) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`Timed out waiting for ${method}`)), timeout);
        const waiters = eventWaiters.get(method) ?? [];
        waiters.push((params) => {
          clearTimeout(timer);
          resolve(params);
        });
        eventWaiters.set(method, waiters);
      });
    },
    close() {
      socket.close();
    }
  };
}

async function clickText(cdp, text) {
  const result = await cdp.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `
      (() => {
        const target = [...document.querySelectorAll('button, a')]
          .find((el) => (el.textContent || '').trim().includes(${JSON.stringify(text)}) && !el.disabled);
        if (!target) return false;
        target.scrollIntoView({ block: 'center', inline: 'center' });
        target.click();
        return true;
      })()
    `
  });

  if (!result.result.value) {
    throw new Error(`Could not click element containing text: ${text}`);
  }
}

async function clickSequenceGroup(cdp, label) {
  const result = await cdp.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `
      (() => {
        const target = [...document.querySelectorAll('button.sequence-row')]
          .find((el) => {
            const title = el.querySelector('strong')?.textContent?.trim();
            return title === ${JSON.stringify(label)} && !el.disabled;
          });
        if (!target) return false;
        target.scrollIntoView({ block: 'center', inline: 'center' });
        target.click();
        return true;
      })()
    `
  });

  if (!result.result.value) {
    throw new Error(`Could not click workout sequence group: ${label}`);
  }
}

async function clickBackToMap(cdp) {
  const result = await cdp.send('Runtime.evaluate', {
    awaitPromise: true,
    returnByValue: true,
    expression: `
      (() => {
        const target = document.querySelector('button.back-link');
        if (!target || !(target.textContent || '').includes('Body Map')) return false;
        target.scrollIntoView({ block: 'center', inline: 'center' });
        target.click();
        return true;
      })()
    `
  });

  if (!result.result.value) {
    throw new Error('Could not return to the Body Map view after capture.');
  }
}

async function screenshot(cdp, filePath) {
  const result = await cdp.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    fromSurface: true
  });
  writeFileSync(filePath, Buffer.from(result.data, 'base64'));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
