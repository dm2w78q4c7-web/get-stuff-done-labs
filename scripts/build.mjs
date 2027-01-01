import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const apps = JSON.parse(fs.readFileSync(path.join(root, 'content/apps.json'), 'utf8'));
const domain = 'https://getstuffdonelabs.com';
const issueUrl = 'https://github.com/dm2w78q4c7-web/get-stuff-done-labs/issues';
const brand = 'Get Stuff Done Labs';
const esc = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const appPath = app => app.slug + '/index.html';
const url = (from, to) => {
  const [target, fragment] = to.split('#');
  const rel = path.posix.relative(path.posix.dirname(from), target) || path.posix.basename(target);
  return rel + (fragment ? '#' + fragment : '');
};
const canonical = page => domain + '/' + page.replace(/index\.html$/, '');
const html = [];

function makePage(page, title, description, content, section = '') {
  const link = (to, label, active = false) => '<a href="' + esc(url(page,to)) + '"' + (active ? ' aria-current="page"' : '') + '>' + esc(label) + '</a>';
  const nav = [
    ['index.html#apps', 'Apps', 'apps'],
    ['about/index.html','About','about'],
    ['faq/index.html','FAQ','faq'],
    ['support/index.html','Support','support']
  ];
  const header = '<header class="site-header"><div class="shell header-inner"><a class="brand" href="' + url(page,'index.html') + '"><img src="' + url(page,'mark.svg') + '" alt="" width="36" height="36"><span>Get Stuff Done <strong>Labs</strong></span></a><nav aria-label="Main navigation">' + nav.map(([target,label,key]) => link(target,label,section === key && (key !== 'apps' || page === 'index.html'))).join('') + '</nav></div></header>';
  const footer = '<footer class="site-footer"><div class="shell footer-inner"><div><a class="brand footer-brand" href="' + url(page,'index.html') + '"><img src="' + url(page,'mark.svg') + '" alt="" width="28" height="28"><span>Get Stuff Done <strong>Labs</strong></span></a><p>Independent apps. Built for real workflows.</p></div><nav aria-label="Footer navigation">' + [ ['index.html#apps','Apps'],['about/index.html','About'],['faq/index.html','FAQ'],['support/index.html','Support'],['privacy/index.html','Privacy'] ].map(([target,label]) => link(target,label)).join('') + '</nav><p class="copyright">© 2027 Get Stuff Done Labs</p></div></footer>';
  const out = '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n<meta name="theme-color" content="#101316">\n<title>' + esc(title) + '</title>\n<meta name="description" content="' + esc(description) + '">\n<link rel="canonical" href="' + canonical(page) + '">\n<link rel="icon" href="' + url(page,'mark.svg') + '" type="image/svg+xml">\n<link rel="stylesheet" href="' + url(page,'style.css') + '">\n</head>\n<body>\n<a class="skip-link" href="#main">Skip to content</a>\n' + header + '\n' + content + '\n' + footer + '\n</body>\n</html>\n';
  fs.mkdirSync(path.dirname(path.join(root,page)),{recursive:true});
  fs.writeFileSync(path.join(root,page), out);
  html.push(page);
}

function icon(page, app, className = 'app-icon') {
  return '<img class="' + className + '" src="' + url(page,'assets/icons/' + app.slug + '.webp') + '" width="384" height="384" alt="">';
}

function releaseState(app) {
  const listing = app.appStoreUrl;
  const qr = app.qrCode;
  if (!listing && !qr) return false;
  if (typeof listing !== 'string' || !/^https:\/\/apps\.apple\.com\/.+\/app\/.+\/id\d+(?:\?.*)?$/.test(listing)) {
    throw new Error(app.name + ': use the verified official apps.apple.com product URL.');
  }
  if (typeof qr !== 'string' || !/^assets\/qr\/[a-z0-9-]+\.(?:png|webp|svg)$/.test(qr) || !fs.existsSync(path.join(root,qr))) {
    throw new Error(app.name + ': supply the verified QR image that points to that exact App Store listing.');
  }
  return true;
}

function status(app) {
  const released = releaseState(app);
  return '<span class="status' + (released ? ' available' : '') + '"><span aria-hidden="true" class="status-dot"></span>' + (released ? 'Available now' : 'Coming soon') + '</span>';
}

function appCard(page, app) {
  return '<a class="app-card" href="' + url(page,appPath(app)) + '"><div class="app-card-top">' + icon(page,app) + '<div><h3>' + esc(app.name) + '</h3><span class="app-category">' + esc(app.category) + '</span></div></div><p>' + esc(app.short) + '</p><div class="app-card-bottom"><span class="platforms">' + esc(app.platforms) + '</span>' + status(app) + '</div><span class="card-cta">Explore ' + esc(app.name) + ' <span aria-hidden="true">↗</span></span></a>';
}

const home = 'index.html';
const featured = apps[0];
makePage(home, brand + ' | Purpose-built creative tools', 'Independent, focused photography, video and media apps for iPhone, iPad and Mac. Discover TiltLab, CompressLab, PlayLab, LookLab, FilmLab and LensLab.',
  '<main id="main"><div class="shell"><section class="home-hero"><div class="hero-copy"><p class="eyebrow">Independent apps for Apple devices</p><h1>Good tools.<br><span>More time<br class="hero-break"> to create.</span></h1><p class="lead">Purpose-built apps for photography, video and everyday media tasks. Less complexity, more control, and the freedom to get back to what you love doing.</p><div class="actions"><a class="button primary" href="#apps">Explore the apps <span aria-hidden="true">↓</span></a><a class="text-link" href="about/index.html">Our approach <span aria-hidden="true">→</span></a></div></div><a class="feature-hero" href="' + url(home,appPath(featured)) + '"><div class="featured-meta"><span class="eyebrow">First up</span>' + status(featured) + '</div><div class="featured-art">' + icon(home,featured,'feature-icon') + '</div><div class="featured-bottom"><div><h2>TiltLab</h2><p>See the world in miniature.</p></div><span class="feature-arrow" aria-hidden="true">↗</span></div></a></section><section class="apps-section" id="apps"><div class="section-heading"><div><p class="eyebrow">The collection</p><h2>Find the right tool.</h2></div><p>Each Lab solves a specific creative challenge. Explore what we’re building for your workflow.</p></div><div class="app-grid">' + apps.map(app => appCard(home,app)).join('') + '</div></section><section class="philosophy"><div><p class="eyebrow">What we believe</p><h2>Build useful things.<br>Keep them simple.</h2><a class="text-link" href="about/index.html">Get to know us <span aria-hidden="true">→</span></a></div><div class="principles"><article><h3>Focused by design</h3><p>Each app is made for a clear job, with the controls that matter and less to get in your way.</p></article><article><h3>Yours to keep</h3><p>Our purchase model is one major version at a time, with included updates and no forced upgrade.</p></article><article><h3>Made for real work</h3><p>We build and refine the tools through actual creative workflows, with on-device processing as a design priority.</p></article></div></section><div class="closing"><div><h2>Questions? We’re here to help.</h2><p>Read about availability, upgrades and feedback in the FAQ.</p></div><a class="button secondary" href="faq/index.html">Read the FAQ <span aria-hidden="true">→</span></a></div></div></main>', 'apps');

for (const app of apps) {
  const page = appPath(app);
  const available = releaseState(app);
  const support = app.support || 'support/index.html#' + app.slug;
  const privacy = app.privacy || 'privacy/index.html';
  const download = available
    ? '<div class="download"><div><a class="button primary" href="' + esc(app.appStoreUrl) + '">View on the App Store <span aria-hidden="true">↗</span></a><p>Download from the official App Store listing.</p></div><img src="' + url(page,app.qrCode) + '" alt="QR code for the same ' + esc(app.name) + ' App Store listing" width="136" height="136"></div>'
    : '<div class="actions"><span class="coming-soon"><span class="status-dot" aria-hidden="true"></span> Coming soon to the App Store</span><a class="text-link" href="' + url(page,support) + '">Support <span aria-hidden="true">→</span></a></div><p class="release-note">' + esc(app.stage) + '. Download links will appear here when the app is available.</p>';
  makePage(page, app.name + ' | ' + brand, app.short,
    '<main id="main" class="shell"><a class="back-link" href="' + url(page,'index.html#apps') + '">← All apps</a><section class="product-hero"><div><p class="eyebrow">' + esc(app.category) + ' · ' + esc(app.platforms) + '</p><h1 class="product-name">' + esc(app.name) + '</h1><h2 class="product-tagline">' + esc(app.headline) + '</h2><p class="lead">' + esc(app.description) + '</p>' + download + '</div><div class="product-art">' + icon(page,app,'product-icon') + '</div></section><section class="feature-section"><div class="section-heading"><div><p class="eyebrow">' + (available ? 'Features' : 'What we’re building') + '</p><h2>Designed for your workflow.</h2></div><p>' + (available ? 'Explore the core capabilities.' : 'A preview of the intended experience. Features may change before the public release.') + '</p></div><div class="feature-grid">' + app.features.map(([h,p]) => '<article class="feature"><h3>' + esc(h) + '</h3><p>' + esc(p) + '</p></article>').join('') + '</div><p class="compatibility-note">' + esc(app.note) + '</p></section><section class="product-help"><div><h2>Learn more or get help.</h2><p>Find support, privacy information and release questions.</p></div><div class="actions"><a class="button secondary" href="' + url(page,support) + '">' + esc(app.name) + ' support</a><a class="text-link" href="' + url(page,privacy) + '">Privacy</a><a class="text-link" href="' + url(page,'faq/index.html') + '">FAQ</a></div></section><section class="related"><h2>Explore other Labs</h2><div class="related-apps">' + apps.filter(a => a.slug !== app.slug).map(a => '<a href="' + url(page,appPath(a)) + '">' + icon(page,a) + '<span>' + esc(a.name) + '</span></a>').join('') + '</div></section></main>', 'apps');
}

const faq = [
  ['When will the apps be available?', 'The apps are in development or preparing for release. Each product page shows its current availability. When an app is published, its official App Store link and a QR code for that same listing will appear there.'],
  ['How will I buy the apps?', 'Our model is a one-time purchase for a major version, rather than a required ongoing subscription. Specific pricing and purchasing details will be announced with each release.'],
  ['What happens when a new version comes out?', 'Bug fixes and appropriate improvements within the purchased major version are included. A significant new major version may be offered as a separate, optional paid upgrade. We plan to offer existing owners a discounted upgrade where the App Store implementation allows. You do not have to upgrade to keep using your purchased version on compatible devices.'],
  ['Which devices can I use?', 'We build native apps for Apple devices, with iPhone, iPad and Mac support where it makes sense for the workflow. Check the individual app page and the official App Store listing for final device and system requirements.'],
  ['Do the apps upload my photos or videos?', 'Our design priority is to process personal media on the device and preserve original files. Each app’s final privacy policy describes its actual behavior. TiltLab’s policy is available now.'],
  ['Can I try an app before release?', 'We may offer pre-release testing through Apple TestFlight when a beta is ready. If invitations are available, we’ll share the official details. A Coming soon label is not a download or beta invitation.'],
  ['How can I report a bug or suggest a feature?', 'Visit Support for the relevant app. We welcome practical feedback, especially what you were trying to accomplish, what you expected and what happened. Avoid sending sensitive information or private media in public reports.']
];
makePage('faq/index.html','Frequently asked questions | ' + brand,'Answers about release availability, purchases, upgrades, supported Apple devices, privacy, testing and app support.',
  '<main id="main" class="shell"><section class="page-intro"><p class="eyebrow">Frequently asked questions</p><h1>Good to know.</h1><p class="lead">Answers to common questions about our apps and how we plan to make them available.</p></section><div class="faq-layout"><div class="faq-list">' + faq.map(([q,a]) => '<details><summary>' + esc(q) + '</summary><p>' + esc(a) + (q.includes('upload') ? ' <a href="../tiltlab/privacy/index.html">Read the TiltLab privacy policy.</a>' : q.includes('bug') ? ' <a href="../support/index.html">Visit Support.</a>' : '') + '</p></details>').join('') + '</div><aside class="side-panel"><h2>Looking for an app?</h2><p>Each product page tells you what the app does and whether it is available.</p><a class="text-link" href="../index.html#apps">Explore the collection →</a><hr><h2>Need help?</h2><p>Find app support and ways to share feedback.</p><a class="text-link" href="../support/index.html">Get support →</a></aside></div></main>', 'faq');

makePage('about/index.html','About | ' + brand,'Learn why Get Stuff Done Labs creates small, focused tools for real creative workflows.',
  '<main id="main" class="shell"><section class="page-intro"><p class="eyebrow">About the Labs</p><h1>Built from a real need.</h1><p class="lead">Get Stuff Done Labs starts with a simple idea: when a tool gets in your way, make a better one.</p></section><div class="article-wide"><p>Photography, video and media workflows can involve a surprising number of complicated applications. Sometimes all you need is one well-made tool that does exactly the job in front of you.</p><p>We build independently, starting with our own creative workflows and refining the tools through real use. Each Lab has a distinct purpose, while sharing an approach to design: familiar controls, focused experiences and respect for the original work.</p><section class="feature-grid"><article class="feature"><h2>Simple without being limited</h2><p>The right controls should be easy to find, powerful when you need them and out of the way when you don’t.</p></article><article class="feature"><h2>Ownership, not lock-in</h2><p>We plan to offer one-time purchases for major versions, with included fixes and optional future major upgrades.</p></article><article class="feature"><h2>Personal work stays personal</h2><p>On-device processing, native platform features and separate exports are priorities in our app designs.</p></article><article class="feature"><h2>Feedback shapes the tools</h2><p>Ideas from real users help us decide what to refine, what to add and what to leave simple.</p></article></section><div class="closing"><div><h2>Find a Lab for your workflow.</h2><p>Explore the apps we’re building.</p></div><a class="button primary" href="../index.html#apps">Explore the apps →</a></div></div></main>', 'about');

makePage('support/index.html','Support | ' + brand,'Find support resources and share feedback for Get Stuff Done Labs apps.',
  '<main id="main" class="shell"><section class="page-intro"><p class="eyebrow">Support</p><h1>Let’s get it working.</h1><p class="lead">Find help for your app or tell us how we can make it better.</p></section><div class="support-grid">' + apps.map(app => '<article class="support-card" id="' + app.slug + '"><div class="app-card-top">' + icon('support/index.html',app) + '<div><h2>' + esc(app.name) + '</h2><span class="app-category">' + esc(app.platforms) + '</span></div></div><p>' + (app.support ? 'Quick-start guidance, capture settings and common troubleshooting questions.' : 'Support and troubleshooting guidance will be expanded as this app becomes available.') + '</p><div class="actions">' + (app.support ? '<a class="text-link" href="' + url('support/index.html',app.support) + '">Read support guide →</a>' : '<a class="text-link" href="' + url('support/index.html',appPath(app)) + '">View app details →</a>') + '</div></article>').join('') + '</div><section class="contact-panel"><div><h2>Send feedback or report an issue.</h2><p>Tell us the app name, device model, system version, what you were trying to do and what happened.</p><p>GitHub reports are public and require a GitHub account. Do not post personal information, private media or passwords.</p></div><a class="button primary" href="' + issueUrl + '">Open a GitHub issue ↗</a></section><p class="muted">For release and purchase questions, see the <a href="../faq/index.html">FAQ</a>.</p></main>', 'support');

makePage('privacy/index.html','Privacy | ' + brand,'Website privacy information and app-specific privacy policies.',
  '<main id="main" class="shell"><section class="page-intro"><p class="eyebrow">Privacy</p><h1>Your work is yours.</h1><p class="lead">Find information about this website and the privacy practices of individual Get Stuff Done Labs apps.</p></section><article class="article"><h2>App privacy policies</h2><p>Each released app will have a policy that describes its actual data handling, permissions and storage. Policies for apps still in development will be added as their releases are finalized.</p><a class="policy-link" href="../tiltlab/privacy/index.html">' + icon('privacy/index.html',featured) + '<span><strong>TiltLab privacy policy</strong><span>iPhone · iPad</span></span><span aria-hidden="true">→</span></a><h2>This website</h2><p>This site uses no analytics or advertising scripts. GitHub Pages logs visitor IP addresses for security. See <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection">GitHub’s hosting notice</a>.</p><h2>Questions and feedback</h2><p>Public GitHub issues may expose your username and posts. Never include private media, passwords or other personal details. See our <a href="../support/index.html">support page</a> for information on reporting an issue.</p></article></main>');

for (const [type, description] of [['support','Learn how to capture, edit and troubleshoot TiltLab.'],['privacy','Read the TiltLab privacy policy and how TiltLab handles your media.']]) {
  const page = 'tiltlab/' + type + '/index.html';
  const original = fs.readFileSync(path.join(root,'content/tiltlab-' + type + '.html'),'utf8');
  const heading = type === 'support' ? 'Support' : 'Privacy Policy';
  makePage(page,'TiltLab ' + heading + ' | ' + brand,description,
    '<main id="main" class="shell"><a class="back-link" href="../../tiltlab/index.html">← TiltLab overview</a><article class="article original-article">' + original + '</article></main>',type === 'support' ? 'support' : '');
}
fs.writeFileSync(path.join(root,'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + html.map(p => '  <url><loc>' + canonical(p) + '</loc></url>').join('\n') + '\n</urlset>\n');
console.log('Generated ' + html.length + ' pages and sitemap.xml.');
