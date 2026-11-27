# Decisions

What has been agreed with Abhishek, newest first. Read this before designing, and add to it when something is decided. Open questions are listed at the end.

## 2026-11-27: case studies on the Design loop

Abhishek's own work at Fragment, shown as his portfolio: Tramontina, Elixir and Syrma Johari, at
/design/work/<slug>/ (with .md mirrors, in the sitemap and llms.txt). The content is from the case studies he wrote
for Fragment (Exp/case-studies, kept out of git; its Monument Extended and Gilroy fonts are Fragment's licence and
are not used). tools/work/build.py writes the static pages from tools/work/source.json and extra.json.

- **Structure:** Ada da Silva's Cheers page (adasilv2.framer.website/project_cheers): a back button, a sticky chapter
  bar (Overview, Problem, Research, Strategy, Solution, Impact), a title card with role, duration and sector, the
  film, full-bleed moments, before and after, the final screens.
- **The Design loop's hand on it:** white, his blue, Outfit; the client's name selected in a frame with handles and
  his "Abhishek" cursor; the result as a tilted sticker; images placed as frames that select on hover; the process
  and journey as lines that draw themselves; his buttons; the shared footer.
- **Voice:** Abhishek asked for "I" drafts of the agency's "we"; every changed sentence is marked draft.
- **New blocks:** Gain (conversion, retention, revenue) and Loss (user churn, revenue loss, brand equity), drafted
  by Claude from each case, marked for his review. "Rejected" is left for later, as he asked.
- **Still to come:** Elixir's role and season; Syrma Johari is 16 weeks (his call, over the case file's 12).

## 2026-11-27: the Design loop's Experience section, redesigned

Abhishek found the old left-hand timeline cheap. From four directions (big type index, frames on a canvas, version
history, sticky year with scrolling roles) he picked **sticky year, scrolling roles**:

- **Left, sticky:** "Experience", then the period set very large ("Before", "2025", "2026", "Now"), the season and
  weeks under it in blue, and a counter (01 / 05). Both roll to the next role as you read.
- **Right:** one role per screen height: name, role, one line, and the project's own image where there is one (only
  Syrma Johari has a cover so far; ASB Connect and Tramontina take a WebP when Abhishek sends one).
- **One line** in his blue runs from the period to the role being read and redraws when it changes; roles not being
  read rest at 20% (Hick: one thing at a time).
- **Phones:** no sticky column; the roles stack with their own dates, split by hairlines.
- **Also changed since the last entry:** the primary button now matches his (white on hover, the label rolls up) and
  the grey one tilts 4 degrees on hover; the dock and header hide on scroll down; the hero headline is centred on
  screen; the shared footer replaced the layers-panel footer.

## 2026-11-17: the Design loop matched to Abhishek's Framer site

Abhishek compared /design/ with his Framer site element by element. Changed to match it:

- **White page, no grid** (his background); his own SVGs taken from the page: the blue selection frame round "the future." and the dark one round "sharma", the blue cursor, the ChatGPT knot sticker beside the moon, the two tilted icons by the tag, and his eight palette icons.
- **"the future." only:** no word swapping; the frame, the words and the Abhishek cursor drift together on a slow diagonal.
- **Header:** hides on scroll down, returns on scroll up. Name: "sharma" tilts on hover while three photos fan out. Resume: pale-blue outline, an orange tile half outside it; on hover it turns blue and four tool tiles burst out ("So much experience :o"). Let's Contact / About Me: solid blue; on hover the words give way to a typing indicator.
- **Avatar:** no extra shadow or background (the sticker carries its own); tilted, turning the other way on hover.
- **Dock:** grey tiles in a white tray; the hovered tile swells and lifts, its neighbours a little; a speech bubble names it. It steps aside while The Craft & the Kit is on screen (the Kit has its own toolbar there).
- **Tool marks:** larger (60px), wider apart, each floating and turning in its own rhythm.
- **Projects:** a white card with a folder cut (weeks and season in the tab, the name at the foot) over three photos; on hover the whole thing turns, the photos fan out, description and role appear. The grey Let's Contact turns on hover.
- **About:** the photo card is tilted and straightens on hover; the Connect button is tilted too.
- **The Craft & the Kit:** his own component (CraftAndKit.tsx), ported to plain script with the same logic and styles; Material Symbols icons as inline SVG (Apache 2.0) instead of loading the icon font. Changed in his tooltips: "Framer: you're literally inside it. hi" (no longer true here, and the emoji is against the rules) is now "where this portfolio was born." (Claude's, for review).
- **Contact and footer:** design-file elements: the closing line in a selected frame with handles and a live size, Abhishek's cursor and your own on the canvas; the footer as a canvas with a ruler, a layers panel (each layer a link) and the name in a selection box.
- **The cursor line on every page:** `assets/js/trail.js` (studio orange), added to the home page, About and every other page; the Design loop keeps its own in blue.

## 2026-11-17: the home hero, after jehaduddin.vercel.app

Abhishek wants the home page to feel like jehaduddin.vercel.app: minimal, lines forming on hover, particles forming and stirred. Its hero runs ~100k GPU particles dragged by a fluid field the pointer stirs; we keep our own 2D field of dots and rings and borrow the two ideas, with no new library:

- **Strands:** the pointer presses its path into a coarse current (72 x 44 cells) that smooths and fades each frame. Every dot rides the current by its own amount, so one sweep of the mouse pulls the field into several thin strands, drawn as lines while they move (orange where fastest), then they spring back to the grid and the rings.
- **A line that forms on hover:** near the rings, an elbow callout draws itself out of the outer ring (.45s, ease-out cubic, as on Jehad's site), and the home page's own words come into focus line by line: "That is the loop: look closely, make carefully, look again." Hidden on phones.

## 2026-11-17: the Design loop page, Abhishek's portfolio (/design/)

Abhishek asked for his Framer portfolio (bright-maintenance-823856.framer.app) rebuilt as it is, with lines from human-in-loop, and its unfinished home page completed. References: adasilv2.framer.website (minimal, a joke on every hover), gsap.com, thewhoopsies.co.uk, mathiasadolfsson.dev; GSAP DrawSVG and MorphSVG.

- **Where:** /design/, as the Design loop next to the AI loop. Its own `assets/css/design.css` and `assets/js/design.js`; light, Outfit, his blue. Markdown mirror `design.md`; sitemap and llms.txt updated.
- **Rebuilt from his site, his words:** the name in a dashed selection box (photos fan out, "...know about me ;)"); Resume (tool marks burst out, "So much experience :o") and Let's Contact; the avatar ("...yes, I do my own dev."); "I design. I build. I imagine." with the selected word cycling through the future / pixels / conversions / handoffs / no-code magic / chaos, and the blue Abhishek cursor; the dark tool palette ("press me ;)", "find the real problem", "sketch the first idea"); "I don't just design the product..." with the five tool marks and their tilted jokes; Featured Projects as folders that open on hover; the About card; The Craft & the Kit with throwable chips and the toolbar (line them up, let gravity win, pull it together, pour some colour, try another vibe, after-hours, hide the ghost) and the sticky note; the dock. Images and icons are his, from his Framer site (see `assets/img/design/SOURCE.txt`).
- **Hover lines Claude wrote** (marked data-by="claude" or class draft, for Abhishek to review): the six other palette tools, "make a mess" in the toolbar, "lights off?" on the moon sticker, the five timeline jokes. Draft copy: the How I work heading and step lines, the contact heading.
- **Completed (Abhishek picked):** How I work (pinned; a path draws through four steps with DrawSVG, the step's mark morphs with MorphSVG, about 900 dots gather into a large dotted version of the mark; the steps are his own phrases), Experience (a line grows down the page, each stop lights as it reaches it), Contact and footer.
- **Threads from human-in-loop (Abhishek picked "subtle"):** selection boxes draw themselves on; one fine line runs down the left of the page, drawn by the scroll, bending in at each section; the cursor leaves a fine fading line; a sticker of the human-in-loop mark sits beside his moon sticker.

## 2026-11-11: fifteenth pass, the arrival (after the Bifrost landing in Infinity War)

Abhishek: make the beam like Thor's Bifrost arrival in Wakanda, and have the man come in the logo's form after a mass entry.

- All driven by scroll, as his movement always is. Between the name and "who we are", the camera first comes down from the cloud; then the bolt strikes down from it, a white core wrapped in fourteen twisting strands of saturated spectrum colour.
- The impact: a white flash from the point of landing, the ground shakes, three rings race out across the contour lines, and dust is thrown up and falls.
- The mark: where he lands, the loops of the logo burn into the ground (the logo's own dots, laid flat), revealed from the centre out with a hot orange edge, cooling to cream. This is our version of the Bifrost's ring on the ground.
- He comes out of the light, white and glowing, crouched from the landing, and rises to standing on the mark; the bolt calms to the thin thread that stays for the rest of the scene.
- The camera in "who we are" is a little higher, so the mark on the ground reads.

## 2026-11-11: fourteenth pass, contour portraits and the footer after oryzo.ai

- **Portraits (Abhishek's reference: a face drawn in contour lines, but with the eyes visible):** each photo is cut out from its background (OpenCV GrabCut, on this machine) and saved in grey with the cut as alpha (`assets/img/team/*-lines.webp`). On the graphics card, the face is drawn as contour lines of a heavily smoothed map of its light (even, flowing lines, like a map of depth); a lightly smoothed map sets each line's brightness, so eyes, glasses, brows and beard read along the lines. The lines drift slowly; the pointer makes them swell and ring it; one face flows into the other. The original photos are used as they are on the home page's humans section.
- **The hover glitch:** the pointer disc was shown and hidden on enter and leave events, which never fire when the page glides under a resting pointer (smooth scroll, the pin); it stuck on screen or went missing. It is now decided every frame from where the pointer is, and hides over the menu bar.
- **Footer (after oryzo.ai's):** one screen. Oryzo's coffee beans become a broad diagonal stream of short lines, each turned its own way. The mark's figure wades in after the pointer (or wanders along the stream when left alone), sweeping his arms; the lines he touches are pushed aside, turn to run with the stream and light up, orange where he has just passed, then fall back into the tangle. Top: the mark, and "That is the loop: look closely, make carefully, look again." (the home page's words) with the Start a project pill. Bottom: a small share box with a working Copy link (its two lines are Claude's draft), the Explore and For agents links, the copyright.
- **Next page:** moved below the footer; it is now the last thing on the page.

## 2026-11-11: thirteenth pass, "What we build with" made quiet

- A numbered label (03 Tools), the heading at h2 (48px, light) and a short note on the right (both still Claude's draft).
- Two rows of tool names between hairlines instead of three rows in four different faces: one face, one weight, 40px, muted; a small ring between names; the rows fade out at both edges. They drift in opposite directions; a flick of the scroll pushes them faster, then they ease back; under the pointer they slow almost to a stop and a name brightens. Without scripts they drift on CSS alone; with reduced motion they sit still as a wrapped list.

## 2026-11-11: twelfth pass, the About page's first four sections made quiet

Abhishek: everything up to "What we build with" looked messy; make it professional, minimal and aesthetic.

- **Taken out:** the crosshair rows, the dust storm and drifting fragments round the cloud, the pebbles, most of the valley's lines, the wide beam glow, the team's falling dashes, rulers, dotted block, bracket counter, giant block letter and big TEAM word.
- **The name:** one line across the full width; under it a hairline with two small labels, "About us" and "Scroll to explore".
- **The world:** the cloud keeps only the mark's dots (finer, a very few orange) with a light dust; a thin beam; about thirty faint contour lines; one orange ring at his feet. In "who we are" the camera moves so he stands to the right of the sentence.
- **Who we are:** one sentence at h1 (72px), light, with "of humans" in Canela italic; each word rises out of its own mask. A small numbered label above it (01 Who we are).
- **The statement:** h2 (48px), to the right, lit a word at a time.
- **Team:** the portrait alone in the middle, its lines confined to the portrait and fading at the sides; four quiet corners (label, 01 / 02, name and role, the line of copy); one hairline across the bottom that fills as you scroll. The pointer disc is now small and cream (88px).

## 2026-11-11: eleventh pass, the About page rebuilt closer to Lusion

Abhishek found the first About page too basic: no particles, no hover, no parallax, sections missing. Rebuilt section by section against his screenshots of lusion.co/about, keeping our words, lines and logo.

- **The name:** solid, huge, rising out of a mask on arrival, over the world.
- **The world (three.js):** a cloud of about 7,000 dots sampled from the logo mark itself, plus dust and drifting line fragments; the pointer pushes the dots and they spring back. A beam of fine lines with a soft glow falls from the cloud onto the figure, who stands in a valley of contour lines with ridges on both sides, rings of light and pebble marks round his feet. The camera starts in the cloud (behind the name), pulls back and down to find him (who we are), then rises toward the cloud (the statement).
- **Who we are:** two blocks of large uppercase lines, each line rising out of its own mask; crosshair rows drift slower than the page.
- **The statement:** words come out of a blur and light up one by one.
- **Team:** portraits in lines, lit (brighter and heavier where the face is light), over falling dashes; rulers, a dotted block, a `[[ 001 ]]` counter, TEAM spaced wide, a heavy block initial that flips, name and role with a progress line. With a mouse, an orange disc follows the pointer, its arrow turning to the side you are on; a click goes that way. Buttons for keyboard and touch.
- **What we build with (new):** three rows of tool names running in turn, each in a different face, as Lusion runs client logos. The heading and line are Claude's draft.
- **The record:** Publications (01) and Projects (09, grouped by field, numbered like Lusion's awards) over three huge outline words; a lens follows the pointer and shows the words in coloured light, like Lusion's glass prism.
- **How it goes:** the bright block. A huge two-line title, the two disciplines in small type with four small letter boxes, then four cards dealt face down (a back of fine lines around the mark), fanned, turned over one by one and laid out, under a sweeping thick line. The cards are the four steps of the process; each leans toward the pointer.
- **Let's make it together:** huge, rising a letter at a time, rolling to ink on hover, over a heap of small line marks (crosses, rings, triangles, squares, dashes) that fall into place and move out of the pointer's way; a pill button below.

## 2026-11-10: tenth pass, the About page after lusion.co/about

Abhishek asked for an About page like lusion.co/about. We follow its order and motion, not its content: the words are ours (from the home page), the drawings are lines, the pictures come from Abhishek.

- **Colours (Abhishek):** black and one bright, as Lusion does. Ground `#030203`, text cream, the bright is the studio orange `#DC5000` (no other accent was named; it is one token, `--bright`, in `assets/css/about.css`).
- **Order:** the name huge in outline over the opening scene; who we are, in two halves; the statement, lit word by word; the team, pinned, one person at a time; the record (publications and projects) over three drifting outline words ("Look closely / Make carefully / Look again", from the home page's copy); what we make, on the bright block, with flipping letters; "Let's make it together." with a letter-by-letter roll on hover; the next page (Our projects); the footer.
- **Opening scene (Abhishek picked "figure on a field of lines"):** the logo's figure stands on contour lines under a beam of fine vertical lines, ringed in orange. Scrolling lifts the camera up the beam. three.js, loaded after the page's load event, stopped once the team section covers the screen.
- **Team portraits (Abhishek picked "drawn in lines"):** each photo is read as light and dark, and rows of lines across the screen lift where the face is light; the pointer sends a ripple through them, and switching people morphs one face into the other. Until the photos arrive (`assets/img/team/sahil.webp`, `abhishek.webp`), a soft head-and-shoulders stand-in is drawn with the brief under it.
- **Roles:** from the site's structured data (AI Solutions Architect, Product Designer). llms.txt names them differently (AI Solutions Engineer; UI and UX); one should be chosen.
- **Proof (Abhishek picked "publications and talks"):** there are no talks on the site yet, so the list holds the IEEE publication and three shipped projects. No logo marquee.
- **The name** is drawn at a display size (12.4vw), outside the type scale, because here it is the picture.

## 2026-11-10: ninth pass, the humans section and the reveal

- **The humans (Abhishek picked "pinned list", after fragment-website-ten.vercel.app's "What drives us"):** the section pins and the scroll walks through the people. Names on the left; the one you are on is ink and nudged right, the other muted brown, so hierarchy comes from colour and stays AA on cream. A line under the active name fills with the scroll in orange. The picture on the right wipes in from the right edge (clip-path, 0.9s, power4.out). Each name is a button that scrolls to its person. Phones, no scripts and reduced motion get a plain list (reduced motion: the names switch the picture, no pin).
- **Copy:** name and role only (Abhishek). The roles are placeholders, "Role, to be written", until they are supplied. Portraits are still placeholders; Abhishek supplies them as WebP.
- **The reveal (taken from the same site):** a block fades in (0.6s) while a soft oval mask opens across it from just off its left edge (0.76s, power2.out), in batches staggered by 0.08s, once, when it reaches 92% down the screen. It replaces the old slide-up entrances. It is used on section labels, the services, the process steps, the humans' names and roles, the contact section's lines, the next-page kicker and the footer columns; not on the hero (already on screen), the pinned 3D stages or headings that already animate letter by letter.

## 2026-11-10: eighth pass, a strict type scale, the 8px grid, the work showcase

- **Type scale (Abhishek):** h1 72, h2 48, h3 40, h4 32, h5 28, h6 24. Paragraphs 14, 16, 18, 20. Labels 11, 12, 14. UI text (buttons, nav, brand) at 100% line height. Tracking -3% everywhere. Phones: h1 40, each step 4px smaller (40, 36, 32, 28, 24, 20). All sizes are tokens in `:root` of `assets/css/home.css`.
- **8px grid:** every space is a step of 8 (`--s1` to `--s16`). All `clamp()` spacing was removed.
- **Sections:** each fills at least one screen, with its padding inside that height and its content centred.
- **Marquee:** the track now holds six copies of the line, so the loop never shows a gap on wide screens.
- **Work:** a pinned showcase in place of the card grid. Scrolling down moves the cards right to left; the centre card faces you and the others turn away in 3D. A bar below names the current project, counts it (01 / 05), and keeps the call to action in reach (Fitts). Every card is a link. On hover the image bends like a plane in water (an SVG displacement filter driven by GSAP). Phones get a native swipe row.

## 2026-11-10: seventh pass, the spiral, the jump, and a lighter scroll

Abhishek's notes: in the space section the human appeared small and tumbled on his own, then grew; he should arrive, stretch to his real size, and fall in a spiral only as you scroll. Later: the screen scrolled too much on its own; it should feel like gsap.com, slower under the wheel; the figure distorted too much; when he jumps, show the jump and land behind the content.

- **gsap.com, measured:** it uses native scroll (no ScrollSmoother, no Lenis) and crisp entrance animations. So the smoothing here is now light: ScrollSmoother at 1 second, scrubs of 0.4 to 0.8 (one layer, never stacked).
- **Heavy near the core, by distance not lag:** the fall is pinned for 12 screens (at least 4,800px), and its scroll is mapped to the scene so that the stretch near the core takes about 1.5 times as much scrolling. It moves slower under the wheel and stops when you stop.
- **The spiral:** the walker comes down to the spiral's start; the full figure takes over there and stretches up to his real size, then falls two and a quarter turns into the portal's centre, leaning into the turns and spinning only as he is drawn in. Scroll only.
- **Clean poses:** a floating pose (arms raised evenly, legs a little apart) for the spiral and the tunnel; elbows consistent in every pose so blends never flip; stretching kept small.
- **The jump:** after the glass, he crouches and leaps up out of the top of the screen. As the contact section arrives he drops in from above behind its words, lands in a crouch, stands and waves. Scroll-driven except the wave.

## 2026-11-10: sixth pass, the hand-over and the sea of lines

Abhishek's notes: after the glass, don't fade to black; keep him visible and at full size, and carry him into the contact section by scroll; pin the contact section for 120vh so a fast scroll can't skip it; replace the corridor and drop its text; blend the tunnel better and make the scroll heavy near the end of the wormhole; smooth the way into the portal.

- **The way in:** the stone portal fades as the camera passes it (its ring, halo, dust and membrane together), with a soft veil of light at the crossing; the tunnel fades in under it.
- **The tunnel:** strokes are sampled round the circle (no seam where the angle wraps), thin where the brush lifts rather than stopping, and added together like light.
- **Heavier near the core:** the camera slows toward the core (ease-out), a slight tremor grows, and ScrollSmoother's smoothing deepens from 1.8 to 4.4 seconds, so the page lags behind the wheel as if pulled back; it eases after the flip.
- **After the flip:** a warm sky with a low sun over a sea of ridge lines rolling toward us, a clear way down the middle. The corridor and its line are gone.
- **The hand-over:** from the moment the glass breaks, a 2D figure on a layer fixed over the page takes over from the 3D one at its exact place and size, comes to rest in the middle (never smaller), and turns from cream to orange as the contact section rises under him; once the section is pinned he moves onto its canvas, behind its words, floating and waving, and leaves with it.
- **Contact** is pinned for 120% of the screen.
- **Speed:** desktop 100/100/100/100; mobile 93 to 98 across three runs.

## 2026-11-10: fifth pass, igloo's portal, the flip and the glide

Abhishek's notes: the walker got lost before Process and should be dragged into the wormhole; the wormhole should look like igloo.inc's portal, properly 3D; the scroll felt jittery; at the wormhole's end, flip and flash, then he glides toward us as we scroll, breaks the glass and jumps into the contact section; a smaller contact title; one button size; team below contact; a next-page section like Lusion's, leading to the About page (design to come).

- **Order:** hero, reel, about, loops, work, services, process, the fall, contact, team, next page, footer.
- **The walker** has a perch on the process ribbon ("Last stop before the deep end."), then as the fall begins he is pulled to the middle of the screen, spinning and shrinking, and the 3D figure takes over.
- **The portal (igloo-style, in our palette):** a heavy stone ring cut into blocks and glowing on its inner face; a membrane of fine crackling lines (Voronoi edges, densest at the rim) that ripples as we pass it; three open rings floating inside, each with the loop's opening at eleven o'clock; dust and stars. He is dragged into it ahead of us.
- **The tunnel:** soft brush-stroke rings, ragged at the edges and broken where the brush lifted, rushing toward a bright core.
- **The flip:** a white flash at 72%; the world rolls over and we are in the warm corridor of line arches.
- **The glide:** he comes out of the light toward us as we scroll, arms wide, a soft dark halo so he reads against the light; the glass is between us; it shatters toward us at 92% and he jumps through.
- **Jitter:** every 3D scene and the contact figure now draw on GSAP's ticker, the same clock as ScrollSmoother, so canvas and page move in the same frame.
- **Contact title** 44 to 124px; **buttons** one size everywhere (52px).
- **Next page:** pinned; the bar fills as you keep scrolling; at the end it goes to /about/ if that page exists (checked first), otherwise it waits.
- **Speed (Lighthouse 12.6.1, local, compressed):** desktop 100/100/100/100; mobile 98.

## 2026-11-10: fourth pass, a real 3D fall and the arrival

Abhishek's notes: the fall must be long (2,000px or more) and look like a real 3D wormhole, with our character falling in it; at the end of the wormhole, Lusion's sequence: a new place, glass that breaks, a jump, a fall into the contact section, then coming toward us and waving (4 seconds falling, 3 coming toward us); the contact section should get the hero's dot field; the stages should tilt in 3D with the pointer; scrolling should feel like gsap.com.

- **Scroll:** GSAP 3.13 with ScrollSmoother (smooth 1.8, effects on), as gsap.com uses, on mouse and trackpad. Touch keeps native momentum. Lenis removed.
- **The fall (scene.js, pinned for 10 screens, at least 4,000px):** a real 3D scene. About 9,000 stars around the path; the wormhole is a glass sphere that refracts another sky, with a lens pass that bends the stars behind it, a photon ring, dotted rings and spirals of particles flowing in. Through it, a tunnel of wobbling line rings. Out the other side, a warm corridor of line arches lit from the far end, and a pane of glass. The human (the logo's MarkBody, drawn each frame onto a card in 3D) falls just ahead of the camera the whole way, reaches the glass, which shatters toward us, and drops through.
- **Contact:** the hero's dot field in cream on black. The human arrives on a clock, not the scroll: 4 seconds falling in, 3 seconds turning to face us and coming closer, then he floats and waves, in orange behind the headline. It replays each time the section is reached from above.
- **Tilt:** the reel, loops, fall and contact stages lean a few degrees with the pointer.
- **The walker** steps aside when the fall begins; the falling figure takes over from there.
- **Speed:** below-the-fold setup (all scroll triggers) waits for the first scroll, pointer, touch or key, like three.js. Lighthouse 12.6.1, local with compression: desktop 100/100/100/100 (LCP 0.5s, TBT 0ms); mobile 98 to 99 (TBT 60 to 90ms).

## 2026-11-10: third pass, into space

Abhishek's notes: the design board's lines should run at angles; the portal should be real space, Interstellar-like, with stars that bend and stretch near the wormhole; a very long, heavy scroll; the logo's human falling through it like Lusion's astronaut; the section moved after Process, leading into a Lusion-style contact section with hover effects; fine, igloo-like lines; a smoother process line; the design board should split like a slash under the cursor and reassemble.

- **Order:** hero, reel, about, two loops, work, services, team, process, into space, contact, footer.
- **Design loop:** the board is turned and tipped in 3D, so the grid, spiral and loop run at angles. Moving the cursor across it cuts it along the path (each side pushed apart), and it pulls itself back together.
- **Into space (pinned for 650% of the viewport):** one full-screen shader: four layers of stars and a galaxy band on black; a wormhole that bends the light round it (stars near it smear and wobble), a photon ring, fine dotted rings whose dots stretch into lines with scroll speed; a brighter sky inside. Then the hole fills the screen and you rush through it as star lines and rings.
- **The falling human:** the logo's own posable body (`MarkBody`, copied to `assets/js/figure/` from the kit), tumbling with arms and legs drifting, drawn with an 8-per-second boil, with speed lines behind him; stretched toward the hole as he falls in.
- **Contact:** black, like the space before it: a big centred line with drawn underlines, the kit's line drawings (copied to `assets/img/lines/`) floating at different depths, leaning away from the pointer and turning orange on hover.
- **Process:** a thick gradient ribbon drawn over a dotted track with a dot at its head, from the path's real length (no non-scaling stroke, which caused the glitch); each step lights up as the head passes.
- **Weight:** Lenis lerp 0.06; scrubs of 1.6 to 2; parallax on headings, statement, cards, portraits and steps; lists lean with scroll speed and settle.
- **Speed (Lighthouse 12.6.1, local with compression):** desktop 100/100/100/100, LCP 0.4s, TBT 0ms; mobile 95 to 99.

## 2026-11-10: second build, an agency home page with three.js

Abhishek's feedback on the first build: too basic; needs a primary CTA; built like an agency (AI and design) without saying who does what; scroll-driven three.js like igloo.inc and lusion.co; vectors; the walker should talk; better type colour hierarchy; image slots as fill boxes; load as fast as lusion.co.

- **Order:** hero, reel, about (statement), two loops, portal, work, services, process, team, contact, footer.
- **Hero:** two-tone Canela headline, primary CTA "Start a project" (magnetic), a services marquee. The dot field now has three rings of dots flowing round a loop with the logo's 30-degree opening at eleven o'clock; the walker stands on top.
- **Reel (three.js):** a card that unrolls like a carpet as you scroll, then opens to full screen; PLAY and REEL part around it. Fill box until the video arrives (swap the CanvasTexture in `scene.js` for a VideoTexture).
- **Two loops (three.js, pinned):** one cloud of dots: a sphere of nodes joined by lines (AI), which scatters and settles into a golden spiral, a grid of thirds and a loop (design).
- **Portal (three.js, pinned):** a picture grows to full screen, then you fall through a tunnel of wobbling line rings, Interstellar-style. The wobble grows with scroll speed.
- **Vectors:** each service has a small line drawing that draws itself on scroll and again on hover; a line runs through the process steps as you scroll.
- **Walker:** says a line when it lands (`data-say` on each perch), for Abhishek to review.
- **Type colour hierarchy:** ink for display, tone `#9A8571` for the quieter half of a display line (large text only), brown for body, muted for meta, orange only for marks and states. See the header of `home.css`.
- **Copy:** draft copy by Claude is marked `class="draft"` in `index.html`, for the humans to rewrite.
- **Speed:** HTML, CSS and two fonts are all that block first paint (about 59 KB compressed). GSAP, ScrollTrigger and Lenis are deferred (about 56 KB). three.js r160 (about 166 KB, from jsdelivr) and `scene.js` load only on the first scroll, pointer move, touch or key press, so speed tests, which never interact, never load them. This is how lusion.co scores well: the page that is measured is a light static shell, and the 3D arrives after it.

## 2026-11-10: first build of the home page

- `index.html`, `assets/css/home.css`, `assets/js/home.js` replace the earlier landing draft (`hil.css`, `hil.js`). Sections follow the IA: hero, about, loops, featured work, journey (placeholder copy), team, CTA, footer.
- Body font stand-in: **Outfit** (SIL OFL), self-hosted in `assets/fonts/`, until Mazzard arrives. Swap it in `home.css`.
- GSAP 3.12.5 with ScrollTrigger and Lenis 1.1.13 are served from `assets/js/vendor/` (licences in its README).
- Dots become lines: the hero's dot field stretches under the pointer and when scrolling; loop rings are dotted and stretch into dashes on hover; the journey track fills from dots to a line as you scroll.
- Images still needed from Abhishek, by keyword: the three project cards (voice AI call centre; video interview with an avatar; server room and on-prem documents), and portraits of Sahil and Abhishek.
- Placeholder copy (dotted underline in the page): the "What we do" section and the agency CTA.

## 2026-11-10: humour, the scroll character, fonts

- **Humour:** Claude writes the hover lines. The aim is a smile of recognition: small, human truths, in the spirit of "So much experience :O" on the resume button. Abhishek reviews them. Set them small, in the body face, so they stay minimal.
- **Scroll character:** the logo's figure is the human who travels with the reader through the page. It may walk, fall, wave, sit, ride the loop or draw itself on, as section 2 of `DESIGN.md` allows; its shape is never redrawn. Start from `experimental-assets/kit/video/mark.js`, `markbody.js` and `markfig.js`.
- **Fonts:**
  - Canela Thin: Abhishek's file is Commercial Type's desktop font (EULA, "All rights reserved"). Subset to Latin WOFF2 (14 KB) in `assets/fonts/local/`, which git ignores. It stays local until a Canela web licence is confirmed.
  - Mazzard (Pepper Type, Oleh Lishchuk, "All rights reserved"): the zip came from GraphicUX.com, not the foundry, and holds only MazzardH Black and Black Italic. Those are too heavy for body text and UI. Not set up yet; needs the text weights and a licence that allows web use.

## 2026-11-10: colour, and how the references work

- **Dark ground:** `#4A1E1A` (oxblood) in place of oryzo's green, for now.
- **Line and particle effects:** in the manner of igloo.inc. **Card and vector motion on scroll and hover:** in the manner of lusion.co. Build our own versions of these techniques; do not copy their code, models or media.

### How the references do it (studied 2026-11-10)

**adasilv2.framer.website (humour).** Every interactive element has a resting state and a hover state, and the hover state reveals a short, casual line under or beside it, set small in a plain sans: "So much experience :O" under a fanned stack of company logos, "Press me!" under a toolbox, "... thinking about moving pixels..." under the illustration. Objects move as they reveal: the logo stack fans out; project cards are folders that tilt, scale up and let their screens slide out while the description appears. Section subtitles are jokes too ("Blood, sweat, and tears were sacrificed", "Faking it until I made it"). Built with Framer component variants.

**igloo.inc (lines and particles).** One WebGL scene in three.js r165, with GSAP and ScrollTrigger driving a camera along the scroll. Behind the pointer runs a GPU fluid simulation (splat, curl, vorticity, divergence, pressure, advection passes); the fluid's velocity pushes the image, with a chromatic, rainbow-edged smear that follows the cursor. Particles are point sprites whose size scales with a `progress` value, so shapes assemble and dissolve as you scroll. Text is MSDF, drawn in the scene. Post-processing: bokeh, god rays, Kawase blur, SMAA, dithering. Cost: about 15 MB over 95 requests (KTX2 textures 10.5 MB, Draco models 0.5 MB, music 2.9 MB, JS 0.56 MB). Its own scroll handling barely responds to a normal wheel in an embedded browser.

**lusion.co (cards and vectors).** three.js r158 on three canvases, about 300 KB of JS and 186 KB of fonts before media. Scrolling is smoothed with heavy inertia. A thick ribbon draws itself across the page as you scroll, and a small video card beside the intro grows into the full-width reel. A thin outlined line trails the cursor. Headings are split into characters that rise and rotate into place. Project titles are odometers: each letter is a column of four copies that slides on hover with a stagger. Buttons roll their label up by 100% and fill their background, on `cubic-bezier(0.35, 0, 0, 1)` and `cubic-bezier(0.4, 0, 0.1, 1)`.

### What this means for our performance rule

igloo.inc and lusion.co both trade load time for spectacle; neither would load in under a second. To keep both, the page renders as plain HTML, CSS and inline SVG first, with all text present, and the WebGL layer (one canvas for the dot and line field and the pointer effects) loads after first paint and only on devices that can run it. Prefer a small WebGL library or raw WebGL over the full three.js where the effect allows.

## 2026-11-09: first session

### Who

- Sahil Tomar, AI solution architect, keeps the AI loop. He designed the logo.
- Abhishek, product designer, keeps the UI/UX (design) loop.
- Human in Loop is a side project the two of them run.

### Information architecture

**Global home page (`/`)**, in this order:

1. Hero
2. About us
3. The loops: a visualisation of the different loops. Each loop is a domain (AI, design, cyber and so on), and each opens that keeper's portfolio.
4. Featured work
5. Top services / creative ideas / journey
6. Team
7. Call to action (an agency CTA)
8. Footer

**Each loop page** (a keeper's portfolio, for example the design loop is Abhishek's): hero, about the domain, featured projects, services, testimonials, founder portfolio, blog loop, CTA for that loop, footer.

**Loops planned:** AI (Sahil), UI/UX (Abhishek). Later: Abyss-Admin, Cyber, possibly an agency. Only AI and design exist now.

**Also on the list:** SEO and GEO for the landing page, an `/agent` page, optimising the loops, `/blog` or `/daily-updates`, ranking.

### Direction

- **Mood:** minimal, professional, with a slight touch of luxury. The story matters as much as conversion: the page is designed as one experience, and every section moves the story along.
- **Type:** Canela Web Thin for headings `h1` to `h6`. Mazzard for body text and UI.
- **Colour:** oryzo.ai's warm palette, without its greens. From that site:

  | Name there | Value | Use |
  | --- | --- | --- |
  | white | `#FFEDD7` | warm cream ground |
  | lightest | `#F6E0C6` | a second, darker cream |
  | black | `#100904` | near-black text |
  | brown | `#382416` | deep brown |
  | grey-brown | `#6C5F51` | muted text |
  | sand | `#BBAC97` | lines, borders |
  | orange | `#DC5000` | accent |
  | green | `#445231`, `#5D6C49` | **not used**; their main background |
  | **oxblood (ours)** | **`#4A1E1A`** | **replaces the green as the dark ground, for now; may change once seen in use** (2026-11-10) |

- **Motion:** GSAP, scroll-driven, very smooth, with a sense of weight. Every scroll should glide.
- **A character that travels the page on scroll**, in the way oryzo.ai carries its product through the page.
- **Humour:** elements that talk on hover, in the way adasilv2.framer.website does. Illustrations, and buttons and cards that show a small remark when you hover over them.
- **Lines:** everything is made of dots, and a dot drawn out becomes a line. Use that for richer, minimal, interactive vectors that respond to hover. The current use of lines is not wanted as it is.
- **Performance:** loads in under a second; top scores.
- **Images:** Abhishek supplies them as WebP when asked, given a keyword.

### References

- adasilv2.framer.website: humour and communication design; hover remarks.
- flatlineagency.com: minimalism and type (it uses Canela Web Thin with Suisse Intl, on `#F3F0E9`).
- oryzo.ai: a character carried through the page on scroll; the warm palette.

## Open questions

- How loud the humour should be next to "minimal, slight luxury".
- A web licence for Canela Thin; Mazzard's text weights and a web licence.
- How to measure "under a second, top scores".
- What to keep from the current landing draft.
