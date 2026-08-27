const serviceExplorers = document.querySelectorAll("[data-service-explorer]");
const faqLists = document.querySelectorAll(".faq__list");

faqLists.forEach((list) => {
  const items = [...list.querySelectorAll("details")];

  items.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) {
        return;
      }

      items.forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.open = false;
        }
      });
    });
  });
});

const revealSections = document.querySelectorAll(".fade-reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (reduceMotion.matches || !("IntersectionObserver" in window)) {
  revealSections.forEach((section) => section.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.08,
      rootMargin: "0px 0px -8% 0px",
    },
  );

  revealSections.forEach((section) => revealObserver.observe(section));
}

serviceExplorers.forEach((explorer) => {
  const steps = [...explorer.querySelectorAll("[data-service-step]")];
  const panels = [...explorer.querySelectorAll("[data-service-panel]")];
  const stage = explorer.querySelector(".service-explorer__stage");
  const stepsRail = explorer.querySelector(".service-explorer__steps");
  const desktopScroll = window.matchMedia("(min-width: 761px)");
  let activeService = steps.find((step) => step.classList.contains("is-active"))?.dataset
    .serviceStep;
  let scrollFrame;

  if (steps.length === 0 || panels.length === 0) {
    return;
  }

  const activateService = (serviceKey) => {
    if (!serviceKey || serviceKey === activeService) {
      return;
    }

    activeService = serviceKey;

    steps.forEach((step) => {
      const isActive = step.dataset.serviceStep === serviceKey;
      step.classList.toggle("is-active", isActive);
      step.setAttribute("aria-current", String(isActive));
    });

    panels.forEach((panel) => {
      const isActive = panel.dataset.servicePanel === serviceKey;
      panel.classList.toggle("is-active", isActive);
      panel.setAttribute("aria-hidden", String(!isActive));
      panel.inert = !isActive;
    });
  };

  steps.forEach((step) => {
    step.addEventListener("click", () => {
      activateService(step.dataset.serviceStep);

      if (!desktopScroll.matches && stepsRail) {
        stepsRail.scrollTo({
          left: step.offsetLeft - stepsRail.offsetLeft,
          behavior: "smooth",
        });
      }
    });
  });

  panels.forEach((panel) => {
    panel.inert = panel.dataset.servicePanel !== activeService;
  });

  const activateFromScroll = () => {
    scrollFrame = undefined;

    if (!desktopScroll.matches || !stage) {
      return;
    }

    const explorerRect = explorer.getBoundingClientRect();
    const explorerTop = window.scrollY + explorerRect.top;
    const stickyTop = Number.parseFloat(window.getComputedStyle(stage).top) || 0;
    const stickyHeight = Math.max(
      stage.getBoundingClientRect().height,
      explorer.querySelector(".service-explorer__steps")?.getBoundingClientRect().height || 0,
    );
    const scrollStart = explorerTop - stickyTop;
    const scrollEnd = explorerTop + explorerRect.height - stickyTop - stickyHeight;
    const scrollRange = Math.max(scrollEnd - scrollStart, 1);
    const progress = Math.min(Math.max((window.scrollY - scrollStart) / scrollRange, 0), 1);
    const activeIndex = Math.round(progress * (steps.length - 1));

    activateService(steps[activeIndex]?.dataset.serviceStep);
  };

  const requestScrollActivation = () => {
    if (scrollFrame) {
      return;
    }

    scrollFrame = window.requestAnimationFrame(activateFromScroll);
  };

  window.addEventListener("scroll", requestScrollActivation, { passive: true });
  window.addEventListener("resize", requestScrollActivation);
  desktopScroll.addEventListener("change", requestScrollActivation);
  requestScrollActivation();

});
