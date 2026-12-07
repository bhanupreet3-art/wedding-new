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
  liveUpdate: "Welcome to #GarBha — Bhanupreet & Garvita on April 3–4, 2027 in Gurugram.",
  youtubeUrl: "",
  day1Gallery: "https://site.fotoowl.ai/pww3iq/gallery/407510?share_key=545051",
  day2Gallery: "https://site.fotoowl.ai/33c7bw/gallery/407511?share_key=987759"
};

let db = null;
try {
  const app = initializeApp(firebaseConfig);
  db = getFirestore(app);
} catch (err) {
  console.warn("Firebase fallback:", err);
}

let soundEnabled = false;
let currentTrack = "main.mp3";
let currentLabel = "Main Theme";
let switchDebounceTimer = null;
let rsvpCache = [];
let blessingsCache = [];

const audioEl = document.getElementById("wedding-audio");
const audioBtn = document.getElementById("audio-toggle-btn");
const audioLabel = document.getElementById("audio-status-text");

function markActiveStory(trackFile) {
  document.querySelectorAll(".function-story").forEach((sec) => {
    sec.classList.toggle("active-chapter", sec.dataset.audio === trackFile);
  });
}

function playTrack(trackFile, label, immediate = false) {
  const nextTrack = trackFile || "main.mp3";
  const nextLabel = label || "Main Theme";
  const trackChanged = nextTrack !== currentTrack;

  currentTrack = nextTrack;
  currentLabel = nextLabel;
  markActiveStory(currentTrack);

  if (!soundEnabled) {
    audioBtn.classList.remove("playing");
    audioLabel.textContent = "Sound Off";
    return;
  }

  const runSwitch = () => {
    const encoded = encodeURI(currentTrack);
    const currentSrc = audioEl.getAttribute("src") || "";
    if (currentSrc !== encoded) {
      audioEl.pause();
      audioEl.src = encoded;
      audioEl.load();
    }
    audioEl.play().then(() => {
      audioBtn.classList.add("playing");
      audioLabel.textContent = currentLabel;
    }).catch(() => {
      audioLabel.textContent = currentLabel;
    });
  };

  if (immediate || !trackChanged) {
    clearTimeout(switchDebounceTimer);
    runSwitch();
  } else {
    clearTimeout(switchDebounceTimer);
    switchDebounceTimer = setTimeout(runSwitch, 120);
  }
}

function setSound(on) {
  soundEnabled = on;
  if (!on) {
    clearTimeout(switchDebounceTimer);
    audioEl.pause();
    audioBtn.classList.remove("playing");
    audioLabel.textContent = "Sound Off";
  } else {
    playTrack(currentTrack, currentLabel, true);
  }
}

audioBtn.addEventListener("click", () => setSound(!soundEnabled));

const entryGate = document.getElementById("entry-gate");
function dismissGate(enableAudio) {
  if (!entryGate) return;
  if (enableAudio) {
    setSound(true);
  }
  entryGate.classList.add("opening");
  setTimeout(() => {
    entryGate.classList.add("hidden");
  }, 420);
  setTimeout(() => {
    entryGate.style.display = "none";
  }, 1050);
}

document.getElementById("enter-site-btn").addEventListener("click", () => {
  dismissGate(true);
});
const sealBtn = document.getElementById("wax-seal-trigger");
if (sealBtn) {
  sealBtn.addEventListener("click", () => {
    dismissGate(true);
  });
}

// Right-Side Designer Scroll Tab & Progress
const railFill = document.getElementById("scroll-rail-fill");
const scrollBadge = document.getElementById("scroll-active-badge");
const scrollSteps = Array.from(document.querySelectorAll(".scroll-step"));
const trackedTargets = [
  { id: "story-start", name: "Intro" },
  { id: "chapter-1", name: "01 Sagan" },
  { id: "chapter-2", name: "02 Mehndi" },
  { id: "chapter-3", name: "03 Gharoli" },
  { id: "chapter-4", name: "04 Haldi" },
  { id: "chapter-5", name: "05 Sehrabandi" },
  { id: "chapter-6", name: "06 Baraat" },
  { id: "chapter-7", name: "07 Anand Karaj" },
  { id: "chapter-8", name: "08 Reception" },
  { id: "guest-notes", name: "Live & Photos" },
  { id: "blessings", name: "Blessings" },
  { id: "rsvp-section", name: "Shagun & RSVP" },
  { id: "families-section", name: "Families" }
];

function updateDesignerScrollTab() {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
  if (railFill) {
    railFill.style.height = `${pct}%`;
  }

  const probeY = window.scrollY + window.innerHeight * 0.36;
  let current = trackedTargets[0];
  for (const item of trackedTargets) {
    const el = document.getElementById(item.id);
    if (el && el.offsetTop <= probeY) {
      current = item;
    }
  }

  if (scrollBadge && current) {
    scrollBadge.textContent = current.name;
  }

  scrollSteps.forEach((step) => {
    step.classList.toggle("active", current && step.dataset.target === current.id);
  });
}

// Switch soundtrack as the person scrolls into or interacts with any function
const audioChapters = document.querySelectorAll("[data-audio]");
audioChapters.forEach((sec) => {
  sec.addEventListener("pointerdown", () => {
    if (sec.dataset.audio) {
      playTrack(sec.dataset.audio, sec.dataset.label, true);
    }
  });
});

function pickMostCenteredChapter() {
  if (!soundEnabled) return;
  const viewportMid = window.innerHeight * 0.45;
  let bestSec = null;
  let bestDist = Infinity;

  audioChapters.forEach((sec) => {
    const rect = sec.getBoundingClientRect();
    const center = rect.top + rect.height * 0.45;
    const dist = Math.abs(center - viewportMid);
    if (rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.15 && dist < bestDist) {
      bestDist = dist;
      bestSec = sec;
    }
  });

  if (bestSec && bestSec.dataset.audio) {
    playTrack(bestSec.dataset.audio, bestSec.dataset.label, false);
  }
}

let scrollRaf = null;
window.addEventListener("scroll", () => {
  if (!scrollRaf) {
    scrollRaf = requestAnimationFrame(() => {
      updateDesignerScrollTab();
      pickMostCenteredChapter();
      scrollRaf = null;
    });
  }
}, { passive: true });
updateDesignerScrollTab();

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          const sec = entry.target;
          if (sec.dataset.audio && soundEnabled) {
            playTrack(sec.dataset.audio, sec.dataset.label, false);
          }
        }
      });
    },
    { threshold: [0.25, 0.5] }
  );
  audioChapters.forEach((sec) => observer.observe(sec));
}

// Countdown to Saturday, April 3, 2027 at 1:00 PM IST
const targetTime = new Date("2027-04-03T13:00:00+05:30").getTime();
function tickCountdown() {
  const diff = Math.max(0, targetTime - Date.now());
  document.getElementById("cd-days").textContent = String(Math.floor(diff / 86400000)).padStart(3, "0");
  document.getElementById("cd-hours").textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
  document.getElementById("cd-mins").textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
  document.getElementById("cd-secs").textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
}
tickCountdown();
setInterval(tickCountdown, 1000);

// Sagan is now handled by initClickStories() using sagan.mp4

// Gharoli: Click to lit gharoli -> after gharoli.png with lit glow
function initGharoliLit() {
  const stage = document.getElementById("gharoli-reveal-stage");
  const btn = document.getElementById("lit-gharoli-btn");
  const resetBtn = document.getElementById("reset-gharoli-btn");
  const statusEl = document.getElementById("gharoli-status");

  function lit() {
    stage.classList.add("engaged");
    statusEl.textContent = "Gharoli lit & glowing";
  }

  function reset() {
    stage.classList.remove("engaged");
    statusEl.textContent = "Awaiting light";
  }

  btn.addEventListener("click", lit);
  resetBtn.addEventListener("click", reset);
}
initGharoliLit();

// Scratch Stages (Mehendi, Haldi) — fits full image without clipping
function initScratch() {
  document.querySelectorAll(".scratch-stage").forEach((stage) => {
    const beforeFile = stage.dataset.before;
    const canvas = stage.querySelector(".scratch-canvas");
    const chapter = stage.closest(".function-story");
    const statusLabel = chapter.querySelector("[data-status]");
    const resetBtn = chapter.querySelector("[data-reset-scratch]");
    const ctx = canvas.getContext("2d");

    let drawing = false;
    let done = false;
    let startPt = null;
    let movedEnough = false;
    let initialOpaqueOffsets = [];

    const img = new Image();
    img.src = encodeURI(beforeFile);

    function paint() {
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width));
      const h = Math.max(1, Math.floor(rect.height));

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);

      if (img.complete && img.naturalWidth > 0) {
        const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = "#DCECE0";
        ctx.fillRect(0, 0, w, h);
      }

      const initData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      initialOpaqueOffsets = [];
      const stride = 16;
      for (let i = 3; i < initData.length; i += 4 * stride) {
        if (initData[i] >= 128) {
          initialOpaqueOffsets.push(i);
        }
      }

      done = false;
      movedEnough = false;
      canvas.style.pointerEvents = "auto";
      canvas.style.touchAction = "none";
      statusLabel.textContent = "0% revealed";
    }

    img.onload = paint;
    img.onerror = paint;
    paint();

    let lastPt = null;

    function scratch(x, y) {
      if (done) return;
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 44;
      ctx.beginPath();
      if (lastPt) {
        ctx.moveTo(lastPt.x, lastPt.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.arc(x, y, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      lastPt = { x, y };

      if (!initialOpaqueOffsets.length) return;
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      for (let j = 0; j < initialOpaqueOffsets.length; j++) {
        if (data[initialOpaqueOffsets[j]] < 128) cleared++;
      }
      const pct = Math.min(100, Math.round((cleared / initialOpaqueOffsets.length) * 100));
      statusLabel.textContent = `${pct}% revealed`;

      if (pct >= 72 && !done) {
        done = true;
        drawing = false;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.style.pointerEvents = "none";
        canvas.style.touchAction = "auto";
        statusLabel.textContent = "Revealed";
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      drawing = true;
      movedEnough = false;
      const r = canvas.getBoundingClientRect();
      const pt = { x: e.clientX - r.left, y: e.clientY - r.top };
      startPt = pt;
      lastPt = pt;
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!drawing) return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (!movedEnough && startPt && Math.hypot(x - startPt.x, y - startPt.y) >= 8) {
        movedEnough = true;
        scratch(startPt.x, startPt.y);
      }
      if (movedEnough) {
        scratch(x, y);
      }
    });

    const stop = () => {
      drawing = false;
      lastPt = null;
    };
    canvas.addEventListener("pointerup", stop);
    canvas.addEventListener("pointercancel", stop);
    resetBtn.addEventListener("click", paint);
  });
}
initScratch();
window.addEventListener("resize", () => {
  initScratch();
}, { passive: true });

// Sehrabandi: Drag sehra.png over top of turban -> blink to after sehrabandi.png
function initSehra() {
  const sehra = document.getElementById("draggable-sehra");
  const zone = document.getElementById("sehra-drop-zone");
  const resetBtn = document.getElementById("reset-sehra-btn");
  const statusEl = document.getElementById("sehra-status");

  let active = false;
  let dx = 0;
  let dy = 0;

  function overTurban(clientX, clientY) {
    const r = zone.getBoundingClientRect();
    return (
      clientX >= r.left + r.width * 0.15 &&
      clientX <= r.left + r.width * 0.85 &&
      clientY >= r.top &&
      clientY <= r.top + r.height * 0.55
    );
  }

  function reset() {
    zone.classList.remove("tied", "drop-ready", "drop-hover");
    sehra.classList.remove("done", "dragging");
    sehra.style.left = "";
    sehra.style.top = "";
    sehra.style.width = "";
    sehra.style.height = "";
    statusEl.textContent = "Ready to tie";
  }

  sehra.addEventListener("pointerdown", (e) => {
    if (sehra.classList.contains("done")) return;
    e.preventDefault();
    sehra.setPointerCapture(e.pointerId);
    active = true;
    const rect = sehra.getBoundingClientRect();
    dx = e.clientX - rect.left;
    dy = e.clientY - rect.top;

    sehra.classList.add("dragging");
    sehra.style.width = `${rect.width}px`;
    sehra.style.height = `${rect.height}px`;
    sehra.style.left = `${e.clientX - dx}px`;
    sehra.style.top = `${e.clientY - dy}px`;
    zone.classList.add("drop-ready");
    statusEl.textContent = "Hold over turban & release";
  });

  sehra.addEventListener("pointermove", (e) => {
    if (!active) return;
    sehra.style.left = `${e.clientX - dx}px`;
    sehra.style.top = `${e.clientY - dy}px`;
    zone.classList.toggle("drop-hover", overTurban(e.clientX, e.clientY));
  });

  const endDrag = (e) => {
    if (!active) return;
    active = false;
    const tied = overTurban(e.clientX, e.clientY);

    sehra.classList.remove("dragging");
    sehra.style.left = "";
    sehra.style.top = "";
    sehra.style.width = "";
    sehra.style.height = "";
    zone.classList.remove("drop-ready", "drop-hover");

    if (tied) {
      zone.classList.add("tied");
      sehra.classList.add("done");
      statusEl.textContent = "Tied in a blink";
    } else {
      statusEl.textContent = "Drag onto turban";
    }
  };

  sehra.addEventListener("pointerup", endDrag);
  sehra.addEventListener("pointercancel", endDrag);
  resetBtn.addEventListener("click", reset);
}
initSehra();

// Click-to-Play Cutout Video Loops (Sagan, Baraat, Anand Karaj, Reception)
// Removes black video backgrounds in real time via edge-connected flood-fill so the website background shows through
function initClickStories() {
  document.querySelectorAll(".click-story-stage").forEach((stage) => {
    const videoSrc = stage.dataset.video;
    const videoEl = stage.querySelector(".story-video");
    const canvasEl = stage.querySelector(".video-cutout-canvas");
    const chapter = stage.closest(".function-story");
    const sideBtn = chapter.querySelector("[data-toggle-anim]");
    const statusLabel = chapter.querySelector("[data-anim-status]");

    let videoErrored = false;
    let rafId = null;
    let cutoutEnabled = true;

    const ctx = canvasEl ? canvasEl.getContext("2d", { willReadFrequently: true }) : null;
    let visited = null;
    let queue = null;
    let lastW = 0;
    let lastH = 0;

    function processFrame() {
      if (!videoEl || videoEl.paused || videoEl.ended || !ctx || !cutoutEnabled) {
        rafId = null;
        return;
      }

      if (videoEl.readyState >= 2 && videoEl.videoWidth > 0 && videoEl.videoHeight > 0) {
        // Downscale processing buffer slightly for silky-smooth 60fps mobile performance
        const maxDim = 420;
        const scale = Math.min(1, maxDim / Math.max(videoEl.videoWidth, videoEl.videoHeight));
        const w = Math.max(1, Math.round(videoEl.videoWidth * scale));
        const h = Math.max(1, Math.round(videoEl.videoHeight * scale));

        if (w !== lastW || h !== lastH) {
          canvasEl.width = w;
          canvasEl.height = h;
          visited = new Uint8Array(w * h);
          queue = new Int32Array(w * h);
          lastW = w;
          lastH = h;
        }

        ctx.drawImage(videoEl, 0, 0, w, h);

        try {
          const frame = ctx.getImageData(0, 0, w, h);
          const data = frame.data;
          visited.fill(0);

          let head = 0;
          let tail = 0;
          const threshold = 34;

          const enqueueIfBlack = (x, y) => {
            const idx = y * w + x;
            if (visited[idx]) return;
            const p = idx * 4;
            if (data[p] <= threshold && data[p + 1] <= threshold && data[p + 2] <= threshold) {
              visited[idx] = 1;
              queue[tail++] = idx;
            }
          };

          // Seed flood-fill from all 4 outer edges so dark hair/beards inside the subject stay intact
          for (let x = 0; x < w; x++) {
            enqueueIfBlack(x, 0);
            enqueueIfBlack(x, h - 1);
          }
          for (let y = 1; y < h - 1; y++) {
            enqueueIfBlack(0, y);
            enqueueIfBlack(w - 1, y);
          }

          while (head < tail) {
            const idx = queue[head++];
            const p = idx * 4;
            data[p + 3] = 0;

            const x = idx % w;
            const y = (idx - x) / w;

            if (x > 0) enqueueIfBlack(x - 1, y);
            if (x < w - 1) enqueueIfBlack(x + 1, y);
            if (y > 0) enqueueIfBlack(x, y - 1);
            if (y < h - 1) enqueueIfBlack(x, y + 1);
          }

          // Softly feather 1px edge halo bordering transparent background
          for (let y = 1; y < h - 1; y++) {
            for (let x = 1; x < w - 1; x++) {
              const idx = y * w + x;
              if (visited[idx]) continue;
              if (
                visited[idx - 1] ||
                visited[idx + 1] ||
                visited[idx - w] ||
                visited[idx + w]
              ) {
                const p = idx * 4;
                const lum = (data[p] + data[p + 1] + data[p + 2]) / 3;
                if (lum < 60) {
                  data[p + 3] = Math.round((lum / 60) * 180);
                }
              }
            }
          }

          ctx.putImageData(frame, 0, 0);
          stage.classList.add("cutout-active");
        } catch {
          cutoutEnabled = false;
          stage.classList.remove("cutout-active");
          rafId = null;
          return;
        }
      }

      rafId = requestAnimationFrame(processFrame);
    }

    function startLoop() {
      if (!rafId && cutoutEnabled && ctx) {
        rafId = requestAnimationFrame(processFrame);
      }
    }

    if (videoSrc && videoEl) {
      videoEl.muted = true;
      videoEl.defaultMuted = true;
      videoEl.loop = true;
      videoEl.playsInline = true;
      videoEl.setAttribute("playsinline", "");
      videoEl.setAttribute("webkit-playsinline", "");

      if (!videoEl.getAttribute("src")) {
        videoEl.src = encodeURI(videoSrc);
      }

      videoEl.addEventListener("playing", () => {
        videoErrored = false;
        stage.classList.add("animating", "has-video");
        if (statusLabel) statusLabel.textContent = "Playing";
        startLoop();
      });

      videoEl.addEventListener("error", () => {
        videoErrored = true;
        stage.classList.remove("has-video", "cutout-active");
      });
    }

    function playMotion() {
      stage.classList.add("animating");
      if (videoSrc && videoEl && !videoErrored) {
        videoEl.muted = true;
        const playPromise = videoEl.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise.then(() => {
            stage.classList.add("has-video");
            if (statusLabel) statusLabel.textContent = "Playing";
            startLoop();
          }).catch(() => {
            videoEl.load();
            videoEl.play().then(() => {
              stage.classList.add("has-video");
              if (statusLabel) statusLabel.textContent = "Playing";
              startLoop();
            }).catch(() => {
              stage.classList.remove("has-video", "cutout-active");
              if (statusLabel) statusLabel.textContent = "Motion active";
            });
          });
        } else {
          stage.classList.add("has-video");
          if (statusLabel) statusLabel.textContent = "Playing";
          startLoop();
        }
      } else {
        if (statusLabel) statusLabel.textContent = "Motion active";
      }
    }

    stage.addEventListener("click", playMotion);
    if (sideBtn) {
      sideBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        playMotion();
      });
    }
  });
}
initClickStories();

// QR Image Fallback
const qrImg = document.getElementById("shagun-qr-img");
const qrEmpty = document.getElementById("qr-placeholder");
qrImg.addEventListener("error", () => {
  qrImg.classList.add("missing");
  qrEmpty.classList.add("visible");
});
qrImg.addEventListener("load", () => {
  qrImg.classList.remove("missing");
  qrEmpty.classList.remove("visible");
});

// Firestore + LocalStorage Settings, Blessings & RSVPs
function readLocalSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem("garbha_settings") || "{}") };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function writeLocalSettings(val) {
  localStorage.setItem("garbha_settings", JSON.stringify(val));
}

function toEmbedUrl(raw) {
  if (!raw) return "";
  try {
    const u = new URL(raw.trim());
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : "";
    }
    if (u.hostname.includes("youtube.com")) {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.startsWith("/live/")) {
        const id = u.pathname.split("/live/")[1]?.split("/")[0];
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
      if (u.pathname.startsWith("/embed/")) return raw.trim();
    }
  } catch {
    return "";
  }
  return "";
}

function applySettings(cfg) {
  const s = { ...DEFAULT_SETTINGS, ...cfg };
  document.getElementById("live-update-text").textContent = s.liveUpdate || DEFAULT_SETTINGS.liveUpdate;
  document.getElementById("day1-gallery-link").href = s.day1Gallery || DEFAULT_SETTINGS.day1Gallery;
  document.getElementById("day2-gallery-link").href = s.day2Gallery || DEFAULT_SETTINGS.day2Gallery;

  const ytLink = document.getElementById("yt-watch-link");
  const ytCopy = document.getElementById("yt-status-copy");
  const ytWrap = document.getElementById("yt-embed-wrap");
  const ytIframe = document.getElementById("yt-iframe");

  if (s.youtubeUrl && s.youtubeUrl.trim()) {
    ytLink.href = s.youtubeUrl.trim();
    ytLink.classList.remove("is-muted-link");
    ytCopy.textContent = "Live stream is ready.";
    const embed = toEmbedUrl(s.youtubeUrl);
    if (embed) {
      ytIframe.src = embed;
      ytWrap.hidden = false;
    } else {
      ytWrap.hidden = true;
    }
  } else {
    ytLink.href = "#guest-notes";
    ytLink.classList.add("is-muted-link");
    ytCopy.textContent = "Live broadcast link will be shared here closer to the functions.";
    ytWrap.hidden = true;
    ytIframe.src = "";
  }

  document.getElementById("admin-update-input").value = s.liveUpdate || "";
  document.getElementById("admin-yt-input").value = s.youtubeUrl || "";
  document.getElementById("admin-day1-input").value = s.day1Gallery || "";
  document.getElementById("admin-day2-input").value = s.day2Gallery || "";
}

applySettings(readLocalSettings());

function esc(v) {
  return String(v || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderBlessings(list) {
  blessingsCache = list;
  const el = document.getElementById("blessings-list");
  if (!list.length) {
    el.innerHTML = `<p class="muted-text">No blessings posted yet. Share your wishes on the left.</p>`;
  } else {
    el.innerHTML = list.map((b) => `
      <div class="blessing-card">
        <p class="blessing-quote">&ldquo;${esc(b.message)}&rdquo;</p>
        <p class="blessing-by">&mdash; ${esc(b.name)}</p>
      </div>
    `).join("");
  }
  renderAdmin();
}

function renderAdmin() {
  document.getElementById("admin-rsvp-count").textContent = String(rsvpCache.length);
  document.getElementById("admin-blessing-count").textContent = String(blessingsCache.length);

  document.getElementById("admin-rsvp-list").innerHTML = rsvpCache.length
    ? rsvpCache.map((r) => `<div class="admin-row"><span><strong>${esc(r.name)}</strong> &bull; ${esc(String(r.guests))} &bull; ${esc(r.attendance)}</span></div>`).join("")
    : `<div class="admin-row"><span>No RSVPs yet.</span></div>`;

  const bBox = document.getElementById("admin-blessing-list");
  bBox.innerHTML = blessingsCache.length
    ? blessingsCache.map((b) => `
      <div class="admin-row">
        <span><strong>${esc(b.name)}:</strong> ${esc(b.message)}</span>
        <button type="button" class="del-btn" data-del="${esc(b.id)}">Delete</button>
      </div>
    `).join("")
    : `<div class="admin-row"><span>No blessings.</span></div>`;

  bBox.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.del;
      if (db) {
        try {
          await deleteDoc(doc(db, "blessings", id));
          return;
        } catch {}
      }
      const next = blessingsCache.filter((item) => item.id !== id);
      localStorage.setItem("garbha_blessings", JSON.stringify(next));
      renderBlessings(next);
    });
  });
}

rsvpCache = JSON.parse(localStorage.getItem("garbha_rsvps") || "[]");
renderBlessings(JSON.parse(localStorage.getItem("garbha_blessings") || "[]"));

if (db) {
  onSnapshot(doc(db, "settings", "site"), (snap) => {
    if (snap.exists()) {
      writeLocalSettings(snap.data());
      applySettings(snap.data());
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
    renderAdmin();
  }, () => {});
}

document.getElementById("blessing-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nameEl = document.getElementById("blessing-name");
  const msgEl = document.getElementById("blessing-message");
  const fb = document.getElementById("blessing-feedback");
  const payload = { name: nameEl.value.trim(), message: msgEl.value.trim(), createdAt: Date.now() };
  if (!payload.name || !payload.message) return;

  if (db) {
    try {
      await addDoc(collection(db, "blessings"), payload);
      nameEl.value = "";
      msgEl.value = "";
      fb.textContent = "Blessing posted.";
      return;
    } catch {}
  }

  const next = [{ id: `b-${Date.now()}`, ...payload }, ...blessingsCache];
  localStorage.setItem("garbha_blessings", JSON.stringify(next));
  renderBlessings(next);
  nameEl.value = "";
  msgEl.value = "";
  fb.textContent = "Blessing saved.";
});

document.getElementById("rsvp-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("rsvp-name").value.trim();
  const guests = document.getElementById("rsvp-guests").value;
  const attendance = document.getElementById("rsvp-attendance").value;
  const note = document.getElementById("rsvp-note").value.trim();
  const fb = document.getElementById("rsvp-feedback");
  if (!name) return;

  const payload = { name, guests, attendance, note, createdAt: Date.now() };
  if (db) {
    try {
      await addDoc(collection(db, "rsvps"), payload);
      e.target.reset();
      fb.textContent = "RSVP received.";
      return;
    } catch {}
  }

  const next = [{ id: `r-${Date.now()}`, ...payload }, ...rsvpCache];
  localStorage.setItem("garbha_rsvps", JSON.stringify(next));
  rsvpCache = next;
  renderAdmin();
  e.target.reset();
  fb.textContent = "RSVP saved.";
});

// Admin PIN (5238)
const pinModal = document.getElementById("pin-modal");
const adminModal = document.getElementById("admin-modal");
const pinInput = document.getElementById("pin-input");
const pinErr = document.getElementById("pin-error");

document.getElementById("open-admin-btn").addEventListener("click", () => {
  pinErr.textContent = "";
  pinInput.value = "";
  pinModal.hidden = false;
  pinInput.focus();
});

document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.closeModal).hidden = true;
  });
});

document.getElementById("pin-form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (pinInput.value.trim() === ADMIN_PIN) {
    pinModal.hidden = true;
    adminModal.hidden = false;
    renderAdmin();
  } else {
    pinErr.textContent = "Wrong PIN.";
  }
});

document.getElementById("admin-save-settings").addEventListener("click", async () => {
  const next = {
    liveUpdate: document.getElementById("admin-update-input").value.trim() || DEFAULT_SETTINGS.liveUpdate,
    youtubeUrl: document.getElementById("admin-yt-input").value.trim(),
    day1Gallery: document.getElementById("admin-day1-input").value.trim() || DEFAULT_SETTINGS.day1Gallery,
    day2Gallery: document.getElementById("admin-day2-input").value.trim() || DEFAULT_SETTINGS.day2Gallery
  };
  writeLocalSettings(next);
  applySettings(next);

  const msg = document.getElementById("admin-settings-msg");
  if (db) {
    try {
      await setDoc(doc(db, "settings", "site"), next, { merge: true });
      msg.textContent = "Synced live.";
      return;
    } catch {}
  }
  msg.textContent = "Saved.";
});

document.getElementById("admin-export-csv").addEventListener("click", () => {
  const rows = [["Name", "Guests", "Days", "Note"], ...rsvpCache.map((r) => [r.name, r.guests, r.attendance, r.note || ""])];
  const csv = rows.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "garbha-rsvps.csv";
  a.click();
  URL.revokeObjectURL(url);
});
