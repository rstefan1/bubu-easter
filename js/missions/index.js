/** @file All the missions, by the names they have in the story. */

import { Basin } from './basin.js';
import { Basket } from './basket.js';
import { Braid } from './braid.js';
import { Chain } from './chain.js';
import { Dye } from './dye.js';
import { Gate } from './gate.js';
import { HideAndSeek } from './hide.js';
import { Hora } from './hora.js';
import { Knock } from './knock.js';
import { Lambs } from './lambs.js';
import { Light } from './light.js';
import { Logs } from './logs.js';
import { Orders } from './orders.js';
import { Pottery } from './pottery.js';
import { Pour } from './pour.js';
import { Rhymes } from './rhymes.js';
import { Seats } from './seats.js';
import { Shadows } from './shadows.js';
import { Sprinkle } from './sprinkle.js';
import { Table } from './table.js';
import { Tidy } from './tidy.js';
import { Toaca } from './toaca.js';
import { Trail } from './trail.js';
import { Wax } from './wax.js';
import { Whitewash } from './whitewash.js';
import { WillowBoat } from './willow.js';
import { Wreaths } from './wreaths.js';

/** @type {Record<string, new (game: import('../scenes/scene.js').Game, hard: boolean) => import('../scenes/scene.js').Scene>} */
export const MISSIONS = {
  willow: WillowBoat, wreaths: Wreaths, hide: HideAndSeek,
  whitewash: Whitewash, lambs: Lambs, tidy: Tidy,
  pottery: Pottery, pour: Pour, orders: Orders,
  chain: Chain, logs: Logs, shadows: Shadows,
  toaca: Toaca, dye: Dye, table: Table,
  wax: Wax, trail: Trail, gate: Gate,
  braid: Braid, basket: Basket, light: Light,
  basin: Basin, knock: Knock, hora: Hora,
  rhymes: Rhymes, sprinkle: Sprinkle, seats: Seats,
};
