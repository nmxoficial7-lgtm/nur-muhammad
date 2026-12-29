
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  limit,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

import { firebaseConfig } from "./firebase-config.js";

const $ = selector => document.querySelector(selector);

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

$("#year").textContent = new Date().getFullYear();

$("#hamb").addEventListener("click", () => {
  $("#nav").classList.toggle("open");
});

document.querySelectorAll("#nav a").forEach(link => {
  link.addEventListener("click", () => {
    $("#nav").classList.remove("open");
  });
});

// PAYMENT-FREE LICENCE APPLICATION
const licenseForm = $("#licenseForm");

licenseForm.addEventListener("submit", async event => {
  event.preventDefault();

  const button = licenseForm.querySelector("button");
  const status = $("#licenseStatus");
  const data = new FormData(licenseForm);

  button.disabled = true;
  status.textContent = "Submitting application...";

  try {
    await addDoc(collection(db, "licenseRequests"), {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      song: String(data.get("song") || "").trim(),
      type: String(data.get("type") || "").trim(),
      link: String(data.get("link") || "").trim(),
      purpose: String(data.get("purpose") || "").trim(),
      status: "pending",
      paymentStatus: "not_required",
      createdAt: serverTimestamp()
    });

    licenseForm.reset();
    status.textContent =
      "Application submitted successfully! Await admin review.";

  } catch (error) {
    console.error(error);
    status.textContent =
      "Submission failed. Please try again later.";
  } finally {
    button.disabled = false;
  }
});

// CONTACT FORM
const contactForm = $("#contactForm");

contactForm.addEventListener("submit", async event => {
  event.preventDefault();

  const button = contactForm.querySelector("button");
  const status = $("#contactStatus");
  const data = new FormData(contactForm);

  button.disabled = true;
  status.textContent = "Sending message...";

  try {
    await addDoc(collection(db, "messages"), {
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      subject: String(data.get("subject") || "").trim(),
      message: String(data.get("message") || "").trim(),
      status: "pending",
      createdAt: serverTimestamp()
    });

    contactForm.reset();
    status.textContent = "Your message has been received.";

  } catch (error) {
    console.error(error);
    status.textContent = "Message could not be sent. Try again.";
  } finally {
    button.disabled = false;
  }
});

// PUBLIC MUSIC LIBRARY
async function loadPublic() {
  const grid = $("#songGrid");

  try {
    const snapshot = await getDocs(
      query(
        collection(db, "publicSongs"),
        orderBy("createdAt", "desc"),
        limit(30)
      )
    );

    grid.replaceChildren();

    if (snapshot.empty) {
      grid.textContent = "No music has been published yet.";
      return;
    }

    snapshot.forEach(documentSnapshot => {
      const song = documentSnapshot.data();

      const article = document.createElement("article");
      article.className = "song";

      const cover = document.createElement("div");
      cover.className = "cover";
      cover.textContent = "NM";

      const title = document.createElement("h3");
      title.textContent = song.title || "Untitled";

      const artist = document.createElement("p");
      artist.className = "muted";
      artist.textContent = song.artist || "Nur Muhammad";

      article.append(cover, title, artist);

      if (song.link) {
        const link = document.createElement("a");
        link.className = "tag";
        link.href = song.link;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Listen ↗";
        article.append(link);
      }

      grid.append(article);
    });

  } catch (error) {
    console.error("Music loading failed:", error);
    grid.textContent = "Music library is temporarily unavailable.";
  }
}

loadPublic();
