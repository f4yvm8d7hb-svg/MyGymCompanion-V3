import type { CSSProperties, PropsWithChildren } from 'react';
import BottomNav from './BottomNav';
import ProfileAvatar from './ProfileAvatar';
import { appMetadata } from '../data/appMetadata';
import { getThemeCssVariables } from '../data/palettes';
import type { Page, Settings } from '../types';

type LayoutProps = PropsWithChildren<{
  page: Page;
  setPage: (page: Page) => void;
  settings: Settings;
}>;

const titles: Record<Page, string> = {
  dashboard: 'Home',
  workout: 'Workout',
  progress: 'Progress',
  settings: 'Profile'
};

export default function Layout({ children, page, setPage, settings }: LayoutProps) {
  const themeStyle = getThemeCssVariables(settings.themeFamily, settings.themeShade) as CSSProperties;

  return (
    <div
      className="app-root"
      data-mode={settings.mode}
      data-theme-family={settings.themeFamily}
      data-theme-shade={settings.themeShade}
      style={themeStyle}
    >
      <div className="app-shell">
        <header className="top-bar">
          <div>
            <p className="eyebrow">{appMetadata.appName}</p>
            <h1>{titles[page]}</h1>
          </div>
          <div>
            <span className="mode-badge">{settings.mode === 'professional' ? 'Professional Mode' : 'Simple Mode'}</span>
            <button className="avatar" aria-label={`${settings.name} profile`} onClick={() => setPage('settings')} type="button">
              <ProfileAvatar settings={settings} />
            </button>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <BottomNav page={page} setPage={setPage} />
      </div>
    </div>
  );
}
