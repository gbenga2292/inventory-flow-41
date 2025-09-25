# Update Waybill Document to Match Provided Layout

## Steps:

- [x] Restructure JSX to a single, full-width printable div (remove modern cards, badges, icons for simplicity; keep Dialog wrapper but style content as static document).
- [x] Add global font-family: 'Times New Roman', serif; to the main container (with fallback to serif).
- [x] Implement header: Flex layout with companyName (bold, large font) on left, centered "Waybill" title (h1), right: "Waybill Date: [formatted dd-MMM-yy]" and "Waybill No: [waybill.id]" using issueDate.
- [x] Add From section: Simple paragraph below header, "From: [companySettings.address]" (default placeholder if empty, e.g., "5 Maiduguri Street, Apo, Abuja, Nigeria").
- [x] Add Driver/Vehicle section: Simple paragraphs: "Driver: [driverName]", "Vehicle: [vehicle]".
- [x] Implement items table: HTML table with borders. Columns: "Item No.", "Item", "Description", "Quantity". Rows: 1-based index, Item/Description both use item.assetName, Quantity: item.quantity (focus on issued items only).
- [x] Add footer: Horizontal border line for signature ("Signature: ________________"), below: companyName in italics or normal.
- [x] Add print styles: Inline or class-based @media print CSS to hide buttons/dialog elements, ensure full-page A4 portrait, black text/white bg, no shadows/gradients.
- [x] Retain functionality: Keep print button (window.print()), PDF download (unchanged), Close button (visible only on screen, not print).
- [x] Handle edge cases: If no items, show empty table row. For return waybills (type='return'), change title to "Return Waybill" but keep same layout.
- [ ] Verify: After changes, preview in browser, test print preview to match image layout (font, spacing, borders).

## Notes:
- Use waybill.items directly (no filtering unless status='outstanding').
- Date format: Use Intl.DateTimeFormat for 'en-GB' {day: 'numeric', month: 'short', year: '2-digit'} e.g., "14-Jul-24".
- No logo in image, so omit unless companySettings.logo provided (add optional img if present).
- Changes isolated to WaybillDocument.tsx; no dependencies to edit.
