# Four Light-Hours – website

A one-page site in plain HTML, CSS and JavaScript (no framework, no build step). Open `index.html` in a browser, or serve the folder with any static host (GitHub Pages works as is).

| File | What it holds |
|---|---|
| `index.html` | All page text, the Phosphor icon sprite (inline SVG), the screenshot gallery |
| `style.css` | Look: the game's paper palette (Tuning colours), light and dark |
| `stamp.sh` | **Run it before every commit that changes `site.js` or `style.css`**: it writes their version into `index.html`, so browsers never mix an old saved script with a new page |
| `site.js` | The film and moving diagrams, the know / true switch, the light-delay table and scrubber (tap a world, drag, arrow keys, Play), gallery arrows, screenshot viewer |
| `img/` | Screenshots from prototype 0.641 (WebP, 2400 px wide), `c-*.webp` feature card pictures (4:3, from 0.647), `map-know` / `map-true` (`-s` = phones) for the one-switch map, `og.jpg` for link previews (logo and map), `icon.svg` / `icon-32.png` / `icon-180.png` for browser tabs and the home screen |
| `fonts/` | The game's four fonts, SIL Open Font License: `text-*` (IBM Plex Sans), `read-*` (IBM Plex Serif), `num-*` (JetBrains Mono; `num-800` is only here, made the same way with the game's `tools/fonts.py`), all copied from the game's `vendor/fonts/`, and Almendra |

## Proposal

**What small game sites do** (8 looked at: presskit() / dopresskit format, Dinosaur Polo Club and its Mini Metro press kit, Slipways on itch.io, Ex Aphelion on itch.io, Terra Invicta on Steam, guides from presskit.gg, impress.games and Game Developer):
- One page per game: name, one-line pitch, the best screenshot or trailer at the top, then 4–6 screenshots, a short feature list, platforms, status, and links.
- A fact sheet (developer, platforms, release, price, website, contact) and a plain email address instead of a contact form; press want an email, not a form.
- Community links (Discord, YouTube) near the top and again at the bottom.
- No "coming soon" page left alone for long: real content even at prototype stage.
- Hard science fiction games (Terra Invicta) sell the realism in plain sentences: "a realistic simulation of Newtonian physics".

**Sections** (round 2, after Vladimir's notes): top bar · hero (name, pitch, status chips, Write to us, Discord and YouTube as "soon", main screenshot, a line that the prototype looks plain for now) · four numbers · Built on real physics (Newtonian gravity, rocket fuel, the speed of light and the slower test light, with a moving Earth–Mars transfer diagram) · What you do (9 features) · Screenshots · Why Four Light-Hours (where the name comes from, light-delay table with one time scrubber) · Roadmap (Done, Now, Next, Later) · Contact and fact sheet · credits.

**Tone:** the game's UI rules. Plain sentences and real numbers, no story or flavour text, no emoji, Phosphor icons (regular), JetBrains Mono for headings, Almendra only for world names, as in an atlas (Vladimir), red only for the rival (it appears only inside the screenshots), nothing green or teal, en dashes. No mention that it runs in a browser, and no mention of other games that took a similar name (inspirations are fine: Vladimir asked for an Inspired by list).

**Round 3 (Vladimir):** a top notice that the site is vibe-coded by Claude and who made the game, with a Credits button; a Credits section at the bottom; an in-game picture on each feature card; new screenshots from 0.519; roadmap with M17 Real rockets done and M18 next. NASA background pictures dropped to keep the one beige look.

**Round 4 (Vladimir):** progress to 0.551, new screenshots (new layout, booster units off: they are a retired test option), and a Milestones button group under the roadmap blocks: one button per milestone (Early … M17, Now, M18, M19, Fusion, M20) shows what went into it. Each milestone is an `<article class="ms" id="ms-…">` in `index.html`; site.js shows one at a time (M17 first), without JS all show. History comes from the game's CHANGELOG and ROADMAP.

**Round 5 (Vladimir):** progress to 0.600, new screenshots (two more: a Route, Saturn up close), the Now panel rewritten, and an Ideas list under the milestones, taken from the game's `IDEAS.md`.

**Round 6 (Vladimir):** progress to 0.620, all screenshots new, M18 rewritten as the Fission era, and the game's fonts: IBM Plex Serif for sentences, IBM Plex Sans for labels, buttons and names, JetBrains Mono for numbers with units, dates and versions (`<span class="num">`), Almendra for h1–h3 and worlds. The fonts are set once, as `--font-…` at the top of `style.css`. Numbers inside a running sentence stay in the serif.

**Logo (Vladimir):** an hourglass sign in the style of the ship signs in the first Alien film (three pieces above, one below). The name is his own setting in JetBrains Mono: FOUR in Regular, LIGHT-HOURS in ExtraBold and orange, level with the top and bottom of the hourglass. Drawn as shapes, inline in the top bar of `index.html`, so FOUR follows light and dark; phones show the icon alone. The logo's orange (`--orange`) means light and now: LIGHT-HOURS in the page title, the travelling light, the Now marks in the roadmap.

**Round 7 (Vladimir):** progress to 0.641, all screenshots new (two Routes, Earth up close), three more feature cards (Routes, Launch and landing, Ships from modules). No mention of the next engine era or later engines while that work is unfinished: Next is the rival and settler Routes, Later is combat and other stars. The pictures come from a copy of the build with the unfinished era controls hidden.

**Round 8 (Vladimir):** the four status blocks (Done, Now, Next, Later), the milestones and the Ideas list are one roadmap: one row of buttons in four groups, one panel below, opening on Now. New future steps: Visual style, Kickstarter and Team, all worded as exploring, with no dates.

**Round 9 (Vladimir):** a slow silent film of the game map at the top (`img/loop.mp4`, still `img/loop.webp`, 25 s, 2 days a second, no camera moves: he wants it calm), and three columns under Built on real physics, each with a small moving diagram drawn in `site.js`: the transfer to Mars, a Colony Starship burning its tank (weight bar down, speed bar up; rocket equation with the game’s numbers), an order and its report at light speed. They move only while on screen; the button on the film stops them all; with reduced motion they stand still.

**Round 10 (Vladimir):** Why Four Light-Hours has one control: a row per world on one time axis (order there, report back, both numbers), the orange light is the scrubber, one tap on a row picks the world. The world buttons and the separate Light delay box are gone.

**Round 11 (Vladimir):** two new sections. "What you know, and what is true" is one map with one switch: the same moment as the player sees it and as it is. "The ships" shows the five hulls at one scale, inline SVG in the colours of the page; the speed beside each name is its Δv at true engine power. Eight feature cards in 4 + 4 with closer crops (Time as a control moved to the short list); on phones they are a row to swipe. "The look is plain" is said once, at the top. On phones the film comes right under the title. Discord is a real link; YouTube is linked under Contact only, until the first video is up.

**Milestones (Vladimir):** about 5 points each, never more than 7; only what matters to a player, no small changes such as fonts.

**Next (Vladimir):** one loose group of 3–4 topics (Gameplay, Look and sound, Combat, Release), no Later group, no Kickstarter, nothing worded as planned or promised: being precise could backfire.

**Also in the prototype (Vladimir):** 8 or 9 short points at most.

**Credits (Vladimir):** the site is no longer called vibe-coded or provisional; the top notice says how the game is made.

**Decided (Vladimir):** no playable build link; a fuller public roadmap; domain fourlighthours.com on Porkbun with GitHub Pages.

**Still open:** a YouTube button at the top once the first video is up (then also change the line on the YouTube card); a press kit later needs a logo and a zip of screenshots.

## Going live: Porkbun + GitHub Pages

Values from GitHub's docs (Managing a custom domain for your GitHub Pages site) and Porkbun's knowledge base.

1. **Repository.** Done: https://github.com/vmokry/4LH-website (public), these files at the root of `main`, plus an empty `.nojekyll` so GitHub serves the files as they are. `CNAME` holds `fourlighthours.com` (domain verified, Porkbun DNS records set the same day).
2. **Verify the domain first** (stops anyone else from claiming it): GitHub profile → Settings → Pages → Add a domain → `fourlighthours.com`. GitHub shows a TXT record (host like `_github-pages-challenge-vmokry`). Add it in Porkbun (step 4), then press Verify.
3. **Turn Pages on:** repository → Settings → Pages → Source: Deploy from a branch, `main`, `/ (root)`. Custom domain: `fourlighthours.com`, Save.
4. **Porkbun DNS:** Domain Management → the domain → DNS. Delete the default parking records (the `ALIAS` on the bare domain and the `*` wildcard `CNAME`, both pointing at Porkbun's parking page; GitHub warns against wildcard records). Then use Quick DNS Config → Github, or add by hand:
   - `A` records on the bare domain: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - optional `AAAA`: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `CNAME` host `www` → `vmokry.github.io` (no repository name)
5. **HTTPS:** after DNS works, tick Enforce HTTPS in repository → Settings → Pages (the box can take up to 24 hours to appear).
6. **Email:** the Gmail address stays the contact; no mail records needed. Later, Porkbun email forwarding can send something like `hello@fourlighthours.com` on to the Gmail.

**Round 12 (Vladimir):** text to 0.698: Now has six points (upgrades, straight trips from a moon, the rival going outward), mineral is called taenite as in the game, trip prices on the map in the short list. Shots stay at 0.641 until the next picture round; the note above them says taenite was still called mineral.

## Updating

- Visitor counts: Umami, one script line in the `<head>` of `index.html`. `data-domains` makes it count only the live site, so local checks stay out of the numbers.
- New screenshots: same file names in `img/`, 16:9, about 2400 px wide, WebP. The captions sit next to each `<img>` in `index.html`.
- Version number: search `0.698` in `index.html` (chip, fact sheet, Now panel) and `0.641` for the screenshots (note above them, footer).
- The two maps, the cards and the link picture: scripts in the project folder `website-shots/round11/`.
- Ideas: the Ideas panel of the roadmap follows the game's `IDEAS.md`; take an idea off when it is picked for the roadmap.
- The AI text (`#ai`, above Credits, opened by Why AI in the top banner) is Vladimir's own statement: change its words only with him.
- New milestone: add a button to the Done group in `.ms-bar` and an `<article class="ms" id="ms-…">` with the same id; move the Now panel's content into it. A future step is the same in the Next group.
- Icons: copy the `<path>` of a Phosphor regular icon into a new `<symbol id="i-name" viewBox="0 0 256 256">` in the sprite at the top of `index.html`, use it with `<svg class="i"><use href="#i-name"/></svg>`.
