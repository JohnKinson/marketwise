import { lessons, slug } from "../../lib/topics";
import Link from "next/link";
export const metadata = { title: "Comparison guides | Marketwise Compare" };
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
        <Link href="/">← Marketwise Compare home</Link>
        <h1>Comparison guides</h1>
        <div className="directory">
          {lessons.map((l) => (
            <Link key={l.title} href={"/" + slug(l.title) + "/"}>
              {l.title} →
            </Link>
          ))}
        </div>
        <h2>UK home insurance</h2>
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
        {[
          [
            "How do single-item limits work?",
            "A policy with £40,000 of contents cover may have a £1,000 limit per item. A £1,600 watch could leave a £600 gap before any excess. Check whether it needs listing separately.",
          ],
          [
            "What if my home is empty?",
            "Check how the policy defines an unoccupied home. A long trip or renovation can trigger special conditions. Ask about inspections, heating and water shut-off before you leave.",
          ],
          [
            "What should I check at renewal?",
            "Compare cover limits, excesses, exclusions and total annual costs. Check the renewal date and any automatic payment arrangements before switching.",
          ],
        ].map(([q, a]) => (
          <section key={q}>
            <h2>{q}</h2>
            <p>{a}</p>
          </section>
        ))}
        <Link className="cta" href="/">
          Back to Marketwise Compare
        </Link>
      </div>
    </main>
  );
}
