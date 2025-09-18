# Repository Guidelines

## Project Structure & Module Organization
The generator lives entirely in `index.html`, which houses the HTML layout, a `<style>` block for Tailwind-inspired theming, and a `<script>` block with banner management logic. JavaScript functions such as `renderBanners`, `toggleStatus`, and `downloadJSON` coordinate UI state, JSON output, and persistence to `localStorage`. When adding features, group helpers near the related UI handlers and keep the top-level configuration (default banner template, constants) near the top of the script for visibility. External dependencies are loaded via CDN (currently SortableJS); document new ones in an inline comment and keep fallbacks minimal.

## Build, Test, and Development Commands
- `python -m http.server 8000` - serves the static page locally so browser modules and clipboard APIs behave consistently.
- `npx http-server .` - alternative lightweight server if Node.js is preferred.
- `Start index.html` - on Windows, opens the file directly for quick smoke checks; use the servers above when testing copy or download behaviour.

## Coding Style & Naming Conventions
Indent with four spaces in HTML, CSS, and JavaScript. Prefer `const` or `let` over `var`, camelCase for functions (`renderBannerForm`) and PascalCase only for constructor imports. Keep CSS class names kebab-case (`.header-actions`) and define shared colors as CSS variables in `:root`. Before committing sizable changes, run the document through Prettier (`npx prettier --write index.html`) to maintain consistent formatting.

## Testing Guidelines
No automated suite exists yet; run manual passes before each PR. Exercise banner creation, duplication, drag-and-drop reordering, quick time presets, JSON copy or download, and `localStorage` restore. Test with both valid schedules and edge cases (overlapping windows, past dates) to confirm warning banners display correctly. Capture console output and screenshots of new UI elements when reporting regressions.

## Commit & Pull Request Guidelines
Adopt conventional commit prefixes (`feat:`, `fix:`, `refactor:`) as seen in `refactor: remove legacy stripbanner generator HTML file` and keep the subject under 72 characters. Each PR should describe the motivation, note any manual test steps, and link to the relevant ticket. Include before or after screenshots for UI-facing updates and mention any new external resources added to the page.
