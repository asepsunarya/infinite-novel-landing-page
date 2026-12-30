const toggle = document.querySelector('#toggle');
toggle?.addEventListener('click', () => {
  const original = toggle.dataset.shows !== 'original';
  toggle.dataset.shows = original ? 'original' : 'translation';
  document.querySelector('#en').hidden = !original;
  document.querySelector('#id').hidden = original;
  toggle.textContent = toggle.dataset[original ? 'translate' : 'original'];
  const state = document.querySelector('#state');
  state.textContent = state.dataset[original ? 'original' : 'translated'];
});

// Pindah bahasa tetap di bagian halaman yang sama.
for (const link of document.querySelectorAll('.lang a')) link.addEventListener('click', () => { link.hash = location.hash; });
