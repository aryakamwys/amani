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
    <svg viewBox="0 0 96 96" width="108" height="108" aria-hidden="true"><g stroke="#f8d7b7" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
  <g className="layer"><path fill="#844031" d="M12 55h72v17Q47 87 12 72Z"/><path fill="#ffd3a4" d="M12 53q36-13 72 0v7q-36 13-72 0Z"/></g>
  <g className="layer"><path fill="#a9533f" d="M12 36h72v17q-36 14-72 0Z"/><path fill="#fff0d2" d="M12 36c0-16 72-16 72 0v9q-6 9-13 0c-6 0-3 12-12 12s-5-11-14-10q-9 7-15-1c-9-5-7 11-18 1Z"/></g>
  <g className="layer"><path fill="none" d="M48 21Q48 9 60 6"/><circle fill="#df3735" cx="47" cy="24" r="10"/><path stroke="#fff2d9" d="M42 23l2-3"/></g>
</g></svg>
    <strong>Amani Pastry</strong>
    <span>Loading<i>.</i><i>.</i><i>.</i></span>
  </div>
}
