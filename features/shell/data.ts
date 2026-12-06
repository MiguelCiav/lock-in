import type { Sources } from '../../app.contract.d.ts';
import { DB_GRANT, openAppDb } from '../../core/db/client.ts';
import { DEFAULT_ROUTE, parseAppRoute } from '../../core/domain/routes.ts';

const ACTIVE_ROUTE_KEY = 'active_route';

export const shellGrants = DB_GRANT;

export const shellSources: Pick<Sources, 'loadUiState' | 'saveActiveRoute'> = {
  loadUiState: async (_args, _store, storage) => {
    try {
      const db = await openAppDb(storage, 0);
      const result = await db.query(
        'SELECT value FROM ui_state WHERE key = ?',
        [ACTIVE_ROUTE_KEY],
      );
      const raw = result.rows[0]?.[0];
      const hasSaved = typeof raw === 'string' && raw.trim().length > 0;
      const activeRoute = hasSaved ? parseAppRoute(raw) : DEFAULT_ROUTE;
      return { activeRoute, hasSaved };
    } catch (error) {
      if ((error as { code?: string })?.code === 'bake') {
        return { activeRoute: DEFAULT_ROUTE, hasSaved: false };
      }
      throw error;
    }
  },

  saveActiveRoute: async ([route, nowMs], _store, storage) => {
    const safeRoute = parseAppRoute(route);
    const ts = Number.isFinite(nowMs) && nowMs >= 0 ? Math.trunc(nowMs) : 0;
    const db = await openAppDb(storage, ts);
    await db.execute(
      `INSERT INTO ui_state (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET
         value = excluded.value,
         updated_at = excluded.updated_at`,
      [ACTIVE_ROUTE_KEY, safeRoute, ts],
    );
    return { ok: true };
  },
};
