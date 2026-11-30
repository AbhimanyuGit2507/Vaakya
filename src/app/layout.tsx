import type { Metadata, Viewport } from "next";
import {
  Fredoka,
  Nunito,
  Noto_Sans_Devanagari,
  Noto_Sans_Bengali,
  Noto_Sans_Telugu,
  Noto_Sans_Kannada,
  Noto_Sans_Tamil,
  Noto_Sans_Malayalam,
} from "next/font/google";
import "./globals.css";

const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-body",
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-devanagari",
  display: "swap",
});

const notoBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

const notoTelugu = Noto_Sans_Telugu({
  subsets: ["telugu", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-telugu",
  display: "swap",
});

const notoKannada = Noto_Sans_Kannada({
  subsets: ["kannada", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-kannada",
  display: "swap",
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ["tamil", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-tamil",
  display: "swap",
});

const notoMalayalam = Noto_Sans_Malayalam({
  subsets: ["malayalam", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-malayalam",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vaakya — Voice-First Bilingual Coach for India",
  description:
    "Speak English, Hindi, Bengali, Marathi, Telugu & Tamil with zero fear. Voice-first spoken language coaching with Mitthu across Sarvam AI, Groq, Gemini, Edge Neural TTS, and real-time voice delivery analysis.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFDF7",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fredoka.variable} ${nunito.variable} ${notoDevanagari.variable} ${notoBengali.variable} ${notoTelugu.variable} ${notoKannada.variable} ${notoTamil.variable} ${notoMalayalam.variable}`}
    >
      <body className="bg-[#FFFDF7] text-[#0F3D3A] font-body antialiased selection:bg-[#DCFCE7] selection:text-[#0F3D3A]">
        {children}
      </body>
    </html>
  );
}
