# TODO: Add Client Name to Site Form and Replace Delete Confirm with UI Dialog

## Tasks
- [x] Add clientName to Site interface in src/types/asset.ts
- [x] Add clientName input field to SiteForm.tsx (state, useEffect, form)
- [x] Replace confirm() with AlertDialog in SitesPage.tsx for delete confirmation
- [x] Test the changes

## Status
- All tasks completed successfully
- Client name field added to site form
- Delete confirmation replaced with AlertDialog

---

# TODO: Update Return Waybill IDs to Use Sequential Format

## Tasks
- [x] Update handleCreateReturnWaybill function to generate sequential return waybill IDs (rb001, rb002, etc.)
- [x] Update prepare-return-waybill case to use sequential return waybill IDs
- [x] Test the changes

## Status
- All tasks completed successfully
- Return waybill IDs now use sequential format (rb001, rb002, etc.)
- Both creation paths updated consistently
