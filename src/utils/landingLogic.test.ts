import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveInitialSurface } from './landingLogic';

test('resolveInitialSurface opens app on root path and separates guide/landing page on /vendas and /guia', () => {
  assert.deepEqual(resolveInitialSurface('/', ''), {
    surface: 'app',
    requestedMode: null,
  });
  assert.deepEqual(resolveInitialSurface('/', '?mode=commercial'), {
    surface: 'app',
    requestedMode: 'commercial',
  });
  assert.deepEqual(resolveInitialSurface('/vendas', ''), {
    surface: 'landing',
    requestedMode: null,
  });
  assert.deepEqual(resolveInitialSurface('/guia', ''), {
    surface: 'landing',
    requestedMode: null,
  });
  assert.deepEqual(resolveInitialSurface('/landing', ''), {
    surface: 'landing',
    requestedMode: null,
  });
  assert.deepEqual(resolveInitialSurface('/vendas', '?autostart=1&mode=personal'), {
    surface: 'app',
    requestedMode: 'personal',
  });
});
