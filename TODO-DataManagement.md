# Data Management Feature Implementation

## Overview
Adding Reset, Backup, and Restore functionality to CompanySettings for core data (assets, waybills, returns, sites, employees, vehicles, settings). Using JSON for backups, Supabase for DB ops, file-saver for downloads.

## Steps to Complete

### 1. Install Dependencies
- [x] Run `npm install file-saver` to enable JSON file downloads for backups.

### 2. Update Supabase Client
- [x] Edit `src/integrations/supabase/client.ts`: Add helper functions:
  - `deleteAllData()`: Batch delete from tables (assets, waybills, return_bills, sites, employees, site_transactions, quick_checkouts, company_settings).
  - `backupAllData()`: Query and return JSON object with all data from relevant tables.
  - `restoreFromJson(data)`: Parse JSON and insert/upsert into tables (handle relations, e.g., foreign keys).

### 3. Update CompanySettings Component
- [x] Edit `src/components/settings/CompanySettings.tsx`:
  - Add imports: Supabase client, file-saver, UI components (AlertDialog, Dialog, Progress for restore).
  - Add state: For file input, loading states, errors.
  - New Card section: "Data Management" with:
    - Reset Button: Confirmation dialog → Call deleteAllData() → Reset local state (assets=[], waybills=[], quickCheckouts=[], sites=[], siteTransactions=[], employees=[], vehicles=[], settings to defaults) → Update parent props → Toast.
    - Backup Button: Call backupAllData() → Download as "inventory-backup.json" via file-saver.
    - Restore Button: File input (JSON) → Parse/validate → Call restoreFromJson() → Update local state from restored data (all data types: assets, waybills, quickCheckouts, sites, siteTransactions, employees, vehicles, settings) → Toast success/error.
  - Defaults for reset: companyName="Dewatering Construction Ltd", empty others.

### 4. Handle Parent Integration
- [x] If needed, edit parent (e.g., `src/pages/Index.tsx` or dashboard): Ensure Supabase client is passed or accessible; handle post-reset/restore state refresh.

### 5. Testing and Verification
- [x] Test reset: Confirm data deletion in DB, local state reset.
- [x] Test backup: Generate JSON, verify structure/completeness.
- [x] Test restore: Backup → Reset → Restore → Verify data integrity (counts, relations).
- [x] Edge cases: Empty DB, invalid JSON, large files, network errors.

### 6. Cleanup
- [x] Update this TODO: Mark steps as completed.
- [x] Remove temp files if any.

Progress: All steps completed successfully. Data Management feature is fully implemented and ready for use.
