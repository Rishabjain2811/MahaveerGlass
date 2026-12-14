const cursor = document.querySelector('.cursor');
let mouseX = 0;
let mouseY = 0;
let cursorX = 0;
let cursorY = 0;

window.addEventListener('mousemove', (event) => {
  mouseX = event.clientX;
  mouseY = event.clientY;
});

function animateCursor() {
  cursorX += (mouseX - cursorX) * 0.16;
  cursorY += (mouseY - cursorY) * 0.16;
  cursor.style.left = `${cursorX}px`;
  cursor.style.top = `${cursorY}px`;
  requestAnimationFrame(animateCursor);
}
animateCursor();

document.querySelectorAll('a, button, .project-card, .service-item').forEach((element) => {
  element.addEventListener('mouseenter', () => cursor.classList.add('hover'));
  element.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
});

const header = document.querySelector('.header');
const hero = document.querySelector('.hero');

function updateHeader() {
  if (!hero) {
    header.classList.add('scrolled');
    return;
  }
  const heroRect = hero.getBoundingClientRect();
  header.classList.toggle('scrolled', heroRect.bottom <= 78);
}

window.updateHeader = updateHeader;
window.addEventListener('scroll', updateHeader, { passive: true });
window.addEventListener('resize', updateHeader);
updateHeader();

const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-menu');

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!open));
  menuToggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
  mobileMenu.setAttribute('aria-hidden', String(open));
  mobileMenu.classList.toggle('open', !open);
  document.body.style.overflow = open ? '' : 'hidden';
});

mobileMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mobileMenu.setAttribute('aria-hidden', 'true');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const marquee = document.querySelector('.marquee');
if (marquee) {
  let resumeTimer;
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let startScroll = 0;
  let autoScrollPaused = false;
  let lastFrame = performance.now();

  const pauseForManualScroll = () => {
    marquee.classList.add('is-manual');
    autoScrollPaused = true;
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => {
      marquee.classList.remove('is-manual');
      autoScrollPaused = false;
      lastFrame = performance.now();
    }, 1400);
  };

  marquee.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') return;
    startX = event.clientX;
    startY = event.clientY;
    startScroll = marquee.scrollLeft;
    dragging = true;
    pauseForManualScroll();
  });

  marquee.addEventListener('pointermove', (event) => {
    if (!dragging || event.pointerType === 'touch') return;
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 6) {
      marquee.scrollLeft = startScroll - deltaX;
      pauseForManualScroll();
    }
  });

  marquee.addEventListener('pointerup', () => { dragging = false; });
  marquee.addEventListener('pointercancel', () => { dragging = false; });
  marquee.addEventListener('touchstart', pauseForManualScroll, { passive: true });
  marquee.addEventListener('touchend', pauseForManualScroll, { passive: true });
  marquee.addEventListener('wheel', pauseForManualScroll, { passive: true });

  if (window.matchMedia('(hover: hover)').matches) {
    marquee.addEventListener('mouseenter', () => { autoScrollPaused = true; });
    marquee.addEventListener('mouseleave', () => {
      autoScrollPaused = false;
      lastFrame = performance.now();
    });
  }

  function animateMarquee(now) {
    const elapsed = Math.min(now - lastFrame, 32);
    lastFrame = now;

    if (!autoScrollPaused) {
      const speed = window.innerWidth <= 900 ? 0.42 : 0.58;
      marquee.scrollLeft += speed * (elapsed / 16.67);

      const midpoint = marquee.scrollWidth / 2;
      if (midpoint > 0 && marquee.scrollLeft >= midpoint) {
        marquee.scrollLeft -= midpoint;
      }
    }

    requestAnimationFrame(animateMarquee);
  }

  requestAnimationFrame(animateMarquee);
}
