import { Activity, BarChart3, Dumbbell, UserCircle } from 'lucide-react';
import type { Page } from '../types';

type BottomNavProps = {
  page: Page;
  setPage: (page: Page) => void;
};

const items = [
  { id: 'dashboard', label: 'Home', icon: Activity },
  { id: 'workout', label: 'Workout', icon: Dumbbell },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'settings', label: 'Profile', icon: UserCircle }
] satisfies { id: Page; label: string; icon: typeof Activity }[];

export default function BottomNav({ page, setPage }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Primary navigation">
      {items.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          className={page === id ? 'nav-item active' : 'nav-item'}
          onClick={() => {
            setPage(id);
            window.scrollTo(0, 0);
            window.setTimeout(() => window.scrollTo(0, 0), 0);
          }}
          type="button"
          aria-current={page === id ? 'page' : undefined}
          title={label}
        >
          <Icon size={21} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
