"use client";

import { preload } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useLanguage, Language } from "./pastry";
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
  preload("/menu-v2.webp",{as:"image",fetchPriority:"high"});
  const {en,t} = useLanguage();
  const [motionOn,setMotionOn] = useState(false);
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = hero.current;
    if (!node) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const menuNode = document.getElementById("menu")!;
    const desktop = window.matchMedia("(min-width:761px)");
    const layers = node.querySelectorAll<HTMLElement>(".intro,.showcase span");
    let height = node.offsetHeight;
    let last = -1;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const offset = motion.matches && !motionOn ? 0 : Math.min(height, Math.max(0, window.scrollY));
      if(offset === last) return;
      last = offset;
      const progress = offset / Math.max(1,height);
      if(desktop.matches){
        const rates = [-.46,-.21,-.36,-.12];
        layers.forEach((layer,i)=>{
          layer.style.translate = "0 " + (offset * rates[i]) + "px";
        });
        node.style.setProperty("--travel","0px");
      } else {
        layers.forEach(layer=>layer.style.removeProperty("translate"));
        node.style.setProperty("--travel", offset + "px");
      }
      node.style.setProperty("--blur", Math.min(progress * 14, 8) + "px");
      menuNode.style.setProperty("--lift", -Math.sin(progress * Math.PI) * Math.min(115,height * .18) + "px");
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const resize = () => {height=node.offsetHeight;last=-1;schedule()};
    paint();
    window.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", resize);
    motion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", schedule);
    };
  }, [motionOn]);
  const dialog = useRef<HTMLDialogElement>(null);
  const [qty,setQty] = useState([0,0,0]);
  useEffect(()=>{
    try {
      const saved = JSON.parse(sessionStorage.getItem("amani-cart") || "null");
      if(Array.isArray(saved) && saved.length===menu.length && saved.every(n=>Number.isSafeInteger(n)&&n>=0)) setQty(saved);
    } catch {}
  },[]);
  const [delivery,setDelivery] = useState(false);
  const [draft,setDraft] = useState("");
  useEffect(()=>setDraft(""),[en]);
  const count = qty.reduce((a,b)=>a+b,0);
  const total = menu.reduce((s,p,i)=>s+p.price*qty[i],0);
  function change(i:number,d:number){
    setDraft("");
    const next = qty.map((n,j)=>i===j ? Math.max(0,n+d) : n);
    setQty(next);
    try {sessionStorage.setItem("amani-cart", JSON.stringify(next))} catch {}
  }
  function quantity(i:number){
    const name = menu[i].name;
    return qty[i] ? <div className="step">
      <Button size="small" variant="subtle" aria-label={t("Kurangi ","Remove ")+name} onClick={()=>change(i,-1)}><Minus size={15}/></Button>
      <output>{qty[i]}</output>
      <Button size="small" variant="subtle" aria-label={t("Tambah ","Add ")+name} onClick={()=>change(i,1)}><Plus size={15}/></Button>
    </div> : <Button variant="subtle" onClick={()=>change(i,1)} aria-label={t("Tambah ","Add ")+name}>{t("Tambah ","Add ")}<Plus size={16}/></Button>;
  }
  function order(form:HTMLFormElement){
    const data = new FormData(form);
    const field = (key:string)=>String(data.get(key)??"").trim();
    const text = en ? [
      "Hello Amani Pastry, I would like to order",
      ...menu.flatMap((p,i)=>qty[i] ? [qty[i]+" × "+p.name+" — "+money(qty[i]*p.price)] : []),
      "Subtotal: "+money(total), "Name: "+field("nama"), "WhatsApp: "+field("hp"),
      delivery ? "Deliver to: "+field("alamat") : "Pickup",
      field("catatan") && "Note: "+field("catatan"),
      delivery ? "Please confirm the total including delivery and send the QRIS code." : "Please confirm the total and send the QRIS code."
    ].filter(Boolean).join("\n") : [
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

    <main id="atas">
      <section className={motionOn?"hero motion-on":"hero"} ref={hero}>
        <header>
          <a className="logo" href="#atas">Amani Pastry</a>
          <nav aria-label={t("Navigasi utama","Main navigation")}>
            <a href="#menu">Menu</a>
            <a href="/cara-pesan">{t("Cara pesan","How to order")}</a>
            <Language/>
            <button className="motion-toggle" aria-pressed={motionOn} onClick={()=>setMotionOn(!motionOn)}>{motionOn?t("Matikan gerak","Motion off"):t("Aktifkan gerak","Motion on")}</button>
            <Button variant="subtle" className="bag" onClick={open} aria-label={t(`Keranjang, ${count} kotak`, `Cart, ${count}`)}>
              <ShoppingBag size={19}/>{count > 0 && count}
            </Button>
          </nav>
        </header>
        <div className="intro">
          <h1>Amani Pastry</h1>
          <p>{t("Brownies rumahan dengan cokelat pekat, bagian tengah yang lembut, dan pinggiran renyah.","Homemade brownies with rich chocolate, soft centres and crisp edges.")}</p>
        </div>
        <a className="showcase" href="#menu" aria-label={t("Pilih brownies dari menu","Choose brownies from the menu")}>
          <span/><span/><span/>
        </a>
      </section>
      <section id="menu" aria-labelledby="menu-title">
        <h2 id="menu-title">{t("Tiga rasa brownies","Three brownie flavours")}<br/>{t("dari dapur Amani","from Amani’s kitchen")}</h2>

        <div className="flavours">
          {menu.map((p,i)=>
            <article key={p.name}>
              <div className="description">
                <h3>{p.name}</h3>
                <p>{en ? ["A delicate crackly crust with a rich, fudgy centre.","Lightly salted cream cheese swirled through dark chocolate.","Toasted almond slices add crunch to every bite."][i] : p.desc}</p>
                <div className="line"><strong>{money(p.price)}</strong>{quantity(i)}</div>
              </div>
              <div className={"cutout flavour-"+i} role="img" aria-label={p.name}/>
              {i===1 && <div className="cutout bites" aria-hidden="true"/>}
            </article>
          )}
        </div>
      </section>
      <section className="guideLink"><a href="/cara-pesan">{t("Cara pesan","How to order")}<svg aria-hidden="true" width="52" height="26" viewBox="0 0 52 26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 18Q19 7 48 13M36 3L49 13L35 23"/></svg></a></section>
    </main>
    <footer><a className="logo" href="#atas">Amani Pastry</a><a href="#atas">{t("Kembali ke atas ↑","Back to top ↑")}</a></footer>
    {count>0 && <Button className="floating" onClick={open}>{count} {en ? (count===1?"box":"boxes") : "kotak"} · {money(total)} <ShoppingBag size={18}/></Button>}
    <dialog ref={dialog} aria-labelledby="title" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="sheet">
        <div className="line"><h2 id="title">{t("Keranjang","Cart")}</h2><Button variant="subtle" aria-label={t("Tutup","Close")} onClick={()=>dialog.current?.close()}><X/></Button></div>
        {!count ? <><p>{t("Belum ada brownies di keranjang.","Your cart is empty.")}</p><a className="cta" href="#menu" onClick={()=>dialog.current?.close()}>{t("Lihat menu","View menu")}</a></> :
        <form onChange={()=>setDraft("")} onSubmit={e=>{e.preventDefault();order(e.currentTarget)}}>
          {menu.map((p,i)=>qty[i]>0 && <div className="item" key={p.name}><Photo index={i+1}/><div>{p.name}<br/><small>{money(qty[i]*p.price)}</small></div>{quantity(i)}</div>)}
          <div className="line"><strong>{t("Total brownies","Subtotal")}</strong><strong>{money(total)}</strong></div>
          <InputField label={t("Nama penerima","Recipient name")} name="nama" autoComplete="name" required pattern=".*\S.*"/>
          <InputField label={t("Nomor WhatsApp","WhatsApp number")} type="tel" name="hp" autoComplete="tel" required pattern="[+]?[0-9]{8,15}" placeholder="08…"/>
          <label>{t("Cara menerima","Order method")}<select value={delivery?"delivery":"pickup"} onChange={e=>setDelivery(e.target.value==="delivery")}><option value="pickup">{t("Ambil sendiri","Pickup")}</option><option value="delivery">{t("Diantar","Delivery")}</option></select></label>
          {delivery && <InputField label={t("Alamat lengkap","Delivery address")} name="alamat" required pattern=".*\S.*" description={t("Ongkir dikonfirmasi lewat WhatsApp.","Delivery fees are confirmed on WhatsApp.")}/>}
          <InputField label={t("Catatan (opsional)","Notes (optional)")} name="catatan"/>
          <Button type="submit">{ready?t("Lanjut ke WhatsApp","Continue to WhatsApp"):t("Pratinjau pesan WhatsApp","Preview WhatsApp message")} <ArrowUpRight size={18}/></Button>
          {draft && <label>{ready?t("Ringkasan pesanan","Order summary"):t("Demo · Pesan belum dikirim","Demo · Message not sent")}<textarea readOnly rows={9} value={draft} onFocus={e=>e.target.select()}/></label>}
        </form>}
      </div>
    </dialog>
  </>;
}
