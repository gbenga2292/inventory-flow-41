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

---

# Update PDF Generation to Match Provided Layout

## Steps:

- [x] Set font to 'times' (Times New Roman) for all text; use bold variant where needed (title, company name, signed).
- [x] Header: If companySettings.logo (base64), addImage top-left small (20x20); else, draw simple circle (pdf.circle) with "DCEL" text inside. Below: companyName left-aligned, fontSize 16, bold.
- [x] Title: Centered "WAYBILL" (or "RETURN WAYBILL" for type='return'), fontSize 24, bold, positioned at y=50.
- [x] Date: Right-aligned near top-right, "Date: [dd MMM yy]" using Intl.DateTimeFormat 'en-GB', fontSize 12.
- [x] Driver/Vehicle: Left-aligned below title, "Driver Name: [driverName]", "Vehicle: [vehicle]" if present, fontSize 12.
- [x] Subtitle: Centered below driver, dynamic: For waybill – "Materials Waybill for [waybill.service] from DCEL Warehouse to [site?.name || 'Client Site']"; For return – "Materials Return Waybill for [waybill.service] from [site?.name || 'Client Site'] to DCEL Warehouse". SplitTextToSize if long, fontSize 14, normal.
- [x] Items List: Left-aligned below subtitle, numbered: `${index+1}. ${item.assetName} (${item.quantity})`, fontSize 12, increment y by 6mm. Handle page breaks if >10 items.
- [x] Signature: After items, centered "Signed", draw underline line (pdf.line from x=50 to 150, y), fontSize 12, bold.
- [x] Footer: Bottom center, companyName, fontSize 12, italic.
- [x] General: Black text only (no colors), 20mm margins, A4 portrait. Remove old sections (address/phone, circular sig, multi-line purpose).
- [x] Update filename: e.g., `${type === 'return' ? 'Return' : 'Waybill'}_for_${waybill.service}_${site?.name?.replace(/\s+/g, '_') || 'site'}.pdf`.
- [x] Edge Cases: If no site, "Unknown Site"; if no items, "No items listed"; for return, use original quantity.
- [ ] Verify: Generate PDF from app, check matches image (font, layout, subtitle, list, no extras).

## Notes:
- Use waybill.service for [service] (e.g., "Tiling").
- From: Hardcode "DCEL Warehouse" (default as per feedback).
- To: site.name (e.g., "Ijebu Ode").
- Changes isolated to professionalPDFGenerator.ts.

---

# PDF Fixes Based on Feedback

## Steps:

- [x] Resize logo to 25x25 square (auto-fit without squeezing).
- [x] Confirm alignments: Date right, driver/vehicle left, signature left.
- [x] Make subtitle bold fontSize 14.
- [x] Enhance multi-page: Continue items numbering with repeating header on new pages (sig/footer only on last page).

## Notes:
- Header repeat includes logo/company/title/date/driver/subtitle on each page.
- Numbering sequential across pages.
- Sig left-aligned with 100mm underline.
- Footer centered on last page only.
