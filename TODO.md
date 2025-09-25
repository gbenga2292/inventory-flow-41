# TODO: Modify Sites Dialog - Remove Process Return, Add Generate Report

## Steps to Complete:
- [x] Update imports in SitesPage.tsx: Add Table components, Download icon, jsPDF, autoTable
- [x] Remove Process Return button and related state/functions (showReturnForm, selectedWaybill, handleProcessReturn, ReturnForm render)
- [x] Add new state: showReportPreview, previewAssets
- [x] Add handleGenerateReport function to set previewAssets and open dialog
- [x] Add Generate Report button in actions div
- [x] Add new Dialog for report preview with table and Download PDF button
- [x] Test the changes: Open dialog, click Generate Report, verify preview and PDF download
