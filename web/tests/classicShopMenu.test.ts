import { expect, it } from 'vitest';
import { K } from '../src/game/io.ts';
import { journeyOnward } from '../src/game/run.ts';
import { merchant } from '../src/game/shops.ts';
import { newGame } from './helpers.ts';

/**
 * Classic letters with the Talk menu, the Dialog setting's Play: the box still holds the last word of "We sell:" when
 * the wares are printed, and the list's first ware is offered all the same (merchantSpeech.ts logOnly).
 */
it("offers a herbalist's first ware in Classic's list, the box still holding a word", async () => {
  const { g, p } = newGame();
  journeyOnward(g);
  g.options.input = 'letters';
  g.options.talkMenu = true;
  g.options.dialog = 'play';
  g.s.mapId = 1; // Moonglow: The Herbalist, Ginseng first
  g.s.townAir = 0xff;
  const menus: string[][] = [];
  p.next = () => {
    const m = g.menuShown;
    if (m) menus.push([...m.labels]);
    if (menus.length === 1 && m) return K.Enter; // Yes
    return K.Escape;
  };
  await merchant(g, 0x85);
  expect(menus[1]).toEqual(['Ginseng', 'Garlic', 'Spider Silk', 'Nightshade', 'Mandrake']);
});
