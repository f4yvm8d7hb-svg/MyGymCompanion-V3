const releaseYear = 2026;

export const appMetadata = {
  appName: 'Gym Companion',
  appVersion: '3.0',
  buildNumber: '',
  developerName: 'Sergii Shymanskyi',
  developerRole: 'Independent Developer',
  copyrightYear: Math.max(releaseYear, new Date().getFullYear()),
  applicationDescription:
    'Gym Companion is a guided workout application designed to make weekly gym sessions simple, structured, and easy to track. It provides muscle-group guidance, exercise instructions, rest timers, workout history, and optional professional strength progression.',
  developmentLocation: 'United Kingdom'
} as const;

export const formattedVersion = `Version ${appMetadata.appVersion}`;
export const copyrightText = `\u00A9 ${appMetadata.copyrightYear} ${appMetadata.developerName}. All rights reserved.`;
export const designedAndDevelopedText = `Designed and developed in the ${appMetadata.developmentLocation}.`;
