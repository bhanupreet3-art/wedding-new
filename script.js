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

const FUNCTION_META = [
  { id: "sagan", num: "01", hasBtn: true },
  { id: "mehendi", num: "02", hasBtn: false },
  { id: "gharoli", num: "03", hasBtn: true },
  { id: "haldi", num: "04", hasBtn: false },
  { id: "sehrabandi", num: "05", hasBtn: true },
  { id: "baraat", num: "06", hasBtn: true },
  { id: "anandkaraj", num: "07", hasBtn: true },
  { id: "reception", num: "08", hasBtn: true }
];

const DEFAULT_EVENTS = {
  sagan: {
    day: "Day 1 • Saturday, 3rd April 2027 • 1:00 PM",
    title: "Sagan & Engagement",
    desc: "We open the celebrations with rings, warm blessings, and quiet joy. Click to engage the couple forever together.",
    venue: "Guglana's 160/55, Sector 55, Gurugram",
    maps: "https://maps.app.goo.gl/eP9VTfxNcYAiyyVj7",
    btn: "Click to engage the couple forever together",
    start: "2027-04-03T13:00",
    end: "2027-04-03T16:00"
  },
  mehendi: {
    day: "Day 1 • Saturday, 3rd April 2027 • 7:00 PM",
    title: "Mehndi",
    desc: "Evening hues of henna, conversation, and celebratory rhythm. Scratch across the screen to apply the mehndi pattern.",
    venue: "Guglana's 160/55, Sector 55, Gurugram",
    maps: "https://maps.app.goo.gl/eP9VTfxNcYAiyyVj7",
    btn: "",
    start: "2027-04-03T19:00",
    end: "2027-04-03T20:00"
  },
  gharoli: {
    day: "Day 1 • Saturday, 3rd April 2027 • 8:00 PM",
    title: "Ladies Sangeet & Gharoli",
    desc: "Songs, dances, and the sacred earthen pitcher ritual carrying water for the wedding morning. Click to glow the diya on top.",
    venue: "Guglana's 160/55, Sector 55, Gurugram",
    maps: "https://maps.app.goo.gl/eP9VTfxNcYAiyyVj7",
    btn: "Click to glow diya",
    start: "2027-04-03T20:00",
    end: "2027-04-03T23:30"
  },
  haldi: {
    day: "Day 2 • Sunday, 4th April 2027 • 7:00 AM",
    title: "Haldi & Vatna",
    desc: "First light of Sunday morning—fragrant haldi and vatna blessed by family. Scratch the screen to bring the golden glow through.",
    venue: "Gurudwara Sadh Sangat, Sector 41, Gurugram",
    maps: "https://maps.app.goo.gl/S7gJMZr1bETGNuM68",
    btn: "",
    start: "2027-04-04T07:00",
    end: "2027-04-04T08:30"
  },
  sehrabandi: {
    day: "Day 2 • Sunday, 4th April 2027 • 9:00 AM",
    title: "Sehrabandi & Gurchari",
    desc: "Tying the sehra and preparing for the morning procession. Drag the sehra over the top of the turban or tap Tie Sehra beside the groom.",
    venue: "Gurudwara Sadh Sangat, Sector 41, Gurugram",
    maps: "https://maps.app.goo.gl/S7gJMZr1bETGNuM68",
    btn: "Tie Sehra",
    start: "2027-04-04T09:00",
    end: "2027-04-04T10:30"
  },
  baraat: {
    day: "Day 2 • Sunday, 4th April 2027 • 11:00 AM",
    title: "Baraat",
    desc: "Joyful steps, lively beats, and celebration on the way to the Gurudwara. Click to make people dance.",
    venue: "Gurudwara Sadh Sangat, Sector 41, Gurugram",
    maps: "https://maps.app.goo.gl/S7gJMZr1bETGNuM68",
    btn: "Click to make people dance",
    start: "2027-04-04T11:00",
    end: "2027-04-04T12:45"
  },
  anandkaraj: {
    day: "Day 2 • Sunday, 4th April 2027 • 1:00 PM",
    title: "Anand Karaj",
    desc: "Our sacred union in the presence of Guru Granth Sahib Ji, family, and elders. Click to bring the moment to life.",
    venue: "Gurudwara Sadh Sangat, Sector 41, Gurugram",
    maps: "https://maps.app.goo.gl/S7gJMZr1bETGNuM68",
    btn: "Click to witness & celebrate",
    start: "2027-04-04T13:00",
    end: "2027-04-04T15:00"
  },
  reception: {
    day: "Day 2 • Sunday, 4th April 2027 • 8:00 PM",
    title: "Reception",
    desc: "An unhurried evening to celebrate, dine, and dance together. Click to make people dance.",
    venue: "Gurudwara Sadh Sangat, Sector 41, Gurugram",
    maps: "https://maps.app.goo.gl/S7gJMZr1bETGNuM68",
    btn: "Click to make people dance",
    start: "2027-04-04T20:00",
    end: "2027-04-04T23:30"
  }
};

const DEFAULT_SETTINGS = {
  liveUpdate: "Welcome to #GarBha — Bhanupreet & Garvita on April 3–4, 2027 in Gurugram.",
  youtubeUrl: "",
  day1Gallery: "https://site.fotoowl.ai/pww3iq/gallery/407510?share_key=545051",
  day2Gallery: "https://site.fotoowl.ai/33c7bw/gallery/407511?share_key=987759",
  gateKicker: "#GarBha • Bhanupreet & Garvita • 3–4 Apr 2027",
  heroMeta: "Gurugram • Saturday, 3rd April & Sunday, 4th April 2027",
  heroNames: "Bhanupreet <span>&amp;</span> Garvita",
  heroNarrative: "Scroll through each chapter as a full story card. Every moment carries its own soundtrack, venue trail, and tactile gesture—from engaging the couple and lighting gharoli, to scratching mehendi and haldi, to dragging the sehra over the turban in a blink.",
  countdownSub: "Until Sagan & Engagement • Saturday, April 3, 2027 at 1:00 PM",
  sec_gallery_title: "Face-Scan Photos & Live Stream",
  box_fotoowl_copy: "Scan your face on FotoOwl to find all your photos from Day 1 and Day 2.",
  sec_blessings_title: "Blessing Wall",
  sec_rsvp_title: "Shagun QR & RSVP",
  box_shagun_copy: "Scan below to send shagun.",
  sec_fam_title: "Our Families",
  fam_groom_kicker: "Groom's Family • Bhanupreet Singh",
  fam_groom_lines: [
    "Parents: Sardar Harjeet Singh & Sardarni Surinder Kaur",
    "Brother & Bhabhi: Sardar Harshdeep Singh & Sardarni Simran Kaur",
    "Nephew: Sardar Ikman Singh",
    "Sister & Jija Ji: Sardarni Gagandeep Kaur & Sardar Manjeet Singh",
    "Nephew (Bhanja): S. Gurnoor Singh",
    "Pets: Maceo (Golden Retriever) & Mello"
  ].join("\n"),
  fam_bride_kicker: "Bride's Family • Garvita Mehrotra",
  fam_bride_lines: [
    "Parents: Ramji Mehrotra & Rohini Mehrotra",
    "Brother: Arnav Mehrotra"
  ].join("\n"),
  sec_cal_title: "Add Events to Your Calendar",
  sec_cal_copy: "Save all wedding ceremonies at once or add individual functions directly to Google Calendar, Apple Calendar, or Outlook.",
  footer_text: "#GarBha • April 3–4, 2027",
  events: JSON.parse(JSON.stringify(DEFAULT_EVENTS))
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
let currentSettings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));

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
  }, 780);
  setTimeout(() => {
    entryGate.style.display = "none";
  }, 1450);
}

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
  { id: "families-section", name: "Families" },
  { id: "calendar-section", name: "Calendar" }
];

const scrollWaxSealBtn = document.getElementById("scroll-wax-seal-btn");

function updateDesignerScrollTab() {
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
  if (railFill) {
    railFill.style.height = `${pct}%`;
  }

  const probeY = window.scrollY + window.innerHeight * 0.36;
  let current = trackedTargets[0];
  let currentIdx = 0;
  trackedTargets.forEach((item, idx) => {
    const el = document.getElementById(item.id);
    if (el && el.offsetTop <= probeY) {
      current = item;
      currentIdx = idx;
    }
  });

  if (scrollWaxSealBtn) {
    const stepRatio = trackedTargets.length > 1 ? (currentIdx / (trackedTargets.length - 1)) * 100 : 0;
    const blendedPos = Math.min(100, Math.max(0, stepRatio * 0.75 + pct * 0.25));
    scrollWaxSealBtn.style.setProperty("--seal-pos", `${blendedPos}%`);
  }

  if (scrollBadge && current) {
    scrollBadge.textContent = current.name;
  }

  scrollSteps.forEach((step) => {
    step.classList.toggle("active", current && step.dataset.target === current.id);
  });
}

if (scrollWaxSealBtn) {
  scrollWaxSealBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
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

// Countdown to Sagan & Engagement
let countdownTargetTime = new Date("2027-04-03T13:00:00+05:30").getTime();
function tickCountdown() {
  const diff = Math.max(0, countdownTargetTime - Date.now());
  document.getElementById("cd-days").textContent = String(Math.floor(diff / 86400000)).padStart(3, "0");
  document.getElementById("cd-hours").textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, "0");
  document.getElementById("cd-mins").textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, "0");
  document.getElementById("cd-secs").textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");
}
tickCountdown();
setInterval(tickCountdown, 1000);

// Gharoli: Click to glow diya
function initGharoliLit() {
  const stage = document.getElementById("gharoli-reveal-stage");
  const btn = document.getElementById("lit-gharoli-btn");
  const resetBtn = document.getElementById("reset-gharoli-btn");
  const statusEl = document.getElementById("gharoli-status");

  function lit() {
    stage.classList.add("engaged");
    statusEl.textContent = "Diya glowing";
  }

  function reset() {
    stage.classList.remove("engaged");
    statusEl.textContent = "Tap to glow";
  }

  btn.addEventListener("click", lit);
  resetBtn.addEventListener("click", reset);
}
initGharoliLit();

// Scratch Stages (Mehendi, Haldi)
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
  const tieBtn = document.getElementById("tie-sehra-btn");
  const resetBtn = document.getElementById("reset-sehra-btn");
  const statusEl = document.getElementById("sehra-status");

  function tieNow() {
    zone.classList.remove("drop-ready", "drop-hover");
    zone.classList.add("tied");
    sehra.classList.add("done");
    sehra.classList.remove("dragging");
    statusEl.textContent = "Tied in a blink";
  }

  if (tieBtn) {
    tieBtn.addEventListener("click", tieNow);
  }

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
    statusEl.textContent = "Drag or tap Tie Sehra";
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

// Click-to-Play Silent Video Loops (Sagan, Baraat, Anand Karaj, Reception)
function initClickStories() {
  document.querySelectorAll(".click-story-stage").forEach((stage) => {
    const videoSrc = stage.dataset.video;
    const videoEl = stage.querySelector(".story-video");
    const chapter = stage.closest(".function-story");
    const sideBtn = chapter.querySelector("[data-toggle-anim]");
    const statusLabel = chapter.querySelector("[data-anim-status]");

    let videoErrored = false;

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
      });

      videoEl.addEventListener("error", () => {
        videoErrored = true;
        stage.classList.remove("has-video");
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
          }).catch(() => {
            videoEl.load();
            videoEl.play().then(() => {
              stage.classList.add("has-video");
              if (statusLabel) statusLabel.textContent = "Playing";
            }).catch(() => {
              stage.classList.remove("has-video");
              if (statusLabel) statusLabel.textContent = "Motion active";
            });
          });
        } else {
          stage.classList.add("has-video");
          if (statusLabel) statusLabel.textContent = "Playing";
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

// Calendar Helpers (Google Calendar URL & .ICS file generator)
function formatICSDateIST(localISO) {
  // Input like "2027-04-03T13:00" -> IST (+05:30) converted to UTC YYYYMMDDTHHMMSSZ
  const dt = new Date(`${localISO}:00+05:30`);
  if (Number.isNaN(dt.getTime())) return "20270403T073000Z";
  return dt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

function buildGoogleCalendarUrl(ev) {
  const startUtc = formatICSDateIST(ev.start);
  const endUtc = formatICSDateIST(ev.end);
  const title = `${ev.title} — #GarBha (Bhanupreet & Garvita)`;
  const details = `${ev.desc}\n\nGoogle Maps: ${ev.maps}`;
  const location = ev.venue;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${startUtc}/${endUtc}`,
    details,
    location
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeICS(str) {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function buildICSContent(eventsArray) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//GarBha Wedding//Bhanupreet & Garvita//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH"
  ];
  const nowStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  eventsArray.forEach((ev, idx) => {
    lines.push(
      "BEGIN:VEVENT",
      `UID:garbha-${ev.id || idx}-2027@garbha.wedding`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${formatICSDateIST(ev.start)}`,
      `DTEND:${formatICSDateIST(ev.end)}`,
      `SUMMARY:${escapeICS(`${ev.title} — #GarBha (Bhanupreet & Garvita)`)}`,
      `DESCRIPTION:${escapeICS(`${ev.desc}\nGoogle Maps: ${ev.maps}`)}`,
      `LOCATION:${escapeICS(ev.venue)}`,
      `URL:${ev.maps}`,
      "END:VEVENT"
    );
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function downloadICS(filename, eventsArray) {
  const content = buildICSContent(eventsArray);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function renderCalendarSection(s) {
  const grid = document.getElementById("calendar-events-grid");
  if (!grid) return;
  const evMap = s.events || DEFAULT_EVENTS;

  grid.innerHTML = FUNCTION_META.map((meta) => {
    const ev = { ...DEFAULT_EVENTS[meta.id], ...(evMap[meta.id] || {}), id: meta.id };
    const gcalUrl = buildGoogleCalendarUrl(ev);
    return `
      <div class="cal-event-card">
        <div>
          <p class="cal-event-day">${esc(ev.day)}</p>
          <h3 class="cal-event-title">${esc(ev.title)}</h3>
          <p class="cal-event-venue">${esc(ev.venue)}</p>
        </div>
        <div class="cal-event-actions">
          <a href="${esc(gcalUrl)}" target="_blank" rel="noopener noreferrer" class="pill-btn solid-pill">Google Calendar</a>
          <button type="button" class="pill-btn" data-ics-single="${esc(meta.id)}">Apple / Outlook (.ICS)</button>
        </div>
      </div>
    `;
  }).join("");

  grid.querySelectorAll("[data-ics-single]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.icsSingle;
      const ev = { ...DEFAULT_EVENTS[id], ...((s.events && s.events[id]) || {}), id };
      downloadICS(`garbha-${id}.ics`, [ev]);
    });
  });
}

const downloadAllIcsBtn = document.getElementById("download-all-ics-btn");
if (downloadAllIcsBtn) {
  downloadAllIcsBtn.addEventListener("click", () => {
    const evMap = currentSettings.events || DEFAULT_EVENTS;
    const all = FUNCTION_META.map((meta) => ({
      ...DEFAULT_EVENTS[meta.id],
      ...(evMap[meta.id] || {}),
      id: meta.id
    }));
    downloadICS("garbha-all-wedding-events.ics", all);
  });
}

// Firestore + LocalStorage Settings, Blessings & RSVPs
function mergeSettings(raw) {
  const merged = { ...DEFAULT_SETTINGS, ...(raw || {}) };
  merged.events = {};
  FUNCTION_META.forEach((meta) => {
    merged.events[meta.id] = {
      ...DEFAULT_EVENTS[meta.id],
      ...((raw && raw.events && raw.events[meta.id]) || {})
    };
  });
  return merged;
}

function readLocalSettings() {
  try {
    return mergeSettings(JSON.parse(localStorage.getItem("garbha_settings") || "{}"));
  } catch {
    return mergeSettings({});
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

function renderFamilyList(ulId, rawLines) {
  const ul = document.getElementById(ulId);
  if (!ul) return;
  const lines = String(rawLines || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  ul.innerHTML = lines.map((line) => {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0) {
      const label = line.slice(0, colonIdx + 1);
      const val = line.slice(colonIdx + 1).trim();
      return `<li><strong>${esc(label)}</strong> ${esc(val)}</li>`;
    }
    return `<li>${esc(line)}</li>`;
  }).join("");
}

function applySettings(cfg) {
  const s = mergeSettings(cfg);
  currentSettings = s;

  document.getElementById("live-update-text").textContent = s.liveUpdate;
  document.getElementById("day1-gallery-link").href = s.day1Gallery;
  document.getElementById("day2-gallery-link").href = s.day2Gallery;

  // Apply bound text fields
  const textKeys = [
    "gateKicker",
    "heroMeta",
    "heroNarrative",
    "countdownSub",
    "sec_gallery_title",
    "box_fotoowl_copy",
    "sec_blessings_title",
    "sec_rsvp_title",
    "box_shagun_copy",
    "sec_fam_title",
    "fam_groom_kicker",
    "fam_bride_kicker",
    "sec_cal_title",
    "sec_cal_copy",
    "footer_text"
  ];
  textKeys.forEach((key) => {
    document.querySelectorAll(`[data-bind="${key}"]`).forEach((el) => {
      el.textContent = s[key] || DEFAULT_SETTINGS[key];
    });
  });

  document.querySelectorAll('[data-bind="heroNames"]').forEach((el) => {
    el.innerHTML = s.heroNames || DEFAULT_SETTINGS.heroNames;
  });

  renderFamilyList("groom-family-list", s.fam_groom_lines);
  renderFamilyList("bride-family-list", s.fam_bride_lines);

  // Apply all 8 functions' customizable fields
  FUNCTION_META.forEach((meta) => {
    const ev = s.events[meta.id];
    const spacerEl = document.querySelector(`[data-bind="spacer_${meta.id}"]`);
    if (spacerEl) {
      spacerEl.textContent = `${meta.num} • ${ev.title}`;
    }
    const dayEl = document.querySelector(`[data-bind="ev_${meta.id}_day"]`);
    if (dayEl) dayEl.textContent = ev.day;

    const titleEl = document.querySelector(`[data-bind="ev_${meta.id}_title"]`);
    if (titleEl) titleEl.textContent = ev.title;

    const descEl = document.querySelector(`[data-bind="ev_${meta.id}_desc"]`);
    if (descEl) descEl.textContent = ev.desc;

    const venueEl = document.querySelector(`[data-bind="ev_${meta.id}_venue"]`);
    if (venueEl) venueEl.textContent = ev.venue;

    const mapsEl = document.querySelector(`[data-bind-href="ev_${meta.id}_maps"]`);
    if (mapsEl) mapsEl.href = ev.maps;

    const btnEl = document.querySelector(`[data-bind="ev_${meta.id}_btn"]`);
    if (btnEl && ev.btn) btnEl.textContent = ev.btn;

    const secEl = document.querySelector(`.function-story[data-event-id="${meta.id}"]`);
    if (secEl) secEl.dataset.label = ev.title;
  });

  // Update countdown target if Sagan start time changed
  if (s.events.sagan && s.events.sagan.start) {
    const parsed = new Date(`${s.events.sagan.start}:00+05:30`).getTime();
    if (!Number.isNaN(parsed)) {
      countdownTargetTime = parsed;
      tickCountdown();
    }
  }

  // YouTube Live settings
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

  // Populate Admin form fields
  populateAdminForm(s);
  renderCalendarSection(s);
}

function buildAdminFunctionsEditor() {
  const container = document.getElementById("admin-functions-editor");
  if (!container) return;
  container.innerHTML = FUNCTION_META.map((meta) => `
    <div class="admin-fn-card">
      <p class="admin-fn-header">${meta.num} &bull; ${esc(DEFAULT_EVENTS[meta.id].title)}</p>
      <div class="input-group">
        <label for="adm-ev-${meta.id}-day">Date &amp; Time Label</label>
        <input type="text" id="adm-ev-${meta.id}-day" />
      </div>
      <div class="input-group">
        <label for="adm-ev-${meta.id}-title">Function Title</label>
        <input type="text" id="adm-ev-${meta.id}-title" />
      </div>
      <div class="input-group">
        <label for="adm-ev-${meta.id}-desc">Description</label>
        <textarea id="adm-ev-${meta.id}-desc" rows="2"></textarea>
      </div>
      <div class="input-group">
        <label for="adm-ev-${meta.id}-venue">Venue Name &amp; Address</label>
        <input type="text" id="adm-ev-${meta.id}-venue" />
      </div>
      <div class="input-group">
        <label for="adm-ev-${meta.id}-maps">Google Maps URL</label>
        <input type="url" id="adm-ev-${meta.id}-maps" placeholder="https://maps.app.goo.gl/..." />
      </div>
      ${meta.hasBtn ? `
      <div class="input-group">
        <label for="adm-ev-${meta.id}-btn">Action Button Text</label>
        <input type="text" id="adm-ev-${meta.id}-btn" />
      </div>` : ""}
      <div class="input-pair">
        <div class="input-group">
          <label for="adm-ev-${meta.id}-start">Calendar Start (IST)</label>
          <input type="datetime-local" id="adm-ev-${meta.id}-start" />
        </div>
        <div class="input-group">
          <label for="adm-ev-${meta.id}-end">Calendar End (IST)</label>
          <input type="datetime-local" id="adm-ev-${meta.id}-end" />
        </div>
      </div>
    </div>
  `).join("");
}
buildAdminFunctionsEditor();

function populateAdminForm(s) {
  document.getElementById("admin-update-input").value = s.liveUpdate || "";
  document.getElementById("admin-yt-input").value = s.youtubeUrl || "";
  document.getElementById("admin-day1-input").value = s.day1Gallery || "";
  document.getElementById("admin-day2-input").value = s.day2Gallery || "";

  document.getElementById("admin-gate-kicker").value = s.gateKicker || "";
  document.getElementById("admin-hero-meta").value = s.heroMeta || "";
  document.getElementById("admin-hero-names").value = s.heroNames || "";
  document.getElementById("admin-hero-narrative").value = s.heroNarrative || "";
  document.getElementById("admin-countdown-sub").value = s.countdownSub || "";
  document.getElementById("admin-gal-title").value = s.sec_gallery_title || "";
  document.getElementById("admin-fotoowl-copy").value = s.box_fotoowl_copy || "";
  document.getElementById("admin-blessings-title").value = s.sec_blessings_title || "";
  document.getElementById("admin-rsvp-title").value = s.sec_rsvp_title || "";
  document.getElementById("admin-shagun-copy").value = s.box_shagun_copy || "";
  document.getElementById("admin-cal-title").value = s.sec_cal_title || "";
  document.getElementById("admin-cal-copy").value = s.sec_cal_copy || "";
  document.getElementById("admin-fam-title").value = s.sec_fam_title || "";
  document.getElementById("admin-groom-kicker").value = s.fam_groom_kicker || "";
  document.getElementById("admin-groom-lines").value = s.fam_groom_lines || "";
  document.getElementById("admin-bride-kicker").value = s.fam_bride_kicker || "";
  document.getElementById("admin-bride-lines").value = s.fam_bride_lines || "";
  document.getElementById("admin-footer-text").value = s.footer_text || "";

  FUNCTION_META.forEach((meta) => {
    const ev = s.events[meta.id] || DEFAULT_EVENTS[meta.id];
    const dayInput = document.getElementById(`adm-ev-${meta.id}-day`);
    if (dayInput) dayInput.value = ev.day || "";
    const titleInput = document.getElementById(`adm-ev-${meta.id}-title`);
    if (titleInput) titleInput.value = ev.title || "";
    const descInput = document.getElementById(`adm-ev-${meta.id}-desc`);
    if (descInput) descInput.value = ev.desc || "";
    const venueInput = document.getElementById(`adm-ev-${meta.id}-venue`);
    if (venueInput) venueInput.value = ev.venue || "";
    const mapsInput = document.getElementById(`adm-ev-${meta.id}-maps`);
    if (mapsInput) mapsInput.value = ev.maps || "";
    const btnInput = document.getElementById(`adm-ev-${meta.id}-btn`);
    if (btnInput) btnInput.value = ev.btn || "";
    const startInput = document.getElementById(`adm-ev-${meta.id}-start`);
    if (startInput) startInput.value = ev.start || "";
    const endInput = document.getElementById(`adm-ev-${meta.id}-end`);
    if (endInput) endInput.value = ev.end || "";
  });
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
      const merged = mergeSettings(snap.data());
      writeLocalSettings(merged);
      applySettings(merged);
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

// Admin Tabs Switching
document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.adminTab;
    document.querySelectorAll(".admin-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
    document.querySelectorAll(".admin-tab-panel").forEach((panel) => {
      panel.hidden = panel.id !== target;
    });
  });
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
    populateAdminForm(currentSettings);
    renderAdmin();
  } else {
    pinErr.textContent = "Wrong PIN.";
  }
});

document.getElementById("admin-save-settings").addEventListener("click", async () => {
  const updatedEvents = {};
  FUNCTION_META.forEach((meta) => {
    const def = DEFAULT_EVENTS[meta.id];
    updatedEvents[meta.id] = {
      day: document.getElementById(`adm-ev-${meta.id}-day`)?.value.trim() || def.day,
      title: document.getElementById(`adm-ev-${meta.id}-title`)?.value.trim() || def.title,
      desc: document.getElementById(`adm-ev-${meta.id}-desc`)?.value.trim() || def.desc,
      venue: document.getElementById(`adm-ev-${meta.id}-venue`)?.value.trim() || def.venue,
      maps: document.getElementById(`adm-ev-${meta.id}-maps`)?.value.trim() || def.maps,
      btn: meta.hasBtn ? (document.getElementById(`adm-ev-${meta.id}-btn`)?.value.trim() || def.btn) : "",
      start: document.getElementById(`adm-ev-${meta.id}-start`)?.value || def.start,
      end: document.getElementById(`adm-ev-${meta.id}-end`)?.value || def.end
    };
  });

  const next = mergeSettings({
    liveUpdate: document.getElementById("admin-update-input").value.trim() || DEFAULT_SETTINGS.liveUpdate,
    youtubeUrl: document.getElementById("admin-yt-input").value.trim(),
    day1Gallery: document.getElementById("admin-day1-input").value.trim() || DEFAULT_SETTINGS.day1Gallery,
    day2Gallery: document.getElementById("admin-day2-input").value.trim() || DEFAULT_SETTINGS.day2Gallery,
    gateKicker: document.getElementById("admin-gate-kicker").value.trim() || DEFAULT_SETTINGS.gateKicker,
    heroMeta: document.getElementById("admin-hero-meta").value.trim() || DEFAULT_SETTINGS.heroMeta,
    heroNames: document.getElementById("admin-hero-names").value.trim() || DEFAULT_SETTINGS.heroNames,
    heroNarrative: document.getElementById("admin-hero-narrative").value.trim() || DEFAULT_SETTINGS.heroNarrative,
    countdownSub: document.getElementById("admin-countdown-sub").value.trim() || DEFAULT_SETTINGS.countdownSub,
    sec_gallery_title: document.getElementById("admin-gal-title").value.trim() || DEFAULT_SETTINGS.sec_gallery_title,
    box_fotoowl_copy: document.getElementById("admin-fotoowl-copy").value.trim() || DEFAULT_SETTINGS.box_fotoowl_copy,
    sec_blessings_title: document.getElementById("admin-blessings-title").value.trim() || DEFAULT_SETTINGS.sec_blessings_title,
    sec_rsvp_title: document.getElementById("admin-rsvp-title").value.trim() || DEFAULT_SETTINGS.sec_rsvp_title,
    box_shagun_copy: document.getElementById("admin-shagun-copy").value.trim() || DEFAULT_SETTINGS.box_shagun_copy,
    sec_cal_title: document.getElementById("admin-cal-title").value.trim() || DEFAULT_SETTINGS.sec_cal_title,
    sec_cal_copy: document.getElementById("admin-cal-copy").value.trim() || DEFAULT_SETTINGS.sec_cal_copy,
    sec_fam_title: document.getElementById("admin-fam-title").value.trim() || DEFAULT_SETTINGS.sec_fam_title,
    fam_groom_kicker: document.getElementById("admin-groom-kicker").value.trim() || DEFAULT_SETTINGS.fam_groom_kicker,
    fam_groom_lines: document.getElementById("admin-groom-lines").value.trim() || DEFAULT_SETTINGS.fam_groom_lines,
    fam_bride_kicker: document.getElementById("admin-bride-kicker").value.trim() || DEFAULT_SETTINGS.fam_bride_kicker,
    fam_bride_lines: document.getElementById("admin-bride-lines").value.trim() || DEFAULT_SETTINGS.fam_bride_lines,
    footer_text: document.getElementById("admin-footer-text").value.trim() || DEFAULT_SETTINGS.footer_text,
    events: updatedEvents
  });

  writeLocalSettings(next);
  applySettings(next);

  const msg = document.getElementById("admin-settings-msg");
  if (db) {
    try {
      await setDoc(doc(db, "settings", "site"), next, { merge: true });
      msg.textContent = "All changes synced live.";
      return;
    } catch {}
  }
  msg.textContent = "All changes saved locally.";
});

document.getElementById("admin-reset-defaults").addEventListener("click", async () => {
  const fresh = mergeSettings({});
  writeLocalSettings(fresh);
  applySettings(fresh);
  const msg = document.getElementById("admin-settings-msg");
  if (db) {
    try {
      await setDoc(doc(db, "settings", "site"), fresh);
      msg.textContent = "Reset to defaults & synced.";
      return;
    } catch {}
  }
  msg.textContent = "Reset to defaults.";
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

// Live Rose Petal Shower Throughout Background
function initRosePetalShower() {
  const container = document.getElementById("rose-petal-shower");
  if (!container) return;

  const isMobile = window.innerWidth <= 820;
  const petalCount = isMobile ? 22 : 36;
  const palette = [
    "radial-gradient(circle at 30% 28%, #F6B8C4 0%, #E37D94 55%, #C85570 100%)",
    "radial-gradient(circle at 30% 28%, #FAD0D8 0%, #EC93A8 58%, #D16B83 100%)",
    "radial-gradient(circle at 32% 25%, #EE94A8 0%, #D45E78 58%, #B33F59 100%)",
    "radial-gradient(circle at 30% 30%, #FCE1E6 0%, #F1A7B8 62%, #D97E93 100%)"
  ];

  container.innerHTML = "";
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement("span");
    petal.className = "rose-petal";

    const width = Math.round(10 + Math.random() * 11);
    const height = Math.round(width * (0.72 + Math.random() * 0.35));
    const leftPct = (Math.random() * 100).toFixed(2);
    const fallDuration = (10 + Math.random() * 11).toFixed(2);
    const swayDuration = (3.4 + Math.random() * 3.2).toFixed(2);
    const fallDelay = (-Math.random() * 18).toFixed(2);
    const driftX = ((Math.random() < 0.5 ? -1 : 1) * (24 + Math.random() * 52)).toFixed(1);
    const rotStart = (-45 + Math.random() * 35).toFixed(0);
    const rotEnd = (25 + Math.random() * 55).toFixed(0);
    const opacity = (0.34 + Math.random() * 0.28).toFixed(2);
    const gradient = palette[i % palette.length];

    petal.style.width = `${width}px`;
    petal.style.height = `${height}px`;
    petal.style.left = `${leftPct}%`;
    petal.style.background = gradient;
    petal.style.setProperty("--fall-duration", `${fallDuration}s`);
    petal.style.setProperty("--sway-duration", `${swayDuration}s`);
    petal.style.setProperty("--fall-delay", `${fallDelay}s`);
    petal.style.setProperty("--drift-x", `${driftX}px`);
    petal.style.setProperty("--rot-start", `${rotStart}deg`);
    petal.style.setProperty("--rot-end", `${rotEnd}deg`);
    petal.style.setProperty("--petal-opacity", opacity);

    fragment.appendChild(petal);
  }

  container.appendChild(fragment);
}

initRosePetalShower();
let petalResizeTimer = null;
window.addEventListener("resize", () => {
  clearTimeout(petalResizeTimer);
  petalResizeTimer = setTimeout(initRosePetalShower, 250);
}, { passive: true });
