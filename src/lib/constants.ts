export const GROUP_META: Record<
  string,
  { title: string; description: string; order: number }
> = {
  economic: {
    title: "Economic Immigration",
    description: "Skilled workers, entrepreneurs, and provincial nominees",
    order: 0,
  },
  family: {
    title: "Family Sponsorship",
    description: "Spousal, parents, grandparents, and dependants",
    order: 1,
  },
  refugee: {
    title: "Refugees & Protected Persons",
    description: "Government and private sponsorship, humanitarian cases",
    order: 2,
  },
  citizenship: {
    title: "Citizenship",
    description: "Grants and proofs of citizenship",
    order: 3,
  },
};
