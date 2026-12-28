
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  limit,
  getDocs,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import {
  getStorage,
  ref,
  uploadBytes
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

import { firebaseConfig } from "./firebase-config.js";

const $ = s => document.querySelector(s);

$("#year").textContent = new Date().getFullYear();

$("#hamb").addEventListener("click", () =>
  $("#nav").classList.toggle("open")
);

document.querySelectorAll("#nav a").forEach(a =>
  a.addEventListener("click", () =>
    $("#nav").classList.remove("open")
  )
);

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);

// ADMIN CONTROLLED SETTINGS
let licencePrice = 0;
let upiId = "";

async function loadLicenceSettings() {
  try {
    const snap = await getDoc(
      doc(db, "siteSettings", "licensing")
    );

    if (!snap.exists()) throw new Error("Settings unavailable");

    const settings = snap.data();

    licencePrice = Number(settings.price);
    upiId = settings.upiId || "";

    if (!Number.isFinite(licencePrice) || licencePrice <= 0) {
      throw new Error("Invalid licence price");
    }

    $("#licencePrice").textContent =
      "₹" + licencePrice.toLocaleString("en-IN");

    $("#paymentUPI").textContent =
      upiId ? "UPI ID: " + upiId : "UPI details pending admin setup.";

  } catch (err) {
    console.error(err);
    $("#licencePrice").textContent = "Price unavailable";
    $("#paymentUPI").textContent = "Payment details not configured.";
  }
}

loadLicenceSettings();

// LICENCE APPLICATION + SCREENSHOT
const licenseForm = $("#licenseForm");

licenseForm.addEventListener("submit", async e => {
  e.preventDefault();

  const button = licenseForm.querySelector("button");
  const status = $("#licenseStatus");
  const formData = new FormData(licenseForm);

  const file = formData.get("paymentScreenshot");

  if (!licencePrice || !upiId) {
    status.textContent = "Licence payment settings are not ready.";
    return;
  }

  if (!(file instanceof File) || !file.size) {
    status.textContent = "Please upload your payment screenshot.";
    return;
  }

  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    status.textContent = "Only JPG, PNG and WEBP images are accepted.";
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    status.textContent = "Screenshot must be under 5 MB.";
    return;
  }

  button.disabled = true;
  status.textContent = "Submitting your application...";

  try {
    const application = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      song: String(formData.get("song") || "").trim(),
      type: String(formData.get("type") || "").trim(),
      link: String(formData.get("link") || "").trim(),
      purpose: String(formData.get("purpose") || "").trim(),
      transactionId: String(formData.get("transactionId") || "").trim(),
      amount: licencePrice,
      paymentStatus: "pending",
      paymentProofPath: "",
      status: "pending",
      createdAt: serverTimestamp()
    };

    const requestRef = await addDoc(
      collection(db, "licenseRequests"),
      application
    );

    const extension =
      file.type === "image/png" ? "png" :
      file.type === "image/webp" ? "webp" : "jpg";

    const path =
      "paymentProofs/" + requestRef.id + "/proof." + extension;

    const storageRef = ref(storage, path);

    await uploadBytes(storageRef, file, {
      contentType: file.type
    });

    // Store only the private storage path, not a public URL.
    const { updateDoc } = await import(
      "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js"
    );

    await updateDoc(requestRef, {
      paymentProofPath: path
    });

    licenseForm.reset();

    status.textContent =
      "Application submitted successfully! Payment verification is pending. Application ID: " +
      requestRef.id;

  } catch (err) {
    console.error(err);

    status.textContent =
      "Submission could not be completed. Please contact the administrator with your transaction details.";
  } finally {
    button.disabled = false;
  }
});

// CONTACT FORM
async function submitContact() {
  const f = $("#contactForm");

  f.addEventListener("submit", async e => {
    e.preventDefault();

    const b = f.querySelector("button");
    b.disabled = true;

    $("#contactStatus").textContent = "Sending...";

    try {
      const data = Object.fromEntries(
        new FormData(f).entries()
      );

      await addDoc(collection(db, "messages"), {
        ...data,
        status: "pending",
        createdAt: serverTimestamp()
      });

      f.reset();
      $("#contactStatus").textContent = "Message received.";

    } catch (err) {
      console.error(err);
      $("#contactStatus").textContent =
        "Could not send message. Please try again.";
    } finally {
      b.disabled = false;
    }
  });
}

submitContact();

// PUBLIC MUSIC LIBRARY
async function loadPublic() {
  try {
    const snap = await getDocs(
      query(
        collection(db, "publicSongs"),
        orderBy("createdAt", "desc"),
        limit(30)
      )
    );

    if (!snap.empty) {
      $("#songGrid").innerHTML = "";

      snap.forEach(d => {
        const x = d.data();

        const el = document.createElement("article");
        el.className = "song";

        const cover = document.createElement("div");
        cover.className = "cover";
        cover.textContent = "NM";

        const h = document.createElement("h3");
        h.textContent = x.title || "Untitled";

        const p = document.createElement("p");
        p.className = "muted";
        p.textContent = x.artist || "Nur Muhammad";

        el.append(cover, h, p);

        if (x.link) {
          const a = document.createElement("a");
          a.className = "tag";
          a.href = x.link;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = "Listen ↗";
          el.append(a);
        }

        $("#songGrid").append(el);
      });
    }
  } catch (err) {
    console.warn("Music loading failed:", err);
  }
}

loadPublic();
