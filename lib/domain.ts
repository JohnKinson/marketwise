export type Customer = { id: string; consents: Consent[] };
export type Consent = { purpose: string; granted: boolean; recordedAt: string };
export type Property = {
  market?: string;
  location: string;
  type: string;
  tenure: string;
  occupancy: string;
  walls: string;
  roof: string;
};
export type ComparisonRequest = Property & {
  cover: string;
  buildings?: number;
  contents?: number;
  bedrooms: string;
  age?: string;
  claimType?: string;
  renewal?: string;
  insured: string;
  claims: string;
  excess: number;
};
export type Provider = { name: string; ownership: string };
export type Coverage = { buildings: number; contents: number; excess: number };
export type Product = {
  provider: Provider;
  plan: string;
  limits: Coverage;
  exclusion: string;
  benefit: string;
  optional: string;
  document: string;
};
export type Quote = Product & {
  annual: number;
  monthly: number;
  synthetic: boolean;
};
export interface Integration {
  quote(request: ComparisonRequest): Quote[];
}
