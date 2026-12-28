import { useMemo } from 'react';
import type { Ctx } from '../tools/types';
import { ctxOf, useStore } from './store';

export const useCtx = (): Ctx => {
  const std = useStore((s) => s.std);
  const supply = useStore((s) => s.supply);
  return useMemo(() => ctxOf({ std, supply }), [std, supply]);
};
export const ctxLabel = (c: Ctx) => `${c.std} · ${c.v1}/${c.v3} V · ${c.f} Hz`;
