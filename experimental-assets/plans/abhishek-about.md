# Abhishek's About page: the plan

Status: 2026-12-21. Built, for review: the plain page; the sketchbook front with Abhishek waving; a corridor of 20 doors in date order, 10 units apart, where the head turns towards each door as you near it and the door leans open a little; wall photos keep their own shape; the cursor looks up to 80 degrees. Opening a door is a journey after itomdev.com/about: through the door into a crumpled-paper sky, scroll flies you forward along a drawn thread, and the door's title, story, quote, facts and photos pop in as paper cards with soft shadows, then drift past; doodles in lines give depth; photos open whole in a viewer (Esc, click or Close); the end offers Back to the corridor or the next door. A dedicated Back button sits top left. Motion is calmed for comfort. 7 trophies (the list closes on a click elsewhere or Esc); sound made in the browser, off by default. Last step: Abhishek sends the remaining photos, one door at a time.

## 1. What itomdev.com actually does (studied 2026-12-21)

ITom's site is not a scrolling page. It is one full-screen three.js canvas; the page itself never scrolls
(`body { overflow: hidden }`). The wheel, trackpad and touch drive a camera through a hand-drawn 3D world, which is
what GSAP's Observer does: it listens to the gesture, not to the scrollbar. All readable text also sits hidden in
the HTML for search engines.

| Step | What happens | The craft in it |
| --- | --- | --- |
| Loader | Crumpled paper, a torn line down the middle, a hand-dashed circle counting to 100% | The page "tears open" |
| Facade | A pencil-sketched street: brick wall, a door marked PORTFOLIO covered in tool stickers, a tree whose swing is a computer mouse, a cat, a window box with a rubber duck | Everything is his world, drawn by hand |
| Hover | The object under the pointer turns from pencil sketch to full colour (the door goes to wood and colour stickers); the window shows someone inside | One object comes alive at a time |
| Click the door | The camera walks in | No page load, one continuous world |
| Corridor | Scroll walks you down a wooden corridor; doors on the walls are the sections (The Gallery, The Studio, About, Contact); jokes on the walls ("Empty canvas. Want your art here?") | Sections are places, not blocks |
| The end | Double doors under `while(true) { explore(); }` open onto the start of the same corridor: it loops forever. An IDEA -> DEV -> BUG! doodle beside it | The loop is the joke and the structure |
| A door | First click turns the camera to face it, with drawn arrows; second click opens it and you go through | Fitts: a big target, then a confirm |
| About (its own URL) | You fly a paper plane through a paper sky. Sections float past in 3D: Awards as cards, Skills as balloons with tool names, Journey as floating islands (UO 2025-now, Freelance 2023-now). It loops | Content as objects you pass |
| HUD | Three torn-paper buttons, top right: menu, sound, achievements. Toasts like "WANDERER: scroll to explore the corridor" | Exploring is rewarded |

## 2. Our version: the same mechanics, our world

The two constants decide the art. **Everything is made from lines**: itomdev's world is pencil illustration; ours is
drawn in three.js *as lines* (line geometry with a slight hand wobble, so it reads as drawn, not CAD). That needs no
illustrated textures, keeps the page light, and means no stock or generated images (rule 6). **The logo** appears
as itself, from `assets/img/` and the MarkBody figure, never redrawn.

Proposed journey (section names are placeholders until Abhishek gives content):

1. **Loader.** Paper, and a single line drawing itself; at 100% it becomes the three loops of the logo, then pulls
   open like itomdev's tear.
2. **The front: the Design loop studio.** A line-drawn storefront. The sign is "abhishek sharma" in his dark
   selection frame; the door is covered in his tool stickers (Figma, Framer, Notion, WordPress, Claude, from
   `assets/img/design/icons`); his avatar sticker waves in the window; the stick figure from the logo sits on the step
   where itomdev's cat sits; the swing is his stylus. **Hover:** an object fills with his blue and a Claude-written
   quip appears. **Particles:** the How I work dots drift like dust and gather into whatever you point at.
3. **Through the door: the loop corridor.** Observer drives the walk. Doors on the walls are the About sections,
   for example Story, Journey, Craft, How I work, Off the clock, Contact. Each wall carries a frame with a joke.
   At the end, doors under `while (designing) { look(); make(); look(); }` (the footer's line) open onto the start:
   human in the loop, literally.
4. **A section door.** First click faces it (drawn arrows, as itomdev); second click goes through. Inside, the
   content floats past as line objects, as on itomdev's About flight: Journey as islands on a line, Craft as his tool
   icons on balloon strings, achievements as cards. The real text appears in a clean HTML panel over the scene.
5. **HUD.** His palette (the dark one from the hero) becomes the menu, sound and trophies; trophies are
   achievements with Claude-written names ("WANDERER", "found the duck"), for Abhishek to review.
6. **Footer.** The shared footer, as on every page.

## 3. How it is built

- **Page:** `/design/about/` (proposed), static HTML, no build step. All content is real text in the HTML and reads
  with JavaScript off: the 3D world is a layer over a plain, complete page.
- **Libraries already on the site:** three.js r160 (jsdelivr, as on About and the AI loop), GSAP 3.13 with
  ScrollTrigger, whose `ScrollTrigger.observe` is the Observer. No new library.
- **Scroll:** Observer turns wheel, trackpad, touch and keys into one progress value; GSAP eases the camera to it.
  Arrow keys and Tab move door to door; every door is also a real link.
- **World:** one module, `assets/js/design-about/`, split by scene (front, corridor, rooms). Line geometry with a
  wobble shader, `Points` for the dots, raycasting for hover and click.
- **Performance (rule 4):** the HTML and type paint first; three.js loads after, only on wide screens with a fine
  pointer; one draw loop, paused when the tab is hidden; dots and line counts capped. Target: the page usable in
  under a second, the world arriving after.
- **Phones:** a lighter version: the same scenes as a vertical scroll of drawn panels, no free camera.
- **Reduced motion:** the plain page, with still drawings.
- **Accessibility:** focus visible on every door, the HUD reachable by keyboard, WCAG AA contrast on the panels.

## 4. Phases

1. Agree this plan and the open questions below.
2. Abhishek sends the content (sections, text, any photos or sketches).
3. Build the plain HTML page first, with all content, so it works on its own.
4. Build the front and the corridor; review.
5. Build the section rooms one at a time; review each.
6. HUD, achievements and humour lines; phone and reduced-motion versions; performance pass.

## 5. Decided (Abhishek, 2026-12-21)

- **Where:** `/design/about/`, its own page. The Design loop's About section and the dock's "About Me" link to it.
- **The front: a giant sketchbook**, replacing the storefront in step 2 above. A closed sketchbook on a table, drawn
  in lines; its cover is the door. Hovering the cover lifts its corner; clicking opens it, and the corridor inside is
  drawn on its pages (the pages turn as you walk). The props around it (pencils, his tool stickers on the cover, the
  stick figure from the logo sitting on it) carry the hover-to-colour moments.
- **Art:** everything drawn as lines in code, with a hand wobble. No illustrations needed.
- **Extras, all four:** achievements and trophies; sound (made in the browser with the Web Audio API, so no audio
  files to license; off until switched on); the loop corridor; the paper-plane flight inside a section.

## 6. Still open

- Which sections, and which become doors (comes with the content).
- The content itself: Abhishek sends it.

## 7. What we take from itomdev, and what we do not

We take the mechanics: a camera walked by the gesture, doors as sections, a corridor that loops, hover bringing one
object to life, achievements. We do not copy its drawings, its text or its look: our world is drawn in our own
lines, with Abhishek's marks, blue and humour.
