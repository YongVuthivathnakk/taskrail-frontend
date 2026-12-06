# TaskRail frontend style guide

Source of truth for the UI look. Visual reference: the design canvas "TaskRail frontend mockup" (screens: Board, Sign in) at https://claude.ai/artifact/2d5HEKssQrfsp1bbsL8bLh. Stack: Next.js (App Router), TypeScript, Tailwind CSS v4, shadcn/ui (radix-nova style, `components.json`; components in `src/components/ui`, adjusted to 44px heights), lucide-react icons, dnd-kit for the board. Design tokens already live in `src/app/globals.css`; extend them there, never hardcode hex in components.

## Look and feel

Light, calm, minimal Jira-like workspace. Teal "rail" accent used sparingly (logo bar, primary button, active states). White cards on a very light grey canvas, thin 1px borders, no shadows, rounded corners. Dense but readable. Dark mode is planned (tokens already defined under `.dark`) but not in the mockup.

## Color tokens

Tokens use shadcn/ui names so `npx shadcn@latest add <component>` output matches our look. Tailwind classes are `bg-<token>`, `text-<token>`, `border-<token>`.

| Token                                                                                                                                                        | Light                              | Use                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- | ---------------------------------------------------------------------------- |
| background                                                                                                                                                   | #f7f8fa                            | app canvas                                                                   |
| card / popover / sidebar                                                                                                                                     | #ffffff                            | header, cards, forms, menus, sidebar                                         |
| foreground                                                                                                                                                   | #14181f                            | main text                                                                    |
| muted-foreground                                                                                                                                             | #667085                            | secondary text, labels                                                       |
| muted / accent / secondary                                                                                                                                   | #f2f4f7                            | subtle hover and fill surfaces (shadcn convention, not the brand colour)     |
| border                                                                                                                                                       | #e4e7ec                            | card/section borders                                                         |
| input                                                                                                                                                        | #d0d5dd                            | inputs                                                                       |
| column                                                                                                                                                       | #eef1f5                            | Kanban column background                                                     |
| primary                                                                                                                                                      | #0f766e                            | the teal "rail" accent: primary button, logo bar, links, focus ring (`ring`) |
| primary-dark                                                                                                                                                 | #134e4a                            | avatar, strong accent text                                                   |
| primary-soft                                                                                                                                                 | #ccfbf1                            | assignee chip                                                                |
| sidebar-accent / sidebar-accent-foreground                                                                                                                   | #ccfbf1 / #134e4a                  | active nav item                                                              |
| destructive                                                                                                                                                  | #dc2626                            | errors                                                                       |
| brand, brand-foreground, brand-muted, brand-bar                                                                                                              | #134e4a, #ffffff, #ccfbf1, #5eead4 | sign-in left panel                                                           |
| Accent colour is a swappable lever (teal default; blue #1d4ed8, purple #7c3aed, rose #be123c were tried): always use the `primary` token, never a hex value. |
| Dark mode values for every token live under `.dark` in `globals.css`.                                                                                        |

Priority badges (text on tinted pill, all pass 4.5:1):

- High: bg #fee4e2, text #b42318
- Medium: bg #fef0c7, text #93370d
- Low: bg #d1fadf, text #05603a
  Column status dots: To Do #98a2b3, In Progress #d97706, Done #0f766e. Project dots: teal #0f766e, purple #7c3aed, amber #d97706.

## Typography

Font: San Francisco via the system font stack (`-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", Roboto, ...`, set as `--font-sans` in `globals.css`). SF cannot be bundled (Apple licence), so non-Apple devices show their native UI font. Weights 400, 500, 600. Base 14px / 1.5.

- Page title h1: 22px, 600, letter-spacing -0.02em
- Logo wordmark: 20px in the sidebar, 22px on sign-in, 600, -0.02em
- Sign-in headline: 44px, 600, line-height 1.1, -0.03em; form title 24px 600
- Column header: 14px 600; card title 14px 500
- Small/meta: 12px (due date, counts, badges 12px 500)
- Section label ("Projects"): 12px 500 uppercase, letter-spacing 0.04em, muted
  Sentence case everywhere ("New task", not "New Task"). No emoji.

## Shape and spacing

- Radius: inputs/buttons/nav items 10px; cards 12px; columns 14px; sign-in form 16px; pills 999px; logo bar 6px.
- Borders 1px, no shadows. Page padding 24-32px. Gaps: 16px between columns, 12px between cards, 8-12px inside rows.
- Touch targets at least 44px high (buttons, inputs, nav items).

## Layout

App shell: sidebar 248px (white, right border) + content area. Sidebar and content sit in a wrapping flex row so the sidebar stacks above content on phones (do not use `100vh` or sticky for the sidebar).

- Sidebar: logo (30x12 accent bar + "TaskRail"), nav (Board active, List, Notifications with dark count badge), "Projects" list with colored squares (10px, radius 3px), and the user profile pinned to the bottom (avatar 36px, name, team, menu opens upward with Profile and Sign out).
- Header: white, bottom border, wraps; project title with muted team line above, search input (max ~280px, magnifier icon), primary "New task" button with plus icon, dark mode toggle.
- Board: toolbar row of muted sprint text and filter pills (Assignee, Priority), then columns in a wrapping flex row, each `flex: 1 1 280px; min-width: 0`.
- Column: bg column, 1px border, header with status dot, name, count pill (white). Cards stack below.
- Task card: white, 1px border, radius 12, padding 14. Title; row with priority badge, calendar icon + due date (muted 12px), assignee initials chip at the far right (28px circle, accent-soft bg, accent-dark text, 11px 600).
- Sign-in: two halves in a wrapping row. Left brand panel (accent-dark) with logo, headline "Plan work. Keep it on the rail.", short sentence, three feature lines. Right: centered white form card (max 400px, padding 32) with Email, Password, full-width primary "Sign in" button and "Create one" link.

## Components to build (src/components)

Built: `AppShell`, `Sidebar`, `Header`, `Board`, `BoardColumn`, `TaskCard` (draggable), `PriorityBadge`, `AssigneeChip`, `ThemeToggle`, `Logo`, `AuthForm`. shadcn primitives in `src/components/ui` (Button: default/outline/secondary/ghost, Input, Label, Badge, Avatar, DropdownMenu, Separator). Still to build: `Dialog` (task detail / create task, `npx shadcn@latest add dialog`), `NotificationsMenu`. Use `cn()` from `src/lib/utils.ts`.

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

Task detail panel, create-task dialog, notifications dropdown, register page, empty states, dark mode.
