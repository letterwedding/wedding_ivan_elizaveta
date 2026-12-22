const WEDDING_DATE = new Date("2027-02-12T14:00:00+05:00");

const audio = document.querySelector("#background-audio");
const playButtons = document.querySelectorAll(".music-play");
const stopButtons = document.querySelectorAll(".music-stop");
const countdown = document.querySelector(".countdown-value .atom");
const hero = document.querySelector(".hero");
const scaledSections = [
  [".hero", 607],
  [".invitation", 810],
  [".location", 659],
  [".schedule", 730],
  [".dress-code", 270],
  [".wishes-title", 200],
  [".wishes-note", 200],
  [".countdown", 540]
];

function syncSectionHeights() {
  const width = window.innerWidth;
  scaledSections.forEach(([selector, baseHeight]) => {
    const section = document.querySelector(selector);
    if (!section) return;
    section.style.height = width <= 480 ? `${Math.floor((baseHeight * width) / 320)}px` : "";
  });
}

syncSectionHeights();
window.addEventListener("resize", syncSectionHeights);

function setControls(isPlaying) {
  playButtons.forEach((button) => button.classList.toggle("hidden-control", isPlaying));
  stopButtons.forEach((button) => button.classList.toggle("hidden-control", !isPlaying));
}

function openInvitation() {
  if (!hero || hero.classList.contains("is-opening") || hero.classList.contains("is-open")) return;
  hero.classList.add("is-opening");

  window.setTimeout(() => {
    hero.classList.remove("is-opening");
    hero.classList.add("is-open");
    document.body.classList.remove("locked");
  }, 1100);
}

playButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    openInvitation();
    if (!audio?.getAttribute("src")) return;
    audio.volume = 0.4;
    try {
      await audio.play();
      setControls(true);
    } catch {
      setControls(false);
    }
  });

  button.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      button.click();
    }
  });
});

stopButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (audio) audio.pause();
    setControls(false);
  });
});

if (audio) {
  audio.addEventListener("ended", () => setControls(false));
}

function updateCountdown() {
  if (!countdown) return;
  const diff = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const minutes = Math.floor((diff / 60000) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  countdown.textContent = [days, hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(" : ");
}

updateCountdown();
setInterval(updateCountdown, 1000);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));
