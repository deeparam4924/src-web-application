(() => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector("#primary-nav");
  if (!nav) return;

  const createSubmenu = (parentLink, name, menuLabel, items) => {
    if (!parentLink) return null;
    const menuId = `primary-nav-${name}-submenu`;
    const dropdown = document.createElement("div");
    dropdown.className = `nav-dropdown nav-${name}`;

    const submenuToggle = document.createElement("button");
    submenuToggle.className = "nav-submenu-toggle";
    submenuToggle.type = "button";
    submenuToggle.setAttribute("aria-expanded", "false");
    submenuToggle.setAttribute("aria-controls", menuId);
    submenuToggle.setAttribute("aria-label", `Show ${menuLabel.toLowerCase()}`);

    const chevron = document.createElement("span");
    chevron.className = "nav-submenu-chevron";
    chevron.setAttribute("aria-hidden", "true");
    submenuToggle.append(chevron);

    const submenu = document.createElement("ul");
    submenu.className = "nav-submenu";
    submenu.id = menuId;
    submenu.hidden = true;
    submenu.setAttribute("aria-label", menuLabel);
    items.forEach(([label, href]) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      item.append(link);
      submenu.append(item);
    });

    parentLink.before(dropdown);
    dropdown.append(parentLink, submenuToggle, submenu);

    const setSubmenuOpen = isOpen => {
      submenu.hidden = !isOpen;
      submenuToggle.setAttribute("aria-expanded", String(isOpen));
      submenuToggle.setAttribute("aria-label", `${isOpen ? "Hide" : "Show"} ${menuLabel.toLowerCase()}`);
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

    return setSubmenuOpen;
  };

  const submenuControllers = [];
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
  const servicesSubmenu = createSubmenu(nav.querySelector('a[href="services.html"]'), "services", "Individual service pages", services);
  if (servicesSubmenu) submenuControllers.push(servicesSubmenu);

  const galleryLink = nav.querySelector('a[href="photos.html"]');
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  if (galleryLink && ["photos.html", "videos.html", "blog.html"].includes(currentPage)) {
    galleryLink.setAttribute("aria-current", "page");
  }
  const gallerySubmenu = createSubmenu(galleryLink, "gallery", "Gallery pages", [
    ["Photos", "photos.html"],
    ["Videos", "videos.html"],
    ["Blog", "blog.html"]
  ]);
  if (gallerySubmenu) submenuControllers.push(gallerySubmenu);

  const closeSubmenus = () => submenuControllers.forEach(setSubmenuOpen => setSubmenuOpen(false));
  if (toggle) {
    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("is-open", !expanded);
      if (expanded) closeSubmenus();
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
      closeSubmenus();
    }));
  }

  const socialProfiles = [
    {
      label: "Facebook",
      href: "https://www.facebook.com/drsrchoudharyneuro",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z"/></svg>'
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/drsrchoudharyneuro/",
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

  const heroVideo = document.querySelector(".home-hero-video");
  const heroVideoSource = heroVideo?.querySelector("source[data-src]");
  if (heroVideo && heroVideoSource) {
    const loadHeroVideo = () => {
      if (!heroVideoSource.dataset.src) return;
      heroVideoSource.src = heroVideoSource.dataset.src;
      delete heroVideoSource.dataset.src;
      heroVideo.load();
      heroVideo.play().catch(error => {
        console.error("Could not autoplay the homepage video.", error);
      });
    };
    const loadAfterFirstPaint = () => {
      requestAnimationFrame(() => requestAnimationFrame(loadHeroVideo));
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", loadAfterFirstPaint, { once: true });
    } else {
      loadAfterFirstPaint();
    }
  }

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
    status.textContent = "The appointment portal URL is not valid yet. Please call the Udaipur clinic to enquire.";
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

  const revealSelector = [
    "main .page-hero",
    "main .section",
    "main .cta-band",
    "main article",
    "main article > *",
    "main figure",
    "main figure > *",
    "main .detail-row",
    "main .form-panel",
    "main .appointment-form",
    "main .map-placeholder",
    "main .page-hero .container > *",
    "main .section-heading > *",
    "main .home-about-copy > *",
    "main .home-hospital-copy > *",
    "main .home-patient-stories-inner > *",
    "main .service-detail-copy > *",
    "main .service-card-body > *",
    "main .approach-grid > *",
    "main .expertise-grid > *",
    "main .home-credential-cards > *",
    "main .home-why-grid > *",
    "main .home-symptom-groups > *",
    "main .gallery-grid > *",
    "main .patient-story-videos > *",
    "main .home-clinic-grid > *",
    "main .info-card > *",
    "main .card > *",
    "main .faq-list details > *"
  ].join(", ");
  const siblingCounts = new Map();
  const observedTargets = new WeakSet();
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.04, rootMargin: "0px 0px -32px 0px" });

  const observeTargets = root => {
    const targets = [];
    if (root instanceof Element && root.matches(revealSelector)) targets.push(root);
    if (typeof root.querySelectorAll === "function") {
      targets.push(...root.querySelectorAll(revealSelector));
    }

    targets.forEach(target => {
      if (observedTargets.has(target)) return;
      observedTargets.add(target);

      const parent = target.parentElement;
      const siblingIndex = siblingCounts.get(parent) || 0;
      siblingCounts.set(parent, siblingIndex + 1);
      target.style.setProperty("--reveal-delay", `${Math.min(siblingIndex, 4) * 35}ms`);
      target.classList.add("reveal-on-scroll");
      observer.observe(target);
    });
  };

  observeTargets(document);
  const main = document.querySelector("main");
  if (main) {
    const contentObserver = new MutationObserver(records => {
      records.forEach(record => {
        record.addedNodes.forEach(node => {
          if (node instanceof Element) observeTargets(node);
        });
      });
    });
    contentObserver.observe(main, { childList: true, subtree: true });
  }
})();

(() => {
  const photoRoot = document.querySelector("#gallery-photo-categories");
  const photoFilters = document.querySelector("#gallery-photo-filters");
  const videoRoot = document.querySelector("#gallery-video-categories");
  const featuredVideoRoot = document.querySelector("#gallery-featured-video");
  if (!photoRoot && !videoRoot) return;

  const dialog = document.querySelector("#gallery-image-preview");
  const preview = dialog?.querySelector(".gallery-lightbox-image");
  const closeButton = dialog?.querySelector(".gallery-lightbox-close");
  const previousPhotoButton = dialog?.querySelector(".gallery-lightbox-prev");
  const nextPhotoButton = dialog?.querySelector(".gallery-lightbox-next");
  const photoCounter = dialog?.querySelector(".gallery-lightbox-counter");
  const thumbnailsContainer = dialog?.querySelector(".gallery-lightbox-thumbnails");
  const dialogReady = typeof HTMLDialogElement !== "undefined"
    && dialog instanceof HTMLDialogElement
    && preview
    && closeButton
    && previousPhotoButton
    && nextPhotoButton
    && photoCounter
    && thumbnailsContainer;
  let lastTrigger;
  let previewItems = [];
  let previewTriggers = [];
  let previewThumbnails = [];
  let previewIndex = 0;

  const makeElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };

  const showPreviewPhoto = () => {
    const item = previewItems[previewIndex];
    if (!dialogReady || !item) return;
    preview.src = item.src;
    preview.alt = item.alt;
    photoCounter.textContent = `${previewIndex + 1} / ${previewItems.length}`;
    lastTrigger = previewTriggers[previewIndex];
    previewThumbnails.forEach((thumbnail, index) => {
      thumbnail.classList.toggle("is-active", index === previewIndex);
      thumbnail.setAttribute("aria-pressed", String(index === previewIndex));
    });
    previewThumbnails[previewIndex]?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };

  const renderPreviewThumbnails = () => {
    if (!thumbnailsContainer) return;
    thumbnailsContainer.replaceChildren();
    previewThumbnails = previewItems.map((item, index) => {
      const button = makeElement("button", "gallery-lightbox-thumbnail");
      const image = makeElement("img");
      button.type = "button";
      button.setAttribute("aria-label", `Show photo ${index + 1} of ${previewItems.length}: ${item.alt}`);
      button.setAttribute("aria-pressed", "false");
      image.src = item.src;
      image.alt = "";
      image.loading = "eager";
      image.decoding = "async";
      button.append(image);
      button.addEventListener("click", () => {
        previewIndex = index;
        showPreviewPhoto();
      });
      thumbnailsContainer.append(button);
      return button;
    });
  };

  const navigatePreview = direction => {
    if (!previewItems.length) return;
    previewIndex = (previewIndex + direction + previewItems.length) % previewItems.length;
    showPreviewPhoto();
  };

  const renderPhotoCategories = categories => {
    if (!photoRoot || !photoFilters) return;
    const items = categories.flatMap(category => category.items);
    const filters = [
      ["all", "All"],
      ["hospital", "Hospital"],
      ["surgery", "Surgery"],
      ["events", "Events"],
      ["awards", "Awards"],
      ["patients", "Patients"]
    ];
    let activeFilter = "all";
    const filterButtons = [];

    photoFilters.replaceChildren();
    photoFilters.setAttribute("role", "group");
    filters.forEach(([category, label]) => {
      const button = makeElement("button", "gallery-photo-filter", label);
      button.type = "button";
      button.setAttribute("aria-pressed", String(category === activeFilter));
      button.addEventListener("click", () => {
        activeFilter = category;
        filterButtons.forEach(filterButton => {
          filterButton.setAttribute("aria-pressed", String(filterButton.dataset.category === activeFilter));
        });
        renderPhotos();
      });
      button.dataset.category = category;
      filterButtons.push(button);
      photoFilters.append(button);
    });

    const renderPhotos = () => {
      photoRoot.replaceChildren();
      const visibleItems = activeFilter === "all"
        ? items
        : items.filter(item => item.filterCategory === activeFilter);
      if (!visibleItems.length) {
        photoRoot.append(makeElement("p", "small-note", "No photos have been added to this category yet."));
        return;
      }

      const photoTriggers = [];
      visibleItems.forEach((item, index) => {
        const card = makeElement("figure", "gallery-card gallery-photo-card");
        const trigger = makeElement("button", "gallery-image-button");
        trigger.type = "button";
        trigger.setAttribute("aria-label", `View full-size image: ${item.alt}`);
        const image = makeElement("img");
        image.src = item.src;
        image.alt = item.alt;
        image.loading = "eager";
        image.decoding = "async";
        trigger.append(image);
        card.append(trigger);
        photoRoot.append(card);
        photoTriggers.push(trigger);

        trigger.addEventListener("click", () => {
          if (!dialogReady) return;
          previewItems = visibleItems;
          previewTriggers = photoTriggers;
          previewIndex = index;
          renderPreviewThumbnails();
          dialog.showModal();
          showPreviewPhoto();
        });
      });
    };

    renderPhotos();
  };

  const renderVideoCategories = categories => {
    const items = categories.flatMap(category => category.items);
    const featuredItem = {
      src: "assets/home.mp4",
      type: "video/mp4",
      alt: "Featured homepage video",
      autoplay: true
    };
    const mediaObserver = "IntersectionObserver" in window
      ? new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const video = entry.target;
          if (video.dataset.poster) {
            video.poster = video.dataset.poster;
            delete video.dataset.poster;
          }
          const deferredSource = video.querySelector("source[data-src]");
          if (deferredSource) {
            deferredSource.src = deferredSource.dataset.src;
            delete deferredSource.dataset.src;
            video.load();
            video.play().catch(error => {
              console.error("Could not autoplay the featured video.", error);
            });
          }
          mediaObserver.unobserve(video);
        });
      }, { rootMargin: "0px" })
      : null;
    const createVideoCard = item => {
      const card = makeElement("figure", "gallery-card");
      const media = makeElement("video", "gallery-card-video");
      const autoplay = Boolean(item.autoplay);
      media.controls = !autoplay;
      media.preload = autoplay ? "auto" : "none";
      media.playsInline = true;
      media.autoplay = autoplay;
      media.muted = autoplay;
      media.loop = autoplay;
      media.setAttribute("aria-label", item.alt);
      if (item.poster && mediaObserver) {
        media.dataset.poster = item.poster;
      } else if (item.poster) {
        media.poster = item.poster;
      }
      const source = makeElement("source");
      const sourceDeferred = autoplay && mediaObserver;
      if (sourceDeferred) {
        source.dataset.src = item.src;
      } else {
        source.src = item.src;
      }
      source.type = item.type;
      media.append(source, document.createTextNode("Your browser does not support HTML video."));
      card.append(media);
      if (mediaObserver && (item.poster || sourceDeferred)) {
        mediaObserver.observe(media);
      }
      return card;
    };

    if (featuredVideoRoot) {
      featuredVideoRoot.replaceChildren();
      const feature = makeElement("div", "gallery-featured-card");
      feature.append(createVideoCard(featuredItem));
      featuredVideoRoot.append(feature);
    }

    if (!videoRoot) return;
    videoRoot.replaceChildren();
    const remainingItems = items;
    if (!remainingItems.length) {
      if (!items.length) videoRoot.append(makeElement("p", "small-note", "No videos have been added yet."));
      return;
    }

    const grid = makeElement("div", "gallery-grid gallery-video-grid");
    remainingItems.forEach(item => grid.append(createVideoCard(item)));
    videoRoot.append(grid);
  };

  if (dialogReady) {
    closeButton.addEventListener("click", () => dialog.close());
    previousPhotoButton.addEventListener("click", () => navigatePreview(-1));
    nextPhotoButton.addEventListener("click", () => navigatePreview(1));
    dialog.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        navigatePreview(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        navigatePreview(1);
      }
    });
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      preview.removeAttribute("src");
      lastTrigger?.focus();
      lastTrigger = null;
      previewItems = [];
      previewTriggers = [];
      previewThumbnails = [];
      thumbnailsContainer.replaceChildren();
      previewIndex = 0;
    });
  }

  fetch("assets/gallery-manifest.json")
    .then(response => {
      if (!response.ok) throw new Error(`Gallery manifest request failed: ${response.status}`);
      return response.json();
    })
    .then(manifest => {
      if (!Array.isArray(manifest.images) || !Array.isArray(manifest.videos)) {
        throw new Error("Gallery manifest must include image and video category lists.");
      }
      if (photoRoot && photoFilters) renderPhotoCategories(manifest.images);
      if (videoRoot || featuredVideoRoot) renderVideoCategories(manifest.videos);
    })
    .catch(error => {
      console.error("Could not load gallery media.", error);
      const message = "Gallery media could not be loaded. Serve the site over HTTP and make sure assets/gallery-manifest.json is available, then reload.";
      if (photoRoot) photoRoot.replaceChildren(makeElement("p", "gallery-load-error", message));
      if (videoRoot) videoRoot.replaceChildren(makeElement("p", "gallery-load-error", message));
      if (featuredVideoRoot) featuredVideoRoot.replaceChildren(makeElement("p", "gallery-load-error", message));
    });
})();

(() => {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("service-worker.js").catch(error => {
    console.error("Service worker registration failed.", error);
  });
})();
