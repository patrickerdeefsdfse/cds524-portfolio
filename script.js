const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelectorAll(".site-nav a");
const revealItems = document.querySelectorAll(".reveal");
const sections = document.querySelectorAll("main section[id]");
const statNumbers = document.querySelectorAll(".stat-number");
const filterChips = document.querySelectorAll(".filter-chip");
const projectCards = document.querySelectorAll(".project-card[data-category]");
const projectCount = document.querySelector("#project-count");
const backToTopButton = document.querySelector(".back-to-top");
const progressBar = document.querySelector(".scroll-progress-bar");
const copyButtons = document.querySelectorAll("[data-copy]");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (menuToggle && header) {
  menuToggle.addEventListener("click", () => {
    const isOpen = header.classList.toggle("nav-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      header.classList.remove("nav-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

if (!prefersReducedMotion) {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const updateScrollUI = () => {
  const scrollTop = window.scrollY;
  const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = documentHeight > 0 ? (scrollTop / documentHeight) * 100 : 0;

  if (progressBar) {
    progressBar.style.width = `${Math.min(Math.max(progress, 0), 100)}%`;
  }

  if (backToTopButton) {
    backToTopButton.classList.toggle("is-visible", scrollTop > 500);
  }
};

updateScrollUI();
window.addEventListener("scroll", updateScrollUI, { passive: true });

const activateNav = (id) => {
  navLinks.forEach((link) => {
    const isMatch = link.getAttribute("href") === `#${id}`;
    link.classList.toggle("is-active", isMatch);
    if (isMatch) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

if (header && menuToggle) {
  document.addEventListener("click", (event) => {
    const clickedInside = header.contains(event.target);
    if (!clickedInside) {
      header.classList.remove("nav-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      header.classList.remove("nav-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

if (filterChips.length && projectCards.length) {
  const updateProjectCount = (filter) => {
    if (!projectCount) {
      return;
    }

    const activeChip = [...filterChips].find((chip) => chip.dataset.filter === filter);
    const activeLabel = activeChip ? activeChip.textContent.trim() : "All";
    const visibleCount = [...projectCards].filter((card) => !card.hidden).length;
    const caseLabel = visibleCount === 1 ? "case study" : "case studies";
    projectCount.textContent = `Showing ${visibleCount} ${caseLabel} | ${activeLabel}`;
  };

  const applyFilter = (filter) => {
    filterChips.forEach((chip) => {
      const active = chip.dataset.filter === filter;
      chip.classList.toggle("is-active", active);
      chip.setAttribute("aria-pressed", String(active));
    });

    projectCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(/\s+/);
      const visible = filter === "all" || categories.includes(filter);
      card.classList.toggle("is-hidden", !visible);
      card.hidden = !visible;
      card.setAttribute("aria-hidden", String(!visible));
    });

    updateProjectCount(filter);
  };

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      applyFilter(chip.dataset.filter || "all");
    });
  });

  applyFilter(document.querySelector(".filter-chip.is-active")?.dataset.filter || "all");
}

if (backToTopButton) {
  backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });
}

const copyText = async (value) => {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return true;
  }

  const helper = document.createElement("textarea");
  helper.value = value;
  helper.setAttribute("readonly", "");
  helper.style.position = "absolute";
  helper.style.left = "-9999px";
  document.body.appendChild(helper);
  helper.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(helper);
  return copied;
};

copyButtons.forEach((button) => {
  const defaultLabel = button.dataset.defaultLabel || button.textContent.trim();
  const successLabel = button.dataset.successLabel || "Copied";
  const errorLabel = button.dataset.errorLabel || "Copy Failed";

  button.addEventListener("click", async () => {
    button.disabled = true;

    try {
      const copied = await copyText(button.dataset.copy || "");
      button.textContent = copied ? successLabel : errorLabel;
      button.classList.toggle("is-success", copied);
    } catch (error) {
      button.textContent = errorLabel;
      button.classList.remove("is-success");
    }

    window.setTimeout(() => {
      button.textContent = defaultLabel;
      button.classList.remove("is-success");
      button.disabled = false;
    }, 1600);
  });
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const visibleSection = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (visibleSection) {
      activateNav(visibleSection.target.id);
    }
  },
  {
    rootMargin: "-40% 0px -45% 0px",
    threshold: [0.2, 0.4, 0.65]
  }
);

sections.forEach((section) => sectionObserver.observe(section));

const animateNumber = (element) => {
  const target = Number(element.dataset.target || "0");
  const decimals = Number(element.dataset.decimals || "0");
  const suffix = element.dataset.suffix || "";
  const duration = 1200;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = target * eased;
    element.textContent = `${value.toFixed(decimals)}${suffix}`;

    if (progress < 1) {
      window.requestAnimationFrame(tick);
    }
  };

  window.requestAnimationFrame(tick);
};

if (!prefersReducedMotion) {
  const statObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateNumber(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );

  statNumbers.forEach((stat) => statObserver.observe(stat));
} else {
  statNumbers.forEach((stat) => {
    const decimals = Number(stat.dataset.decimals || "0");
    const suffix = stat.dataset.suffix || "";
    stat.textContent = `${Number(stat.dataset.target || "0").toFixed(decimals)}${suffix}`;
  });
}
