export class Item {
  name: string;
  sellIn: number;
  quality: number;

  constructor(name, sellIn, quality) {
    this.name = name;
    this.sellIn = sellIn;
    this.quality = quality;
  }
}

const AGED_BRIE = 'Aged Brie';
const BACKSTAGE_PASSES = 'Backstage passes to a TAFKAL80ETC concert';
const SULFURAS = 'Sulfuras, Hand of Ragnaros';

const MIN_QUALITY = 0;
const MAX_QUALITY = 50;

export class GildedRose {
  items: Array<Item>;

  constructor(items = [] as Array<Item>) {
    this.items = items;
  }

  updateQuality() {
    for (const item of this.items) {
      if (this.isSulfuras(item)) {
        continue;
      }

      if (!this.isAgedBrie(item) && !this.isBackstagePass(item)) {
        this.updateNormalItem(item);
        continue;
      }

      if (this.isAgedBrie(item)) {
        this.updateAgedBrie(item);
        continue;
      }

      this.increaseQuality(item);

      if (item.sellIn < 11) {
        this.increaseQuality(item);
      }

      if (item.sellIn < 6) {
        this.increaseQuality(item);
      }

      item.sellIn = item.sellIn - 1;

      if (item.sellIn < 0) {
        item.quality = item.quality - item.quality;
      }
    }

    return this.items;
  }

  private updateNormalItem(item: Item): void {
    this.decreaseQuality(item);
    item.sellIn = item.sellIn - 1;

    if (item.sellIn < 0) {
      this.decreaseQuality(item);
    }
  }

  private updateAgedBrie(item: Item): void {
    this.increaseQuality(item);
    item.sellIn = item.sellIn - 1;

    if (item.sellIn < 0) {
      this.increaseQuality(item);
    }
  }

  private isAgedBrie(item: Item): boolean {
    return item.name === AGED_BRIE;
  }

  private isBackstagePass(item: Item): boolean {
    return item.name === BACKSTAGE_PASSES;
  }

  private isSulfuras(item: Item): boolean {
    return item.name === SULFURAS;
  }

  private decreaseQuality(item: Item): void {
    if (item.quality > MIN_QUALITY) {
      item.quality = item.quality - 1;
    }
  }

  private increaseQuality(item: Item): void {
    if (item.quality < MAX_QUALITY) {
      item.quality = item.quality + 1;
    }
  }
}
