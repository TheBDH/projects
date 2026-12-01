# From concentration to career

## Article site implementation plan

Working folder: `2026/11/post-grad-employment/` in `TheBDH/projects`. Recent projects use a day directory beneath the month. Before the site goes live, confirm with the desk which publication date belongs in the URL. If the desk wants a dated URL, place the project folder under that date before launch. All asset paths should be relative.

The November 30 Article tab supplies the order of the reporting and 21 chart slots. Use editorial prompts as visible prototype copy. Use labeled, full-size chart placeholders, with each source ID kept alongside its slot. The final copy, figures, chart titles and published embeds can then be replaced independently of the camera sequence. Reconcile the sequence with the approved Article tab before launch. The draft’s sourcing tables, editing notes and cut material are outside the article. [Article tab](https://docs.google.com/document/d/10gqea50FlqpNsLe0SxEnT-jFIXMizjMe2DcAvtAJAac/edit?tab=t.14mzjt2pozhy) · [Chart index, Sheet1](https://docs.google.com/spreadsheets/d/16NkHt3vYWaZY-vOJ1M7fo8c0VSw85r_p18atUemYi8E/edit)

### Illustration files

`BDH Website Graphics (SVG files)/` holds the 56 original Illustrator exports. The page loads cropped or layered web copies from `assets/`. The six illustrated road markings are inline in `index.html` so they can move individually. The web copies use artwork from 51 source files. The five alternate exports are the assembled gates, a second school exterior, a second hospital exterior, `Sky 15` (the university exterior), and `sky.svg` (the same silhouette as `Sky 24`).

The day and sunset skies, clouds, and two hill panoramas retain the source artboard names in their SVG comments. All 13 hill illustrations and all six numbered clouds appear along the route. The moving Jeep uses the separate body and wheels, and the reduced-motion view uses the assembled Jeep.

### Opening and road

1. Frame the illustrated computer so it fills most of the first viewport. Set the headline, deck and bylines as live text, visible before the reader scrolls. Use a terminal prompt, a blinking block or bar immediately after the last headline character, and a “Searching” line. Sample headline for layout: “Where do Brown students work after graduation?” Label the deck and bylines for replacement. Use the supplied computer’s colors and illustrated details. Size the computer around the copy on portrait screens, allowing its outer edges and keyboard to crop first.
2. Build the loading symbol on a three-by-three grid. Keep the center empty and exactly seven perimeter cells lit. Advance the single perimeter gap around the ring in discrete steps so the square pixels retain their orientation. A bouncing downward caret at the bottom of the viewport cues scrolling. The search animation is part of the illustration and the reader can begin immediately.
3. On downward scroll, enlarge the symbol around its empty center. Reveal the closed Van Wickle Gates inside that opening. Once the gates fill the frame, open the left and right leaves about their outer hinges, bring the Jeep up from below the screen, and drive it through onto the road. Reversing the scroll retraces the sequence.
4. Keep the rear of the Jeep in view between stops. Use passing road markings, moving hills, clouds and a slight chassis bounce to convey travel. Advance the sun with progress along the route. After the fifth interior, return to the Jeep for the sunset and credits.

### Five stops and the order of the reporting

Each building appears once as a destination. These are proposed chapter breaks. Place the opening lede and survey-method introduction on the first board before the first chart pair. Use the workplace as a setting for a chapter containing several career paths. Each numbered entry below is a distinct placeholder for copy or a chart group, in reading order.

| Stop and reading surface | Content to place, in order |
| --- | --- |
| **1. Bank** · large dark wall display | 1. Introduce the question about concentrations and careers. Explain the survey source, cohorts and timing using approved wording. 2. Economics industries and employers pair. 3. Summarize the five-year industry and employer findings. 4. Second economics chart pair. 5. Explain preparation and career relatedness, then introduce David Laufer and his reflection on Brown’s intellectual environment. 6. Introduce Dániel Prinz’s path through mathematics-economics, the survey findings, and his account of communication and research. The current text has no separate mathematics-economics chart slot. |
| **2. School** · chalkboard | 1. Computer science chart pair. 2. Explain the survey findings and employers. 3. Tell Ellen Walker’s route into CS and teaching, followed by John Wilson’s move from the tech industry into the classroom. 4. Introduce Margalit Edelman. 5. Give the Hispanic studies finding followed by the political science finding. 6. Return to Edelman’s account of using Spanish across jobs. |
| **3. University** · large front window, adapted as a presentation surface | 1. Environmental studies/science chart pair and findings, followed by Anthony Rivera on observation and policy work. 2. Independent concentration chart pair and findings, followed by Diana Revkin on design training and her career. 3. Semiotics chart pair and findings, followed by Lauren Corrao on film studies and production. Use the blue window frame to introduce the surface, then give the reading area an opaque backing for contrast. |
| **4. Hospital** · broad wall beside the small window | 1. Ethnic studies chart pair and finding, followed by Yen Tran’s route from research to finance and consulting. 2. Comparative literature chart pair. 3. Introduce April Wazeka’s route into medicine, insert the comparative literature findings, then return to her reflection on understanding patients. Keep this order even though the hospital visually anticipates the second profile. |
| **5. Tech office** · wall above the desks | 1. Engineering chart group. 2. Explain the findings and introduce John Feehrer’s hardware career, teamwork and writing. 3. Physics chart pair. 4. Give the physics and literary arts findings, then close with William Hicks on how the two disciplines shaped his career. Return to the road for sunset, followed by approved credits and source information. |

### Chart placeholders

IDs run left to right in document order. “Relatedness” means the relationship between the degree and career. “Preparation” means how well alumni felt their studies prepared them. Keep the physics pair in its own order. The final physics pair is indexed under physics even though the accompanying prose discusses two concentrations.

| Stop | Visible placeholder subjects | Datawrapper IDs |
| --- | --- | --- |
| Bank | Economics industries after graduation · top employers | `cc2vs` · `ZHBFC` |
| Bank | Economics follow-up chart 1 · follow-up chart 2, before the preparation and relatedness passage. Confirm the two display titles from the published charts. | `WRB6C/3` · `6IPys/2` |
| School | CS top employers · companion CS chart, title to confirm | `zl0bQ` · `ZSgMt/1` |
| University | Environmental studies/science relatedness · preparation | `D05I5` · `mkzVA` |
| University | Independent concentration relatedness · preparation | `zF6nZ` · `GXnM6` |
| University | Semiotics relatedness · preparation | `eSjk5` · `WRZeZ` |
| Hospital | Ethnic studies relatedness · preparation | `HXAjU` · `pIsuF` |
| Hospital | Comparative literature relatedness · preparation | `ZOt8X` · `s7PMA` |
| Tech office | Engineering relatedness · preparation · top employers | `LAmoa` · `Cg3S1` · `rXfW9` |
| Tech office | Physics preparation · relatedness | `f9V1w` · `V0kWC` |

### Entering and reading a room

- Establish the exterior while the Jeep stops. Aim at an individual window, zoom through it, and reveal the interior. Then rotate and enlarge the selected surface until it faces the reader squarely and fills the available reading width. Give each asset its own window target, surface corners and portrait crop. Use the supplied interiors with small framing or backing adjustments where needed.
- Keep a single vertical document scrollbar. During a board section, pin the room artwork behind a clipped reading area and let ordinary page scroll move the article through it. The first blocks fill available space. Subsequent blocks enter from below and push earlier ones above the board. Keep text selectable and chart frames upright at their final display size.
- Reveal each chart group as a unit. Give embeds reserved space, load them ahead of the reveal, and use their reported heights when available. Keep related charts side by side without tabs or a switcher. On phones, first reclaim the full viewport width and test the actual embed labels at readable type sizes. If a pair or trio still cannot fit, retain the side-by-side row with local horizontal overflow and a visible edge cue. Vertical swipes elsewhere continue to advance the article.
- Keep a top **Next** button during travel and camera transitions. It smoothly traverses the same scroll interval as manual input and stops at the next reading block. Once the reader is on a board, ordinary scrolling moves through its content. After its last block clears, enable Next for the journey to the next stop. Allow wheel, touch or keyboard input to interrupt automatic travel. Scrolling backward restores earlier positions, including board content.
- After the last passage on each board, reverse the surface zoom and rotation, pull back through the exterior window, and reveal the waiting Jeep before travel resumes.

### Implementation and checks

Use static HTML, CSS and ES modules. The November endowment feature uses static files, Scrollama and custom scroll animation. Fall Poll uses static HTML with Datawrapper embeds, and Election Day uses local CSS and JavaScript for its front end. This feature needs continuous scroll progress for its camera and ordinary HTML for prose and embeds. A sticky scene, SVG layers, and a small controller that interpolates transforms between measured scroll positions cover those needs without a build step. [Endowment](https://github.com/TheBDH/projects/tree/main/2026/11/21/endowment) · [Fall Poll](https://github.com/TheBDH/projects/tree/main/2026/11/23/fall-poll) · [Election Day](https://github.com/TheBDH/projects/tree/main/2026/11/03/election-day)

1. Lay out the entire article in semantic HTML with labeled placeholders and the chart groups above. Give each block a stable ID. Keep per-building camera coordinates separate so editors can revise copy or change an embed without retiming five scenes by hand.
2. Build the computer, gate reveal and road. Optimize the illustrations as web copies, especially the gate layers. Load the opening first and prepare the next room while the reader is in the current one.
3. Implement one complete room entrance, board, exit and return to road, then apply the mechanism to the four other rooms. Set transition lengths independently from reading lengths. Recalculate board travel when fonts, charts, the viewport or orientation change. Use the same progress calculation for the Next button and manual scrolling.
4. Honor the device’s reduced-motion preference. Show the computer, open gates, road, five interiors and sunset as stable views. Replace zooms, rotations, bounce and the animated loader with direct scene changes. Readers can still scroll every board and use Next. This uses the same article and artwork. [W3C guidance on animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
5. Before release, review the sequence against the approved copy, confirm chart titles and embed versions, test resizing on working Datawrapper frames, and check all five stops forward and backward. Test a narrow phone in portrait, a short landscape viewport, keyboard scrolling, interrupted Next travel, reduced motion and a slow chart response. Keep every paragraph and figure reachable if a chart fails or camera animation is unavailable.
