const navbar = document.querySelector('#mainNav');
const menu = document.querySelector('#navbarResponsive');
const menuButton = navbar.querySelector('.navbar-toggler');
const sectionLinks = Array.from(navbar.querySelectorAll('.nav-link'), link => ({
  link,
  section: document.getElementById(link.hash.slice(1))
}));

let scrollFrame;

function updateNavbar() {
  navbar.classList.toggle('navbar-shrink', window.scrollY > 100);

  const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight;
  // Match the original scrollspy threshold, including the last link at the bottom.
  let activeLink;
  for (const { link, section } of sectionLinks) {
    if (atBottom || section.getBoundingClientRect().top <= 56) {
      activeLink = link;
    }
  }
  for (const { link } of sectionLinks) {
    link.classList.toggle('active', link === activeLink);
  }
}

async function setMenuExpanded(expanded) {
  if (menu.classList.contains('collapsing') || menu.classList.contains('show') === expanded) {
    return;
  }

  menu.style.height = expanded ? '0px' : `${menu.getBoundingClientRect().height}px`;
  menu.classList.remove('collapse', 'show');
  menu.classList.add('collapsing');
  menuButton.setAttribute('aria-expanded', String(expanded));

  // Commit the starting height before CSS transitions to the final height.
  menu.getBoundingClientRect();
  menu.style.height = expanded ? `${menu.scrollHeight}px` : '0px';
  await Promise.allSettled(menu.getAnimations().map(animation => animation.finished));

  menu.classList.remove('collapsing');
  menu.classList.add('collapse');
  menu.classList.toggle('show', expanded);
  menu.style.height = '';
}

function scrollToSection(section) {
  const from = window.scrollY;
  const to = from + section.getBoundingClientRect().top - 54;
  const start = performance.now();
  cancelAnimationFrame(scrollFrame);

  function step(now) {
    const progress = Math.min((now - start) / 1000, 1);
    // Keep the original one-second exponential ease-in-out.
    let eased = progress;
    if (progress > 0 && progress < 1) {
      const exponent = 20 * progress - 10;
      eased = progress < 0.5 ? 2 ** exponent / 2 : 1 - 2 ** -exponent / 2;
    }
    window.scrollTo(0, from + (to - from) * eased);
    if (progress < 1) {
      scrollFrame = requestAnimationFrame(step);
    }
  }

  scrollFrame = requestAnimationFrame(step);
}

menuButton.addEventListener('click', () => setMenuExpanded(!menu.classList.contains('show')));
for (const link of navbar.querySelectorAll('a[href^="#"]')) {
  link.addEventListener('click', event => {
    event.preventDefault();
    setMenuExpanded(false);
    scrollToSection(document.getElementById(link.hash.slice(1)));
  });
}

window.addEventListener('scroll', updateNavbar, { passive: true });
window.addEventListener('resize', updateNavbar);
window.addEventListener('pageshow', updateNavbar);
document.fonts.ready.then(updateNavbar);
updateNavbar();
