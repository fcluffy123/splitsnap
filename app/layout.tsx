import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "SplitSnap — split the bill fairly";
const description = "Snap a receipt, tap who ate what, and see exactly who owes what.";

// Absolute base for the Open Graph / Twitter image URLs. Set
// NEXT_PUBLIC_SITE_URL to the production URL (e.g. https://splitsnap.vercel.app);
// on Vercel it falls back to the project's production domain.
function siteUrl(): URL {
  const fromEnv =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "");
  try {
    return new URL(fromEnv || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title,
  description,
  applicationName: "SplitSnap",
  appleWebApp: { capable: true, title: "SplitSnap", statusBarStyle: "default" },
  openGraph: {
    title,
    description,
    type: "website",
    siteName: "SplitSnap",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // lets the bottom bar pad for the iPhone home indicator
  themeColor: "#eef2ff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // page.tsx switches lang to "vi" on the client when Vietnamese is chosen.
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
