# Gayatri's Little Universe

## Run locally
Needs internet for Three.js, GSAP and fonts (loaded from CDNs).
    cd gayatri-universe
    python3 -m http.server 8000
Open http://localhost:8000 on your computer. For a phone on the same Wi-Fi, open http://YOUR-COMPUTER-IP:8000.

## Personalize
Edit `config.js`: names, birthday, promise text, letter, final message, photo captions.
Photos live in `assets/photos/` (1.jpg to 8.jpg). Replace a file to swap a photo.

## Deploy free
- Netlify: go to app.netlify.com/drop and drag the whole folder in. You get a link right away.
- Cloudflare Pages: Create project > Direct Upload > upload the folder.
- GitHub Pages: push the folder to a repo, then Settings > Pages > deploy from main.
The link is unlisted, but anyone who has it can open it. Share it only with Gayatri.

## Files
index.html (structure), style.css (look), config.js (your words), app.js (3D, effects, audio, flow), assets/photos/.
