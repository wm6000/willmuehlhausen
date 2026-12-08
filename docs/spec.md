# willmuehlhausen.com — spec

## What this is

A portfolio. The things I've built, each written up with its architecture, stack and what
it taught me. Deliberately not scoped to a domain: the work spans mechanical design,
factory systems, data and machine learning, and the listing is tagged rather than themed
so it can hold all of it.

It used to be two things. RecAdvisor — the training advisor that reads activity history,
calendar and mountain conditions and makes one call on the day — shared this codebase and
this domain, and now has its own of both — serving from **recadvisor.app**, invite-only
while it is shown to a handful of people. It is linked from here as a project, because that
is what it is from this site's point of view.

Why they split: the advisor grew a real backend, real auth and real user data, and none of
that belongs behind the same deploy as a static portfolio. A hiring manager reading a
project write-up and a signed-in user planning a ski week want different things from a
page, and were being served the same bundle.

## Audience

**A hiring manager or collaborator**, skimming for evidence, on a phone, for ninety
seconds. Everything load-bearing must survive that. There is no signed-in state any more —
every visitor sees the same site, which is the whole site.

## Identity

The evidence is necessary but it is not a person. The home page also has to say who
built it, in about five seconds, and it does that with three pillars:

- **Engineer** — seven years at Boeing, tooling and then CAD/PLM automation.
- **Builder** — what I make on my own, hardware and software.
- **Outdoors** — the reason for most of it.

The pillars aren't three separate hobbies. The three featured projects are all *for* being
outside: **RecAdvisor** decides when and where to go, **Mesh Fire Detection** watches for
wildfire, and **ski design** — designing a ski end to end with an LLM, to find out which
software makes that possible — is a ski. That throughline is the site's one-line identity,
and the reason those three lead the home page while everything else sits in a smaller
grid below.

**Photos without a photoshoot.** The outdoors pillar is carried by landscape and gear
photos in which I'm small or absent, captioned like field notes (`WHAT · WHERE · WHEN`),
not by portraits. At most one picture of me, on `/about`. Where a page needs to stand out,
it does it with type, colour or something interactive — never by asking for more of my
face than I want to show. Until real photos exist, the outdoors row is simply absent:
no stock images, by the same rule as the plates.

**Boeing stays text.** The work is proprietary: roles, scale and what I owned, in general
terms. No images, part numbers or internal names.

## The map (2026-11-24; live 3D since 2026-11-30)

On phones, swipe down from the top of a detail sheet or tap Show map to lower it. Swipe up on the handle or tap Show details to reopen it.

The home page is a map of the Washington Cascades that you descend into. Since
2026-11-30 it is **live 3D on set camera paths** (MapLibre, `CascadesFlight`): the reader
can't drag, zoom or rotate it; clicking a region, its outline or its name, flies the
camera in (under a second), clicking a region's pins opens their work or flies on to a
single mountain, and the breadcrumb or Back flies out. Reduced motion cuts instead of
flying. A Back button beside the mode switch (top left), Escape and Backspace all go up a
level. The overview's regions are lettered by the part of the site they hold (WORK,
PROJECTS, BUILDS, ABOUT) with the place small beneath, and every pin, the featured
logos included, opens its piece of work in the panel rather than leaving the page; the
panel links on to a live site. Each stop has its own URL. It replaced pre-rendered stills, which were judged
against it in a prototype: the stills cut between pictures and needed a ten-minute render
for every change of framing; the live map flies, fits any window, and a stop is a few
numbers. The stills remain as the fallback where WebGL isn't available (see "How it is
built").

1. **Overview** — the whole Washington Cascades from the south, Mount Adams to the
   border; four regions, each outlined on the land.
2. **Region** — one region close in, its pinned mountains chosen to lie near one line on
   the ground and the camera looking along it, so the pins stack up the screen: a column
   that suits a tall phone.
3. **Mountain** — one mountain, very close, with USGS aerial imagery over the terrain
   (Three Fingers is the only one so far).

**A pin can fly to its mountain.** A pinned mountain with a view of its own
(`MOUNTAIN_VIEWS` in `src/data/cascades/flight.ts`) flies the camera there and opens its
panel in one step, at `/cascades/<region>/<mountain>`. These views aren't framed by hand:
each centres the summit at one distance and tilt, and only the heading differs. The centre
is the middle of what is left clear, measured from the panel itself (beside it on a wide
screen; between the links and the sheet on a phone, following the sheet when it is
lowered). Back, Escape or the panel's own button closes the panel and flies back out to
the region. Every pin has one except Three Fingers, which is a level of its own. On a mountain's view
the pin's name sits in a solid box so it reads over aerial imagery, and pins are never
faded when terrain covers them. About me, Contact and Résumé are short sheets
(`src/data/info.ts`) that link on to the About page, email and the PDF.

**Cameras are Google Earth's.** Each stop is written the way a Google Earth URL gives a
view (`@lat,lon,<alt>a,<range>d,<fov>y,<heading>h,<tilt>t`): the point looked at, the
distance to it, heading, and tilt from straight down. `src/data/cascades/flight.ts` holds
them; framing a stop means finding the view in Google Earth and copying four numbers. The
map frames a stop top to bottom, so a wider window sees more of the sides; a window
narrower than about 9:16 pulls back so it keeps the middle.

| Region (labelled by section) | Mountain → what its pin carries |
|---|---|
| **Work** — Enchantments: the Enchantments to Lake Wenatchee, looking north-northwest | Dragontail Peak → CAD and PLM software developer · Rock Mountain → Engineering rotation · Buck Mountain → Tooling engineer |
| **Projects** — Mountain Loop, looking east-southeast | Three Fingers → the featured three (level 3) · Mount Pugh → Disaster Response Pipeline · Glacier Peak → Whales & shipping |
| **Builds** — North Cascades along the highway, looking east | Eldorado → FPV drone · Ruby Mountain → Truck platform · Slate Peak → Rooftop tent · Silver Star → Car camping beds |
| **About** — Volcanoes, looking north-northeast | St. Helens → Resume · Pinnacle Peak → Contact · Rainier → About me |

**The featured three are on the first screen.** The best work opens without a zoom:
the three featured logos sit in a row in the text under the headline on the overview, and
each opens its project's panel. That is why the Mountain Loop region is labelled Projects rather than
Featured, and why the Projects and Work labels hang below their outlines: above, they
would meet the pins.

**The mountains are the setting, not the subject.** No pin or label names one: pins carry
the content (a project's title, kind and year; a role's title and years), region labels
lead with the section. The mapping is `src/data/cascades/index.ts`. A pin whose project
is a draft is left off in production, like the draft itself; a role pin lands on that
role's row of the Work page.

**Full screen.** The map is the whole home page: no site header, footer or page
background, and nothing below it — the featured cards, introduction and Boeing cases that
used to follow were dropped, and their content lives on Work, Projects and About. The
picture always covers the window: land to every edge, never blank paper (see "One
square picture per level" below). The name, headline and breadcrumb float bottom left,
the site's links (Work, Projects, About, Résumé, theme) top right, the credit bottom right.

**After Lewa House** (an Awwwards site of the day: a wildlife map of a Kenyan
conservancy). Four ideas taken from it, kept static:

- **Work opens on the map.** A project or role pin opens a panel (`MapPanel`): beside
  the map on a wide screen, rising from the bottom on a phone. Title, a few facts, the
  cover, the summary, and links on to the write-up or live site. Its state is the URL's
  `?open=` (a project slug, or `role:<anchor>`), so Back and Escape close it and it can be
  linked to.
- **Names lettered on the land.** Regions are named in spaced serif capitals over their
  outlines, their section small beneath, instead of in boxes.
- **Markers, not chips.** A piece of work is a small diamond on its mountain with its name
  beside it; only a pin that opens a level of its own keeps a boxed chip.
- **Clouds between levels.** A generated cloud layer (`public/cascades/clouds.webp`)
  gathers over the zoom and parts on arrival.

Left out on purpose: dragging and zooming (the map stays a set of stills), sound, and an
intro screen before the map.

**Two modes, one map.** A switch at the top (Portfolio / Personal, `?mode=personal`)
changes what the map holds, never the map itself: Portfolio, the default, is the work
above; Personal pins the places I go outside work (`src/data/personal.ts`), round marks
in the trail colour, each opening a note and, when there is one, a photo in the same
panel. The masthead changes with the mode, and every map link carries it. Only true,
place-specific entries go in; it starts with Three Fingers.

**One wide picture per level.** Each level is rendered once, 2:1, and fitted to the
window's height: a phone sees the middle, framed exactly as composed, and a wider window
sees the same view opened out to the sides, never zoomed in (a window wider than 2:1 fits
the width instead). Everything clickable is framed into the middle square a phone shows
(`SAFE` in `scripts/render-cascades.py`), and pins are placed in % of the picture, so they
move with it; the featured logos are spread in % of the window instead (`spread.ts`).
Where 3DEP has no data (Canada, the sea floor) the render fills it from the AWS open
terrain tiles, so no edge is blank. A view can set a `focus`, the point a narrow window
centres on: the overview, framed in Google Earth (`look`), uses it to keep the Mountain
Loop and St. Helens on a phone. (Separate wide and tall renders came first, then square
ones; both cropped or padded some window shapes.)

**How it is built.** The home page renders `CascadesFlight`
(`src/components/cascades/flight/`) for `/`, `/cascades/:region` and
`/cascades/mountain-loop/three-fingers`, lazily, so the map and MapLibre (about 300 KB
compressed, its worker apart) load only there. It draws with `FlightMap`, `FlightPin`,
`FlightLabel` and `FlightLogo` (`src/ui/escapes/flight/`); its look is `flight/style.ts`:
elevation from the AWS open terrain tiles (no key), coloured by height like the stills and
lightly hillshaded, with USGS imagery (public domain, no key) fading in close up. The
same map stays mounted from stop to stop, which is what lets the camera fly.

**The stills, as the fallback.** Without WebGL (`src/lib/webgl.ts`) the home page shows the
painted stills instead, at the same URLs with the same content. `CascadesMap`
(`src/components/cascades/`) holds the masthead, a
breadcrumb line, the stage and a credit; the home page renders it for `/`,
`/cascades/:region` and `/cascades/:region/:mountain` (only
`/cascades/mountain-loop/three-fingers` so far; anything else under `/cascades` goes to `/`).
These routes sit outside `PageShell`, which is why the map has no header or footer.
What each level holds and where each click goes is `src/data/cascades/index.ts`; the
positions are the JSON beside it, written by `scripts/render-cascades.py` with the pictures
in `public/cascades/`. The primitives are `MapStage` (the zoom), `MapAreas`, `MapChip` and
`MapPin` in `src/ui/escapes/MapStage.tsx`. Every target is a real link; a plain click plays
the zoom first, and starts fetching the next level's picture so it is there when the zoom
ends. Each picture's shape is reserved before it loads, so the stage never collapses
mid-change.

**Not done yet:** the painted levels have no night version (in the dark theme they are
dimmed), and only Three Fingers has a level 3.

Several of these carry fire lookouts (Three Fingers, Pilchuck, Slate Peak, Lookout
Mountain) — a thread worth keeping. A branch stops early where a mountain has one story:
its pin opens the write-up. About and contact are the frame around the map, not places on
it. Every summit is confirmed against the lidar before it gets a pin.

**A trap, found the hard way:** the USGS exportImage services, asked for lat/lon output,
make every pixel square *in degrees* and silently widen the box to fit. Size every request
by the box's degree proportions (both render scripts do), or the terrain comes back
stretched and misplaced.

## Routes

| Route | Owes the visitor |
|---|---|
| `/` | The map, full screen: the Washington Cascades, three levels deep, with the featured three pinned on the first screen. No site header, footer or sections below — see **The map** |
| `/work` | Professional work: seven years at Boeing, by role, with its case studies — see `src/data/work.ts` |
| `/work/:slug` | One case study's write-up — only for a case with its before and after; otherwise a 404 |
| `/projects` | My own projects, filterable by tag — see [projects.md](projects.md) |
| `/projects/:slug` | One post, free to carry its own custom features |
| `/about` | Background, career path, skills, and life outside work |
| `/cascades/:region`, `/cascades/:region/:mountain` | The map, a level deeper. An unknown region or mountain goes back to `/` |
| `*` | A real 404 that offers a way back |

Every route is built. There is no `RoutePlaceholder` any more — it existed for unbuilt
milestones, and there aren't any.

## Design direction

**Three Fingers, and the colours of the place.** (2026-11-24.) The editorial look below
was well made, but it was the same look as every other site built this way, and nothing
about it said whose site it was. Now:

- **The hero is a still of Three Fingers**, my favourite hike: a view from the west,
  close on its three rock summits, with the trail climbing to the fire lookout and the
  North Cascades behind out to Glacier Peak. It is real: USGS 3DEP lidar (2 m around the
  summits) and USDA NAIP aerial photography (about 1 m there), coarser further out,
  rendered ahead of time by `scripts/render-three-fingers.py`, with OpenStreetMap's trail
  painted on. Every source is credited under the picture. One image per theme; CSS shows
  the one that matches.
- **The three featured projects are pinned to the three summits**, found as the local
  maxima of the lidar on the summit ridge: South (6,851 ft, the lookout; published 6,854),
  Middle and North. The summits are 100 to 300 m apart, so each pin's head (its project's
  logo, with its name above) sits in an even row across the top of the frame, and a
  leader line runs down to its summit, as a printed map labels a crowded ridge. The script
  projects the summits with the same camera that drew the picture, so each line ends on
  the summit shown. On a phone the names drop and the logos stay.
- **Logos, not numbers.** RecAdvisor and Mesh Fire Detection use their own favicons;
  ski design is a pair of crossed skis (`public/logos/`).
- **Not steerable.** A live 3D scene you could drag and turn (Three.js) was built and
  taken out the same day (2026-11-24): the picture is the point, not the interaction. The
  live 3D map that replaced the stills on 2026-11-30 keeps that rule: the camera moves only
  on set paths, when a reader picks somewhere to go.
- **The palette is a Cascades trail map's.** A misty green ground, deep spruce-green ink,
  lake blue as the one accent, and a warm rust kept for the trail alone. Dark mode is the
  same place at night. It replaced warm paper and vermilion, which were a printed page's
  colours rather than mine.

**Featured projects link to the real thing.** RecAdvisor and Mesh Fire Detection have
live sites, and their pins and cards go there (`site` in `src/data/projects.ts`), with
"invite-only" next to RecAdvisor wherever it is clicked. Their write-ups stay reachable
from the grid below. A featured project with a live site shows even while its post is a
draft, because nothing unfinished is behind its link.

Tried and taken off the same day: an engineering-drawing layer (a title block, callout
balloons in a blue drawing ink), because two references competed; a flat contour map of
the hike with the summits in a magnified inset; and the live 3D scene above.

- **Map type is haloed**, the cartographer's way: type over linework gets a halo in the
  ground colour, and pin labels over the picture get a solid backing.
- **The small contour maps are not real places**, and nothing on the page says they are.
  The coordinates in the masthead are where I live, which is public on the site already.
- **Next:** the ski design post's drawing becomes interactive (drag the sidecut), and the
  outdoors photos, when they exist, are placed on a map rather than in a grid.

The rest of the site speaks the same language:

- **Map paper under the type that leads.** Page mastheads, post and case headers, the
  statement and every type-set plate stand on a `ContourField`: map paper with its own
  contours, seeded by the page or project so each has its own hills and keeps them.
- **Rows are stops on a trail.** The rule between rows is dashed, and each row's name is
  set in mono capitals behind a small lake-blue pin, so the left column reads as a map key.
- **The featured cards carry the map's pins**, so 01 on the map is 01 underneath it.

Of the editorial look below, the three faces, the one accent, images leading, and the
restraint rules still hold. The parts about boxes and plain hairlines are superseded.

**Editorial.** The site is a set of write-ups, so it is laid out like a printed one. The
reference was an editorial product-design portfolio: a quiet page that lets the work carry
the colour.

- **Three faces, three jobs.** Newsreader, a serif, for anything that is a statement —
  every heading, the masthead, the standfirst under a post title. IBM Plex Sans for
  reading. IBM Plex Mono for labels, kinds and dates, lettered like a drawing's title
  block. That last one is the engineering half of the look.
- **Rules, not boxes.** Pages are a column of rows opened by a hairline, each named in the
  left third with its content in the right two-thirds (`LabelledRow`). Read down the left
  edge and you have the page's contents. Cards have no border or fill; hover shows through
  the content instead.
- **One accent.** Lake blue (it was vermilion), for links, chevrons, pins and the current
  nav item — the marks that mean "this goes somewhere". Charts use their own steel blue
  and amber.
- **Images lead.** Every project has a `cover`: a photo or screenshot when it has one, and
  otherwise a *plate* — short lines set in type, each a real figure from the write-up. A
  plate is the honesty rule applied to pictures: never a stock image standing in for work.
- **Restraint is the point.** At most one `Statement` (the large serif lines) per page,
  and no filled buttons where a "›" link will do.

## Rules that don't bend

**Honesty about the work.** Never invent facts about a project — stacks, metrics,
outcomes. Placeholder text that announces itself beats plausible fiction, which is what
`StatusNotice` is for: a post says up front which way it falls short, in its own words.
It replaced a fixed "the prose is placeholder" banner, which described one kind of
incompleteness and misdescribed every other — a post whose writing is done but whose
subject is not deployed would have claimed the opposite of its real problem. The inverse
binds too — the
disaster-response classifier claims to *be* the trained model, so `scripts/parity.mjs`
proves it on every build, replaying 200 messages and comparing 7,200 predictions against
scikit-learn. **A claim about what the code is needs a check, not a comment.**

**Structure over sprawl.** Three rules, enforced by
[scripts/check-structure.mjs](../scripts/check-structure.mjs) and wired into `npm run lint`
so a build cannot pass while one is broken: at most 7 files per directory; no CSS outside
`src/styles/`; no raw DOM tags outside `src/ui/`. The reasoning, and how to work with rule
3, is in the root [README](../README.md#structure-rules).

**Every colour, space, size and duration resolves to a token**, in
[src/styles/tokens.css](../src/styles/tokens.css). Adding one means adding it to all three
blocks — `:root`, the `prefers-color-scheme` block, and `:root[data-theme="dark"]` — or
the theme breaks in one direction only.

**Nothing is shared with recadvisor.app but a starting point.** It has its own tokens and
its own copy of `src/ui/`, taken from here at the split and free to drift. A shared
package was built and then deliberately thrown away: two apps that render almost nothing
in common, and are expected to diverge, do not earn the coordination cost of a versioned
dependency between them. Copy the file if a colour should match; the alternative was a
release process standing between this site and a hex code.

**No dependency without a reason that survives being said out loud.** React, React Router,
TypeScript, Vite, Leaflet, MapLibre, and three `@fontsource` font packages. The fonts are the design
direction rather than decoration on it, and self-hosting them from npm means a visitor
makes no request to a font CDN and the build pins exactly which files ship. Leaflet left once already, when RecAdvisor's map went,
rather than sit unused at a third of the bundle; it came back for the whale-blog maps,
which are the post's argument rather than decoration on it. It is dynamically imported, so
only that route pays the 43KB. Three.js came and went in one day, for a live 3D
hero that became a pre-rendered still. MapLibre arrived 2026-11-30 for the home page's live
3D map, once a prototype had shown the flights were worth it; it loads only on the home
page. Plain CSS on design tokens — no CSS framework, no component
library. Every primitive in `src/ui/` is ours, which is why rule 3 can be absolute.

**Accessible by construction.** Skip link, one `<main>`, headings that descend, focus
visible, the drawer trapping and restoring focus. These live in the primitives and the
shell so pages get them without asking.

## Non-goals

- A blog or a CMS. Project writeups are content in `src/data/`, not posts.
- Analytics, cookie banners, newsletter capture, chat widgets.
- Accounts of any kind. Sign-in left with the advisor, and nothing here needs it.
- SSR, until something needs it. It's a static build served as one.

## Open

- A custom feature for the RecAdvisor post. The prose is written; it is the one post
  carrying no demo, and the reason is real (invite-only) rather than unfinished work. A
  screenshot would close most of the gap.
- Replace the placeholder URLs in `EXTERNAL` ([src/data/site.ts](../src/data/site.ts)).
- ~~`recadvisor.app` is linked before it serves anything~~ — resolved, then resolved
  again. The links came out in September because the domain served nothing. It now serves
  from `recadvisor.app` (from `dev.recadvisor.app` until November 2026), so the condition was met and the link went back in — but only
  inside the post, and only with the sentence saying it is invite-only and will refuse you.
  A link that is also a refusal needs to say so where it is clicked, not in a footer.
