# aymanjaber.runasp.net

My personal site. Plain HTML, CSS and JavaScript (ES modules), no framework and no build step.

**Live:** https://aymanjaber.runasp.net

## Files

- `index.html`: the page itself
- `assets/styles.css`: colours, type and components (dark theme, Geist font)
- `assets/gl.js`: the WebGL background in the hero, a noise shader that follows the cursor and pauses when it's off screen
- `assets/main.js`: animations (GSAP, ScrollTrigger, Lenis), the request trace, the terminal, the Ctrl+K menu and the GitHub section
- `assets/content.js`: the code samples, request trace steps (.NET and Laravel) and terminal script

## Run it locally

Any static server works, for example:

```
python -m http.server 8000
```
