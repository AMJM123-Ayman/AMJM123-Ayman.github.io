# amjm123-ayman.github.io

Personal portfolio of **Ayman Ashraf Jaber** — software engineer working across **.NET**, **PHP** and **Node.js**.

**Live:** https://amjm123-ayman.github.io

Hand-written HTML, CSS and JavaScript (ES modules) — no framework, no build step.

- `index.html` — page content
- `assets/styles.css` — design tokens (dark theme, .NET violet accent, Geist type) and components
- `assets/gl.js` — WebGL hero: a domain-warped noise shader that follows the cursor; pauses off-screen
- `assets/main.js` — GSAP + ScrollTrigger + SplitText animation, Lenis smooth scroll, pinned horizontal projects, 3D tilt and magnetic buttons, interactive request trace, typing terminal, live GitHub data, `Ctrl K` command palette
- `assets/content.js` — code samples, request-trace steps (.NET / Laravel / NestJS) and terminal script

Libraries load from jsDelivr: GSAP 3.15.1, Lenis 1.3.30.
Motion respects `prefers-reduced-motion`; the page still works if the CDN or WebGL is unavailable.

Run locally:

```bash
python -m http.server 5173
```
