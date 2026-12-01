# 💖 A Question For You

A small, mobile-friendly date invitation built with **HTML5, CSS3, and vanilla JavaScript**. It walks through five sweet steps:

1. The invitation (with a playful "No" button that dodges)
2. Pick a place
3. A short "Perfect!" transition
4. Pick a date and pickup time
5. A date ticket with a copy-to-share button

There is no build step and nothing to install. The Google Font and Twemoji assets load from CDNs.

## Preview it locally

Open `index.html` in your browser by double-clicking it.

For a local web server (handy for testing the clipboard button), run this in the project folder:

```bash
python -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

## Project files

- `index.html` — the page structure and the five views
- `style.css` — the romantic theme, layout, buttons, ticket, and animations
- `script.js` — page navigation, the dodging "No" button, date validation, and copy-to-clipboard logic

## Deploy to GitHub Pages

### 1. Create the repository on GitHub

1. Sign in at <https://github.com>.
2. Click the **+** button in the top-right corner, then choose **New repository**.
3. Give it a name, for example `date-plan`.
4. Leave **Add a README file**, **.gitignore**, and **license** unchecked — this project already has its files.
5. Choose **Public** (free GitHub Pages sites require a public repository), then click **Create repository**.

### 2. Push this folder to GitHub

Open a terminal in this project folder and run the commands below. Replace `YOUR-USERNAME` and `YOUR-REPO` with your own details.

```bash
git init
git add .
git commit -m "Add date invitation site"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

If Git asks for your name and email first, set them once:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

### 3. Enable GitHub Pages

1. Open your repository on GitHub.
2. Click **Settings**.
3. In the left sidebar, click **Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
5. Set **Branch** to **main** and the folder to **/ (root)**.
6. Click **Save**.
7. Wait 1–2 minutes, then refresh the page. GitHub will show the live URL.

Your site will be available at:

```text
https://YOUR-USERNAME.github.io/YOUR-REPO/
```

For example, if your username is `alex` and the repository is `date-plan`, the URL is `https://alex.github.io/date-plan/`.

> If the repository is named `YOUR-USERNAME.github.io`, the site is published at `https://YOUR-USERNAME.github.io/` instead.

### 4. Update the site later

After making changes, commit and push again:

```bash
git add .
git commit -m "Update the date invitation"
git push
```

GitHub Pages redeploys automatically after each push to `main`.

## Deployment notes

- All local asset paths are relative (`./style.css` and `./script.js`), so the site works correctly from a subpath such as `username.github.io/repo-name/`.
- The heart favicon is embedded as a data URI, so there is no missing `favicon.ico` request.
- Free GitHub Pages sites are public. Do not commit passwords, API keys, or private personal information.
- If the live site shows a 404 right after enabling Pages, wait a minute or two and refresh. Check the **Actions** tab in the repository if it still does not appear.
