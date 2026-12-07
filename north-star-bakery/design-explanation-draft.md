# Touchstone 3 – Design Explanation (DRAFT)

> Draft notes for the Touchstone 3 template. Rewrite them in your own words, add your screenshot, and paste in your GitHub repository link. Check your course's AI-use guidelines before submitting.

**Client:** North Star Bakery
**GitHub Repository:** _paste your public repo URL here_

---

## Client Alignment
North Star Bakery is a family-run neighborhood bakery whose main goals are to show off fresh, handmade products and drive pre-order requests. Its audience is local families, commuters and event planners. I chose warm bakery colors (espresso brown, cream and a golden "wheat" accent) so the site feels like a cozy local shop rather than a corporate chain. The calls to action that matter most to the client, "Place a pre-order request" on the Home page and "Go to the pre-order form" on the Products page, are styled as solid buttons so visitors can't miss them.

## Color Palette
- **Espresso `#3B2A1F`**: body text, header/footer background, primary buttons
- **Cream `#FBF6EE`**: page background, text on dark areas
- **Wheat `#D9A441`**: accent for heading underlines, card borders, the active nav link and focus outlines

These colors look like crust, flour and golden bread, which fits the bakery's handmade tone. For readability, all body text is espresso on cream or white (roughly 12:1 contrast), and the header uses cream text on espresso. Wheat is never used as a text color on a light background, because the contrast is too low. It only appears in borders, or as a background behind dark text, as on the "current page" nav button.

## Typography
I used two font families: **Lora** (a serif) for headings and **Source Sans 3** (a sans-serif) for body text, navigation and forms. Georgia and Arial are the fallbacks. The serif headings feel traditional and handcrafted, like a bakery chalkboard, while the clean sans-serif keeps paragraphs, prices and form labels easy to read. Hierarchy comes from size (h1 > h2 > h3), from a gold underline under every h2, and from bold labels such as "Sourdough Loaf:" in the product lists, so visitors can skim headings and prices without reading every word.

## Responsive Design
The stylesheet is mobile-first: base styles stack everything in one column for phones, and one media query, `@media (min-width: 48em)`, changes the layout on tablets and desktops. Flexbox handles the layout:
- **Header:** on phones the logo, title and nav are centered and stacked. On wider screens they line up in a row, with the nav on the right.
- **Products page:** the Breads, Pastries and Cakes cards stack on phones and become three side-by-side columns on desktop (`.card-row`).
- **About page:** the three team cards change from a column to a row (`.team`).
- **Home and Contact:** paired sections ("What We're Known For" + "Featured Item"; "Location" + "Hours") sit side by side on desktop (`.two-col`).
- **Spacing:** section padding grows from 1.5rem to 2.5rem, and body text grows from about 17px to 18px on larger screens.

_Screenshot suggestion: the Products page at desktop width next to the same page at phone width._

## Design Challenge
The header holds three items (logo, page title and four nav links), and on a narrow phone screen they crowded together and the nav links wrapped unevenly. I solved this by keeping the header in a centered column on small screens, using `flex-wrap` and `gap` on the nav list so links wrap cleanly into tappable buttons, and only switching to a horizontal row inside the media query, when there is room. I also added `aria-current="page"` to the current page's nav link and styled it with the wheat background, so visitors always know which page they're on.
