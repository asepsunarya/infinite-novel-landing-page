// Isi alamatnya saat sudah tersedia; selama kosong, tombolnya tertulis "coming soon" dan tidak bisa diklik.
const links = { chrome: '', android: '' };
const soon = { chrome: 'Coming soon to Chrome', android: 'Android app coming soon' };
for (const el of document.querySelectorAll('[data-get]')) {
  const kind = el.dataset.get;
  if (links[kind]) { el.href = links[kind]; continue; }
  const label = document.createElement('span');
  label.className = el.className;
  if (!el.classList.contains('light')) label.classList.add('wait');
  label.textContent = soon[kind];
  el.replaceWith(label);
}

const toggle = document.querySelector('#toggle');
toggle?.addEventListener('click', () => {
  const original = toggle.dataset.shows !== 'original';
  toggle.dataset.shows = original ? 'original' : 'translation';
  document.querySelector('#en').hidden = !original;
  document.querySelector('#id').hidden = original;
  toggle.textContent = original ? 'Translate' : 'Show original';
  document.querySelector('#state').textContent = original ? 'Original, English' : 'Translated to Indonesian';
});
