(() => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#primary-nav");

  if (nav) {
    const servicesLink = nav.querySelector('a[href="services.html"]');
    if (servicesLink && !nav.querySelector(".nav-services")) {
      const services = [
        ["Brain Tumor Surgery", "brain-tumor-surgery.html"],
        ["Minimally Invasive Spine Surgery", "minimally-invasive-spine-surgery.html"],
        ["Endoscopic Spine Surgery", "endoscopic-spine-surgery.html"],
        ["Stroke Management", "stroke-management.html"],
        ["Trauma & Emergency Neurosurgery", "trauma-emergency-neurosurgery.html"],
        ["Spine Fixation & Decompression", "spine-fixation-decompression.html"],
        ["Chronic Back Pain Treatment", "chronic-back-pain-treatment.html"],
        ["Peripheral Nerve Surgery", "peripheral-nerve-surgery.html"],
        ["UBE Spine Surgery", "ube-spine-surgery.html"]
      ];
      const dropdown = document.createElement("div");
      dropdown.className = "nav-services";

      const submenuToggle = document.createElement("button");
      submenuToggle.className = "nav-submenu-toggle";
      submenuToggle.type = "button";
      submenuToggle.setAttribute("aria-expanded", "false");
      submenuToggle.setAttribute("aria-controls", "primary-nav-services-submenu");
      submenuToggle.setAttribute("aria-label", "Show individual service pages");

      const chevron = document.createElement("span");
      chevron.className = "nav-submenu-chevron";
      chevron.setAttribute("aria-hidden", "true");
      submenuToggle.append(chevron);

      const submenu = document.createElement("ul");
      submenu.className = "nav-submenu";
      submenu.id = "primary-nav-services-submenu";
      submenu.hidden = true;
      submenu.setAttribute("aria-label", "Individual service pages");

      services.forEach(([label, href]) => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = href;
        link.textContent = label;
        item.append(link);
        submenu.append(item);
      });

      servicesLink.before(dropdown);
      dropdown.append(servicesLink, submenuToggle, submenu);

      const setSubmenuOpen = isOpen => {
        submenu.hidden = !isOpen;
        submenuToggle.setAttribute("aria-expanded", String(isOpen));
        submenuToggle.setAttribute("aria-label", isOpen ? "Hide individual service pages" : "Show individual service pages");
        dropdown.classList.toggle("is-open", isOpen);
      };

      submenuToggle.addEventListener("click", () => {
        setSubmenuOpen(submenuToggle.getAttribute("aria-expanded") !== "true");
      });
      dropdown.addEventListener("pointerenter", () => {
        if (window.matchMedia("(min-width: 901px)").matches) setSubmenuOpen(true);
      });
      dropdown.addEventListener("pointerleave", () => {
        if (window.matchMedia("(min-width: 901px)").matches && !dropdown.contains(document.activeElement)) {
          setSubmenuOpen(false);
        }
      });
      dropdown.addEventListener("focusout", () => {
        window.requestAnimationFrame(() => {
          if (!dropdown.contains(document.activeElement)) setSubmenuOpen(false);
        });
      });
      dropdown.addEventListener("keydown", event => {
        if (event.key === "Escape") {
          setSubmenuOpen(false);
          submenuToggle.focus();
        }
      });
      document.addEventListener("pointerdown", event => {
        if (!dropdown.contains(event.target)) setSubmenuOpen(false);
      });

      if (toggle) {
        toggle.addEventListener("click", () => {
          if (toggle.getAttribute("aria-expanded") === "true") setSubmenuOpen(false);
        });
      }
    }
  }

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      const submenuToggle = nav.querySelector(".nav-submenu-toggle");
      if (submenuToggle) {
        submenuToggle.setAttribute("aria-expanded", "false");
        submenuToggle.setAttribute("aria-label", "Show individual service pages");
        submenuToggle.nextElementSibling.hidden = true;
        submenuToggle.parentElement.classList.remove("is-open");
      }
    }));
  }

  const socialProfiles = [
    {
      label: "Facebook",
      href: "https://www.facebook.com/profile.php?id=61564932912463",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z"/></svg>'
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/shan_ky1991/",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="social-icon-dot" cx="17.6" cy="6.7" r="1"/></svg>'
    },
    {
      label: "YouTube",
      href: "https://www.youtube.com/@Shankychoudhary1991",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="social-icon-youtube" d="M21.5 6.2a2.8 2.8 0 0 0-2-2C17.8 3.7 12 3.7 12 3.7s-5.8 0-7.5.5a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .5 5.8 2.8 2.8 0 0 0 2 2c1.7.5 7.5.5 7.5.5s5.8 0 7.5-.5a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.5-5.8Z"/><path class="social-icon-cutout" d="m10 8.5 5.5 3.5-5.5 3.5z"/></svg>'
    }
  ];
  document.querySelectorAll(".footer-social-links").forEach(footerLinks => {
    socialProfiles.forEach(({ label, href, icon }) => {
      if (footerLinks.querySelector(`a[data-social-profile="${label}"]`)) return;
      const link = document.createElement("a");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.innerHTML = icon;
      link.dataset.socialProfile = label;
      link.setAttribute("aria-label", `${label} profile (opens in a new tab)`);
      link.title = `${label} profile`;
      footerLinks.append(link);
    });
  });

  document.querySelectorAll("[data-year]").forEach(el => {
    el.textContent = new Date().getFullYear();
  });

})();

(() => {
  const carousel = document.querySelector("[data-service-carousel]");
  if (!carousel) return;

  const track = carousel.querySelector(".service-carousel-track");
  if (!track) {
    console.error("Treatment carousel track is missing.");
    return;
  }

  const cards = Array.from(track.querySelectorAll(".service-card"));
  if (!cards.length) {
    console.error("Treatment carousel has no cards.");
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let autoAdvance = !reducedMotion.matches;
  let pointerInside = false;
  let focusInside = false;
  let position = 0;
  let visibleCount = 0;
  let clones = [];

  const getVisibleCount = () => {
    if (window.matchMedia("(max-width: 650px)").matches) return 1;
    if (window.matchMedia("(max-width: 1000px)").matches) return 2;
    return 4;
  };

  const setTrackPosition = (instant = false) => {
    if (instant) track.style.transition = "none";
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const step = cards[0].getBoundingClientRect().width + gap;
    track.style.transform = `translate3d(-${position * step}px, 0, 0)`;
    if (instant) {
      void track.offsetWidth;
      track.style.removeProperty("transition");
    }
  };

  const removeClones = () => {
    clones.forEach(clone => clone.remove());
    clones = [];
  };

  const addClones = () => {
    visibleCount = getVisibleCount();
    clones = cards.slice(0, visibleCount).map(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      clone.setAttribute("inert", "");
      clone.querySelectorAll("img").forEach(image => { image.loading = "eager"; });
      return clone;
    });
    track.append(...clones);
  };

  const disableCarousel = () => {
    carousel.classList.remove("is-carousel-enabled");
    removeClones();
    position = 0;
    track.style.removeProperty("transform");
    track.style.removeProperty("transition");
  };

  const enableCarousel = (startAt = 0) => {
    if (reducedMotion.matches) {
      autoAdvance = false;
      disableCarousel();
      return;
    }

    autoAdvance = true;
    disableCarousel();
    position = startAt;
    addClones();
    carousel.classList.add("is-carousel-enabled");
    setTrackPosition(true);
  };

  enableCarousel();

  track.addEventListener("transitionend", event => {
    if (event.target !== track || event.propertyName !== "transform" || position < cards.length) return;
    position = 0;
    setTrackPosition(true);
  });

  carousel.addEventListener("pointerenter", () => { pointerInside = true; });
  carousel.addEventListener("pointerleave", () => { pointerInside = false; });
  carousel.addEventListener("focusin", () => { focusInside = true; });
  carousel.addEventListener("focusout", () => {
    window.requestAnimationFrame(() => {
      focusInside = carousel.contains(document.activeElement);
    });
  });

  reducedMotion.addEventListener("change", event => {
    if (event.matches) {
      autoAdvance = false;
      disableCarousel();
    } else {
      enableCarousel();
    }
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (reducedMotion.matches) return;
      const nextVisibleCount = getVisibleCount();
      if (nextVisibleCount !== visibleCount) {
        enableCarousel(position % cards.length);
      } else {
        position %= cards.length;
        setTrackPosition(true);
      }
    }, 100);
  });

  window.setInterval(() => {
    const bounds = carousel.getBoundingClientRect();
    const visible = bounds.bottom > 0 && bounds.top < window.innerHeight;
    if (!autoAdvance || pointerInside || focusInside || document.hidden || !visible) return;
    position = position >= cards.length ? 0 : position + 1;
    setTrackPosition();
  }, 4500);
})();

(() => {
  const link = document.querySelector("#appointmentPortalLink");
  const status = document.querySelector("#appointmentPortalStatus");
  const url = window.APPOINTMENT_PORTAL_URL;
  if (!link || !status || !url) return;
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec$/.test(url)) {
    status.textContent = "The appointment portal URL is not valid yet. Please call 9610180297 to enquire.";
    return;
  }
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.removeAttribute("aria-disabled");
  link.textContent = "Open secure appointment request";
  status.textContent = "Your appointment request is verified by SMS and recorded securely in the clinic’s Google Sheet.";
})();

(() => {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const targets = document.querySelectorAll(
    "main .page-hero, main .section, main .cta-band, main article, main figure, main .detail-row, main .form-panel, main .appointment-form, main .map-placeholder"
  );
  if (!targets.length) return;

  const siblingCounts = new Map();
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

  targets.forEach(target => {
    const parent = target.parentElement;
    const siblingIndex = siblingCounts.get(parent) || 0;
    siblingCounts.set(parent, siblingIndex + 1);
    target.style.setProperty("--reveal-delay", `${Math.min(siblingIndex, 4) * 70}ms`);
    target.classList.add("reveal-on-scroll");
    observer.observe(target);
  });
})();
