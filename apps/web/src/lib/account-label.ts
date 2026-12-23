export function accountLabel(user: {
  displayName?: string | null;
  email?: string | null;
  username?: string | null;
}) {
  const displayName = user.displayName?.trim();
  if (displayName) {
    return displayName;
  }

  const email = user.email?.trim();
  if (email) {
    return email;
  }

  return user.username?.trim() || 'Аккаунт';
}
