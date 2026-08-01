
# NepHearts Design System

**NepHearts** — "Where Nepali Hearts Meet." A dating/matchmaking app for Nepalis living abroad, connecting the diaspora to find matches who share language, culture, and home.

## Sources
- `uploads/Cluade-Feed.png` — a brand-guidelines sprite sheet: logo lockups, color palette, typography spec, app-icon sizes, and a phone-mockup splash screen. **This is the only source provided** — no Figma file, codebase, or slide deck was attached.
- No product UI screens, component library, or codebase were given. The UI kit in this system is therefore an **original interpretation** of a Nepali-diaspora dating app, built to the brand's colors/type/logo — not a recreation of an existing product screen. Flagged clearly below and in the UI kit README.

## Index
- `styles.css` — root stylesheet, imports all tokens.
- `tokens/colors.css`, `tokens/typography.css`, `tokens/spacing.css` — design tokens.
- `assets/` — cropped logo lockups + app icon (see Iconography).
- `guidelines/` — foundation specimen cards (Colors, Type, Spacing, Brand groups in the Design System tab).
- `components/core/` — Button, IconButton, Input, Select, Checkbox, Radio, Switch, Card, Badge, Tag, Tabs, Dialog, Toast, Tooltip, Avatar.
- `ui_kits/app/` — NepHearts mobile app: onboarding, swipe-discovery feed, match/chat, profile.
- `SKILL.md` — portable skill file for use outside this environment.

## Content fundamentals
- **Voice**: warm, sincere, a little poetic — "Where Nepali Hearts Meet" reads like a vow, not a slogan. Avoid snark or hookup-app irony; this brand leans toward genuine connection and cultural pride, closer to a matchmaking service than a casual-swipe app.
- **Person**: second person ("you") for product copy and CTAs — "Find your match," "Your people, your places." First person plural ("we") when the brand speaks about its mission.
- **Casing**: Sentence case for UI copy and buttons ("Send a message", not "Send A Message"). Title Case reserved for the wordmark and section headers only.
- **Tone examples**: "Home is where the heart is — even abroad." / "Matched with someone who gets your dal bhat jokes." / "Your community, your language, your person."
- **Emoji**: none in UI chrome or navigation. A single heart glyph (♥) appears only as a decorative flourish tied to the logo mark, never as inline emoji in body copy.
- **Cultural specificity**: reference Nepali touchpoints plainly and warmly (festivals, food, language, hometown) rather than generic "culture" language — specificity over abstraction.

## Visual foundations
- **Color**: Primary is a warm pink-to-coral gradient heart (`#FF4D6D` → `#FF7A59`), paired with a near-black navy (`#0D1B2A`) for wordmark contrast and text. Neutral surface is a very light cool gray (`#F2F4F7`). The palette is warm/romantic against a cool/neutral base — never introduce blue-purple gradients or unrelated accent hues.
- **Gradients**: the brand's one signature gradient runs coral → pink → deep rose, used on the heart mark, primary buttons, and hero/splash backgrounds. Flat navy or flat white elsewhere — the gradient is reserved for the brand mark and primary actions so it stays meaningful.
- **Type**: Poppins throughout — Bold/SemiBold for headings and the wordmark ("Nep" in navy, "Hearts" in the pink gradient), Regular for body. Geometric, rounded, friendly sans; no serif anywhere.
- **Backgrounds**: full-bleed gradient splash screens (phone mockup shows a solid coral-pink background behind the mark, with a faint dark skyline silhouette suggesting "home abroad"). Product surfaces otherwise stay light and clean (`--surface-page`), not textured or patterned.
- **Corner radii**: soft-squircle throughout — app icon uses a ~22% corner radius (iOS squircle convention); cards and buttons use 14–20px; pills/tags/CTAs go fully rounded (999px).
- **Shadows**: soft, warm, low-contrast ambient shadows for elevation (`--shadow-sm/md/lg`); primary CTAs and the heart mark get an additional warm "glow" shadow tinted pink (`--shadow-glow`) rather than a neutral gray shadow — reinforces the romantic warmth.
- **Borders**: hairline, subtle cool-gray (`--border-subtle`) on cards/inputs; no colored left-border accent strips.
- **Hover/press states**: hover darkens primary surfaces one step (`--color-primary-600`) or lifts shadow depth; press states shrink slightly (scale ~0.97) and flatten the shadow — no color-only static states.
- **Transparency/blur**: used sparingly — a translucent scrim over photos behind name/age text on discovery cards (readability, not decoration), and a light blur on modal backdrops.
- **Imagery vibe**: warm-toned, natural light, no black-and-white or heavy grain — matches the palette's warmth. (No real photography was provided; UI kit uses labeled placeholders.)
- **Animation**: no motion system was specified in the source. Recommend the same warm/soft language: gentle ease-out fades and scale-ins (~200–250ms), a satisfied "pop" on match/like actions, no bounced/springy overshoot elsewhere.
- **Cards**: white surface, 20px radius, hairline border + soft shadow-md; discovery/profile cards go full-bleed photo with a bottom gradient scrim and rounded 20px corners.

## Iconography
- The source sheet contains **no icon system, icon font, or SVG set** — only the logo mark itself (used as an app icon/avatar treatment) and a small decorative heart flourish next to the wordmark.
- No emoji or Unicode glyphs are used as icons in the source.
- **Substitution**: this system links **Lucide** (lucide.dev, CDN via `unpkg`) as the icon set for UI chrome (back arrows, chat, settings, filters, etc.) — closest open stroke-icon match to the logo's rounded-line weight. Flagging this substitution: no icon font/SVGs were provided, so Lucide is a stand-in; swap in real product icons if/when available.
- The heart mark itself (`assets/logo-mark.png`, `assets/app-icon.png`) doubles as the "like" icon in the UI kit rather than a generic heart glyph, to stay on-brand.

## Intentional additions
- Full standard component set (Button, IconButton, Input, Select, Checkbox, Radio, Switch, Card, Badge, Tag, Tabs, Dialog, Toast, Tooltip, Avatar) — no component library or codebase was provided, so a standard set was authored from the brand guidelines per the from-scratch path.
- Lucide icon set (see Iconography) — no icon system was provided.
- All UI kit screens (onboarding, discovery feed, chat, profile) are **original layouts** in the brand's visual language, not recreations of an existing screen — no product screens were provided to recreate.

## Caveats
- No Figma file, codebase, or real product screenshots were attached — only a static brand-guidelines image. Everything beyond logo/color/type extraction (components, icons, UI kit) is a from-scratch build in the brand's visual language, not a recreation.
- No real photography, illustration, or icon assets exist in the source beyond the logo — UI kit uses image placeholders and a substituted icon set (see above).
- Poppins is an exact match (the guidelines name it directly) — no font substitution was needed.
