"use client";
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
    <ol>{steps.map(([title,body],i)=>
      <li key={i}>
        <div className={"person person-"+i} aria-hidden="true"/>
        <section>
          <h2><span>{i+1}</span>{title}</h2>
          <p>{body}</p>
        </section>
        {i<steps.length-1 && <><svg className="trail" aria-hidden="true" viewBox="0 0 180 86" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 6C39 74 112 63 95 30C80 4 32 80 171 75M154 61L172 75L152 84"/>
        </svg>
        <svg className="down-trail" aria-hidden="true" viewBox="0 0 100 124" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M25 4C83 13 88 62 53 61C22 60 41 25 60 52C70 67 57 98 38 116M34 93Q35 108 37 118L60 110"/>
        </svg></>}
      </li>)}</ol>
    <a className="cta" href="/#menu">{t("Pilih brownies","Choose brownies")}<svg aria-hidden="true" width="52" height="26" viewBox="0 0 52 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 18Q19 7 48 13M36 3L49 13L35 23"/></svg></a>
  </main>
}
