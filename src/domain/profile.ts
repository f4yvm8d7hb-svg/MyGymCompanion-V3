export function getAvatarLabel(name?: string) {
  const firstLetter = name?.trim().match(/[A-Za-z]/)?.[0]?.toUpperCase();
  return firstLetter ?? 'S';
}
