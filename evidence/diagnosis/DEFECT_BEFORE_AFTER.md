# Defect diagnosed and fixed (M2)

**Symptom:** When using the keyboard only, pressing Tab on the public page eventually moved focus to an
invisible button. Nothing on screen showed where the focus was. This happened even when no message was showing.

**Before evidence:** Tab order recorded with Playwright in Chrome on the public page, no message shown
(16 stops; the last stop is the hidden close button of the message bar):

    a:Skip to booking form | a:PetCareHub | a:Services | a:How it works | a:Staff sign in |
    input[service=Grooming] | input[petType=Dog] | input[pet] | input[name] | input[email] |
    input[date] | textarea[notes] | button:Request booking | input[password] | button:Sign in | button:×

**Root cause (file and line):** `public/render.js`, in `render()`. When `state.message` is empty, the message bar
was only moved off screen with the CSS class `is-empty` (transform and opacity in `public/style.css`).
That hides it visually, but its close button (`#dismiss`) was still a focusable element, so it stayed in the Tab order.

**Fix:** `public/render.js` now also sets `document.querySelector('#dismiss').hidden = !state.message;`,
so the close button is removed from the Tab order whenever there is no message.
Commit hash: [add the commit hash of this fix from your repository]

**After evidence:** Same test after the fix (15 stops, no invisible button):

    a:Skip to booking form | a:PetCareHub | a:Services | a:How it works | a:Staff sign in |
    input[service=Grooming] | input[petType=Dog] | input[pet] | input[name] | input[email] |
    input[date] | textarea[notes] | button:Request booking | input[password] | button:Sign in

When a message is showing (for example after signing in) the close button is still reachable, as expected
(see `evidence/ui/RESULTS.md`, Keyboard only). `npm test` and `npm run evidence` still pass after the fix.
