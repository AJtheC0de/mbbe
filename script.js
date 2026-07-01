const body = document.body;
const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = nav.querySelectorAll("a");
const sectionLinks = [...navLinks].filter((link) => link.hash && document.querySelector(link.hash));
const floatingBooking = document.querySelector("[data-floating-booking]");
const revealItems = document.querySelectorAll(".reveal");

// Add a stronger header surface once the page is no longer at the top.
const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
};

const setFloatingBookingState = () => {
  if (!floatingBooking) return;
  const shouldShow = window.scrollY > Math.min(520, window.innerHeight * 0.65) && !body.classList.contains("nav-open");
  floatingBooking.classList.toggle("is-visible", shouldShow);
};

// Keep mobile navigation state synchronized for styling and accessibility.
const closeNavigation = () => {
  body.classList.remove("nav-open");
  nav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Menü öffnen");
  setFloatingBookingState();
};

const openNavigation = () => {
  body.classList.add("nav-open");
  nav.classList.add("is-open");
  navToggle.setAttribute("aria-expanded", "true");
  navToggle.setAttribute("aria-label", "Menü schliessen");
  floatingBooking?.classList.remove("is-visible");

  window.setTimeout(() => {
    nav.querySelector("a")?.focus({ preventScroll: true });
  }, 160);
};

const setActiveNavLink = (targetLink) => {
  navLinks.forEach((link) => link.classList.toggle("is-active", link === targetLink));
};

navToggle.addEventListener("click", () => {
  if (body.classList.contains("nav-open")) {
    closeNavigation();
    navToggle.focus({ preventScroll: true });
  } else {
    openNavigation();
  }
});

navLinks.forEach((link) => {
  link.addEventListener("click", closeNavigation);
});

document.addEventListener("click", (event) => {
  if (!body.classList.contains("nav-open")) return;
  if (nav.contains(event.target) || navToggle.contains(event.target)) return;
  closeNavigation();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeNavigation();
    navToggle.focus({ preventScroll: true });
  }

  if (event.key !== "Tab" || !body.classList.contains("nav-open")) return;

  const focusableItems = [navToggle, ...navLinks];
  const firstItem = focusableItems[0];
  const lastItem = focusableItems[focusableItems.length - 1];

  if (event.shiftKey && document.activeElement === firstItem) {
    event.preventDefault();
    lastItem.focus({ preventScroll: true });
  }

  if (!event.shiftKey && document.activeElement === lastItem) {
    event.preventDefault();
    firstItem.focus({ preventScroll: true });
  }
});

window.addEventListener(
  "scroll",
  () => {
    setHeaderState();
    setFloatingBookingState();
  },
  { passive: true }
);
window.addEventListener("resize", setFloatingBookingState);
setHeaderState();
setFloatingBookingState();

// Reveal sections once, with CSS delays controlling the stagger.
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.16,
    rootMargin: "0px 0px -70px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

const navObserver = new IntersectionObserver(
  (entries) => {
    const visibleEntry = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visibleEntry) return;

    const activeLink = sectionLinks.find((link) => link.hash === `#${visibleEntry.target.id}`);
    if (activeLink) setActiveNavLink(activeLink);
  },
  {
    threshold: [0.2, 0.45, 0.7],
    rootMargin: "-28% 0px -52%",
  }
);

sectionLinks.forEach((link) => {
  const section = document.querySelector(link.hash);
  if (section) navObserver.observe(section);
});
