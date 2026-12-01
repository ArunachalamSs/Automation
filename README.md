# Modern Contact Form Landing Page

A simple, highly attractive single-page website crafted with HTML5, CSS3, and modern JavaScript.

## Features & Highlights

- **Visual Appeal & UX**:
  - **Glassmorphism Design**: Frosted glass container (`backdrop-filter: blur(28px)`) with subtle highlights.
  - **Ambient Glow Background**: Animated floating gradient mesh orbs creating depth.
  - **Typography**: Clean hierarchy with Google Font *Plus Jakarta Sans*.
  - **Custom Micro-Interactions**: Hover elevation, glowing focus states, interactive submit button with loading spinner, and animated arrow.
  - **Inline SVG Icons**: Zero external icon library dependencies.

- **Form Fields**:
  - **Full Name**: Validates input length (minimum 2 characters).
  - **Email Address**: Format validation with regex.
  - **Phone Number**: Flexible international format validation (digits, parentheses, hyphens, plus signs).
  - **Message**: Multi-line textarea with a real-time character counter (`0 / 500`).

- **Interactive States**:
  - Instant client-side validation with gentle shake animations and contextual error alerts.
  - Animated submission confirmation overlay with custom checkmark animation and a "Send Another Message" reset button.
  - Logs the captured JSON object directly to the browser console (`F12 -> Console`).

## How to View the Website

Simply double-click [index.html](file:///c:/Users/Arunachalam/Desktop/website%20Automation/index.html) to open it in any web browser.

Alternatively, you can serve it locally using Python or Node.js:
```bash
# Python 3
python -m http.server 3000

# or npx
npx serve
```
