
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  getDocs,
  query,
  orderBy,
  limit
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import {firebaseConfig} from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ADMIN_UID = "2Tvm8UMytNYPVGetGRmlK9s8Atf2";
const $ = s => document.querySelector(s);

$("#login").addEventListener("submit", async e => {
  e.preventDefault();
  $("#msg").textContent = "Signing in...";

  try {
    await signInWithEmailAndPassword(
      auth,
      $("#email").value,
      $("#password").value
    );
  } catch (err) {
    $("#msg").textContent = "Login failed. Check credentials.";
  }
});

onAuthStateChanged(auth, async user => {
  if (user && user.uid === ADMIN_UID) {
    $("#login").hidden = true;
    $("#panel").hidden = false;

    await loadList("licenseRequests", "#requests");
    await loadList("messages", "#messages");
    await loadList("certificates", "#certificates");
  } else {
    if (user) await signOut(auth);
    $("#login").hidden = false;
    $("#panel").hidden = true;
  }
});

$("#logout").addEventListener("click", () => signOut(auth));

$("#songForm").addEventListener("submit", async e => {
  e.preventDefault();

  try {
    await addDoc(collection(db, "publicSongs"), {
      title: $("#songTitle").value.trim(),
      artist: $("#songArtist").value.trim(),
      link: $("#songLink").value.trim(),
      createdAt: serverTimestamp()
    });

    $("#songForm").reset();
    alert("Song published.");
  } catch (err) {
    alert("Could not publish. Check security rules.");
  }
});

$("#certificateForm").addEventListener("submit", async e => {
  e.preventDefault();

  const form = $("#certificateForm");
  const button = form.querySelector("button");

  // Open the PDF tab immediately, before any await.
  const w = window.open("about:blank", "_blank");

  if (!w) {
    $("#certStatus").textContent =
      "Popup blocked. Allow pop-ups for this website and try again.";
    return;
  }

  button.disabled = true;
  $("#certStatus").textContent = "Generating certificate...";

  try {
    const name = $("#certName").value.trim();
    const song = $("#certSong").value.trim();
    const type = $("#certType").value.trim();
    const project = $("#certProject").value.trim();
    const validity = $("#certValidity").value;

    if (!$("#rightsApproved").checked) {
      throw new Error("Rights approval is required.");
    }

    const ref = await addDoc(collection(db, "certificates"), {
      holder: name,
      song,
      permission: type,
      project,
      validity,
      issuer: "Nur Muhammad Official",
      status: "issued",
      createdAt: serverTimestamp()
    });

    const certId = "NM-" + ref.id.toUpperCase();
    const date = new Date().toLocaleDateString("en-IN");

    const safe = s => String(s).replace(/[&<>"']/g, c => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[c]));

    w.document.open();
    w.document.write(`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Music License Certificate - ${safe(certId)}</title>
<style>
*{box-sizing:border-box}
body{
  font-family:Georgia,serif;
  background:#eee;
  padding:25px;
  color:#171717;
}
.paper{
  background:white;
  border:10px double #b38a35;
  padding:45px;
  text-align:center;
  max-width:850px;
  margin:auto;
  min-height:550px;
}
h1{color:#9b762d;font-size:34px}
h2{font-size:25px}
.gold{color:#9b762d}
.id{
  margin-top:30px;
  padding:12px;
  border:1px solid #b38a35;
}
.small{font-size:13px;color:#555;margin-top:25px}
.download{
  display:block;
  margin:20px auto;
  padding:12px 25px;
  background:#9b762d;
  color:white;
  border:0;
  border-radius:5px;
  font-size:16px;
}
@media print{
  body{background:white;padding:0}
  .paper{max-width:none;min-height:100vh}
  .download{display:none}
}
</style>
</head>
<body>
<button class="download" onclick="window.print()">Download / Save as PDF</button>
<div class="paper">
<p class="gold">NUR MUSIC PRODUCTION PRESENTS</p>
<h1>MUSIC LICENSE CERTIFICATE</h1>
<p>This certificate confirms that permission has been granted to</p>
<h2>${safe(name)}</h2>
<p>for the approved use of the following music:</p>
<h2 class="gold">${safe(song)}</h2>
<p><b>Permission:</b> ${safe(type)}</p>
<p><b>Project / Platform:</b> ${safe(project || "As approved")}</p>
<p><b>Issue date:</b> ${safe(date)}</p>
<p><b>Valid until:</b> ${safe(validity)}</p>
<div class="id">
<b>Certificate ID</b><br>${safe(certId)}
</div>
<p class="small">
Issued by Nur Muhammad Official. Valid only for the approved
use and rights stated in the license agreement.
</p>
</div>
</body>
</html>`);
    w.document.close();

    $("#certStatus").textContent = "Certificate created: " + certId;
    form.reset();

    await loadList("certificates", "#certificates");

  } catch (err) {
    w.close();
    $("#certStatus").textContent =
      err.message || "Certificate could not be generated.";
  } finally {
    button.disabled = false;
  }
});

async function loadList(col, selector) {
  try {
    const snap = await getDocs(
      query(
        collection(db, col),
        orderBy("createdAt", "desc"),
        limit(50)
      )
    );

    const box = $(selector);
    box.textContent = "";

    if (snap.empty) {
      box.textContent = "No records yet.";
      return;
    }

    snap.forEach(d => {
      const x = d.data();
      const p = document.createElement("p");

      p.textContent = Object.entries(x)
        .filter(([k]) => k !== "createdAt")
        .map(([k, v]) => k + ": " + String(v))
        .join(" | ");

      box.append(p);
    });

  } catch (err) {
    $(selector).textContent =
      "Could not load records. Check Firestore rules.";
  }
}
