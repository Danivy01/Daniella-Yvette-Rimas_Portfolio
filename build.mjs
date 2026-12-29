// Writes index.html from content.json. Run: node build.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('./', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const c = JSON.parse(read('content.json'));

const esc = (value) =>
  String(value).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
const each = (list, fn) => (list ?? []).map(fn).join('\n');
const when = (value, fn) => (value && value.length !== 0 ? fn(value) : '');
const svg = (path) => read(path).trim();
const file = (path) => {
  if (!existsSync(new URL(path, root))) throw new Error(`content.json points to a missing file: ${path}`);
  return esc(path);
};
const away = 'target="_blank" rel="noopener"';

const sections = [
  ['About', 'about'],
  ['Experience', 'experience'],
  ['Projects', 'projects'],
  ['Contact', 'contact'],
];
const nav = sections.map(([text, id]) => `<a href="#${id}">${text}</a>`).join('');
const points = (list) => `<ul class="points">${each(list, (p) => `<li>${esc(p)}</li>`)}</ul>`;

const social = [
  ['LinkedIn', c.links.linkedin, 'linkedin'],
  ['GitHub', c.links.github, 'github'],
  ['Resume', c.links.resume, 'resume'],
];

const line = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
const roleIcons = {
  laptop: 'M5 4h14v11H5zM2 19h20M10 8l-2 1.5L10 11M14 8l2 1.5L14 11',
  pen: 'm12 3 5 9-3 6h-4l-3-6zM12 3v8M10 21h4',
  cap: 'm12 4 10 5-10 5L2 9zM6 11.5V16c3 3 9 3 12 0v-4.5M22 9v6',
};
// Text may use **bold** and [text](link).
const rich = (value) => esc(value)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');

// The photo has a see-through background, so the head can rise above the frame.
const frame = 'M120 114 420 103Q490 100 490 170V512Q490 580 424 582L90 590Q16 592 22 518L48 188Q54 118 120 114Z';
const portrait = (photo) => `<svg class="portrait" viewBox="0 30 560 620" role="img" aria-label="Photo of ${esc(c.name)}">
<defs><clipPath id="in-frame"><path d="${frame}"/><path d="M140 0h260v300H140z"/></clipPath><clipPath id="low"><path d="M0 330h560v320H0z"/></clipPath></defs>
<path d="M470 330c70 10 80 60 64 118-24 88-46 176-150 180-70 2-130-22-190-50z" fill="#c9b2f0"/>
<path d="${frame}" fill="#e0d0fb" stroke="#fff" stroke-width="7"/>
<image href="${file(photo)}" x="-52" y="0" width="630" height="599" clip-path="url(#in-frame)"/>
<path d="${frame}" fill="none" stroke="#fff" stroke-width="7" clip-path="url(#low)"/>
<path d="M452 80V58M478 84l14-20M494 98l18-10" fill="none" stroke="#6b4fb3" stroke-width="9" stroke-linecap="round"/>
</svg>`;

const tool = (t) => `<li>${
  t.icon
    ? `<img src="${file(`assets/icons/${t.icon}.svg`)}" alt="" width="34" height="34">`
    : `<span class="letters" aria-hidden="true">${esc(t.letters ?? t.name.slice(0, 2))}</span>`
}${esc(t.name)}</li>`;

const job = (j) => `<li class="job">
<p class="job-dates">${esc(j.dates)}</p>
<div class="job-body">
<h3>${esc(j.role)}</h3>
<p class="accent">${esc(j.company)}</p>
${when(j.summary, (s) => `<p class="job-summary">${esc(s)}</p>`)}
${when(j.points, points)}
${when(j.work, (w) => `<ul class="job-work">${each(w, (i) => `<li><h4>${esc(i.name)}</h4>${points(i.points)}</li>`)}</ul>`)}
</div>
</li>`;

const project = (p) => `<li class="card">
${when(p.image, () => `<div class="shot"><img src="${file(p.image)}" alt="${esc(p.imageText ?? '')}" width="1200" height="720" loading="lazy"></div>`)}
<div class="card-body">
<h3>${esc(p.name)}</h3>
<p class="accent">${esc(p.role)}</p>
<p>${esc(p.text)}</p>
${when(p.links, (l) => `<p class="card-links">${each(l, (a) => `<a href="${esc(a.url)}" ${away} aria-label="${esc(a.text)}: ${esc(p.name)}">${esc(a.text)}</a>`)}</p>`)}
</div>
</li>`;

const f = c.featuredProject;
const featured = f && `<article class="featured">
${when(f.logo, () => `<img class="featured-logo" src="${file(f.logo)}" alt="" width="150" height="150">`)}
<div class="featured-text">
<div class="featured-head">
<h3>${esc(f.name)}</h3>
${when(f.label, (l) => `<p class="pill"><svg ${line}><path d="m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16"/></svg>${esc(l)}</p>`)}
</div>
${when(f.tagline, (t) => `<p class="tagline">${esc(t)}</p>`)}
<p>${esc(f.text)}</p>
</div>
${when(f.builtWith, (b) => `<div class="built">
<h4><svg ${line}><path d="m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/></svg>Built with</h4>
<ul>${each(b, tool)}</ul>
</div>`)}
<svg class="waves" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120c60-30 110-42 170-26 50 13 80 26 110 26z"/><path d="M150 120C260 105 280 0 400 0v120z"/><path d="M250 120c60-8 80-68 150-68v68z"/></svg>
</article>`;

const degree = (e) => `<div class="degree">
<h4>${esc(e.degree)}</h4>
${when(e.honor, (h) => `<p class="accent">${esc(h)}</p>`)}
<p>${esc(e.school)}${when(e.date, (d) => `<br>${esc(d)}`)}</p>
</div>`;

const cert = (k) => `<li><img src="assets/icons/badge.svg" alt="" width="38" height="38"><div>
<h4>${esc(k.name)}</h4>
<p>${esc(k.issuer)}</p>
${when(k.url, (u) => `<a href="${esc(u)}" ${away} aria-label="View certificate: ${esc(k.name)}">View certificate</a>`)}
</div></li>`;

const html = `<!DOCTYPE html>
<!-- Made by build.mjs. Edit content.json, not this file. -->
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.name)} | ${esc(c.title)}</title>
<meta name="description" content="${esc(c.intro)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(c.name)} | ${esc(c.title)}">
<meta property="og:description" content="${esc(c.intro)}">
<meta property="og:url" content="${esc(c.siteUrl)}">
<meta property="og:image" content="${esc(c.siteUrl)}assets/art/share.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F7F4FD">
<link rel="icon" href="assets/png/Portfolio%20Logo.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&amp;family=Gabarito:wght@600;700&amp;display=swap">
<link rel="stylesheet" href="css/site.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top wrap">
<a class="brand" href="#main">${esc(c.name)}</a>
<nav class="nav" aria-label="Main">${nav}</nav>
<details class="menu">
<summary aria-label="Menu"><span></span></summary>
<nav aria-label="Main">${nav}</nav>
</details>
</header>
<main id="main">
<section class="hero"><div class="wrap">
<div class="hero-text">
<h1>${esc(c.greeting)}</h1>
<p class="hero-title">${esc(c.title)}</p>
<p class="hero-intro">${esc(c.intro)}</p>
<div class="social">${each(social, ([text, url, icon]) => `<a href="${esc(url)}" ${away} aria-label="${text}">${svg(`assets/icons/link-${icon}.svg`)}<span aria-hidden="true">${text}</span></a>`)}</div>
</div>
<div class="hero-art">${svg('assets/art/daniella.svg')}</div>
</div></section>

<section class="about" id="about"><div class="wrap"><div class="about-panel">
<div class="about-text"><h2>About me</h2>
${each(c.about.text, (p) => `<p>${rich(p)}</p>`)}
${when(c.about.roles, (r) => `<ul class="roles">${each(r, (x) => `<li><svg ${line}><path d="${roleIcons[x.icon]}"/></svg>${esc(x.name)}</li>`)}</ul>`)}
</div>
${portrait(c.about.photo)}
</div></div></section>

<section class="stack" id="stack"><div class="wrap">
<h2>Tech stack</h2>
${each(c.stack, (g) => `<div class="stack-group"><h3>${esc(g.group)}</h3><ul>${each(g.tools, tool)}</ul></div>`)}
</div></section>

<section class="experience" id="experience"><div class="wrap">
<h2>Experience</h2>
<ol>
${each(c.experience, job)}
</ol>
</div></section>

<section class="projects" id="projects"><div class="wrap">
<h2>Projects</h2>
${featured || ''}
<ul class="cards">
${each(c.projects, project)}
</ul>
</div></section>

<section class="education" id="education"><div class="wrap">
<h2>Education and certifications</h2>
<div class="edu-columns">
<div><h3>Education</h3>
${each(c.education, degree)}
</div>
<div><h3>Certifications</h3>
<ul class="certs">
${each(c.certifications, cert)}
</ul>
</div>
</div>
</div></section>
</main>

<footer class="contact" id="contact"><div class="wrap">
<h2>${esc(c.contact.heading)}</h2>
<p>${esc(c.contact.text)}</p>
<p><a class="mail" href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
<p class="contact-links">${each(social, ([text, url]) => `<a href="${esc(url)}" ${away}>${text}</a>`)}</p>
<p class="contact-name">${esc(c.name)}, ${esc(c.location)}</p>
</div></footer>
<script>
const menu = document.querySelector('.menu');
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
});
</script>
</body>
</html>
`;

writeFileSync(new URL('index.html', root), html.replace(/\n{2,}/g, '\n'));
console.log('index.html updated');
