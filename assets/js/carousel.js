/* ==========================================================
   Carousel — a horizontal, non-looping card strip.

   Markup it expects:
     <div class="carousel" data-start="3" data-wheel>
       <button class="carousel-btn prev">…</button>
       <div class="carousel-track" tabindex="0">
         <a class="card">…</a>   (one per item)
       </div>
       <button class="carousel-btn next">…</button>
       <div class="progress"><i></i></div>       (optional)
     </div>

   How it works:
   - The browser does the actual scrolling (CSS scroll-snap),
     which gives native touch swiping for free.
   - On every scroll we measure how far each card is from the
     centre and write that into a CSS variable, --focus (1 = in
     the middle, 0 = far away). The CSS uses --focus to scale
     and fade the cards.
   - The card closest to the centre is the "active" one. When it
     changes we fire a "carousel:change" event with its index.
   - Extra inputs: arrow buttons, ← → keys, mouse drag, and
     (only if data-wheel is set) the vertical mouse wheel.
   - Clicking a side card centres it; clicking the active card
     follows its link.
   ========================================================== */

class Carousel {
  constructor(root) {
    this.root = root;
    this.track = root.querySelector(".carousel-track");
    this.prevBtn = root.querySelector(".carousel-btn.prev");
    this.nextBtn = root.querySelector(".carousel-btn.next");
    this.progress = root.querySelector(".progress i");
    this.active = -1;

    this.track.addEventListener("scroll", () => this.requestUpdate(), { passive: true });
    window.addEventListener("resize", () => this.requestUpdate());

    this.prevBtn?.addEventListener("click", () => this.go(this.active - 1));
    this.nextBtn?.addEventListener("click", () => this.go(this.active + 1));

    this.track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); this.go(this.active - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); this.go(this.active + 1); }
      if (e.key === "Enter") this.cards[this.active]?.click();
    });

    this.track.addEventListener("click", (e) => this.onClick(e));
    this.setupDrag();
    if (root.hasAttribute("data-wheel")) this.setupWheel();

    // Jump (without animation) to the starting card.
    const start = Number(root.dataset.start || 0);
    requestAnimationFrame(() => {
      this.go(start, "instant");
      this.update();
    });
  }

  get cards() {
    return Array.from(this.track.querySelectorAll(".card"));
  }

  /* Centre card number `i` (clamped to the first/last card). */
  go(i, behavior = "smooth") {
    const cards = this.cards;
    i = Math.max(0, Math.min(cards.length - 1, i));
    const card = cards[i];
    const left = card.offsetLeft - (this.track.clientWidth - card.offsetWidth) / 2;
    if (behavior === "instant") {
      this.track.scrollLeft = left;
    } else {
      this.animateTo(left);
    }
  }

  /* Our own smooth scroll. The browser's built-in smooth scrolling
     sometimes gets cancelled by CSS scroll-snap, so we switch snapping
     off, tween scrollLeft ourselves, then switch snapping back on. */
  animateTo(target) {
    cancelAnimationFrame(this.anim);
    const track = this.track;
    const from = track.scrollLeft;
    const distance = target - from;
    if (Math.abs(distance) < 1) return;
    const duration = Math.min(700, 300 + Math.abs(distance) * 0.25);
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);   // ease-out

    track.classList.add("is-animating");
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      track.scrollLeft = from + distance * ease(t);
      if (t < 1) {
        this.anim = requestAnimationFrame(tick);
      } else {
        track.classList.remove("is-animating");
      }
    };
    this.anim = requestAnimationFrame(tick);
  }

  requestUpdate() {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = null;
      this.update();
    });
  }

  /* Measure distances, set --focus on each card, find the active one. */
  update() {
    const cards = this.cards;
    if (!cards.length) return;
    const trackBox = this.track.getBoundingClientRect();
    const centre = trackBox.left + trackBox.width / 2;
    const step = cards[0].offsetWidth + 28; // card width + gap

    let best = 0;
    let bestDist = Infinity;
    cards.forEach((card, i) => {
      const box = card.getBoundingClientRect();
      const dist = Math.abs(box.left + box.width / 2 - centre);
      const focus = Math.max(0, 1 - dist / (step * 1.6));
      card.style.setProperty("--focus", focus.toFixed(3));
      if (dist < bestDist) { bestDist = dist; best = i; }
    });

    if (best !== this.active) {
      this.cards[this.active]?.classList.remove("is-active");
      cards[best].classList.add("is-active");
      this.active = best;
      this.root.dispatchEvent(new CustomEvent("carousel:change", { detail: { index: best } }));
    }

    if (this.prevBtn) this.prevBtn.disabled = best === 0;
    if (this.nextBtn) this.nextBtn.disabled = best === cards.length - 1;

    if (this.progress) {
      const w = 100 / cards.length;
      this.progress.style.width = w + "%";
      this.progress.style.left = best * w + "%";
    }
  }

  onClick(e) {
    if (this.justDragged) { e.preventDefault(); return; }
    const card = e.target.closest(".card");
    if (!card) return;
    const i = this.cards.indexOf(card);
    if (i !== this.active) {
      e.preventDefault();          // side card: bring it to the centre first
      this.go(i);
    } else if (!card.getAttribute("href")) {
      e.preventDefault();          // active card with nowhere to go
    }
  }

  /* Mouse drag (touch screens already swipe natively). */
  setupDrag() {
    let startX = 0, startScroll = 0, moved = 0, down = false;

    this.track.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = 0;
      startX = e.clientX;
      startScroll = this.track.scrollLeft;
    });

    this.track.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      if (moved > 5 && !this.track.classList.contains("is-dragging")) {
        this.track.classList.add("is-dragging");
        this.track.setPointerCapture(e.pointerId);
      }
      if (moved > 5) this.track.scrollLeft = startScroll - dx;
    });

    const end = () => {
      if (!down) return;
      down = false;
      if (this.track.classList.contains("is-dragging")) {
        this.track.classList.remove("is-dragging");
        this.justDragged = true;               // swallow the click that follows
        setTimeout(() => (this.justDragged = false), 0);
        this.update();
        this.go(this.active);                  // snap to the nearest card
      }
    };
    this.track.addEventListener("pointerup", end);
    this.track.addEventListener("pointercancel", end);
  }

  /* Vertical wheel → one card per gesture. At either end of the
     strip the wheel goes back to scrolling the page. */
  setupWheel() {
    let locked = false, quietTimer = null, maxTimer = null;
    const unlock = () => { locked = false; clearTimeout(quietTimer); clearTimeout(maxTimer); };

    this.track.addEventListener("wheel", (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;   // horizontal: native
      const dir = Math.sign(e.deltaY);
      const atEnd = (dir < 0 && this.active === 0) ||
                    (dir > 0 && this.active === this.cards.length - 1);
      if (atEnd && !locked) return;                          // let the page scroll
      e.preventDefault();

      clearTimeout(quietTimer);
      quietTimer = setTimeout(unlock, 180);                  // gesture ended
      if (locked) return;
      locked = true;
      maxTimer = setTimeout(unlock, 700);                    // long gesture: allow another step
      this.go(this.active + dir);
    }, { passive: false });
  }
}

document.querySelectorAll(".carousel").forEach((el) => {
  el.carousel = new Carousel(el);
});
