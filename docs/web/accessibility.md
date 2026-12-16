# Accessibility

## Keyboard Accessibility

The Reveal SDK supports keyboard navigation in View Mode and Edit Mode, allowing users to interact with dashboards without a mouse. All interactive elements have visible focus indicators and follow a logical tab order.

Edit Mode keyboard navigation is currently in progress. Most authoring interactions are already supported, with only a few remaining areas still pending.

### Navigating the Dashboard

Use the following keyboard shortcuts to navigate and interact with a dashboard:

| Key | Action |
|-----|--------|
| **Tab** | Move focus to the next interactive element |
| **Shift + Tab** | Move focus to the previous interactive element |
| **Arrow Keys** | Navigate between visualizations on the dashboard, and within lists, grids, and menus |
| **Enter** | Activate the focused control (e.g., maximize a visualization, confirm a selection, open a menu) |
| **Space** | Toggle the checkbox of the focused element |
| **Escape** | Close an open dialog, menu, or popup |

### Dashboard View Navigation

When a dashboard is in View Mode:

- Use **Arrow Keys** to move focus between visualizations on the dashboard.
- Press **Enter** on a focused visualization to move focus to the maximize button

### Reordering Dashboard Filters (Edit Mode)

When a dashboard is in Edit Mode, use the following keyboard shortcuts to move the focused dashboard filter:

| Key | Action |
|-----|--------|
| **Ctrl + Shift + Left Arrow** | Move the filter one position to the left |
| **Ctrl + Shift + Right Arrow** | Move the filter one position to the right |
| **Ctrl + Shift + Home** | Move the filter to the start |
| **Ctrl + Shift + End** | Move the filter to the end |

On macOS, you can also use **Cmd** instead of **Ctrl**. The focus stays on the moved filter. The same moves are available in the filter's menu, which **Space** opens. See [Reordering Dashboard Filters](../user/filters-dashboard.md#reordering-dashboard-filters).

### Lists and Grid Components

When focus is inside a list, dropdown, or grid-based component, use the **Arrow Keys** to navigate between items. Press **Enter** to select the focused item.

### Focus Behavior

- Focus is always visibly indicated as it moves through the interface.
- The keyboard navigation order follows a logical, intuitive sequence.

### Limitations

Keyboard navigation within visualization components is supported for Scatter Maps, Grid, Sparkline, and Pivot. For all other visualization types, only the visualization header is reachable via keyboard.

## Screen Reader Accessibility

The Reveal SDK is introducing screen reader support in **View Mode**, using ARIA (Accessible Rich Internet Applications) attributes to help users of assistive technologies perceive and interact with the dashboard interface. This feature is currently in progress and being actively expanded.

Screen reader support is **enabled by default** and applies to keyboard navigation in View Mode. No additional configuration is required. You can verify screen reader behavior using standard assistive tools such as NVDA.

### What Is Supported

- All interactive controls expose their role (e.g., button, menu, listbox, grid, checkbox) to screen readers.
- All interactive controls provide ARIA labels so screen readers can announce their purpose.

### Limitations

As this feature is still evolving, the following limitations apply in the current release:

- Screen reader support is currently limited to keyboard navigation in View Mode.
- Text boxes are not yet supported.