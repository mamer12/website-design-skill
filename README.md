# Website design skill

A skill for [Claude Code](https://claude.com/claude-code) that designs and builds websites with you, from the first question to the live address.

It asks before it builds. You choose how far to go:

1. **Clean 2D:** strong type and layout
2. **Rich motion:** animation that follows the scroll
3. **2D with 3D parts:** a 3D opening, product or background
4. **Full 3D world:** scroll through scenes with characters, camera moves and sound

## How it works

1. **Interview:** three or four short rounds of questions
2. **Plan:** one page. You approve it
3. **Sample:** one finished screen on desktop and phone. You approve the look
4. **Build:** the rest, with pictures as it goes
5. **Check:** a script photographs and tests every page
6. **Launch:** only after your yes

It covers right-to-left languages, visitors without 3D or JavaScript, reduced motion, forms, speed and search engines.

## Install

```bash
git clone https://github.com/mamer12/website-design-skill
cp -r website-design-skill/skills/designing-websites ~/.claude/skills/
```

Then ask Claude Code for a website, or type `/designing-websites`.

## The check script on its own

From a project with Playwright, with your site running:

```bash
node ~/.claude/skills/designing-websites/scripts/check-site.mjs http://localhost:3000 --pages /,/about
```

It exits with 1 when it finds a fault, and saves pictures in `.site-check`.

## Licence

MIT
