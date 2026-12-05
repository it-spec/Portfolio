(function () {
  var rafId = null;

  function stopScrollAnimation() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function getScrollTop() {
    return window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }

  function setScrollTop(y) {
    window.scrollTo(0, y);
  }

  function smoothScrollToTarget(targetEl, hash) {
    stopScrollAnimation();

    var startY = getScrollTop();
    var headerEl = document.querySelector("header");
    var headerOffset = headerEl ? headerEl.offsetHeight + 12 : 76;

    var targetY = 0;
    if (targetEl && targetEl.id !== "top") {
      var rect = targetEl.getBoundingClientRect();
      targetY = Math.max(0, rect.top + startY - headerOffset);
    }

    var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (targetY > maxScroll) {
      targetY = maxScroll;
    }

    var distance = targetY - startY;
    if (Math.abs(distance) < 1) {
      if (hash) {
        try {
          history.replaceState(null, "", hash);
        } catch (_) {}
      }
      return;
    }

    var duration = Math.min(1100, Math.max(600, Math.abs(distance) * 0.45));
    var startTime = null;

    function step(timestamp) {
      if (!startTime) {
        startTime = timestamp;
      }
      var elapsed = timestamp - startTime;
      var progress = Math.min(1, elapsed / duration);
      var eased = easeInOutCubic(progress);
      setScrollTop(startY + distance * eased);

      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = null;
        if (hash) {
          try {
            history.replaceState(null, "", hash);
          } catch (_) {}
        }
      }
    }

    rafId = requestAnimationFrame(step);
  }

  window.addEventListener("wheel", stopScrollAnimation, { passive: true });
  window.addEventListener("touchstart", stopScrollAnimation, { passive: true });
  window.addEventListener("keydown", function (e) {
    var navKeys = [
      "ArrowUp",
      "ArrowDown",
      "PageUp",
      "PageDown",
      "Home",
      "End",
      " "
    ];
    if (navKeys.indexOf(e.key) !== -1) {
      stopScrollAnimation();
    }
  });

  document.addEventListener("click", function (e) {
    var link = e.target.closest('a[href^="#"]');
    if (!link) return;

    var href = link.getAttribute("href");
    if (!href || href === "#") return;

    var targetEl = document.querySelector(href);
    if (!targetEl && href !== "#top") return;

    e.preventDefault();

    var mobileMenu = document.getElementById("mobile-menu");
    if (mobileMenu && !mobileMenu.classList.contains("hidden")) {
      mobileMenu.classList.add("hidden");
    }

    smoothScrollToTarget(targetEl, href);
  });
})();
