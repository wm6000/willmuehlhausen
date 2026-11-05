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

## Routes

| Route | Owes the visitor |
|---|---|
| `/` | What I do, selected work, every project as an image-led grid, how I work, and how to reach me |
| `/work` | Professional work: seven years at Boeing, by role, with its case studies — see `src/data/work.ts` |
| `/work/:slug` | One case study's write-up — only for a case with its before and after; otherwise a 404 |
| `/projects` | My own projects, filterable by tag — see [projects.md](projects.md) |
| `/projects/:slug` | One post, free to carry its own custom features |
| `/about` | Background, career path, skills, and life outside work |
| `*` | A real 404 that offers a way back |

Every route is built. There is no `RoutePlaceholder` any more — it existed for unbuilt
milestones, and there aren't any.

## Design direction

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
- **One accent.** Vermilion, for links, chevrons and the current nav item — the marks that
  mean "this goes somewhere". Charts use their own steel blue and amber, because a red bar
  reads as a warning.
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
TypeScript, Vite, Leaflet, and three `@fontsource` font packages. The fonts are the design
direction rather than decoration on it, and self-hosting them from npm means a visitor
makes no request to a font CDN and the build pins exactly which files ship. Leaflet left once already, when RecAdvisor's map went,
rather than sit unused at a third of the bundle; it came back for the whale-blog maps,
which are the post's argument rather than decoration on it. It is dynamically imported, so
only that route pays the 43KB. Plain CSS on design tokens — no CSS framework, no component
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
