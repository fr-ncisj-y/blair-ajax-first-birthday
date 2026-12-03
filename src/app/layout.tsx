import type { Metadata, Viewport } from "next";
import {
  Cinzel,
  IM_Fell_English,
  Jost,
  La_Belle_Aurore,
  WindSong,
} from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

const imFellEnglish = IM_Fell_English({
  variable: "--font-map-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

const windSong = WindSong({
  variable: "--font-wild-script",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

const laBelleAurore = La_Belle_Aurore({
  variable: "--font-handwriting",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const jost = Jost({
  variable: "--font-sans-clean",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Wild One — Blair Ajax's 1st Birthday Invitation",
  description: "Please join us to celebrate Blair Ajax's 1st Birthday.",
  appleWebApp: {
    capable: true,
    title: "Wild One — Blair Ajax",
    statusBarStyle: "black-translucent",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "msapplication-navbutton-color": "#293b26",
  },
  openGraph: {
    title: "Wild One — Blair Ajax's 1st Birthday",
    description: "Please join us to celebrate Blair Ajax turning one.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#293b26",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cinzel.variable} ${imFellEnglish.variable} ${windSong.variable} ${laBelleAurore.variable} ${jost.variable} h-full antialiased`}
    >
      <body className="min-h-full w-full overflow-hidden font-sans">
        {children}
      </body>
    </html>
  );
}
