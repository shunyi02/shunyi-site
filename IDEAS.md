# Ideas backlog

Things to add to the site later, ordered by priority. Builds on the 3D scenes (`assets/scene3d.js`) and the
game layer (tilt cards, quest-log timeline, skill slots, `assets/achievements.js`).

## Worth doing next

1. **Experience object on the desk.** Experience is the only section the desk doesn't link to. Add a small
   trophy or framed certificate to the desk that links to `#experience`, with the same hover and click as the
   other objects (add it to the `items` list of `deskScene` in `assets/scene3d.js`).
2. **A bigger 3D desk on phones.** At phone width the desk is small. Make the canvas taller there, or let
   visitors drag to turn it.
3. **Dark mode.** The site is light-only. Flip the four-colour system to a dark page with the same blue and
   lime accents, and redraw the desk in those colours.

## More game feel

4. **Hidden extras.** The Konami code (↑↑↓↓←→←→BA) makes the dino jump or the desk spin, as a hidden eighth
   achievement.
5. **A playable dino.** Press Space while the footer is on screen and the dino jumps over cactuses, like
   Chrome's offline game, with a score.
6. **Section titles with a game feel.** For example, Projects becomes "Selected work" with a level number.
   Hold back here: recruiters need plain section names.

## Polish

7. **Sound effects, off by default.** A small mute toggle and soft clicks on hover or unlock.
8. **A real photo.** Swap the "SY" logo for a headshot; `index.html` already has a placeholder comment for it.

Suggested order: 1, 2 and 3 first (they fill real gaps), then 5 for one stand-out playful feature.
