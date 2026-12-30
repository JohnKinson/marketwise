import Link from "next/link";
export const metadata = { title: "Home insurance guides | Marketwise" };
const guides = [
  [
    "buildings",
    "Buildings or contents?",
    "Imagine turning your home upside down. Things that would fall out, such as a sofa or a laptop, usually count as contents. The roof, walls and fitted kitchen usually come under buildings cover.",
    "If you rent, check what your landlord insures. If you own a flat, the freeholder may already arrange buildings insurance.",
  ],
  [
    "value",
    "What would it cost to start again?",
    "A home’s sale price includes the land. Rebuilding costs can include demolition, professional fees and materials. Look for a reinstatement figure in a recent survey and check when it was calculated.",
    "For contents, go room by room. Include clothing, kitchenware and smaller items. Check individual limits for valuables such as jewellery.",
  ],
  [
    "excess",
    "How much would you pay on a claim?",
    "On a covered £900 repair with a £250 total excess, you would typically pay £250 and the insurer would pay £650. Check whether compulsory and voluntary excesses add together.",
    "Some claims, including subsidence and escape of water, may have a higher excess. Look for these exceptions in the policy schedule.",
  ],
];
export default function Guides() {
  return (
    <main className="journey">
      <div className="wrap">
        <Link href="/">← Marketwise home</Link>
        <h1>Home insurance guides</h1>
        <p>
          Three things to check before comparing policies. These examples are
          general information only.
        </p>
        {guides.map(([id, title, a, b]) => (
          <section key={id} id={id}>
            <h2>{title}</h2>
            <p>{a}</p>
            <p>{b}</p>
          </section>
        ))}
        <Link className="cta" href="/">
          Back to Marketwise
        </Link>
      </div>
    </main>
  );
}
