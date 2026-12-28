"use client";
import {createContext,useContext,useEffect,useState, type ReactNode} from "react";

const Locale = createContext({en:false,t:(id:string,_english:string)=>id,toggle:()=>{}});
export function PastryProvider({children}:{children:ReactNode}){
  const [en,setEn]=useState(false);
  useEffect(()=>{try{setEn(localStorage.getItem("amani-lang")==="en")}catch{}},[]);
  useEffect(()=>{
    document.documentElement.lang=en?"en":"id";
    document.title=en?"Amani Pastry — Homemade brownies":"Amani Pastry — Brownies rumahan";
  },[en]);
  function toggle(){
    try{localStorage.setItem("amani-lang",en?"id":"en")}catch{}
    setEn(!en);
  }
  return <Locale.Provider value={{en,t:(id,english)=>en?english:id,toggle}}>{children}</Locale.Provider>;
}
export const useLanguage=()=>useContext(Locale);
export function Language(){
  const {en,toggle}=useLanguage();
  return <button className="language" onClick={toggle} aria-label={en?"Ganti ke Bahasa Indonesia":"Switch to English"}>
    <b className={en?"":"active"}>ID</b> / <b className={en?"active":""}>EN</b>
  </button>
}
export function Splash(){
  const [phase,setPhase] = useState("waiting");
  useEffect(()=>{
    setPhase("playing");
    const exit = window.setTimeout(()=>setPhase("leaving"),2300);
    const remove = window.setTimeout(()=>setPhase("done"),2750);
    return ()=>{ window.clearTimeout(exit); window.clearTimeout(remove); };
  },[]);
  if(phase==="done") return null;
  return <div className={"splash "+phase} role="status">
    <div className="splash-brownie" aria-hidden="true"/>
    <span>Loading<i>.</i><i>.</i><i>.</i></span>
  </div>
}
