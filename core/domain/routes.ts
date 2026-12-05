export type AppRoute = 'inbox' | 'today' | 'upcoming' | 'lists' | 'logbook';

export const DEFAULT_ROUTE: AppRoute = 'today';

const VALID_ROUTES: ReadonlySet<string> = new Set<AppRoute>([
  'inbox',
  'today',
  'upcoming',
  'lists',
  'logbook',
]);

export function parseAppRoute(raw: string): AppRoute {
  const normalized = raw.trim().toLowerCase();
  if (VALID_ROUTES.has(normalized)) {
    return normalized as AppRoute;
  }
  return DEFAULT_ROUTE;
}
