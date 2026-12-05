(function () {
  var data = window.PORTFOLIO_DATA;
  var currentLang = "ru";
  var currentProjectFilter = "all";

  try {
    var savedLang = localStorage.getItem("portfolio_lang");
    if (savedLang && data.i18n[savedLang]) {
      currentLang = savedLang;
    }
  } catch (_) {}
  window.currentLang = currentLang;

  function t(objOrKey) {
    if (typeof objOrKey === "string") {
      return (data.i18n[currentLang] && data.i18n[currentLang][objOrKey]) || objOrKey;
    }
    if (objOrKey && typeof objOrKey === "object") {
      return objOrKey[currentLang] || objOrKey.ru || "";
    }
    return "";
  }

  function renderDirectionIcon(type) {
    if (type === "database") {
      return '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8" ry="3"></ellipse><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"></path><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"></path></svg>';
    }
    if (type === "server") {
      return '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="6" rx="2"></rect><rect x="3" y="14" width="18" height="6" rx="2"></rect><line x1="7" y1="7" x2="7.01" y2="7"></line><line x1="7" y1="17" x2="7.01" y2="17"></line></svg>';
    }
    if (type === "chart") {
      return '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="20" x2="20" y2="20"></line><rect x="6" y="12" width="3" height="8"></rect><rect x="11" y="8" width="3" height="12"></rect><rect x="16" y="5" width="3" height="15"></rect></svg>';
    }
    return '<svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>';
  }

  function updateTimelineLine() {
    var container = document.getElementById("experience-timeline");
    var line = document.getElementById("experience-timeline-line");
    if (!container || !line) return;

    var dots = container.querySelectorAll(".timeline-dot");
    if (!dots.length) {
      line.style.display = "none";
      return;
    }

    var firstDot = dots[0];
    var lastDot = dots[dots.length - 1];
    var containerRect = container.getBoundingClientRect();
    var firstRect = firstDot.getBoundingClientRect();
    var lastRect = lastDot.getBoundingClientRect();

    var topOffset = firstRect.top + firstRect.height / 2 - containerRect.top;
    var bottomOffset = lastRect.top + lastRect.height / 2 - containerRect.top;

    line.style.display = "block";
    line.style.top = topOffset + "px";
    line.style.height = Math.max(0, bottomOffset - topOffset) + "px";
  }

  function renderDirections() {
    var grid = document.getElementById("directions-grid");
    if (!grid) return;

    grid.innerHTML = data.directions
      .map(function (item) {
        return (
          '<div class="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/70 transition">' +
          '<div class="mb-4 text-[#2563eb] dark:text-[#60a5fa]">' +
          renderDirectionIcon(item.icon) +
          "</div>" +
          '<h3 class="text-lg font-semibold mb-2">' +
          t(item.title) +
          "</h3>" +
          '<p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">' +
          t(item.desc) +
          "</p>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderProjects() {
    var grid = document.getElementById("projects-grid");
    if (!grid) return;

    var filtered = data.projects.filter(function (p) {
      return currentProjectFilter === "all" || p.category === currentProjectFilter;
    });

    grid.innerHTML = filtered
      .map(function (proj) {
        var titleText = t(proj.title);
        var descText = t(proj.desc);
        var linkText = t("project_link");
        var zoomHint = t("project_zoom_hint");

        return (
          '<article class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 overflow-hidden flex flex-col justify-between">' +
          "<div>" +
          '<button type="button" class="block w-full text-left group relative overflow-hidden bg-slate-100 dark:bg-slate-800" data-lightbox-src="' +
          proj.image +
          '" data-lightbox-title="' +
          titleText.replace(/"/g, "&quot;") +
          '" aria-label="' +
          zoomHint +
          ": " +
          titleText.replace(/"/g, "&quot;") +
          '">' +
          '<img src="' +
          proj.image +
          '" alt="' +
          titleText.replace(/"/g, "&quot;") +
          '" class="w-full h-48 object-cover transition duration-300 group-hover:scale-[1.02]" />' +
          '<span class="sr-only">' +
          zoomHint +
          "</span>" +
          "</button>" +
          '<div class="p-6">' +
          '<h3 class="text-lg font-semibold mb-2">' +
          titleText +
          "</h3>" +
          '<p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">' +
          descText +
          "</p>" +
          "</div>" +
          "</div>" +
          '<div class="px-6 pb-6 pt-2 flex items-center justify-between">' +
          '<a href="' +
          proj.url +
          '" class="text-sm font-medium text-[#2563eb] dark:text-[#60a5fa] hover:underline">' +
          linkText +
          " →</a>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderExperience() {
    var container = document.getElementById("experience-timeline");
    if (!container) return;

    var upLabel = t("btn_up");

    var html = '<div id="experience-timeline-line" class="timeline-line"></div>';
    html += data.experience
      .map(function (item) {
        var pts = (item.points[currentLang] || item.points.ru || [])
          .map(function (p) {
            return '<li class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">' + p + "</li>";
          })
          .join("");

        return (
          '<div class="relative flex items-start gap-5 pb-10 last:pb-4">' +
          '<span class="timeline-dot"></span>' +
          '<div class="flex-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-6">' +
          '<div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">' +
          '<h3 class="text-lg font-semibold">' +
          t(item.role) +
          "</h3>" +
          '<span class="text-xs font-medium px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#2563eb] dark:text-[#60a5fa]">' +
          t(item.period) +
          "</span>" +
          "</div>" +
          '<p class="text-sm font-medium text-slate-500 dark:text-slate-400 mb-3">' +
          t(item.company) +
          "</p>" +
          '<ul class="list-disc pl-5 space-y-1.5 mb-4">' +
          pts +
          "</ul>" +
          '<div class="flex justify-end">' +
          '<a href="#top" class="text-xs font-medium text-slate-500 hover:text-[#2563eb] dark:text-slate-400 dark:hover:text-[#60a5fa] transition">' +
          upLabel +
          "</a>" +
          "</div>" +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    container.innerHTML = html;
    requestAnimationFrame(updateTimelineLine);
  }

  function renderEducation() {
    var list = document.getElementById("education-list");
    if (!list) return;

    list.innerHTML = data.education
      .map(function (ed) {
        return (
          '<div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">' +
          "<div>" +
          '<h3 class="text-base font-semibold">' +
          t(ed.title) +
          "</h3>" +
          '<p class="text-sm text-slate-600 dark:text-slate-300">' +
          t(ed.place) +
          "</p>" +
          "</div>" +
          '<span class="text-xs font-medium text-[#2563eb] dark:text-[#60a5fa]">' +
          t(ed.period) +
          "</span>" +
          "</div>"
        );
      })
      .join("");
  }

  function renderSkills() {
    var wrap = document.getElementById("skills-list");
    if (!wrap) return;

    wrap.innerHTML = data.skills
      .map(function (sk) {
        return (
          '<span class="px-3.5 py-2 rounded-xl text-sm font-medium border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 text-slate-700 dark:text-slate-200">' +
          t(sk) +
          "</span>"
        );
      })
      .join("");
  }

  function renderContacts() {
    var grid = document.getElementById("contacts-list");
    if (!grid) return;

    grid.innerHTML = data.contacts
      .map(function (c) {
        return (
          '<a href="' +
          c.href +
          '" target="_blank" rel="noopener noreferrer" class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 p-5 hover:border-[#2563eb] dark:hover:border-[#60a5fa] transition block">' +
          '<div class="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">' +
          t(c.label) +
          "</div>" +
          '<div class="text-sm font-semibold text-[#2563eb] dark:text-[#60a5fa] break-all">' +
          c.value +
          "</div>" +
          "</a>"
        );
      })
      .join("");
  }

  function updateLanguageButtons() {
    document.querySelectorAll("[data-lang-btn]").forEach(function (btn) {
      var btnLang = btn.getAttribute("data-lang-btn");
      var active = btnLang === currentLang;
      btn.setAttribute("aria-pressed", String(active));
      if (active) {
        btn.className =
          "ctrl-btn rounded-md text-xs font-semibold bg-[#2563eb] text-white shadow-sm transition";
      } else {
        btn.className =
          "ctrl-btn rounded-md text-xs font-medium bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition";
      }
    });
  }

  function updateFilterButtons() {
    document.querySelectorAll("[data-project-filter]").forEach(function (btn) {
      var val = btn.getAttribute("data-project-filter");
      var active = val === currentProjectFilter;
      if (active) {
        btn.className =
          "px-3.5 py-1.5 rounded-lg text-sm font-medium bg-[#2563eb] text-white transition";
      } else {
        btn.className =
          "px-3.5 py-1.5 rounded-lg text-sm font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition";
      }
    });
  }

  function updateThemeButtons() {
    var isDark = document.documentElement.classList.contains("dark");
    var label = isDark ? t("theme_light") : t("theme_dark");
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("title", label);
      btn.setAttribute("aria-label", label);
      var sun = btn.querySelector("[data-icon-sun]");
      var moon = btn.querySelector("[data-icon-moon]");
      if (sun && moon) {
        if (isDark) {
          sun.classList.remove("hidden");
          moon.classList.add("hidden");
        } else {
          sun.classList.add("hidden");
          moon.classList.remove("hidden");
        }
      }
    });
  }

  function applyI18n() {
    window.currentLang = currentLang;
    document.documentElement.lang = currentLang;

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });

    var copyTextEl = document.getElementById("footer-copy-text");
    if (copyTextEl) {
      copyTextEl.textContent = t("footer_copy");
    }

    updateLanguageButtons();
    updateThemeButtons();
    if (window.SnowController && typeof window.SnowController.syncLabels === "function") {
      window.SnowController.syncLabels();
    }

    renderDirections();
    renderProjects();
    renderExperience();
    renderEducation();
    renderSkills();
    renderContacts();
  }

  function setLanguage(lang) {
    if (!data.i18n[lang]) return;
    currentLang = lang;
    try {
      localStorage.setItem("portfolio_lang", lang);
    } catch (_) {}
    applyI18n();
  }

  function initTheme() {
    var isDark = false;
    try {
      var savedTheme = localStorage.getItem("portfolio_theme");
      if (savedTheme === "dark") {
        isDark = true;
      } else if (savedTheme === "light") {
        isDark = false;
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        isDark = true;
      }
    } catch (_) {}
    document.documentElement.classList.toggle("dark", isDark);
    updateThemeButtons();
  }

  function toggleTheme() {
    var nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    try {
      localStorage.setItem("portfolio_theme", nextDark ? "dark" : "light");
    } catch (_) {}
    updateThemeButtons();
  }

  // Lightbox logic
  var lightbox = document.getElementById("lightbox-modal");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxCaption = document.getElementById("lightbox-caption");
  var lightboxClose = document.getElementById("lightbox-close");

  function openLightbox(src, title) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = title || "";
    if (lightboxCaption) {
      lightboxCaption.textContent = title || "";
    }
    lightbox.classList.remove("hidden");
    lightbox.classList.add("flex");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.add("hidden");
    lightbox.classList.remove("flex");
    if (lightboxImg) {
      lightboxImg.src = "";
    }
    document.body.style.overflow = "";
  }

  document.addEventListener("click", function (e) {
    var langBtn = e.target.closest("[data-lang-btn]");
    if (langBtn) {
      setLanguage(langBtn.getAttribute("data-lang-btn"));
      return;
    }

    var themeBtn = e.target.closest("[data-theme-toggle]");
    if (themeBtn) {
      toggleTheme();
      return;
    }

    var filterBtn = e.target.closest("[data-project-filter]");
    if (filterBtn) {
      currentProjectFilter = filterBtn.getAttribute("data-project-filter");
      updateFilterButtons();
      renderProjects();
      return;
    }

    var mobileBtn = document.getElementById("mobile-menu-btn");
    var mobileMenu = document.getElementById("mobile-menu");
    if (mobileBtn && e.target.closest("#mobile-menu-btn") && mobileMenu) {
      mobileMenu.classList.toggle("hidden");
      return;
    }

    var zoomTrigger = e.target.closest("[data-lightbox-src]");
    if (zoomTrigger) {
      openLightbox(
        zoomTrigger.getAttribute("data-lightbox-src"),
        zoomTrigger.getAttribute("data-lightbox-title")
      );
      return;
    }

    if (lightboxClose && e.target.closest("#lightbox-close")) {
      closeLightbox();
      return;
    }

    if (lightbox && !lightbox.classList.contains("hidden") && e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox && !lightbox.classList.contains("hidden")) {
      closeLightbox();
    }
  });

  window.addEventListener("resize", function () {
    requestAnimationFrame(updateTimelineLine);
  });

  initTheme();
  updateFilterButtons();
  applyI18n();
})();
