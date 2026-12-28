import {timingSafeEqual,createHash} from "node:crypto";
import {initial,valid,type Catalog} from "../../catalog";

const url=process.env.UPSTASH_REDIS_REST_URL;
const token=process.env.UPSTASH_REDIS_REST_TOKEN;
const secret=process.env.AMANI_ADMIN_KEY;
const key="amani:catalog:v1";
const reply=(value:unknown,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"no-store"}});
async function redis(...command:string[]){
  const response=await fetch(url!,{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(command),cache:"no-store",signal:AbortSignal.timeout(4000)});
  const data=await response.json();
  if(!response.ok||data.error)throw Error("Storage unavailable");
  return data.result;
}
async function read():Promise<Catalog>{
  const raw=await redis("GET",key);
  const catalog=raw===null?initial:JSON.parse(raw);
  if(!valid(catalog))throw Error("Invalid catalog");
  return catalog;
}
export async function GET(){
  if(!url&&!token)return reply({local:true});
  if(!url||!token)return reply({},503);
  try{
    const data=await read();
    return reply({...data,products:data.products.filter(p=>p.active),events:data.events.filter(e=>e.active)});
  }catch{return reply({},503)}
}
const digest=(v:string)=>createHash("sha256").update(v).digest();
export async function POST(req:Request){
  if(!url||!token||!secret||secret.length<32)return reply({},503);
  if(!timingSafeEqual(digest(req.headers.get("authorization")||""),digest("Bearer "+secret)))return reply({},401);
  if(!req.headers.get("content-type")?.startsWith("application/json"))return reply({},415);
  const body=await req.json().catch(()=>null);
  if(!body)return reply({},400);
  if(body.action==="read"){
    try{return reply(await read())}catch{return reply({},503)}
  }
  const data:Catalog=body.catalog;
  if(body.action!=="save"||!valid(data)||JSON.stringify(data).length>200000)return reply({},400);
  const next={...data,version:data.version+1};
  try{
    const result=await redis("EVAL",`
      local old=redis.call("GET",KEYS[1])
      local version=old and cjson.decode(old).version or 0
      if version~=tonumber(ARGV[1]) then return 0 end
      redis.call("SET",KEYS[1],ARGV[2])
      return 1`,"1",key,String(data.version),JSON.stringify(next));
    return result===1?reply(next):reply({},409);
  }catch{return reply({},503)}
}
