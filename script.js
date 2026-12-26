/* =====================================================
   CONFIGURACIÓN PERSONALIZABLE DEL EVENTO
   Puedes editar el número de WhatsApp (con código de país,
   sin + ni espacios) cuando quieras enlazarlo directo.
   ===================================================== */
const EVENT_CONFIG = {
  honoree: "Isabella Pérez",
  dateISO: "2027-01-16T17:00:00", // Sábado 16/01/2027 a las 5:00 PM
  dateDisplay: "Sábado 16 de enero de 2027",
  timeDisplay: "5:00 PM",
  locationName: "Mi Casa",
  whatsappNumber: "", // Ejemplo: "584121234567" (si se deja vacío, abre WhatsApp para elegir contacto)
};

/* =====================================================
   1. SISTEMA DE CONFETI EN CANVAS (ALEGRE Y FESTIVO)
   ===================================================== */
const confettiCanvas = document.getElementById("confetti-canvas");
const ctx = confettiCanvas.getContext("2d");
let particles = [];
let confettiAnimId = null;

const CONFETTI_COLORS = [
  "#ff1f6e",
  "#ff5c97",
  "#ffb800",
  "#ff7a59",
  "#a855f7",
  "#14b8a6",
  "#ffd166",
  "#ffffff",
];

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function launchConfetti(count = 110, originX = window.innerWidth / 2, originY = window.innerHeight * 0.45) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = 4 + Math.random() * 11;
    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 5.5,
      size: 6 + Math.random() * 7,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 14,
      shape: Math.random() > 0.35 ? "rect" : "circle",
      life: 1,
      decay: 0.008 + Math.random() * 0.008,
    });
  }
  if (!confettiAnimId) {
    animateConfetti();
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  particles = particles.filter((p) => p.life > 0 && p.y < confettiCanvas.height + 40);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.24; // gravedad suave
    p.vx *= 0.99;
    p.rotation += p.vRot;
    p.life -= p.decay;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;

    if (p.shape === "rect") {
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (particles.length > 0) {
    confettiAnimId = requestAnimationFrame(animateConfetti);
  } else {
    confettiAnimId = null;
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}

/* =====================================================
   2. VALS CLÁSICO DE XV AÑOS EN 3/4 (WEB AUDIO API)
   "El Danubio Azul" (vals clásico) con acompañamiento
   suave de piano/cajita musical — funciona 100% sin archivos externos
   ===================================================== */
let audioCtx = null;
let musicPlaying = false;
let musicTimer = null;
let waltzStep = 0;

// Compás 3/4 (tempo vals alegre ~158 BPM -> 380ms por tiempo)
const WALTZ_BEAT_MS = 380;

const CHORDS = {
  C: { bass: 130.81, notes: [261.63, 329.63, 392.0] },      // Do mayor
  G7: { bass: 98.0, notes: [246.94, 293.66, 349.23] },      // Sol7
};

// 16 compases x 3 tiempos = 48 tiempos del Vals clásico de XV años
const WALTZ_SCORE = [
  // Compás 1 (C): C5 - E5 - G5
  { chord: "C", beat: 1, mel: 523.25, dur: 0.36 },
  { chord: "C", beat: 2, mel: 659.25, dur: 0.36 },
  { chord: "C", beat: 3, mel: 783.99, dur: 0.36 },
  // Compás 2 (C): G5 sostenido
  { chord: "C", beat: 1, mel: 783.99, dur: 0.95 },
  { chord: "C", beat: 2, mel: null },
  { chord: "C", beat: 3, mel: null },
  // Compás 3 (C): - E6 - E6
  { chord: "C", beat: 1, mel: null },
  { chord: "C", beat: 2, mel: 1318.51, dur: 0.32 },
  { chord: "C", beat: 3, mel: 1318.51, dur: 0.32 },
  // Compás 4 (C): - C6 - C6
  { chord: "C", beat: 1, mel: null },
  { chord: "C", beat: 2, mel: 1046.5, dur: 0.32 },
  { chord: "C", beat: 3, mel: 1046.5, dur: 0.32 },

  // Compás 5 (C): C5 - E5 - G5
  { chord: "C", beat: 1, mel: 523.25, dur: 0.36 },
  { chord: "C", beat: 2, mel: 659.25, dur: 0.36 },
  { chord: "C", beat: 3, mel: 783.99, dur: 0.36 },
  // Compás 6 (C): G5 sostenido
  { chord: "C", beat: 1, mel: 783.99, dur: 0.95 },
  { chord: "C", beat: 2, mel: null },
  { chord: "C", beat: 3, mel: null },
  // Compás 7 (G7): - F6 - F6
  { chord: "G7", beat: 1, mel: null },
  { chord: "G7", beat: 2, mel: 1396.91, dur: 0.32 },
  { chord: "G7", beat: 3, mel: 1396.91, dur: 0.32 },
  // Compás 8 (G7): - B5 - B5
  { chord: "G7", beat: 1, mel: null },
  { chord: "G7", beat: 2, mel: 987.77, dur: 0.32 },
  { chord: "G7", beat: 3, mel: 987.77, dur: 0.32 },

  // Compás 9 (G7): B4 - D5 - A5
  { chord: "G7", beat: 1, mel: 493.88, dur: 0.36 },
  { chord: "G7", beat: 2, mel: 587.33, dur: 0.36 },
  { chord: "G7", beat: 3, mel: 880.0, dur: 0.36 },
  // Compás 10 (G7): A5 sostenido
  { chord: "G7", beat: 1, mel: 880.0, dur: 0.95 },
  { chord: "G7", beat: 2, mel: null },
  { chord: "G7", beat: 3, mel: null },
  // Compás 11 (G7): - F6 - F6
  { chord: "G7", beat: 1, mel: null },
  { chord: "G7", beat: 2, mel: 1396.91, dur: 0.32 },
  { chord: "G7", beat: 3, mel: 1396.91, dur: 0.32 },
  // Compás 12 (G7): - B5 - B5
  { chord: "G7", beat: 1, mel: null },
  { chord: "G7", beat: 2, mel: 987.77, dur: 0.32 },
  { chord: "G7", beat: 3, mel: 987.77, dur: 0.32 },

  // Compás 13 (G7): B4 - D5 - A5
  { chord: "G7", beat: 1, mel: 493.88, dur: 0.36 },
  { chord: "G7", beat: 2, mel: 587.33, dur: 0.36 },
  { chord: "G7", beat: 3, mel: 880.0, dur: 0.36 },
  // Compás 14 (C): G5 sostenido
  { chord: "C", beat: 1, mel: 783.99, dur: 0.95 },
  { chord: "C", beat: 2, mel: null },
  { chord: "C", beat: 3, mel: null },
  // Compás 15 (C): - E6 - E6
  { chord: "C", beat: 1, mel: null },
  { chord: "C", beat: 2, mel: 1318.51, dur: 0.32 },
  { chord: "C", beat: 3, mel: 1318.51, dur: 0.32 },
  // Compás 16 (C): C6 resolución suave
  { chord: "C", beat: 1, mel: 1046.5, dur: 0.85 },
  { chord: "C", beat: 2, mel: null },
  { chord: "C", beat: 3, mel: null },
];

function playSoftVoice(freq, duration, peakGain, type = "sine") {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0005, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0005, now + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.05);
}

function scheduleNextWaltzBeat() {
  if (!musicPlaying) return;
  const step = WALTZ_SCORE[waltzStep % WALTZ_SCORE.length];
  const chordData = CHORDS[step.chord];

  // Acompañamiento de vals 3/4: tiempo 1 bajo cálido, tiempos 2 y 3 acorde suave
  if (step.beat === 1) {
    playSoftVoice(chordData.bass, 0.45, 0.045, "sine");
  } else {
    chordData.notes.forEach((n) => playSoftVoice(n, 0.22, 0.015, "sine"));
  }

  // Melodía cristalina estilo cajita musical / celesta
  if (step.mel) {
    playSoftVoice(step.mel, step.dur, 0.055, "triangle");
    playSoftVoice(step.mel * 2, step.dur * 0.65, 0.012, "sine");
  }

  waltzStep++;
  musicTimer = setTimeout(scheduleNextWaltzBeat, WALTZ_BEAT_MS);
}

const musicToggleBtn = document.getElementById("music-toggle");
const musicLabel = document.getElementById("music-label");

function setMusicState(shouldPlay) {
  if (shouldPlay) {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioCtx = new AudioContextClass();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    musicPlaying = true;
    musicToggleBtn.classList.add("playing");
    musicToggleBtn.setAttribute("aria-pressed", "true");
    musicLabel.textContent = "Vals ♪";
    clearTimeout(musicTimer);
    scheduleNextWaltzBeat();
  } else {
    musicPlaying = false;
    clearTimeout(musicTimer);
    musicToggleBtn.classList.remove("playing");
    musicToggleBtn.setAttribute("aria-pressed", "false");
    musicLabel.textContent = "Vals";
  }
}

musicToggleBtn.addEventListener("click", () => {
  setMusicState(!musicPlaying);
  showToast(musicPlaying ? "🎻 Vals de XV años activado" : "🔇 Vals en pausa");
});

/* =====================================================
   3. APERTURA DEL SOBRE INTERACTIVO
   ===================================================== */
const introOverlay = document.getElementById("intro-overlay");
const envelopeCard = document.getElementById("envelope-card");
const openInviteBtn = document.getElementById("open-invite-btn");
const openInviteCta = document.getElementById("open-invite-cta");

document.body.classList.add("locked");

function openInvitation() {
  if (envelopeCard.classList.contains("opening")) return;
  envelopeCard.classList.add("opening");
  launchConfetti(140, window.innerWidth / 2, window.innerHeight * 0.45);
  setMusicState(true);

  setTimeout(() => {
    introOverlay.classList.add("is-hidden");
    document.body.classList.remove("locked");
    launchConfetti(90, window.innerWidth * 0.25, window.innerHeight * 0.3);
    launchConfetti(90, window.innerWidth * 0.75, window.innerHeight * 0.3);
  }, 560);

  setTimeout(() => {
    introOverlay.style.display = "none";
  }, 1350);
}

envelopeCard.addEventListener("click", openInvitation);
openInviteBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  openInvitation();
});
openInviteCta.addEventListener("click", openInvitation);

/* Botones de confeti */
document.getElementById("confetti-btn").addEventListener("click", () => {
  launchConfetti(120, window.innerWidth / 2, window.innerHeight * 0.4);
  showToast("🎉 ¡Que viva Isabella en sus XV!");
});

document.getElementById("footer-confetti-btn").addEventListener("click", () => {
  launchConfetti(150, window.innerWidth / 2, window.innerHeight * 0.65);
});

/* =====================================================
   4. CUENTA REGRESIVA EN VIVO (16/01/2027 5:00 PM)
   ===================================================== */
const targetDate = new Date(EVENT_CONFIG.dateISO).getTime();
const cdDays = document.getElementById("cd-days");
const cdHours = document.getElementById("cd-hours");
const cdMins = document.getElementById("cd-mins");
const cdSecs = document.getElementById("cd-secs");
const cdStatus = document.getElementById("countdown-status");

function pad(n) {
  return String(n).padStart(2, "0");
}

function updateCountdown() {
  const now = Date.now();
  const diff = targetDate - now;

  if (diff <= 0) {
    cdDays.textContent = "00";
    cdHours.textContent = "00";
    cdMins.textContent = "00";
    cdSecs.textContent = "00";
    cdStatus.textContent = "🎉 ¡Llegó el gran día! ¡A celebrar los XV años de Isabella Pérez! 🎂";
    return;
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);

  cdDays.textContent = pad(days);
  cdHours.textContent = pad(hours);
  cdMins.textContent = pad(mins);
  cdSecs.textContent = pad(secs);
}

updateCountdown();
setInterval(updateCountdown, 1000);

/* =====================================================
   5. EFECTO TILT 3D EN LA FOTO PRINCIPAL
   ===================================================== */
const tiltCard = document.getElementById("tilt-card");
if (tiltCard && window.matchMedia("(pointer: fine)").matches) {
  tiltCard.addEventListener("mousemove", (e) => {
    const rect = tiltCard.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    tiltCard.style.transform = `perspective(900px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg)`;
  });

  tiltCard.addEventListener("mouseleave", () => {
    tiltCard.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
  });
}

/* =====================================================
   6. GALERÍA AYER & HOY (POLAROIDS / COMPARADOR / LIGHTBOX)
   ===================================================== */
const segButtons = document.querySelectorAll(".seg-btn");
const viewPolaroids = document.getElementById("view-polaroids");
const viewSlider = document.getElementById("view-slider");

segButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    segButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");

    const mode = btn.dataset.view;
    if (mode === "slider") {
      viewPolaroids.classList.add("hidden");
      viewSlider.classList.remove("hidden");
    } else {
      viewSlider.classList.add("hidden");
      viewPolaroids.classList.remove("hidden");
    }
  });
});

// Deslizador Ayer / Hoy
const compareRange = document.getElementById("compare-range");
const compareBeforeWrap = document.getElementById("compare-before-wrap");
const compareDivider = document.getElementById("compare-divider");

function updateCompare(val) {
  const rightClip = 100 - Number(val);
  compareBeforeWrap.style.clipPath = `inset(0 ${rightClip}% 0 0)`;
  compareDivider.style.left = `${val}%`;
}

compareRange.addEventListener("input", (e) => updateCompare(e.target.value));
updateCompare(50);

// Lightbox al tocar cualquier Polaroid
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightbox-img");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.getElementById("lightbox-close");

document.querySelectorAll("[data-lightbox]").forEach((card) => {
  card.addEventListener("click", () => {
    lightboxImg.src = card.dataset.lightbox;
    lightboxCaption.textContent = card.dataset.caption || "";
    lightbox.classList.remove("hidden");
    launchConfetti(45, window.innerWidth / 2, window.innerHeight * 0.5);
  });
});

function closeLightbox() {
  lightbox.classList.add("hidden");
}

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lightbox.classList.contains("hidden")) {
    closeLightbox();
  }
});

/* =====================================================
   7. CALENDARIO (GOOGLE CALENDAR + ARCHIVO .ICS) Y UBICACIÓN
   ===================================================== */
function openGoogleCalendar() {
  const title = encodeURIComponent(`Mis XV Años · ${EVENT_CONFIG.honoree}`);
  const details = encodeURIComponent(
    `¡Te esperamos para celebrar los 15 años de ${EVENT_CONFIG.honoree}! Música, baile, pastel y mucha alegría.`
  );
  const location = encodeURIComponent(EVENT_CONFIG.locationName);
  // 16 enero 2027, 5:00 PM a 11:30 PM (hora local)
  const dates = "20270116T170000/20270116T233000";
  const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
  window.open(url, "_blank", "noopener,noreferrer");
  showToast("📆 Abriendo Google Calendar...");
}

function downloadICS() {
  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//XV Isabella Perez//ES",
    "BEGIN:VEVENT",
    "DTSTART:20270116T170000",
    "DTEND:20270116T233000",
    `SUMMARY:Mis XV Años · ${EVENT_CONFIG.honoree}`,
    `DESCRIPTION:¡Ven a celebrar los 15 años de ${EVENT_CONFIG.honoree}!`,
    `LOCATION:${EVENT_CONFIG.locationName}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "XV-Isabella-Perez-16-Ene-2027.ics";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
  showToast("📅 Archivo de calendario descargado");
}

function openWhatsApp(message) {
  const encoded = encodeURIComponent(message);
  const base = EVENT_CONFIG.whatsappNumber
    ? `https://wa.me/${EVENT_CONFIG.whatsappNumber}?text=${encoded}`
    : `https://wa.me/?text=${encoded}`;
  window.open(base, "_blank", "noopener,noreferrer");
}

document.getElementById("hero-calendar-btn").addEventListener("click", openGoogleCalendar);
document.getElementById("add-gcal-btn").addEventListener("click", openGoogleCalendar);
document.getElementById("download-ics-btn").addEventListener("click", downloadICS);
document.getElementById("location-btn").addEventListener("click", () => {
  openWhatsApp(
    `¡Hola! 🏡 Me encantaría ir a los XV años de ${EVENT_CONFIG.honoree} el sábado 16/01/2027 a las 5:00 PM. ¿Me compartes la ubicación exacta de tu casa? 💖`
  );
});

/* =====================================================
   8. MURO DE BUENOS DESEOS (CON LOCALSTORAGE)
   ===================================================== */
const WISHES_KEY = "isabella_xv_wishes_v2";
const NOTE_PASTELS = ["#fff3f7", "#fff8dc", "#f3e8ff", "#e6fffa", "#ffeef5"];

const DEFAULT_WISHES = [
  {
    name: "Tu Familia 💖",
    message: "¡Qué orgullo verte cumplir 15 años, Isa! Que nunca se apague esa sonrisa tan hermosa que ilumina nuestra casa.",
    song: "Cualquier temazo para bailar todos juntos",
    emoji: "👑",
  },
  {
    name: "Tus Amigas ✨",
    message: "¡Oficialmente llegan tus XV! Nos vemos el sábado 16 de enero listas para la pista y mil fotos.",
    song: "Pop alegre y merengue para abrir la pista",
    emoji: "💃",
  },
  {
    name: "Invitado Especial 🎉",
    message: "¡Feliz cumpleaños adelantado, Isabella! Que esta nueva etapa venga cargada de sueños cumplidos y alegrías.",
    song: "Hora Loca & Salsa",
    emoji: "🎉",
  },
];

function loadWishes() {
  try {
    const saved = localStorage.getItem(WISHES_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (_) {}
  return [...DEFAULT_WISHES];
}

function saveWishes(list) {
  try {
    localStorage.setItem(WISHES_KEY, JSON.stringify(list));
  } catch (_) {}
}

let wishes = loadWishes();
let selectedEmoji = "💖";

const wishesListEl = document.getElementById("wishes-list");
const wishCountEl = document.getElementById("wish-count");

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function renderWishes() {
  wishesListEl.innerHTML = wishes
    .map((w, idx) => {
      const bg = NOTE_PASTELS[idx % NOTE_PASTELS.length];
      const songHtml = w.song
        ? `<span class="wish-song">🎵 ${escapeHtml(w.song)}</span>`
        : "";
      return `
        <article class="wish-note" style="--note-bg:${bg}">
          <div class="wish-note-top">
            <span class="wish-author">${escapeHtml(w.name)}</span>
            <span class="wish-sticker">${escapeHtml(w.emoji || "💖")}</span>
          </div>
          <p class="wish-text">${escapeHtml(w.message)}</p>
          ${songHtml}
        </article>
      `;
    })
    .join("");

  wishCountEl.textContent = `${wishes.length} ${wishes.length === 1 ? "mensaje" : "mensajes"}`;
}

renderWishes();

document.querySelectorAll(".emoji-opt").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".emoji-opt").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    selectedEmoji = btn.dataset.emoji;
  });
});

document.getElementById("wish-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const nameInput = document.getElementById("wish-name");
  const msgInput = document.getElementById("wish-message");
  const songInput = document.getElementById("wish-song");

  const name = nameInput.value.trim();
  const message = msgInput.value.trim();
  const song = songInput.value.trim();

  if (!name || !message) return;

  wishes.unshift({ name, message, song, emoji: selectedEmoji });
  saveWishes(wishes);
  renderWishes();

  nameInput.value = "";
  msgInput.value = "";
  songInput.value = "";

  launchConfetti(70, window.innerWidth * 0.65, window.innerHeight * 0.5);
  showToast("💌 ¡Tu deseo se publicó en el muro de Isabella!");
});

/* =====================================================
   9. CONFIRMACIÓN DE ASISTENCIA (RSVP) + PASE VIP
   ===================================================== */
const RSVP_KEY = "isabella_xv_rsvp_v2";
const rsvpForm = document.getElementById("rsvp-form");
const vipPass = document.getElementById("vip-pass");
const vipGuestName = document.getElementById("vip-guest-name");
const vipGuestCount = document.getElementById("vip-guest-count");
const vipStatusMsg = document.getElementById("vip-status-msg");

let currentRsvp = null;

function showVipPass(data) {
  currentRsvp = data;
  rsvpForm.classList.add("hidden");
  vipPass.classList.remove("hidden");

  vipGuestName.textContent = data.name;
  if (data.attendance === "si") {
    vipGuestCount.textContent = "Personal (1 persona)";
    vipStatusMsg.textContent =
      "¡Yay! 🎉 Toma una captura de tu Pase VIP personal y envíanos tu confirmación por WhatsApp.";
  } else {
    vipGuestCount.textContent = "Con cariño desde lejos";
    vipStatusMsg.textContent =
      "¡Te vamos a extrañar muchísimo! 💖 Gracias por avisarnos y enviar tu cariño a Isabella.";
  }
}

// Cargar RSVP guardado si el invitado vuelve a abrir la página
try {
  const savedRsvp = localStorage.getItem(RSVP_KEY);
  if (savedRsvp) {
    showVipPass(JSON.parse(savedRsvp));
  }
} catch (_) {}

rsvpForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("rsvp-name").value.trim();
  const attendance = document.querySelector('input[name="attendance"]:checked').value;
  const note = document.getElementById("rsvp-note").value.trim();

  if (!name) return;

  const data = { name, attendance, note };
  try {
    localStorage.setItem(RSVP_KEY, JSON.stringify(data));
  } catch (_) {}

  showVipPass(data);
  if (attendance === "si") {
    launchConfetti(150, window.innerWidth / 2, window.innerHeight * 0.5);
    showToast("🎟️ ¡Pase personal confirmado! Nos vemos el 16 de enero");
  } else {
    showToast("💖 Gracias por responder");
  }
});

document.getElementById("edit-rsvp-btn").addEventListener("click", () => {
  vipPass.classList.add("hidden");
  rsvpForm.classList.remove("hidden");
});

document.getElementById("send-whatsapp-btn").addEventListener("click", () => {
  if (!currentRsvp) return;
  const text =
    currentRsvp.attendance === "si"
      ? `¡Hola! 🎉 Confirmo mi asistencia personal a los XV años de ${EVENT_CONFIG.honoree} (${EVENT_CONFIG.dateDisplay}, ${EVENT_CONFIG.timeDisplay} en ${EVENT_CONFIG.locationName}).\n👤 Nombre: ${currentRsvp.name}\n🎟️ Pase personal (1 persona)${currentRsvp.note ? `\n💬 Nota: ${currentRsvp.note}` : ""}`
      : `¡Hola! 💖 Soy ${currentRsvp.name}. Lamentablemente no podré asistir a los XV años de ${EVENT_CONFIG.honoree}, pero le envío todo mi cariño y mejores deseos.${currentRsvp.note ? `\n💬 Nota: ${currentRsvp.note}` : ""}`;
  openWhatsApp(text);
});

/* =====================================================
   10. SCROLL REVEAL & TOAST
   ===================================================== */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

const toastEl = document.getElementById("toast");
let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 3000);
}
