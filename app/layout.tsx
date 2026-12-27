import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amani Cake — brownies kecil, bahagia besar",
  description: "Brownies homemade lembut dan fudgy dari Amani Cake. Pilih favoritmu dan pesan lewat WhatsApp.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
