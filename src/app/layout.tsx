import * as stylex from "@stylexjs/stylex";
import type { Metadata, Viewport } from "next";
import { Geist, Newsreader } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Snowfall } from "@/components/Snowfall";
import { AUTHOR, PROFILES, SITE_DESCRIPTION, SITE_NAME, SITE_URL, X_HANDLE } from "@/lib/site";
import { themeMarker } from "@/styles/markers.stylex";
import { colors, fonts, fontSizes, lineHeights } from "@/styles/tokens.stylex";
import "./globals.css";

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const serif = Newsreader({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-newsreader",
  display: "swap",
});

const HOME_TITLE = `${SITE_NAME}, self-taught engineer`;

const THEME_BEFORE_PAINT = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: HOME_TITLE, template: `%s, ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: AUTHOR, url: SITE_URL }],
  creator: AUTHOR,
  publisher: AUTHOR,
  keywords: [
    "Tunar",
    "tunardev",
    "distributed systems",
    "databases",
    "machine learning",
    "how big tech works",
    "Instract",
    "enterprise software",
  ],
  alternates: { canonical: "/", types: { "application/rss+xml": "/feed.xml" } },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    site: X_HANDLE,
    creator: X_HANDLE,
    title: HOME_TITLE,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: { apple: "/apple-icon.png" },
  category: "technology",
  formatDetection: { telephone: false, address: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121110" },
  ],
  colorScheme: "light dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { className, ...rootProps } = stylex.props(styles.root, themeMarker);

  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${className}`}
      {...rootProps}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BEFORE_PAINT }} />
        {PROFILES.map((profile) => (
          <link key={profile} rel="me" href={profile} />
        ))}
      </head>
      <body {...stylex.props(styles.body)}>
        {children}
        <Snowfall />
        <Analytics />
      </body>
    </html>
  );
}

const styles = stylex.create({
  root: {
    color: colors.ink,
    backgroundColor: colors.paper,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: fontSizes.body,
    lineHeight: lineHeights.body,
  },
});
