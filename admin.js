
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {getFirestore,collection,addDoc,serverTimestamp,getDocs,query,orderBy,limit} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {firebaseConfig} from "./firebase-config.js";

const app=initializeApp(firebaseConfig);
const auth=getAuth(app);
const db=getFirestore(app);
const ADMIN_UID="2Tvm8UMytNYPVGetGRmlK9s8Atf2";
const $=s=>document.querySelector(s);

$("#login").addEventListener("submit",async e=>{
 e.preventDefault();
 $("#msg").textContent="Signing in…";
 try{
  await signInWithEmailAndPassword(auth,$("#email").value,$("#password").value);
 }catch(err){
  $("#msg").textContent="Login failed. Check credentials.";
 }
});

onAuthStateChanged(auth,async user=>{
 if(user && user.uid===ADMIN_UID){
  $("#login").hidden=true;
  $("#panel").hidden=false;
  await loadList("licenseRequests","#requests");
  await loadList("messages","#messages");
 }else{
  if(user) await signOut(auth);
  $("#login").hidden=false;
  $("#panel").hidden=true;
 }
});

$("#logout").addEventListener("click",()=>signOut(auth));

$("#songForm").addEventListener("submit",async e=>{
 e.preventDefault();
 try{
  await addDoc(collection(db,"publicSongs"),{
   title:$("#songTitle").value,
   artist:$("#songArtist").value,
   link:$("#songLink").value,
   createdAt:serverTimestamp()
  });
  $("#songForm").reset();
  alert("Song published.");
 }catch(e){
  alert("Could not publish. Check admin security rules.");
 }
});

async function loadList(col,selector){
 try{
  const snap=await getDocs(query(collection(db,col),orderBy("createdAt","desc"),limit(50)));
  const box=$(selector);
  box.textContent="";
  if(snap.empty){box.textContent="No records yet.";return;}
  snap.forEach(d=>{
   const x=d.data(),p=document.createElement("p");
   p.textContent=Object.entries(x).filter(([k])=>k!=="createdAt").map(([k,v])=>k+": "+String(v)).join(" | ");
   box.append(p);
  });
 }catch(e){
  $(selector).textContent="Access denied or no records.";
 }
}
