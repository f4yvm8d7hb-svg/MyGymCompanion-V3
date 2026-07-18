import { getAvatarLabel } from '../domain/profile';
import type { Settings } from '../types';

type ProfileAvatarProps = {
  settings: Settings;
  className?: string;
};

export default function ProfileAvatar({ className = '', settings }: ProfileAvatarProps) {
  const label = getAvatarLabel(settings.name);
  const classes = ['profile-avatar-visual', className].filter(Boolean).join(' ');

  if (settings.avatarImageDataUrl) {
    return <img alt={`${settings.name || 'Profile'} avatar`} className={classes} src={settings.avatarImageDataUrl} />;
  }

  return (
    <span aria-label={`${settings.name || 'Profile'} avatar`} className={classes} role="img">
      {label}
    </span>
  );
}
