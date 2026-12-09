import { describe, expect, it } from "vitest";
import {
  availableJournalCategories,
  filterJournalCards,
  normalizeJournalCategory,
  type JournalCardLike,
} from "./journal-filters";

const cards: JournalCardLike[] = [
  { title: "Best beaches of Kendwa", excerpt: "White sand and calm water", content: "A guide to the north coast.", category: "Guides" },
  { title: "Stone Town in half a day", excerpt: "Heritage and carved doors", content: "Walk the old alleys.", category: "Guides" },
  { title: "What to pack for a spice farm", excerpt: "Clove, vanilla and cinnamon", content: "Bring comfortable shoes.", category: "Tips" },
  { title: "Sunset dhow sailing", excerpt: "An evening on the water", content: "Sail with a local captain.", category: "Experiences" },
];

describe("journal category derivation", () => {
  it("maps existing content to supported categories", () => {
    expect(cards.map(normalizeJournalCategory)).toEqual(["beaches", "culture", "food", "experiences"]);
  });

  it("only exposes categories that are actually present", () => {
    expect(availableJournalCategories(cards)).toEqual(["beaches", "culture", "food", "experiences"]);
    expect(availableJournalCategories([])).toEqual([]);
  });
});

describe("journal filtering and search", () => {
  it("filters by category without reloading", () => {
    expect(filterJournalCards(cards, "culture", "")).toHaveLength(1);
    expect(filterJournalCards(cards, "all", "")).toHaveLength(4);
  });

  it("searches title, excerpt and body content", () => {
    expect(filterJournalCards(cards, "all", "kendwa")).toHaveLength(1);
    expect(filterJournalCards(cards, "all", "captain")).toHaveLength(1);
    expect(filterJournalCards(cards, "all", "cinnamon")).toHaveLength(1);
  });

  it("combines category and search, and returns an empty result for no matches", () => {
    expect(filterJournalCards(cards, "food", "vanilla")).toHaveLength(1);
    expect(filterJournalCards(cards, "beaches", "vanilla")).toHaveLength(0);
    expect(filterJournalCards(cards, "all", "not-in-any-story")).toHaveLength(0);
  });
});
