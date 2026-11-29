(() => {
  "use strict";

  const STORAGE_KEYS = {
    template: "wedding_template_settings_v1",
    rsvp: "wedding_rsvp_v1",
    wishes: "wedding_wishes_v1",
  };

  const DEFAULT_TEMPLATE = {
    theme: "ivory",
    partnerOne: "Elena Vance",
    partnerTwo: "Julian Mercer",
    date: "2027-06-19",
    venue: "Villa Aurelia, Napa Valley",
  };

  const DEFAULT_WISHES = [
    {
      id: "seed-1",
      author: "Clara & Mateo",
      message: "Counting down the days until we raise a glass to you both under the Napa olive trees!",
      createdAt: "Nov 14, 2026",
    },
    {
      id: "seed-2",
      author: "Aunt Evelyn",
      message: "Wishing you a lifetime of slow Sunday mornings, laughter, and endless adventures together.",
      createdAt: "Nov 22, 2026",
    },
  ];

  // ---------- Storage Helpers ----------
  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function removeStorage(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  // ---------- UI Utilities ----------
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("visible");
    }, 2800);
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return "June 19, 2027";
    const parsed = new Date(`${isoDate}T16:00:00`);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  function getInitials(nameOne, nameTwo) {
    const first = (nameOne || "E").trim().charAt(0).toUpperCase();
    const second = (nameTwo || "J").trim().charAt(0).toUpperCase();
    return `${first} & ${second}`;
  }

  // ---------- Template Customizer & Countdown ----------
  let activeSettings = { ...DEFAULT_TEMPLATE, ...readStorage(STORAGE_KEYS.template, {}) };
  let countdownInterval = null;

  function applyTemplateSettings(settings) {
    activeSettings = { ...DEFAULT_TEMPLATE, ...settings };
    document.documentElement.setAttribute("data-theme", activeSettings.theme);

    document.querySelectorAll("[data-partner-one]").forEach((el) => {
      el.textContent = activeSettings.partnerOne;
    });
    document.querySelectorAll("[data-partner-two]").forEach((el) => {
      el.textContent = activeSettings.partnerTwo;
    });

    const initials = getInitials(activeSettings.partnerOne, activeSettings.partnerTwo);
    document.querySelectorAll("[data-couple-initials]").forEach((el) => {
      el.textContent = initials;
    });

    const dateDisplay = document.getElementById("heroDateDisplay");
    if (dateDisplay) dateDisplay.textContent = formatDisplayDate(activeSettings.date);

    const venueDisplay = document.getElementById("heroVenueDisplay");
    if (venueDisplay) venueDisplay.textContent = activeSettings.venue;

    document.title = `${activeSettings.partnerOne} & ${activeSettings.partnerTwo} — Wedding Invitation`;

    syncCustomizerInputs(activeSettings);
    startCountdown(activeSettings.date);
  }

  function syncCustomizerInputs(settings) {
    const partnerOneInput = document.getElementById("cfgPartnerOne");
    const partnerTwoInput = document.getElementById("cfgPartnerTwo");
    const dateInput = document.getElementById("cfgDate");
    const venueInput = document.getElementById("cfgVenue");

    if (partnerOneInput) partnerOneInput.value = settings.partnerOne;
    if (partnerTwoInput) partnerTwoInput.value = settings.partnerTwo;
    if (dateInput) dateInput.value = settings.date;
    if (venueInput) venueInput.value = settings.venue;

    document.querySelectorAll(".theme-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.themeChoice === settings.theme);
    });
  }

  function startCountdown(isoDate) {
    window.clearInterval(countdownInterval);

    const daysEl = document.getElementById("cdDays");
    const hoursEl = document.getElementById("cdHours");
    const minutesEl = document.getElementById("cdMinutes");
    const secondsEl = document.getElementById("cdSeconds");
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    const targetTime = new Date(`${isoDate}T16:00:00`).getTime();

    const updateTimer = () => {
      const diff = targetTime - Date.now();
      if (Number.isNaN(targetTime) || diff <= 0) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minutesEl.textContent = "00";
        secondsEl.textContent = "00";
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      daysEl.textContent = String(days).padStart(2, "0");
      hoursEl.textContent = String(hours).padStart(2, "0");
      minutesEl.textContent = String(minutes).padStart(2, "0");
      secondsEl.textContent = String(seconds).padStart(2, "0");
    };

    updateTimer();
    countdownInterval = window.setInterval(updateTimer, 1000);
  }

  function initCustomizer() {
    const drawer = document.getElementById("customizerDrawer");
    const openBtn = document.getElementById("openCustomizerBtn");
    const closeBtn = document.getElementById("closeCustomizerBtn");
    const form = document.getElementById("customizerForm");
    const resetBtn = document.getElementById("resetTemplateBtn");

    const setDrawerOpen = (isOpen) => {
      if (!drawer) return;
      drawer.classList.toggle("open", isOpen);
      drawer.setAttribute("aria-hidden", String(!isOpen));
    };

    openBtn?.addEventListener("click", () => setDrawerOpen(true));
    closeBtn?.addEventListener("click", () => setDrawerOpen(false));

    document.querySelectorAll(".theme-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const chosenTheme = chip.dataset.themeChoice || "ivory";
        activeSettings.theme = chosenTheme;
        document.documentElement.setAttribute("data-theme", chosenTheme);
        document.querySelectorAll(".theme-chip").forEach((btn) => {
          btn.classList.toggle("active", btn === chip);
        });
      });
    });

    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      const updated = {
        theme: activeSettings.theme,
        partnerOne: document.getElementById("cfgPartnerOne").value.trim() || DEFAULT_TEMPLATE.partnerOne,
        partnerTwo: document.getElementById("cfgPartnerTwo").value.trim() || DEFAULT_TEMPLATE.partnerTwo,
        date: document.getElementById("cfgDate").value || DEFAULT_TEMPLATE.date,
        venue: document.getElementById("cfgVenue").value.trim() || DEFAULT_TEMPLATE.venue,
      };

      writeStorage(STORAGE_KEYS.template, updated);
      applyTemplateSettings(updated);
      setDrawerOpen(false);
      showToast("Template preferences saved to browser storage.");
    });

    resetBtn?.addEventListener("click", () => {
      removeStorage(STORAGE_KEYS.template);
      applyTemplateSettings(DEFAULT_TEMPLATE);
      showToast("Template restored to defaults.");
    });

    return () => setDrawerOpen(false);
  }

  // ---------- RSVP Management (localStorage) ----------
  function initRsvp() {
    const form = document.getElementById("rsvpForm");
    const savedView = document.getElementById("rsvpSavedView");
    const errorEl = document.getElementById("rsvpError");
    const attendanceSelect = document.getElementById("attendance");
    const guestCountSelect = document.getElementById("guestCount");
    const mealSelect = document.getElementById("mealPreference");
    const editBtn = document.getElementById("editRsvpBtn");
    const clearBtn = document.getElementById("clearRsvpBtn");

    if (!form || !savedView) return;

    const syncAttendanceFields = () => {
      const isDeclined = attendanceSelect.value === "declined";
      guestCountSelect.disabled = isDeclined;
      mealSelect.disabled = isDeclined;
    };

    const renderSavedRsvp = (rsvp) => {
      document.getElementById("savedGuestName").textContent = rsvp.guestName;
      document.getElementById("savedStatusText").textContent =
        rsvp.attendance === "attending"
          ? "We cannot wait to celebrate with you!"
          : "Thank you for letting us know—you will be missed.";

      const summaryList = document.getElementById("savedSummaryList");
      summaryList.innerHTML = "";

      const rows = [
        ["Email", rsvp.guestEmail],
        ["Response", rsvp.attendance === "attending" ? "Joyfully Accepts" : "Regretfully Declines"],
      ];

      if (rsvp.attendance === "attending") {
        rows.push(["Party Size", `${rsvp.guestCount} ${Number(rsvp.guestCount) === 1 ? "Guest" : "Guests"}`]);
        rows.push(["Entree", rsvp.mealPreference]);
      }

      if (rsvp.dietaryNotes) {
        rows.push(["Notes", rsvp.dietaryNotes]);
      }

      rows.forEach(([label, value]) => {
        const row = document.createElement("div");
        row.className = "saved-summary-row";

        const dt = document.createElement("dt");
        dt.textContent = label;

        const dd = document.createElement("dd");
        dd.textContent = value;

        row.append(dt, dd);
        summaryList.appendChild(row);
      });

      form.classList.add("hidden");
      savedView.classList.remove("hidden");
    };

    const existingRsvp = readStorage(STORAGE_KEYS.rsvp, null);
    if (existingRsvp && existingRsvp.guestName) {
      renderSavedRsvp(existingRsvp);
    }

    attendanceSelect.addEventListener("change", syncAttendanceFields);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      errorEl.textContent = "";

      const guestName = document.getElementById("guestName").value.trim();
      const guestEmail = document.getElementById("guestEmail").value.trim();
      const attendance = attendanceSelect.value;
      const guestCount = guestCountSelect.value;
      const mealPreference = mealSelect.value;
      const dietaryNotes = document.getElementById("dietaryNotes").value.trim();

      if (!guestName) {
        errorEl.textContent = "Please enter your full name.";
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
        errorEl.textContent = "Please enter a valid email address.";
        return;
      }

      const payload = {
        guestName,
        guestEmail,
        attendance,
        guestCount,
        mealPreference,
        dietaryNotes,
        updatedAt: new Date().toISOString(),
      };

      writeStorage(STORAGE_KEYS.rsvp, payload);
      renderSavedRsvp(payload);
      showToast("Your RSVP has been saved!");
    });

    editBtn?.addEventListener("click", () => {
      const saved = readStorage(STORAGE_KEYS.rsvp, null);
      if (saved) {
        document.getElementById("guestName").value = saved.guestName || "";
        document.getElementById("guestEmail").value = saved.guestEmail || "";
        attendanceSelect.value = saved.attendance || "attending";
        guestCountSelect.value = saved.guestCount || "1";
        mealSelect.value = saved.mealPreference || "Herb-Roasted Sea Bass";
        document.getElementById("dietaryNotes").value = saved.dietaryNotes || "";
        syncAttendanceFields();
      }
      savedView.classList.add("hidden");
      form.classList.remove("hidden");
    });

    clearBtn?.addEventListener("click", () => {
      removeStorage(STORAGE_KEYS.rsvp);
      form.reset();
      syncAttendanceFields();
      savedView.classList.add("hidden");
      form.classList.remove("hidden");
      showToast("Saved RSVP cleared.");
    });
  }

  // ---------- Guestbook Wishes (localStorage) ----------
  function initWishes() {
    const form = document.getElementById("wishForm");
    const wall = document.getElementById("wishesWall");
    const countEl = document.getElementById("wishesCount");
    const errorEl = document.getElementById("wishError");
    const resetBtn = document.getElementById("resetWishesBtn");

    if (!form || !wall || !countEl) return;

    let wishes = readStorage(STORAGE_KEYS.wishes, null);
    if (!Array.isArray(wishes)) {
      wishes = [...DEFAULT_WISHES];
      writeStorage(STORAGE_KEYS.wishes, wishes);
    }

    const renderWishes = () => {
      wall.innerHTML = "";
      countEl.textContent = `${wishes.length} ${wishes.length === 1 ? "Wish" : "Wishes"}`;

      if (wishes.length === 0) {
        const empty = document.createElement("p");
        empty.className = "section-lead";
        empty.textContent = "No wishes yet. Be the first to leave a note for the couple!";
        wall.appendChild(empty);
        return;
      }

      wishes.forEach((wish) => {
        const card = document.createElement("article");
        card.className = "wish-card";

        const header = document.createElement("div");
        header.className = "wish-card-header";

        const author = document.createElement("h4");
        author.className = "wish-author";
        author.textContent = wish.author;

        const meta = document.createElement("div");
        meta.className = "wish-meta";

        const dateSpan = document.createElement("span");
        dateSpan.textContent = wish.createdAt;

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "wish-delete";
        deleteBtn.setAttribute("aria-label", `Delete wish from ${wish.author}`);
        deleteBtn.innerHTML = "&times;";
        deleteBtn.addEventListener("click", () => {
          wishes = wishes.filter((item) => item.id !== wish.id);
          writeStorage(STORAGE_KEYS.wishes, wishes);
          renderWishes();
          showToast("Wish removed.");
        });

        meta.append(dateSpan, deleteBtn);
        header.append(author, meta);

        const body = document.createElement("p");
        body.className = "wish-text";
        body.textContent = wish.message;

        card.append(header, body);
        wall.appendChild(card);
      });
    };

    renderWishes();

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      errorEl.textContent = "";

      const authorInput = document.getElementById("wishAuthor");
      const messageInput = document.getElementById("wishMessage");
      const author = authorInput.value.trim();
      const message = messageInput.value.trim();

      if (!author || !message) {
        errorEl.textContent = "Please add both your name and a short message.";
        return;
      }

      const newWish = {
        id: `wish-${Date.now()}`,
        author,
        message,
        createdAt: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
      };

      wishes = [newWish, ...wishes];
      writeStorage(STORAGE_KEYS.wishes, wishes);
      form.reset();
      renderWishes();
      showToast("Your wish was added to the guestbook!");
    });

    resetBtn?.addEventListener("click", () => {
      wishes = [...DEFAULT_WISHES];
      writeStorage(STORAGE_KEYS.wishes, wishes);
      renderWishes();
      showToast("Guestbook reset to default wishes.");
    });
  }

  // ---------- Navigation, Lightbox & Scroll Animations ----------
  function initNavigationAndModals(closeCustomizer) {
    const header = document.querySelector(".site-header");
    const navToggle = document.getElementById("navToggle");
    const primaryNav = document.getElementById("primaryNav");

    const closeMobileNav = () => {
      primaryNav?.classList.remove("open");
      navToggle?.setAttribute("aria-expanded", "false");
    };

    navToggle?.addEventListener("click", () => {
      const nextState = !primaryNav.classList.contains("open");
      primaryNav.classList.toggle("open", nextState);
      navToggle.setAttribute("aria-expanded", String(nextState));
    });

    document.querySelectorAll(".nav-link").forEach((link) => {
      link.addEventListener("click", closeMobileNav);
    });

    window.addEventListener(
      "scroll",
      () => {
        header?.classList.toggle("scrolled", window.scrollY > 20);
      },
      { passive: true }
    );

    // Gallery Lightbox
    const modal = document.getElementById("galleryModal");
    const modalArtwork = document.getElementById("galleryModalArtwork");
    const modalCaption = document.getElementById("galleryModalCaption");
    const closeModalBtn = document.getElementById("closeGalleryModal");

    const closeLightbox = () => modal?.classList.add("hidden");

    document.querySelectorAll(".gallery-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        if (!modal || !modalArtwork || !modalCaption) return;
        const sourceArt = tile.querySelector(".gallery-artwork");
        modalArtwork.innerHTML = sourceArt ? sourceArt.innerHTML : "";
        modalArtwork.style.background = sourceArt
          ? window.getComputedStyle(sourceArt).background
          : "";
        modalCaption.textContent = tile.dataset.caption || "";
        modal.classList.remove("hidden");
      });
    });

    closeModalBtn?.addEventListener("click", closeLightbox);
    modal?.addEventListener("click", (event) => {
      if (event.target === modal) closeLightbox();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeLightbox();
        closeCustomizer();
        closeMobileNav();
      }
    });
  }

  function initScrollReveal() {
    const elements = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      elements.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    elements.forEach((el) => observer.observe(el));
  }

  // ---------- Initialize Application ----------
  document.addEventListener("DOMContentLoaded", () => {
    applyTemplateSettings(activeSettings);
    const closeCustomizer = initCustomizer();
    initRsvp();
    initWishes();
    initNavigationAndModals(closeCustomizer);
    initScrollReveal();
  });
})();
