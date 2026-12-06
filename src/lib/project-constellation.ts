import { projects } from "../data/projects";

export const PROJECT_CONSTELLATION_CONFIG = {
  seed: 20261205,
  stars: { desktop: 132, mobile: 76, lowPower: 54, dprCap: 1.6 },
  connection: { distance: 142, neighbors: 3, maxLines: 360 },
  motion: { drift: 0.012, twinkle: 0.42, parallax: 11, attraction: 15 },
  projectStar: { radius: 5.2, hoverScale: 1.16 },
  spring: { stiffness: 95, damping: 20 },
  resizeDebounce: 90,
} as const;

type BackgroundStar = {
  x: number;
  y: number;
  depth: number;
  radius: number;
  phase: number;
  speed: number;
  alpha: number;
};

type DrawNode = {
  x: number;
  y: number;
  radius: number;
  projectId?: string;
};

type ProjectButton = HTMLButtonElement & { dataset: { projectId: string; x: string; y: string } };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function seededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStar(random: () => number): BackgroundStar {
  const depth = 0.3 + random() * 0.7;
  return {
    x: random(),
    y: random(),
    depth,
    radius: 0.45 + random() * 1.1,
    phase: random() * Math.PI * 2,
    speed: 0.35 + random() * 0.9,
    alpha: 0.18 + random() * 0.44,
  };
}

function setupProjectModal(root: HTMLElement) {
  const dialog = root.querySelector<HTMLElement>("[data-project-dialog]");
  const panel = root.querySelector<HTMLElement>("[data-dialog-panel]");
  const image = root.querySelector<HTMLImageElement>("[data-dialog-image]");
  const title = root.querySelector<HTMLElement>("[data-dialog-title]");
  const description = root.querySelector<HTMLElement>("[data-dialog-description]");
  const stacks = root.querySelector<HTMLElement>("[data-dialog-stacks]");
  const stackTemplates = new Map(
    Array.from(root.querySelectorAll<HTMLTemplateElement>("template[data-stack-project]"), (template) =>
      [template.dataset.stackProject, template.content] as const,
    ),
  );
  const demo = root.querySelector<HTMLAnchorElement>("[data-dialog-demo]");
  const repository = root.querySelector<HTMLAnchorElement>("[data-dialog-repository]");
  const detail = root.querySelector<HTMLAnchorElement>("[data-dialog-detail]");
  const closeButton = root.querySelector<HTMLButtonElement>("[data-dialog-close]");
  const previous = root.querySelector<HTMLButtonElement>("[data-dialog-previous]");
  const next = root.querySelector<HTMLButtonElement>("[data-dialog-next]");
  if (!dialog || !panel || !image || !title || !description || !stacks || !closeButton || !previous || !next) return () => {};

  let activeIndex = -1;
  let originButton: HTMLElement | null = null;
  let originalBodyOverflow = "";
  let originalBodyPadding = "";
  let scrollLocked = false;
  let animation: Animation | undefined;
  let backdropAnimation: Animation | undefined;
  let revealAnimations: Animation[] = [];
  const events = new AbortController();
  const options = { signal: events.signal };

  const render = (index: number) => {
    revealAnimations.forEach((item) => item.cancel());
    revealAnimations = [];
    activeIndex = (index + projects.length) % projects.length;
    const project = projects[activeIndex];
    title.textContent = project.name;
    description.textContent = project.description;
    image.src = project.image;
    image.alt = `${project.name} preview`;
    const stackTemplate = stackTemplates.get(project.id);
    stacks.replaceChildren(...(stackTemplate ? [stackTemplate.cloneNode(true)] : []));

    const setLink = (link: HTMLAnchorElement | null, href: string | undefined, label?: string) => {
      if (!link) return;
      if (href) {
        link.href = href;
        link.hidden = false;
        if (label) link.textContent = label;
      } else {
        link.hidden = true;
        link.removeAttribute("href");
      }
    };
    setLink(demo, project.demoUrl, "Live demo");
    setLink(repository, project.repositoryUrl, "Source code");
    setLink(detail, project.detailUrl, project.detailLabel);

    previous.setAttribute("aria-label", `Previous project: ${projects[(activeIndex - 1 + projects.length) % projects.length].name}`);
    next.setAttribute("aria-label", `Next project: ${projects[(activeIndex + 1) % projects.length].name}`);
    for (const item of panel.querySelectorAll<HTMLElement>("[data-dialog-reveal]")) {
      const revealAnimation = item.animate(
        [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "translateY(0)" }],
        { duration: 280, delay: Number(item.dataset.order ?? 0) * 45, easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" },
      );
      revealAnimations.push(revealAnimation);
    }
  };

  const setOrigin = (button: HTMLElement | null) => {
    originButton = button;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    dialog.style.setProperty("--origin-x", `${rect.left + rect.width / 2 - innerWidth / 2}px`);
    dialog.style.setProperty("--origin-y", `${rect.top + rect.height / 2 - innerHeight / 2}px`);
  };

  const lockScroll = () => {
    const scrollbarWidth = innerWidth - document.documentElement.clientWidth;
    originalBodyOverflow = document.body.style.overflow;
    originalBodyPadding = document.body.style.paddingRight;
    document.body.style.overflow = "hidden";
    if (scrollbarWidth) document.body.style.paddingRight = `${scrollbarWidth}px`;
    scrollLocked = true;
  };

  const unlockScroll = () => {
    if (!scrollLocked) return;
    document.body.style.overflow = originalBodyOverflow;
    document.body.style.paddingRight = originalBodyPadding;
    scrollLocked = false;
  };

  const open = (index: number, button: HTMLElement | null) => {
    setOrigin(button);
    render(index);
    lockScroll();
    dialog.hidden = false;
    dialog.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      dialog.dataset.open = "";
      closeButton.focus();
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      animation?.cancel();
      animation = panel.animate(
        [
          { opacity: 0, transform: "translate(var(--origin-x), var(--origin-y)) scale(.08)" },
          { opacity: 1, transform: "translate(0, 0) scale(1)" },
        ],
        { duration: 520, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" },
      );
      backdropAnimation?.cancel();
      backdropAnimation = dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: "ease-out", fill: "both" });
    });
  };

  const close = () => {
    if (dialog.hidden) return;
    const from = getComputedStyle(panel).transform;
    dialog.removeAttribute("data-open");
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      animation?.cancel();
      animation = panel.animate(
        [{ transform: from, opacity: 1 }, { transform: "translate(var(--origin-x), var(--origin-y)) scale(.08)", opacity: 0 }],
        { duration: 360, easing: "cubic-bezier(.4,0,.8,.2)", fill: "both" },
      );
      backdropAnimation?.cancel();
      backdropAnimation = dialog.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: "ease-in", fill: "both" });
      animation.onfinish = finishClose;
    } else finishClose();
  };

  function finishClose() {
    dialog.hidden = true;
    dialog.setAttribute("aria-hidden", "true");
    unlockScroll();
    originButton?.focus();
    originButton = null;
    animation = undefined;
    backdropAnimation = undefined;
  }

  const navigate = (direction: number) => {
    const targetIndex = (activeIndex + direction + projects.length) % projects.length;
    const button = root.querySelector<HTMLElement>(`[data-project-id="${projects[targetIndex].id}"]`);
    setOrigin(button);
    render(targetIndex);
  };

  root.querySelectorAll<ProjectButton>("[data-project-id]").forEach((button) => {
    button.addEventListener("click", () => open(projects.findIndex((project) => project.id === button.dataset.projectId), button), options);
  });
  closeButton.addEventListener("click", close, options);
  previous.addEventListener("click", () => navigate(-1), options);
  next.addEventListener("click", () => navigate(1), options);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close();
  }, options);
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === "ArrowLeft") navigate(-1);
    if (event.key === "ArrowRight") navigate(1);
    if (event.key !== "Tab") return;
    const focusable = [...dialog.querySelectorAll<HTMLElement>('a[href]:not([hidden]), button:not([disabled]):not([hidden])')];
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }, options);

  return () => {
    events.abort();
    animation?.cancel();
    backdropAnimation?.cancel();
    revealAnimations.forEach((item) => item.cancel());
    unlockScroll();
    dialog.hidden = true;
  };
}

export function initProjectConstellation(root: HTMLElement) {
  const canvas = root.querySelector<HTMLCanvasElement>("[data-constellation-canvas]");
  const context = canvas?.getContext("2d", { alpha: true });
  const map = root.querySelector<HTMLElement>("[data-constellation-map]");
  if (!canvas || !context || !map) return () => {};

  const random = seededRandom(PROJECT_CONSTELLATION_CONFIG.seed);
  const stars: BackgroundStar[] = [];
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const mobileQuery = matchMedia("(max-width: 700px)");
  const coarsePointer = matchMedia("(pointer: coarse)");
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  const lowPower = saveData || (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
  const events = new AbortController();
  const options = { signal: events.signal };
  const stopModal = setupProjectModal(root);
  let width = 0;
  let height = 0;
  let dpr = 1;
  let visible = false;
  let frame = 0;
  let previousTime = 0;
  let elapsed = 0;
  let resizeTimer = 0;
  let activeProject: string | undefined;
  const pointer = { x: -10000, y: -10000, targetX: -10000, targetY: -10000 };
  let count = lowPower ? PROJECT_CONSTELLATION_CONFIG.stars.lowPower : PROJECT_CONSTELLATION_CONFIG.stars.desktop;

  const ensureStarCount = (desired: number) => {
    while (stars.length < desired) stars.push(makeStar(random));
    stars.length = desired;
  };

  const resize = () => {
    const bounds = root.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    width = bounds.width;
    height = bounds.height;
    dpr = Math.min(devicePixelRatio || 1, PROJECT_CONSTELLATION_CONFIG.stars.dprCap);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    count = lowPower
      ? PROJECT_CONSTELLATION_CONFIG.stars.lowPower
      : mobileQuery.matches
        ? PROJECT_CONSTELLATION_CONFIG.stars.mobile
        : PROJECT_CONSTELLATION_CONFIG.stars.desktop;
    ensureStarCount(count);
    if (!visible || motionPreference.matches) draw(0);
  };

  const draw = (dt: number) => {
    if (!width || !height) return;
    const cfg = PROJECT_CONSTELLATION_CONFIG;
    pointer.x += (pointer.targetX - pointer.x) * Math.min(dt * 7, 1);
    pointer.y += (pointer.targetY - pointer.y) * Math.min(dt * 7, 1);
    const nodes: DrawNode[] = [];
    const depthOffsetX = (pointer.x - width / 2) / Math.max(width, 1);
    const depthOffsetY = (pointer.y - height / 2) / Math.max(height, 1);

    for (const star of stars) {
      const driftX = Math.cos(elapsed * star.speed * cfg.motion.drift + star.phase) * 0.0025;
      const driftY = Math.sin(elapsed * star.speed * cfg.motion.drift * 0.8 + star.phase) * 0.003;
      let x = ((star.x + driftX + 1) % 1) * width + depthOffsetX * cfg.motion.parallax * star.depth;
      let y = ((star.y + driftY + 1) % 1) * height + depthOffsetY * cfg.motion.parallax * star.depth;
      const dx = pointer.x - x;
      const dy = pointer.y - y;
      const distance = Math.hypot(dx, dy);
      if (!coarsePointer.matches && distance > 0 && distance < 170) {
        const pull = (1 - distance / 170) * cfg.motion.attraction * star.depth;
        x += (dx / distance) * pull;
        y += (dy / distance) * pull;
      }
      const twinkle = motionPreference.matches ? 1 : 0.72 + Math.sin(elapsed * star.speed + star.phase) * cfg.motion.twinkle;
      const alpha = clamp(star.alpha * twinkle, 0.08, 0.76);
      context.beginPath();
      context.fillStyle = `rgba(238, 238, 238, ${alpha})`;
      context.arc(x, y, star.radius * (0.82 + twinkle * 0.18), 0, Math.PI * 2);
      context.fill();
      nodes.push({ x, y, radius: star.radius });
    }

    for (const project of projects) {
      const x = (project.x / 100) * width;
      const y = (project.y / 100) * height;
      const selected = activeProject === project.id;
      const pulse = motionPreference.matches ? 1 : 1 + Math.sin(elapsed * 1.2 + project.x) * 0.045;
      const radius = cfg.projectStar.radius * pulse * (selected ? cfg.projectStar.hoverScale : 1);
      const halo = context.createRadialGradient(x, y, radius * 0.2, x, y, radius * (selected ? 5.8 : 4.2));
      halo.addColorStop(0, selected ? "rgba(255,255,255,.28)" : "rgba(255,255,255,.15)");
      halo.addColorStop(1, "rgba(255,255,255,0)");
      context.fillStyle = halo;
      context.beginPath();
      context.arc(x, y, radius * (selected ? 5.8 : 4.2), 0, Math.PI * 2);
      context.fill();
      context.beginPath();
      context.strokeStyle = `rgba(255,255,255,${selected ? 0.32 : 0.14})`;
      context.lineWidth = 0.7;
      context.arc(x, y, radius * (selected ? 2.45 : 2), elapsed * 0.12 + project.x, elapsed * 0.12 + project.x + Math.PI * 1.54);
      context.stroke();
      nodes.push({ x, y, radius, projectId: project.id });
    }

    const cellSize = cfg.connection.distance;
    const grid = new Map<string, number[]>();
    nodes.forEach((node, index) => {
      const cellX = Math.floor(node.x / cellSize);
      const cellY = Math.floor(node.y / cellSize);
      const key = `${cellX}:${cellY}`;
      const bucket = grid.get(key);
      if (bucket) bucket.push(index);
      else grid.set(key, [index]);
    });

    const edges: { a: number; b: number; distance: number }[] = [];
    for (let index = 0; index < nodes.length; index++) {
      const node = nodes[index];
      const cellX = Math.floor(node.x / cellSize);
      const cellY = Math.floor(node.y / cellSize);
      for (let oy = -1; oy <= 1; oy++) {
        for (let ox = -1; ox <= 1; ox++) {
          for (const otherIndex of grid.get(`${cellX + ox}:${cellY + oy}`) ?? []) {
            if (otherIndex <= index) continue;
            const other = nodes[otherIndex];
            const distance = Math.hypot(other.x - node.x, other.y - node.y);
            if (distance < cellSize) edges.push({ a: index, b: otherIndex, distance });
          }
        }
      }
    }
    edges.sort((a, b) => a.distance - b.distance);
    const degrees = new Uint8Array(nodes.length);
    let drawn = 0;
    for (const edge of edges) {
      if (drawn >= cfg.connection.maxLines) break;
      if (degrees[edge.a] >= cfg.connection.neighbors || degrees[edge.b] >= cfg.connection.neighbors) continue;
      degrees[edge.a]++;
      degrees[edge.b]++;
      const a = nodes[edge.a];
      const b = nodes[edge.b];
      const involvedProject = a.projectId || b.projectId;
      const highlighted = activeProject && (a.projectId === activeProject || b.projectId === activeProject);
      const opacity = activeProject ? (highlighted ? 0.56 : 0.025) : involvedProject ? 0.18 : 0.075;
      context.beginPath();
      context.strokeStyle = `rgba(224,224,224,${opacity * (1 - edge.distance / cellSize * 0.35)})`;
      context.lineWidth = highlighted ? 1.1 : involvedProject ? 0.78 : 0.55;
      context.moveTo(a.x, a.y);
      context.lineTo(b.x, b.y);
      context.stroke();
      drawn++;
    }
  };

  const tick = (now: number) => {
    frame = 0;
    if (!visible || document.hidden) return;
    const dt = previousTime ? Math.min((now - previousTime) / 1000, 0.04) : 1 / 60;
    previousTime = now;
    elapsed += dt;
    context.clearRect(0, 0, width, height);
    draw(dt);
    if (!motionPreference.matches) frame = requestAnimationFrame(tick);
  };

  const schedule = () => {
    if (!visible || document.hidden) return;
    if (motionPreference.matches) {
      context.clearRect(0, 0, width, height);
      draw(0);
      return;
    }
    if (!frame) frame = requestAnimationFrame(tick);
  };

  const setActiveProject = (id?: string) => {
    if (activeProject === id) return;
    activeProject = id;
    root.dataset.activeProject = id ?? "";
    schedule();
  };

  const resizeObserver = new ResizeObserver(() => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      schedule();
    }, PROJECT_CONSTELLATION_CONFIG.resizeDebounce);
  });
  resizeObserver.observe(root);

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    } else {
      resize();
      schedule();
    }
  }, { threshold: 0.01 });
  visibilityObserver.observe(root);

  root.addEventListener("pointermove", (event) => {
    const rect = root.getBoundingClientRect();
    pointer.targetX = event.clientX - rect.left;
    pointer.targetY = event.clientY - rect.top;
    schedule();
  }, { ...options, passive: true });
  root.addEventListener("pointerleave", () => {
    pointer.targetX = -10000;
    pointer.targetY = -10000;
    setActiveProject(undefined);
  }, options);
  root.querySelectorAll<ProjectButton>("[data-project-id]").forEach((button) => {
    const activate = () => setActiveProject(button.dataset.projectId);
    button.addEventListener("pointerenter", activate, options);
    button.addEventListener("pointerleave", () => setActiveProject(undefined), options);
    button.addEventListener("focus", activate, options);
    button.addEventListener("blur", () => setActiveProject(undefined), options);
  });
  mobileQuery.addEventListener("change", () => { resize(); schedule(); }, options);
  motionPreference.addEventListener("change", () => {
    previousTime = 0;
    if (motionPreference.matches && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      context.clearRect(0, 0, width, height);
      draw(0);
    } else schedule();
  }, options);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  }, options);
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { resize(); schedule(); }, PROJECT_CONSTELLATION_CONFIG.resizeDebounce);
  }, options);

  resize();
  const cleanup = () => {
    events.abort();
    window.clearTimeout(resizeTimer);
    if (frame) cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    stopModal();
  };
  document.addEventListener("astro:before-swap", cleanup, { once: true });
  return cleanup;
}
