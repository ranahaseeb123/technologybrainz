# Technology Brainz — Website Design & Development Instructions

## 1. Project Overview

We are redesigning the official Technology Brainz website:

**Current Website:** https://technologybrainz.com

The first objective is to create four unique, professional, modern homepage/landing-page concepts using pure HTML, CSS, and Vanilla JavaScript.

These four concepts will be presented to company management. After management selects and approves one design, we will use the approved concept as the foundation for developing the complete company website.

The final website may eventually be converted into a custom WordPress theme. Therefore, write clean, modular, reusable, and maintainable code.

### Current Project Phase

**Phase 1: Design Concepts Only**

- Create four independent homepage concepts.
- Use actual company content from `content.txt`.
- Use the supplied company logo.
- Study the three inspiration screenshots.
- Make each concept visually and structurally different.
- Add professional animations and interactions using GSAP.
- Make all concepts responsive.
- Do not develop the complete website yet.
- Do not develop WordPress functionality or PHP yet.

Do not proceed to the complete website until management approves a design.

---

## 2. Strict Technology Requirements

Use only:

- HTML5
- CSS3
- Vanilla JavaScript
- GSAP
- GSAP ScrollTrigger
- Google Fonts
- Font Awesome or Lucide icons when necessary

GSAP and ScrollTrigger should be loaded through CDN links.

### Absolutely Prohibited

Do not use:

- React
- Next.js
- Vue
- Angular
- Svelte
- TypeScript
- JSX
- Vite
- Webpack
- Tailwind CSS
- Bootstrap
- jQuery
- Any frontend framework
- Any unnecessary build tools

The project must work directly in a browser using VS Code Live Server.

Do not introduce a package manager or build process.

---

## 3. Research Before Development

Before writing code, inspect the existing project and understand its available resources.

### Required resources

1. `content.txt` — official company content.
2. Company logo — available in the project folder.
3. `inspiration Design/` — contains three PNG design inspiration screenshots.
4. Existing company website — https://technologybrainz.com

### Research tasks

- Review the existing website's content and services.
- Understand the company's positioning and target audience.
- Extract relevant content from `content.txt`.
- Inspect all three inspiration screenshots.
- Identify useful design patterns, layouts, typography, spacing, and visual elements.
- Understand the supplied logo and its original colors.
- Use inspiration screenshots as references, not as designs to copy.
- Create a consistent company identity across all four concepts.

Do not start designing until the available resources have been inspected.

If a required file cannot be found, report it instead of inventing its contents.

---

## 4. Brand Identity

Follow the existing Technology Brainz visual identity.

### Brand colors

- Primary Blue: `#075B99`
- Yellow Accent: `#FFCA05`
- Dark Navy: `#071827`
- White: `#FFFFFF`
- Light Background: `#F5F7F9`
- Primary Text: `#132738`

Use these colors consistently while allowing each concept to have its own visual personality.

### Logo requirements

- Use the original company logo.
- Preserve its original colors.
- Do not distort, crop, recolor, or recreate it.
- Maintain its aspect ratio.
- Use a suitable logo size in the header and footer.
- Make sure it is visible against the selected background.

### Design quality

The website should look like a professional digital technology agency with strong branding, modern typography, excellent spacing, high-quality imagery, and thoughtful interactions.

Avoid generic template-like designs.

---

## 5. Four Different Homepage Concepts

Create four substantially different concepts.

They must not simply be the same layout with different colors.

### Concept 01 — Future Technology

**Direction:** Futuristic digital agency.

Visual style:
- Dark navy background.
- Blue and yellow highlights.
- Modern typography.
- Futuristic visual compositions.
- Glassmorphism used selectively.
- Abstract technology graphics.
- Layered visual elements.
- Premium digital experience.

Animation personality:
- Dramatic hero entrance.
- Animated text reveals.
- Floating visual elements.
- Subtle parallax.
- Scroll-triggered transitions.
- Animated background elements.
- Carefully selected pinned sections.

This concept should feel innovative, advanced, and technology-focused.

### Concept 02 — Creative Digital Agency

**Direction:** Bright, creative, modern agency.

Visual style:
- White and light backgrounds.
- Blue and yellow brand accents.
- Bold editorial typography.
- Creative image layouts.
- Modern portfolio grid.
- Attractive service cards.
- Strong visual hierarchy.
- Elegant use of gradients.

Animation personality:
- Smooth text reveals.
- Creative image masks.
- Staggered portfolio animations.
- Animated typography.
- Smooth transitions.
- Interactive service cards.
- Elegant hover effects.

This concept should feel creative, energetic, and visually attractive.

### Concept 03 — Enterprise Corporate

**Direction:** Professional corporate technology company.

Visual style:
- Professional navy and white combination.
- Structured layouts.
- Strong typography.
- Clear service presentation.
- Business-focused messaging.
- Trust and credibility sections.
- Professional portfolio and case studies.
- Clean statistics presentation.

Animation personality:
- Subtle entrance animations.
- Smooth section transitions.
- Professional number counters.
- Controlled image reveals.
- Elegant button interactions.
- Minimal parallax.
- Consistent timing.

This concept should feel trustworthy, established, premium, and business-oriented.

### Concept 04 — Modern Digital Studio

**Direction:** Experimental creative digital studio.

Visual style:
- Oversized typography.
- Asymmetrical layouts.
- Editorial compositions.
- Creative image arrangements.
- Strong visual contrasts.
- Unique section transitions.
- Large portfolio presentations.
- Unconventional but usable layouts.

Animation personality:
- Experimental text reveals.
- Image clipping and masking.
- Horizontal storytelling where appropriate.
- Scroll-based typography effects.
- Creative image transitions.
- Dynamic visual interactions.
- Distinctive hover animations.

This concept should feel bold, artistic, innovative, and memorable.

---

## 6. Homepage Content and Sections

Use the actual company content from `content.txt`.

Create an appropriate homepage structure for each concept.

Recommended sections:

1. Header and navigation.
2. Hero section.
3. Company introduction.
4. Company statistics.
5. Featured portfolio/projects.
6. Services overview.
7. Why choose Technology Brainz.
8. Business growth and digital solutions.
9. Working process.
10. Client testimonials or trust section.
11. Strong call-to-action.
12. Footer.

You can adjust the order and presentation to suit each concept.

### Content accuracy

- Do not invent company information.
- Do not create fake testimonials.
- Do not invent client names.
- Do not invent project results.
- Do not fabricate company statistics.
- Do not invent certifications or partnerships.
- Do not add unsupported business claims.

The provided company content contains different figures in different sections. For example, some figures include 98% client satisfaction, 120+ projects, 260+ responsive websites, 12+ years, 80+ professionals, and 99% satisfaction.

Do not silently combine or choose between conflicting figures.

Create a list of conflicting figures and request management approval before using them in prominent sections.

Where information is unavailable, use an appropriate design placeholder and clearly identify it.

### Navigation

Use relevant navigation items from the company content:

- Home
- About Us
- Services
- WordPress Development
- AI Automation
- E-commerce
- Digital Marketing
- SEO
- Social Media Marketing
- Web Development
- Portfolio
- Contact
- Let's Talk

The navigation can be simplified for the homepage design, but important services should remain accessible.

---

## 7. GSAP Animation and Interaction System

Use GSAP and ScrollTrigger to create a premium interactive experience.

Load GSAP Core first, then ScrollTrigger, then the page JavaScript.

Use a matching stable GSAP CDN version for both libraries.

Register the plugin:

```javascript
gsap.registerPlugin(ScrollTrigger);
```

### Hero animations

Every concept must have a carefully designed hero animation.

Include suitable combinations of:

- Headline text reveal.
- Word-by-word or line-by-line animation.
- Description fade-in.
- Staggered CTA entrance.
- Image reveal using clip-path.
- Floating visual elements.
- Animated decorative shapes.
- Subtle background movement.

The hero should feel polished within the first few seconds.

### Scroll animations

Use ScrollTrigger for:

- Section entrance animations.
- Text reveals.
- Image reveals.
- Staggered service cards.
- Portfolio card reveals.
- Statistics counters.
- Background transitions.
- Parallax effects.
- Selected pinned sections.

Do not animate every element. Maintain a clear visual hierarchy.

### Portfolio interactions

Where appropriate, include:

- Image reveal animations.
- Image scale on hover.
- Card elevation.
- Animated titles.
- Smooth transitions.
- Horizontal scrolling storytelling for selected concepts.

Horizontal scrolling must not interfere with normal mobile scrolling.

### Service interactions

Include:

- Staggered card entrance.
- Subtle icon animations.
- Hover elevation.
- Animated borders or highlights.
- Smooth transitions.

### Statistics

Animate numbers when the section enters the viewport.

Only use verified and approved company statistics.

Do not create fake numbers for animation purposes.

### Navigation

Implement:

- Sticky header.
- Header background transition on scroll.
- Active navigation state where appropriate.
- Animated mobile navigation.
- Smooth anchor navigation.
- Accessible menu controls.

### CTA interactions

Use:

- Animated arrows.
- Smooth hover transitions.
- Subtle button movement.
- Magnetic interaction only where appropriate on desktop.

Avoid excessive motion.

---

## 8. Concept-Specific Animation Direction

Each concept must have its own animation personality.

| Concept | Animation Style |
|---|---|
| 01 — Future Technology | Futuristic, floating elements, parallax, dramatic transitions |
| 02 — Creative Agency | Editorial text reveals, gradients, creative image masks |
| 03 — Enterprise Corporate | Restrained, elegant, professional transitions |
| 04 — Modern Digital Studio | Experimental typography, dynamic image masks, horizontal storytelling |

Do not reuse the exact same animation sequence across all four concepts.

Shared utilities are acceptable, but each concept must feel different.

---

## 9. Project Folder Structure

Keep the project organized.

Use this structure:

```text
technologybrainz/
│
├── CLAUDE.md
├── README.md
├── content.txt
│
├── assets/
│   ├── logo/
│   ├── images/
│   │   ├── portfolio/
│   │   ├── services/
│   │   └── general/
│   └── icons/
│
├── inspiration Design/
│   ├── design-01.png
│   ├── design-02.png
│   └── design-03.png
│
├── shared/
│   ├── css/
│   │   └── global.css
│   └── js/
│       └── global.js
│
├── landing-pages/
│   │
│   ├── landing-01/
│   │   ├── index.html
│   │   ├── css/
│   │   │   ├── variables.css
│   │   │   ├── style.css
│   │   │   └── responsive.css
│   │   ├── js/
│   │   │   └── main.js
│   │   └── assets/
│   │
│   ├── landing-02/
│   │   ├── index.html
│   │   ├── css/
│   │   │   ├── variables.css
│   │   │   ├── style.css
│   │   │   └── responsive.css
│   │   ├── js/
│   │   │   └── main.js
│   │   └── assets/
│   │
│   ├── landing-03/
│   │   ├── index.html
│   │   ├── css/
│   │   │   ├── variables.css
│   │   │   ├── style.css
│   │   │   └── responsive.css
│   │   ├── js/
│   │   │   └── main.js
│   │   └── assets/
│   │
│   └── landing-04/
│       ├── index.html
│       ├── css/
│       │   ├── variables.css
│       │   ├── style.css
│       │   └── responsive.css
│       ├── js/
│       │   └── main.js
│       └── assets/
│
└── index.html
```

The root `index.html` should act as a design presentation page with links to all four concepts.

Use shared assets instead of unnecessarily duplicating images and logos.

---

## 10. CSS Architecture

Use CSS variables for:

- Brand colors.
- Typography.
- Font sizes.
- Spacing.
- Border radius.
- Shadows.
- Container widths.
- Transitions.
- Z-index values.

Keep each concept's styling independent.

Use shared CSS only for common foundations and utilities.

Avoid:
- Excessive CSS duplication.
- Unnecessary `!important`.
- Inline styles unless required for dynamic animation.
- Overly complicated selectors.
- Fixed dimensions that break responsiveness.

Use semantic HTML.

---

## 11. JavaScript Architecture

Use clean, modular Vanilla JavaScript.

Each concept should have its own `main.js`.

Implement only the interactions required for that concept.

Common interactions may include:

- Mobile menu.
- Sticky header.
- Smooth scrolling.
- Scroll-triggered animations.
- Counter animations.
- Portfolio interactions.
- Back-to-top button.

Do not put all JavaScript in HTML files.

Use clear function names and comments.

Avoid unnecessary dependencies.

---

## 12. Responsive Design

All four concepts must work on:

- Large desktop: 1440px and above.
- Standard desktop: 1280px.
- Laptop: 1024px.
- Tablet: 768px.
- Mobile: 390px.
- Small mobile: 360px.

Requirements:

- No horizontal overflow.
- Responsive typography.
- Proper image scaling.
- Mobile-friendly navigation.
- Touch-friendly buttons.
- Correct section spacing.
- Responsive grids.
- Mobile-friendly animation behavior.

Do not simply shrink the desktop design.

Create thoughtful mobile layouts.

---

## 13. Accessibility and Performance

Follow these requirements:

- Use semantic HTML.
- Add meaningful alt text.
- Maintain readable color contrast.
- Use accessible navigation controls.
- Support keyboard navigation.
- Respect `prefers-reduced-motion`.
- Avoid excessive ScrollTrigger instances.
- Animate primarily transform and opacity.
- Avoid expensive layout animations.
- Optimize image sizes.
- Use lazy loading for below-the-fold images.
- Avoid unnecessary JavaScript.
- Ensure content remains visible if GSAP fails to load.

Animations must enhance the experience rather than reduce usability.

---

## 14. Development Workflow

Follow these phases in order.

### Phase 1 — Project Audit

- Inspect the project folders.
- Read `content.txt`.
- Inspect the company logo.
- Review all three inspiration screenshots.
- Review the current website.
- Prepare a short design and content analysis.
- Identify conflicting company statistics.

Do not begin coding before completing this phase.

### Phase 2 — Shared Foundation

- Establish brand variables.
- Set up shared CSS.
- Set up common utilities.
- Establish typography.
- Prepare reusable buttons and containers.
- Create the root presentation page.

### Phase 3 — Four Design Concepts

Develop each concept independently.

Make sure all four have:

- Unique layouts.
- Unique visual direction.
- Unique hero sections.
- Unique animation styles.
- Responsive behavior.
- Complete homepage section structure.

### Phase 4 — Testing

Test every concept.

Check:

- HTML structure.
- CSS responsiveness.
- JavaScript errors.
- GSAP loading.
- ScrollTrigger functionality.
- Animation timing.
- Navigation.
- Mobile menu.
- Horizontal overflow.
- Image loading.
- Reduced-motion behavior.

### Phase 5 — Management Presentation

Prepare the four concepts for management review.

The root presentation page should provide clear links to each concept.

Create a short `README.md` explaining how to open the designs using VS Code Live Server.

Also create a `DESIGN-REVIEW.md` documenting:
- The four design directions.
- Key differences.
- Animation approach.
- Unconfirmed company statistics.
- Any content or assets requiring approval.

Stop after completing the four homepage concepts.

Do not begin full website development until management selects a concept.

---

## 15. Final Quality Standard

The final output must look like a professionally designed digital agency website, not a basic HTML template.

Prioritize:

1. Strong first impression.
2. Excellent hero section.
3. Clear company positioning.
4. Professional visual hierarchy.
5. High-quality portfolio presentation.
6. Smooth and meaningful GSAP animations.
7. Consistent brand identity.
8. Excellent responsive experience.
9. Clean code architecture.
10. Easy future conversion into a custom WordPress theme.

**Most Important:** Create four genuinely different, premium-quality homepage concepts that management can confidently compare and select from.