const navLinks = document.querySelectorAll('.nav-link');
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
const sections = [...document.querySelectorAll('main section[id]')];

const closeMenu = () => {
  if (!menuToggle || !mainNav) return;
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
};

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
  mainNav.addEventListener('click', (event) => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('click', (event) => {
    if (!mainNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });
}

// Home-page section links follow the visible section; standalone pages keep
// their current-page selection from the shared header component.
if (sections.length > 1 && window.location.pathname.endsWith('/index.html')) {
  const updateActiveSection = () => {
    const marker = window.scrollY + 130;
    let activeId = sections[0].id;
    sections.forEach((section) => {
      if (section.offsetTop <= marker) activeId = section.id;
    });
    navLinks.forEach((link) => {
      const target = new URL(link.href, window.location.href);
      if (target.pathname === window.location.pathname && target.hash) {
        link.classList.toggle('active', target.hash === `#${activeId}` || (activeId !== 'over-ons' && activeId !== 'contact' && target.hash === '#home'));
      }
    });
  };
  window.addEventListener('scroll', updateActiveSection, { passive: true });
}
