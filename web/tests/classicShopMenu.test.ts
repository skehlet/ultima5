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

/** "Buy" picked from the list, the armourer printing that word himself: his wares' "b" stays a letter, all offered. */
it("offers every ware of an armoury's list after Buy is picked", async () => {
  const { g, p } = newGame();
  journeyOnward(g);
  g.options.input = 'letters';
  g.options.talkMenu = true;
  g.options.dialog = 'play';
  g.s.mapId = 2; // Britain: Iolo's Bows, seven wares
  g.s.gold = 5000;
  g.s.townAir = 0xff;
  const menus: string[][] = [];
  p.next = () => {
    const m = g.menuShown;
    if (!m) return K.Space;
    menus.push([...m.labels]);
    return m.labels.includes('Buy') ? K.Enter : K.Escape;
  };
  await merchant(g, 0x81);
  expect(menus).toContainEqual(['Dagger', 'Sling', 'Bow', 'Arrows', 'Crossbow', 'Quarrels', 'Magic Bow']);
});

/** A ware's line that fills the log's width breaks with no newline printed: the next ware is still a line of its own. */
it("parts the wares of a list whose lines fill the log's width", async () => {
  const { g, p } = newGame();
  journeyOnward(g);
  g.options.input = 'letters';
  g.options.talkMenu = true;
  g.options.dialog = 'play';
  g.s.mapId = 17; // Castle Britannia: North Star Armoury, "b...Magic Shield" as wide as the log
  g.s.gold = 5000;
  g.s.townAir = 0xff;
  const menus: string[][] = [];
  p.next = () => {
    const m = g.menuShown;
    if (!m) return K.Space;
    menus.push([...m.labels]);
    return m.labels.includes('Buy') ? K.Enter : K.Escape;
  };
  await merchant(g, 0x81);
  expect(menus).toContainEqual(['Chain Coif', 'Magic Shield', 'Chain Mail', 'Plate Mail', 'Long Sword', 'Silver Sword', 'Prot. Ring']);
});
