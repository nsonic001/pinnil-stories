// The only video shipped is a physical 17-second extract. Never request the full film.
(() => {
  const el = (id) => document.getElementById(id);
  const header = document.querySelector("header");
  const cover = el('opening'), hero = cover.querySelector('.hero'), copy = cover.querySelector('.cover-copy');
  function measureCover() {
    const outer = getComputedStyle(cover), inner = getComputedStyle(hero);
    const before = header.offsetHeight + parseFloat(outer.paddingTop) + parseFloat(inner.borderTopWidth) + parseFloat(inner.paddingTop) + copy.getBoundingClientRect().height + parseFloat(inner.rowGap);
    const after = parseFloat(outer.paddingBottom) + parseFloat(inner.borderBottomWidth) + parseFloat(inner.paddingBottom);
    cover.style.setProperty('--cover-before-film', `${Math.ceil(before)}px`);
    cover.style.setProperty('--cover-after-film', `${Math.ceil(after)}px`);
  }
  measureCover();
  const coverObserver = new ResizeObserver(measureCover);
  [header, copy].forEach(node => coverObserver.observe(node));
  window.addEventListener('resize', measureCover);
  const film = el("film"),
    sound = el("sound");
  const section = el("opening"),
    invitation = el("invitation");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let active = false,
    done = false,
    timeout;
  function stop() {
    if (!film.hidden) el("status").textContent = "";
    done = true;
    active = false;
    clearTimeout(timeout);
    film.pause();
    film.muted = true;
    film.removeAttribute("src");
    film.load();
    sound.hidden = true;
  }
  function enter(event) {
    event?.preventDefault();
    stop();
    invitation.classList.add("arrived");
    el("family-title").focus({ preventScroll: true });
    invitation.scrollIntoView();
  }
  function failure() {
    if (!active) return;
    film.hidden = true;
    document.querySelector(".backup").hidden = false;
    el("status").textContent =
      "The film is unavailable. Our invitation is just below.";
    enter();
  }
  function armTimeout() {
    clearTimeout(timeout);
    timeout = setTimeout(failure, 12000);
  }
  function syncSound() {
    const quiet = film.muted;
    sound.classList.toggle("is-muted", quiet);
    const label = film.paused ? "Play video with sound" : quiet ? "Unmute video" : "Mute video";
    sound.setAttribute("aria-label", label);
  }
  async function start() {
    if (active || done || reduced.matches || document.hidden || (location.hash && location.hash !== "#opening")) return;
    active = true;
    film.src = "assets/opening.mp4";
    film.muted = false;
    sound.hidden = false;
    armTimeout();
    try { await film.play(); }
    catch (error) {
      if (!active) return;
      if (error.name !== "NotAllowedError") return failure();
      // Prioritize inline playback when the browser requires a gesture for audio.
      film.muted = true;
      try { await film.play(); }
      catch (retry) {
        if (!active) return;
        if (retry.name !== "NotAllowedError") return failure();
        clearTimeout(timeout); // The speaker also starts playback on tap.
      }
    }
    syncSound();
  }
  reduced.addEventListener("change", () => { if (active && reduced.matches) stop(); });
  sound.addEventListener("click", async () => {
    if (!active) return;
    if (film.paused) {
      film.muted = false;
      armTimeout();
      try { await film.play(); } catch { failure(); }
    } else { film.muted = !film.muted; }
    syncSound();
  });
  // One tap on the film enables audio if the browser required muted autoplay.
  film.addEventListener('click', event => {
    if (!active || (!film.muted && !film.paused)) return;
    event.stopPropagation();
    sound.click();
  });
  ["playing", "pause", "volumechange"].forEach(event => film.addEventListener(event, syncSound));
  film.addEventListener("error", failure);
  film.addEventListener("playing", () => clearTimeout(timeout));
  film.addEventListener("waiting", () => {
    if (active) armTimeout();
  });
  film.addEventListener("timeupdate", () => {
    if (active && film.currentTime >= 17) enter();
  });
  film.addEventListener("ended", () => {
    if (active) enter();
  });
  // Leaving the cover must not pull a guest back from a later section.
  document
    .querySelectorAll("nav a,.skip-content,#opening .step-nav a")
    .forEach((a) => a.addEventListener("click", stop));
  new IntersectionObserver(([entry]) => {
    if (active && !entry.isIntersecting) stop();
  }).observe(section);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && active) stop();
    else if (!document.hidden) start();
  });
  if (location.hash === '#opening' && performance.getEntriesByType('navigation')[0]?.type === 'reload') {
    window.addEventListener('pageshow', () => setTimeout(() => {
      if (!done && location.hash === '#opening') {
        section.scrollIntoView({ block: 'start', behavior: 'instant' });
        start();
      }
      history.scrollRestoration = 'auto';
    }, 0), { once: true });
  } else {
    start();
  }
})();

// Turn a deliberate tap in the lower half of the screen into the same action
// as the current chapter's Next link. No overlay: native scrolling, selection,
// media controls, embedded maps and keyboard navigation keep working.
(() => {
  const chapters = [...document.querySelectorAll('.step-nav a')].map(link => ({
    page: link.closest('article, section, footer'), link,
  }));
  const controls = 'a, button, input, select, textarea, iframe, [contenteditable="true"], video[controls]';
  const cue = document.querySelector('.scroll-cue');
  function currentChapter() {
    if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 1) return chapters.at(-1);
    // Compact timeline entries may share a viewport. Advance from the first
    // visible entry instead of skipping one already above the midpoint.
    const timeline = document.querySelector('.timeline').getBoundingClientRect();
    const middle = timeline.top <= 4 && timeline.bottom > 4 ? 4 : window.innerHeight / 2;
    return chapters.find(({ page }) => page.getBoundingClientRect().bottom > middle) || chapters.at(-1);
  }
  function needsInvitationEnd(page) {
    return page.id === 'invitation' && page.getBoundingClientRect().bottom > window.innerHeight + 2;
  }
  // Reading stops within the single timeline do not change the URL or browser history.
  function nextTimelineStop(page) {
    if (page.id !== 'celebrations') return null;
    const remaining = page.getBoundingClientRect().bottom - window.innerHeight;
    if (remaining <= 3) return null;
    const baarat = page.querySelectorAll('.timeline-event')[2];
    const toBaarat = baarat.getBoundingClientRect().top;
    if (toBaarat > 4 && toBaarat < remaining - 4) {
      return { distance: toBaarat, label: 'Continue to Baarat' };
    }
    // Bottom-align the timeline so the preceding row stays visible above Reception.
    return { distance: remaining, label: 'Continue to Reception' };
  }
  function advance() {
    const { page, link } = currentChapter();
    const stop = nextTimelineStop(page);
    if (stop) {
      window.scrollBy({ top: stop.distance, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      return;
    }
    if (needsInvitationEnd(page)) {
      page.scrollIntoView({ block: 'end', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      return;
    }
    link.click();
  }
  function syncCue() {
    const { page, link } = currentChapter();
    const stop = nextTimelineStop(page);
    cue.href = stop ? '#celebrations' : needsInvitationEnd(page) ? '#invitation' : link.href;
    const label = stop ? stop.label : needsInvitationEnd(page) ? 'Read the rest of the invitation' : link.textContent.replace(/[↑↓]/g, '').trim();
    cue.title = label;
    cue.setAttribute('aria-label', label);
    cue.classList.toggle('to-top', link.hash === '#opening');
  }
  cue.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    advance();
  });
  window.addEventListener('scroll', syncCue, { passive: true });
  window.addEventListener('resize', syncCue);
  syncCue();
  cue.hidden = false;
  document.documentElement.classList.add("has-scroll-cue");
  let press;
  document.addEventListener('pointerdown', event => {
    press = event.isPrimary && event.button === 0 && !event.target.closest(controls)
      ? { x: event.clientX, y: event.clientY, scroll: window.scrollY } : null;
  });
  document.addEventListener('pointercancel', () => { press = null; });
  document.addEventListener('pointermove', event => {
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) press = null;
  });
  document.addEventListener('click', event => {
    const start = press;
    press = null;
    const middle = window.innerHeight / 2;
    if (!start || event.defaultPrevented || !event.detail || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey ||
        start.y < middle || event.clientY < middle || Math.abs(window.scrollY - start.scroll) > 6 ||
        event.target.closest(controls) || !window.getSelection()?.isCollapsed) return;
    advance();
  });
})();
