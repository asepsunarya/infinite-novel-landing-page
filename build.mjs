// Membuat halaman Indonesia di id/ dari halaman Inggris dan id.json, serta data untuk mesin pencari: `node build.mjs`
import { mkdir, readFile, writeFile } from 'node:fs/promises';

// Alamat resmi situs. Dipakai untuk canonical, hreflang, pratinjau tautan, dan sitemap.
const SITE = 'https://akasalore.com';

const words = JSON.parse(await readFile('id.json', 'utf8'));
// Teks yang sama di kedua bahasa: nama, istilah, contoh kalimat, dan nama tombol Chrome.
const same = new Set(['Akasalore', 'EN', 'ID', 'Chapter 12: The Glass Hall Exam', 'The Star Mage', 'Crownless King', 'The Last Tower', 'Winter Blade', 'Sunken City', 'Street Alchemist', 'Moonlit Oath', 'Claude Haiku', 'Claude Sonnet', 'Claude Opus', 'DeepSeek Flash', 'Gemini Flash-Lite', 'chrome://extensions', 'Developer mode', 'Load unpacked', 'akasalore', 'Alt+T',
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

const PAGES = ['index.html', 'subscribe.html', 'privacy.html', 'terms.html'];
const address = (lang, file) => `${SITE}/${lang === 'id' ? 'id/' : ''}${file === 'index.html' ? '' : file}`;
const plain = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const escape = (text) => text.replace(/&(?!amp;)/g, '&amp;').replace(/"/g, '&quot;');

// Diisi di antara <!--seo--> dan <!--/seo-->, dari judul, deskripsi, dan tanya jawab yang memang tampil di halaman.
function withSeo(html, lang, file) {
  const url = address(lang, file);
  const title = plain(html.match(/<title>([^<]*)/)[1]);
  const description = html.match(/<meta name="description" content="([^"]*)"/)[1];
  const graph = [];
  if (file === 'index.html') {
    graph.push(
      { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Akasalore', url: `${SITE}/`, logo: `${SITE}/assets/icon-512.png` },
      { '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Akasalore', url: `${SITE}/`, inLanguage: ['en', 'id'], publisher: { '@id': `${SITE}/#org` } },
      { '@type': 'SoftwareApplication', name: 'Akasalore', url, description, inLanguage: lang, applicationCategory: 'BrowserApplication', operatingSystem: 'Chrome, Edge, Android',
        image: `${SITE}/assets/preview-${lang}.png`, offers: { '@type': 'Offer', price: '0', priceCurrency: lang === 'id' ? 'IDR' : 'USD' }, publisher: { '@id': `${SITE}/#org` } });
  } else {
    graph.push({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Akasalore', item: address(lang, 'index.html') }, { '@type': 'ListItem', position: 2, name: title.split(' | ')[0], item: url }] });
  }
  const questions = [...html.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>/g)];
  if (questions.length) graph.push({ '@type': 'FAQPage', inLanguage: lang, mainEntity: questions.map(([, q, a]) => ({ '@type': 'Question', name: plain(q), acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) });
  const tags = [
    `<link rel="canonical" href="${url}">`,
    ...['en', 'id'].map((l) => `<link rel="alternate" hreflang="${l}" href="${address(l, file)}">`),
    `<link rel="alternate" hreflang="x-default" href="${address('en', file)}">`,
    ...Object.entries({ type: 'website', site_name: 'Akasalore', title, description, url, locale: lang === 'id' ? 'id_ID' : 'en_US', 'locale:alternate': lang === 'id' ? 'en_US' : 'id_ID',
      image: `${SITE}/assets/preview-${lang}.png`, 'image:width': 1200, 'image:height': 630, 'image:alt': title }).map(([k, v]) => `<meta property="og:${k}" content="${escape(String(v))}">`),
    '<meta name="twitter:card" content="summary_large_image">',
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`,
  ];
  return html.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => `<!--seo-->\n${tags.join('\n')}\n<!--/seo-->`);
}

await mkdir('id', { recursive: true });
for (const file of PAGES) {
  let html = (await readFile(file, 'utf8')).replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, '<!--seo--><!--/seo-->');
  await writeFile(file, withSeo(html, 'en', file));
  // Contoh bab, kalimat berbahasa Indonesia, gambar, dan skrip dibiarkan.
  const kept = [];
  const keep = (part) => `\0${kept.push(part) - 1}\0`;
  html = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<svg\b[\s\S]*?<\/svg>|<div id="(?:id|en)"[\s\S]*?\n    <\/div>/g, keep);
  html = html.replace(/(<div class="(?:word|ours)" lang="id">)(<small lang="en">)([^<]*)(<\/small>)([\s\S]*?)(<\/div>)/g, (_, a, s, label, e, rest, z) => keep(`${a}<small>${label === 'Akasalore' ? label : translate(label)}${e}${rest}${z}`));
  html = html.replace(/<em style="font-style:normal">[^<]*<\/em>/g, keep);
  html = html.replace(/>([^<>]+)</g, (_, text) => `>${text.split(/(\0\d+\0)/).map((t) => (t.startsWith('\0') ? t : translate(t))).join('')}<`);
  html = html.replace(/ (content|aria-label|data-original|data-translate|data-translated|data-soon|data-fits|data-exact|data-over|data-l)="([^"]*[A-Za-z][^"]*)"/g, (all, name, text) => (/^(width=|#)/.test(text) || text === 'Akasalore' ? all : ` ${name}="${translate(text)}"`));
  html = html.replace(/\0(\d+)\0/g, (_, i) => kept[i]).replace(/\0(\d+)\0/g, (_, i) => kept[i]);
  html = html.replace('<html lang="en">', '<html lang="id">').replace(/(href|src)="(assets|downloads)\//g, '$1="../$2/');
  // Penukar bahasa: halaman ini sekarang yang Indonesia.
  const page = file === 'index.html' ? '' : file;
  html = html.replace(/<div class="lang"[\s\S]*?<\/div>/, `<div class="lang" aria-label="Bahasa"><a href="../${page}" hreflang="en" lang="en">EN</a><a href="./${page}" hreflang="id" lang="id" aria-current="true">ID</a></div>`);
  await writeFile(`id/${file}`, withSeo(html, 'id', file));
}
const links = (file) => ['en', 'id'].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${address(l, file)}"/>`).join('');
await writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${PAGES.flatMap((file) => ['en', 'id'].map((l) => `  <url><loc>${address(l, file)}</loc>${links(file)}</url>`)).join('\n')}
</urlset>
`);
await writeFile('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
const stale = Object.keys(words).filter((k) => !used.has(k));
if (missing.size || stale.length) {
  console.error('Belum diterjemahkan:', [...missing], '\nTidak dipakai lagi:', stale);
  process.exit(1);
}
console.log('id/ siap');
