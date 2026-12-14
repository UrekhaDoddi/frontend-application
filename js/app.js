(() => {
  "use strict";

  const ADMIN_CREDENTIALS = {
    email: "frontendsample@gmail.com",
    password: "frontend",
    name: "Admin"
  };

  const STORAGE_KEYS = {
    cards: "feapp.cards.v3",
    users: "feapp.registeredUsers.v1",
    session: "feapp.sessionUser.v1",
    progress: "feapp.progress.v3",
    notes: "feapp.jsNotes.v1"
  };

  const DEFAULT_CARDS = [
    {
      id: "card-html",
      title: "HTML",
      description: "Learn tags, attributes, semantic elements, images, anchor links, tables, and forms.",
      image: "assets/images/card-html.svg",
      link: "html.html"
    },
    {
      id: "card-html5",
      title: "HTML5",
      description: "Modern HTML5 features including video, audio, canvas animations, and semantic tags.",
      image: "assets/images/card-html5.svg",
      link: "html5.html"
    },
    {
      id: "card-css",
      title: "CSS",
      description: "Explore backgrounds, rounded borders, Flexbox, Grid, media queries, skew, rotate, and 2D/3D animations.",
      image: "assets/images/card-css.svg",
      link: "css.html"
    },
    {
      id: "card-bootstrap",
      title: "Bootstrap",
      description: "Build responsive navbars, side offcanvas drawers, 12-column grids, carousels, and modals.",
      image: "assets/images/card-bootstrap.svg",
      link: "bootstrap.html"
    },
    {
      id: "card-js",
      title: "JavaScript",
      description: "Add interactivity with DOM manipulation, events, validation, arrays, and localStorage state.",
      image: "assets/images/card-js.svg",
      link: "js.html"
    },
    {
      id: "card-react",
      title: "React",
      description: "70% Core (HTTP methods, State, Lifecycle, Props, Routing) + 30% Redux state management.",
      image: "assets/images/card-react.svg",
      link: "react.html"
    }
  ];

  const DEFAULT_PROGRESS = [
    { id: "html", module: "HTML", topics: "Tags, Attributes, Tables, Forms", status: "Completed", link: "html.html", icon: "bi-filetype-html", bg: "#fff7ed", color: "#ea580c" },
    { id: "html5", module: "HTML5", topics: "Video, Audio, Canvas, Semantic Tags", status: "In Progress", link: "html5.html", icon: "bi-play-btn", bg: "#fef2f2", color: "#dc2626" },
    { id: "css", module: "CSS", topics: "Backgrounds, Borders, Flex, Grid, 2D/3D", status: "Completed", link: "css.html", icon: "bi-filetype-css", bg: "#eff6ff", color: "#2563eb" },
    { id: "bootstrap", module: "Bootstrap", topics: "Navbar, Carousel, Cards, Breakpoints", status: "In Progress", link: "bootstrap.html", icon: "bi-bootstrap", bg: "#f5f3ff", color: "#7c3aed" },
    { id: "js", module: "JavaScript", topics: "DOM, Events, Validation, Storage", status: "In Progress", link: "js.html", icon: "bi-filetype-js", bg: "#fefce8", color: "#ca8a04" },
    { id: "react", module: "React", topics: "HTTP, State, Lifecycle, Props, Routing, Redux", status: "In Progress", link: "react.html", icon: "bi-cpu", bg: "#ecfeff", color: "#0891b2" }
  ];

  const DEFAULT_NOTES = [
    "document.getElementById() selects an element by ID",
    "addEventListener() handles clicks and form submits"
  ];

  const state = {
    cards: [],
    users: [],
    sessionUser: null,
    progress: [],
    notes: []
  };

  let toastInstance = null;

  /**
   * Escapes special HTML characters to prevent injection.
   */
  function escapeHtml(text) {
    return String(text ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Reads JSON safely from localStorage.
   */
  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  /**
   * Writes JSON safely to localStorage.
   */
  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage restrictions.
    }
  }

  /**
   * Displays a Bootstrap toast if present on the current page.
   */
  function showToast(message) {
    const msgEl = document.getElementById("toastMessage");
    if (msgEl) {
      msgEl.textContent = message;
    }
    if (toastInstance) {
      toastInstance.show();
    }
  }

  /**
   * Loads persisted cards, registered users, session, progress, and notes.
   */
  function loadState() {
    const savedCards = readStorage(STORAGE_KEYS.cards, null);
    state.cards = Array.isArray(savedCards) && savedCards.length > 0
      ? savedCards
      : DEFAULT_CARDS.map((c) => ({ ...c }));

    const savedUsers = readStorage(STORAGE_KEYS.users, []);
    state.users = Array.isArray(savedUsers) ? savedUsers : [];

    const savedSession = readStorage(STORAGE_KEYS.session, null);
    state.sessionUser = savedSession && savedSession.email ? savedSession : null;

    const savedProgress = readStorage(STORAGE_KEYS.progress, null);
    state.progress = Array.isArray(savedProgress) && savedProgress.length > 0
      ? savedProgress
      : DEFAULT_PROGRESS.map((p) => ({ ...p }));

    const savedNotes = readStorage(STORAGE_KEYS.notes, null);
    state.notes = Array.isArray(savedNotes) ? savedNotes : [...DEFAULT_NOTES];
  }

  /**
   * Initializes shared navbar scroll shadow, auth label, and toast.
   */
  function initSharedChrome() {
    const header = document.getElementById("mainHeader");
    if (header) {
      window.addEventListener("scroll", () => {
        header.classList.toggle("is-scrolled", window.scrollY > 10);
      }, { passive: true });
    }

    const toastEl = document.getElementById("appToast");
    if (toastEl && window.bootstrap) {
      toastInstance = new window.bootstrap.Toast(toastEl, { delay: 3200 });
    }

    const isAdmin = state.sessionUser?.role === "admin";
    document.querySelectorAll(".admin-only-link").forEach((el) => {
      el.classList.toggle("d-none", !isAdmin);
    });

    const navAuthLabel = document.getElementById("navAuthLabel");
    const navAuthLink = document.getElementById("navAuthLink");
    const navLogoutBtn = document.getElementById("navLogoutBtn");

    if (state.sessionUser) {
      const dashboardHref = isAdmin ? "admin-dashboard.html" : "user-dashboard.html";
      if (navAuthLabel) {
        navAuthLabel.textContent = state.sessionUser.name.split(" ")[0];
      }
      if (navAuthLink) {
        navAuthLink.href = dashboardHref;
      }
      if (navLogoutBtn) {
        navLogoutBtn.classList.remove("d-none");
        navLogoutBtn.addEventListener("click", () => {
          state.sessionUser = null;
          writeStorage(STORAGE_KEYS.session, null);
          window.location.reload();
        });
      }
    }
  }

  /* ========================================================================
     1. HOME PAGE (index.html)
     ======================================================================== */
  function initHomePage() {
    const grid = document.getElementById("topicCardsGrid");
    if (grid) {
      const colClass = state.cards.length === 4 ? "col-12 col-sm-6 col-lg-3" : "col-12 col-sm-6 col-lg-4";
      grid.innerHTML = state.cards
        .map((card) => `
          <div class="${colClass}">
            <article class="topic-card">
              <div class="topic-card-img-wrap">
                <img src="${escapeHtml(card.image)}" alt="${escapeHtml(card.title)}" class="topic-card-img">
              </div>
              <h2 class="h5 fw-bold mb-2">${escapeHtml(card.title)}</h2>
              <p class="text-muted small mb-3">${escapeHtml(card.description)}</p>
              <div class="mt-auto">
                <a href="${escapeHtml(card.link)}" class="btn btn-dark btn-sm w-100 fw-semibold">
                  Click for more <i class="bi bi-arrow-right ms-1"></i>
                </a>
              </div>
            </article>
          </div>
        `)
        .join("");
    }

    const carouselEl = document.getElementById("heroBannerCarousel");
    if (carouselEl && window.bootstrap) {
      new window.bootstrap.Carousel(carouselEl, {
        interval: 2500,
        ride: "carousel",
        pause: false
      });
    }

    const colorText = document.getElementById("colorDemoText");
    const colorBtn = document.getElementById("changeColorBtn");
    if (colorText && colorBtn) {
      const themes = [
        { bg: "#ffffff", text: "#111827" },
        { bg: "#dbeafe", text: "#1e3a8a" },
        { bg: "#fef3c7", text: "#92400e" },
        { bg: "#dcfce7", text: "#14532d" },
        { bg: "#111827", text: "#ffffff" }
      ];
      let themeIndex = 0;

      colorBtn.addEventListener("click", () => {
        themeIndex = (themeIndex + 1) % themes.length;
        const nextTheme = themes[themeIndex];
        colorText.style.backgroundColor = nextTheme.bg;
        colorText.style.color = nextTheme.text;
      });
    }

    // 4-Side Intro Animation Sequence -> 3s post-alignment -> open login.html
    const introOverlay = document.getElementById("introOverlay");
    const skipIntroBtn = document.getElementById("skipIntroBtn");
    const replayIntroBtn = document.getElementById("replayIntroBtn");

    if (introOverlay) {
      let redirectTimer = null;

      function clearIntroTimers() {
        clearTimeout(redirectTimer);
      }

      function hideIntro() {
        clearIntroTimers();
        introOverlay.classList.add("is-hidden");
      }

      function startIntroSequence() {
        clearIntroTimers();
        introOverlay.classList.remove("is-hidden");

        // Restart CSS animations on all 4 intro pills
        introOverlay.querySelectorAll(".intro-pill").forEach((pill) => {
          const prev = pill.style.animation;
          pill.style.animation = "none";
          void pill.offsetWidth;
          pill.style.animation = prev;
        });

        // 2000ms for all 4 sides to settle + 3000ms aligned pause = 5000ms
        redirectTimer = setTimeout(() => {
          window.location.href = "login.html";
        }, 5000);
      }

      skipIntroBtn?.addEventListener("click", hideIntro);
      replayIntroBtn?.addEventListener("click", startIntroSequence);

      const navEntry = window.performance?.getEntriesByType?.("navigation")?.[0];
      const isReload = navEntry ? navEntry.type === "reload" : false;
      const hasHomeParam = new URLSearchParams(window.location.search).has("home");

      if (isReload || !hasHomeParam) {
        startIntroSequence();
      } else {
        hideIntro();
      }
    }
  }

  /* ========================================================================
     2. AUTH PAGE: REGISTER FIRST + EMAIL-BASED USER/ADMIN LOGIN (login.html)
     ======================================================================== */
  function initAuthPage() {
    const params = new URLSearchParams(window.location.search);
    const requestedTab = params.get("tab");

    const loginTabBtn = document.getElementById("login-tab");
    const registerTabBtn = document.getElementById("register-tab");

    if (requestedTab === "register" && registerTabBtn && window.bootstrap) {
      new window.bootstrap.Tab(registerTabBtn).show();
    }

    document.getElementById("goToRegisterLink")?.addEventListener("click", (event) => {
      event.preventDefault();
      if (registerTabBtn && window.bootstrap) {
        new window.bootstrap.Tab(registerTabBtn).show();
      }
    });

    document.getElementById("goToLoginLink")?.addEventListener("click", (event) => {
      event.preventDefault();
      if (loginTabBtn && window.bootstrap) {
        new window.bootstrap.Tab(loginTabBtn).show();
      }
    });

    document.querySelectorAll("[data-toggle-pass]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const input = document.getElementById(btn.dataset.togglePass);
        if (!input) {
          return;
        }
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.innerHTML = `<i class="bi ${show ? "bi-eye-slash" : "bi-eye"}"></i>`;
      });
    });

    const registerForm = document.getElementById("registerForm");
    const registerError = document.getElementById("registerError");
    const registerSuccess = document.getElementById("registerSuccess");

    registerForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("regName").value.trim();
      const email = document.getElementById("regEmail").value.trim().toLowerCase();
      const password = document.getElementById("regPassword").value;
      const terms = document.getElementById("regTerms").checked;

      registerSuccess.classList.add("d-none");

      if (name.length < 2 || !email.includes("@") || password.length < 6 || !terms) {
        registerError.textContent = "Enter name, valid email, password (min 6 chars), and confirm terms.";
        registerError.classList.remove("d-none");
        return;
      }

      if (email === ADMIN_CREDENTIALS.email) {
        registerError.textContent = "This email is reserved for Admin login. Please sign in on the Login tab.";
        registerError.classList.remove("d-none");
        return;
      }

      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        registerError.textContent = "This email is already registered. Please sign in on the Login tab.";
        registerError.classList.remove("d-none");
        return;
      }

      registerError.classList.add("d-none");
      state.users.unshift({ name, email, password, role: "user" });
      writeStorage(STORAGE_KEYS.users, state.users);

      registerSuccess.textContent = "Registration successful! Switching to Login...";
      registerSuccess.classList.remove("d-none");

      document.getElementById("loginEmail").value = email;
      registerForm.reset();

      if (loginTabBtn && window.bootstrap) {
        setTimeout(() => {
          new window.bootstrap.Tab(loginTabBtn).show();
        }, 700);
      }
    });

    const loginForm = document.getElementById("loginForm");
    const loginError = document.getElementById("loginError");

    loginForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = document.getElementById("loginEmail").value.trim().toLowerCase();
      const password = document.getElementById("loginPassword").value;

      if (!email || !email.includes("@") || password.length < 6) {
        loginError.textContent = "Please enter your email and password (min 6 characters).";
        loginError.classList.remove("d-none");
        return;
      }

      // Check fixed Admin credentials first
      if (email === ADMIN_CREDENTIALS.email) {
        if (password !== ADMIN_CREDENTIALS.password) {
          loginError.textContent = "Incorrect password for Admin account.";
          loginError.classList.remove("d-none");
          return;
        }
        loginError.classList.add("d-none");
        state.sessionUser = { name: ADMIN_CREDENTIALS.name, email, role: "admin" };
        writeStorage(STORAGE_KEYS.session, state.sessionUser);
        window.location.href = "admin-dashboard.html";
        return;
      }

      // All other emails require prior registration and open User Dashboard
      const found = state.users.find((u) => u.email.toLowerCase() === email);
      if (!found) {
        loginError.textContent = "User not found. Please register first on the Register tab!";
        loginError.classList.remove("d-none");
        return;
      }

      if (found.password !== password) {
        loginError.textContent = "Incorrect password. Please try again.";
        loginError.classList.remove("d-none");
        return;
      }

      loginError.classList.add("d-none");
      state.sessionUser = { name: found.name, email: found.email, role: "user" };
      writeStorage(STORAGE_KEYS.session, state.sessionUser);
      window.location.href = "user-dashboard.html";
    });
  }

  /* ========================================================================
     3. USER DASHBOARD (user-dashboard.html)
     ======================================================================== */
  function initUserPage() {
    const activeUser = state.sessionUser || { name: "Guest Student", email: "Register first via Login page", role: "user" };

    const avatarInitialEl = document.getElementById("userAvatarInitial");
    if (avatarInitialEl) {
      avatarInitialEl.textContent = (activeUser.name || "S").trim().charAt(0).toUpperCase();
    }

    document.getElementById("topUserName").textContent = activeUser.name;
    document.getElementById("userWelcomeName").textContent = activeUser.name.split(" ")[0];
    document.getElementById("userEmailHint").textContent = activeUser.email;
    document.getElementById("certUserName").textContent = activeUser.name;
    document.getElementById("userStatRole").textContent = activeUser.role.toUpperCase();

    document.getElementById("profileName").value = state.sessionUser ? state.sessionUser.name : "";
    document.getElementById("profileEmail").value = state.sessionUser ? state.sessionUser.email : "";

    const tbody = document.getElementById("userProgressTableBody");

    function renderProgress() {
      const total = state.progress.length;
      const doneCount = state.progress.filter((p) => p.status === "Completed").length;
      const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

      document.getElementById("userStatModules").textContent = String(total);
      document.getElementById("userStatCompleted").textContent = String(doneCount);
      const pctEl = document.getElementById("userOverallPct");
      const barEl = document.getElementById("userOverallBar");
      const pillEl = document.getElementById("userProgressPill");
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (barEl) barEl.style.width = `${pct}%`;
      if (pillEl) pillEl.textContent = `${doneCount} / ${total} Done`;

      tbody.innerHTML = state.progress
        .map((item) => {
          const isDone = item.status === "Completed";
          const icon = item.icon || "bi-book";
          const bg = item.bg || "#f3f4f6";
          const color = item.color || "#334155";
          return `
            <tr>
              <td>
                <a href="${escapeHtml(item.link)}" class="d-inline-flex align-items-center gap-2 text-decoration-none text-dark fw-semibold">
                  <span class="module-icon-badge" style="background-color: ${bg}; color: ${color};">
                    <i class="bi ${icon}" aria-hidden="true"></i>
                  </span>
                  <span>${escapeHtml(item.module)}</span>
                </a>
              </td>
              <td class="text-muted small">${escapeHtml(item.topics)}</td>
              <td>
                <span class="badge rounded-pill ${isDone ? "bg-success-subtle text-success" : "bg-warning-subtle text-warning-emphasis"} px-3 py-1">
                  ${escapeHtml(item.status)}
                </span>
              </td>
              <td class="text-end">
                <button type="button" class="btn ${isDone ? "btn-outline-secondary" : "btn-dark"} btn-sm px-3" data-toggle-progress="${escapeHtml(item.id)}">
                  ${isDone ? "Reopen" : "Mark Done"}
                </button>
              </td>
            </tr>
          `;
        })
        .join("");
    }

    tbody.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-toggle-progress]");
      if (!btn) {
        return;
      }
      const entry = state.progress.find((p) => p.id === btn.dataset.toggleProgress);
      if (!entry) {
        return;
      }
      entry.status = entry.status === "Completed" ? "In Progress" : "Completed";
      writeStorage(STORAGE_KEYS.progress, state.progress);
      renderProgress();
      showToast(`${entry.module} marked as ${entry.status}`);
    });

    document.getElementById("userCertCard")?.addEventListener("click", function () {
      this.classList.toggle("is-flipped");
    });

    document.getElementById("userProfileForm")?.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("profileName").value.trim();
      const email = document.getElementById("profileEmail").value.trim();
      if (!name || !email) {
        showToast("Enter valid name and email.");
        return;
      }
      state.sessionUser = { name, email, role: activeUser.role };
      writeStorage(STORAGE_KEYS.session, state.sessionUser);
      document.getElementById("topUserName").textContent = name;
      document.getElementById("userWelcomeName").textContent = name.split(" ")[0];
      document.getElementById("certUserName").textContent = name;
      document.getElementById("userEmailHint").textContent = email;
      if (avatarInitialEl) {
        avatarInitialEl.textContent = name.trim().charAt(0).toUpperCase();
      }
      showToast("Profile updated!");
    });

    document.getElementById("logoutBtn")?.addEventListener("click", () => {
      state.sessionUser = null;
      writeStorage(STORAGE_KEYS.session, null);
      window.location.href = "login.html";
    });

    renderProgress();
  }

  /* ========================================================================
     4. ADMIN DASHBOARD (admin-dashboard.html)
     ======================================================================== */
  function initAdminPage() {
    if (!state.sessionUser || state.sessionUser.role !== "admin") {
      window.location.replace(state.sessionUser ? "user-dashboard.html" : "login.html");
      return;
    }

    const usersBody = document.getElementById("adminUsersTableBody");
    const cardsBody = document.getElementById("adminCardsTableBody");
    const addCardForm = document.getElementById("adminAddCardForm");
    const userSearchInput = document.getElementById("adminUserSearch");
    let userSearchQuery = "";

    function renderAdmin() {
      document.getElementById("adminStatUsers").textContent = String(state.users.length);
      document.getElementById("adminStatCards").textContent = String(state.cards.length);
      document.getElementById("adminActiveUser").textContent = state.sessionUser ? state.sessionUser.name : "Not Logged In";

      const cardsPill = document.getElementById("adminCardsPill");
      if (cardsPill) cardsPill.textContent = `${state.cards.length} Cards`;

      const userRatioLabel = document.getElementById("adminUserRatioLabel");
      const usersBar = document.getElementById("adminUsersBar");
      const userPct = Math.min(100, Math.round((state.users.length / 10) * 100));
      if (userRatioLabel) userRatioLabel.textContent = `${state.users.length} / 10`;
      if (usersBar) usersBar.style.width = `${userPct}%`;

      const cardRatioLabel = document.getElementById("adminCardRatioLabel");
      const cardsBar = document.getElementById("adminCardsBar");
      const cardPct = Math.min(100, Math.round((state.cards.length / 6) * 100));
      if (cardRatioLabel) cardRatioLabel.textContent = `${state.cards.length} / 6`;
      if (cardsBar) cardsBar.style.width = `${cardPct}%`;

      const filteredUsers = state.users.filter((u) => {
        if (!userSearchQuery) return true;
        return `${u.name} ${u.email}`.toLowerCase().includes(userSearchQuery);
      });

      if (filteredUsers.length === 0) {
        usersBody.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">${state.users.length === 0 ? "No registered users yet. Register on the Login page." : "No matching users found."}</td></tr>`;
      } else {
        usersBody.innerHTML = filteredUsers
          .map((u) => {
            const initial = (u.name || "U").trim().charAt(0).toUpperCase();
            return `
              <tr>
                <td>
                  <div class="d-flex align-items-center gap-2">
                    <span class="avatar-initial">${escapeHtml(initial)}</span>
                    <span class="fw-semibold">${escapeHtml(u.name)}</span>
                  </div>
                </td>
                <td class="text-muted">${escapeHtml(u.email)}</td>
                <td><span class="badge bg-light text-dark border text-uppercase rounded-pill px-2">${escapeHtml(u.role)}</span></td>
                <td class="text-end">
                  <button type="button" class="btn btn-outline-danger btn-sm" data-remove-user="${escapeHtml(u.email)}" aria-label="Remove ${escapeHtml(u.name)}">
                    <i class="bi bi-trash"></i>
                  </button>
                </td>
              </tr>
            `;
          })
          .join("");
      }

      cardsBody.innerHTML = state.cards
        .map((c) => `
          <tr>
            <td>
              <div class="d-flex align-items-center gap-2">
                <img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.title)}" class="dash-card-thumb">
                <div>
                  <div class="fw-semibold small">${escapeHtml(c.title)}</div>
                  <div class="text-muted text-truncate" style="font-size: 0.72rem; max-width: 190px;">${escapeHtml(c.description)}</div>
                </div>
              </div>
            </td>
            <td><a href="${escapeHtml(c.link)}" class="badge bg-light text-primary border text-decoration-none">${escapeHtml(c.link)}</a></td>
            <td class="text-end">
              <button type="button" class="btn btn-outline-danger btn-sm" data-remove-card="${escapeHtml(c.id)}" aria-label="Remove ${escapeHtml(c.title)}">
                <i class="bi bi-trash"></i>
              </button>
            </td>
          </tr>
        `)
        .join("");
    }

    userSearchInput?.addEventListener("input", () => {
      userSearchQuery = userSearchInput.value.trim().toLowerCase();
      renderAdmin();
    });

    usersBody.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-remove-user]");
      if (!btn) {
        return;
      }
      state.users = state.users.filter((u) => u.email !== btn.dataset.removeUser);
      writeStorage(STORAGE_KEYS.users, state.users);
      renderAdmin();
      showToast("User removed");
    });

    cardsBody.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-remove-card]");
      if (!btn) {
        return;
      }
      if (state.cards.length <= 1) {
        showToast("Keep at least 1 card on the Home page.");
        return;
      }
      state.cards = state.cards.filter((c) => c.id !== btn.dataset.removeCard);
      writeStorage(STORAGE_KEYS.cards, state.cards);
      renderAdmin();
      showToast("Card removed");
    });

    addCardForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const title = document.getElementById("cardTitleInput").value.trim();
      const description = document.getElementById("cardDescInput").value.trim();
      const image = document.getElementById("cardImageSelect").value;
      const link = document.getElementById("cardLinkSelect").value;

      if (!title || !description) {
        showToast("Enter heading and short text.");
        return;
      }

      state.cards.push({
        id: `card-${Date.now()}`,
        title,
        description,
        image,
        link
      });
      writeStorage(STORAGE_KEYS.cards, state.cards);
      addCardForm.reset();
      renderAdmin();
      showToast(`Added "${title}" card to Home page!`);
    });

    document.getElementById("resetAdminDataBtn")?.addEventListener("click", () => {
      state.cards = DEFAULT_CARDS.map((c) => ({ ...c }));
      writeStorage(STORAGE_KEYS.cards, state.cards);
      renderAdmin();
      showToast("Default 6 topic cards restored");
    });

    document.getElementById("logoutBtn")?.addEventListener("click", () => {
      state.sessionUser = null;
      writeStorage(STORAGE_KEYS.session, null);
      window.location.href = "login.html";
    });

    renderAdmin();
  }

  /* ========================================================================
     5. TOPIC MODULE PAGES (html.html, css.html, bootstrap.html, js.html)
     ======================================================================== */
  function initTopicPage() {
    // HTML Sample Form Demo
    const htmlForm = document.getElementById("htmlSampleForm");
    htmlForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const name = document.getElementById("sampleStudentName").value.trim();
      const topic = document.getElementById("sampleStudentTopic").value;
      document.getElementById("htmlFormOutput").textContent = `Submitted: ${name} selected "${topic}"`;
    });

    // CSS 3D Flip Card Demo
    document.getElementById("cssFlipCardDemo")?.addEventListener("click", function () {
      this.classList.toggle("is-flipped");
    });

    // HTML5 Canvas 2D Bouncing Animation Demo
    const canvas = document.getElementById("html5CanvasDemo");
    const toggleCanvasBtn = document.getElementById("toggleCanvasBtn");
    if (canvas && canvas.getContext) {
      const ctx = canvas.getContext("2d");
      let running = true;
      let rafId = null;
      const balls = [
        { x: 90, y: 80, r: 22, vx: 2.8, vy: 2.1, color: "#ea580c", label: "HTML5" },
        { x: 240, y: 140, r: 20, vx: -2.4, vy: 2.6, color: "#2563eb", label: "CSS3" },
        { x: 390, y: 90, r: 24, vx: 2.1, vy: -2.3, color: "#7c3aed", label: "BS5" }
      ];

      function drawFrame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Subtle grid lines
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        for (let x = 0; x < canvas.width; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += 40) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }

        balls.forEach((b) => {
          if (running) {
            b.x += b.vx;
            b.y += b.vy;
            if (b.x - b.r < 0 || b.x + b.r > canvas.width) b.vx *= -1;
            if (b.y - b.r < 0 || b.y + b.r > canvas.height) b.vy *= -1;
          }

          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fillStyle = b.color;
          ctx.fill();

          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 10px Segoe UI, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(b.label, b.x, b.y);
        });

        rafId = window.requestAnimationFrame(drawFrame);
      }

      toggleCanvasBtn?.addEventListener("click", () => {
        running = !running;
        toggleCanvasBtn.textContent = running ? "Pause" : "Resume";
      });

      drawFrame();
      window.addEventListener("beforeunload", () => {
        if (rafId) window.cancelAnimationFrame(rafId);
      });
    }

    // JS Counter & Dynamic List Demo
    const counterValEl = document.getElementById("jsCounterValue");
    if (counterValEl) {
      let count = 0;
      document.getElementById("jsCounterInc").addEventListener("click", () => {
        count += 1;
        counterValEl.textContent = String(count);
      });
      document.getElementById("jsCounterDec").addEventListener("click", () => {
        count -= 1;
        counterValEl.textContent = String(count);
      });
      document.getElementById("jsCounterReset").addEventListener("click", () => {
        count = 0;
        counterValEl.textContent = "0";
      });
    }

    const noteForm = document.getElementById("jsNoteForm");
    const noteList = document.getElementById("jsNoteList");
    if (noteForm && noteList) {
      function renderNotes() {
        noteList.innerHTML = state.notes
          .map((note, idx) => `
            <li class="list-group-item d-flex justify-content-between align-items-center px-0">
              <span>${escapeHtml(note)}</span>
              <button type="button" class="btn btn-link btn-sm text-danger p-0 text-decoration-none" data-del-note="${idx}">Delete</button>
            </li>
          `)
          .join("");
      }

      noteForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const input = document.getElementById("jsNoteInput");
        const text = input.value.trim();
        if (!text) {
          return;
        }
        state.notes.unshift(text);
        writeStorage(STORAGE_KEYS.notes, state.notes);
        input.value = "";
        renderNotes();
      });

      noteList.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-del-note]");
        if (!btn) {
          return;
        }
        state.notes.splice(Number(btn.dataset.delNote), 1);
        writeStorage(STORAGE_KEYS.notes, state.notes);
        renderNotes();
      });

      renderNotes();
    }

    // 12 Interactive Core JavaScript Topic Cards on js.html
    const topicsGrid = document.getElementById("jsTopicsGrid");
    if (topicsGrid) {
      let closureHits = 0;
      const makeClosureCounter = () => {
        let count = 0;
        return () => {
          count += 1;
          return count;
        };
      };
      const nextClosureVal = makeClosureCounter();
      let eventCount = 0;
      let domToggled = false;

      const jsTopics = [
        {
          id: "datatypes",
          title: "Data Types",
          icon: "bi-braces",
          bg: "#eff6ff",
          color: "#2563eb",
          use: "Classify values like text, numbers, booleans, empty values, and collections.",
          code: 'typeof "Hi", typeof 42, typeof true, typeof null',
          run: () => {
            const s = "Hi";
            const n = 42;
            const b = true;
            const u = undefined;
            return `"Hi": ${typeof s} | 42: ${typeof n} | true: ${typeof b} | undefined: ${typeof u} | null: ${typeof null}`;
          }
        },
        {
          id: "functions",
          title: "Functions & Types",
          icon: "bi-code-square",
          bg: "#f5f3ff",
          color: "#7c3aed",
          use: "Reuse logic via Declaration, Expression, and ES6 Arrow functions.",
          code: "function add(a,b){return a+b}; const sq = x => x*x;",
          run: () => {
            function add(a, b) { return a + b; }
            const multiply = function (a, b) { return a * b; };
            const square = (x) => x * x;
            return `Declaration add(2,3)=${add(2, 3)} | Expression mult(2,4)=${multiply(2, 4)} | Arrow sq(5)=${square(5)}`;
          }
        },
        {
          id: "objects",
          title: "Objects",
          icon: "bi-box",
          bg: "#ecfdf5",
          color: "#15803d",
          use: "Store related properties together as key–value pairs.",
          code: 'const user = { name: "Aarav", role: "Learner" };',
          run: () => {
            const user = { name: "Aarav", role: "Learner", modules: 5 };
            const { name, role } = user;
            return `name: "${name}", role: "${role}", keys: [${Object.keys(user).join(", ")}]`;
          }
        },
        {
          id: "arrays",
          title: "Arrays",
          icon: "bi-list-ol",
          bg: "#fff7ed",
          color: "#ea580c",
          use: "Hold ordered lists and transform them with map, filter, and reduce.",
          code: "[10, 20, 30, 40].filter(n => n > 15).map(n => n * 2)",
          run: () => {
            const nums = [10, 20, 30, 40];
            const filtered = nums.filter((n) => n > 15);
            const sum = nums.reduce((acc, n) => acc + n, 0);
            return `filter(>15): [${filtered.join(", ")}] | sum: ${sum}`;
          }
        },
        {
          id: "strings",
          title: "Strings",
          icon: "bi-fonts",
          bg: "#fef2f2",
          color: "#dc2626",
          use: "Format, search, slice, and combine text using methods and template literals.",
          code: '"Frontend JS".toUpperCase().slice(0, 8)',
          run: () => {
            const title = "Frontend JS";
            return `upper: "${title.toUpperCase()}" | slice: "${title.slice(0, 8)}" | includes("JS"): ${title.includes("JS")}`;
          }
        },
        {
          id: "closures",
          title: "Closures",
          icon: "bi-lock",
          bg: "#eff6ff",
          color: "#1d4ed8",
          use: "Let an inner function remember outer variables even after the outer call finishes.",
          code: "function counter(){ let c=0; return ()=>++c; }",
          run: () => {
            closureHits = nextClosureVal();
            return `Inner function remembered count = ${closureHits} (click Run again!)`;
          }
        },
        {
          id: "hoisting",
          title: "Hoisting",
          icon: "bi-arrow-up-circle",
          bg: "#fefce8",
          color: "#ca8a04",
          use: "Declarations move to top of scope; var starts undefined, functions are callable.",
          code: "typeof x; var x = 10; greet(); function greet(){...}",
          run: () => {
            const beforeVar = typeof hoistedX;
            const fromFn = hoistedFn();
            var hoistedX = 10;
            function hoistedFn() { return "Hello from hoisted fn!"; }
            return `var before assign: ${beforeVar} | after: ${hoistedX} | fn(): "${fromFn}"`;
          }
        },
        {
          id: "dom",
          title: "DOM Manipulation",
          icon: "bi-window",
          bg: "#f3e8ff",
          color: "#7c3aed",
          use: "Select elements and update text, classes, or inline CSS dynamically.",
          code: 'el.style.backgroundColor = "#dbeafe"; el.style.color = ...',
          run: (outEl) => {
            domToggled = !domToggled;
            outEl.style.backgroundColor = domToggled ? "#dbeafe" : "#0f172a";
            outEl.style.color = domToggled ? "#1e3a8a" : "#e2e8f0";
            return domToggled ? "DOM updated: light blue theme applied!" : "DOM updated: dark theme restored!";
          }
        },
        {
          id: "json",
          title: "JSON",
          icon: "bi-filetype-json",
          bg: "#ecfdf5",
          color: "#0f766e",
          use: "Convert JavaScript objects to text (stringify) and back (parse) for APIs/storage.",
          code: 'JSON.parse(JSON.stringify({ app: "Frontend" }))',
          run: () => {
            const raw = JSON.stringify({ app: "Frontend", count: 5 });
            const parsed = JSON.parse(raw);
            return `stringify -> ${raw}\nparse().count -> ${parsed.count}`;
          }
        },
        {
          id: "fetch",
          title: "API Fetching",
          icon: "bi-cloud-download",
          bg: "#eff6ff",
          color: "#2563eb",
          use: "Load live JSON data asynchronously using fetch() and async / await.",
          code: 'const res = await fetch("assets/data/sample-api.json");',
          run: async (outEl) => {
            outEl.textContent = "Fetching assets/data/sample-api.json...";
            try {
              const res = await window.fetch("assets/data/sample-api.json");
              const data = await res.json();
              return `HTTP ${res.status} | course: "${data.course}" | user: ${data.sampleUser.name} (${data.topicsCount} topics)`;
            } catch {
              return "Fetch requires HTTP server (e.g., http://127.0.0.1:4173/js.html).";
            }
          }
        },
        {
          id: "events",
          title: "Events & Listeners",
          icon: "bi-cursor",
          bg: "#fff7ed",
          color: "#c2410c",
          use: "React to user clicks, typing, hovers, and form submissions.",
          code: 'btn.addEventListener("click", (e) => e.type);',
          run: (_outEl, ev) => {
            eventCount += 1;
            return `Event "${ev?.type || "click"}" handled · total clicks: ${eventCount}`;
          }
        },
        {
          id: "promises",
          title: "Promises & Async",
          icon: "bi-hourglass-split",
          bg: "#fef2f2",
          color: "#be123c",
          use: "Handle asynchronous operations cleanly across pending, resolved, or rejected states.",
          code: 'await new Promise(r => setTimeout(() => r("Done"), 350));',
          run: async (outEl) => {
            outEl.textContent = "State: Pending...";
            const result = await new Promise((resolve) => {
              setTimeout(() => resolve("Resolved: Data ready!"), 350);
            });
            return `State: ${result}`;
          }
        }
      ];

      topicsGrid.innerHTML = jsTopics
        .map((t, idx) => `
          <div class="col-12 col-md-6 col-lg-4">
            <article class="js-topic-card">
              <div class="d-flex align-items-center justify-content-between gap-2 mb-2">
                <div class="d-flex align-items-center gap-2">
                  <span class="module-icon-badge" style="background-color: ${t.bg}; color: ${t.color};">
                    <i class="bi ${t.icon}" aria-hidden="true"></i>
                  </span>
                  <h3 class="h6 fw-bold mb-0">${escapeHtml(t.title)}</h3>
                </div>
                <button type="button" class="btn btn-dark btn-sm py-0 px-2" data-run-js="${idx}">Run</button>
              </div>
              <p class="text-muted small mb-2">${escapeHtml(t.use)}</p>
              <div class="js-code-snippet mt-auto">${escapeHtml(t.code)}</div>
              <pre class="js-output-box" id="jsOut_${escapeHtml(t.id)}">Click Run to view output</pre>
            </article>
          </div>
        `)
        .join("");

      async function executeTopic(index, event) {
        const topic = jsTopics[index];
        const outEl = document.getElementById(`jsOut_${topic.id}`);
        if (!topic || !outEl) {
          return;
        }
        const output = await topic.run(outEl, event);
        if (typeof output === "string") {
          outEl.textContent = output;
        }
      }

      topicsGrid.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-run-js]");
        if (!btn) {
          return;
        }
        executeTopic(Number(btn.dataset.runJs), event);
      });

      document.getElementById("jsRunAllBtn")?.addEventListener("click", (event) => {
        jsTopics.forEach((_, idx) => executeTopic(idx, event));
      });
    }

    // =====================================================================
    // REACT & REDUX INTERACTIVE DEMOS (react.html)
    // =====================================================================
    const httpOut = document.getElementById("reactHttpOut");
    if (httpOut) {
      document.querySelectorAll(".react-http-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const method = btn.dataset.method;
          if (method === "GET") {
            httpOut.textContent = "Sending GET assets/data/sample-api.json...";
            try {
              const res = await window.fetch("assets/data/sample-api.json");
              const data = await res.json();
              httpOut.textContent = `GET -> HTTP ${res.status}\nResponse: ${JSON.stringify({ course: data.course, user: data.sampleUser.name })}`;
            } catch {
              httpOut.textContent = "GET -> HTTP 200 (Simulated)\n{ \"course\": \"Frontend application\" }";
            }
          } else if (method === "POST") {
            httpOut.textContent = 'POST /api/users -> HTTP 201 Created\nPayload: { "name": "Aarav", "role": "Learner" }';
          } else if (method === "PUT") {
            httpOut.textContent = 'PUT /api/users/1 -> HTTP 200 OK\nUpdated: { "id": 1, "role": "React Developer" }';
          } else if (method === "DELETE") {
            httpOut.textContent = 'DELETE /api/users/1 -> HTTP 200 OK\nResult: { "deleted": true, "id": 1 }';
          }
        });
      });
    }

    const reactStateOut = document.getElementById("reactStateOut");
    if (reactStateOut) {
      let rCount = 0;
      let rOnline = true;
      function renderReactState() {
        reactStateOut.textContent = `{ count: ${rCount}, online: ${rOnline} }`;
      }
      document.getElementById("reactStateInc")?.addEventListener("click", () => {
        rCount += 1;
        renderReactState();
      });
      document.getElementById("reactStateDec")?.addEventListener("click", () => {
        rCount -= 1;
        renderReactState();
      });
      document.getElementById("reactStateToggle")?.addEventListener("click", () => {
        rOnline = !rOnline;
        renderReactState();
      });
    }

    const propName = document.getElementById("reactPropName");
    const propRole = document.getElementById("reactPropRole");
    const propCode = document.getElementById("reactPropCode");
    const propOut = document.getElementById("reactPropOut");
    if (propName && propRole && propCode && propOut) {
      function renderProps() {
        const name = propName.value.trim() || "Guest";
        const role = propRole.value.trim() || "Learner";
        propCode.textContent = `<ProfileCard name="${name}" role="${role}" />`;
        propOut.textContent = `Child rendered: Hello ${name} (${role})`;
      }
      propName.addEventListener("input", renderProps);
      propRole.addEventListener("input", renderProps);
    }

    const lifeOut = document.getElementById("reactLifeOut");
    if (lifeOut) {
      let mounted = false;
      let updates = 0;
      document.getElementById("reactLifeMount")?.addEventListener("click", () => {
        mounted = true;
        updates = 0;
        lifeOut.textContent = "componentDidMount / useEffect([], ...): Component mounted!";
      });
      document.getElementById("reactLifeUpdate")?.addEventListener("click", () => {
        if (!mounted) {
          lifeOut.textContent = "Mount the component first before updating.";
          return;
        }
        updates += 1;
        lifeOut.textContent = `componentDidUpdate / useEffect([dep]): Update #${updates}`;
      });
      document.getElementById("reactLifeUnmount")?.addEventListener("click", () => {
        mounted = false;
        lifeOut.textContent = "componentWillUnmount / cleanup(): Timers & listeners cleared.";
      });
    }

    const routeCode = document.getElementById("reactRouteCode");
    const routeOut = document.getElementById("reactRouteOut");
    if (routeCode && routeOut) {
      const routeMap = {
        "/": "<Home />",
        "/about": "<About />",
        "/courses": "<Courses />",
        "/contact": "<Contact />"
      };
      document.querySelectorAll(".react-route-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const path = btn.dataset.route;
          const comp = routeMap[path] || "<NotFound />";
          document.querySelectorAll(".react-route-btn").forEach((b) => {
            const active = b === btn;
            b.classList.toggle("btn-dark", active);
            b.classList.toggle("btn-outline-secondary", !active);
          });
          routeCode.textContent = `<Route path="${path}" element={${comp}} />`;
          routeOut.textContent = `URL: ${path}  ->  Rendering ${comp} component`;
        });
      });
    }

    const reduxStoreOut = document.getElementById("reduxStoreOut");
    const reduxLogOut = document.getElementById("reduxLogOut");
    if (reduxStoreOut && reduxLogOut) {
      let reduxState = { count: 0, user: "Guest" };
      const logs = [];

      function reduxReducer(curr, action) {
        if (action.type === "INCREMENT") return { ...curr, count: curr.count + 1 };
        if (action.type === "DECREMENT") return { ...curr, count: curr.count - 1 };
        if (action.type === "SET_USER") return { ...curr, user: action.payload };
        if (action.type === "RESET") return { count: 0, user: "Guest" };
        return curr;
      }

      function renderRedux() {
        reduxStoreOut.textContent = JSON.stringify(reduxState, null, 2);
        reduxLogOut.textContent = logs.length === 0 ? "Waiting for dispatch..." : logs.slice(0, 5).join("\n");
      }

      document.querySelectorAll(".redux-dispatch-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const type = btn.dataset.action;
          const action = type === "SET_USER"
            ? { type, payload: reduxState.user === "Guest" ? "Aarav" : "Admin" }
            : { type };
          reduxState = reduxReducer(reduxState, action);
          logs.unshift(`dispatch({ type: "${action.type}"${action.payload ? `, payload: "${action.payload}"` : ""} })`);
          renderRedux();
        });
      });

      renderRedux();
    }
  }

  /**
   * Boots shared state and invokes the active page handler.
   */
  function boot() {
    loadState();
    initSharedChrome();

    const page = document.body.dataset.page;
    if (page === "home") {
      initHomePage();
    } else if (page === "auth") {
      initAuthPage();
    } else if (page === "user") {
      initUserPage();
    } else if (page === "admin") {
      initAdminPage();
    } else if (page === "topic") {
      initTopicPage();
    }
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
