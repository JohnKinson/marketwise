import help from "./help.json";
// Multinomial naive Bayes with equal priors and additive smoothing.
const tokens = (s: string) => s.toLowerCase().match(/[a-z]+/g) || [];
const samples = help.map(([title, examples]) =>
  tokens(title + " " + examples).filter(
    (w) =>
      ![
        "what",
        "does",
        "mean",
        "is",
        "an",
        "how",
        "do",
        "i",
        "a",
        "can",
        "this",
        "or",
        "if",
        "much",
      ].includes(w),
  ),
);
const vocabulary = new Set(samples.flat());
export function match(question: string) {
  if (
    /recommend|best|should i|cheapest|which.*choose|my claim|am i covered/i.test(
      question,
    )
  )
    return -2;
  if (
    /how much contents|contents (cover )?(amount|value)|value of (my )?contents/i.test(
      question,
    )
  )
    return 9;
  const words = [...new Set(tokens(question).filter((w) => vocabulary.has(w)))];
  if (!words.length) return -1;
  const scores = samples
    .map((row, index) => ({
      index,
      score: words.reduce(
        (s, w) =>
          s +
          Math.log(
            (row.filter((x) => x === w).length + 0.25) /
              (row.length + vocabulary.size * 0.25),
          ),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
  return scores[0].score - scores[1].score < 0.35 ? -1 : scores[0].index;
}
