# From concentration to career

## Article site implementation plan

The working folder is `2026/11/30/employment/` in `TheBDH/projects`. Before the site goes live, confirm the publication date in the URL with the desk. All asset paths should be relative.

The December 1 Article tab supplies the headline, deck, byline and reporting through William Hicks’s closing quote. Preserve its paragraph order and links when revising the page. The 21 published charts use their own headlines and survey descriptions. [Article tab](https://docs.google.com/document/d/10gqea50FlqpNsLe0SxEnT-jFIXMizjMe2DcAvtAJAac/edit?tab=t.14mzjt2pozhy) · [Chart index, Sheet1](https://docs.google.com/spreadsheets/d/16NkHt3vYWaZY-vOJ1M7fo8c0VSw85r_p18atUemYi8E/edit)

### Illustration files

`BDH Website Graphics (SVG files)/` holds the 56 original Illustrator exports. The page loads cropped or layered web copies from `assets/`. The six illustrated road markings are inline in `index.html` so they can move individually. The source folder also includes alternate exports of the gates, exteriors, and sky.

The sky uses five illustrated contours with opaque gradient fills. Their colors warm in place during the drive. All 13 hill illustrations and all six numbered clouds appear along the route. The moving Jeep uses the separate body and wheels, and the reduced-motion view uses the assembled Jeep.

### Opening and road

1. Frame the illustrated computer so it fills most of the first viewport. Set the headline, deck and bylines as live text, visible before the reader scrolls. Show a shell command above the headline and a search indicator below the byline. The glass and scan lines belong to the illustrated monitor. Use the supplied computer’s colors and illustrated details. Place the Herald wordmark on the lower bezel. On portrait screens, fit the case, keyboard and mouse with background visible on both sides.
2. Build the loading symbol on a three-by-three grid. Keep the center empty and exactly seven perimeter cells lit. Advance the single perimeter gap around the ring in discrete steps so the square pixels retain their orientation. The search animation is part of the illustration and the reader can begin immediately.
3. On downward scroll, enlarge the symbol around its empty center. Reveal the closed Van Wickle Gates inside that opening. Once the gates fill the frame, open the left and right leaves about their outer hinges, bring the Jeep up from below the screen, and drive it through onto the road. Reversing the scroll retraces the sequence.
4. Keep the rear of the Jeep in view between stops. Use passing road markings, moving hills, clouds and a slight chassis bounce to convey travel. Advance the sun with progress along the route. After the fifth interior, return to the Jeep for the sunset and credits.

### Five stops and the order of the reporting

The five stops follow the live article’s reading order.

| Stop and reading surface | Reporting |
| --- | --- |
| Bank · dark wall display | Survey introduction and methodology, economics and mathematics-economics, David Laufer and Dániel Prinz |
| School · chalkboard | Computer science, Ellen Walker and John Wilson, followed by Margalit Edelman on Hispanic studies and political science |
| University · front window | Environmental science and Anthony Rivera |
| Hospital · wall beside the small window | Ethnic studies and Yen Tran, comparative literature and April Wazeka, independent concentration and Diana Revkin, then semiotics and Lauren Corrao |
| Tech office · wall above the desks | Engineering and John Feehrer, then physics, literary arts and William Hicks |

### Published charts

IDs run left to right in document order. “Relatedness” means the relationship between the degree and career. “Preparation” means how well alumni felt their studies prepared them. Keep the physics pair in its own order. The final physics pair is indexed under physics even though the accompanying prose discusses two concentrations.

| Stop | Chart subjects | Datawrapper IDs |
| --- | --- | --- |
| Bank | Economics industries after graduation · top employers | `cc2vs` · `ZHBFC` |
| Bank | Economics relatedness · preparation, from the Economics row of the chart index | `FlhNI` · `YrQWi` |
| School | CS top employers · industries | `zl0bQ` · `ZSgMt/1` |
| University | Environmental studies/science relatedness · preparation | `D05I5` · `mkzVA` |
| Hospital | Ethnic studies relatedness · preparation | `HXAjU` · `pIsuF` |
| Hospital | Comparative literature relatedness · preparation | `ZOt8X` · `s7PMA` |
| Hospital | Independent concentration relatedness · preparation | `zF6nZ` · `GXnM6` |
| Hospital | Semiotics relatedness · preparation | `eSjk5` · `WRZeZ` |
| Tech office | Engineering relatedness · preparation · top employers | `LAmoa` · `Cg3S1` · `rXfW9` |
| Tech office | Physics preparation · relatedness | `f9V1w` · `V0kWC` |

### Entering and reading a room

- Establish the exterior while the Jeep stops. Start with the original window or door. Fade in the room inside that opening as the camera moves through it. Then rotate and enlarge the selected surface until it faces the reader squarely and fills the available reading width. Give each asset its own window target, surface corners and portrait crop. Keep the perspective of the illustration until the selected surface fills the viewport.
- Keep a single vertical document scrollbar. During a board section, pin the room artwork behind a clipped reading area and let ordinary page scroll move the article through it. The first blocks fill available space. Subsequent blocks enter from below and push earlier ones above the board. Keep text selectable and chart frames upright at their final display size.
- Fade each chart group into view over the same scroll distance as a paragraph. Give embeds reserved space, load them ahead of the reveal, and use their reported heights when available. Keep related charts side by side without tabs or a switcher. On phones, first reclaim the full viewport width and test the actual embed labels at readable type sizes. If a pair or trio still cannot fit, retain the side-by-side row with local horizontal overflow and a visible edge cue. Vertical swipes elsewhere continue to advance the article.
- Use ordinary wheel, touch and keyboard scrolling throughout the journey. Scrolling backward retraces the route.
- After the last passage on each board, reverse the surface zoom and rotation, pull back through the exterior window, and resume driving. As the Jeep passes the building, its façade grows larger and exits on its own side of the road.

### Implementation and checks

Use static HTML, CSS and ES modules. The November endowment feature uses static files, Scrollama and custom scroll animation. Fall Poll uses static HTML with Datawrapper embeds, and Election Day uses local CSS and JavaScript for its front end. This feature needs continuous scroll progress for its camera and ordinary HTML for prose and embeds. A sticky scene, SVG layers, and a small controller that interpolates transforms between measured scroll positions cover those needs without a build step. [Endowment](https://github.com/TheBDH/projects/tree/main/2026/11/21/endowment) · [Fall Poll](https://github.com/TheBDH/projects/tree/main/2026/11/23/fall-poll) · [Election Day](https://github.com/TheBDH/projects/tree/main/2026/11/03/election-day)

1. Lay out the entire article in semantic HTML with the live article copy and the chart groups above. Keep per-building camera coordinates separate so editors can revise copy or change an embed without retiming five scenes by hand.
2. Build the computer, gate reveal and road. Optimize the illustrations as web copies, especially the gate layers. Load the opening first and prepare the next room while the reader is in the current one.
3. Implement one complete room entrance, board, exit and return to road, then apply the mechanism to the four other rooms. Set transition lengths independently from reading lengths. Recalculate board travel when fonts, charts, the viewport or orientation change.
4. Honor the device’s reduced-motion preference. Show the computer, open gates, road, five interiors and sunset as stable views. Replace zooms, rotations, bounce and the animated loader with direct scene changes. Readers can still scroll every board. This uses the same article and artwork. [W3C guidance on animation from interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
5. Before release, review the sequence against the approved copy, confirm chart titles and embed versions, test resizing on working Datawrapper frames, and check all five stops forward and backward. Test a narrow phone in portrait, a short landscape viewport, keyboard scrolling, reduced motion and a slow chart response. Keep every paragraph and figure reachable if a chart fails or camera animation is unavailable.
