import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { CompanySettings as CompanySettingsType, Employee } from "@/types/asset";
import { Settings, Upload, Save, Building, Phone, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CompanySettingsProps {
  settings: CompanySettingsType;
  onSave: (settings: CompanySettingsType) => void;
  employees: Employee[];
  onEmployeesChange: (employees: Employee[]) => void;
  vehicles: string[];
  onVehiclesChange: (vehicles: string[]) => void;
}

export const CompanySettings = ({ settings, onSave, employees, onEmployeesChange, vehicles, onVehiclesChange }: CompanySettingsProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<CompanySettingsType>(settings);
  const [logoPreview, setLogoPreview] = useState<string | null>(settings.logo || null);
  const [employeeName, setEmployeeName] = useState("");
  const [employeeRole, setEmployeeRole] = useState("driver");
  const [vehicleName, setVehicleName] = useState("");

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
    setEmployeeName("");
    setEmployeeRole("driver");
  };

  const handleRemoveEmployee = (id: string) => {
    onEmployeesChange(employees.filter(emp => emp.id !== id));
  };

  const handleAddVehicle = () => {
    if (!vehicleName.trim()) return;
    onVehiclesChange([...vehicles, vehicleName.trim()]);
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

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          className="bg-gradient-primary hover:scale-105 transition-all duration-300 shadow-medium"
        >
          <Save className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>
    </div>
  );
};
