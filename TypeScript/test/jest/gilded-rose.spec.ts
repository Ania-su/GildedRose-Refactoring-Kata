import { Item, GildedRose } from '@/gilded-rose';

const VEST = '+5 Dexterity Vest';
const BRIE = 'Aged Brie';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';
const BACKSTAGE = 'Backstage passes to a TAFKAL80ETC concert';
const CONJURED = 'Conjured Mana Cake';

/** Runs one day on a single item and returns the updated item. */
function afterOneDay(name: string, sellIn: number, quality: number): Item {
  const items = new GildedRose([new Item(name, sellIn, quality)]).updateQuality();
  return items[0];
}

function expectItem(item: Item, sellIn: number, quality: number): void {
  expect({ sellIn: item.sellIn, quality: item.quality }).toEqual({ sellIn, quality });
}

describe('Normal item', () => {
  it('loses one quality point per day', () => {
    expectItem(afterOneDay(VEST, 10, 20), 9, 19);
  });

  it('loses two quality points once the sell date has passed', () => {
    expectItem(afterOneDay(VEST, 0, 20), -1, 18);
  });

  it('never has a negative quality', () => {
    expectItem(afterOneDay(VEST, 10, 0), 9, 0);
    expectItem(afterOneDay(VEST, 0, 1), -1, 0);
  });
});

describe('Aged Brie', () => {
  it('gains one quality point per day', () => {
    expectItem(afterOneDay(BRIE, 5, 10), 4, 11);
  });

  it('gains two quality points once the sell date has passed', () => {
    expectItem(afterOneDay(BRIE, 0, 10), -1, 12);
  });

  it('never exceeds 50 quality', () => {
    expectItem(afterOneDay(BRIE, 5, 50), 4, 50);
    expectItem(afterOneDay(BRIE, 0, 49), -1, 50);
  });
});

describe('Sulfuras', () => {
  it('never changes', () => {
    expectItem(afterOneDay(SULFURAS, 0, 80), 0, 80);
    expectItem(afterOneDay(SULFURAS, -1, 80), -1, 80);
  });
});

describe('Backstage passes', () => {
  it('gains one quality point when the concert is far', () => {
    expectItem(afterOneDay(BACKSTAGE, 11, 20), 10, 21);
  });

  it('gains two quality points at 10 days or less', () => {
    expectItem(afterOneDay(BACKSTAGE, 10, 20), 9, 22);
    expectItem(afterOneDay(BACKSTAGE, 6, 20), 5, 22);
  });

  it('gains three quality points at 5 days or less', () => {
    expectItem(afterOneDay(BACKSTAGE, 5, 20), 4, 23);
    expectItem(afterOneDay(BACKSTAGE, 1, 20), 0, 23);
  });

  it('drops to zero quality after the concert', () => {
    expectItem(afterOneDay(BACKSTAGE, 0, 20), -1, 0);
  });

  it('never exceeds 50 quality', () => {
    expectItem(afterOneDay(BACKSTAGE, 11, 50), 10, 50);
    expectItem(afterOneDay(BACKSTAGE, 10, 49), 9, 50);
    expectItem(afterOneDay(BACKSTAGE, 5, 48), 4, 50);
  });
});

describe('Conjured item', () => {
  it('loses two quality points per day', () => {
    expectItem(afterOneDay(CONJURED, 3, 6), 2, 4);
  });

  it('loses four quality points once the sell date has passed', () => {
    expectItem(afterOneDay(CONJURED, 0, 6), -1, 2);
  });

  it('never has a negative quality', () => {
    expectItem(afterOneDay(CONJURED, 3, 1), 2, 0);
    expectItem(afterOneDay(CONJURED, 0, 3), -1, 0);
  });
});

describe('Inventory', () => {
  it('updates every item of the inventory', () => {
    const items = new GildedRose([
      new Item(VEST, 10, 20),
      new Item(BRIE, 2, 0),
      new Item(SULFURAS, 0, 80),
    ]).updateQuality();

    expectItem(items[0], 9, 19);
    expectItem(items[1], 1, 1);
    expectItem(items[2], 0, 80);
  });

  it('degrades a normal item twice as fast after the sell date, over several days', () => {
    const gildedRose = new GildedRose([new Item(VEST, 2, 10)]);

    gildedRose.updateQuality(); // 1, 9
    gildedRose.updateQuality(); // 0, 8
    gildedRose.updateQuality(); // -1, 6
    gildedRose.updateQuality(); // -2, 4

    expectItem(gildedRose.items[0], -2, 4);
  });
});
