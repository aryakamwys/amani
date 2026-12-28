"use client";

import { preload } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Minus, Plus, ShoppingBag, X } from "lucide-react";
import { useLanguage, Language } from "./pastry";
import { Button, InputField } from "./ui";

import {art,initial,localKey,theme,today,valid,type Catalog} from "./catalog";

async function loadCatalog(){
  const r=await fetch("/api/catalog",{cache:"no-store"});
  if(!r.ok) throw Error();
  let data=await r.json();
  if(data.local){
    data=initial;
    try{const local=JSON.parse(localStorage.getItem(localKey)||"null"); if(valid(local))data=local}catch{}
  }
  if(!valid(data))throw Error();
  return data as Catalog;
}
const money = (n:number) => "Rp" + n.toLocaleString("id-ID");
const shop = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/[+()\s-]/g,"").replace(/^0/,"62");
const recipient = /^[1-9]\d{7,14}$/.test(shop) ? shop : "";

export default function Home(){
  preload("/menu-v2.webp",{as:"image",fetchPriority:"high"});
  const {en,t} = useLanguage();
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = hero.current;
    if (!node) return;
    const menuNode = document.getElementById("menu")!;
    const desktop = window.matchMedia("(min-width:761px)");
    const layers = node.querySelectorAll<HTMLElement>(".intro,.showcase span");
    let height = node.offsetHeight;
    let last = -1;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const offset = Math.min(height, Math.max(0, window.scrollY));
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
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
    };
  }, []);
  const dialog = useRef<HTMLDialogElement>(null);
  const [catalog,setCatalog]=useState(initial);
  const [status,setStatus]=useState("loading");
  const [date,setDate]=useState("");
  const [basket,setBasket]=useState<Record<string,number>>({});
  const menu=catalog.products.filter(p=>p.active);
  const event=theme(catalog.events,date);
  const qty=menu.map(p=>Number.isSafeInteger(basket[p.id])?Math.max(0,basket[p.id]):0);
  useEffect(()=>{
    let live=true;
    try{setBasket(JSON.parse(sessionStorage.getItem("amani-basket")||"{}")||{})}catch{}
    const update=()=>{
      setDate(today());
      loadCatalog().then(data=>{if(live){setCatalog(data);setStatus("ready")}}).catch(()=>{if(live)setStatus("offline")});
    };
    update();
    const clock=setInterval(()=>setDate(today()),30000);
    window.addEventListener("focus",update);
    return ()=>{live=false;clearInterval(clock);window.removeEventListener("focus",update)};
  },[]);
  const [delivery,setDelivery] = useState(false);
  const count = qty.reduce((a,b)=>a+b,0);
  const total = menu.reduce((s,p,i)=>s+p.price*qty[i],0);
  function change(i:number,d:number){
    const next={...basket,[menu[i].id]:Math.max(0,qty[i]+d)};
    setBasket(next);
    try {sessionStorage.setItem("amani-basket", JSON.stringify(next))} catch {}
  }
  function quantity(i:number){
    const name = menu[i].name;
    if(status==="offline"||status==="loading")return <small>{status==="loading"?"…":t("Tidak tersedia","Unavailable")}</small>;
    return qty[i] ? <div className="step">
      <Button size="small" variant="subtle" aria-label={t("Kurangi ","Remove ")+name} onClick={()=>change(i,-1)}><Minus size={15}/></Button>
      <output>{qty[i]}</output>
      <Button size="small" variant="subtle" aria-label={t("Tambah ","Add ")+name} onClick={()=>change(i,1)}><Plus size={15}/></Button>
    </div> : <Button variant="subtle" onClick={()=>change(i,1)} aria-label={t("Tambah ","Add ")+name}>{t("Tambah ","Add ")}<Plus size={16}/></Button>;
  }
  async function order(form:HTMLFormElement){
    setStatus("checking");
    try{
      const fresh=await loadCatalog();
      if(JSON.stringify(fresh.products)!==JSON.stringify(catalog.products)){
        setCatalog(fresh);setStatus("changed");return;
      }
      setStatus("ready");
    }catch{setStatus("offline");return}
    const data = new FormData(form);
    const field = (key:string)=>String(data.get(key)??"").trim();
    const items = menu.filter((_,i)=>qty[i]>0);
    const lines = items.map((product,index)=>{
      const amount = qty[menu.indexOf(product)];
      return (index+1)+". "+product.name+" × "+amount+" ("+money(amount*product.price)+")";
    });
    const text = [
      t("Halo Amani Pastry, saya mau pesan brownies.","Hi Amani Pastry, I'd like to order brownies."),
      "",
      ...lines,
      "",
      "*"+t("Total brownies","Brownie subtotal")+": "+money(total)+"*",
      "",
      t("Nama: ","Name: ")+field("nama"),
      "WhatsApp: "+field("hp"),
      delivery ? t("Alamat pengiriman: ","Delivery address: ")+field("alamat") : t("Ambil sendiri","Pickup"),
      ...(field("catatan") ? [t("Catatan: ","Note: ")+field("catatan")] : []),
      "",
      delivery
        ? t("Boleh konfirmasi total termasuk ongkir dan kirim QRIS? Terima kasih.","Please confirm the total with delivery and send the QRIS code. Thank you.")
        : t("Boleh kirim QRIS untuk pembayaran? Terima kasih.","Please send the QRIS code for payment. Thank you.")
    ].join("\n");
    window.location.assign("https://wa.me/"+recipient+"?text="+encodeURIComponent(text));
  }
  const open = ()=>dialog.current?.showModal();
  return <>

    <main id="atas">
      <section className="hero" ref={hero} style={{backgroundColor:event?.color}}>
        <header>
          <a className="logo" href="#atas">Amani Pastry</a>
          <nav aria-label={t("Navigasi utama","Main navigation")}>
            <a href="#menu">Menu</a>
            <a href="/cara-pesan">{t("Cara pesan","How to order")}</a>
            <Language/>
            <Button variant="subtle" className="bag" onClick={open} aria-label={t(`Keranjang, ${count} kotak`, `Cart, ${count}`)}>
              <ShoppingBag size={19}/>{count > 0 && count}
            </Button>
          </nav>
        </header>
        <div className="intro">
          <h1>Amani Pastry</h1>
          {event && <div className="season">{en?event.english:event.name}</div>}
          {!event && <p>{t("Brownies rumahan dengan cokelat pekat, bagian tengah yang lembut, dan pinggiran renyah.","Homemade brownies with rich chocolate, soft centres and crisp edges.")}</p>}
        </div>
        <a className="showcase" href="#menu" aria-label={t("Pilih brownies dari menu","Choose brownies from the menu")}>
          <span/><span/><span/>
        </a>
      </section>
      <section id="menu" aria-labelledby="menu-title">
        <h2 id="menu-title">{t("Pilihan brownies","Brownie selection")}<br/>{t("dari dapur Amani","from Amani’s kitchen")}</h2>

        {!menu.length&&<p style={{textAlign:"center"}}>{status==="offline"?t("Menu belum tersedia. Muat ulang halaman.","Menu unavailable. Reload this page."):t("Menu sedang disiapkan.","Our menu is being prepared.")}</p>}
        <div className="flavours" aria-busy={status==="loading"}>
          {menu.map((p,i)=>
            <article key={p.id}>
              <div className="description">
                <h3>{p.name}</h3>
                <p>{en && p.english ? p.english : p.desc}</p>
                <div className="line"><strong>{money(p.price)}</strong>{quantity(i)}</div>
              </div>
              <div style={art(p.image)} className={"cutout flavour-"+(i===1?1:i%2===0&&i>0?2:0)} role="img" aria-label={p.name}/>
              {i===1 && <div className="cutout bites" style={p.image==="1"?undefined:art(p.image)} aria-hidden="true"/>}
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
        <form onSubmit={e=>{e.preventDefault();order(e.currentTarget)}}>
          {menu.map((p,i)=>qty[i]>0 && <div className="item" key={p.id}><div className="photo" style={art(p.image)}/><div>{p.name}<br/><small>{money(qty[i]*p.price)}</small></div>{quantity(i)}</div>)}
          <div className="line"><strong>{t("Total brownies","Subtotal")}</strong><strong>{money(total)}</strong></div>
          <InputField label={t("Nama penerima","Recipient name")} name="nama" autoComplete="name" required pattern=".*\S.*"/>
          <InputField label={t("Nomor WhatsApp","WhatsApp number")} type="tel" name="hp" autoComplete="tel" required pattern="[+]?[0-9]{8,15}" placeholder="08…"/>
          <label>{t("Cara menerima","Order method")}<select value={delivery?"delivery":"pickup"} onChange={e=>setDelivery(e.target.value==="delivery")}><option value="pickup">{t("Ambil sendiri","Pickup")}</option><option value="delivery">{t("Diantar","Delivery")}</option></select></label>
          {delivery && <InputField label={t("Alamat lengkap","Delivery address")} name="alamat" required pattern=".*\S.*" description={t("Ongkir dikonfirmasi lewat WhatsApp.","Delivery fees are confirmed on WhatsApp.")}/>}
          <InputField label={t("Catatan (opsional)","Notes (optional)")} name="catatan"/>
          {status==="changed"&&<p role="alert">{t("Menu berubah. Periksa kembali total sebelum melanjutkan.","Menu updated. Review your total before continuing.")}</p>}
          {status==="offline"&&<p role="alert">{t("Harga belum bisa diperiksa. Coba lagi.","Unable to check prices. Try again.")}</p>}
          <Button disabled={status==="checking"||status==="loading"} type="submit">{t("Lanjut ke WhatsApp","Continue to WhatsApp")} <ArrowUpRight size={18}/></Button>
        </form>}
      </div>
    </dialog>
  </>;
}
