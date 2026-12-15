let navLinks = document.querySelectorAll('.nav-link');
let menuToggle = document.getElementById('menuToggle');
let mainNav = document.getElementById('mainNav');
let sections = document.querySelectorAll('section[id]');

function setActiveLink(id) {
  let targetId = id;
  if (id === 'favorieten') {
    targetId = 'home';
  }

  for (let i = 0; i < navLinks.length; i++) {
    let link = navLinks[i];
    if (link.getAttribute('href') === '#' + targetId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  }
}

for (let i = 0; i < navLinks.length; i++) {
  navLinks[i].addEventListener('click', function () {
    let href = this.getAttribute('href');

    if (href.startsWith('#')) {
      let targetId = href.replace('#', '');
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

  for (let i = 0; i < sections.length; i++) {
    let section = sections[i];
    let sectionTop = section.offsetTop - 160;

    if (window.scrollY >= sectionTop) {
      currentSection = section.getAttribute('id');
    }
  }

  setActiveLink(currentSection);
});