const serviceExplorers = document.querySelectorAll("[data-service-explorer]");

serviceExplorers.forEach((explorer) => {
  const steps = [...explorer.querySelectorAll("[data-service-step]")];
  const panels = [...explorer.querySelectorAll("[data-service-panel]")];
  let activeService = steps.find((step) => step.classList.contains("is-active"))?.dataset
    .serviceStep;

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
    step.addEventListener("click", () => activateService(step.dataset.serviceStep));
  });

  panels.forEach((panel) => {
    panel.inert = panel.dataset.servicePanel !== activeService;
  });

});
