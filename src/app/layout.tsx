import "~/styles/globals.css";

import React from "react";
import type { Viewport } from "next";

import { GeistSans } from "geist/font/sans";

export const metadata = {
  title: "Aergyle",
  description:
    "Explore Aergyle, master your vocations, tend your garden, and trade your discoveries in a browser idle adventure.",
  icons: [{ rel: "icon", url: "/favicon.ico" }],
  // Launched from the home screen it runs full screen, like an app.
  appleWebApp: { capable: true, title: "Aergyle", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#111B1E",
  // Lets the page draw under the notch; the shell pads with safe-area insets.
  viewportFit: "cover",
};

const RootLayout = async ({ children }: { children: React.ReactNode }) => {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable}`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
};

export default RootLayout;
