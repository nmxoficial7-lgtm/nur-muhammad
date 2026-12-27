import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
const $=s=>document.querySelector(s);
$("#year").textContent=new Date().getFullYear();
$("#hamb").addEventListener("click",()=>$("#nav").classList.toggle("open"));
document.querySelectorAll("#nav a").forEach(a=>a.addEventListener("click",()=>$("#nav").classList.remove("open")));
let db=null;
try{if(firebaseConfig.apiKey!=="PASTE_API_KEY"){const app=initializeApp(firebaseConfig);db=getFirestore(app);}}catch(e){console.warn("Firebase setup pending",e);}
async function submit(formId,collectionName,statusId){const f=$(formId);f.addEventListener("submit",async e=>{e.preventDefault();const b=f.querySelector("button");b.disabled=true;$(statusId).textContent="Sending…";try{if(!db)throw new Error("Website setup is not complete yet. Please try again later.");const data=Object.fromEntries(new FormData(f).entries());await addDoc(collection(db,collectionName),{...data,status:"pending",createdAt:serverTimestamp()});f.reset();$(statusId).textContent="Request received. It is pending admin review."; }catch(err){$(statusId).textContent=err.message||"Could not send. Please try again."; }finally{b.disabled=false;}});}
submit("#licenseForm","licenseRequests","#licenseStatus");submit("#contactForm","messages","#contactStatus");
async function loadPublic(){if(!db)return;try{const snap=await getDocs(query(collection(db,"publicSongs"),orderBy("createdAt","desc"),limit(30)));if(!snap.empty){$("#songGrid").innerHTML="";snap.forEach(d=>{const x=d.data();const el=document.createElement("article");el.className="song";const cover=document.createElement("div");cover.className="cover";cover.textContent="NM";const h=document.createElement("h3");h.textContent=x.title||"Untitled";const p=document.createElement("p");p.className="muted";p.textContent=x.artist||"Nur Muhammad";el.append(cover,h,p);if(x.link){const a=document.createElement("a");a.className="tag";a.href=x.link;a.target="_blank";a.rel="noopener";a.textContent="Listen ↗";el.append(a);}$("#songGrid").append(el);});}}catch(e){console.warn(e)}}
loadPublic();