import type { AppMode } from '../types/strategy';

export type AppSurface = 'landing' | 'app';

export function resolveInitialSurface(
  pathname: string,
  search: string,
): { surface: AppSurface; requestedMode: AppMode | null } {
  const normalizedPath = pathname.trim().toLowerCase();
  const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);

  const rawMode = params.get('mode')?.toLowerCase();
  const requestedMode: AppMode | null =
    rawMode === 'personal' || rawMode === 'commercial' ? rawMode : null;

  const autostart = params.get('autostart');
  if (autostart === '1' || autostart === 'true') {
    return { surface: 'app', requestedMode };
  }

  if (
    normalizedPath === '/vendas' ||
    normalizedPath.startsWith('/vendas/') ||
    normalizedPath === '/landing' ||
    normalizedPath.startsWith('/landing/') ||
    normalizedPath === '/guia' ||
    normalizedPath.startsWith('/guia/')
  ) {
    return { surface: 'landing', requestedMode: null };
  }

  return { surface: 'app', requestedMode };
}
