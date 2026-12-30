// Alamat halaman pembayaran per bahasa. Selama kosong, tombol langganan tidak bisa diklik.
const checkout = { en: '', id: '' };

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

const buy = document.querySelector('#checkout');
if (buy) {
  const address = checkout[document.documentElement.lang];
  if (address) buy.href = address;
  else {
    const soon = document.createElement('span');
    soon.className = 'button wait';
    soon.textContent = buy.dataset.soon;
    buy.replaceWith(soon);
  }
}

const daily = document.querySelector('#daily');
if (daily) {
  const show = () => {
    const month = daily.value * 30;
    const left = 300 - month;
    const verdict = document.querySelector('#verdict');
    document.querySelector('#dailyText').textContent = daily.value;
    document.querySelector('#monthly').textContent = month;
    const used = document.querySelector('#used');
    used.style.width = `${Math.min(100, month / 4)}%`; // batang penuh = 400 bab
    used.classList.toggle('over', left < 0);
    verdict.textContent = verdict.dataset[left > 0 ? 'fits' : left < 0 ? 'over' : 'exact'].replace('{n}', Math.abs(left));
  };
  daily.addEventListener('input', show);
  show();
}
