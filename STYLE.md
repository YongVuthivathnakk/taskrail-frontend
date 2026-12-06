# TaskRail frontend style guide

Source of truth for the UI look. Visual reference: the design canvas "TaskRail frontend mockup" (screens: Board, Sign in) at https://claude.ai/artifact/2d5HEKssQrfsp1bbsL8bLh. Stack: Next.js (App Router), TypeScript, Tailwind CSS v4, shadcn/ui (radix-nova style, `components.json`; components in `src/components/ui`, adjusted to 44px heights), lucide-react icons, dnd-kit for the board. Design tokens already live in `src/app/globals.css`; extend them there, never hardcode hex in components.

## Look and feel

Light, calm, minimal Jira-like workspace. Google Material Blue accent (#1A73E8) used sparingly (wordmark "Rail", primary button, links, active states). White cards on a neutral light grey canvas, thin 1px borders, no shadows, rounded corners. Dense but readable. Dark mode is built (tokens under `.dark`) but not in the mockup. The mockup canvas still shows the old teal palette; this file wins.

## Color tokens

Tokens use shadcn/ui names so `npx shadcn@latest add <component>` output matches our look. Tailwind classes are `bg-<token>`, `text-<token>`, `border-<token>`. Never hardcode hex in components.

The brand spec calls the blue "accent"; in code it is `primary`, because shadcn reserves `accent` for the grey hover surface:

| Brand spec name   | Token in code                                          | Light   | Dark    | Use                                                                    |
| ----------------- | ------------------------------------------------------ | ------- | ------- | ---------------------------------------------------------------------- |
| accent            | `primary` (also `ring`, `sidebar-primary`)             | #1A73E8 | #8AB4F8 | primary button, links, wordmark "Rail", focus ring                     |
| accent-hover      | `primary-hover`                                        | #1557B0 | #AECBFA | hover and pressed state of anything `primary`                          |
| accent-dark       | `primary-dark`, `brand`                                | #174EA6 | #0B2A5B | avatar background, sign-in brand panel                                 |
| accent-soft       | `primary-soft`, `sidebar-accent`                       | #E8F0FE | #174EA6 | active nav background, assignee chip, icon badges                      |
| (text on soft)    | `primary-soft-foreground`, `sidebar-accent-foreground` | #174EA6 | #E8F0FE | active nav text, assignee chip text                                    |
| accent-secondary  | `primary-secondary`                                    | #4A90D9 | #4A90D9 | fills, dots, borders only (drag-over column, dragged card). Never text |
| accent-foreground | `primary-foreground`                                   | #FFFFFF | #0B1F3F | text on `primary`                                                      |

| Token                                       | Light                     | Dark    | Use                                                          |
| ------------------------------------------- | ------------------------- | ------- | ------------------------------------------------------------ |
| background                                  | #F8F9FA                   | #0D1117 | app canvas                                                   |
| card / popover / sidebar                    | #FFFFFF                   | #161B22 | header, cards, forms, menus, sidebar (spec: "surface")       |
| foreground                                  | #14181F                   | #E6EDF3 | main text                                                    |
| muted-foreground                            | #667085                   | #8B949E | secondary text, labels (spec: "muted")                       |
| muted / accent / secondary                  | #F1F3F4                   | #21262D | subtle grey hover and fill surfaces (not the brand blue)     |
| border                                      | #E4E7EC                   | #272D36 | card/section borders                                         |
| input                                       | #D0D5DD                   | #3A424D | inputs                                                       |
| column                                      | #F1F3F4                   | #11161D | Kanban column background                                     |
| success                                     | #188038                   | #188038 | success states                                               |
| destructive                                 | #DC2626                   | #F87171 | errors, delete actions                                       |
| brand-foreground, brand-muted, brand-accent | #FFFFFF, #AECBFA, #8AB4F8 | same    | sign-in panel: headline, sub text, wordmark "Rail" and icons |

In dark mode the active nav and chip text is #E8F0FE instead of accent-dark: dark navy on #174EA6 would fail contrast.

Priority badges (text on tinted pill, all pass 4.5:1):

- High: bg #FEE4E2, text #B42318
- Medium: bg #FEF0C7, text #93370D
- Low: bg #D1FADF, text #05603A

Column status dots: To do #98A2B3, In progress #D97706, Done #188038. Project dots, in order: blue #1A73E8, purple #7C3AED, amber #D97706.

### Contrast rules

- #1A73E8 on white is only about 4.5:1. Use it for the wordmark, buttons with white text and links, at 14px medium weight or larger. Use `primary-hover` for hover and pressed states.
- #4A90D9 (`primary-secondary`) is about 3.3:1 on white. Never use it for text: fills, dots, borders and focus accents only.
- Focus ring: 2px `ring` (accent) with a 2px offset. Plain elements get it from the global `:focus-visible` rule; shadcn controls use `ring-2 ring-ring ring-offset-2`.

## Logo

- **Wordmark** (`src/components/logo.tsx`): text "TaskRail", no icon. Inter 600, letter-spacing -0.03em, line-height 1. One `<span aria-label="TaskRail">` with two child spans, real selectable text.
  - Light theme: "Task" in `foreground` (#14181F), "Rail" in `primary` (#1A73E8). This also adapts to the app's dark mode by itself.
  - Dark theme (`theme="dark"`, for always-dark surfaces like the sign-in panel): "Task" #FFFFFF, "Rail" #8AB4F8.
  - Sizes: `sm` 16px, `md` 20px (sidebar, default), `lg` 34px (sign-in).
- **SVG wordmark**: `public/logo.svg` (for the README and the report), `<text>` with `font-family="Inter, system-ui, sans-serif"`.
- **Favicon**: `src/app/icon.svg`, 48x48, rounded square `rx="11"` in #1A73E8 with a white "T" (crossbar `x=11 y=12 w=26 h=7 rx=2`, stem `x=20.5 y=12 w=7 h=25 rx=2`).
- **Apple icon**: `src/app/apple-icon.tsx` renders a 180x180 PNG with `ImageResponse`: full-bleed #1A73E8 square (iOS rounds it) with the same "T".
- `themeColor` #1A73E8 is set in the `viewport` export of `layout.tsx`.

## Typography

Font: Inter (400, 500, 600) via `next/font/google` in `layout.tsx`, exposed as `--font-inter` and used by `--font-sans`, fallback system-ui. Base 14px / 1.5.

- Page title h1: 22px, 600, letter-spacing -0.02em
- Logo wordmark: 20px in the sidebar, 34px on sign-in, 600, -0.03em, two-tone (see Logo)
- Sign-in headline: 44px, 600, line-height 1.1, -0.03em; form title 24px 600
- Column header: 14px 600; card title 14px 500
- Small/meta: 12px (due date, counts, badges 12px 500)
- Section label ("Projects"): 12px 500 uppercase, letter-spacing 0.04em, muted
  Sentence case everywhere ("New task", not "New Task"). No emoji.

## Shape and spacing

- Radius: inputs/buttons/nav items 10px; cards 12px; columns 14px; sign-in form 16px; pills 999px.
- Borders 1px, no shadows. Page padding 24-32px. Gaps: 16px between columns, 12px between cards, 8-12px inside rows.
- Touch targets at least 44px high (buttons, inputs, nav items).

## Layout

App shell: sidebar 248px (white, right border) + content area. Sidebar and content sit in a wrapping flex row so the sidebar stacks above content on phones (do not use `100vh` or sticky for the sidebar).

- Sidebar: two-tone wordmark (`<Logo size="md" />`), nav (Board active, List, Notifications with dark count badge), "Projects" list with colored squares (10px, radius 3px), and the user profile pinned to the bottom (avatar 36px, name, team, menu opens upward with Profile and Sign out).
- Header: white, bottom border, wraps; project title with muted team line above, search input (max ~280px, magnifier icon), primary "New task" button with plus icon, dark mode toggle.
- Board: toolbar row of muted sprint text and filter pills (Assignee, Priority), then columns in a wrapping flex row, each `flex: 1 1 280px; min-width: 0`.
- Column: bg column, 1px border, header with status dot, name, count pill (white). Cards stack below.
- Task card: white, 1px border, radius 12, padding 14. Title; row with priority badge, calendar icon + due date (muted 12px), assignee initials chip at the far right (28px circle, `primary-soft` bg, `primary-soft-foreground` text, 11px 600).
- Sign-in: two halves in a wrapping row. Left brand panel (`bg-brand` = accent-dark #174EA6) with `<Logo theme="dark" size="lg" />`, white headline, sub text #AECBFA (`brand-muted`), "Plan work. Keep it on the rail.", short sentence, three feature lines. Right: centered white form card (max 400px, padding 32) with Email, Password, full-width primary "Sign in" button and "Create one" link.

## Components to build (src/components)

Built: `AppShell`, `Sidebar`, `Header`, `Board`, `BoardColumn`, `TaskCard` (draggable), `PriorityBadge`, `AssigneeChip`, `ThemeToggle`, `Logo`, `AuthForm`. shadcn primitives in `src/components/ui` (Button: default/outline/secondary/ghost, Input, Label, Badge, Avatar, DropdownMenu, Separator). Also built: `TaskDialog` (create/edit/delete), `ProjectDialog`, `ConfirmDialog`, `NotificationsMenu`, `NoProject` empty state, Team and Notifications pages. Use `cn()` from `src/lib/utils.ts`.

## Interaction notes

- Drag cards between columns with dnd-kit (keyboard sensor enabled); dropping changes task status via the Task service.
- Hover states: nav items and cards get a subtle border/background change; focus rings 2px accent with offset.
- Optimistic updates with TanStack Query; show inline error text (danger #dc2626) under inputs.

## Accessibility rules

- Real `button`, `a`, `input` + `label`; never clickable divs. Icon-only buttons need `aria-label`; decorative icons `aria-hidden`.
- Text contrast at least 4.5:1 (muted #667085 on white passes; do not go lighter). Do not rely on color alone: priority badges always show the word.
- Layout must work at phone width: sidebar stacks, header wraps, columns stack, wide tables scroll in their own box.

## Icons

lucide-react, stroke 1.8, size 16-18px: layout-dashboard/columns (Board), list, bell, search, plus, calendar.

## Still to design (not in the mockup)

Built in code without a mockup (task dialog, notifications dropdown, register, team page, empty states, dark mode); add them to the design canvas if the team wants a visual reference.
