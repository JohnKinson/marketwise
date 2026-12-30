import Ask from "./Ask";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/lora/wght.css";
import "@fontsource-variable/lora/wght-italic.css";
import "./style.css";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const metadata = {
  robots: { index: false, follow: false },
  title: "Marketwise Compare | Compare home insurance",
  description:
    "Explore how price, excess and cover differ across fictional UK home insurance policies. A Marketwise Compare demonstration.",
  icons: {
    icon: [16, 32, 48].map((size) => ({
      url: base + "/brand/owl-" + size + ".png",
      sizes: size + "x" + size,
      type: "image/png",
    })),
    apple: base + "/brand/apple.png?v=2",
  },
  openGraph: process.env.SITE_URL
    ? {
        images: [
          new URL(base + "/brand/social.png", process.env.SITE_URL).href,
        ],
      }
    : undefined,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body
        style={
          {
            "--brand-light": `url(${base}/brand/logo.webp)`,
            "--brand-dark": `url(${base}/brand/logo-dark.png)`,
            "--owl": `url(${base}/brand/owl.webp)`,
          } as React.CSSProperties
        }
      >
        {children}
        <Ask />
      </body>
    </html>
  );
}
