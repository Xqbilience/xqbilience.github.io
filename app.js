// Intersection Observer for fade-in animations
const sections = document.querySelectorAll('.section');
if ('IntersectionObserver' in window) {
  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  sections.forEach(function(el) {
    observer.observe(el);
  });
} else {
  sections.forEach(function(el) {
    el.classList.add('visible');
  });
}

// Sidebar nav: highlight the section currently being read
const navLinks = Array.from(document.querySelectorAll('.side-nav a'));
const navTargets = navLinks.map((a) => document.querySelector(a.getAttribute('href')));
let ticking = false;

function updateActiveNav() {
  ticking = false;
  let current = 0;
  navTargets.forEach((el, i) => {
    if (el && el.getBoundingClientRect().top <= 140) current = i;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    current = navTargets.length - 1;
  }
  navLinks.forEach((a, i) => a.classList.toggle('active', i === current));
}

window.addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(updateActiveNav);
  }
}, { passive: true });
updateActiveNav();
window.addEventListener("resize", updateActiveNav);

function openEntry() {
  const target = document.getElementById(location.hash.slice(1));
  if (target instanceof HTMLDetailsElement) {
    target.open = true;
    target.scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',openEntry);
openEntry();
document.querySelectorAll('details').forEach(entry => {
  entry.addEventListener('toggle', () => {
    if (!entry.open && location.hash.slice(1) === entry.id) {
      history.replaceState(null,'','#' + entry.closest('section').id);
    }
    updateActiveNav();
  });
});

const viewer = document.querySelector('dialog');
const picture = viewer.querySelector('img');
const album = Array.from(document.querySelectorAll('.album .photo'));
let current = 0;
function showPhoto(index) {
  current = (index + album.length) % album.length;
  const source = album[current].querySelector('img');
  picture.src = source.src;
  picture.alt = source.alt;
  document.getElementById('legend').textContent = album[current].getAttribute('aria-label').slice(5);
  document.getElementById('counter').textContent = (current+1) + ' / ' + album.length;
  if (!viewer.open) viewer.showModal();
}
document.querySelectorAll('[data-photo]').forEach(button => {
  button.addEventListener('click', () => showPhoto(Number(button.dataset.photo)));
});
viewer.addEventListener('click',event => {
  const step = event.target.closest('[data-step]');
  if (step) showPhoto(current + Number(step.dataset.step));
  if (event.target.matches('dialog,.stage,.stage img,.close')) viewer.close();
});
viewer.addEventListener('keydown',event => {
  if (event.key === 'ArrowLeft') showPhoto(current - 1);
  if (event.key === 'ArrowRight') showPhoto(current + 1);
});
let start;
picture.addEventListener('touchstart',event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
},{passive:true});
picture.addEventListener('touchend',event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.5) showPhoto(current + (dx<0?1:-1));
  start=null;
},{passive:true});
