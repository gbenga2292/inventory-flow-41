import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CompanySettings as CompanySettingsType, Employee, Asset, Waybill, QuickCheckout, Site, SiteTransaction, Activity } from "@/types/asset";
import { Settings, Upload, Save, Building, Phone, Globe, Trash2, Download, UploadCloud, Loader2, Sun, FileText, Activity as ActivityIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";
import { Switch } from "@/components/ui/switch";
import { saveAs } from "file-saver";
import { logActivity, exportActivitiesToTxt, getActivities } from "@/utils/activityLogger";

interface CompanySettingsProps {
  settings: CompanySettingsType;
  onSave: (settings: CompanySettingsType) => void;
  employees: Employee[];
  onEmployeesChange: (employees: Employee[]) => void;
  vehicles: string[];
  onVehiclesChange: (vehicles: string[]) => void;
  assets: Asset[];
  onAssetsChange: (assets: Asset[]) => void;
  waybills: Waybill[];
  onWaybillsChange: (waybills: Waybill[]) => void;
  quickCheckouts: QuickCheckout[];
  onQuickCheckoutsChange: (quickCheckouts: QuickCheckout[]) => void;
  sites: Site[];
  onSitesChange: (sites: Site[]) => void;
  siteTransactions: SiteTransaction[];
  onSiteTransactionsChange: (siteTransactions: SiteTransaction[]) => void;
  onResetAllData: () => void;
}

export const CompanySettings = ({ settings, onSave, employees, onEmployeesChange, vehicles, onVehiclesChange, assets, onAssetsChange, waybills, onWaybillsChange, quickCheckouts, onQuickCheckoutsChange, sites, onSitesChange, siteTransactions, onSiteTransactionsChange, onResetAllData }: CompanySettingsProps) => {
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const [formData, setFormData] = useState<CompanySettingsType>(settings);
  const [logoPreview, setLogoPreview] = useState<string | null>(settings.logo || null);
  const [employeeName, setEmployeeName] = useState("");
  const [employeeRole, setEmployeeRole] = useState("driver");
  const [vehicleName, setVehicleName] = useState("");
  const [isResetOpen, setIsResetOpen] = useState(false);
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);
  const [isBackupDialogOpen, setIsBackupDialogOpen] = useState(false);
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedBackupItems, setSelectedBackupItems] = useState(new Set([
    'assets', 'waybills', 'quickCheckouts', 'sites', 'siteTransactions', 'employees', 'vehicles', 'companySettings'
  ]));

  const [showActivityLog, setShowActivityLog] = useState(false);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);

  const backupOptions = [
    { id: 'assets', label: 'Assets' },
    { id: 'waybills', label: 'Waybills & Returns' },
    { id: 'quickCheckouts', label: 'Quick Checkouts' },
    { id: 'sites', label: 'Sites' },
    { id: 'siteTransactions', label: 'Site Transactions' },
    { id: 'employees', label: 'Employees' },
    { id: 'vehicles', label: 'Vehicles' },
    { id: 'companySettings', label: 'Company Settings' }
  ];

  const handleClearActivities = () => {
    localStorage.removeItem('activities');
    setShowActivityLog(false);
    toast({
      title: "Activity Log Cleared",
      description: "All activity logs have been deleted.",
      variant: "destructive"
    });
    logActivity({
      userId: 'current_user',
      userName: 'Admin',
      action: 'clear',
      entity: 'activities',
      details: 'Cleared all activity logs'
    });
  };

  const defaultSettings: CompanySettingsType = {
    companyName: "Dewatering Construction Ltd",
    logo: undefined,
    address: "",
    phone: "",
    email: "",
    website: "",
    currency: "USD",
    dateFormat: "dd/MM/yyyy",
    theme: "light",
    notifications: { email: true, push: true }
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setLogoPreview(result);
        setFormData(prev => ({ ...prev, logo: result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddEmployee = () => {
    if (!employeeName.trim()) return;
    const newEmployee: Employee = {
      id: Date.now().toString(),
      name: employeeName.trim(),
      role: employeeRole,
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    onEmployeesChange([...employees, newEmployee]);

    // Log employee creation
    logActivity({
      userId: 'current_user',
      userName: 'Admin',
      action: 'add_employee',
      entity: 'employee',
      entityId: newEmployee.id,
      details: `Added employee ${newEmployee.name} as ${newEmployee.role}`
    });

    setEmployeeName("");
    setEmployeeRole("driver");
  };

  const handleRemoveEmployee = (id: string) => {
    onEmployeesChange(employees.filter(emp => emp.id !== id));
  };

  const handleAddVehicle = () => {
    if (!vehicleName.trim()) return;
    const newVehicle = vehicleName.trim();
    onVehiclesChange([...vehicles, newVehicle]);

    // Log vehicle addition
    logActivity({
      userId: 'current_user',
      userName: 'Admin',
      action: 'create',
      entity: 'vehicle',
      details: `Added vehicle ${newVehicle}`
    });

    setVehicleName("");
  };

  const handleRemoveVehicle = (index: number) => {
    onVehiclesChange(vehicles.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    onSave(formData);
    toast({
      title: "Settings Saved",
      description: "Company settings have been updated successfully."
    });
  };

  const handleReset = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Reset all data in parent
      onResetAllData();
      // Reset local state
      onAssetsChange([]);
      onWaybillsChange([]);
      onQuickCheckoutsChange([]);
      onSitesChange([]);
      onSiteTransactionsChange([]);
      onEmployeesChange([]);
      onVehiclesChange([]);
      setFormData(defaultSettings);
      setLogoPreview(null);
      onSave(defaultSettings);
      toast({
        title: "Data Reset",
        description: "All data has been cleared successfully."
      });
    } catch (err) {
      setError("Failed to reset data. Please try again.");
      toast({
        title: "Reset Failed",
        description: "An error occurred while resetting data.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setIsResetOpen(false);
    }
  };

  const handleBackup = async (selectedItems: Set<string>) => {
    setIsLoading(true);
    setError(null);
    try {
      // Collect selected current app state
      const backupData: any = {};

      if (selectedItems.has('assets')) {
        backupData.assets = assets.map(asset => ({
          ...asset,
          createdAt: asset.createdAt.toISOString(),
          updatedAt: asset.updatedAt.toISOString()
        }));
      }

      if (selectedItems.has('waybills')) {
        backupData.waybills = waybills.map(waybill => ({
          ...waybill,
          issueDate: waybill.issueDate.toISOString(),
          expectedReturnDate: waybill.expectedReturnDate?.toISOString(),
          createdAt: waybill.createdAt.toISOString(),
          updatedAt: waybill.updatedAt.toISOString()
        }));
      }

      if (selectedItems.has('quickCheckouts')) {
        backupData.quick_checkouts = quickCheckouts.map(checkout => ({
          ...checkout,
          checkoutDate: checkout.checkoutDate.toISOString()
        }));
      }

      if (selectedItems.has('sites')) {
        backupData.sites = sites.map(site => ({
          ...site,
          createdAt: site.createdAt.toISOString(),
          updatedAt: site.updatedAt.toISOString()
        }));
      }

      if (selectedItems.has('siteTransactions')) {
        backupData.site_transactions = siteTransactions.map(transaction => ({
          ...transaction,
          createdAt: transaction.createdAt.toISOString()
        }));
      }

      if (selectedItems.has('employees')) {
        backupData.employees = employees.map(emp => ({
          ...emp,
          createdAt: emp.createdAt.toISOString(),
          updatedAt: emp.updatedAt.toISOString()
        }));
      }

      if (selectedItems.has('vehicles')) {
        backupData.vehicles = vehicles;
      }

      if (selectedItems.has('companySettings')) {
        backupData.company_settings = [{
          ...settings,
          logo: settings.logo // Keep as is, assuming string or null
        }];
      }

      const now = new Date();
      const timestamp = now.toISOString().slice(0, 19).replace(/:/g, '-'); // YYYY-MM-DDTHH-MM-SS format
      const filename = `inventory-backup-${timestamp}.json`;

      const backupBlob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      saveAs(backupBlob, filename);
      toast({
        title: "Backup Created",
        description: `Selected data has been backed up to ${filename}.`
      });

      // Log backup activity
      logActivity({
        userId: 'current_user', // TODO: Get from AuthContext
        userName: 'Admin',
        action: 'backup',
        entity: 'activities',
        details: `Backed up ${Array.from(selectedItems).join(', ')}`
      });
    } catch (err) {
      setError("Failed to create backup. Please try again.");
      toast({
        title: "Backup Failed",
        description: "An error occurred while creating backup.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackupConfirm = () => {
    handleBackup(selectedBackupItems);
    setIsBackupDialogOpen(false);
  };

  const handleBackupCancel = () => {
    setIsBackupDialogOpen(false);
  };

  const handleRestore = async () => {
    if (!restoreFile) return;
    setIsLoading(true);
    setError(null);
    try {
      const text = await restoreFile.text();
      const backupData = JSON.parse(text);
      // Update local state from backup
      if (backupData.assets) {
        onAssetsChange(backupData.assets.map((asset: any) => ({ ...asset, createdAt: new Date(asset.createdAt), updatedAt: new Date(asset.updatedAt) })));
      }
      if (backupData.waybills) {
        onWaybillsChange(backupData.waybills.map((waybill: any) => ({ ...waybill, issueDate: new Date(waybill.issueDate), expectedReturnDate: waybill.expectedReturnDate ? new Date(waybill.expectedReturnDate) : undefined, createdAt: new Date(waybill.createdAt), updatedAt: new Date(waybill.updatedAt) })));
      }
      if (backupData.quick_checkouts) {
        onQuickCheckoutsChange(backupData.quick_checkouts.map((checkout: any) => ({ ...checkout, checkoutDate: new Date(checkout.checkoutDate), expectedReturnDays: checkout.expectedReturnDays })));
      }
      if (backupData.sites) {
        onSitesChange(backupData.sites.map((site: any) => ({ ...site, createdAt: new Date(site.createdAt), updatedAt: new Date(site.updatedAt) })));
      }
      if (backupData.site_transactions) {
        onSiteTransactionsChange(backupData.site_transactions.map((transaction: any) => ({ ...transaction, createdAt: new Date(transaction.createdAt) })));
      }
      if (backupData.employees) {
        onEmployeesChange(backupData.employees.map((emp: any) => ({ ...emp, createdAt: new Date(emp.createdAt), updatedAt: new Date(emp.updatedAt) })));
      }
      if (backupData.vehicles) {
        onVehiclesChange(backupData.vehicles || []);
      }
      if (backupData.company_settings && backupData.company_settings.length > 0) {
        const restoredSettings = { ...defaultSettings, ...backupData.company_settings[0] };
        setFormData(restoredSettings);
        setLogoPreview(restoredSettings.logo || null);
        onSave(restoredSettings);
      }
      toast({
        title: "Data Restored",
        description: "Data has been restored successfully."
      });

      // Log restore activity
      logActivity({
        userId: 'current_user', // TODO: Get from AuthContext
        userName: 'Admin',
        action: 'restore',
        entity: 'activities',
        details: 'Restored data from backup file'
      });
    } catch (err) {
      setError("Failed to restore data. Invalid file or error occurred.");
      toast({
        title: "Restore Failed",
        description: "An error occurred while restoring data.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setIsRestoreOpen(false);
      setRestoreFile(null);
    }
  };

  const handleBackupActivities = () => {
    try {
      const txtContent = exportActivitiesToTxt();
      const now = new Date();
      const timestamp = now.toISOString().slice(0, 19).replace(/:/g, '-');
      const filename = `activities-log-${timestamp}.txt`;

      const txtBlob = new Blob([txtContent], { type: 'text/plain' });
      saveAs(txtBlob, filename);
      toast({
        title: "Activities Log Backed Up",
        description: `Activities log has been exported to ${filename}.`
      });

      // Log the backup activity
      logActivity({
        userId: 'current_user', // TODO: Get from AuthContext
        userName: 'Admin',
        action: 'backup',
        entity: 'activities',
        details: 'Exported activities log to TXT'
      });
    } catch (err) {
      toast({
        title: "Backup Failed",
        description: "An error occurred while exporting activities log.",
        variant: "destructive"
      });
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.name.endsWith('.json')) {
      setRestoreFile(file);
    } else {
      toast({
        title: "Invalid File",
        description: "Please select a valid JSON backup file.",
        variant: "destructive"
      });
    }
  };

  const currentUser = localStorage.getItem('currentUser') || 'Admin';
  const isAdmin = currentUser === 'Admin';

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Company Settings
        </h1>
        <p className="text-muted-foreground mt-2">
          Configure your company information and preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company Information */}
        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Company Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="companyName">Company Name *</Label>
              <Input
                id="companyName"
                value={formData.companyName}
                onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                placeholder="Enter company name"
                className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Enter company address"
                className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone
                </Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Enter phone number"
                  className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website" className="flex items-center gap-2">
                  <Globe className="h-4 w-4" />
                  Website
                </Label>
                <Input
                  id="website"
                  value={formData.website || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                  placeholder="https://www.company.com"
                  className="border-0 bg-muted/50 focus:bg-background transition-all duration-300"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Company Logo */}
        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle>Company Logo</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center space-y-4">
              {logoPreview ? (
                <div className="w-32 h-32 border-2 border-dashed border-muted-foreground/25 rounded-lg overflow-hidden">
                  <img
                    src={logoPreview}
                    alt="Company Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-32 h-32 border-2 border-dashed border-muted-foreground/25 rounded-lg flex items-center justify-center">
                  <Upload className="h-8 w-8 text-muted-foreground" />
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById('logo-upload')?.click()}
                  className="gap-2"
                >
                  <Upload className="h-4 w-4" />
                  {logoPreview ? 'Change Logo' : 'Upload Logo'}
                </Button>
                {logoPreview && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setLogoPreview(null);
                      setFormData(prev => ({ ...prev, logo: undefined }));
                    }}
                  >
                    Remove
                  </Button>
                )}
              </div>

              <input
                id="logo-upload"
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
            </div>
          </CardContent>
        </Card>

        {/* Employee Management */}
        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Employees
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Employee Name"
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
                className="flex-1"
              />
              <Select
                value={employeeRole}
                onValueChange={(value) => setEmployeeRole(value)}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="driver">Driver</SelectItem>
                  <SelectItem value="manager">Manager</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleAddEmployee}>Add</Button>
            </div>
            <div>
              {employees.length === 0 ? (
                <p className="text-muted-foreground">No employees added yet.</p>
              ) : (
                <ul className="space-y-2 max-h-48 overflow-y-auto">
                  {employees.map(emp => (
                    <li key={emp.id} className="flex justify-between items-center border p-2 rounded">
                      <span>{emp.name} ({emp.role})</span>
                      <Button size="sm" variant="destructive" onClick={() => handleRemoveEmployee(emp.id)}>Remove</Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Vehicle Management */}
        <Card className="border-0 shadow-soft">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Vehicles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Vehicle Name/Plate"
                value={vehicleName}
                onChange={(e) => setVehicleName(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleAddVehicle}>Add</Button>
            </div>
            <div>
              {vehicles.length === 0 ? (
                <p className="text-muted-foreground">No vehicles added yet.</p>
              ) : (
                <ul className="space-y-2 max-h-48 overflow-y-auto">
                  {vehicles.map((vehicle, index) => (
                    <li key={index} className="flex justify-between items-center border p-2 rounded">
                      <span>{vehicle}</span>
                      <Button size="sm" variant="destructive" onClick={() => handleRemoveVehicle(index)}>Remove</Button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Theme Settings */}
      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sun className="h-5 w-5" />
            Theme Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="text-base">Dark Mode</Label>
              <p className="text-sm text-muted-foreground">Toggle between light and dark themes</p>
            </div>
            <Switch
              checked={theme === "dark"}
              onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
            />
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Data Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Backup, restore, or reset all your inventory data. Use these features carefully as some actions cannot be undone.
          </p>
          
          <div className="flex flex-wrap gap-3">
            <AlertDialog open={isResetOpen} onOpenChange={setIsResetOpen}>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" disabled={isLoading} className="gap-2">
                  <Trash2 className="h-4 w-4" />
                  Reset All Data
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Reset All Data</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete all assets, waybills, returns, sites, employees, vehicles, and settings data. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleReset} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Reset All Data
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <Dialog open={isBackupDialogOpen} onOpenChange={setIsBackupDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" disabled={isLoading} className="gap-2">
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4" />}
                  Backup Data
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Select Backup Items</DialogTitle>
                  <DialogDescription>
                    Choose which data types to include in the backup. All are selected by default.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {backupOptions.map((option) => (
                    <div key={option.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={option.id}
                        checked={selectedBackupItems.has(option.id)}
                        onCheckedChange={(checked) => {
                          const newSet = new Set(selectedBackupItems);
                          if (checked) {
                            newSet.add(option.id);
                          } else {
                            newSet.delete(option.id);
                          }
                          setSelectedBackupItems(newSet);
                        }}
                      />
                      <Label htmlFor={option.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                        {option.label}
                      </Label>
                    </div>
                  ))}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={handleBackupCancel}>
                    Cancel
                  </Button>
                  <Button onClick={handleBackupConfirm} disabled={isLoading || selectedBackupItems.size === 0}>
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Create Backup
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>



            <Dialog open={isRestoreOpen} onOpenChange={setIsRestoreOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" disabled={isLoading} className="gap-2">
                  <UploadCloud className="h-4 w-4" />
                  Restore Data
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Restore Data from Backup</DialogTitle>
                  <DialogDescription>
                    Select a JSON backup file to restore your data. This will replace all current data.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="restore-file">Backup File</Label>
                    <Input
                      id="restore-file"
                      type="file"
                      accept=".json"
                      onChange={handleFileSelect}
                      className="mt-1"
                    />
                    {restoreFile && (
                      <p className="text-sm text-muted-foreground mt-1">
                        Selected: {restoreFile.name}
                      </p>
                    )}
                  </div>
                  {error && (
                    <p className="text-sm text-destructive">{error}</p>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsRestoreOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleRestore} disabled={!restoreFile || isLoading}>
                    {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Restore Data
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-2">
        <Dialog open={showActivityLog} onOpenChange={setShowActivityLog}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <ActivityIcon className="h-4 w-4" />
              View Activity Log
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
            <DialogHeader>
              <DialogTitle>Activity Log</DialogTitle>
              <DialogDescription>
                View all system activities and user actions. {getActivities().length} total activities.
              </DialogDescription>
            </DialogHeader>
            <div className="flex-1 overflow-hidden">
              <div className="flex justify-between items-center mb-4">
                <Button variant="outline" onClick={handleBackupActivities} size="sm">
                  <Download className="h-3 w-3 mr-1" />
                  Export TXT
                </Button>
                <AlertDialog open={isClearConfirmOpen} onOpenChange={setIsClearConfirmOpen}>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={!isAdmin}>
                      <Trash2 className="h-3 w-3 mr-1" />
                      Clear Log
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear Activity Log</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all activity logs. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleClearActivities} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Clear Log
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
              {getActivities().length === 0 ? (
                <div className="flex items-center justify-center h-48 text-muted-foreground">
                  No activities recorded yet.
                </div>
              ) : (
                <div className="overflow-auto max-h-[calc(80vh-200px)]">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Entity</TableHead>
                        <TableHead>Entity ID</TableHead>
                        <TableHead>Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {[...getActivities()].reverse().map((activity) => (
                        <TableRow key={activity.id}>
                          <TableCell className="font-mono text-xs">
                            {new Date(activity.timestamp).toLocaleString()}
                          </TableCell>
                          <TableCell>{activity.userName}</TableCell>
                          <TableCell className="capitalize">{activity.action}</TableCell>
                          <TableCell className="capitalize">{activity.entity}</TableCell>
                          <TableCell>{activity.entityId || '-'}</TableCell>
                          <TableCell className="max-w-xs truncate">{activity.details}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
        <Button
          onClick={handleSave}
          className="bg-gradient-primary hover:scale-105 transition-all duration-300 shadow-medium"
          disabled={isLoading}
        >
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </div>
  );
};
