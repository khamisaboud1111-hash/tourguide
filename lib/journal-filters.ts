export type JournalCardLike = {
  title: string;
  excerpt: string;
  content: string;
  category: string;
};

export type JournalCategory = "beaches" | "culture" | "food" | "experiences" | "tips";

export const JOURNAL_CATEGORY_LABEL: Record<JournalCategory, string> = {
  beaches: "journalBeaches",
  culture: "journalCulture",
  food: "journalFood",
  experiences: "journalExperiences",
  tips: "journalTips",
};

export function normalizeJournalCategory(card: JournalCardLike): JournalCategory {
  const value = `${card.category} ${card.title} ${card.excerpt}`.toLowerCase();
  if (/beach|fukwe|sea|coast|sandbank|kendwa|nungwi|island life/.test(value)) return "beaches";
  if (/culture|utamaduni|heritage|stone town|history|guide|guides/.test(value)) return "culture";
  if (/food|chakula|spice|cuisine|meal|restaurant|eat/.test(value)) return "food";
  if (/experience|matukio|tour|safari|activity|dhow|snorkel|adventure/.test(value)) return "experiences";
  return "tips";
}

export function availableJournalCategories<T extends JournalCardLike>(cards: T[]): JournalCategory[] {
  const present = new Set(cards.map((card) => normalizeJournalCategory(card)));
  return (Object.keys(JOURNAL_CATEGORY_LABEL) as JournalCategory[]).filter((key) => present.has(key));
}

export function filterJournalCards<T extends JournalCardLike>(
  cards: T[],
  category: JournalCategory | "all",
  query: string
): T[] {
  const q = query.trim().toLowerCase();
  return cards.filter((card) => {
    const matchesCategory = category === "all" || normalizeJournalCategory(card) === category;
    const haystack = `${card.title} ${card.excerpt} ${card.content} ${card.category}`.toLowerCase();
    return matchesCategory && (!q || haystack.includes(q));
  });
}
