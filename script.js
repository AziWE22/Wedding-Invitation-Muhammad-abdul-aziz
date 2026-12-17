/**
 * =========================================================
 * WEDDING INVITATION — JAVASCRIPT ANIMATIONS & INTERACTIVITY
 * =========================================================
 */

document.addEventListener("DOMContentLoaded", () => {
  initGuestNameFromURL();
  initParticleCanvas();
  initCoverGate();
  initCountdownTimer();
  initScrollEffects();
  initGalleryLightbox();
  initMapModal();
  initCopyAccounts();
  initRsvpGuestbook();
});

/* ---------------------------------------------------------
   1. PERSONALISASI NAMA TAMU DARI URL (?to=Nama+Tamu)
--------------------------------------------------------- */
function initGuestNameFromURL() {
  const params = new URLSearchParams(window.location.search);
  const guest = params.get("to");
  const guestEl = document.getElementById("guestName");
  const senderInput = document.getElementById("senderName");

  if (guest && guest.trim().length > 0 && guestEl) {
    const cleanName = guest.trim();
    guestEl.textContent = cleanName;
    if (senderInput) {
      senderInput.value = cleanName;
    }
  }
}

/* ---------------------------------------------------------
   2. ANIMASI PARTIKEL KELOPAK & KILAU EMAS (HTML5 CANVAS)
--------------------------------------------------------- */
function initParticleCanvas() {
  const canvas = document.getElementById("petalCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  const particles = [];
  const particleCount = Math.min(32, Math.floor(width / 42));

  class Petal {
    constructor(randomY = false) {
      this.reset(randomY);
    }

    reset(randomY = false) {
      this.x = Math.random() * width;
      this.y = randomY ? Math.random() * height : -20;
      this.size = 5 + Math.random() * 8;
      this.speedY = 0.5 + Math.random() * 1.1;
      this.speedX = -0.35 + Math.random() * 0.7;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.025;
      this.swayPhase = Math.random() * Math.PI * 2;
      this.isGoldSparkle = Math.random() > 0.68;
      this.opacity = 0.28 + Math.random() * 0.42;
    }

    update() {
      this.y += this.speedY;
      this.swayPhase += 0.02;
      this.x += this.speedX + Math.sin(this.swayPhase) * 0.45;
      this.angle += this.spin;

      if (this.y > height + 25 || this.x < -30 || this.x > width + 30) {
        this.reset(false);
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);
      ctx.globalAlpha = this.opacity;

      if (this.isGoldSparkle) {
        ctx.fillStyle = "#c5a46d";
        ctx.beginPath();
        ctx.arc(0, 0, this.size * 0.28, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Bentuk kelopak bunga lembut
        ctx.fillStyle = "#f7efe4";
        ctx.strokeStyle = "rgba(197, 164, 109, 0.35)";
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(0, -this.size * 0.6);
        ctx.bezierCurveTo(
          this.size * 0.55,
          -this.size * 0.25,
          this.size * 0.5,
          this.size * 0.5,
          0,
          this.size * 0.6
        );
        ctx.bezierCurveTo(
          -this.size * 0.5,
          this.size * 0.5,
          -this.size * 0.55,
          -this.size * 0.25,
          0,
          -this.size * 0.6
        );
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Petal(true));
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (const petal of particles) {
      petal.update();
      petal.draw();
    }
    requestAnimationFrame(animate);
  }

  animate();

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });
}

/* ---------------------------------------------------------
   3. BUKA UNDANGAN + AMBIENT CHIME AUDIO (WEB AUDIO API)
--------------------------------------------------------- */
function initCoverGate() {
  const coverGate = document.getElementById("coverGate");
  const openBtn = document.getElementById("openInvitationBtn");
  const floatingNav = document.getElementById("floatingNav");
  const audioBtn = document.getElementById("audioToggleBtn");

  if (!coverGate || !openBtn) return;

  const ambientPlayer = createGentleChimePlayer();

  openBtn.addEventListener("click", () => {
    coverGate.classList.add("is-opened");
    document.body.classList.remove("locked");

    if (floatingNav) floatingNav.classList.remove("d-none");
    if (audioBtn) audioBtn.classList.remove("d-none");

    // Animasi stagger elemen Hero setelah tirai terbuka
    setTimeout(() => {
      triggerHeroAnimations();
      initScrollRevealObserver();
    }, 350);

    // Putar alunan musik lembut otomatis saat undangan dibuka
    ambientPlayer.start();
    updateAudioButton(true);
  });

  if (audioBtn) {
    audioBtn.addEventListener("click", () => {
      const playing = ambientPlayer.toggle();
      updateAudioButton(playing);
    });
  }

  function updateAudioButton(isPlaying) {
    if (!audioBtn) return;
    const icon = document.getElementById("audioIcon");
    audioBtn.classList.toggle("is-playing", isPlaying);
    if (icon) {
      icon.className = isPlaying ? "bi bi-disc-fill" : "bi bi-volume-mute-fill";
    }
  }
}

function triggerHeroAnimations() {
  const heroItems = document.querySelectorAll(".hero-animate");
  heroItems.forEach((el) => {
    const delay = Number(el.dataset.delay || 0);
    setTimeout(() => {
      el.classList.add("is-visible");
    }, delay);
  });
}

/**
 * Menghasilkan alunan musik instrumental lembut (harp arpeggio) memakai Web Audio API
 * sehingga tidak bergantung pada file MP3 eksternal.
 */
function createGentleChimePlayer() {
  let audioCtx = null;
  let intervalId = null;
  let isPlaying = false;
  let step = 0;

  // Tangga nada pentatonis romantis (C major 9 / F major 7)
  const notes = [261.63, 329.63, 392.0, 493.88, 587.33, 493.88, 392.0, 329.63];

  function playNote(freq) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + 2.3);
  }

  function start() {
    if (isPlaying) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    isPlaying = true;
    playNote(notes[step % notes.length]);
    step++;

    intervalId = setInterval(() => {
      if (!isPlaying) return;
      playNote(notes[step % notes.length]);
      step++;
    }, 850);
  }

  function stop() {
    isPlaying = false;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function toggle() {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
    return isPlaying;
  }

  return { start, stop, toggle };
}

/* ---------------------------------------------------------
   4. COUNTDOWN MENUJU HARI BAHAGIA
--------------------------------------------------------- */
function initCountdownTimer() {
  const targetDate = new Date("2027-06-20T08:00:00+07:00").getTime();

  const daysEl = document.getElementById("cdDays");
  const hoursEl = document.getElementById("cdHours");
  const minsEl = document.getElementById("cdMinutes");
  const secsEl = document.getElementById("cdSeconds");

  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  function pad(num) {
    return String(num).padStart(2, "0");
  }

  function pulseElement(el, newValue) {
    if (el.textContent !== newValue) {
      el.textContent = newValue;
      el.classList.add("tick");
      setTimeout(() => el.classList.remove("tick"), 220);
    }
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    pulseElement(daysEl, pad(days));
    pulseElement(hoursEl, pad(hours));
    pulseElement(minsEl, pad(mins));
    pulseElement(secsEl, pad(secs));
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);
}

/* ---------------------------------------------------------
   5. SCROLL REVEAL, PARALLAX, PROGRESS BAR & ACTIVE NAV
--------------------------------------------------------- */
function initScrollRevealObserver() {
  const revealElements = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => {
            entry.target.classList.add("is-visible");
          }, delay);
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  revealElements.forEach((el) => observer.observe(el));
}

function initScrollEffects() {
  const progressBar = document.getElementById("scrollProgress");
  const heroBg = document.getElementById("heroBg");
  const navLinks = document.querySelectorAll("#floatingNav .nav-link");
  const sections = document.querySelectorAll("header[id], section[id]");

  window.addEventListener(
    "scroll",
    () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      // Progress bar atas
      if (progressBar && docHeight > 0) {
        const pct = Math.min(100, (scrollTop / docHeight) * 100);
        progressBar.style.width = `${pct}%`;
      }

      // Efek parallax lembut pada latar Hero
      if (heroBg && scrollTop < window.innerHeight * 1.2) {
        heroBg.style.transform = `translateY(${scrollTop * 0.24}px) scale(1.06)`;
      }

      // Sorot navigasi aktif berdasarkan posisi section
      let currentId = "hero";
      sections.forEach((sec) => {
        const top = sec.offsetTop - 180;
        if (scrollTop >= top) {
          currentId = sec.getAttribute("id");
        }
      });

      navLinks.forEach((link) => {
        const href = link.getAttribute("href");
        const isActive =
          href === `#${currentId}` ||
          (currentId === "quote" && href === "#hero") ||
          (currentId === "kisah" && href === "#mempelai") ||
          (currentId === "hadiah" && href === "#rsvp");
        link.classList.toggle("active", isActive);
      });
    },
    { passive: true }
  );
}

/* ---------------------------------------------------------
   6. GALERI LIGHTBOX MODAL
--------------------------------------------------------- */
function initGalleryLightbox() {
  const modalEl = document.getElementById("lightboxModal");
  const modalImg = document.getElementById("lightboxImg");
  const modalCap = document.getElementById("lightboxCaption");
  const items = document.querySelectorAll(".gallery-item");

  if (!modalEl || !modalImg || items.length === 0) return;

  const modal = new bootstrap.Modal(modalEl);

  items.forEach((item) => {
    item.addEventListener("click", () => {
      modalImg.src = item.dataset.src || "";
      modalCap.textContent = item.dataset.caption || "";
      modal.show();
    });
  });
}

/* ---------------------------------------------------------
   7. MODAL LOKASI GOOGLE MAPS
--------------------------------------------------------- */
function initMapModal() {
  const mapModalEl = document.getElementById("mapModal");
  const locationText = document.getElementById("mapLocationText");
  const mapsLink = document.getElementById("googleMapsLink");

  if (!mapModalEl) return;

  mapModalEl.addEventListener("show.bs.modal", (event) => {
    const trigger = event.relatedTarget;
    const loc = trigger?.getAttribute("data-location") || "Jakarta";
    if (locationText) locationText.textContent = loc;
    if (mapsLink) {
      mapsLink.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc)}`;
    }
  });
}

/* ---------------------------------------------------------
   8. SALIN NOMOR REKENING & TOAST
--------------------------------------------------------- */
function initCopyAccounts() {
  const buttons = document.querySelectorAll(".copy-btn");
  buttons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy || "";
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Nomor rekening ${value} berhasil disalin!`);
      } catch {
        showToast(`Silakan salin manual: ${value}`);
      }
    });
  });
}

function showToast(message) {
  const toastEl = document.getElementById("liveToast");
  const toastMsg = document.getElementById("toastMessage");
  if (!toastEl || !toastMsg) return;

  toastMsg.textContent = message;
  const toast = bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2800 });
  toast.show();
}

/* ---------------------------------------------------------
   9. RSVP & BUKU TAMU INTERAKTIF (LOCALSTORAGE)
--------------------------------------------------------- */
function initRsvpGuestbook() {
  const STORAGE_KEY = "wedding_nadia_dimas_wishes_v1";
  const form = document.getElementById("rsvpForm");
  const listEl = document.getElementById("wishesList");
  const countEl = document.getElementById("wishCount");

  if (!form || !listEl) return;

  const defaultWishes = [
    {
      name: "Pak Syahril",
      attendance: "Hadir",
      guests: "2",
      message: "Selamat menempuh hidup baru Nadia & Dimas. Semoga menjadi keluarga sakinah, mawaddah, warahmah!",
      time: "Baru saja",
    },
    {
      name: "Rina & Keluarga",
      attendance: "Hadir",
      guests: "2",
      message: "Barakallahu lakuma wa baraka 'alaikuma. Turut berbahagia atas hari spesial kalian!",
      time: "1 jam lalu",
    },
    {
      name: "Budi Santoso",
      attendance: "Ragu",
      guests: "1",
      message: "Semoga lancar sampai hari H! InsyaAllah diusahakan hadir saat resepsi.",
      time: "3 jam lalu",
    },
  ];

  function loadWishes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Abaikan jika storage diblokir
    }
    return defaultWishes;
  }

  function saveWishes(wishes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Abaikan jika storage diblokir
    }
  }

  function badgeClass(status) {
    if (status === "Hadir") return "hadir";
    if (status === "Ragu") return "ragu";
    return "tidak";
  }

  function renderWishes(wishes) {
    listEl.innerHTML = "";
    wishes.forEach((item) => {
      const card = document.createElement("div");
      card.className = "wish-item";

      const header = document.createElement("div");
      header.className = "d-flex justify-content-between align-items-center mb-1";

      const nameEl = document.createElement("strong");
      nameEl.textContent = item.name;

      const badge = document.createElement("span");
      badge.className = `wish-badge ${badgeClass(item.attendance)}`;
      badge.textContent = item.attendance;

      header.appendChild(nameEl);
      header.appendChild(badge);

      const msgEl = document.createElement("p");
      msgEl.className = "mb-1 small";
      msgEl.textContent = item.message;

      const timeEl = document.createElement("small");
      timeEl.className = "text-muted-custom";
      timeEl.style.fontSize = "0.75rem";
      timeEl.textContent = `${item.time} • ${item.guests} Tamu`;

      card.appendChild(header);
      card.appendChild(msgEl);
      card.appendChild(timeEl);
      listEl.appendChild(card);
    });

    if (countEl) {
      countEl.textContent = `${wishes.length} Ucapan`;
    }
  }

  let wishes = loadWishes();
  renderWishes(wishes);

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("senderName").value.trim();
    const attendance = document.getElementById("attendance").value;
    const guests = document.getElementById("guestCount").value;
    const message = document.getElementById("wishMessage").value.trim();

    if (!name || !message) {
      showToast("Mohon isi nama dan ucapan terlebih dahulu.");
      return;
    }

    const newWish = {
      name,
      attendance,
      guests,
      message,
      time: "Baru saja",
    };

    wishes = [newWish, ...wishes];
    saveWishes(wishes);
    renderWishes(wishes);

    form.reset();
    showToast("Terima kasih! Ucapan & RSVP Anda telah tercatat.");
  });
}
