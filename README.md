# CoolTime

CoolTime is a segmented-display clock designed for small windows. It is a static
site with no build step or external dependencies.

## Files

- `index.html` contains the clock markup.
- `style.css` contains the clock and help-page styles.
- `script.js` contains the clock behavior.
- `help.html` is the standalone quick-reference page.

## GitLab Pages

The `pages` job publishes the site from the `main` branch. In GitLab, enable
Pages for the project and use the deployment URL shown for the Pages job.
All asset links are relative, so the site works under a project URL path.

To preview locally, open `index.html` in a browser. The app uses browser storage
for preferences and alarms.
