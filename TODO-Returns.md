# Redesign ReturnsList to Table Layout

## Steps:

- [x] Import Table components: Add imports for Table, TableBody, TableCell, TableHead, TableHeader, TableRow from "@/components/ui/table".
- [x] Add getItemsSummary function: Implement the same summary logic as WaybillList (show first 2 items + count for more, or all if <=2).
- [x] Restructure JSX: Replace the grid of cards with a single Card containing TableHeader (columns: Return ID, Driver, Vehicle, Issue Date, Expected Return, Status, Items, Actions) and TableBody with TableRow for each filtered waybill.
- [x] Column Implementation:
  - [x] ID: Display "RB" + waybill.id (bold).
  - [x] Driver: waybill.driverName.
  - [x] Vehicle: waybill.vehicle.
  - [x] Issue Date: waybill.issueDate.toLocaleDateString().
  - [x] Expected Return: waybill.expectedReturnDate?.toLocaleDateString() or '-'.
  - [x] Status: {getStatusBadge(waybill.status)}.
  - [x] Items: <span className="text-sm max-w-[150px] truncate">{getItemsSummary(waybill.items)}</span> (use summary for compactness; original shows all badges, but match WaybillList style).
  - [x] Actions: Compact buttons - View (Eye icon, ghost), Process Return (if outstanding, RotateCcw + "Process"), Delete (if outstanding, Trash icon, destructive).
- [x] Update Search: Change placeholder to "Search returns by ID, driver, or vehicle...", filter on id, driverName, vehicle (remove purpose).
- [x] Retain: Header "Returns Management", search input, empty state ("No returns found").
- [x] Styling: Responsive overflow-x-auto, hover on rows, proper alignments.
- [x] Remove: Individual card animations, full items badges display (replace with summary).
- [x] Verify: Table renders, search filters, actions work, no errors.

## Notes:
- File: src/components/waybills/ReturnsList.tsx
- Status badges only for return-related statuses.
- No expand/collapse needed.
- Isolate changes to this file.
