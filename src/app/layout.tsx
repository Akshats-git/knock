import type { Metadata } from "next";
import { Geist, Newsreader } from "next/font/google";
import { Toaster } from "sonner";
import { landingFonts } from "@/components/brand/fonts";
import "./globals.css";

const ui = Geist({ variable: "--font-ui", subsets: ["latin"] });
const letter = Newsreader({ variable: "--font-letter", subsets: ["latin"], style: ["normal", "italic"], axes: ["opsz"] });

export const metadata: Metadata = {
  title: "Knock: write to founders who might write back",
  description: "Find founders of Indian startups you share ground with, and write each a short, true, sourced email.",
};

const themeScript = `try{var t=localStorage.getItem('knock:theme');if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${ui.variable} ${letter.variable} ${landingFonts} h-full`} suppressHydrationWarning>
      <head>
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full">
        {children}
        <Toaster position="bottom-right" toastOptions={{ className: "font-sans" }} />
      </body>
    </html>
  );
}
