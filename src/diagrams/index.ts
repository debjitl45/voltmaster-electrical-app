import * as electro from './electro';
import * as industrial from './industrial';
import * as power from './power';
import type { Draw } from './kit';

export const DIAGRAMS: Record<string, Draw> = { ...(power as unknown as Record<string, Draw>), ...(electro as unknown as Record<string, Draw>), ...(industrial as unknown as Record<string, Draw>) };
