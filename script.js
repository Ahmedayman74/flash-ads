const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector(".primary-nav");

if (menuToggle && primaryNavigation) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Ouvrir le menu");
    primaryNavigation.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";

    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Ouvrir le menu" : "Fermer le menu");
    primaryNavigation.classList.toggle("is-open", !isOpen);
  });

  primaryNavigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 960) {
      closeMenu();
    }
  });
}

const resultsCarousel = document.querySelector("[data-results-carousel]");

if (resultsCarousel) {
  const track = resultsCarousel.querySelector("[data-carousel-track]");
  const slides = [...resultsCarousel.querySelectorAll("[data-carousel-slide]")];
  const dots = [...resultsCarousel.querySelectorAll("[data-carousel-dot]")];
  const status = resultsCarousel.querySelector("[data-carousel-status]");
  const storySection = resultsCarousel.closest(".client-story");
  const pinnedLayout = window.matchMedia("(min-width: 961px)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let currentSlide = 0;
  let scrollFrame;

  const updateCarousel = (announce = false) => {
    track.style.transform = `translateX(-${currentSlide * 100}%)`;

    slides.forEach((slide, index) => {
      slide.setAttribute("aria-hidden", String(index !== currentSlide));
    });

    dots.forEach((dot, index) => {
      const isCurrent = index === currentSlide;
      dot.classList.toggle("is-active", isCurrent);
      dot.setAttribute("aria-current", String(isCurrent));
    });

    if (announce) {
      status.textContent = `Résultat ${currentSlide + 1} sur ${slides.length}`;
    }
  };

  const showSlide = (index, announce = false) => {
    currentSlide = (index + slides.length) % slides.length;
    updateCarousel(announce);
  };

  const scrollToSlide = (index) => {
    if (!pinnedLayout.matches) {
      showSlide(index, true);
      return;
    }

    const sectionTop = window.scrollY + storySection.getBoundingClientRect().top;
    const scrollDistance = storySection.offsetHeight - window.innerHeight;
    const targetProgress = slides.length === 1 ? 0 : index / (slides.length - 1);

    window.scrollTo({
      top: sectionTop + scrollDistance * targetProgress,
      behavior: reducedMotion.matches ? "auto" : "smooth",
    });
  };

  const updateFromScroll = () => {
    scrollFrame = undefined;

    if (!pinnedLayout.matches) {
      return;
    }

    const sectionBounds = storySection.getBoundingClientRect();
    const scrollDistance = storySection.offsetHeight - window.innerHeight;
    const progress = Math.min(1, Math.max(0, -sectionBounds.top / scrollDistance));
    const nextIndex = Math.min(slides.length - 1, Math.floor(progress * slides.length));

    if (nextIndex !== currentSlide) {
      showSlide(nextIndex);
    }
  };

  const requestScrollUpdate = () => {
    if (scrollFrame === undefined) {
      scrollFrame = window.requestAnimationFrame(updateFromScroll);
    }
  };

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      scrollToSlide(index);
    });
  });

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate);
  pinnedLayout.addEventListener("change", requestScrollUpdate);
  updateCarousel();
  requestScrollUpdate();
}

const sliders = document.querySelectorAll("[data-slider]");

sliders.forEach((slider) => {
  const track = slider.querySelector("[data-slider-track]");
  const slides = [...slider.querySelectorAll("[data-slider-slide]")];
  const previousButton = slider.querySelector("[data-slider-prev]");
  const nextButton = slider.querySelector("[data-slider-next]");
  const status = slider.querySelector("[data-slider-status]");
  let currentSlide = 0;

  if (!track || slides.length === 0 || !previousButton || !nextButton) {
    return;
  }

  const getVisibleSlides = () => {
    const configuredValue = Number.parseInt(
      window.getComputedStyle(slider).getPropertyValue("--slides-per-view"),
      10,
    );

    return Number.isFinite(configuredValue) ? Math.max(1, configuredValue) : 1;
  };

  const getLastSlide = () => Math.max(0, slides.length - getVisibleSlides());

  const updateSlider = (announce = false) => {
    const visibleSlides = getVisibleSlides();
    const lastSlide = getLastSlide();
    currentSlide = Math.min(currentSlide, lastSlide);
    track.style.transform = `translate3d(-${slides[currentSlide].offsetLeft}px, 0, 0)`;

    slides.forEach((slide, index) => {
      const isVisible = index >= currentSlide && index < currentSlide + visibleSlides;
      slide.setAttribute("aria-hidden", String(!isVisible));
    });

    if (announce && status) {
      const lastVisible = Math.min(currentSlide + visibleSlides, slides.length);
      status.textContent =
        visibleSlides > 1
          ? `Éléments ${currentSlide + 1} à ${lastVisible} sur ${slides.length}`
          : `Élément ${currentSlide + 1} sur ${slides.length}`;
    }
  };

  const showSlide = (index) => {
    const slidePositions = getLastSlide() + 1;
    currentSlide = (index + slidePositions) % slidePositions;
    updateSlider(true);
  };

  previousButton.addEventListener("click", () => showSlide(currentSlide - 1));
  nextButton.addEventListener("click", () => showSlide(currentSlide + 1));

  slider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      showSlide(currentSlide - 1);
    }

    if (event.key === "ArrowRight") {
      showSlide(currentSlide + 1);
    }
  });

  window.addEventListener("resize", () => updateSlider());

  updateSlider();
});
