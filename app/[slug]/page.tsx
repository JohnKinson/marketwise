import Link from "next/link";
import { notFound } from "next/navigation";
import { company, lessons, slug } from "../../lib/topics";
import Explorer from "../Explorer";
const titles = [...lessons.map((l) => l.title), ...Object.keys(company)];
export const generateStaticParams = () =>
  titles.map((title) => ({ slug: slug(title) }));
export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };
async function titleFor({ params }: Props) {
  const id = (await params).slug;
  return titles.find((t) => slug(t) === id) || notFound();
}
export async function generateMetadata(props: Props) {
  const title = await titleFor(props);
  return {
    title: title + " | Marketwise Compare",
    description:
      lessons.find((l) => l.title === title)?.intro || company[title][0][1],
  };
}
export default async function Topic(props: Props) {
  const title = await titleFor(props);
  const lesson = lessons.find((l) => l.title === title);
  return (
    <main className="journey reading">
      <div className="wrap">
        <div className="booknav">
          <Link href="/">← Marketwise Compare home</Link>
          <Link href="/guides/">All guides</Link>
        </div>
        <p className="eyebrow">
          {lesson ? "Interactive guide" : "Marketwise Compare · TELOS"}
        </p>
        <h1>{title}</h1>
        {lesson ? (
          <>
            <p>{lesson.intro}</p>
            <p className="notice">
              Fictional examples only · No live offers or personal advice
            </p>
            <Explorer lesson={lesson} />
            <h2>Before you choose</h2>
          </>
        ) : (
          <p className="notice">Prototype · Draft information pending review</p>
        )}
        {(lesson?.checks || company[title]).map(([question, answer]) => (
          <div className="note" key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
        {["Contact", "Accessibility"].includes(title) && (
          <p>
            <a
              href={`https://github.com/JohnKinson/${process.env.NEXT_PUBLIC_BASE_PATH?.slice(1) || "marketwisecompare"}/issues`}
            >
              Public feedback tracker ↗
            </a>
          </p>
        )}
        {title === "Regulatory information" && (
          <p>
            <a href="https://register.fca.org.uk/">
              FCA Financial Services Register ↗
            </a>
          </p>
        )}
        <div className="booknav">
          <Link href="/">Back to home</Link>
          <Link href="/guides/">Explore more guides →</Link>
        </div>
      </div>
    </main>
  );
}
