# VaultSafe

A local encrypted password manager using Web Crypto AES-GCM, search, copy actions, and an explicit lock workflow.

## Rebuild quality

This version was rebuilt as an independent project. It does **not** share one copied visual template with the other projects in this collection.

- **Design direction:** Private vault aesthetic with deep emerald security styling.
- Semantic, formatted HTML
- Dedicated project-specific stylesheet
- Readable, formatted JavaScript
- Responsive desktop and mobile layouts
- Browser-local data persistence where appropriate
- No inline `<style>` blocks or static `style="..."` attributes in `index.html`
- GitHub Pages friendly for the frontend

## Project structure

```text
vaultsafe/
├── index.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       └── app.js
├── screenshots/
│   ├── desktop.png
│   └── mobile.png
├── docs/
│   └── ARCHITECTURE.md
├── README.md
├── LICENSE
└── .gitignore
```

## Screenshots

### Desktop Preview

![Desktop Preview](screenshots/desktop.png)

### Mobile Preview

<p align="center">
  <img src="screenshots/mobile.png" alt="Mobile Preview" width="360">
</p>


## Run locally

### Option 1 — Python

```bash
python -m http.server 5500
```

Then open `http://localhost:5500`.

### Option 2 — VS Code Live Server

1. Open this folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html`.
4. Choose **Open with Live Server**.

## GitHub Pages

1. Create a new GitHub repository.
2. Push this project folder to the repository root.
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**.
5. Select `main` and `/ (root)`.
6. Save and wait for GitHub Pages to publish the site.

## Notes

- The frontend runs without a build step.

## Author

- GitHub: **shawn-cse**
- Email: **shawnazd@gmail.com**

## License

MIT
