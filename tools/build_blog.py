#!/usr/bin/env python3
"""Builds the blog: /blog/ (hub), /blog/category/<slug>/ and /blog/<slug>/ (articles).

Add a new article:
  1. Put the article body (h2 sections with ids, p, ul, ol, tables) in tools/blog-src/<slug>.html
  2. Add one entry to POSTS below (newest first) and, if needed, a new entry to CATS
  3. Run:  python3 tools/build_blog.py
Header/footer live in tools/partials/ ({p} is replaced by the relative path to the site root).
"""
import html, json, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
BASE = 'https://mubasharshahzad26.github.io/Mubashar-Shahzad-Senior-SEO-Analyst-/'
LINKEDIN = 'https://www.linkedin.com/in/mubashar-sharif-senior-seo-analyst/'
WA = ('https://wa.me/923059158010?text=Hi%20Mubashar%2C%20I%20found%20your%20portfolio%20'
      'and%20would%20like%20to%20talk%20about%20an%20SEO%20role%20or%20project.')
AUTHOR = 'Mubashar Sharif'
ROLE = 'SEO Team Lead'
BIO = ('SEO Team Lead for eCommerce, technical and AI search. Hands-on across 35,000-product WooCommerce '
       'catalogs, multi-location local SEO and AI search visibility, and the builder of SEO Autopilot and NicheSEO PRO.')
EXPERTISE = ['Technical SEO', 'eCommerce SEO', 'AI Search (GEO/AEO)']

ICONS = {
    'ecommerce-seo': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2l2.2 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.76L19.5 8H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>',
    'technical-seo': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
    'local-seo': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.6"/></svg>',
    'ai-search': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/><circle cx="12" cy="12" r="2.4"/></svg>',
    'google-updates': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V11a6 6 0 1 1 12 0v6l1.5 2h-15L6 17ZM10 21h4"/></svg>',
    'author': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>',
}
CHECK = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 1.8 3-.2 1 2.8 2.5 1.7-.9 2.9.9 2.9-2.5 1.7-1 2.8-3-.2L12 22l-2.4-1.8-3 .2-1-2.8-2.5-1.7.9-2.9-.9-2.9 2.5-1.7 1-2.8 3 .2L12 2Zm-1.2 13.2 5-5-1.1-1.1-3.9 3.9-1.7-1.7-1.1 1.1 2.8 2.8Z"/></svg>'

# ---------------------------------------------------------------- categories
CATS = [
    dict(slug='ecommerce-seo', name='eCommerce SEO', dark=False,
         short='Catalog-scale indexation, thin product pages and Core Web Vitals for WooCommerce stores, written from the SMK Store and Michigan Sports Outdoor work.',
         title='eCommerce SEO Blog: WooCommerce Indexation and Product Pages',
         meta='eCommerce SEO articles from live WooCommerce projects: de-indexed catalogs, thin product pages, Core Web Vitals and honest measurement.',
         intro=['Large catalogs fail in predictable ways. Imported product pages are thin, sitemaps carry pages that should not exist, and mobile speed drops. The articles here cover the order I fix those problems in and how I measure whether the work moved organic traffic.',
                'Everything comes from two US WooCommerce stores where I was the sole SEO owner. Numbers carry their source and date window.'],
         links=[('eCommerce SEO service', 'services/ecommerce-seo/'), ('eCommerce SEO strategy', 'seo-strategy/ecommerce-seo/'),
                ('SMK Store case study', 'case-studies/smk-store/'), ('Michigan Sports Outdoor case study', 'case-studies/michigan-sports-outdoor/')]),
    dict(slug='technical-seo', name='Technical SEO & Leadership', dark=False,
         short='Audits that engineers act on: rendering fixes, CMS specs, team alignment and reports executives trust.',
         title='Technical SEO Blog: Audits, Developer Handoffs and Reporting',
         meta='Technical SEO and leadership articles: developer-ready audit tickets, CSR to SSR fixes, CMS specs and honest executive reporting.',
         intro=['An audit that sits in a slide deck fixes nothing. These articles show how I turn crawl data into developer-ready tickets, get priorities signed off, and report results without inflating small numbers.'],
         links=[('Technical SEO service', 'services/technical-seo/'), ('Technical SEO strategy', 'seo-strategy/technical-seo/'),
                ('Work samples', 'work-samples/'), ('How I work', 'approach/')]),
    dict(slug='local-seo', name='Local SEO & Maps', dark=False,
         short='Google Business Profile, directory citations and city landing pages for multi-location service businesses.',
         title='Local SEO Blog: Multi-Location and Google Business Profile',
         meta='Local SEO articles from multi-location projects: NAP clean-up, one keyword map per city URL, Google Business Profile and LocalBusiness schema.',
         intro=['Multi-city service companies usually lose calls to small inconsistencies: directory phone numbers that disagree, city pages that compete with each other, and Business Profile categories that do not match the page they link to.'],
         links=[('Local SEO service', 'services/local-seo/'), ('Local SEO strategy', 'seo-strategy/local-seo/'),
                ('Mammoth Roofing case study', 'case-studies/mammoth-roofing/'), ('SEO expert in Texas', 'seo-expert/usa/texas/')]),
    dict(slug='ai-search', name='AI Search (GEO & AEO)', dark=False,
         short='Getting cited in Google AI Overviews and AI assistants: answer-first pages, entity data and crawlable HTML.',
         title='AI Search Blog: GEO, AEO and Google AI Overviews',
         meta='AI search articles: GEO, AEO and LLM SEO as one workstream, Google AI Overview citations, llms.txt and server-rendered HTML.',
         intro=['GEO, AEO and LLM SEO are often sold as three separate services. In practice they are one set of page-level habits: a clear entity per page, a direct answer first, clean comparison data and HTML that crawlers can read without running JavaScript.'],
         links=[('AI visibility strategy', 'seo-strategy/ai-visibility/'), ('AI SEO checklist', 'ai-seo-checklist/'),
                ('Remit Choice case study', 'case-studies/remit-choice/'), ('SEO Autopilot', 'seo-autopilot/')]),
    dict(slug='google-updates', name='Google Updates & SEO News', dark=True,
         short='Google core and spam updates as they are confirmed, with the dates from Google\'s own dashboard and what I check when traffic moves.',
         title='Google Algorithm Updates and SEO News (Latest, 2026)',
         meta='Latest Google algorithm updates and SEO news: confirmed 2026 core and spam update dates, rollout status and how to check a traffic change.',
         intro=['Google posts confirmed ranking updates on its Search Status Dashboard. This section tracks them with dates taken from that dashboard, and explains how to tell an update from a site problem.'],
         links=[('SEO strategy', 'seo-strategy/'), ('How I work', 'approach/'), ('Technical SEO strategy', 'seo-strategy/technical-seo/')]),
]
CAT = {c['slug']: c for c in CATS}

# ---------------------------------------------------------------- posts (newest first)
POSTS = [
    dict(slug='google-algorithm-updates', cat='google-updates', cover='cover-updates.webp',
         title='Google Algorithm Updates 2026: Timeline and Status',
         seo_title='Google Algorithm Updates 2026: Timeline & Status',
         desc='Every confirmed Google ranking update of 2026 with dashboard dates, the December core update status, and how to check a traffic change.',
         excerpt='Every confirmed 2026 core, spam and Discover update with dates from Google\'s dashboard, where the December core update stands, and the order I check a traffic change in.',
         lede='Google has confirmed three core updates, four spam updates and one Discover update in 2026, and has announced a fourth core update for December. Here are the dates, the current status and how I tell an update from a site problem.',
         keywords=['google algorithm update', 'core update', 'spam update', 'discover update', 'december 2026 core update', 'search status dashboard', 'traffic drop', 'ranking drop', 'search console', 'seo news'],
         cites=['https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history', 'https://developers.google.com/search/docs/appearance/core-updates'],
         published='2026-12-05', updated='2026-12-05', updated_label='5 Dec 2026',
         faq=[('What is a Google core update?', 'A core update is a broad change to Google\'s ranking systems rather than an action against specific sites. Google advises waiting until the rollout has finished, and then about a week, before analysing Search Console data.'),
              ('Has the December 2026 core update started?', 'As of 5 December 2026 it has been announced but not started. Google pre-announced it on 24 November, says it is scheduled for December and will post the start on the Search Status Dashboard on the day it begins.'),
              ('Where do I see when an update is live?', 'On the Google Search Status Dashboard ranking history. Google also lists the dashboard, the Search Central blog and the documentation changelog as places it announces ranking changes.'),
              ('How do I know if an update caused my traffic drop?', 'Match the date of the drop to the dashboard dates, wait until the rollout ends, then compare equal windows split by brand and non-brand queries and by page type. Rule out your own releases, plugin updates and indexing changes for the same dates.'),
              ('Is a core update a penalty?', 'No. A core update reassesses relevance and quality across the index, so a page can lose ground because other pages improved. Manual actions are separate and appear in the Manual Actions report in Search Console.')]),
    dict(slug='ecommerce-indexation-scale-playbook', cat='ecommerce-seo', cover='cover-ecommerce.webp',
         title='Fix Thin Product Pages on a 35,000-SKU WooCommerce Store',
         seo_title='Fix Thin Product Pages: 35,000-SKU WooCommerce Guide',
         desc='How I took a 35,000-SKU WooCommerce store from 4K to 12.2K indexed URLs: fix speed and crawl waste first, gate copy on real data, prove the lift.',
         excerpt='Why catalog imports lose indexation, how pre-write product checks and quality scoring prevent empty pages, and how touched and untouched cohorts prove the lift.',
         lede='Large catalog imports almost always suffer the same failure: two-line manufacturer blurbs, missing RankMath titles and metas, out-of-stock zombie URLs and 10+ second mobile LCP. Here is the technical-first sequence I used as sole SEO owner of two US WooCommerce stores, built so thousands of product pages improve without tripping Google\'s scaled content abuse policy.',
         keywords=['woocommerce seo', 'thin content', 'product pages', 'indexation', 'crawled currently not indexed', 'discovered currently not indexed', 'sitemap', 'crawl budget', 'core web vitals', 'cwv', 'lcp', 'out of stock', 'scaled content abuse', 'product schema', 'rankmath', 'ecommerce seo', 'large catalog', 'smk store', 'michigan sports outdoor'],
         published='2026-12-01', updated='2026-12-05', updated_label='5 Dec 2026',
         faq=[('Why do large WooCommerce catalogs get de-indexed?', 'Importing 30,000+ SKUs from supplier feeds creates thousands of thin product pages at once, with no unique context, clean specs tables or canonical rules. Search Console\'s "Crawled - currently not indexed" and "Discovered - currently not indexed" buckets then grow.'),
              ('What should be fixed before scaling product content?', 'Crawl hygiene and speed come first: out-of-stock indexing rules, sitemap bloat and Core Web Vitals. Generating content on top of broken crawl hygiene wastes crawl budget on pages Google already refuses to keep.'),
              ('How do you prove product-page work moved organic traffic?', 'Compare touched products against comparable untouched ones over clean 28-day Search Console windows, and set up GA4 organic revenue tracking on day one so attribution does not rely on blended sales.'),
              ('How do you handle out-of-stock products for SEO?', 'Keep temporarily out-of-stock pages live with accurate availability schema, 301 discontinued products to the closest replacement or category, and return a 410 or 404 when there is no replacement, removing those URLs from the sitemap.'),
              ('Does AI-generated product content break Google\'s spam policy?', 'Not by itself. Google\'s scaled content abuse policy targets mass-produced pages made mainly to manipulate rankings, whatever the tool. Pages built from verified SKU data that help shoppers are judged like any other page.')]),
    dict(slug='local-seo-multi-location-gbp-playbook', cat='local-seo', cover='cover-local.webp',
         title='Multi-Location Local SEO: From 18 to 41 Monthly Calls',
         seo_title='Multi-Location Local SEO: Google Business Profile Guide',
         desc='Multi-location local SEO from Mammoth Roofing in Texas: fix NAP errors, map one URL to each Business Profile, and grow monthly calls from 18 to 41.',
         excerpt='The audit sequence for multi-city service brands: directory NAP cleanup, one keyword map per city URL, and LocalBusiness schema.',
         lede='Multi-city service companies rarely fail from lack of effort. They leak calls because directory phone numbers disagree, city landing pages cannibalize each other and Business Profile categories do not match landing page URLs. Here is how we grew four Google Business Profiles from 18 to 41 monthly calls (+128%) across 4 Texas markets.',
         keywords=['local seo', 'google business profile', 'gbp', 'nap', 'citations', 'directory listings', 'map pack', 'multi-location', 'city pages', 'localbusiness schema', 'reviews', 'mammoth roofing', 'texas', 'service area business', 'roofing seo'],
         published='2026-12-01', updated='2026-12-05', updated_label='5 Dec 2026',
         faq=[('How do directory NAP mismatches hurt local rankings?', 'Conflicting phone numbers and business names across aggregators make listings inconsistent. On Mammoth Roofing, a Semrush Local scan flagged 31 of 43 directories as needing fixes despite a 4.9-star rating across 333 reviews.'),
              ('Should every location link to its own page?', 'Yes. Each Business Profile should link to one canonical city URL, with its primary category matched to that page\'s H1, LocalBusiness JSON-LD and service sections, rather than sending all branches to the homepage.'),
              ('What results did the Mammoth Roofing work show?', 'Search Console impressions rose from 16.9K to 45.2K (+167% in 28 days) after crawl-waste clean-up and URL-to-keyword mapping, and combined monthly calls across four profiles went from 18 to 41 (+128%). The call counts are a small base, so I treat them as direction.'),
              ('What is NAP in local SEO?', 'NAP means name, address and phone number. Keeping it identical across your website, Google Business Profile and directories removes contradictions that make listings harder to trust for both search engines and customers.'),
              ('Do I need a separate page for each city?', 'Yes, if you have a real presence or service area there. Each city page needs unique local proof such as neighbourhoods served, project photos and reviews, otherwise it becomes a thin doorway page.')]),
    dict(slug='ai-search-geo-aeo-citations-guide', cat='ai-search', cover='cover-ai.webp',
         title='GEO and AEO: How to Earn Citations in AI Overviews',
         seo_title='GEO & AEO Guide: Get Cited in Google AI Overviews',
         desc='GEO, AEO and LLM SEO as one workstream: answer-first pages, clean schema and server-rendered HTML that earned a Google AI Overview citation.',
         excerpt='Why AEO, GEO and LLM SEO work best as one workflow: answer-first formatting, entity comparison tables, corridor architecture and a valid llms.txt.',
         lede='Too many teams treat AEO, GEO and LLM SEO as three buzzword silos. In real commercial SERPs they are one disciplined architecture: one clear entity per page, a direct answer-first structure, clean comparison data and crawlable technical foundations that earn AI citations alongside #1 rankings.',
         keywords=['geo', 'aeo', 'llm seo', 'ai overviews', 'ai search', 'chatgpt search', 'gemini', 'perplexity', 'llms.txt', 'structured data', 'schema markup', 'server-side rendering', 'ssr', 'csr', 'entity seo', 'remit choice', 'ai citations', 'answer engine optimization', 'generative engine optimization'],
         published='2026-12-01', updated='2026-12-05', updated_label='5 Dec 2026',
         faq=[('What is the difference between AEO, GEO and LLM SEO?', 'AEO puts a direct, factual answer in the opening lines with tables and FAQs. GEO structures claims and entity relationships so AI Overviews, Gemini and ChatGPT Search can cite a brand safely. LLM SEO keeps the HTML clean, semantic and readable without client-side hydration.'),
              ('Why does server-side rendering matter for AI search?', 'AI crawlers and many LLM bots do not reliably execute heavy JavaScript. At AdsCarry, moving from client-side to server-side rendering fixed untitled SERP listings and dropped mobile LCP from 16.8s to 3.5s.'),
              ('What should a commercial page pass in 2026?', 'The raw HTML should contain the H1, answer block, specs table and FAQ without JavaScript. Each paragraph should carry one unambiguous claim, comparisons should be real HTML tables, and the site should ship valid JSON-LD that matches the visible content.'),
              ('Is there special markup to appear in Google AI Overviews?', 'No. Google says the same fundamentals apply: the page must be indexed, eligible to show a snippet and genuinely helpful. Structured data and clear formatting reduce ambiguity but do not guarantee a citation.'),
              ('Does llms.txt improve AI visibility?', 'No major search engine has confirmed it as a ranking or citation signal. I publish one because it is cheap and forces a decision about the key pages, but it never replaces crawlable, well-structured pages.')]),
    dict(slug='technical-seo-audit-to-ceo-signoff', cat='technical-seo', cover='cover-technical.webp',
         title='From Screaming Frog Crawl to CEO Sign-Off',
         seo_title='Technical SEO Audit to CEO Sign-Off: A Lead\'s Guide',
         desc='How an SEO Team Lead turns a Screaming Frog crawl into developer-ready tickets, CSR-to-SSR fixes, a CEO-approved roadmap and honest reports.',
         excerpt='Lessons from moving client-side apps to server-side rendering, putting SEO fields into Sanity CMS, and writing honest executive reports.',
         lede='An audit sitting in a slide deck fixes zero rankings. Across teams of 4 to 8, Next.js engineers, UI/UX designers and founders only back SEO when issues are prioritized by revenue impact and handed over with developer-ready specs. This is how I fix rendering bugs and report real outcomes.',
         keywords=['technical seo', 'seo audit', 'screaming frog', 'csr to ssr', 'rendering', 'javascript seo', 'sanity cms', 'next.js', 'developer tickets', 'seo roadmap', 'seo reporting', 'looker studio', 'executive reporting', 'migration', 'launch qa', 'adscarry'],
         published='2026-12-01', updated='2026-12-05', updated_label='5 Dec 2026',
         faq=[('What should a developer-ready SEO ticket contain?', 'The exact affected URLs and status codes, a root-cause diagnosis, the requested change, and acceptance criteria such as a curl check, so engineers can act on it without a follow-up meeting.'),
              ('How do you get executive sign-off on an audit?', 'Present a three-tier priority roadmap that separates Week 1 high-severity crawl blockers from longer-term work, so the CEO approves a sequence rather than a long list of warnings.'),
              ('How should SEO results be reported honestly?', 'Name the source and date window, flag small baselines as direction rather than proof, and automate recurring visibility so weekly reports focus on actions shipped and next week\'s blockers.'),
              ('How do I check whether a page depends on client-side rendering?', 'Compare view-source or a curl response with the rendered page. If the title, H1 or main content only appear after JavaScript runs, the page is client-rendered. Search Console URL Inspection shows what Google rendered.'),
              ('What SEO fields should a CMS include?', 'SEO title and meta description, canonical URL, Open Graph fields, robots controls, structured data fields and slug rules, with sensible defaults so editors cannot publish a page without them.')]),
]
PERSON_ID = BASE + '#person'
WEBSITE_ID = BASE + '#website'
for p in POSTS:
    p['body'] = open(os.path.join(ROOT, 'tools', 'blog-src', p['slug'] + '.html'), encoding='utf-8').read()
    txt = html.unescape(re.sub(r'<[^>]+>', ' ', p['body']))
    p['words'] = len(txt.split())
    p['read'] = max(1, round(p['words'] / 220))
    p['heads'] = [html.unescape(re.sub(r'<[^>]+>', '', h)) for _, h in re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', p['body'], re.S)]

E = html.escape
HEADER = open(os.path.join(ROOT, 'tools', 'partials', 'header.html'), encoding='utf-8').read()
FOOTER = open(os.path.join(ROOT, 'tools', 'partials', 'footer.html'), encoding='utf-8').read()


def pre(depth): return '../' * depth
def cat_posts(slug): return [p for p in POSTS if p['cat'] == slug]
def post_url(p): return f"{BASE}blog/{p['slug']}/"
def cat_url(c): return f"{BASE}blog/category/{c['slug']}/"


def tt(t):
    """Title tag: add the brand only when the whole title stays within ~60 characters."""
    full = f"{t} | {AUTHOR}"
    return full if len(full) <= 60 else t


FEED = BASE + 'blog/feed.xml'


def head(depth, title, desc, canon, og_image, og_type='website', ld=None, extra='', og_alt=''):
    p = pre(depth)
    ld_html = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False, separators=(",", ":"))}</script>\n' for x in (ld or []))
    alt = E(og_alt or title)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1.0" name="viewport"/>
<title>{E(title)}</title>
<meta content="{E(desc)}" name="description"/>
<meta content="{AUTHOR}" name="author"/>
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"/>
<link href="{canon}" rel="canonical"/>
<link rel="alternate" hreflang="en" href="{canon}"/><link rel="alternate" hreflang="x-default" href="{canon}"/>
<link rel="alternate" type="application/rss+xml" title="{AUTHOR} SEO Blog" href="{FEED}"/>
<meta property="og:type" content="{og_type}"/><meta property="og:url" content="{canon}"/><meta property="og:site_name" content="{AUTHOR} | {ROLE}"/><meta property="og:locale" content="en_US"/>
<meta property="og:title" content="{E(title)}"/><meta property="og:description" content="{E(desc)}"/>
<meta property="og:image" content="{og_image}"/><meta property="og:image:secure_url" content="{og_image}"/><meta property="og:image:type" content="image/webp"/><meta property="og:image:width" content="1200"/><meta property="og:image:height" content="630"/><meta property="og:image:alt" content="{alt}"/>
<meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="{E(title)}"/><meta name="twitter:description" content="{E(desc)}"/>
<meta name="twitter:image" content="{og_image}"/><meta name="twitter:image:alt" content="{alt}"/>
{extra}{ld_html}<link rel="icon" href="{p}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{p}favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="{p}favicon-16.png" sizes="16x16" type="image/png">
<link rel="shortcut icon" href="{p}favicon.ico">
<link rel="apple-touch-icon" href="{p}apple-touch-icon.png">
<link rel="manifest" href="{p}site.webmanifest">
<meta name="theme-color" content="#204ECF">
<link rel="preload" href="{p}assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{p}assets/fonts/figtree-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{p}assets/overlay.css?v=20261205">
<link rel="stylesheet" href="{p}assets/toptal-theme.css?v=20261205">
<link rel="stylesheet" href="{p}assets/nav-dd.css?v=20261205">
<link rel="stylesheet" href="{p}assets/toptal-ui.css?v=20261205b">
<link rel="stylesheet" href="{p}css/blog.css?v=20261205">
<script src="{p}assets/toptal-ui.js?v=20261205" defer></script>
</head>
<body class="tb">
<a class="tb-skip" href="#main">Skip to content</a>
'''


def shell_top(depth): return HEADER.replace('{p}', pre(depth))
def shell_bottom(depth):
    p = pre(depth)
    return (FOOTER.replace('{p}', p) +
            f'\n<script src="{p}js/blog.js?v=20261205" defer></script>\n<script src="{p}assets/consent.js?v=20261205" defer></script>\n</body>\n</html>\n')


def author_mini(depth):
    return (f'<div class="tb-au"><img src="{pre(depth)}assets/images/avatar-192.webp" width="40" height="40" alt="" loading="lazy">'
            f'<div><b>By {AUTHOR}</b><span class="tb-ver">{CHECK}{ROLE}</span>'
            f'<span>Hands-on SEO lead, eCommerce, technical and AI search.</span></div></div>')


def card(p, depth, search=True):
    c = CAT[p['cat']]
    pr = pre(depth)
    s = ' '.join([p['title'], p['seo_title'], p['excerpt'], c['name'], p['desc'], p['lede'], ' '.join(p['keywords']),
                  ' '.join(p['heads']), ' '.join(q for q, _ in p['faq'])]).lower()
    da = f' data-title="{E(p["title"].lower())}" data-keys="{E(" ".join(p["keywords"]).lower())}" data-search="{E(s)}"' if search else ''
    return f'''<article class="tb-card"{da}>
<a class="tb-cover" href="{pr}blog/{p['slug']}/" tabindex="-1" aria-hidden="true"><img src="{pr}assets/images/blog/{p['cover']}" width="1200" height="630" loading="lazy" decoding="async" alt="{E(c['name'])} article cover: {E(p['seo_title'])}"></a>
<div class="tb-body">
<p class="tb-crumb">SEO <span aria-hidden="true">›</span> <a href="{pr}blog/category/{c['slug']}/">{E(c['name'])}</a></p>
<h2><a href="{pr}blog/{p['slug']}/">{E(p['title'])}</a></h2>
<p class="tb-ex">{E(p['excerpt'])}</p>
<p class="tb-read">{p['read']}-MINUTE READ</p>
{author_mini(depth)}
</div></article>'''


def spotlight(depth, hid=''):
    pr = pre(depth)
    chips = ''.join(f'<li>{E(x)}</li>' for x in EXPERTISE)
    idattr = f' id="{hid}"' if hid else ''
    return f'''<aside class="tb-spot"{idattr} aria-label="About the author">
<small>Author</small>
<img src="{pr}assets/mubashar-sharif-portrait.webp" width="560" height="700" alt="{AUTHOR}, {ROLE}" loading="lazy" decoding="async">
<h3>{AUTHOR}</h3>
<span class="tb-ver">{CHECK}{ROLE}, 4+ years</span>
<p>Writes every article here from live client work: WooCommerce catalogs, multi-location local SEO and AI search.</p>
<ul class="tb-chips">{chips}</ul>
<a class="tb-btn blue" href="{pr}cv/">View web CV</a>
</aside>'''


def band(depth):
    return f'''<section class="tb-band" data-band><div class="tb-wrap"><h2>SEO articles and Google update notes, written from live projects.</h2>
<div class="tb-band-btns"><a class="tb-btn green" href="{LINKEDIN}" rel="noopener" target="_blank">Connect on LinkedIn</a><a class="tb-btn ghost" href="{WA}" target="_blank" rel="noopener">Hire me</a></div></div></section>'''


def blog_ld(depth_unused=None):
    return {"@context": "https://schema.org", "@type": "Blog", "@id": BASE + 'blog/#blog', "name": f"{AUTHOR} SEO Blog", "url": BASE + 'blog/',
            "inLanguage": "en", "isPartOf": {"@id": WEBSITE_ID},
            "description": "SEO articles from live eCommerce, local and technical SEO projects, plus Google algorithm update tracking.",
            "author": {"@type": "Person", "@id": PERSON_ID, "name": AUTHOR, "sameAs": [LINKEDIN]},
            "publisher": {"@type": "Person", "@id": PERSON_ID, "name": AUTHOR},
            "blogPost": [{"@type": "BlogPosting", "headline": p['title'], "url": post_url(p), "datePublished": p['published'],
                          "dateModified": p['updated'], "image": BASE + 'assets/images/blog/' + p['cover']} for p in POSTS]}


def breadcrumb_ld(items):
    return {"@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(items)]}


# ---------------------------------------------------------------- hub
def build_hub():
    d = 1
    pr = pre(d)
    tiles = ''
    for c in CATS:
        n = len(cat_posts(c['slug']))
        tiles += (f'<a class="tb-cat{" dark" if c["dark"] else ""}" href="{pr}blog/category/{c["slug"]}/">{ICONS[c["slug"]]}'
                  f'<h3>{E(c["name"])}</h3><p>{E(c["short"])}</p><span class="tb-n">{n} article{"s" if n != 1 else ""}</span></a>')
    tiles += (f'<a class="tb-cat dark" href="{pr}cv/">{ICONS["author"]}<h3>About the author</h3>'
              f'<p>{AUTHOR}, {ROLE}. Read the web CV, then see the case studies behind these articles.</p><span class="tb-n">Web CV</span></a>')
    cards = ''.join(card(p, d) for p in POSTS)
    total = len(POSTS)
    ld = [blog_ld(), breadcrumb_ld([('Home', BASE), ('Blog', BASE + 'blog/')])]
    out = head(d, 'SEO Blog: eCommerce, Technical, Local & AI Search',
               'An SEO blog written from live projects: eCommerce indexation, technical audits, local SEO, AI search (GEO/AEO) and confirmed Google algorithm updates.',
               BASE + 'blog/', BASE + 'assets/images/blog/cover-ecommerce.webp', ld=ld, og_alt='Mubashar Sharif SEO blog cover')
    out += shell_top(d)
    out += f'''
<main id="main">
<section class="tb-hero"><div class="tb-wrap tb-hero-grid">
<div>
<h1>SEO Blog</h1>
<p>The SEO blog for store owners, founders and hiring managers: indexation, technical audits, local SEO, AI search and Google algorithm updates. Every article comes from live Search Console, WooCommerce or Business Profile work, with the numbers and caveats stated.</p>
<div class="tb-stat"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14v16H5zM9 9h6M9 13h6M9 17h3"/></svg>{total} ARTICLES · UPDATED DEC 2026</div>
<form class="tb-search" role="search" action="#" autocomplete="off"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="tb-q" type="search" aria-label="Search articles" placeholder="What are you looking for?"><button class="tb-clear" id="tb-clear" type="button" hidden>Clear</button></form>
<p class="tb-live" id="tb-live" hidden><span id="tb-live-t"></span> <a href="#tb-results" id="tb-live-a">See results</a></p>
</div>
<div class="tb-built"><h2>Built by me</h2><div class="tb-built-row">
<a href="{pr}seo-autopilot/"><b>SEO Autopilot</b><span>Automated product-page SEO for large WooCommerce catalogs.</span></a>
<a href="{pr}nicheseo-pro/"><b>NicheSEO PRO</b><span>Store audits, Search Console prioritisation and fixes.</span></a>
</div></div>
</div></section>

<section class="tb-cats" id="tb-cats"><div class="tb-wrap">
<div class="tb-cat-grid">{tiles}</div>
<div class="tb-latest"><p><b>Latest in SEO:</b> Google announced the December 2026 core update on 24 November. As of 5 December it has not started rolling out.</p><a href="{pr}blog/google-algorithm-updates/">Read the 2026 update timeline</a></div>
</div></section>

{band(d)}

<section class="tb-main" id="tb-results"><div class="tb-wrap">
<p class="tb-count" id="tb-count" aria-live="polite">Showing {total} of {total} articles</p>
<div class="tb-grid">
{cards}
{spotlight(d, 'tb-spot')}
</div>
<div class="tb-empty" id="tb-empty" hidden><p>No articles match <strong></strong>.</p><div class="tb-sugg" aria-label="Try one of these topics"><button type="button" data-q="indexation">indexation</button><button type="button" data-q="local seo">local seo</button><button type="button" data-q="ai overviews">ai overviews</button><button type="button" data-q="core update">core update</button><button type="button" data-q="technical audit">technical audit</button></div><button class="tb-btn blue" type="button" id="tb-reset">Show all articles</button></div>
</div></section>
</main>
'''
    out += shell_bottom(d)
    write('blog/index.html', out)


# ---------------------------------------------------------------- category
def build_category(c):
    d = 3
    pr = pre(d)
    posts = cat_posts(c['slug'])
    cur = ' aria-current="page"'
    pills = f'<a href="{pr}blog/">All topics</a>' + ''.join(
        '<a href="%sblog/category/%s/"%s>%s</a>' % (pr, x['slug'], cur if x['slug'] == c['slug'] else '', E(x['name'])) for x in CATS)
    others = [p for p in POSTS if p['cat'] != c['slug']][:3]
    intro = ''.join(f'<p>{E(t)}</p>' for t in c['intro'])
    links = ''.join(f'<li><a href="{pr}{u}">{E(t)}</a></li>' for t, u in c['links'])
    more = ''.join(card(p, d, search=False) for p in others)
    cards = ''.join(card(p, d, search=False) for p in posts)
    ld = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": c['title'], "url": cat_url(c), "description": c['meta'],
           "inLanguage": "en", "isPartOf": {"@type": "Blog", "@id": BASE + 'blog/#blog', "name": f"{AUTHOR} SEO Blog", "url": BASE + 'blog/'},
           "hasPart": [{"@type": "BlogPosting", "headline": p['title'], "url": post_url(p)} for p in posts]},
          breadcrumb_ld([('Home', BASE), ('Blog', BASE + 'blog/'), (c['name'], cat_url(c))])]
    out = head(d, tt(c['title']), c['meta'], cat_url(c), BASE + 'assets/images/blog/' + posts[0]['cover'], ld=ld, og_alt=f"{c['name']} articles by {AUTHOR}")
    out += shell_top(d)
    out += f'''
<main id="main">
<section class="tb-chero"><div class="tb-wrap">
<p class="tb-crumbs"><a href="{pr}index.html">Home</a> › <a href="{pr}blog/">Blog</a> › {E(c['name'])}</p>
<h1>{E(c['name'])} Blog</h1>
<p>{E(c['short'])}</p>
<p class="tb-vet">Every article is written by {AUTHOR} from live project work. Dates and sources are stated in each article.</p>
</div></section>
<nav class="tb-wrap tb-pills" aria-label="Blog topics">{pills}</nav>
<section class="tb-main"><div class="tb-wrap"><div class="tb-cgrid">
{cards}
<aside class="tb-navycard"><h3>Hiring an SEO lead?</h3><p>Open to SEO Team Lead and manager roles, and to SEO projects on US, UK and UAE hours.</p><a class="tb-btn green" href="{WA}" target="_blank" rel="noopener">Hire me</a></aside>
{spotlight(d)}
</div></div></section>
<section class="tb-about"><div class="tb-wrap"><div class="tb-prose">
<h2>About {E(c['name'])}</h2>
{intro}
<ul class="tb-links">{links}</ul>
</div></div></section>
<section class="tb-more"><div class="tb-wrap"><h2>More from the blog</h2><div class="tb-grid">{more}</div></div></section>
</main>
{band(d)}
'''
    out += shell_bottom(d)
    write(f'blog/category/{c["slug"]}/index.html', out)


# ---------------------------------------------------------------- article
def toc_items(body):
    return re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body, re.S)


def fix_body(p):
    # content links in sources already use ../../ (article depth 2); nothing to rewrite
    return p['body']


def build_post(p):
    d = 2
    pr = pre(d)
    c = CAT[p['cat']]
    url = post_url(p)
    toc = ''.join(f'<li><a href="#{i}">{t}</a></li>' for i, t in toc_items(p['body']))
    faq_html = ''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in p['faq'])
    trend = ''.join(
        f'<li><small>{E(CAT[x["cat"]]["name"])}</small><a href="{pr}blog/{x["slug"]}/">{E(x["seo_title"])}</a></li>'
        for x in POSTS if x['slug'] != p['slug'])
    nxt = [x for x in POSTS if x['slug'] != p['slug']]
    # prefer other categories first, keep order
    nxt = ''.join(card(x, d, search=False) for x in nxt[:3])
    chips = ''.join(f'<li>{E(x)}</li>' for x in EXPERTISE)
    share_u = url
    img = {"@type": "ImageObject", "url": BASE + 'assets/images/blog/' + p['cover'], "width": 1200, "height": 630}
    article = {"@type": "BlogPosting", "@id": url + '#article', "headline": p['title'], "alternativeHeadline": p['seo_title'],
               "description": p['desc'], "image": img, "thumbnailUrl": img['url'],
               "datePublished": p['published'], "dateModified": p['updated'], "inLanguage": "en", "isAccessibleForFree": True,
               "mainEntityOfPage": {"@type": "WebPage", "@id": url}, "url": url,
               "articleSection": c['name'], "keywords": ', '.join(p['keywords']), "wordCount": p['words'],
               "timeRequired": f"PT{p['read']}M",
               "author": {"@type": "Person", "@id": PERSON_ID, "name": AUTHOR, "jobTitle": ROLE, "url": BASE, "sameAs": [LINKEDIN]},
               "publisher": {"@type": "Person", "@id": PERSON_ID, "name": AUTHOR, "url": BASE},
               "isPartOf": {"@type": "Blog", "@id": BASE + 'blog/#blog', "name": f"{AUTHOR} SEO Blog", "url": BASE + 'blog/'},
               "about": [{"@type": "Thing", "name": k} for k in p['keywords'][:3]],
               "speakable": {"@type": "SpeakableSpecification", "cssSelector": [".tb-ahero h1", ".art-tldr"]}}
    if p.get('cites'):
        article['citation'] = p['cites']
    ld = [article,
          {"@context": "https://schema.org", "@type": "WebPage", "@id": url, "url": url, "name": p['seo_title'], "description": p['desc'],
           "inLanguage": "en", "isPartOf": {"@id": WEBSITE_ID}, "primaryImageOfPage": img, "breadcrumb": {"@id": url + '#breadcrumb'}},
          dict(breadcrumb_ld([('Home', BASE), ('Blog', BASE + 'blog/'), (c['name'], cat_url(c)), (p['title'], url)]), **{"@id": url + '#breadcrumb'}),
          {"@context": "https://schema.org", "@type": "FAQPage", "@id": url + '#faq',
           "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in p['faq']]}]
    for x in ld:
        x.setdefault("@context", "https://schema.org")
    extra = (f'<meta property="article:published_time" content="{p["published"]}"/><meta property="article:modified_time" content="{p["updated"]}"/>'
             f'<meta property="article:author" content="{AUTHOR}"/><meta property="article:section" content="{E(c["name"])}"/>'
             + ''.join(f'<meta property="article:tag" content="{E(k)}"/>' for k in p['keywords'][:6]) + '\n')
    out = head(d, tt(p['seo_title']), p['desc'], url, BASE + 'assets/images/blog/' + p['cover'], og_type='article', ld=ld, extra=extra,
               og_alt=f"{c['name']} article cover: {p['title']}")
    out += shell_top(d)
    out += f'''
<main id="main">
<section class="tb-ahero"><div class="tb-wrap tb-ahero-grid">
<div>
<nav class="tb-acrumbs" aria-label="Breadcrumb"><a href="{pr}index.html">Home</a> › <a href="{pr}blog/">Blog</a> › <a href="{pr}blog/category/{c['slug']}/">{E(c['name'])}</a></nav>
<p class="tb-meta"><a href="{pr}blog/category/{c['slug']}/">{E(c['name'].upper())}</a> &nbsp;·&nbsp; {p['read']}-MINUTE READ</p>
<h1>{E(p['title'])}</h1>
<p class="tb-lede">{E(p['lede'])}</p>
<p class="tb-upd">Last updated: <time datetime="{p['updated']}">{p['updated_label']}</time></p>
</div>
<figure><img src="{pr}assets/images/blog/{p['cover']}" width="1200" height="630" alt="{E(c['name'])} article cover: {E(p['seo_title'])}" decoding="async" fetchpriority="high"></figure>
</div></section>

<section class="tb-authors"><div class="tb-wrap"><small>Author</small>
<div class="tb-acard"><div class="ph"><img src="{pr}assets/mubashar-sharif-portrait.webp" width="560" height="700" alt="{AUTHOR}, {ROLE}" loading="lazy" decoding="async"></div>
<div><b class="nm"><a href="{pr}cv/">{AUTHOR}</a></b>
<div class="rl"><span class="tb-ver">{CHECK}{ROLE}</span><span>4+ years of experience</span><span>Daska, Punjab, Pakistan</span></div>
<p>{E(BIO)}</p>
<ul class="tb-chips">{chips}</ul></div></div></div></section>

<div class="tb-wrap tb-shell">
<div class="tb-share" aria-label="Share this article"><small>Share this article</small>
<a href="https://www.linkedin.com/sharing/share-offsite/?url={share_u}" target="_blank" rel="noopener" aria-label="Share on LinkedIn"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.06c.53-1 1.84-2.06 3.78-2.06 4.04 0 4.78 2.66 4.78 6.11V21h-4v-4.9c0-1.17-.02-2.67-1.63-2.67-1.63 0-1.88 1.27-1.88 2.58V21h-4V9.75Z"/></svg></a>
<a href="https://twitter.com/intent/tweet?url={share_u}&amp;text={E(p['seo_title'])}" target="_blank" rel="noopener" aria-label="Share on X"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5Z"/></svg></a>
<button type="button" id="tb-copy" aria-label="Copy link"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/></svg></button></div>

<article class="tb-art">
{fix_body(p)}
<section class="tb-faq" aria-labelledby="faq-h"><h2 id="faq-h">Understanding the basics</h2>{faq_html}</section>
</article>

<aside class="tb-rail" aria-label="Sidebar">
<div class="tb-toc"><h4>In this article</h4><ul>{toc}</ul></div>
<div class="tb-trend"><h4>More from the blog</h4><ul>{trend}</ul></div>
<div class="tb-hire"><b>Need this done on your site?</b><a class="tb-btn" href="{WA}" target="_blank" rel="noopener">Hire me</a></div>
</aside>
</div>

<section class="tb-aboutauthor"><div class="tb-wrap"><div class="tb-aa">
<div class="ph"><img src="{pr}assets/mubashar-sharif-portrait.webp" width="560" height="700" alt="{AUTHOR}" loading="lazy" decoding="async"></div>
<div><small>About the author</small><h2>{AUTHOR}</h2>
<p>{E(BIO)}</p>
<p>Based in Daska, Punjab. On-site in Gujranwala and Lahore, or remote on US, UK and UAE hours.</p>
<ul class="tb-links"><li><a href="{pr}cv/">Web CV</a></li><li><a href="{pr}case-studies/">Case studies</a></li><li><a href="{LINKEDIN}" rel="noopener" target="_blank">LinkedIn</a></li></ul></div>
</div></div></section>

<section class="tb-next"><div class="tb-wrap"><h2>Read next</h2><div class="tb-grid">{nxt}</div></div></section>
</main>
'''
    out += shell_bottom(d)
    write(f'blog/{p["slug"]}/index.html', out)


def write(rel, content):
    path = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)
    print('wrote', rel, len(content))


def build_feed():
    items = ''
    for p in POSTS:
        items += (f"<item><title>{E(p['title'])}</title><link>{post_url(p)}</link><guid isPermaLink=\"true\">{post_url(p)}</guid>"
                  f"<pubDate>{p['published'][8:10]} {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][int(p['published'][5:7])-1]} {p['published'][:4]} 08:00:00 +0000</pubDate>"
                  f"<category>{E(CAT[p['cat']]['name'])}</category><description>{E(p['desc'])}</description></item>\n")
    xml = (f'<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>{AUTHOR} SEO Blog</title><link>{BASE}blog/</link>'
           f'<description>SEO articles from live eCommerce, local, technical and AI search projects.</description><language>en</language>\n{items}</channel></rss>\n')
    write('blog/feed.xml', xml)


if __name__ == '__main__':
    build_feed()
    build_hub()
    for c in CATS:
        build_category(c)
    for p in POSTS:
        build_post(p)
