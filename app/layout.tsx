import type { Metadata } from "next";
import "./globals.css";
import { Fredoka, Bodoni_Moda, Plus_Jakarta_Sans } from "next/font/google";
const brand = Fredoka({subsets:["latin"],weight:"700",variable:"--brand",display:"swap"});
const jakarta = Plus_Jakarta_Sans({subsets:["latin"],variable:"--jakarta",display:"swap"});
const bodoni = Bodoni_Moda({subsets:["latin"],weight:"500",variable:"--bodoni",display:"swap"});
import { PastryProvider, Splash } from "./pastry";

export const metadata: Metadata = {
  title: "Amani Pastry",
  openGraph: { title: "Amani Pastry" },
  twitter: { title: "Amani Pastry" },
  description: "Brownies homemade lembut dan fudgy dari Amani Pastry. Pilih favoritmu dan pesan lewat WhatsApp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id" className={`${jakarta.variable} ${bodoni.variable} ${brand.variable}`}><body><PastryProvider><Splash/>{children}</PastryProvider></body></html>;
}
