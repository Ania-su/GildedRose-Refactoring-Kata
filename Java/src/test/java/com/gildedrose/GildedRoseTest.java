package com.gildedrose;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GildedRoseTest {

    private static final String VEST = "+5 Dexterity Vest";
    private static final String BRIE = "Aged Brie";
    private static final String SULFURAS = "Sulfuras, Hand of Ragnaros";
    private static final String BACKSTAGE = "Backstage passes to a TAFKAL80ETC concert";
    private static final String CONJURED = "Conjured Mana Cake";

    private Item afterOneDay(String name, int sellIn, int quality) {
        Item[] items = {new Item(name, sellIn, quality)};
        new GildedRose(items).updateQuality();
        return items[0];
    }

    private void assertItem(Item item, int expectedSellIn, int expectedQuality) {
        assertEquals(expectedSellIn, item.sellIn, "sellIn");
        assertEquals(expectedQuality, item.quality, "quality");
    }

    @Test
    void normal_loses_two_quality_points_once_the_sell_date_has_passed() {
        assertItem(afterOneDay(VEST, 0, 20), -1, 18);
    }

    @Test
    void normal_never_has_a_negative_quality() {
        assertItem(afterOneDay(VEST, 10, 0), 9, 0);
        assertItem(afterOneDay(VEST, 0, 1), -1, 0);
    }

    @Test
    void brie_gains_one_quality_point_per_day() {
        assertItem(afterOneDay(BRIE, 5, 10), 4, 11);
    }

    @Test
    void brie_gains_two_quality_points_once_the_sell_date_has_passed() {
        assertItem(afterOneDay(BRIE, 0, 10), -1, 12);
    }

    @Test
    void brie_never_exceeds_50_quality() {
        assertItem(afterOneDay(BRIE, 5, 50), 4, 50);
        assertItem(afterOneDay(BRIE, 0, 49), -1, 50);
    }

    @Test
    void sulfuras_never_changes() {
        assertItem(afterOneDay(SULFURAS, 0, 80), 0, 80);
        assertItem(afterOneDay(SULFURAS, -1, 80), -1, 80);
    }

    @Test
    void backstage_gains_one_quality_point_when_the_concert_is_far() {
        assertItem(afterOneDay(BACKSTAGE, 11, 20), 10, 21);
    }

    @Test
    void backstage_gains_two_quality_points_at_10_days_or_less() {
        assertItem(afterOneDay(BACKSTAGE, 10, 20), 9, 22);
        assertItem(afterOneDay(BACKSTAGE, 6, 20), 5, 22);
    }

    @Test
    void backstage_gains_three_quality_points_at_5_days_or_less() {
        assertItem(afterOneDay(BACKSTAGE, 5, 20), 4, 23);
        assertItem(afterOneDay(BACKSTAGE, 1, 20), 0, 23);
    }

    @Test
    void backstage_drops_to_zero_quality_after_the_concert() {
        assertItem(afterOneDay(BACKSTAGE, 0, 20), -1, 0);
    }

    @Test
    void backstage_never_exceeds_50_quality() {
        assertItem(afterOneDay(BACKSTAGE, 11, 50), 10, 50);
        assertItem(afterOneDay(BACKSTAGE, 10, 49), 9, 50);
        assertItem(afterOneDay(BACKSTAGE, 5, 48), 4, 50);
    }

    @Test
    void conjured_loses_two_quality_points_per_day() {
        assertItem(afterOneDay(CONJURED, 3, 6), 2, 4);
    }

    @Test
    void conjured_loses_four_quality_points_once_the_sell_date_has_passed() {
        assertItem(afterOneDay(CONJURED, 0, 6), -1, 2);
    }

    @Test
    void conjured_never_has_a_negative_quality() {
        assertItem(afterOneDay(CONJURED, 3, 1), 2, 0);
        assertItem(afterOneDay(CONJURED, 0, 3), -1, 0);
    }

    @Test
    void every_item_of_the_inventory_is_updated() {
        Item[] items = {
            new Item(VEST, 10, 20),
            new Item(BRIE, 2, 0),
            new Item(SULFURAS, 0, 80)
        };
        new GildedRose(items).updateQuality();

        assertItem(items[0], 9, 19);
        assertItem(items[1], 1, 1);
        assertItem(items[2], 0, 80);
    }

    @Test
    void a_normal_item_degrades_twice_as_fast_after_the_sell_date_over_several_days() {
        Item[] items = {new Item(VEST, 2, 10)};
        GildedRose app = new GildedRose(items);

        app.updateQuality(); // 1, 9
        app.updateQuality(); // 0, 8
        app.updateQuality(); // -1, 6
        app.updateQuality(); // -2, 4

        assertItem(items[0], -2, 4);
    }

}
