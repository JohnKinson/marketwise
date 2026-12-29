import type { Integration, Product } from "./domain";
function product(
  name: string,
  plan: string,
  buildings: number,
  contents: number,
  excess: number,
  benefit: string,
  optional: string,
  exclusion: string,
  document: string,
): Product {
  return {
    provider: { name, ownership: "Fictional" },
    plan,
    limits: { buildings, contents, excess },
    benefit,
    optional,
    exclusion,
    document,
  };
}
const products = [
  product(
    "Fernwick",
    "Essential",
    350000,
    35000,
    350,
    "Alternative accommodation",
    "Legal expenses",
    "Accidental damage",
    "Temporary accommodation up to £10,000 after an insured event. Single items limited to £1,000 under contents cover.",
  ),
  product(
    "Moss & Mere",
    "Plus",
    600000,
    75000,
    200,
    "Accidental damage",
    "Personal possessions away from home",
    "Damage caused by pets",
    "Includes sudden accidental damage at home. Single items limited to £2,000 under contents cover.",
  ),
  product(
    "Brindle Oak",
    "Complete",
    1200000,
    150000,
    100,
    "Accidental damage and legal expenses",
    "Home emergency assistance",
    "Unoccupied for over 60 days",
    "Includes accidental damage at home and up to £25,000 for eligible legal disputes. Contents single item limit £4,000.",
  ),
  product(
    "Larkfield",
    "Flex",
    750000,
    100000,
    500,
    "Home emergency assistance",
    "Accidental damage",
    "Wear and tear",
    "Emergency call-outs up to £500 per incident. Single items limited to £2,500 under contents cover.",
  ),
];
export const demo: Integration = {
  quote(r) {
    return products.map((p, i) => {
      const annual =
        [155, 212, 291, 198][i] +
        Math.round((r.buildings || 0) / 5000 + (r.contents || 0) / 1000) +
        (r.claims === "None" ? 0 : 35);
      return {
        ...p,
        limits: {
          ...p.limits,
          buildings: r.buildings ? p.limits.buildings : 0,
          contents: r.contents ? p.limits.contents : 0,
        },
        annual,
        monthly: Math.round((annual * 100) / 12) / 100,
        synthetic: true,
      };
    });
  },
};
