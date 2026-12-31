// GB single-rate products. Rates are in pence, including VAT.
export type Tariff = {
  code: string;
  name: string;
  short: string;
  source: string;
  date: string;
  terms: string;
  kind: "fixed" | "variable" | "custom";
  // Unit price, daily standing charge, optional exit fee.
  electric: number[];
  gas: number[];
};
export type TariffFilter = "all" | "fixed" | "variable" | "free";
export type Usage = { electricity: number; gas?: number };

// Supplier rates can include six decimal places after VAT.
const scale = 1_000_000;
function pence(value: bigint) {
  return Number((value + BigInt(scale / 2)) / BigInt(scale));
}
function charge(rate: number[], kwh: number) {
  if (!Number.isInteger(kwh) || kwh < 0 || kwh > 999999)
    throw new RangeError("Invalid annual usage");
  const [unit, day] = rate;
  if (![unit, day].every((v) => Number.isFinite(v) && v >= 0 && v < 10000))
    throw new RangeError("Invalid tariff rate");
  return {
    units: BigInt(Math.round(unit * scale)) * BigInt(kwh),
    standing: BigInt(Math.round(day * scale)) * BigInt(365),
  };
}

export function compareEnergy(
  tariffs: Tariff[],
  usage: Usage | null,
  filter: TariffFilter = "all",
) {
  const dual = usage?.gas !== undefined;
  return tariffs
    .filter((t) => {
      if (filter === "free")
        return t.electric[2] === 0 && (!dual || t.gas[2] === 0);
      return filter === "all" || t.kind === filter;
    })
    .map((t) => {
      if (!usage) return { ...t, price: null };
      const power = charge(t.electric, usage.electricity);
      const gas =
        usage.gas === undefined
          ? { units: BigInt(0), standing: BigInt(0) }
          : charge(t.gas, usage.gas);
      const units = power.units + gas.units;
      const standing = power.standing + gas.standing;
      // Round once at the annual total and reconcile the two displayed components.
      const annual = pence(units + standing);
      const standingPence = pence(standing);
      return {
        ...t,
        price: {
          annual,
          standing: standingPence,
          usage: annual - standingPence,
        },
      };
    })
    .sort(
      (a, b) =>
        (a.price?.annual ?? 0) - (b.price?.annual ?? 0) ||
        a.code.localeCompare(b.code),
    );
}
