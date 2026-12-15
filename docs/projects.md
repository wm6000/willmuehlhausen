# Projects, as a blog

The projects section is written like a blog rather than listed like a CV. Each project
is a post, and **each post is free to be its own thing** — a live demo, a set of stats,
a gallery, or plain prose. That freedom is the design; the machinery below exists to
protect it.

## The two halves

```
src/data/projects.ts                  the INDEX — uniform, so the listing
                                      can sort, filter and summarise it
    slug, title, date, updated,
    blurb, tags, kind

src/components/projects/
    registry.ts                       slug -> post component
    PostCard, PostHeader,             shared furniture, so only the body
    PostSection, PostNotes,           has to be bespoke
    StatusNotice
    recadvisor/
        Post.tsx                      prose only; the product it describes
                                      lives in another, private repo
        ChapterList.tsx               renders the dated build log
        timeline.ts                   the chapters — the only file an append touches
    recadvisor-2/
        Post.tsx                      Blog 2, December's changes; a draft until
                                      my part of it is written
    disaster-response-pipeline/
        Post.tsx                      this project's body
        Classifier.tsx                the trained model, run in the browser
        Samples.tsx                   real messages vs. their labels
        Metrics.tsx                   per-category results, AdaBoost vs LLM
        Pipeline.tsx                  diagram data (drawing lives in @/ui)
        useResource.ts                load-once-with-a-failure-state
    whale-blog/
        Post.tsx                      this project's body
        WhaleMap.tsx                  three Leaflet maps from one component
    car-camping-beds/
        Post.tsx                      prose, a build log of four versions
        VersionList.tsx               renders them, reusing the timeline styles
        versions.ts                   the versions and their photos — the append point
    ski-design/
        Post.tsx                      a dated log of the CAD tools tried, and the
                                      Low Tide 92; drawings come from code/ski
```

The index is uniform because the listing needs to reason about every project at once.
The body is bespoke because no two projects explain themselves the same way. Keeping
those apart is what lets both stay simple.

## Adding a project

Two edits:

1. An entry in `PROJECTS` in [src/data/projects.ts](../src/data/projects.ts), including a
   `cover` — a photo or screenshot, or a `plate` of real figures from the write-up if
   there is no picture. The grids lead with it, so it is not optional.
2. A line in `POSTS` in [src/components/projects/registry.ts](../src/components/projects/registry.ts),
   pointing at a `Post` component in `src/components/projects/<slug>/`.

An index entry with no registered post renders as a 404 rather than an empty page — a
half-added project should read as missing, not as broken.

A post that is written but not ready — photos or my part of the story still missing —
carries `draft: true`. It shows in the dev server, marked "Draft" on its card, and is in no
listing and a 404 in production. Take the flag off when it is done; nothing else changes.

Professional work is not a project: it lives in `src/data/work.ts` and the `/work` pages,
under a stricter rule, because it is proprietary.

## Writing the custom feature

The feature is an ordinary component in the project's own folder. Two constraints:

- **It composes from `@/ui`.** Rule 3 allows raw DOM tags only inside `src/ui/`, and
  that includes `<svg>`. A post that wants a bespoke diagram needs a primitive, or an
  escape in `src/ui/escapes/` — it can't inline the markup in its own folder. This is a
  real limit on "custom", and worth knowing before designing a feature around it.
- **It's honest about what it is.** `Classifier` says on the page that it is the trained
  model, and that claim is enforced rather than asserted: `npm run lint` runs
  [scripts/parity.mjs](../scripts/parity.mjs), which replays 200 messages recorded from
  the Python pipeline and fails the build if one of the 7,200 predictions disagrees. A
  demo that implies a model is running when it isn't is the same failure as a page
  claiming live conditions on mock data — so if a demo can't back the claim, it has to
  make a smaller one.

Sharing is opt-in, not imposed. `PostNotes` exists because a facts block turned out to be
wanted twice; the whale-blog post doesn't use it, and shouldn't have to.

## Why not MDX

MDX would be nicer for long prose, and it was the alternative considered. It costs a
build plugin, and markdown emits raw DOM tags, so rule 3 would need a carve-out for the
whole content pipeline. A component per post keeps the dependency count and the rules
intact, at the price of prose being JSX. Revisit if the writing gets long enough that
JSX prose becomes the bottleneck.

## Shipping a model to the browser

`disaster-response-pipeline` runs a real scikit-learn model client-side. It is worth
knowing why that was possible, because it mostly wasn't a frontend problem:

- **The model has to be small in the right way.** AdaBoost's base estimator is a depth-1
  tree, so 36 categories x 50 estimators is 1,800 stumps — a table of feature index,
  threshold and two numbers. A random forest or an SVM with an RBF kernel would not have
  survived the trip.
- **The preprocessing has to be reproducible, not just re-implementable.** The Python
  tokenizer strips punctuation before handing text to NLTK, so it degenerates to a
  whitespace split, and it lemmatizes each word out of context, so a lookup table
  reproduces it exactly. Both are accidents of how it was written.
- **The claim needs a test, not a comment.** `scripts/parity.mjs` is the only reason the
  page may say "this is the model".

The artifacts live in `public/models/disaster-response/` (~210KB gzipped, fetched on
demand, never bundled) and are generated by `models/export_web.py` in
[the pipeline repo](https://github.com/wm6000/disaster-response-pipeline), which refuses
to write if its own export disagrees with `pipeline.predict()`.

## Porting a post off the old site

`whale-blog` came from the previous Flask site
([Website-WillsWebsite](https://github.com/wm6000/Website-WillsWebsite),
`willswebsiteapp/templates/whales.html`). The prose is unchanged. The three maps were not
portable as they stood:

- They were Folium exports in iframes — 18.8MB, 18.8MB and 2.6MB — and the first two held
  the same 34,932 sightings, each written out as a separate `L.circleMarker` call with a
  full options blob.
- Leaflet's default renderer puts every one of those in the DOM as an SVG path. That, not
  the download, is what made them unusable on a phone.
- Each iframe pulled jQuery, jQuery UI and Bootstrap 3 of its own.

[scripts/extract-whale-maps.mjs](../scripts/extract-whale-maps.mjs) reads the data back out
of those files into `public/whales/` — coordinates, five polylines, one raster, twelve
months of heat points, about 1.6MB in total. `WhaleMap` redraws it with a shared canvas
renderer, and takes two fingers to pan so a reader scrolling past on a phone isn't caught
by the map.

The lesson generalises: a generated artefact is usually much larger than the data inside
it, and extracting the data is often easier than making the artefact behave.

## Status

Four posts.

- `disaster-response-pipeline` — Real prose, real numbers, and the trained model itself
  running in the page.
- `whale-blog` — Its original prose and its three maps, rebuilt.
- `recadvisor` — "RecAdvisor Blog 1": the progress-and-decisions post up to the dev
  release, the first of a series, carrying a `StatusNotice` that says it
  is live and invite-only. It absorbed the separate
  `data-platform` post: the hosting story straddled both, and one narrative beat one
  narrative split in half.

`recadvisor` is prose without a custom feature, which is allowed but is the weaker form.
The honest reason is better than it used to be and worth stating: the thing is now
deployed, and a demo is *still* impossible, because invite-only means a reader cannot try
it. Faking one would be the failure this section exists to prevent, and a screenshot is
the obvious next step rather than a substitute for it.

- `car-camping-beds` — Four versions since 2020, in the same build-log shape as
  `recadvisor`, with photos and two clips of version 3's lift-up storage. Its
  `StatusNotice` says version 4 is built for a Subaru Outback but not yet for the Pilot — keep
  it until it is. Its index `date` is
  `"2020"`, not a full ISO date, because the day isn't known — `formatDate` prints an
  unparseable string as-is rather than inventing January 1st.

  The clips are `Clip`, a `@/ui` primitive added for this post: a muted, looping MP4 doing
  a GIF's job at about a tenth of the size, which autoplays only when the reader allows
  motion. Phone media is re-encoded before it goes in `public/` — webp photos at most
  1600px, clips at 960px tall with the audio dropped — and the originals are kept out of
  the repo. Re-encoding also strips EXIF, which on a phone photo includes where it was
  taken.

### Appending to a post after it ships

`recadvisor` is a dated build log, and it gains chapters as the work continues. The shape is
the index/body split again, one level down: `timeline.ts` holds the chapters and
`ChapterList.tsx` renders them in array order, so adding one is a single object literal at
the end of a data file rather than an edit to prose in the middle of a long component.

Two parts are load-bearing:

- **Chapters stay two or three paragraphs.** The value of the format is that a reader can
  skim the dates and stop where they are interested, and that stops working once each entry
  is an essay.
- **Entries carry plain strings, not markup.** Rule 3 keeps raw DOM tags inside `src/ui/`,
  and a `.ts` file holding JSX would be a way around that rather than a reason it does not
  apply.
