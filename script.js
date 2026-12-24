const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Reveal each section once, with a paper-like fade and short upward movement.
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window && !prefersReducedMotion) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

// A very restrained parallax on the blurred cover only.
const hero = document.querySelector('.hero');
const heroBackdrop = document.querySelector('.hero__backdrop img');
let parallaxQueued = false;

function updateParallax() {
  parallaxQueued = false;
  if (!hero || !heroBackdrop || prefersReducedMotion) return;

  const heroBottom = hero.getBoundingClientRect().bottom;
  if (heroBottom <= 0) return;

  const distance = Math.min(window.scrollY * 0.08, 32);
  heroBackdrop.style.transform = `translate3d(0, ${distance}px, 0) scale(1.13)`;
}

window.addEventListener('scroll', () => {
  if (parallaxQueued) return;
  parallaxQueued = true;
  requestAnimationFrame(updateParallax);
}, { passive: true });

// Horizontal featured carousel.
const carousel = document.querySelector('[data-carousel]');

if (carousel) {
  const track = carousel.querySelector('.carousel__track');
  const cards = [...track.querySelectorAll('.photo-card')];
  const dotsRoot = carousel.querySelector('.carousel__dots');
  const currentLabel = carousel.querySelector('[data-carousel-current]');
  let activeIndex = 0;
  let scrollTimer;

  cards.forEach((card, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = index === 0 ? 'is-active' : '';
    dot.setAttribute('aria-label', `前往精選照片第 ${index + 1} 張`);
    dot.addEventListener('click', () => {
      card.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    });
    dotsRoot.appendChild(dot);
  });

  function setActive(index) {
    activeIndex = Math.max(0, Math.min(cards.length - 1, index));
    [...dotsRoot.children].forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === activeIndex));
    currentLabel.textContent = String(activeIndex + 1).padStart(2, '0');
  }

  track.addEventListener('scroll', () => {
    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => {
      const center = track.scrollLeft + track.clientWidth / 2;
      let closest = 0;
      let smallestDistance = Infinity;

      cards.forEach((card, index) => {
        const cardCenter = card.offsetLeft + card.offsetWidth / 2;
        const distance = Math.abs(center - cardCenter);
        if (distance < smallestDistance) {
          smallestDistance = distance;
          closest = index;
        }
      });

      setActive(closest);
    }, 80);
  }, { passive: true });
}

// Full gallery: rendered only when the visitor asks to see it.
const galleryImages = [
  ['assets/gallery/g01.webp', 'Hongchen 穿著黑色禮服，在白色建築前的個人婚紗寫真'],
  ['assets/gallery/g02.webp', 'Frank 與 Hongchen 穿著黑色禮服，在白色建築前並肩站立'],
  ['assets/gallery/g03.webp', 'Frank 在前景，Hongchen 站在白牆旁凝望'],
  ['assets/gallery/g04.webp', 'Frank 與 Hongchen 在白色建築前牽手合影'],
  ['assets/gallery/g05.webp', 'Frank 穿著黑色西裝，在現代建築前的個人婚紗寫真'],
  ['assets/gallery/g06.webp', 'Hongchen 手持白色花束的黑色禮服寫真'],
  ['assets/gallery/g07.webp', 'Frank 站在前景，Hongchen 在身後舉起花束微笑'],
  ['assets/gallery/g08.webp', '兩人牽手走過極簡白色建築'],
  ['assets/gallery/g09.webp', '兩人在樹下低頭相視，手中捧著白色花束'],
  ['assets/gallery/g10.webp', 'Frank 將花束交給 Hongchen 的黑色禮服婚紗照'],
  ['assets/gallery/g11.webp', '兩人的身影與樹影投映在白牆上'],
  ['assets/gallery/g12.webp', 'Frank 與 Hongchen 靠在白牆前相互依偎'],
  ['assets/gallery/g13.webp', 'Hongchen 在綠意與金屬欄杆間回眸微笑'],
  ['assets/gallery/g14.webp', 'Frank 與 Hongchen 在綠意環繞的欄杆旁相視而笑'],
  ['assets/gallery/g15.webp', 'Hongchen 穿著白紗站在湖畔草地上'],
  ['assets/gallery/g16.webp', 'Frank 與 Hongchen 穿著棕色西裝與白紗走過草地'],
  ['assets/gallery/g17.webp', '兩人在湖畔草地牽手相視'],
  ['assets/gallery/g18.webp', 'Frank 手捧花束，Hongchen 在身後微笑'],
  ['assets/gallery/g19.webp', '兩人在寬闊草地上相對而立'],
  ['assets/gallery/g20.webp', 'Frank 與 Hongchen 在湖畔草地上牽手同行'],
  ['assets/gallery/g21.webp', 'Hongchen 坐在草地上輕嗅花束'],
  ['assets/gallery/g22.webp', '兩人在草地上靠近交談，笑容自然'],
  ['assets/gallery/g23.webp', 'Frank 站在前景，Hongchen 提起白紗裙擺微笑'],
  ['assets/gallery/g24.webp', '兩人在遼闊草坡前並肩站立'],
  ['assets/gallery/g25.webp', 'Frank 與 Hongchen 在夕陽草地上牽手回望'],
  ['assets/gallery/g26.webp', '夕陽下，Frank 單膝跪地向 Hongchen 獻花']
];

const lightbox = document.querySelector('#lightbox');
const lightboxTrack = document.querySelector('[data-lightbox-track]');
const lightboxCurrent = document.querySelector('[data-lightbox-current]');
const lightboxTotal = document.querySelector('[data-lightbox-total]');
const galleryOpeners = document.querySelectorAll('[data-open-gallery], [data-gallery-index]');
const galleryCloser = document.querySelector('[data-close-gallery]');
let galleryBuilt = false;
let lightboxTimer;

function buildGallery() {
  if (galleryBuilt) return;

  const fragment = document.createDocumentFragment();
  galleryImages.forEach(([source, alt], index) => {
    const slide = document.createElement('figure');
    slide.className = 'lightbox__slide';
    slide.dataset.index = index;

    const image = document.createElement('img');
    image.src = source;
    image.alt = alt;
    image.loading = index < 2 ? 'eager' : 'lazy';
    image.decoding = 'async';
    slide.appendChild(image);
    fragment.appendChild(slide);
  });

  lightboxTrack.appendChild(fragment);
  lightboxTotal.textContent = String(galleryImages.length).padStart(2, '0');
  galleryBuilt = true;
}

function goToGalleryImage(index, behavior = 'auto') {
  const safeIndex = Math.max(0, Math.min(galleryImages.length - 1, Number(index) || 0));
  lightboxTrack.scrollTo({ left: safeIndex * lightboxTrack.clientWidth, behavior });
  lightboxCurrent.textContent = String(safeIndex + 1).padStart(2, '0');
}

function openGallery(index = 0) {
  if (!lightbox) return;
  buildGallery();
  document.body.classList.add('is-locked');

  if (typeof lightbox.showModal === 'function') {
    lightbox.showModal();
  } else {
    lightbox.setAttribute('open', '');
  }

  requestAnimationFrame(() => goToGalleryImage(index));
}

function closeGallery() {
  if (!lightbox) return;
  if (typeof lightbox.close === 'function') lightbox.close();
  else lightbox.removeAttribute('open');
  document.body.classList.remove('is-locked');
}

galleryOpeners.forEach((opener) => {
  opener.addEventListener('click', () => openGallery(opener.dataset.galleryIndex || 0));
});

galleryCloser?.addEventListener('click', closeGallery);
lightbox?.addEventListener('close', () => document.body.classList.remove('is-locked'));

lightboxTrack?.addEventListener('scroll', () => {
  clearTimeout(lightboxTimer);
  lightboxTimer = setTimeout(() => {
    const index = Math.round(lightboxTrack.scrollLeft / Math.max(1, lightboxTrack.clientWidth));
    lightboxCurrent.textContent = String(index + 1).padStart(2, '0');
  }, 70);
}, { passive: true });

window.addEventListener('resize', () => {
  if (!lightbox?.open) return;
  const index = Number(lightboxCurrent.textContent) - 1;
  goToGalleryImage(index);
});
