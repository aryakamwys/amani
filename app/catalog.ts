export type Product = {id:string;name:string;price:number;desc:string;english:string;image:string;active:boolean};
export type Campaign = {id:string;name:string;english:string;start:string;end:string;annual:boolean;active:boolean;color:string};
export type Catalog = {version:number;products:Product[];events:Campaign[]};

const original = [
  {name:"Classic Choco", price:38000, desc:"Kulit tipis yang retak saat digigit, dengan bagian tengah yang lembap dan pekat."},
  {name:"Choco Cheese", price:45000, desc:"Keju krim yang sedikit asin berpadu dengan adonan cokelat dalam motif marmer."},
  {name:"Almond Hug", price:48000, desc:"Irisan almond panggang menambah renyah di setiap gigitan brownies cokelat."}
];
const descriptions = ["A delicate crackly crust with a rich, fudgy centre.","Lightly salted cream cheese swirled through dark chocolate.","Toasted almond slices add crunch to every bite."];
export const initial:Catalog = {
  version:0,
  products:original.map((p,i)=>({...p,id:"original"+i,image:String(i),english:descriptions[i],active:true})),
  events:[
    ["Natal","Christmas","2026-12-15","2026-12-26","#184c38"],
    ["Tahun Baru","New Year","2026-12-27","2027-01-03","#292349"],
    ["Imlek","Lunar New Year","2027-01-30","2027-02-07","#98151b"],
    ["Valentine","Valentine’s Day","2027-02-10","2027-02-14","#9e3256"],
    ["Lebaran","Eid al-Fitr","2027-03-01","2027-03-12","#07534a"],
    ["Paskah","Easter","2027-03-23","2027-03-28","#68487e"],
    ["Idul Adha","Eid al-Adha","2027-05-14","2027-05-18","#315c36"],
    ["Kemerdekaan RI","Independence Day","2027-08-14","2027-08-17","#bd1924"],
    ["Halloween","Halloween","2027-10-25","2027-10-31","#813715"],
    ["Hari Ibu","Mother’s Day","2027-12-20","2027-12-22","#96334b"]
  ].map(([name,english,start,end,color],i)=>({id:"event"+i,name,english,start,end,color,annual:![2,4,5,6].includes(i),active:i<5||i===7}))
};
export function today(){
  return new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
}
export function theme(events:Campaign[],date:string){
  return events.find(e=>{
    if(!e.active) return false;
    if(!e.annual) return date>=e.start && date<=e.end;
    const d=date.slice(5),a=e.start.slice(5),b=e.end.slice(5);
    return a<=b ? d>=a && d<=b : d>=a || d<=b;
  });
}
export const localKey="amani-local-catalog";
export function valid(data:Catalog){
  const str=(v:string,max:number)=>typeof v==="string" && v.length<=max;
  const required=(v:string,max:number)=>str(v,max)&&!!v.trim();
  const photo=(v:string)=>{try{return /^[012]$/.test(v)||new URL(v).protocol==="https:"}catch{return false}};
  const day=(v:string)=>typeof v==="string" && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
  if(!data || !Number.isSafeInteger(data.version)||!Array.isArray(data.products)||!Array.isArray(data.events))return false;
  const all=[...data.products,...data.events];
  return all.length<=150 && new Set(all.map(x=>x?.id)).size===all.length &&
    all.every(x=>x && required(x.id,64)&&typeof x.active==="boolean" && required(x.name,60)) &&
    data.products.every(p=>Number.isSafeInteger(p.price)&&p.price>0&&p.price<=100000000 &&
      required(p.desc,400)&&str(p.english,400)&&str(p.image,1024)&&photo(p.image)&&/^(?:[012]|https:\/\/[^\s"'()\\]+)$/.test(p.image)) &&
    data.events.every(e=>required(e.english,60)&&day(e.start)&&day(e.end)&&typeof e.annual==="boolean" &&
      (e.annual||e.end>=e.start)&&/^#[a-f0-9]{6}$/i.test(e.color));
}
export function art(image:string){
  return image.length===1 ? {backgroundImage:"url(/menu-v2.webp)",backgroundSize:"200% 200%",backgroundPosition:["0 0","100% 0","100% 100%"][Number(image)]} :
    {backgroundImage:'url("'+image+'")',backgroundSize:"contain",backgroundPosition:"center",backgroundRepeat:"no-repeat"};
}
