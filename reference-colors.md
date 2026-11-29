# Future AI — Reference Colors Specification
**Source Reference:** Aaghaz AI Workshop (`https://www.aaghaz.ai/programs/ai-workshop`)  
**Extracted from:** Computed CSS Stylesheets (`/_next/static/chunks/25yrp54bennd-.css`, `:root` tokens, and DOM inspection)  
**Status:** Verified Exact Computed Values

---

## 1. Core Brand & Theme Palette

| Token Name | Reference Variable | Exact Value | Usage / Description |
| :--- | :--- | :--- | :--- |
| **Brand Primary / Accent** | `--primary`, `--brand` | `#bcef12` / `#c0ff00` | Signature vibrant electric lime / chartreuse. Used for primary CTAs, highlight badges, active borders, glow effects, focus rings, and accent spans. |
| **Primary Foreground** | `--primary-foreground` | `#09090b` | Deep dark obsidian text placed inside `#bcef12` buttons for ultra-high contrast and readability. |
| **Page Background** | `--background` | `#000000` / `#050505` | Pure obsidian deep dark background throughout the entire landing page. |
| **Page Foreground** | `--foreground` | `#ffffff` | High contrast crisp white for primary headlines and critical text. |
| **Card Background** | `--card` | `#110f0f` / `#121214` | Premium charcoal dark surface for cards, syllabus modules, testimonial cards, and pricing box. |
| **Card Foreground** | `--card-foreground` | `#fafafa` | Bright off-white for text inside cards. |
| **Secondary Background** | `--secondary` | `#202023` | Subtle elevated component background, badge containers, and secondary buttons. |
| **Secondary Foreground** | `--secondary-foreground`| `#fafafa` | Text on secondary components. |
| **Borders & Dividers** | `--border`, `--input` | `#27272a` | Zinc-800 subtle borders for cards, inputs, separators, and outline buttons. |
| **Muted Text** | `--muted-foreground` | `#94a3b8` / `silver` | Slate / silver tone for secondary descriptions, metadata, dates, and helper text. |
| **Accent / Hover** | `--accent` | `#27272a` / `#1f1f23` | Dark hover background on cards and navigation items. |
| **Electric Blue Accent** | (Utility) | `#1E5EFF` / `#3b82f6` | Tech indicator badges, AI agents highlight tags, and secondary contrast accents. |
| **Destructive / Alert** | `--destructive` | `#ef4444` / `#940a0a` | Urgency countdown tags, error messages, and seat scarcity indicators. |
| **Success / WhatsApp** | (Utility) | `#25D366` / `#00c758` | WhatsApp CTA badge, verified checkmarks, and live session pulse dots. |

---

## 2. Gradients & Surfaces

- **Hero Radial Glow:** `radial-gradient(circle at 50% 20%, rgba(188, 239, 18, 0.15) 0%, rgba(0, 0, 0, 0) 70%)`
- **Card Subtle Gradient:** `linear-gradient(180deg, rgba(255, 255, 255, 0.04) 0%, rgba(255, 255, 255, 0.01) 100%)`
- **Border Shimmer Gradient:** `linear-gradient(90deg, transparent, rgba(188, 239, 18, 0.4), transparent)`
- **Vibrant Accent Gradient:** `linear-gradient(135deg, #bcef12 0%, #1e5eff 100%)`
- **Marquee Fade Mask:** `linear-gradient(90deg, #000000 0%, transparent 15%, transparent 85%, #000000 100%)`

---

## 3. Shadows & Glows

- **Primary Button Glow:** `0 0 25px -4px rgba(188, 239, 18, 0.45)`
- **Primary Button Hover Glow:** `0 0 35px -2px rgba(188, 239, 18, 0.65)`
- **Card Subtle Shadow:** `0px 4px 20px -2px rgba(0, 0, 0, 0.5)`
- **Active Card Border Glow:** `0 0 20px -5px rgba(188, 239, 18, 0.2)`

---

## 4. Centralized CSS Variables Implementation

```css
:root {
  /* Colors */
  --color-background: #000000;
  --color-foreground: #ffffff;
  --color-primary: #bcef12;       /* Electric Lime (#c0ff00 equivalent) */
  --color-primary-hover: #cbf532;
  --color-primary-foreground: #09090b;
  --color-card: #110f0f;
  --color-card-elevated: #161618;
  --color-card-border: #27272a;
  --color-secondary: #202023;
  --color-secondary-foreground: #fafafa;
  --color-muted: #27272a;
  --color-muted-foreground: #94a3b8;
  --color-accent-blue: #1e5eff;
  --color-accent-orange: #ff7d00;
  --color-accent-green: #25d366;
  --color-destructive: #ef4444;

  /* Typography */
  --font-heading: 'THICCCBOI', 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;

  /* Spacing & Radii */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 18px;
  --radius-full: 9999px;

  /* Glows & Shadows */
  --glow-primary: 0 0 25px -4px rgba(188, 239, 18, 0.45);
  --glow-subtle: 0 0 15px -3px rgba(188, 239, 18, 0.25);
}
```

