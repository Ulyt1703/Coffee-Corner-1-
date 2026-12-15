let navLinks = document.querySelectorAll('.nav-link');
let menuToggle = document.getElementById('menuToggle');
let mainNav = document.getElementById('mainNav');
let sections = document.querySelectorAll('section[id]');

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      const isAnchorMatch = href === `#${id}`;
      const isCurrentPage = !href.startsWith('#') && new URL(link.href, window.location.href).pathname === window.location.pathname;
      const isMatch = isAnchorMatch || isCurrentPage;
      link.classList.toggle('active', isMatch);
    });
  };

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href').replace('#', '');
      setActiveLink(targetId);
    }

    if (mainNav.classList.contains('open')) {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', function () {
    if (mainNav.classList.contains('open')) {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    } else {
      mainNav.classList.add('open');
      menuToggle.setAttribute('aria-expanded', 'true');
    }
  });

  document.addEventListener('click', function (event) {
    if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });
}

window.addEventListener('scroll', function () {
  let currentSection = 'home';

  window.addEventListener('scroll', () => {
    // Pages without in-page navigation sections (such as over-ons.html) keep
    // their explicitly selected navigation item while scrolling.
    if (sections.length === 0) return;

    let currentSectionId = 'home';

    if (window.scrollY >= sectionTop) {
      currentSection = section.getAttribute('id');
    }
  }

  setActiveLink(currentSection);
});
