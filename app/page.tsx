"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CakeSlice, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { Button, InputField } from "./ui";

const menu = [
  {name:"Classic Choco", price:38000, desc:"Kulit tipis yang retak saat digigit, dengan bagian tengah yang lembap dan pekat."},
  {name:"Choco Cheese", price:45000, desc:"Keju krim yang sedikit asin berpadu dengan adonan cokelat dalam motif marmer."},
  {name:"Almond Hug", price:48000, desc:"Irisan almond panggang menambah renyah di setiap gigitan brownies cokelat."}
];
const money = (n:number) => "Rp" + n.toLocaleString("id-ID");
const shop = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim();
const ready = !!shop && /^[1-9]\d{7,14}$/.test(shop);

function Photo({index}:{index:number}) {
  return <div className={"photo p"+index} role="img" aria-label={index ? menu[index-1].name : "Tumpukan brownies cokelat dengan lapisan atas yang renyah"}/>;
}

export default function Home(){
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = hero.current;
    if (!node) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const paint = () => {
      frame = 0;
      const offset = motion.matches ? 0 : Math.min(node.offsetHeight, Math.max(0, window.scrollY));
      node.style.setProperty("--travel", offset + "px");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  const [qty,setQty] = useState([0,0,0]);
  const [delivery,setDelivery] = useState(false);
  const [draft,setDraft] = useState("");
  const count = qty.reduce((a,b)=>a+b,0);
  const total = menu.reduce((s,p,i)=>s+p.price*qty[i],0);
  function change(i:number,d:number){
    setDraft("");
    setQty(old=>old.map((n,j)=>i===j ? Math.max(0,n+d) : n));
  }
  function quantity(i:number){
    const name = menu[i].name;
    return qty[i] ? <div className="step">
      <Button size="small" variant="subtle" aria-label={"Kurangi "+name} onClick={()=>change(i,-1)}><Minus size={15}/></Button>
      <output>{qty[i]}</output>
      <Button size="small" variant="subtle" aria-label={"Tambah "+name} onClick={()=>change(i,1)}><Plus size={15}/></Button>
    </div> : <Button variant="subtle" onClick={()=>change(i,1)} aria-label={"Tambah "+name}>Tambah <Plus size={16}/></Button>;
  }
  function order(form:HTMLFormElement){
    const data = new FormData(form);
    const field = (key:string)=>String(data.get(key)??"").trim();
    const text = [
      "Halo Amani Pastry, saya mau pesan", "",
      ...menu.flatMap((p,i)=>qty[i] ? [qty[i]+" × "+p.name+" — "+money(qty[i]*p.price)] : []),
      "", "Total brownies: "+money(total), "Nama: "+field("nama"), "WhatsApp: "+field("hp"),
      delivery ? "Diantar ke: "+field("alamat") : "Ambil sendiri",
      field("catatan") && "Catatan: "+field("catatan"),
      "Mohon konfirmasi total"+(delivery?" termasuk ongkir":"")+" dan kirim QRIS. Terima kasih!"
    ].filter(Boolean).join("\n");
    setDraft(text);
    if(ready) window.open("https://wa.me/"+shop+"?text="+encodeURIComponent(text),"_blank","noopener,noreferrer");
  }
  const open = ()=>dialog.current?.showModal();
  return <>
    <div className="splash" aria-hidden="true"><CakeSlice size={80} strokeWidth={1.45} fill="#f4c9b8"/></div>
    <main id="atas">
      <section className="hero" ref={hero}>
        <header>
          <a className="logo" href="#atas">Amani Pastry</a>
          <nav aria-label="Navigasi utama">
            <a href="#menu">Menu</a>
            <a href="#info">Cara pesan</a>
            <Button variant="subtle" className="bag" onClick={open} aria-label={`Keranjang, ${count} kotak`}>
              <ShoppingBag size={19}/>{count > 0 && count}
            </Button>
          </nav>
        </header>
        <div className="intro">
          <h1>Amani Pastry</h1>
          <p>Brownies rumahan dengan cokelat pekat, bagian tengah yang lembut, dan pinggiran renyah.</p>
        </div>
        <a className="showcase" href="#menu" aria-label="Pilih brownies dari menu">
          <span/><span/><span/>
        </a>
      </section>
      <section id="menu" aria-labelledby="menu-title">
        <h2 id="menu-title">Tiga rasa brownies<br/>dari dapur Amani</h2>

        <div className="flavours">
          {menu.map((p,i)=>
            <article key={p.name}>
              <div className="description">
                <h3>{p.name}</h3>
                <p>{p.desc}</p>
                <div className="line"><strong>{money(p.price)}</strong>{quantity(i)}</div>
              </div>
              <div className={"cutout flavour-"+i} role="img" aria-label={p.name}/>
              {i===1 && <div className="cutout bites" aria-hidden="true"/>}
            </article>
          )}
        </div>
      </section>
      <section id="info"><h2>Cara pesan</h2><div>
        <details open><summary>Bagaimana cara memesan?</summary><p>Tambahkan brownies ke keranjang, isi data penerima, lalu kirim ringkasan pesanan lewat WhatsApp.</p></details>
        <details><summary>Bisa diantar?</summary><p>Pilih Diantar dan isi alamat. Kami konfirmasi jangkauan, ongkir, dan waktu pengantaran lewat WhatsApp. Kamu juga bisa ambil sendiri.</p></details>
        <details><summary>Kapan saya bayar?</summary><p>Tunggu konfirmasi pesanan dan total akhir dari kami. Kode QRIS akan kami kirim lewat WhatsApp.</p></details>
      </div></section>
    </main>
    <footer><a className="logo" href="#atas">Amani Pastry</a><a href="#atas">Kembali ke atas ↑</a></footer>
    {count>0 && <Button className="floating" onClick={open}>{count} kotak · {money(total)} <ShoppingBag size={18}/></Button>}
    <dialog ref={dialog} aria-labelledby="title" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="sheet">
        <div className="line"><h2 id="title">Keranjang</h2><Button variant="subtle" aria-label="Tutup" onClick={()=>dialog.current?.close()}><X/></Button></div>
        {!count ? <><p>Belum ada brownies di keranjang.</p><a className="cta" href="#menu" onClick={()=>dialog.current?.close()}>Lihat menu</a></> :
        <form onChange={()=>setDraft("")} onSubmit={e=>{e.preventDefault();order(e.currentTarget)}}>
          {menu.map((p,i)=>qty[i]>0 && <div className="item" key={p.name}><Photo index={i+1}/><div>{p.name}<br/><small>{money(qty[i]*p.price)}</small></div>{quantity(i)}</div>)}
          <div className="line"><strong>Total brownies</strong><strong>{money(total)}</strong></div>
          <InputField label="Nama penerima" name="nama" autoComplete="name" required pattern=".*\S.*"/>
          <InputField label="Nomor WhatsApp" type="tel" name="hp" autoComplete="tel" required pattern="[+]?[0-9]{8,15}" placeholder="08…"/>
          <label>Cara menerima<select value={delivery?"Diantar":"Ambil sendiri"} onChange={e=>setDelivery(e.target.value==="Diantar")}><option>Ambil sendiri</option><option>Diantar</option></select></label>
          {delivery && <InputField label="Alamat lengkap" name="alamat" required pattern=".*\S.*" description="Ongkir dikonfirmasi lewat WhatsApp."/>}
          <InputField label="Catatan (opsional)" name="catatan"/>
          <Button type="submit">{ready?"Lanjut ke WhatsApp":"Pratinjau pesan WhatsApp"} <ArrowUpRight size={18}/></Button>
          {draft && <label>{ready?"Ringkasan pesanan":"Demo · Pesan belum dikirim"}<textarea readOnly rows={9} value={draft} onFocus={e=>e.target.select()}/></label>}
        </form>}
      </div>
    </dialog>
  </>;
}
