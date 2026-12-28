import type { Metadata } from "next";
import "./globals.css";
import { PastryProvider, Splash } from "./pastry";

export const metadata: Metadata = {
  title: "Amani Pastry — brownies kecil, bahagia besar",
  description: "Brownies homemade lembut dan fudgy dari Amani Pastry. Pilih favoritmu dan pesan lewat WhatsApp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><PastryProvider><Splash/>{children}</PastryProvider></body></html>;
}
