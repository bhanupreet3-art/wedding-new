import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  deleteDoc,
  doc,
  setDoc,
  onSnapshot,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDsatUwENFhtpcQdHm4fHTGvYTGVRAZ1Xk",
  authDomain: "bhanu-garvi-wedding.firebaseapp.com",
  projectId: "bhanu-garvi-wedding",
  storageBucket: "bhanu-garvi-wedding.firebasestorage.app",
  messagingSenderId: "1098278558358",
  appId: "1:1098278558358:web:f6b8d8ca971768c63a40b7",
  measurementId: "G-X5S9316WML"
};

const ADMIN_PIN = "5238";
const DEFAULT_SETTINGS = {
  liveUpdate: "Welcome to #GarBha — celebrating Bhanupreet & Garvita on April 3–4, 2027 in Gurugram.",
  youtubeUrl: "",
  day1Gallery: "https://site.fotoowl.ai/pww3iq/gallery/407510?share_key=545051",
  day2Gallery: "https://site.fotoowl.ai/33c7bw/gallery/407511?share_key=987759"
};

let db = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (err) {
  console.warn("Firebase initialization fallback active:", err);
}

// State
let soundEnabled = false;
let currentTrackFile = "main.mp3";
let currentTrackLabel = "Main Theme";
let rsvpCache = [];
let blessingsCache = [];

const audioEl = document.getElementById("wedding-audio");
const audioToggleBtn = document.getElementById("audio-toggle-btn");
const audioStatusText = document.getElementById("audio-status-text");

function highlightActiveCard(trackFile) {
  document.querySelectorAll(".event-card").forEach((card) => {
    card.classList.toggle("active-track", card.dataset.audio === trackFile);
  });
}

function playTrack(trackFile, label) {
  currentTrackFile = trackFile || "main.mp3";
  currentTrackLabel = label || "Main Theme";
  highlightActiveCard(currentTrackFile);

  if (!soundEnabled) {
    audioStatusText.textContent = "Sound Off";
    audioToggleBtn.classList.remove("playing");
    return;
  }

  const encodedSrc = encodeURI(currentTrackFile);
  if (audioEl.getAttribute("src") !== encodedSrc) {
    audioEl.src = encodedSrc;
  }

  audioEl.play().then(() => {
    audioToggleBtn.classList.add("playing");
    audioStatusText.textContent = currentTrackLabel;
  }).catch(() => {
    audioStatusText.textContent = currentTrackLabel;
  });
}

function setSoundEnabled(enabled) {
  soundEnabled = enabled;
  if (!soundEnabled) {
    audioEl.pause();
    audioToggleBtn.classList.remove("playing");
    audioStatusText.textContent = "Sound Off";
  } else {
    playTrack(currentTrackFile, currentTrackLabel);
  }
}

audioToggleBtn.addEventListener("click", () => {
  setSoundEnabled(!soundEnabled);
});

// Entry Gate
const entryGate = document.getElementById("entry-gate");
document.getElementById("enter-site-btn").addEventListener("click", () => {
  entryGate.classList.add("hidden");
  setSoundEnabled(true);
});

// Switch music automatically as guests explore or interact with functions
document.querySelectorAll(".event-card").forEach((card) => {
  const track = card.dataset.audio;
  const label = card.dataset.label;
  card.addEventListener("pointerdown", () => {
    if (track) playTrack(track, label);
  });
});

// Countdown to Saturday, April 3, 2027 at 1:00 PM IST (+05:30)
const weddingTargetMs = new Date("2027-04-03T13:00:00+05:30").getTime();

function updateCountdown() {
  const now = Date.now();
  const diff = Math.max(0, weddingTargetMs - now);

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  document.getElementById("cd-days").textContent = String(days).padStart(3, "0");
  document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
  document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Scratch-to-Reveal Cards (Sagan, Mehndi, Gharoli, Haldi)
function initScratchStages() {
  document.querySelectorAll(".scratch-stage").forEach((stage) => {
    const beforeSrc = stage.dataset.before;
    const canvas = stage.querySelector(".scratch-canvas");
    const hint = stage.querySelector(".stage-overlay-hint");
    const card = stage.closest(".event-card");
    const statusEl = card.querySelector("[data-status]");
    const resetBtn = card.querySelector("[data-reset-scratch]");
    const ctx = canvas.getContext("2d");

    let isDrawing = false;
    let revealed = false;

    const img = new Image();
    img.src = encodeURI(beforeSrc);

    function drawCover() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";

      if (img.complete && img.naturalWidth > 0) {
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = (w - dw) / 2;
        const dy = (h - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        ctx.fillStyle = "#EAE3D7";
        ctx.fillRect(0, 0, w, h);
      }
      revealed = false;
      hint.classList.remove("faded");
      statusEl.textContent = "0% revealed";
    }

    img.onload = drawCover;
    img.onerror = drawCover;
    drawCover();

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    function scratchAt(x, y) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 26, 0, Math.PI * 2);
      ctx.fill();
      hint.classList.add("faded");
      updateRevealPercent();
    }

    function updateRevealPercent() {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparentPixels = 0;
      const stride = 16;
      for (let i = 3; i < data.length; i += 4 * stride) {
        if (data[i] < 128) transparentPixels++;
      }
      const totalSampled = Math.floor(data.length / (4 * stride));
      const pct = Math.min(100, Math.round((transparentPixels / totalSampled) * 100));
      statusEl.textContent = `${pct}% revealed`;

      if (pct >= 62 && !revealed) {
        revealed = true;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        statusEl.textContent = "Revealed";
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      isDrawing = true;
      const pos = getPos(e);
      scratchAt(pos.x, pos.y);
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!isDrawing) return;
      const pos = getPos(e);
      scratchAt(pos.x, pos.y);
    });

    const stopScratch = () => {
      isDrawing = false;
    };

    canvas.addEventListener("pointerup", stopScratch);
    canvas.addEventListener("pointercancel", stopScratch);

    resetBtn.addEventListener("click", () => {
      drawCover();
    });
  });
}
initScratchStages();

// Sehrabandi Drag-and-Drop onto Turban -> Blink Reveal
function initSehraDrag() {
  const sehra = document.getElementById("draggable-sehra");
  const dropZone = document.getElementById("sehra-drop-zone");
  const resetBtn = document.getElementById("reset-sehra-btn");
  const statusEl = document.getElementById("sehra-status");

  let dragging = false;
  let offsetX = 0;
  let offsetY = 0;
  let originRect = null;

  function isOverHeadZone(clientX, clientY) {
    const zRect = dropZone.getBoundingClientRect();
    const headLeft = zRect.left + zRect.width * 0.16;
    const headRight = zRect.left + zRect.width * 0.84;
    const headTop = zRect.top;
    const headBottom = zRect.top + zRect.height * 0.56;
    return clientX >= headLeft && clientX <= headRight && clientY >= headTop && clientY <= headBottom;
  }

  function resetSehra() {
    dropZone.classList.remove("tied", "drop-ready", "drop-hover");
    sehra.classList.remove("done", "dragging");
    sehra.style.left = "";
    sehra.style.top = "";
    sehra.style.width = "";
    sehra.style.height = "";
    statusEl.textContent = "Waiting for sehra";
  }

  sehra.addEventListener("pointerdown", (e) => {
    if (sehra.classList.contains("done")) return;
    e.preventDefault();
    sehra.setPointerCapture(e.pointerId);
    dragging = true;
    originRect = sehra.getBoundingClientRect();
    offsetX = e.clientX - originRect.left;
    offsetY = e.clientY - originRect.top;

    sehra.classList.add("dragging");
    sehra.style.width = `${originRect.width}px`;
    sehra.style.height = `${originRect.height}px`;
    sehra.style.left = `${e.clientX - offsetX}px`;
    sehra.style.top = `${e.clientY - offsetY}px`;
    dropZone.classList.add("drop-ready");
    statusEl.textContent = "Hold over turban & release";
  });

  sehra.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    sehra.style.left = `${e.clientX - offsetX}px`;
    sehra.style.top = `${e.clientY - offsetY}px`;
    dropZone.classList.toggle("drop-hover", isOverHeadZone(e.clientX, e.clientY));
  });

  const finishDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    const overHead = isOverHeadZone(e.clientX, e.clientY);

    sehra.classList.remove("dragging");
    sehra.style.left = "";
    sehra.style.top = "";
    sehra.style.width = "";
    sehra.style.height = "";
    dropZone.classList.remove("drop-ready", "drop-hover");

    if (overHead) {
      dropZone.classList.add("tied");
      sehra.classList.add("done");
      statusEl.textContent = "Sehra tied in a blink";
    } else {
      statusEl.textContent = "Drag onto turban to tie";
    }
  };

  sehra.addEventListener("pointerup", finishDrag);
  sehra.addEventListener("pointercancel", finishDrag);
  resetBtn.addEventListener("click", resetSehra);
}
initSehraDrag();

// Click-to-Animate / Silent Video Cards (Baraat, Anand Karaj, Reception)
function initClickAnimations() {
  document.querySelectorAll(".click-anim-stage").forEach((stage) => {
    const videoFile = stage.dataset.video;
    const videoEl = stage.querySelector(".anim-video");
    const card = stage.closest(".event-card");
    const btn = stage.querySelector(".click-trigger-btn");
    const miniBtn = card.querySelector("[data-toggle-anim]");
    const statusEl = card.querySelector("[data-anim-status]");

    let videoVerified = false;
    if (videoFile) {
      const probe = document.createElement("video");
      probe.muted = true;
      probe.preload = "metadata";
      probe.src = encodeURI(videoFile);
      probe.addEventListener("loadedmetadata", () => {
        videoVerified = true;
        stage.classList.add("has-video");
        videoEl.src = encodeURI(videoFile);
      });
    }

    function startAnimation() {
      stage.classList.add("animating");
      btn.textContent = "Celebrating (Silent Loop)";
      statusEl.textContent = videoVerified ? `Playing ${videoFile} (muted)` : "Animating celebration";
      if (videoVerified) {
        videoEl.muted = true;
        videoEl.play().catch(() => {});
      }
    }

    stage.addEventListener("click", startAnimation);
    miniBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      startAnimation();
    });
  });
}
initClickAnimations();

// Shagun QR Image Fallback
const qrImg = document.getElementById("shagun-qr-img");
const qrPlaceholder = document.getElementById("qr-placeholder");
qrImg.addEventListener("error", () => {
  qrImg.classList.add("missing");
  qrPlaceholder.classList.add("visible");
});
qrImg.addEventListener("load", () => {
  qrImg.classList.remove("missing");
  qrPlaceholder.classList.remove("visible");
});

// Settings, YouTube Live, Galleries, Blessings & RSVPs (Firestore + LocalStorage Sync)
function getLocalSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem("garbha_settings") || "{}") };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveLocalSettings(next) {
  localStorage.setItem("garbha_settings", JSON.stringify(next));
}

function extractYouTubeEmbedUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (parsed.hostname.includes("youtube.com")) {
      const v = parsed.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (parsed.pathname.startsWith("/live/")) {
        const id = parsed.pathname.split("/live/")[1]?.split("/")[0];
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
      if (parsed.pathname.startsWith("/embed/")) return url.trim();
    }
  } catch {
    return "";
  }
  return "";
}

function applySettingsToUI(settings) {
  const merged = { ...DEFAULT_SETTINGS, ...settings };
  document.getElementById("live-update-text").textContent = merged.liveUpdate || DEFAULT_SETTINGS.liveUpdate;

  const day1Link = document.getElementById("day1-gallery-link");
  const day2Link = document.getElementById("day2-gallery-link");
  day1Link.href = merged.day1Gallery || DEFAULT_SETTINGS.day1Gallery;
  day2Link.href = merged.day2Gallery || DEFAULT_SETTINGS.day2Gallery;

  const ytLink = document.getElementById("yt-watch-link");
  const ytCopy = document.getElementById("yt-status-copy");
  const ytWrap = document.getElementById("yt-embed-wrap");
  const ytIframe = document.getElementById("yt-iframe");

  if (merged.youtubeUrl && merged.youtubeUrl.trim()) {
    ytLink.href = merged.youtubeUrl.trim();
    ytLink.classList.remove("disabled-link");
    ytCopy.textContent = "Live broadcast link is active.";
    const embedUrl = extractYouTubeEmbedUrl(merged.youtubeUrl);
    if (embedUrl) {
      ytIframe.src = embedUrl;
      ytWrap.hidden = false;
    } else {
      ytWrap.hidden = true;
    }
  } else {
    ytLink.href = "#live-galleries";
    ytLink.classList.add("disabled-link");
    ytCopy.textContent = "Live stream link will be shared here closer to the ceremonies.";
    ytWrap.hidden = true;
    ytIframe.src = "";
  }

  // Populate admin inputs
  document.getElementById("admin-update-input").value = merged.liveUpdate || "";
  document.getElementById("admin-yt-input").value = merged.youtubeUrl || "";
  document.getElementById("admin-day1-input").value = merged.day1Gallery || "";
  document.getElementById("admin-day2-input").value = merged.day2Gallery || "";
}

applySettingsToUI(getLocalSettings());

function renderBlessings(items) {
  blessingsCache = items;
  const listEl = document.getElementById("blessings-list");
  if (!items.length) {
    listEl.innerHTML = `<p class="empty-note">No blessings posted yet. Be the first to share your wishes.</p>`;
  } else {
    listEl.innerHTML = items.map((b) => `
      <div class="blessing-item">
        <p class="blessing-msg">&ldquo;${escapeHtml(b.message)}&rdquo;</p>
        <p class="blessing-author">&mdash; ${escapeHtml(b.name)}</p>
      </div>
    `).join("");
  }
  renderAdminLists();
}

function renderAdminLists() {
  document.getElementById("admin-rsvp-count").textContent = String(rsvpCache.length);
  document.getElementById("admin-blessing-count").textContent = String(blessingsCache.length);

  const rsvpBox = document.getElementById("admin-rsvp-list");
  rsvpBox.innerHTML = rsvpCache.length
    ? rsvpCache.map((r) => `
      <div class="admin-row-item">
        <span><strong>${escapeHtml(r.name)}</strong> &bull; ${escapeHtml(String(r.guests))} &bull; ${escapeHtml(r.attendance)}</span>
      </div>
    `).join("")
    : `<div class="admin-row-item"><span>No RSVPs yet.</span></div>`;

  const blessBox = document.getElementById("admin-blessing-list");
  blessBox.innerHTML = blessingsCache.length
    ? blessingsCache.map((b) => `
      <div class="admin-row-item">
        <span><strong>${escapeHtml(b.name)}:</strong> ${escapeHtml(b.message)}</span>
        <button type="button" class="delete-btn" data-delete-blessing="${escapeHtml(b.id)}">Remove</button>
      </div>
    `).join("")
    : `<div class="admin-row-item"><span>No blessings to moderate.</span></div>`;

  blessBox.querySelectorAll("[data-delete-blessing]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.deleteBlessing;
      if (db) {
        try {
          await deleteDoc(doc(db, "blessings", id));
          return;
        } catch (err) {
          console.warn(err);
        }
      }
      const next = blessingsCache.filter((item) => item.id !== id);
      localStorage.setItem("garbha_blessings", JSON.stringify(next));
      renderBlessings(next);
    });
  });
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Local storage fallback for blessings & RSVPs
function loadLocalBlessings() {
  try {
    return JSON.parse(localStorage.getItem("garbha_blessings") || "[]");
  } catch {
    return [];
  }
}

function loadLocalRsvps() {
  try {
    return JSON.parse(localStorage.getItem("garbha_rsvps") || "[]");
  } catch {
    return [];
  }
}

rsvpCache = loadLocalRsvps();
renderBlessings(loadLocalBlessings());

if (db) {
  onSnapshot(doc(db, "settings", "site"), (snap) => {
    if (snap.exists()) {
      const data = snap.data();
      saveLocalSettings(data);
      applySettingsToUI(data);
    }
  }, () => {});

  onSnapshot(query(collection(db, "blessings"), orderBy("createdAt", "desc")), (snap) => {
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    localStorage.setItem("garbha_blessings", JSON.stringify(rows));
    renderBlessings(rows);
  }, () => {});

  onSnapshot(query(collection(db, "rsvps"), orderBy("createdAt", "desc")), (snap) => {
    rsvpCache = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    localStorage.setItem("garbha_rsvps", JSON.stringify(rsvpCache));
    renderAdminLists();
  }, () => {});
}

// Blessing Form Submit
document.getElementById("blessing-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nameInput = document.getElementById("blessing-name");
  const msgInput = document.getElementById("blessing-message");
  const feedback = document.getElementById("blessing-feedback");

  const entry = {
    name: nameInput.value.trim(),
    message: msgInput.value.trim(),
    createdAt: Date.now()
  };
  if (!entry.name || !entry.message) return;

  if (db) {
    try {
      await addDoc(collection(db, "blessings"), entry);
      nameInput.value = "";
      msgInput.value = "";
      feedback.textContent = "Your blessing has been shared.";
      return;
    } catch (err) {
      console.warn(err);
    }
  }

  const next = [{ id: `local-${Date.now()}`, ...entry }, ...blessingsCache];
  localStorage.setItem("garbha_blessings", JSON.stringify(next));
  renderBlessings(next);
  nameInput.value = "";
  msgInput.value = "";
  feedback.textContent = "Your blessing has been saved.";
});

// RSVP Form Submit
document.getElementById("rsvp-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("rsvp-name").value.trim();
  const guests = document.getElementById("rsvp-guests").value;
  const attendance = document.getElementById("rsvp-attendance").value;
  const note = document.getElementById("rsvp-note").value.trim();
  const feedback = document.getElementById("rsvp-feedback");

  const payload = { name, guests, attendance, note, createdAt: Date.now() };
  if (!name) return;

  if (db) {
    try {
      await addDoc(collection(db, "rsvps"), payload);
      e.target.reset();
      feedback.textContent = "Thank you! Your RSVP has been recorded.";
      return;
    } catch (err) {
      console.warn(err);
    }
  }

  const next = [{ id: `rsvp-${Date.now()}`, ...payload }, ...rsvpCache];
  localStorage.setItem("garbha_rsvps", JSON.stringify(next));
  rsvpCache = next;
  renderAdminLists();
  e.target.reset();
  feedback.textContent = "Thank you! Your RSVP has been recorded.";
});

// Admin PIN Modal & Dashboard
const pinModal = document.getElementById("pin-modal");
const adminModal = document.getElementById("admin-modal");
const pinForm = document.getElementById("pin-form");
const pinInput = document.getElementById("pin-input");
const pinError = document.getElementById("pin-error");

document.getElementById("open-admin-btn").addEventListener("click", () => {
  pinError.textContent = "";
  pinInput.value = "";
  pinModal.hidden = false;
  pinInput.focus();
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.closeModal;
    document.getElementById(targetId).hidden = true;
  });
});

pinForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (pinInput.value.trim() === ADMIN_PIN) {
    pinModal.hidden = true;
    adminModal.hidden = false;
    renderAdminLists();
  } else {
    pinError.textContent = "Incorrect PIN.";
  }
});

document.getElementById("admin-save-settings").addEventListener("click", async () => {
  const nextSettings = {
    liveUpdate: document.getElementById("admin-update-input").value.trim() || DEFAULT_SETTINGS.liveUpdate,
    youtubeUrl: document.getElementById("admin-yt-input").value.trim(),
    day1Gallery: document.getElementById("admin-day1-input").value.trim() || DEFAULT_SETTINGS.day1Gallery,
    day2Gallery: document.getElementById("admin-day2-input").value.trim() || DEFAULT_SETTINGS.day2Gallery
  };

  saveLocalSettings(nextSettings);
  applySettingsToUI(nextSettings);

  const msgEl = document.getElementById("admin-settings-msg");
  if (db) {
    try {
      await setDoc(doc(db, "settings", "site"), nextSettings, { merge: true });
      msgEl.textContent = "Saved & synced live.";
      return;
    } catch (err) {
      console.warn(err);
    }
  }
  msgEl.textContent = "Saved locally.";
});

document.getElementById("admin-export-csv").addEventListener("click", () => {
  const rows = [["Name", "Guests", "Attendance", "Note"]];
  rsvpCache.forEach((r) => {
    rows.push([r.name, r.guests, r.attendance, r.note || ""]);
  });
  const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "garbha-rsvps.csv";
  a.click();
  URL.revokeObjectURL(url);
});
