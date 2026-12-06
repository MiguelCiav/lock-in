export type AppRoute =
  | 'hub'
  | 'inbox'
  | 'today'
  | 'upcoming'
  | 'lists'
  | 'logbook';

export const DEFAULT_ROUTE: AppRoute = 'today';
export const DEFAULT_MOBILE_ROUTE: AppRoute = 'inbox';

const VALID_ROUTES: ReadonlySet<string> = new Set<AppRoute>([
  'hub',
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
