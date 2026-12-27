"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowRight, Check, ChevronDown, Heart, Minus, Plus, ShoppingBag, Sparkles, X } from "lucide-react";

const products = [
  { id: "classic", name: "Classic Choco", tag: "Favorit", price: 38000, desc: "Cokelat pekat, bagian tengahnya fudgy, pinggirannya tipis renyah.", color: "pink", emoji: "🍫", weight: "8 potong" },
  { id: "cheese", name: "Choco Cheese", tag: "Cheesy!", price: 45000, desc: "Brownies cokelat dengan swirl keju lembut yang gurih-manis.", color: "yellow", emoji: "🧀", weight: "8 potong" },
  { id: "almond", name: "Almond Hug", tag: "Crunchy", price: 48000, desc: "Taburan almond panggang untuk teman ngemil yang lebih seru.", color: "green", emoji: "🌰", weight: "8 potong" },
];
type Cart = Record<string, number>;
const rupiah = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export default function Home() {
  const [cart, setCart] = useState<Cart>({});
  const [checkout, setCheckout] = useState(false);
  const [name, setName] = useState("");
  const [delivery, setDelivery] = useState("Ambil sendiri");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState(false);
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = useMemo(() => products.reduce((sum, p) => sum + p.price * (cart[p.id] || 0), 0), [cart]);
  const change = (id: string, delta: number) => setCart(old => ({ ...old, [id]: Math.max(0, (old[id] || 0) + delta) }));
  const message = [
    "Halo Amani Cake! Aku mau pesan brownies ya 🍫", "",
    ...products.filter(p => cart[p.id]).map(p => `• ${p.name} (${p.weight}) x${cart[p.id]} — ${rupiah(p.price * cart[p.id])}`),
    "", `Total: ${rupiah(total)}`, `Nama: ${name || "(belum diisi)"}`, `Pengiriman: ${delivery}`,
    ...(delivery === "Diantar" && address ? [`Alamat: ${address}`] : []), ...(note ? [`Catatan: ${note}`] : []),
  ].join("\n");
  const waUrl = `https://wa.me/6281234567890?text=${encodeURIComponent(message)}`;

  return <main>
    <div className="announcement"><Sparkles size={14}/> Freshly baked, selalu pakai cinta <span>♡</span></div>
    <header className="nav wrap"><a className="brand" href="#home"><span className="brand-mark">a<span>•</span></span><span>amani cake<small>little bites of happiness</small></span></a><nav><a href="#menu">Menu</a><a href="#story">Cerita kami</a><a href="#faq">Info</a></nav><button className="cart-pill" onClick={() => setCheckout(true)}><ShoppingBag size={17}/> Keranjang <b>{count}</b></button></header>
    <section className="hero wrap" id="home"><div className="hero-copy"><div className="eyebrow"><span/> HOMEMADE WITH LOVE</div><h1>Brownies kecil,<br/><em>bahagia besar.</em></h1><p>Teman manis buat hari yang biasa jadi terasa spesial. Dibuat fresh dalam batch kecil, khusus buat kamu.</p><div className="hero-actions"><a className="button primary" href="#menu">Pilih brownies <ArrowRight size={17}/></a><a className="text-link" href="#story">Kenalan yuk <ArrowDown size={15}/></a></div><div className="hero-social"><div className="avatar-stack"><span>🍓</span><span>🍰</span><span>🤎</span></div><p><b>100% homemade</b><br/>dibuat segar setiap hari</p></div></div><div className="hero-art"><div className="hero-blob"></div><span className="float-heart">♡</span><span className="float-spark">✳</span><div className="cake-card"><div className="cake-photo">🍫</div><div className="cake-shadow"></div><div className="cake-caption"><span>fresh from our oven</span><b>choco brownies</b></div></div><div className="round-note">baked<br/>with ♡</div><div className="hero-sticker">GOOD<br/>MOOD<br/><span>FOOD!</span></div></div></section>
    <div className="ticker"><span>MADE WITH LOVE</span> ✳ <span>BAKED FRESH</span> ♡ <span>SHARE THE SWEETNESS</span> ✳ <span>MADE WITH LOVE</span> ♡ <span>BAKED FRESH</span></div>
    <section className="menu-section wrap" id="menu"><div className="section-heading"><div><div className="eyebrow">A LITTLE BOX OF JOY</div><h2>Menu <em>favorit</em> kamu</h2></div><p>Semua brownies dibuat fresh dan dikemas manis. Pilih rasa yang paling kamu suka!</p></div><div className="product-grid">{products.map(p=><article className={`product-card ${p.color}`} key={p.id}><div className="product-art"><span className="product-tag">{p.tag}</span><span className="product-emoji">{p.emoji}</span><button className="heart-button" aria-label="Suka"><Heart size={17}/></button><span className="art-sprinkle">✳</span></div><div className="product-info"><div className="product-title"><h3>{p.name}</h3><span>{p.weight}</span></div><p>{p.desc}</p><div className="product-bottom"><b>{rupiah(p.price)}</b>{cart[p.id] ? <div className="stepper"><button onClick={()=>change(p.id,-1)} aria-label="Kurangi"><Minus size={15}/></button><b>{cart[p.id]}</b><button onClick={()=>change(p.id,1)} aria-label="Tambah"><Plus size={15}/></button></div> : <button className="add-button" onClick={()=>change(p.id,1)}><Plus size={15}/> Tambah</button>}</div></div></article>)}</div><div className="menu-foot"><span>♡</span> Freshly baked, happy tummy <button onClick={()=>setCheckout(true)}>Lihat keranjang <ArrowRight size={15}/></button></div></section>
    <section className="story" id="story"><div className="story-inner wrap"><div className="story-art"><div className="story-circle">🍓</div><span className="story-doodle">sweet<br/>things<br/>inside!</span><span className="story-star">✳</span></div><div className="story-copy"><div className="eyebrow">A NOTE FROM AMANI</div><h2>Manisnya dibuat<br/>dengan <em>sepenuh hati.</em></h2><p>Amani Cake lahir dari dapur kecil dan kecintaan pada brownies yang chewy, rich, dan bikin senyum. Tiap box dibuat fresh dalam batch kecil—biar sampai di kamu tetap jadi momen yang spesial.</p><div className="signature">with love, <b>Amani ♡</b></div></div></div></section>
    <section className="how wrap" id="faq"><div className="eyebrow">EASY PEASY</div><h2>Pesan manisnya, <em>gampang kok.</em></h2><div className="steps"><div><span>01</span><b>Pilih brownies</b><p>Tambah rasa favoritmu ke keranjang.</p></div><div><span>02</span><b>Isi detail</b><p>Tulis nama dan pilih cara menerima.</p></div><div><span>03</span><b>Chat via WhatsApp</b><p>Detail pesanan langsung siap dikirim.</p></div></div></section>
    <footer><div className="wrap footer-inner"><a className="brand" href="#home"><span className="brand-mark">a<span>•</span></span><span>amani cake<small>little bites of happiness</small></span></a><p>Brownies yang bikin hari ikut manis ♡</p><span>© 2025 Amani Cake</span></div></footer>

    {checkout && <div className="modal-backdrop" onClick={()=>setCheckout(false)}><section className="checkout-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setCheckout(false)} aria-label="Tutup"><X/></button><div className="eyebrow">ALMOST THERE ♡</div><h2>Pesanan <em>kamu</em></h2>{count===0 ? <div className="empty-cart"><span>🧁</span><p>Keranjangmu masih kosong nih.</p><button className="button primary" onClick={()=>setCheckout(false)}>Lihat menu</button></div> : <><div className="cart-list">{products.filter(p=>cart[p.id]).map(p=><div className="cart-row" key={p.id}><span>{p.emoji}</span><div><b>{p.name}</b><small>{rupiah(p.price)} / box</small></div><div className="stepper"><button onClick={()=>change(p.id,-1)}><Minus size={14}/></button><b>{cart[p.id]}</b><button onClick={()=>change(p.id,1)}><Plus size={14}/></button></div><strong>{rupiah(p.price*cart[p.id])}</strong></div>)}</div><div className="total-row"><span>Total sementara</span><b>{rupiah(total)}</b></div><label className="form-label">Nama kamu<input value={name} onChange={e=>setName(e.target.value)} placeholder="Nama penerima"/></label><label className="form-label">Mau diterima dengan cara apa?<span className="select-wrap"><select value={delivery} onChange={e=>setDelivery(e.target.value)}><option>Ambil sendiri</option><option>Diantar</option></select><ChevronDown size={16}/></span></label>{delivery==="Diantar"&&<label className="form-label">Alamat pengantaran<textarea value={address} onChange={e=>setAddress(e.target.value)} placeholder="Nama jalan, nomor rumah, patokan..." rows={2}/></label>}<label className="form-label">Catatan kecil <span className="optional">opsional</span><input value={note} onChange={e=>setNote(e.target.value)} placeholder="Contoh: jangan pakai pita"/></label><a className="button primary wa-button" href={waUrl} target="_blank" rel="noreferrer"><span>☏</span> Lanjut pesan lewat WhatsApp <ArrowRight size={17}/></a><p className="modal-hint">Pesanan dan totalnya akan muncul di chat WhatsApp kamu.</p></>}</section></div>}
  </main>;
}
