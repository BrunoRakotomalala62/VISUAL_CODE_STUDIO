# Design Guidelines: AI-Powered Code Editor Platform

## Design Approach
**System:** VS Code + Linear hybrid - Developer-focused productivity tool prioritizing efficiency, readability, and workspace clarity.

**Rationale:** This is a complex IDE requiring custom UI components with information-dense layouts. Design must support prolonged coding sessions with minimal visual fatigue.

---

## Typography System

**Monospace (Code):**
- Primary: 'JetBrains Mono' or 'Fira Code' (14px base, support ligatures)
- Use for: Editor content, console output, file paths

**Sans-serif (UI):**
- Primary: 'Inter' (Google Fonts)
- Headings: 600 weight, 16-18px
- Body: 400 weight, 14px
- Labels/metadata: 500 weight, 12px

---

## Layout System

**Spacing Primitives:** Tailwind units of 1, 2, 4, 6, 8, 12 (tight, consistent spacing for dense information)

**Core Structure:**
```
┌─────────────────────────────────────────┐
│  Top Bar (h-12): Logo, Project, AI Model│
├────────┬────────────────────┬───────────┤
│ Sidebar│  Editor Workspace  │  Preview  │
│ (w-64) │   (flex-1)        │  (w-1/3)  │
│        ├────────────────────┤           │
│ Files  │  Console/Terminal  │ (toggle)  │
│ Tree   │   (h-48 resize)    │           │
└────────┴────────────────────┴───────────┘
```

**Resizable Panels:** All major sections support drag-to-resize with 4px dividers

---

## Component Library

**Top Navigation Bar (h-12):**
- Left: Platform logo + Project name/breadcrumb
- Center: AI Model selector dropdown (Groq/Llama/Gemini) with status indicator
- Right: Run button, Settings icon, User avatar

**Sidebar (w-64, collapsible to w-12):**
- File explorer with tree view
- Icons: folder (collapsed/expanded), file type indicators
- Context menu on right-click
- Spacing: py-1 between items, pl-4 per nesting level

**Editor Panel:**
- Line numbers (w-12, right-aligned, opacity-60)
- Syntax highlighting via Monaco Editor or CodeMirror
- Active line highlight (full width, subtle)
- Minimap (w-20, right side, toggleable)
- Tab bar (h-10): Open files with close buttons

**AI Assistant Panel (slide-in from right, w-96):**
- Header: "AI Analysis" + model badge
- Content sections with clear dividers (border-t, py-4)
- Error cards: Red accent indicator (w-1 left border), line number, description
- Suggestion cards: Blue accent, "Apply Fix" button (h-8, px-4)
- Chat interface: Input at bottom (h-32 textarea)

**Console/Terminal (bottom panel, h-48 default, resizable):**
- Tabs: Output, Problems, Terminal
- Monospace text (12px)
- Auto-scroll toggle (top-right)
- Clear button (icon only)

**Preview Panel (right side, w-1/3, toggleable):**
- Header: URL bar + refresh icon + external link icon
- iframe container (w-full, h-full)
- Responsive size presets (desktop/tablet/mobile icons)

**File Tree:**
- Compact spacing (py-1 per item)
- Indent: pl-4 per level
- Hover state: Full row highlight
- Selected: Persistent highlight + left accent (w-0.5)

---

## Interactions

**Animations:** Minimal - panel transitions only (200ms ease-in-out)
- Panel resize: Smooth dragging
- Sidebar collapse: Width transition
- AI panel slide: Transform translateX

**Keyboard Shortcuts:** Display tooltip overlays (bottom-right, p-2, text-xs) on first action

---

## Accessibility

- All panels keyboard navigable (Tab, Arrow keys)
- Focus indicators: 2px outline on all interactive elements
- ARIA labels on icon-only buttons
- Contrast ratio: 4.5:1 minimum for all text
- Screen reader support for file tree navigation

---

## Images

**NO IMAGES REQUIRED** - This is a functional application, not a marketing site. All visual elements are UI components and code displays.

---

## Critical Implementation Notes

- Support split editor (horizontal/vertical) for comparing files
- Preserve user layout preferences (panel sizes) in localStorage
- Real-time collaboration indicators (if implemented): Cursor position overlays with user avatars
- Status bar (bottom, h-6): File info, cursor position, encoding, language mode
- Command palette (Cmd/Ctrl+K): Centered modal (max-w-2xl), fuzzy search input

This design prioritizes developer workflow efficiency with a clean, distraction-free environment that scales for complex multi-file projects.