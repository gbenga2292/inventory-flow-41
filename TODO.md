# TODO: Implement Dynamic Employee Management and Site Linking

## Step 1: Update Types
- Add Employee interface in src/types/asset.ts
- Add siteId to Asset interface for linking materials to sites

## Step 2: Update Parent Component (Index.tsx)
- Add employees state management
- Pass employees prop to WaybillForm and CompanySettings
- Update WaybillForm call to include sites prop

## Step 3: Update CompanySettings.tsx
- Remove currency and email notification sections
- Add employee management UI (add/edit/delete employees)

## Step 4: Update WaybillForm.tsx
- Add site dropdown populated from sites prop
- Change driver name input to dropdown from employees prop
- Filter assets by selected site for accurate tracking

## Step 5: Update AddAssetForm.tsx
- Add site selection when adding assets to link materials to sites

## Step 6: Test and Verify
- Ensure new sites appear in waybill dropdown
- Ensure new employees appear in driver dropdown
- Ensure assets are filtered by site in waybill form
