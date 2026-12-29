import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource-variable/lora/wght.css";
import "@fontsource-variable/lora/wght-italic.css";
import "./style.css";
export const metadata = {
  title: "Marketwise. | Compare home insurance",
  description:
    "Explore how price, excess and cover differ across fictional UK home insurance policies. A Marketwise demonstration.",
  icons: { icon: "/brand/icon.svg", apple: "/brand/apple.png" },
  openGraph: process.env.SITE_URL
    ? { images: [new URL("/brand/social.png", process.env.SITE_URL).href] }
    : undefined,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>{children}</body>
    </html>
  );
}
