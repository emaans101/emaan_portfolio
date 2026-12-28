# Emaan Fatima portfolio, version 2

A static site in plain HTML, CSS and JavaScript. No installation, build step or libraries.

## Run it
Open `index.html` in a browser. To edit with live reload, open the folder in VS Code and use the Live Server extension.

## Files
| File | What it holds |
| --- | --- |
| `index.html` | All the text and sections, in page order |
| `style.css` | The design. Colours are the variables at the top |
| `gallery.js` | Every photograph's caption, category and size, plus the groups that belong together |
| `script.js` | Navigation, hero, robot arm, milestones, gallery and photo viewer |
| `assets/` | Photographs, fonts and icons |

## Common edits
- **Add a photograph:** save it as `assets/my-photo.webp`, then add a line to `GALLERY` in `gallery.js` with its real width and height. To show it with a project, add its id to that project's list in `GROUPS`.
- **Change contact details:** edit the `contact` section and the footer in `index.html`.
- **Add a skill:** copy a `<span>` inside `<dl class="tools">` in `index.html`.

## Before publishing
- Set `og:image` in `index.html` to the full web address of `assets/og.jpg`, so link previews show the picture.
- Check that the people in group photographs are happy to appear on a public site.
- The email address and phone number are visible to everyone who visits.

## Notes
- `portrait-cutout.webp` is `portrait.webp` with the white background removed. The face is unchanged.
- The certificate ID on `gaotek-cert.webp` is masked.
- `mih-gitex.webp` is kept but not shown, because it is the same photograph as `ayn-exhibit.webp`.
- Animations switch off for visitors who ask their device for reduced motion, and all sections and project photographs still show without JavaScript. Only the filterable gallery needs it.
- Fonts are Hubot Sans, Mona Sans and Reenie Beanie, under the SIL Open Font License (see `assets/fonts/`).

## Skill logos

Logos live in `assets/logos/`. They come from Devicon (MIT), Simple Icons (CC0) and SVGL (MIT), and belong to their respective owners. SQL uses a drawn icon. To add a skill, copy a line in the `skills` section of `index.html` and change the logo file and name.

## Wins ruler

Each win under "Wins so far" has a position, `--x`, from 0 (1 June 2026) to 100 (31 December 2026). To move the "Now" marker, change `98.1` in `script.js` and `--play` in `style.css`.
