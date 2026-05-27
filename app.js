const HOTSPOTS = [
  { id: "h1", x: 0.28, y: 0.65, kicker: "CASE 01", title: "Astro", body: "Re-engineered the onboarding flow for a high-velocity trading platform. Result: 42% lift in week-one retention.", type: "section" },
  { id: "h2", x: 0.65, y: 0.45, kicker: "CASE 02", title: "Nexus", body: "Brand identity and conversion site for an enterprise AI infrastructure company. Shipped in 14 days.", type: "section" },
  { id: "h3", x: 0.78, y: 0.75, kicker: "INITIATE", title: "Your Turn", body: "Let's build your unfair advantage.", type: "cta" }
];

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initParallax();
  initMarquee();
});

// --- NAVIGATION ---
function initNav() {
  const header = document.querySelector(".sk-global-header");
  const navLinks = document.querySelectorAll(".sk-nav a");
  const mobileToggle = document.querySelector(".sk-mobile-toggle");
  const mobileOverlay = document.querySelector(".sk-mobile-overlay");
  
  // Sticky header border on scroll
  const heroSection = document.getElementById("hero");
  if (heroSection && header) {
    const headerObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }, { rootMargin: "-80px 0px 0px 0px" });
    headerObserver.observe(heroSection);
  }

  // Active section highlighting
  const sections = Array.from(document.querySelectorAll("main > section"));
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          if (link.getAttribute("href") === `#${id}`) {
            link.setAttribute("aria-current", "page");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      }
    });
  }, { threshold: 0.3 });
  sections.forEach(s => sectionObserver.observe(s));

  // Mobile menu
  if (mobileToggle && mobileOverlay) {
    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileOverlay.classList.contains("open");
      if (isOpen) {
        mobileOverlay.classList.remove("open");
        mobileToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      } else {
        mobileOverlay.classList.add("open");
        mobileToggle.setAttribute("aria-expanded", "true");
        document.body.style.overflow = "hidden";
        // Simple focus trap
        const firstLink = mobileOverlay.querySelector("a");
        if (firstLink) firstLink.focus();
      }
    });
    
    // Close on link click
    mobileOverlay.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mobileOverlay.classList.remove("open");
        mobileToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });

    // Close on ESC
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileOverlay.classList.contains("open")) {
        mobileOverlay.classList.remove("open");
        mobileToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
        mobileToggle.focus();
      }
    });
  }
}

// --- PARALLAX & CASE STUDIES ---
function initParallax() {
  const workSection = document.getElementById("work");
  const scene = document.querySelector(".sk-work-scene");
  const overlay = document.querySelector(".sk-work-overlay");
  
  if (!workSection || !scene) return;

  const mql = window.matchMatchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };

  // Generate hotspots
  HOTSPOTS.forEach((spot, i) => {
    const btn = document.createElement("button");
    btn.className = "sk-work-hotspot";
    btn.style.left = `${spot.x * 100}%`;
    btn.style.top = `${spot.y * 100}%`;
    btn.setAttribute("aria-label", `View Case Study: ${spot.title}`);
    
    const inner = document.createElement("div");
    inner.className = "sk-work-hotspot-inner";
    btn.appendChild(inner);

    btn.addEventListener("click", () => openCaseStudy(spot, i));
    scene.appendChild(btn);
  });

  // Mouse parallax
  let rafId = null;
  workSection.addEventListener("mousemove", (e) => {
    if (mql.matches) return;
    if (rafId) cancelAnimationFrame(rafId);
    
    rafId = requestAnimationFrame(() => {
      const rect = workSection.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      
      const px = (x - 0.5) * -14;
      const py = (y - 0.5) * -8;
      
      scene.style.setProperty("--parallax-x", `${px}px`);
      scene.style.setProperty("--parallax-y", `${py}px`);
    });
  });

  // Case Study Overlay
  const scroller = overlay.querySelector(".sk-work-overlay-scroller");
  const contentLayer = overlay.querySelector(".sk-work-overlay-layer");
  const closeBtn = overlay.querySelector(".sk-work-close");
  const hint = overlay.querySelector(".sk-work-hint");
  const rail = overlay.querySelector(".sk-work-rail");
  
  let currentHotspot = null;
  let scrollRaf = null;

  function openCaseStudy(spot, index) {
    // If no case study exists, scroll to contact
    if (spot.type === "cta") {
      document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
      return;
    }

    currentHotspot = spot;
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
    
    // Build cards - just a hero card and a section card for demo
    const cards = [
      { type: "hero", title: spot.title, kicker: spot.kicker },
      { type: "section", title: "The Solution", body: spot.body, kicker: spot.kicker },
      { type: "cta", title: "Let's build your unfair advantage.", kicker: "INITIATE" }
    ];
    
    renderCards(cards);
    
    // Focus management
    closeBtn.focus();
  }

  function closeCaseStudy() {
    overlay.classList.remove("active");
    document.body.style.overflow = "";
    contentLayer.innerHTML = "";
    rail.innerHTML = "";
    currentHotspot = null;
  }

  closeBtn.addEventListener("click", closeCaseStudy);
  
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("active")) {
      closeCaseStudy();
      workSection.focus();
    }
  });

  function renderCards(cards) {
    contentLayer.innerHTML = "";
    rail.innerHTML = "";
    const n = cards.length;
    
    // Set scroller height
    const spacer = document.createElement("div");
    const multiplier = Math.max(4, n * 1.2);
    spacer.style.height = `${multiplier * 100}vh`;
    scroller.innerHTML = "";
    scroller.appendChild(spacer);
    scroller.scrollTop = 0;

    // Create card elements
    const cardEls = cards.map((card, i) => {
      const el = document.createElement("div");
      el.className = "sk-work-card";
      el.style.zIndex = 10 + i;
      el.style.background = card.type === "cta" ? "#0c0c0c" : "#0a0a0a";
      if (i > 0) {
        el.style.borderTop = "1px solid rgba(200,68,68,0.12)";
      }
      
      let innerHTML = `<div class="sk-work-overlay-content">
        <div style="font-size: 10px; letter-spacing: 0.35em; color: #c44; text-transform: uppercase; margin-bottom: 28px; font-family: 'JetBrains Mono', monospace;">${card.kicker}</div>`;
      
      if (card.type === "hero") {
        innerHTML += `<h1 style="font-size: clamp(52px,8.5vw,112px); font-weight: 200; letter-spacing: -0.04em; line-height: 0.93; margin: 0 0 36px; color: #f0ede6; font-family: 'Instrument Serif', serif;">${card.title}<span style="color:#c44">.</span></h1>`;
      } else if (card.type === "section" || card.type === "cta") {
        innerHTML += `<h2 style="font-size: clamp(38px,6vw,80px); font-weight: 200; letter-spacing: -0.03em; line-height: 1.02; margin: 0 0 ${card.type === 'cta' ? '48px' : '36px'}; color: #e8e6e1; max-width: 800px; font-family: 'Instrument Serif', serif;">${card.title}</h2>`;
      }
      
      if (card.body) {
        innerHTML += `<p style="font-size: clamp(16px,1.5vw,20px); line-height: 1.7; color: #9a9893; max-width: 620px; font-weight: 300; margin: 0; font-family: 'Inter Tight', sans-serif;">${card.body}</p>`;
      }
      
      if (card.type === "cta") {
        innerHTML += `<a href="#contact" onclick="document.querySelector('.sk-work-close').click()" style="display: inline-block; background: #c44; border: 1px solid #c44; color: #fff; padding: 16px 36px; font-size: 11px; letter-spacing: 0.25em; text-transform: uppercase; text-decoration: none; font-family: 'JetBrains Mono', monospace;">Book an intro call →</a>`;
      }

      innerHTML += `</div>`;
      el.innerHTML = innerHTML;
      contentLayer.appendChild(el);
      return el;
    });

    // Create rail buttons
    cards.forEach((_, i) => {
      const btn = document.createElement("button");
      btn.setAttribute("aria-label", `Scroll to card ${i + 1}`);
      btn.addEventListener("click", () => {
        const max = scroller.scrollHeight - scroller.clientHeight;
        const target = ((i / n) + ((i + 1) / n)) / 2;
        scroller.scrollTo({ top: target * max, behavior: "smooth" });
      });
      rail.appendChild(btn);
    });

    const updateCards = () => {
      const max = scroller.scrollHeight - scroller.clientHeight;
      const progress = max <= 0 ? 0 : scroller.scrollTop / max;
      
      hint.style.opacity = progress < 0.05 ? 1 : 0;
      
      let activeIdx = 0;

      cardEls.forEach((el, i) => {
        const cardStart = i / n;
        const cardEnd = (i + 1) / n;
        const entranceWindow = 0.3;
        
        let translateY = 100;
        let shadow = "none";
        
        if (progress >= cardEnd) {
          translateY = 0;
        } else if (progress >= cardStart && progress < cardStart + (cardEnd - cardStart) * entranceWindow) {
          const t = (progress - cardStart) / ((cardEnd - cardStart) * entranceWindow);
          const ease = 1 - Math.pow(1 - t, 3);
          translateY = 100 - ease * 100;
        } else if (progress >= cardStart + (cardEnd - cardStart) * entranceWindow) {
          translateY = 0;
        }

        if (translateY === 0) activeIdx = i;

        el.style.transform = `translateY(${translateY}%)`;
        if (i > 0 && translateY < 100) {
          el.style.boxShadow = "0 -40px 80px -20px rgba(0,0,0,0.9)";
        } else {
          el.style.boxShadow = "none";
        }
        
        // Internal staggering could be added here if needed, keeping it simple for perf
      });

      // Update rail
      Array.from(rail.children).forEach((btn, i) => {
        btn.style.height = activeIdx === i ? "32px" : "14px";
        btn.style.background = activeIdx === i ? "#c44" : i < activeIdx ? "#555" : "#2a2a2a";
      });
    };

    updateCards(); // Initial layout
    
    scroller.addEventListener("scroll", () => {
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
      scrollRaf = requestAnimationFrame(updateCards);
    }, { passive: true });
  }
}

// --- MARQUEE ---
function initMarquee() {
  const container = document.getElementById('marqueeContainer');
  const track = document.getElementById('marqueeTrack');
  if (!container || !track) return;

  const mql = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  if (mql.matches) return; // Don't animate

  let raf;
  let isHovered = false;
  let isVisible = false;

  container.addEventListener("mouseenter", () => isHovered = true);
  container.addEventListener("mouseleave", () => isHovered = false);

  const observer = new IntersectionObserver((entries) => {
    isVisible = entries[0].isIntersecting;
  });
  observer.observe(container);

  function updateOpacity() {
    if (isVisible && !isHovered) {
      const items = track.querySelectorAll('.sk-marquee-item');
      const rect  = track.getBoundingClientRect();
      const centerY = rect.top + rect.height / 2;

      items.forEach(item => {
        const r = item.getBoundingClientRect();
        const itemCenterY = r.top + r.height / 2;
        const distance    = Math.abs(centerY - itemCenterY);
        const maxDist     = rect.height / 2;
        const normalized  = Math.min(distance / maxDist, 1);

        item.style.opacity = (1 - normalized * 0.82).toString();

        if (normalized < 0.12) {
          item.style.color = 'var(--accent)';
        } else {
          item.style.color = 'var(--ink)';
        }
      });
    }
    raf = requestAnimationFrame(updateOpacity);
  }

  raf = requestAnimationFrame(updateOpacity);
}
