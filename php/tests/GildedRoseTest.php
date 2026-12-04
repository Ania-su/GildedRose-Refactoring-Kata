<?php

declare(strict_types=1);

namespace Tests;

use GildedRose\GildedRose;
use GildedRose\Item;
use PHPUnit\Framework\TestCase;

class GildedRoseTest extends TestCase
{
    private const VEST = '+5 Dexterity Vest';
    private const BRIE = 'Aged Brie';
    private const SULFURAS = 'Sulfuras, Hand of Ragnaros';
    private const BACKSTAGE = 'Backstage passes to a TAFKAL80ETC concert';
    private const CONJURED = 'Conjured Mana Cake';

    /** Runs one day on a single item and returns the updated item. */
    private function afterOneDay(string $name, int $sellIn, int $quality): Item
    {
        $item = new Item($name, $sellIn, $quality);
        (new GildedRose([$item]))->updateQuality();

        return $item;
    }

    private function assertItem(Item $item, int $expectedSellIn, int $expectedQuality): void
    {
        $this->assertSame([$expectedSellIn, $expectedQuality], [$item->sellIn, $item->quality]);
    }

    public function testNormalLosesOneQualityPointPerDay(): void
    {
        $this->assertItem($this->afterOneDay(self::VEST, 10, 20), 9, 19);
    }

    public function testNormalLosesTwoQualityPointsOnceTheSellDateHasPassed(): void
    {
        $this->assertItem($this->afterOneDay(self::VEST, 0, 20), -1, 18);
    }

    public function testNormalNeverHasANegativeQuality(): void
    {
        $this->assertItem($this->afterOneDay(self::VEST, 10, 0), 9, 0);
        $this->assertItem($this->afterOneDay(self::VEST, 0, 1), -1, 0);
    }

    public function testBrieGainsOneQualityPointPerDay(): void
    {
        $this->assertItem($this->afterOneDay(self::BRIE, 5, 10), 4, 11);
    }

    public function testBrieGainsTwoQualityPointsOnceTheSellDateHasPassed(): void
    {
        $this->assertItem($this->afterOneDay(self::BRIE, 0, 10), -1, 12);
    }

    public function testBrieNeverExceeds50Quality(): void
    {
        $this->assertItem($this->afterOneDay(self::BRIE, 5, 50), 4, 50);
        $this->assertItem($this->afterOneDay(self::BRIE, 0, 49), -1, 50);
    }

    public function testSulfurasNeverChanges(): void
    {
        $this->assertItem($this->afterOneDay(self::SULFURAS, 0, 80), 0, 80);
        $this->assertItem($this->afterOneDay(self::SULFURAS, -1, 80), -1, 80);
    }

    public function testBackstageGainsOneQualityPointWhenTheConcertIsFar(): void
    {
        $this->assertItem($this->afterOneDay(self::BACKSTAGE, 11, 20), 10, 21);
    }

    public function testBackstageGainsTwoQualityPointsAt10DaysOrLess(): void
    {
        $this->assertItem($this->afterOneDay(self::BACKSTAGE, 10, 20), 9, 22);
        $this->assertItem($this->afterOneDay(self::BACKSTAGE, 6, 20), 5, 22);
    }

    public function testBackstageGainsThreeQualityPointsAt5DaysOrLess(): void
    {
        $this->assertItem($this->afterOneDay(self::BACKSTAGE, 5, 20), 4, 23);
        $this->assertItem($this->afterOneDay(self::BACKSTAGE, 1, 20), 0, 23);
    }

    public function testBackstageDropsToZeroQualityAfterTheConcert(): void
    {
        $this->assertItem($this->afterOneDay(self::BACKSTAGE, 0, 20), -1, 0);
    }

    public function testBackstageNeverExceeds50Quality(): void
    {
        $this->assertItem($this->afterOneDay(self::BACKSTAGE, 11, 50), 10, 50);
        $this->assertItem($this->afterOneDay(self::BACKSTAGE, 10, 49), 9, 50);
        $this->assertItem($this->afterOneDay(self::BACKSTAGE, 5, 48), 4, 50);
    }

    public function testConjuredLosesTwoQualityPointsPerDay(): void
    {
        $this->assertItem($this->afterOneDay(self::CONJURED, 3, 6), 2, 4);
    }

    public function testConjuredLosesFourQualityPointsOnceTheSellDateHasPassed(): void
    {
        $this->assertItem($this->afterOneDay(self::CONJURED, 0, 6), -1, 2);
    }

    public function testConjuredNeverHasANegativeQuality(): void
    {
        $this->assertItem($this->afterOneDay(self::CONJURED, 3, 1), 2, 0);
        $this->assertItem($this->afterOneDay(self::CONJURED, 0, 3), -1, 0);
    }

    public function testEveryItemOfTheInventoryIsUpdated(): void
    {
        $items = [
            new Item(self::VEST, 10, 20),
            new Item(self::BRIE, 2, 0),
            new Item(self::SULFURAS, 0, 80),
        ];
        (new GildedRose($items))->updateQuality();

        $this->assertItem($items[0], 9, 19);
        $this->assertItem($items[1], 1, 1);
        $this->assertItem($items[2], 0, 80);
    }

    public function testANormalItemDegradesTwiceAsFastAfterTheSellDateOverSeveralDays(): void
    {
        $item = new Item(self::VEST, 2, 10);
        $gildedRose = new GildedRose([$item]);

        $gildedRose->updateQuality(); // 1, 9
        $gildedRose->updateQuality(); // 0, 8
        $gildedRose->updateQuality(); // -1, 6
        $gildedRose->updateQuality(); // -2, 4

        $this->assertItem($item, -2, 4);
    }
}
