"use client";
import { CakeSlice, Bike, MessageCircleHeart, QrCode } from "lucide-react";
import { Language, useLanguage } from "../pastry";

export default function Guide(){
  const {t}=useLanguage();
  const steps=[
    [t("Pilih rasa","Choose your flavours"),t("Tekan Tambah di menu. Atur jumlah kotak dengan tombol + dan −.","Tap Add on the menu. Use + and − to adjust your boxes.")],
    [t("Ambil atau diantar?","Pickup or delivery?"),t("Buka keranjang, isi nama dan nomor WhatsApp. Tambahkan alamat kalau mau diantar.","Open your cart and enter your name and WhatsApp number. Add an address for delivery.")],
    [t("Kirim pesanan","Send your order"),t("Periksa ringkasannya, lalu tekan Kirim di WhatsApp. Kami akan mengonfirmasi waktu dan ongkir jika ada.","Review the summary and press Send in WhatsApp. We’ll confirm timing and any delivery fee.")],
    [t("Bayar lewat QRIS","Pay with QRIS"),t("Tunggu total akhir dan kode QRIS dari kami di WhatsApp sebelum membayar.","Wait for the final total and QRIS code from us on WhatsApp before paying.")]
  ];
  return <main className="guide">
    <header><a className="logo" href="/">Amani Pastry</a><nav><a href="/#menu">Menu</a><Language/></nav></header>
    <h1>{t("Cara pesan","How to order")}</h1>
    <ol>{[CakeSlice,Bike,MessageCircleHeart,QrCode].map((Icon,i)=>
      <li key={i}><div><Icon size={38} strokeWidth={1.6}/><b>{i+1}</b></div>
        <section><h2>{steps[i][0]}</h2><p>{steps[i][1]}</p></section></li>)}</ol>
    <a className="cta" href="/#menu">{t("Pilih brownies","Choose brownies")} →</a>
  </main>
}
