# Objective: Complete Frontend UI Rewrite Using Production Libraries
Stop patching the existing UI CSS. Completely DELETE the old presentational UI markup and styles for the layout, sidebar, cards, badges, toggles, icons, and AI Agent chat panel, and REBUILD them from scratch using real, installed UI libraries.

# Strict Rules (DO NOT VIOLATE)
1. **Zero Backend Breakage:** Do NOT alter any API calls, backend routes, database hooks, `Retain Memory` submission logic, or data schemas. Reconnect the existing data/handlers into the brand-new UI components.
2. **NO Hand-Coded Fake Elements:**
   - **Icons:** Delete ALL inline custom `<svg>` icons and emojis. Use ONLY **`lucide-react`** icons everywhere (consistent `size={16}` or `size={18}`, `strokeWidth={1.75}`).
   - **Toggles & Controls:** Use **`@radix-ui/react-switch`** (or `shadcn/ui` Switch/Button/Badge primitives) for toggles, switches, and interactive controls.
   - **Fonts:** Load **`Inter`** (for UI & text) and **`JetBrains Mono`** (for numbers, currency, IDs, and API states) via `next/font/google` or Google Fonts. Apply `tabular-nums` to all financial figures and metrics.
   - **Loading States:** Replace all "Loading..." text with real **Skeleton loaders** (subtle neutral animated pulse blocks) wherever data or AI responses are fetching.

# Visual Design System (Editorial Neutral — Zero AI Slop)
- **Banned:** NO neon colors, NO purples/violets, NO glowing borders, NO heavy CSS gradients, NO heavy drop shadows.
- **Clear Surface Separation (Fix Card Contrast):**
  - App Background (Canvas): Soft light gray `#F4F4F5` (or `#F1F5F9`).
  - Sidebar Background: Pure white `#FFFFFF` with a crisp `1px solid #E4E4E7` right border.
  - Cards / Panels: Pure white `#FFFFFF` with a crisp `1px solid #E4E4E7` border and subtle `rounded-lg` corners. This guarantees clear visual separation between the canvas and every card.
- **Typography & Text:** `#09090B` (headings), `#3F3F46` (body), `#71717A` (secondary labels).
- **Primary Action Color:** Solid deep charcoal `#18181B` with white text. Status colors ONLY as tiny subtle dots (`#10B981` emerald for Connected, `#D97706` amber for Pending/Flagged, `#DC2626` red for Error).

# Required Architectural Fixes

1. **Fixed Full-Height Layout & Pinned Sidebar (Stop Full-Page Scrolling):**
   - Wrap the app root in `h-screen w-screen overflow-hidden flex`.
   - **Left Sidebar:** Fixed height (`h-full`), `shrink-0`, **does NOT scroll with main content**. Add a working **collapse/expand toggle button** (using `PanelLeftClose` / `PanelLeftOpen` from `lucide-react`) so the user can collapse it to icon-only mode.
   - **Main Content Area:** Independent scroll container (`flex-1 h-full overflow-y-auto`). Only the main workspace scrolls; the sidebar and top header stay locked in place.

2. **AI Agent Mode — Clean Regular Chat Interface:**
   - Remove all unnecessary clutter, boxed headers, and generic AI intro text ("I am helping to...").
   - Build a **clean, distraction-free chat layout**:
     - Scrollable message area centered nicely (`max-w-3xl mx-auto`).
     - A single, clean bottom **composer bar** (like a modern chat agent) containing: a clean textarea, a subtle quick-attach/action icon button (`Plus` or `Paperclip`), and a crisp send button (`ArrowUp` / `Send`).
     - Above the empty input, show only 2–3 minimal, single-line clickable suggestion pills (no heavy borders or gradients).
     - Persist chat messages in `localStorage` so switching tabs never wipes the conversation.

3. **Real Badges & Connection Status:**
   - Replace clunky oversized badges with compact, understated pill badges (`text-xs font-medium`, neutral backgrounds like `#F4F4F5` with `1px` border).
   - Add a live `Connected` / `Demo Mode` / `Offline` dot indicator in the locked top bar.

# Deliverable
Delete and rewrite the frontend layout, sidebar, cards, badges, toggles, icons, and AI Agent chat UI cleanly using `lucide-react`, `@radix-ui/react-switch`, Google Fonts, and skeleton loaders. Verify that the sidebar stays pinned and only the main content area scrolls.