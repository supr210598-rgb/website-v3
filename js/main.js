// ---------- mobile menu ----------
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');

burger.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  burger.setAttribute('aria-expanded', String(open));
});
nav.addEventListener('click', (e) => {
  if (e.target.closest('a')) {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }
});

// ---------- reviews slider ----------
document.querySelectorAll('[data-slider]').forEach((slider) => {
  const track = slider.querySelector('[data-track]');
  const slides = [...track.children];
  const dotsWrap = slider.querySelector('[data-dots]');

  const perView = () => Math.max(1, Math.round(track.clientWidth / slides[0].clientWidth));
  const pageCount = () => Math.max(1, slides.length - perView() + 1);
  const go = (i) => {
    const idx = Math.max(0, Math.min(i, pageCount() - 1));
    track.scrollTo({ left: slides[idx].offsetLeft - track.offsetLeft, behavior: 'smooth' });
  };
  const current = () => {
    const step = slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : 1;
    return Math.round(track.scrollLeft / step);
  };

  const renderDots = () => {
    dotsWrap.innerHTML = '';
    for (let i = 0; i < pageCount(); i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', `Відгук ${i + 1}`);
      b.addEventListener('click', () => go(i));
      dotsWrap.appendChild(b);
    }
    updateDots();
  };
  const updateDots = () => {
    const c = current();
    [...dotsWrap.children].forEach((d, i) => d.setAttribute('aria-current', String(i === c)));
  };

  slider.querySelector('[data-prev]').addEventListener('click', () => go(current() - 1));
  slider.querySelector('[data-next]').addEventListener('click', () => go(current() + 1));
  track.addEventListener('scroll', () => requestAnimationFrame(updateDots), { passive: true });
  window.addEventListener('resize', renderDots);
  renderDots();
});

// ---------- phone mask: (XX) XXX-XX-XX ----------
const phone = document.querySelector('input[name="phone"]');
phone.addEventListener('input', () => {
  const d = phone.value.replace(/\D/g, '').replace(/^380/, '').replace(/^0/, '').slice(0, 9);
  let out = '';
  if (d.length > 0) out = '(' + d.slice(0, 2);
  if (d.length >= 2) out += ') ' + d.slice(2, 5);
  if (d.length >= 5) out += '-' + d.slice(5, 7);
  if (d.length >= 7) out += '-' + d.slice(7, 9);
  phone.value = out;
});

// ---------- booking form ----------
const form = document.getElementById('booking-form');
const status = document.getElementById('form-status');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fields = {
    name: form.elements.name,
    phone: form.elements.phone,
    age: form.elements.age,
  };
  const checks = {
    name: fields.name.value.trim().length >= 2,
    phone: fields.phone.value.replace(/\D/g, '').length === 9,
    age: fields.age.value !== '',
  };

  let ok = true;
  for (const [key, valid] of Object.entries(checks)) {
    fields[key].closest('.field').classList.toggle('is-invalid', !valid);
    if (!valid) ok = false;
  }

  if (!ok) {
    status.textContent = 'Будь ласка, вкажіть ім’я, телефон і вік дитини.';
    status.classList.add('is-error');
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  data.phone = '+380' + data.phone.replace(/\D/g, '');

  // TODO: підключити відправку заявки (Telegram-бот, email або CRM).
  // Поки що заявка лише виводиться в консоль.
  console.log('Нова заявка Foont Camp:', data);

  status.classList.remove('is-error');
  status.textContent = 'Дякуємо! Ми зв’яжемося з вами найближчим часом.';
  form.reset();
});

// ---------- gallery: show more + lightbox ----------
const moreBtn = document.getElementById('gallery-more');
moreBtn?.addEventListener('click', () => {
  document.querySelectorAll('.gallery__item.is-hidden').forEach((el) => el.classList.remove('is-hidden'));
  moreBtn.parentElement.remove();
});

const lb = document.getElementById('lightbox');
if (lb) {
  const lbImg = document.getElementById('lightbox-img');
  const lbCap = document.getElementById('lightbox-cap');
  const links = [...document.querySelectorAll('[data-lightbox]')];
  let idx = 0;

  const show = (i) => {
    idx = (i + links.length) % links.length;
    const a = links[idx];
    const alt = a.querySelector('img').alt;
    lbImg.src = a.href;
    lbImg.alt = alt;
    lbCap.textContent = `${alt} · ${idx + 1} / ${links.length}`;
  };

  links.forEach((a, i) => a.addEventListener('click', (e) => {
    e.preventDefault();
    show(i);
    lb.showModal();
  }));
  lb.querySelector('[data-lb-close]').addEventListener('click', () => lb.close());
  lb.querySelector('[data-lb-prev]').addEventListener('click', () => show(idx - 1));
  lb.querySelector('[data-lb-next]').addEventListener('click', () => show(idx + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  let startX = null;
  lb.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
    startX = null;
  });
}

document.getElementById('year').textContent = new Date().getFullYear();
