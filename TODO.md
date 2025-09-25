# Redesign WaybillList to Table Layout

## Steps:

- [x] Import Table components: Add imports for Table, TableBody, TableCell, TableHead, TableHeader, TableRow from "@/components/ui/table".
- [x] Restructure JSX: Replace the grid of cards with a single Card containing TableHeader (columns: ID, Driver, Vehicle, Issue Date, Expected Return, Status, Items, Actions) and TableBody with TableRow for each filtered waybill.
- [x] Column Implementation:
  - [x] ID: Display waybill.id (bold).
  - [x] Driver: waybill.driverName.
  - [x] Vehicle: waybill.vehicle.
  - [x] Issue Date: waybill.issueDate.toLocaleDateString().
  - [x] Expected Return: waybill.expectedReturnDate?.toLocaleDateString() or empty.
  - [x] Status: {getStatusBadge(waybill.status)}.
  - [x] Items: <span className="text-sm">{getItemsSummary(waybill.items)}</span> (keep the summary function; omit expand for table compactness, or add tooltip if needed).
  - [x] Actions: Primary View button with Eye icon; conditional buttons (Send to Site, Process Return, Delete) stacked vertically or in a DropdownMenu for space efficiency (to match image's simple view icon, use Dropdown for extras).
- [x] Retain: Header title "Waybill Management", search input (filter on ID, driver, vehicle), empty state if no filtered waybills.
- [x] Styling: Use responsive table classes (e.g., overflow-x-auto), hover effects on rows, align cells properly (left for text, center for status/actions).
- [x] Remove: Card-based layout, purpose section, expand/collapse (toggleExpanded state can be removed if not used), individual card animations.
- [x] Verify: After changes, ensure table renders correctly, search filters rows, actions trigger props, no console errors.

## Notes:
- Assume shadcn/ui Table is installed; if not, user can add via CLI.
- For actions, use a simple Button for View; wrap others in DropdownMenu to avoid clutter (import DropdownMenu if needed).
- Date format: Keep toLocaleDateString() for consistency.
- Changes isolated to WaybillList.tsx; no dependencies edited.
