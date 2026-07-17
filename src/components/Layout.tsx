import type { PropsWithChildren } from 'react';
import BottomNav from './BottomNav';
import { appMetadata } from '../data/appMetadata';
import type { Page, Settings } from '../types';

type LayoutProps = PropsWithChildren<{
  page: Page;
  setPage: (page: Page) => void;
  settings: Settings;
}>;

const titles: Record<Page, string> = {
  dashboard: 'Dashboard',
  workout: 'Workout',
  progress: 'Progress',
  records: 'Records',
  settings: 'Profile'
};

export default function Layout({ children, page, setPage, settings }: LayoutProps) {
  return (
    <div className="app-shell">
      <header className="top-bar">
        <div>
          <p className="eyebrow">{appMetadata.appName}</p>
          <h1>{titles[page]}</h1>
        </div>
        <div className="avatar" aria-label={`${settings.name} profile`}>
          {settings.name.slice(0, 1).toUpperCase()}
        </div>
      </header>
      <main className="page-content">{children}</main>
      <BottomNav page={page} setPage={setPage} />
    </div>
  );
}
