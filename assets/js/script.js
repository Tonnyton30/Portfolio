const siteHeader = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const navigationAnchors = [...document.querySelectorAll('.nav-links a[href^="#"]')];

function closeMenu({ restoreFocus = false } = {}) {
  if (!navLinks || !menuToggle) return;
  const wasOpen = navLinks.classList.contains('is-open');
  navLinks.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation menu');
  if (wasOpen && restoreFocus) menuToggle.focus();
}

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  });

  navigationAnchors.forEach((link) => link.addEventListener('click', () => closeMenu()));

  document.addEventListener('click', (event) => {
    if (siteHeader && !siteHeader.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu({ restoreFocus: true });
  });
}

const heroSection = document.querySelector('.hero');
const motionToggle = document.querySelector('.hero-motion-toggle');
if (heroSection && motionToggle) {
  motionToggle.addEventListener('click', () => {
    const isPaused = heroSection.classList.toggle('is-motion-paused');
    motionToggle.textContent = isPaused ? 'Play motion' : 'Pause motion';
    motionToggle.setAttribute(
      'aria-label',
      isPaused ? 'Play background text animation' : 'Pause background text animation'
    );
  });
}

const copyEmailButton = document.querySelector('.copy-email-button');
const copyStatus = document.querySelector('.copy-status');
if (copyEmailButton) {
  let resetTimer;
  copyEmailButton.addEventListener('click', async () => {
    const email = copyEmailButton.dataset.email;
    if (!email) return;

    let copied = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(email);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const tempInput = document.createElement('input');
      tempInput.value = email;
      document.body.appendChild(tempInput);
      tempInput.select();
      copied = document.execCommand('copy');
      document.body.removeChild(tempInput);
    }

    if (copied) {
      copyEmailButton.textContent = 'Copied!';
      if (copyStatus) copyStatus.textContent = 'Email address copied to clipboard.';
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copyEmailButton.textContent = 'Copy Email';
        if (copyStatus) copyStatus.textContent = '';
      }, 2200);
    } else if (copyStatus) {
      copyStatus.textContent = `Email address: ${email}`;
    }
  });
}

const sections = navigationAnchors
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);

function setActiveNav(sectionId) {
  navigationAnchors.forEach((link) => {
    if (link.getAttribute('href') === `#${sectionId}`) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  const navigationObserver = new IntersectionObserver((entries) => {
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24 && sections.length) {
      setActiveNav(sections[sections.length - 1].id);
      return;
    }

    const visibleSection = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visibleSection) return;
    setActiveNav(visibleSection.target.id);
  }, { rootMargin: '-25% 0px -55% 0px', threshold: [0, 0.1, 0.25, 0.5] });

  document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));
  sections.forEach((section) => navigationObserver.observe(section));

  window.addEventListener('scroll', () => {
    if (!sections.length) return;
    if (window.scrollY < 40) {
      setActiveNav(sections[0].id);
    } else if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 24) {
      setActiveNav(sections[sections.length - 1].id);
    }
  }, { passive: true });
} else {
  document.querySelectorAll('.reveal').forEach((element) => element.classList.add('is-visible'));
}

document.documentElement.classList.add('js-ready');
