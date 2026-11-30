import type { MetadataRoute } from "next";

// Web app manifest, so "Add to Home Screen" opens SplitSnap full-screen.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SplitSnap",
    short_name: "SplitSnap",
    description: "Snap a receipt, tap who ate what, and see exactly who owes what.",
    start_url: "/",
    display: "standalone",
    theme_color: "#eef2ff", // matches the viewport themeColor in app/layout.tsx
    background_color: "#eef2ff",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
