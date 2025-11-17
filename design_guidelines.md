# CRM Work Hours Tracking System - Design Guidelines

## Design Approach

**Selected Approach**: Design System - Material Design + Linear inspiration

**Justification**: This is a utility-focused productivity tool with information-dense tables and forms. Users need efficiency, clarity, and consistent patterns for daily time tracking tasks. Drawing from Material Design's data-focused components and Linear's modern, clean aesthetic.

**Key Principles**:
- Clarity over decoration - every element serves a functional purpose
- Efficient data scanning with clear hierarchy
- Consistent, predictable interactions
- Professional, trustworthy appearance for business use

## Typography

**Font Family**: Inter (via Google Fonts CDN)
- Primary: Inter for all UI elements
- Weights: 400 (Regular), 500 (Medium), 600 (Semibold)

**Scale**:
- Page Titles: text-2xl font-semibold
- Section Headers: text-lg font-medium
- Table Headers: text-sm font-medium uppercase tracking-wide
- Body Text: text-base
- Form Labels: text-sm font-medium
- Secondary Text: text-sm
- Table Data: text-sm

## Layout System

**Spacing Units**: Use Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4, p-6
- Section spacing: space-y-6, space-y-8
- Form field gaps: gap-4
- Table cell padding: px-6 py-4
- Button padding: px-4 py-2

**Container Strategy**:
- Max-width containers: max-w-7xl for dashboards
- Forms: max-w-md for login, max-w-lg for data entry
- Tables: Full-width within container with horizontal scroll on mobile

**Grid Systems**:
- Dashboard: Single column stack with clear sections
- Admin user list: Full-width table layout
- Forms: Vertical stack with consistent field widths

## Component Library

### Authentication Pages (Login/Registration)

**Layout**: Centered card approach
- Centered container (max-w-md)
- Card elevation with subtle border
- Vertical spacing: space-y-6
- Logo/title at top
- Form fields stacked
- Submit button full-width
- Links below form

**Forms**:
- Input fields: Full-width with border, rounded corners, focus states
- Labels above inputs
- Error messages below fields
- Password field with visibility toggle

### Navigation/Header

**Top Bar Structure**:
- Fixed or sticky header
- Logo/title on left
- User info and logout button on right
- Height: h-16
- Padding: px-6

### Tables (Core Component)

**Table Structure**:
- Full-width with border
- Sticky header row
- Zebra striping for row differentiation
- Hover state on rows
- Actions column aligned right

**Month Navigation**:
- Centered above table
- Previous/Next buttons flanking current month display
- Month name: text-lg font-semibold

**Inline Editing Pattern**:
- Edit button in actions column
- When editing: Replace text with input fields inline
- Show "Save" and "Cancel" buttons in place of "Edit"
- Inputs match cell width with minimal padding

### Forms (Add Entry)

**Layout**:
- Card/panel below table or in sidebar
- Clear section header
- Vertical field stack
- Auto-filled date field (disabled/read-only styling)
- Number input for hours
- Textarea for comments
- Submit button aligned right or full-width

### Admin User Detail View

**Layout**:
- Back button/breadcrumb at top
- User info header (username, stats)
- Three distinct sections: Hours table, Username form, Password form
- Delete button as destructive action (separate, clearly marked)

**Forms Styling**:
- Each management form in its own card
- Confirmation password field for admin actions
- Destructive delete button with warning state

### Buttons

**Primary Actions**: 
- Solid fill, medium weight font
- px-4 py-2 rounded
- Submit, Save, Open

**Secondary Actions**:
- Border with transparent background
- Cancel, Back

**Destructive Actions**:
- Distinct treatment for Delete
- Requires confirmation

**Icon Buttons**:
- Edit, Navigation arrows
- Icon library: Heroicons (via CDN)
- Size: w-5 h-5

### Data Display

**Stats/Metrics**:
- Monthly hours sum displayed prominently
- Large number with label

**Empty States**:
- Centered message for empty tables
- Call-to-action to add first entry

## Accessibility

- All form inputs with associated labels
- Focus indicators on all interactive elements
- ARIA labels for icon-only buttons
- Keyboard navigation support for table editing
- Error messages announced

## Interaction Patterns

**Table Editing Flow**:
1. Click Edit → Row enters edit mode
2. Input fields appear with current values
3. Save → Validate → Update → Exit edit mode
4. Cancel → Revert → Exit edit mode

**Form Submission**:
- Disable button during submission
- Show loading state
- Async update (AJAX) with success feedback
- Error handling with inline messages

**Page Transitions**:
- Minimal or no animations
- Instant navigation for productivity
- Loading states for async operations

## Icons

**Library**: Heroicons via CDN
- Navigation: chevron-left, chevron-right
- Actions: pencil, trash, check, x-mark
- UI: calendar, clock, user
- Logout: arrow-right-on-rectangle