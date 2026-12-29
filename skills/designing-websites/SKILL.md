---
name: designing-websites
description: Use when someone wants a website, landing page, portfolio, shop front or product site designed, built, redesigned or made more impressive, in 2D, with scroll animation, with 3D parts or as a full 3D experience. Also for requests such as "make it premium", "it looks like AI slop", "make people say wow", or a site that must work in several languages or right to left.
---

# Designing websites

## The idea

A website is one message to one kind of person, with one thing for them to do. Find those out first, prove the look on one screen, then build the rest.

Three gates belong to the user. At each one, show the thing, ask one question, and **end your turn**. Silence is not a yes. A yes to one gate is not a yes to the next.

| Gate | What they approve | What waits for it |
|---|---|---|
| 1. Plan | The written brief and one concept | Site code and installs. Each downloaded model or tool still needs its own yes |
| 2. Sample | One finished screen, seen on desktop and phone | Every other section |
| 3. Launch | The checked site, and where it goes | Deploying, pushing, publishing |

Keep a task list with the seven steps below and mark the gates in it.

## 1. Look

Read what exists before asking: the folder, the current site, logo, photos, texts, git history. Never ask what these already answer. If the site is live, work on a branch, and list the pages, forms and links that must survive.

## 2. Interview

Ask in 3 or 4 short rounds of up to 4 clickable questions, each option saying what it costs or changes, with your pick first. Read [references/interview.md](references/interview.md) before round one: it holds the rounds and the follow-ups.

Always ask, even when the user is in a hurry, because only they know:

- who it is for, and the one thing a visitor should do
- the facts and proof it may state
- **how much motion and depth: the four levels below**
- languages, and who checks each one
- what they like and hate, by example

Choices are clickable. Names, addresses, hours, facts and links are typed: ask for them in the same message.

"Be quick" or "you decide" shortens the interview to one round, the short version in the reference. Choose the rest yourself and say so in the plan. Facts are the exception: never choose or guess them.

| Level | What the visitor gets | Cost to say out loud |
|---|---|---|
| 1. Clean 2D | Type, layout, small hover effects | Fastest to build and load |
| 2. Rich motion | Scroll-driven scenes, reveals, layers | More tuning, still light |
| 3. 2D with 3D parts | A normal page with a 3D opening, product or background | Needs a good 3D model, heavier |
| 4. Full 3D world | Scrolling moves a camera through scenes | Many times the work; phones and older computers need a second version |

Say which level you would pick for their goal and why. Then build the one they choose. If the request already names a level, confirm it with its cost instead of asking openly.

## 3. Plan (gate 1)

Write `docs/website-brief.md`, one page:

1. **Goal:** visitor, action, how they will judge success
2. **Message:** the one headline, and what each section adds to it
3. **Facts:** every claim with its source. Anything without one is left out or listed as a question, also when it slipped into a plan they approved
4. **Concept:** one idea that belongs to this subject and no other. Offer 2 or 3, each in a sentence with what the visitor sees, and your pick
5. **Look:** one accent colour, neutrals, 1 or 2 typefaces, 3 text sizes per screen
6. **Motion level**, languages, technology, where it will be hosted
7. **Not included**

Show it in the chat in short form. Ask: "If this plan is right, which concept shall I build the sample from?" End your turn.

## 4. Sample (gate 2)

Build one screen to the finished standard: real text, real pictures, its motion, its phone version. Usually that is the first screen. For levels 3 and 4 it is the scene with the main object or character, since a weak model cannot be saved later. With a right-to-left language, show the sample in both directions.

No pictures from them yet? Build on type, colour and drawing, and mark the photo places clearly. Never pass off stock or generated pictures as their work, products or people.

Take pictures at 1440 and 390 px wide, look at them, fix what you see, then show them with the running address. Ask: "What feels wrong here, or shall I build the rest like this?" End your turn.

If they reject it, change the idea, not the details. Two rejections of the same part mean the method is wrong: stop adjusting and offer a different way to make it, or a concept that does not need it.

## 5. Build

Read the reference for the chosen level first:

- Levels 1 and 2, and the page around levels 3 and 4: [references/page.md](references/page.md)
- Levels 3 and 4: [references/three-d.md](references/three-d.md)
- More than one language, or right to left: [references/languages.md](references/languages.md)

Reuse the approved sample's values everywhere. Send pictures after each section or scene as progress. That does not need a yes, unless something differs from the plan.

## 6. Check

```bash
node <this skill's folder>/scripts/check-site.mjs http://localhost:3000 --pages /,/ar
```

It needs Playwright in the project (`npm i -D playwright`). It photographs each page on desktop, on a phone, with reduced motion, without JavaScript and without WebGL. It reports errors, sideways scrolling, controls without names and pauses while scrolling. For a site with a loading screen add `--ready "<CSS selector that matches once it is gone>"`. Fix every FAIL. **Open every contact sheet and look**: the script finds faults, not ugliness. Then do the list in [references/launch.md](references/launch.md).

## 7. Launch (gate 3)

Show the pictures, what was checked, and what could not be (real phones, sound, a real form message). Ask: "Shall I publish this to [exact address]?" End your turn. After a yes: publish, then open the live address and check it again.

## When you are tempted to skip a gate

| Thought | What to do |
|---|---|
| "They want it today, waiting wastes time" | A rejected site wastes more. Send the sample early and make the question quick to answer |
| "They want to see the whole thing at 5 and are not answering" | A deadline is not a skipped gate. Finish the sample, draft the other texts, send both with the question, say what will be missing at 5, then end your turn |
| "The plan was approved, so the look is too" | Words do not show a look. Gate 2 stands |
| "3D is too risky, I will just do 2D" | Say so with the reason, and let them choose |
| "I will put in a number and change it later" | It will ship. Leave a visible gap or cut the line |
| "The deploy command works and they sounded happy" | Publishing needs its own yes |

If the user says in plain words to skip a gate ("no review, just deploy"), do that, and tell them once what will not have been checked. The script and the "Safe" list in the launch reference still run. Fix quick faults and publish, but stop for a leaked secret, a broken page or a form that loses messages. If sections are unfinished, ask whether to publish without them.
