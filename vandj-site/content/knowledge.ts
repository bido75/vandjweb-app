// Owner-maintained facts that are not already present on a public page.
// Never add guessed prices, promises, clients or policies here.
export type KnowledgeEntry = { q: string; a: string; link?: string };

export const knowledge: KnowledgeEntry[] = [];
