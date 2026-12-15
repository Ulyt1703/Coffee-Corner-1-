(() => {
  const mount = document.querySelector('[data-site-header]');
  if (!mount) return;

  const inMenu = window.location.pathname.replace(/\\/g, '/').includes('/HTML/');
  const root = inMenu ? '../' : './';
  const home = `${root}index.html`;
  const menu = `${root}HTML/menu.html`;
  const about = `${root}over-ons.html`;
  const contact = `${root}contact.html`;
  const current = window.location.pathname.toLowerCase();
  const active = current.endsWith('/menu.html') ? 'menu' : current.endsWith('/over-ons.html') ? 'about' : current.endsWith('/contact.html') ? 'contact' : 'home';

  mount.outerHTML = `
    <header class="header">
      <div class="container header-inner">
        <a href="${home}#home" class="logo" aria-label="Coffee Corner - homepagina">
          <img class="logo__coffee-corner" src="${root}img/logo-coffee-corner.png" alt="Coffee Corner logo">
          <span class="logo-text"><span class="logo-title">COFFEE CORNER</span><span class="logo-tagline">KOFFIE &bull; GEBAK &bull; ONTMOETEN</span></span>
        </a>
        <button class="menu-toggle" id="menuToggle" aria-label="Menu openen" aria-expanded="false" aria-controls="mainNav"><span></span><span></span><span></span></button>
        <nav class="nav" id="mainNav" aria-label="Hoofdnavigatie">
          <a href="${home}#home" class="nav-link${active === 'home' ? ' active' : ''}"${active === 'home' ? ' aria-current="page"' : ''}>Home</a>
          <a href="${menu}" class="nav-link${active === 'menu' ? ' active' : ''}"${active === 'menu' ? ' aria-current="page"' : ''}>Menu</a>
          <a href="${about}" class="nav-link${active === 'about' ? ' active' : ''}"${active === 'about' ? ' aria-current="page"' : ''}>Over ons</a>
          <a href="${contact}" class="nav-link${active === 'contact' ? ' active' : ''}"${active === 'contact' ? ' aria-current="page"' : ''}>Contact</a>
        </nav>
      </div>
    </header>`;
})();
