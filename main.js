document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const themeToggles = document.querySelectorAll("[data-theme-toggle]");
  const themeIcons = document.querySelectorAll("[data-theme-icon]");

  // Theme toggle with safe storage persistence
  function getSavedTheme() {
    try {
      return localStorage.getItem("portfolio-theme");
    } catch {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    const isDark = theme === "dark";

    themeIcons.forEach((icon) => {
      icon.className = isDark ? "bi bi-sun" : "bi bi-moon";
    });

    themeToggles.forEach((button) => {
      button.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme",
      );
    });
  }

  const initialTheme = getSavedTheme();
  if (initialTheme === "dark" || initialTheme === "light") {
    setTheme(initialTheme);
  }

  themeToggles.forEach((button) => {
    button.addEventListener("click", () => {
      const nextTheme =
        root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(nextTheme);
      saveTheme(nextTheme);
    });
  });

  // Floating navbar scrolled elevation
  const siteHeader = document.querySelector(".site-header");
  function updateHeaderState() {
    if (!siteHeader) return;
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 16);
  }
  updateHeaderState();
  window.addEventListener("scroll", updateHeaderState, { passive: true });

  // Active section scroll-spy for pill navbar
  const navLinks = Array.from(
    document.querySelectorAll("#portfolioNav .nav-link-item"),
  );
  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function setActiveNav(sectionId) {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && trackedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-38% 0px -52% 0px",
        threshold: 0,
      },
    );

    trackedSections.forEach((section) => navObserver.observe(section));
  }

  // Skills tabs
  const tabs = document.querySelectorAll(".skill-tab");
  const panels = document.querySelectorAll(".skill-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;

      tabs.forEach((item) => {
        const selected = item === tab;
        item.classList.toggle("active", selected);
        item.setAttribute("aria-selected", String(selected));
      });

      panels.forEach((panel) => {
        const show = panel.id === `tab-${target}`;
        panel.classList.toggle("d-none", !show);
        if (show) {
          panel.classList.add("is-visible");
        }
      });
    });
  });

  // Flippable calling card ("What shapes me")
  const flipCard = document.getElementById("flipCard");
  const flipStatusText = document.getElementById("flipStatusText");

  if (flipCard) {
    const flipWrap = flipCard.closest(".shape-flip");
    const frontFace = flipCard.querySelector(".flip-front");
    const backFace = flipCard.querySelector(".flip-back");

    function setFlipped(flipped) {
      flipCard.classList.toggle("is-flipped", flipped);
      if (flipWrap) {
        flipWrap.classList.toggle("is-flipped", flipped);
      }

      flipCard.setAttribute("aria-pressed", String(flipped));
      flipCard.setAttribute(
        "aria-label",
        flipped
          ? "Calling card, showing the back with contact details. Activate to flip to the front."
          : "Calling card, showing the front. Activate to flip to the back.",
      );

      if (frontFace) frontFace.setAttribute("aria-hidden", String(flipped));
      if (backFace) backFace.setAttribute("aria-hidden", String(!flipped));

      if (flipStatusText) {
        flipStatusText.textContent = flipped
          ? "SHOWING BACK · CLICK TO FLIP"
          : "SHOWING FRONT · CLICK TO FLIP";
      }
    }

    flipCard.addEventListener("click", () => {
      setFlipped(!flipCard.classList.contains("is-flipped"));
    });
  }

  // Current year in hero and footer
  const year = new Date().getFullYear();
  ["currentYear", "heroYear", "footerYear"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.textContent = year;
  });

  // Close mobile navigation after selecting a section
  const navCollapse = document.getElementById("portfolioNav");
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href")?.slice(1);
      if (targetId) setActiveNav(targetId);

      if (
        window.bootstrap &&
        navCollapse &&
        navCollapse.classList.contains("show")
      ) {
        window.bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
      }
    });
  });

  // Gentle scroll reveal for sections
  const revealItems = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "0px 0px -60px 0px",
        threshold: 0.08,
      },
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  // Image placeholders for missing images
  document.querySelectorAll("img[data-fallback]").forEach((img) => {
    function applyFallback() {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "true";

      const kind = img.dataset.fallback;
      const labels = {
        portrait: "ADD YOUR PORTRAIT",
        watch: "CHRONOS",
        portfolio: "PERSONAL PORTFOLIO",
        game: "DEADZONE SURVIVAL",
        database: "CHRONOS TIMEPIECES",
        project: "WEB DEVELOPMENT SUBMISSIONS",
        catering: "MARDI'S BITES AND BLISS",
        f1: "GRIDLINE · F1 2026 SHOWCASE",
      };
      const icons = {
        portrait: "bi-person-bounding-box",
        watch: "bi-watch",
        portfolio: "bi-window-stack",
        game: "bi-controller",
        database: "bi-database",
        project: "bi-code-square",
        catering: "bi-calendar2-check",
        f1: "bi-speedometer2",
      };

      const placeholder = document.createElement("div");
      placeholder.className = `image-placeholder placeholder-${kind}`;
      placeholder.setAttribute("role", "img");
      placeholder.setAttribute(
        "aria-label",
        labels[kind] || "Project image placeholder",
      );

      const icon = document.createElement("i");
      icon.className = `bi ${icons[kind] || "bi-image"}`;
      icon.setAttribute("aria-hidden", "true");

      const text = document.createElement("span");
      text.textContent = labels[kind] || "ADD PROJECT IMAGE";

      placeholder.append(icon, text);
      img.replaceWith(placeholder);
    }

    img.addEventListener("error", applyFallback, { once: true });
    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    }
  });

  // GitHub public repository count
  const githubRepoCount = document.getElementById("githubRepoCount");

  async function updateGithubRepoCount() {
    if (!githubRepoCount) return;

    try {
      const response = await fetch(
        "https://api.github.com/users/mrcsrcna/repos?type=owner&per_page=100",
      );

      if (!response.ok) {
        throw new Error(
          `Failed to fetch GitHub repositories: ${response.status}`,
        );
      }

      const repositories = await response.json();
      if (!Array.isArray(repositories)) {
        throw new Error("Unexpected GitHub API response.");
      }

      const publicRepositories = repositories.filter(
        (repo) => !repo.private && !repo.archived,
      );
      githubRepoCount.textContent = publicRepositories.length;
    } catch (error) {
      console.error("Error fetching GitHub repositories:", error);
      githubRepoCount.textContent = "—";
    }
  }

  updateGithubRepoCount();
});
