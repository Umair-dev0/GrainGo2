# GrainGo — Design & Engineering Reference (For AI & Developers)

GrainGo is a hyperlocal Chakki Atta & Grain Grinding Reservation platform. Every screen is built from the shared design system (`DESIGN.md` + `tailwind.config.js` + `components/*.html`).

## Visual & Anti-Slop Principles
- **Grounded Utility Aesthetic:** Crisp limestone-chalk paper (`#F9FAF0`), pure white card stock (`#FFFFFF`), deep paddy-green (`#023616`), and warm turmeric-ochre (`#8A5100`) highlights.
- **No AI Slop:** Zero SaaS gradients, zero neon glows, zero `backdrop-blur` glassmorphism, zero heavy multi-layered drop shadows, and zero fake 3D illustrations.
- **Real Photography:** Marketplace Chakki cards use natural-light documentary photography (`images/chakki_*.jpg`) with `16:9` aspect ratios and `object-cover`.
- **Tabular Numbers:** All token numbers (`#04`, `#08`), per-kg rates (`₹8/kg`), weights (`10 kg`), and wait times use `Source Code Pro` with `tabular-nums`.

## Motion, Animation & Transitions Guide
Use purposeful, tactile micro-interactions that reinforce physical feedback without distracting the user:

1. **Button & Pill Feedback (`duration-state-change`, `ease-state-change`, 100ms):**
   - Apply `transition-colors duration-state-change ease-state-change` on all buttons, filter pills, and selectable option tiles.
2. **Marketplace Card Hover (`duration-card-hover`, `ease-card-hover`, 180ms):**
   - Apply `transition-[transform,border-color] duration-card-hover ease-card-hover hover:-translate-y-0.5 hover:border-light-primary` to interactive Chakki cards. Never use `transition-all`.
3. **Tab & Panel Transitions (`duration-surface-enter`, `ease-surface-enter`, 220ms):**
   - When switching between `Apna Anaaj Piswayein` and `Buy Readymade Atta`, animate opacity (`opacity-0` -> `opacity-100`) and a subtle `4px` vertical settle.
4. **Queue Progress Bars (`duration-progress-fill`, `ease-progress-fill`, 300ms):**
   - Animate queue progress bar widths smoothly on state updates.
5. **Accessibility:**
   - Wrap custom keyframe/transition rules with `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { transition-duration: 0.01ms !important; animation-duration: 0.01ms !important; } }`.
