"use client";
import {useEffect,useState} from "react";
import {CakeSlice,CalendarDays,ExternalLink,ArrowUp,Plus,LogOut} from "lucide-react";
import {art,initial,localKey,theme,today,valid,type Catalog,type Campaign,type Product} from "../catalog";
import "./admin.css";

type Mode="loading"|"login"|"local"|"live";
export default function Admin(){
  const [mode,setMode]=useState<Mode>("loading");
  const [key,setKey]=useState("");
  const [catalog,set]=useState<Catalog>(initial);
  const [tab,select]=useState<"products"|"events">("products");
  const [id,edit]=useState("");
  const [dirty,mark]=useState(false);
  const [busy,lock]=useState(false);
  const [notice,say]=useState("");
  const [date,choose]=useState("");
  const products=tab==="products";
  const rows=products?catalog.products:catalog.events;
  const row=rows.find(r=>r.id===id);
  const preview=theme(catalog.events,date);
  useEffect(()=>{
    choose(today());
    fetch("/api/catalog",{cache:"no-store"}).then(r=>r.json()).then(data=>{
      if(!data.local){setMode("login");return}
      setMode("local");
      try{const saved=JSON.parse(localStorage.getItem(localKey)||"null");if(valid(saved))set(saved)}catch{}
    }).catch(()=>{setMode("login");say("Tidak dapat menghubungi server.")});
  },[]);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true};
    window.addEventListener("beforeunload",warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[dirty]);
  function change(list:(Product|Campaign)[]){
    set({...catalog,[tab]:list} as Catalog);mark(true);say("");
  }
  function patch(fields:Partial<Product & Campaign>){
    change(rows.map(r=>r.id===id?{...r,...fields}:r));
  }
  function add(){
    const base={id:crypto.randomUUID(),name:"",english:"",active:false};
    change([...rows,products?{...base,price:0,desc:"",image:"0"}:
      {...base,start:today(),end:today(),annual:false,color:"#932a34"}]);
    edit(base.id);
  }
  async function save(login=false){
    if(!login&&!valid(catalog)){say("Periksa semua isian. Isi nama, harga positif dan deskripsi. Event perlu dua judul dan tanggal yang valid.");return}
    lock(true);say("");
    try{
      if(mode==="local"){
        localStorage.setItem(localKey,JSON.stringify(catalog));
        say("Disimpan di browser ini. Buka toko untuk melihat hasilnya.");
      }else{
        const r=await fetch("/api/catalog",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},
          body:JSON.stringify(login?{action:"read"}:{action:"save",catalog})});
        if(!r.ok){say(r.status===409?"Versi lain sudah terbit. Muat ulang sebelum mengedit lagi.":r.status===401?"Kunci admin salah.":"Gagal terhubung. Periksa konfigurasi server dan isian.");return}
        set(await r.json());setMode("live");say(login?"":"Perubahan sudah diterbitkan.");
      }
      mark(false);
    }catch{say("Gagal menyimpan. Cek koneksi atau izin penyimpanan browser.")}finally{lock(false)}
  }
  if(mode==="loading"||mode==="login")return <main className="cms login">
    <form onSubmit={e=>{e.preventDefault();save(true)}}>
      <h1>Amani Pastry</h1>
      {mode==="loading"?<p>Memuat…</p>:<><label>Kunci admin<input type="password" autoComplete="current-password" value={key} onChange={e=>setKey(e.target.value)} required/></label>
      <button disabled={busy}>Masuk</button><p role="alert">{notice}</p></>}
    </form></main>;
  return <main className="cms">
    <aside><strong>Amani Pastry</strong>
      <button aria-pressed={products} onClick={()=>{select("products");edit("")}}><CakeSlice/>Menu</button>
      <button aria-pressed={!products} onClick={()=>{select("events");edit("")}}><CalendarDays/>Event</button>
      <a href="/" target="_blank" rel="noreferrer">Lihat toko <ExternalLink size={16}/></a>
      {mode==="live"&&<button disabled={dirty||busy} onClick={()=>{setKey("");set(initial);edit("");setMode("login");say("")}}><LogOut/>Keluar</button>}
    </aside>
    <div className="workspace">
      {mode==="local"&&<p className="notice">Mode lokal. Perubahan hanya terlihat di browser ini. Hubungkan Redis dan kunci admin untuk menerbitkan ke toko.</p>}
      <div className="bar"><h1>{products?"Menu brownies":"Jadwal event"}</h1>
        <button onClick={add} disabled={busy}><Plus size={18}/>Tambah {products?"menu":"event"}</button></div>
      {!products&&<div className="preview" style={{backgroundColor:preview?.color||"#ae1d1b"}}>
        <label>Pratinjau tanggal (WIB)<input type="date" value={date} onChange={e=>choose(e.target.value)}/></label>
        <strong>{preview?.name||"Tema standar"}</strong></div>}
      {!products&&<p>Event aktif paling atas yang sesuai tanggal akan tampil. Gunakan panah untuk menaikkan prioritas.</p>}
      <fieldset disabled={busy}>
        {rows.map((item,i)=><div className="record" key={item.id}>
          <button className="entry" aria-expanded={id===item.id} onClick={()=>edit(id===item.id?"":item.id)}>
            <span className="thumb" style={"image" in item?art(item.image):{background:item.color}}/>
            <span><b>{item.name||"Tanpa nama"}</b>
            <small>{"price" in item?"Rp"+item.price.toLocaleString("id-ID"):item.annual?item.start.slice(5)+" → "+item.end.slice(5)+" · Tahunan":item.start+" → "+item.end}</small></span>
            <small>{item.active?"Aktif":"Nonaktif"}</small>
          </button>
          {i>0&&<button className="move" aria-label={"Naikkan "+item.name} onClick={()=>{const list=[...rows];list.splice(i,1);list.splice(i-1,0,item);change(list)}}><ArrowUp size={18}/></button>}
          {row&&item.id===id&&<div className="editor">
            <label>Nama<input maxLength={60} value={row.name} onChange={e=>patch({name:e.target.value})}/></label>
            {"price" in row?<><label>Harga per kotak (Rp)<input type="number" min="1" value={row.price||""} onChange={e=>patch({price:Number(e.target.value)})}/></label>
            <label>Deskripsi Indonesia<textarea maxLength={400} value={row.desc} onChange={e=>patch({desc:e.target.value})}/></label>
            <label>Deskripsi Inggris (opsional)<textarea maxLength={400} value={row.english} onChange={e=>patch({english:e.target.value})}/></label>
            <label>Foto<select value={row.image.length===1?row.image:"url"} onChange={e=>patch({image:e.target.value==="url"?"https://":e.target.value})}>
              <option value="0">Cokelat</option><option value="1">Keju</option><option value="2">Almond</option><option value="url">URL gambar</option></select></label>
            {row.image.length!==1&&<label>URL foto HTTPS<input value={row.image} onChange={e=>patch({image:e.target.value})}/></label>}</>:
            <><label>Judul Inggris<input maxLength={60} value={row.english} onChange={e=>patch({english:e.target.value})}/></label>
            <label>Mulai<input type="date" value={row.start} onChange={e=>patch({start:e.target.value})}/></label>
            <label>Sampai dengan<input type="date" value={row.end} onChange={e=>patch({end:e.target.value})}/></label>
            <label>Warna latar<input type="color" value={row.color} onChange={e=>patch({color:e.target.value})}/></label>
            <label><input type="checkbox" checked={row.annual} onChange={e=>patch({annual:e.target.checked})}/> Ulangi tiap tahun</label></>}
            <label><input type="checkbox" checked={row.active} onChange={e=>patch({active:e.target.checked})}/> Aktif di toko</label>
            <button className="remove" onClick={()=>{if(confirm("Hapus dari daftar? Perubahan berlaku setelah disimpan.")){change(rows.filter(r=>r.id!==id));edit("")}}}>Hapus</button>
          </div>}
        </div>)}
      </fieldset>
      <div className="save"><span role="status">{notice||(dirty?"Belum disimpan":"")}</span><button disabled={busy||!dirty} onClick={()=>save()}>{busy?"Menyimpan…":mode==="local"?"Simpan lokal":"Terbitkan"}</button></div>
    </div>
  </main>
}
