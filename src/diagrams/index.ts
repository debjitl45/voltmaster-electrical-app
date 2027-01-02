import * as electro from './electro';
import * as equipment from './equipment';
import * as industrial from './industrial';
import * as power from './power';
import * as substation from './substation';
import type { Draw } from './kit';

export const DIAGRAMS: Record<string, Draw> = { ...(power as unknown as Record<string, Draw>), ...(electro as unknown as Record<string, Draw>), ...(industrial as unknown as Record<string, Draw>), ...(equipment as unknown as Record<string, Draw>), ...(substation as unknown as Record<string, Draw>) };
