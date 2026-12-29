# The page: layout, type, colour, motion, forms

## First screen

One large headline, one short sentence, one main button. Other actions are text links. Blur a picture of it by 10 px: one headline and one button should still stand out (the check script makes this picture).

## System

- Grid: 12 columns, 24 px gap, 72 px margins; phones 4 columns, 20 px margins. All of it in CSS variables.
- Spacing: 4, 8, 16, 24, 48, 96 px. Lines under 65 characters.
- Type: at most 2 families and 3 sizes per screen, in rem with `clamp()`. Large text line height 1.0 to 1.15, body about 1.5.
- Colour: one accent, for the main button, active states and one detail. Neutrals tinted slightly towards it. Text contrast 4.5:1, large text 3:1, measured over the picture behind it.

## Signs of a generic page

Purple gradients, glass cards, three equal feature cards, emoji as icons, badges above headlines, everything centred, numbers nobody can source, the same reveal on each section. If the page would suit another company after a change of logo, go back to the concept.

## Motion (level 2)

- Scroll position drives it, so it also runs backwards. Never take over normal scrolling.
- Animate `transform` and `opacity` only, in one `requestAnimationFrame` loop that sleeps when nothing moves.
- Every movement shows something the sentence says. Cut the rest.
- An opening sequence ends within about 1.2 seconds and plays once.
- Buttons: 150 ms hover, pressed scale 0.97, clear focus ring. One curve and a few durations, as variables.
- `prefers-reduced-motion`: the same content, complete and still.
- Text is in the HTML. If a script fails, nothing stays invisible.

## Forms

- Few fields, visible labels, the right `type` and `autocomplete`, fields at least 44 px high with 16 px text.
- States in place: missing details, sending, sent, failed. On failure keep what was typed and show another way to reach the owner.
- Say "sent" only after the service confirms. With no answer after 15 seconds, say it may have arrived.
- A hidden trap field against spam. No secret keys in the page.

## Menu and pages

The menu marks the current section and works by keyboard. Its links land on readable text, not an empty moment of an animation. Style the 404 and error pages.
