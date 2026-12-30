// Membuat halaman Indonesia di id/ dari halaman Inggris dan id.json: `node build.mjs`
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const words = JSON.parse(await readFile('id.json', 'utf8'));
// Teks yang sama di kedua bahasa: nama, istilah, contoh kalimat, dan nama tombol Chrome.
const same = new Set(['Lorelingo', 'EN', 'ID', 'Chapter 12: The Glass Hall Exam', 'The Star Mage', 'Crownless King', 'The Last Tower', 'Winter Blade', 'Sunken City', 'Street Alchemist', 'Moonlit Oath', 'Claude Haiku', 'Claude Sonnet', 'Claude Opus', 'chrome://extensions', 'Developer mode', 'Load unpacked', 'lorelingo', 'Alt+T',
  '“Are you nervous?” Rena asked.', 'The old mage cast a spell.', 'His Mana Core cracked.']);
const used = new Set();
const missing = new Set();
const translate = (text) => {
  const key = text.replace(/\s+/g, ' ').trim();
  if (!/[A-Za-z$]/.test(key) || same.has(key)) return text;
  if (!(key in words)) { missing.add(key); return text; }
  used.add(key);
  return text.replace(text.trim(), words[key]);
};

await mkdir('id', { recursive: true });
for (const file of ['index.html', 'subscribe.html', 'privacy.html', 'terms.html']) {
  let html = await readFile(file, 'utf8');
  // Contoh bab, kalimat berbahasa Indonesia, gambar, dan skrip dibiarkan.
  const kept = [];
  const keep = (part) => `\0${kept.push(part) - 1}\0`;
  html = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<svg\b[\s\S]*?<\/svg>|<div id="(?:id|en)"[\s\S]*?\n    <\/div>/g, keep);
  html = html.replace(/(<div class="(?:word|ours)" lang="id">)(<small lang="en">)([^<]*)(<\/small>)([\s\S]*?)(<\/div>)/g, (_, a, s, label, e, rest, z) => keep(`${a}<small>${label === 'Lorelingo' ? label : translate(label)}${e}${rest}${z}`));
  html = html.replace(/<em style="font-style:normal">[^<]*<\/em>/g, keep);
  html = html.replace(/>([^<>]+)</g, (_, text) => `>${text.split(/(\0\d+\0)/).map((t) => (t.startsWith('\0') ? t : translate(t))).join('')}<`);
  html = html.replace(/ (content|aria-label|data-original|data-translate|data-translated|data-soon|data-fits|data-exact|data-over|data-l)="([^"]*[A-Za-z][^"]*)"/g, (all, name, text) => (/^(width=|#)/.test(text) || text === 'Lorelingo' ? all : ` ${name}="${translate(text)}"`));
  html = html.replace(/\0(\d+)\0/g, (_, i) => kept[i]).replace(/\0(\d+)\0/g, (_, i) => kept[i]);
  html = html.replace('<html lang="en">', '<html lang="id">').replace(/(href|src)="(assets|downloads)\//g, '$1="../$2/');
  // Penukar bahasa: halaman ini sekarang yang Indonesia.
  const page = file === 'index.html' ? '' : file;
  html = html.replace(/<div class="lang"[\s\S]*?<\/div>/, `<div class="lang" aria-label="Bahasa"><a href="../${page}" hreflang="en" lang="en">EN</a><a href="./${page}" hreflang="id" lang="id" aria-current="true">ID</a></div>`)
    .replace('hreflang="en" href="subscribe.html"', 'hreflang="en" href="../subscribe.html"').replace('hreflang="id" href="id/subscribe.html"', 'hreflang="id" href="subscribe.html"').replace('hreflang="en" href="./"', 'hreflang="en" href="../"').replace('hreflang="id" href="id/"', 'hreflang="id" href="./"');
  await writeFile(`id/${file}`, html);
}
const stale = Object.keys(words).filter((k) => !used.has(k));
if (missing.size || stale.length) {
  console.error('Belum diterjemahkan:', [...missing], '\nTidak dipakai lagi:', stale);
  process.exit(1);
}
console.log('id/ siap');
