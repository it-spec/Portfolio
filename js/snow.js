(function () {
  var STORAGE_KEY = "portfolio_snow_enabled";
  var canvas = document.getElementById("snow");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");

  var flakes = [];
  var animId = null;
  var enabled = true;

  try {
    var saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      enabled = saved === "true";
    }
  } catch (_) {}

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createFlakes() {
    var count = Math.min(90, Math.max(30, Math.floor(window.innerWidth / 18)));
    flakes = [];
    for (var i = 0; i < count; i++) {
      flakes.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.2 + Math.random() * 2.4,
        vy: 0.6 + Math.random() * 1.4,
        vx: -0.35 + Math.random() * 0.7,
        alpha: 0.35 + Math.random() * 0.5
      });
    }
  }

  function draw() {
    if (!enabled) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var isDark = document.documentElement.classList.contains("dark");

    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = isDark
        ? "rgba(226, 232, 240, " + f.alpha + ")"
        : "rgba(37, 99, 235, " + (f.alpha * 0.45) + ")";
      ctx.fill();

      f.x += f.vx;
      f.y += f.vy;

      if (f.y > canvas.height + 10) {
        f.y = -10;
        f.x = Math.random() * canvas.width;
      }
      if (f.x > canvas.width + 10) {
        f.x = -10;
      } else if (f.x < -10) {
        f.x = canvas.width + 10;
      }
    }

    animId = requestAnimationFrame(draw);
  }

  function updateButtons() {
    var dict = window.PORTFOLIO_DATA && window.PORTFOLIO_DATA.i18n;
    var lang = window.currentLang || "ru";
    var label = enabled
      ? (dict && dict[lang] && dict[lang].snow_on) || "Снег включён"
      : (dict && dict[lang] && dict[lang].snow_off) || "Снег выключен";

    document.querySelectorAll("[data-snow-toggle]").forEach(function (btn) {
      btn.setAttribute("title", label);
      btn.setAttribute("aria-label", label);
      btn.setAttribute("aria-pressed", String(enabled));
      if (enabled) {
        btn.classList.add("text-[#2563eb]", "dark:text-[#60a5fa]");
        btn.classList.remove("opacity-50");
      } else {
        btn.classList.remove("text-[#2563eb]", "dark:text-[#60a5fa]");
        btn.classList.add("opacity-50");
      }
    });
  }

  function startSnow() {
    resizeCanvas();
    if (!flakes.length) createFlakes();
    canvas.style.display = "block";
    if (animId === null) {
      animId = requestAnimationFrame(draw);
    }
  }

  function stopSnow() {
    if (animId !== null) {
      cancelAnimationFrame(animId);
      animId = null;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.display = "none";
  }

  function setSnowEnabled(state) {
    enabled = Boolean(state);
    try {
      localStorage.setItem(STORAGE_KEY, String(enabled));
    } catch (_) {}
    updateButtons();
    if (enabled) {
      startSnow();
    } else {
      stopSnow();
    }
  }

  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-snow-toggle]");
    if (!btn) return;
    setSnowEnabled(!enabled);
  });

  window.addEventListener("resize", function () {
    resizeCanvas();
    createFlakes();
  });

  window.SnowController = {
    syncLabels: updateButtons
  };

  if (enabled) {
    startSnow();
  } else {
    stopSnow();
  }
  updateButtons();
})();
