---
name: LabourHub Collective
colors:
  surface: '#fff8f7'
  surface-dim: '#e1d8d8'
  surface-bright: '#fff8f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fbf1f1'
  surface-container: '#f5ecec'
  surface-container-high: '#f0e6e6'
  surface-container-highest: '#eae0e0'
  on-surface: '#1f1b1b'
  on-surface-variant: '#43474d'
  inverse-surface: '#342f30'
  inverse-on-surface: '#f8eeee'
  outline: '#74777e'
  outline-variant: '#c4c6ce'
  surface-tint: '#49607e'
  primary: '#000f22'
  on-primary: '#ffffff'
  primary-container: '#0a2540'
  on-primary-container: '#768dad'
  inverse-primary: '#b0c8eb'
  secondary: '#964900'
  on-secondary: '#ffffff'
  secondary-container: '#ff8000'
  on-secondary-container: '#5e2b00'
  tertiary: '#1a0b00'
  on-tertiary: '#ffffff'
  tertiary-container: '#381d00'
  on-tertiary-container: '#ae835a'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d2e4ff'
  primary-fixed-dim: '#b0c8eb'
  on-primary-fixed: '#001c37'
  on-primary-fixed-variant: '#314865'
  secondary-fixed: '#ffdcc7'
  secondary-fixed-dim: '#ffb787'
  on-secondary-fixed: '#311300'
  on-secondary-fixed-variant: '#723600'
  tertiary-fixed: '#ffdcbe'
  tertiary-fixed-dim: '#eebd90'
  on-tertiary-fixed: '#2d1600'
  on-tertiary-fixed-variant: '#613f1c'
  background: '#fff8f7'
  on-background: '#1f1b1b'
  surface-variant: '#eae0e0'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1.4'
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.4'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style

The design system is engineered to bridge the gap between enterprise-grade reliability and human-centric accessibility. It serves two distinct user groups: businesses seeking dependable talent and workers looking for seamless employment opportunities. The brand personality is **Trustworthy, Efficient, and Inclusive**.

The aesthetic follows a **Modern Corporate** direction with strong **Minimalist** influences. It prioritizes clarity and ease of use through a "beginner-friendly" interface characterized by generous white space and high-contrast touchpoints. By utilizing soft edges and an open layout, the UI reduces the cognitive load often associated with complex logistical platforms, making the hiring process feel approachable and organized.

## Colors

The palette is anchored by **Deep Dark Blue (#0A2540)**, which provides a foundation of authority and professional stability. This color is used for primary navigation, headings, and high-level containers.

**Vibrant Orange (#FF8000)** serves as the high-energy accent color. It is reserved exclusively for primary Calls to Action (CTAs), status indicators, and critical interaction points to ensure they stand out.

The background system has been updated to a **Warm Off-White Neutral (#FFF5F5)**. This soft, slightly warm neutral creates a welcoming and clean workspace that maximizes readability while avoiding the harshness of pure white. It provides a sophisticated backdrop that complements the primary blue and allows for subtle distinction between surface layers and containers.

## Typography

This design system utilizes a dual-font strategy to balance character with utility. **Plus Jakarta Sans** is used for headlines to provide a friendly, modern, and slightly rounded geometric feel that softens the corporate blue. 

**Inter** is the workhorse for all body copy, data tables, and labels. Its high x-height and exceptional legibility ensure that job descriptions and contractual details are easily readable across all devices. 

Hierarchy is established through weight and scale rather than decorative elements. On mobile devices, headline sizes scale down to prevent awkward line breaks while maintaining a clear information architecture.

## Layout & Spacing

The system employs a **12-column fluid grid** for desktop and a **4-column grid** for mobile. A strict 8px spacing power-of-two scale ensures mathematical harmony across all components.

Layouts should favor **generous padding** within containers (minimum 24px) to create the "beginner-friendly" atmosphere requested. Grouped elements, such as form fields or list items, should use consistent vertical stacks of 16px to maintain a clear relationship between labels and inputs. Large sections of content are separated by 64px to 80px of whitespace to allow the design to "breathe" and prevent user overwhelm.

## Elevation & Depth

To maintain a professional yet approachable feel, depth is communicated through **ambient, soft shadows** rather than harsh borders. 

- **Level 0 (Surface):** The primary background, Warm Off-White (#FFF5F5).
- **Level 1 (Cards/Floating Elements):** Uses a very soft, diffused shadow (e.g., `0px 4px 20px rgba(10, 37, 64, 0.05)`). This lifts the content off the page just enough to suggest interactability.
- **Level 2 (Active/Modals):** A deeper, more pronounced shadow to focus attention on the foreground layer.

Avoid using heavy black shadows; instead, use low-opacity tints of the Primary Dark Blue (#0A2540) to keep the depth feeling natural and integrated into the brand's atmosphere.

## Shapes

The shape language is defined by **Soft Roundedness**. A standard radius of **12px (0.75rem)** is applied to buttons, input fields, and small cards. For larger containers and dashboard panels, a **16px (1rem)** radius is used to enhance the "welcoming" feel of the platform.

Interactive elements like tags or "chips" use a fully rounded **Pill** shape to differentiate them from actionable buttons. This contrast in roundedness helps users quickly distinguish between a category label and a primary action.

## Components

### Buttons
- **Primary:** Solid Vibrant Orange (#FF8000) with white text. 12px rounded corners. Use for the main objective of the screen (e.g., "Post a Job", "Apply Now").
- **Secondary:** Outlined in Primary Blue or a subtle ghost style. Used for alternative actions (e.g., "Save for Later").

### Input Fields
- Use a subtle border (1px) using a muted variant of the Primary Blue at low opacity, which turns solid Primary Blue on focus. Labels should always be visible above the field using the `label-md` type style.

### Cards
- White or surface-container background with a Level 1 shadow. 16px corner radius. Cards should have consistent internal padding of 24px to ensure content doesn't feel cramped.

### Chips & Status Indicators
- Use pill shapes with light background tints of the status color (e.g., light green for "Hired", light orange for "Pending").

### Lists
- Job listings and worker profiles should be presented in clean, spaced rows with subtle horizontal dividers. Each row should have a clear hover state that slightly deepens the shadow to indicate it is clickable.