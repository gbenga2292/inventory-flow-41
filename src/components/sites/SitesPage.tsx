import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Site, Asset, Waybill, WaybillItem, Employee, CompanySettings } from "@/types/asset";
import { MapPin, Plus, Edit, Trash2, MoreVertical, FileText, Package, Download } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import SiteForm from "./SiteForm";
import { ReturnWaybillForm } from "../waybills/ReturnWaybillForm";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface SitesPageProps {
  sites: Site[];
  assets: Asset[];
  waybills: Waybill[];
  employees: Employee[];
  vehicles: string[];
  companySettings?: CompanySettings;
  onAddSite: (site: Site) => void;
  onUpdateSite: (site: Site) => void;
  onDeleteSite: (siteId: string) => void;
  onCreateWaybill: (waybillData: { siteId: string; items: WaybillItem[]; driverName: string; vehicle: string; purpose: string; expectedReturnDate?: Date; }) => void;
  onCreateReturnWaybill: (waybillData: {
    siteId: string;
    returnToSiteId?: string;
    items: WaybillItem[];
    driverName: string;
    vehicle: string;
    purpose: string;
    expectedReturnDate?: Date;
  }) => void;
  onProcessReturn: (returnData: any) => void;
}

export const SitesPage = ({ sites, assets, waybills, employees, vehicles, onAddSite, onUpdateSite, onDeleteSite, onCreateWaybill, onCreateReturnWaybill, onProcessReturn }: SitesPageProps) => {
  const [showForm, setShowForm] = useState(false);
  const [editingSite, setEditingSite] = useState<Site | null>(null);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [showItemsModal, setShowItemsModal] = useState(false);
  const [showReturnWaybillForm, setShowReturnWaybillForm] = useState(false);
  const [showReportPreview, setShowReportPreview] = useState(false);
  const [previewAssets, setPreviewAssets] = useState<Asset[]>([]);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const handleAdd = () => {
    setEditingSite(null);
    setShowForm(true);
  };

  const handleEdit = (site: Site) => {
    setEditingSite(site);
    setShowForm(true);
  };

  const handleSave = (site: Site) => {
    if (editingSite) {
      onUpdateSite(site);
    } else {
      onAddSite(site);
    }
    setShowForm(false);
  };

  const handleDelete = (siteId: string) => {
    if (confirm("Are you sure you want to delete this site?")) {
      onDeleteSite(siteId);
    }
  };

  const handleShowItems = (site: Site) => {
    setSelectedSite(site);
    setShowItemsModal(true);
  };

  const handleCreateReturnWaybill = (site: Site) => {
    setSelectedSite(site);
    setShowReturnWaybillForm(true);
  };

  const handleGenerateReport = (site: Site) => {
    const siteAssets = assets.filter(asset => asset.siteId === site.id);
    setPreviewAssets(siteAssets);
    setShowReportPreview(true);
  };

  const generateReport = (assetsToReport: Asset[], title: string) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text("Site Materials Report", 20, 20);
    doc.setFontSize(14);
    doc.text(title, 20, 30);

    const tableData = assetsToReport.map(asset => [
      asset.name,
      asset.quantity.toString()
    ]);

    autoTable(doc, {
      startY: 40,
      head: [['Name', 'Quantity']],
      body: tableData,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [22, 160, 133] }
    });

    doc.save(`${title.replace(/\s+/g, '_').toLowerCase()}.pdf`);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Site Management
          </h1>
          <p className="text-muted-foreground mt-2">
            Manage project sites and locations
          </p>
        </div>
        <Button onClick={() => {
          if (!isAuthenticated) {
            toast({
              title: "Login Required",
              description: "Please log in to add a site.",
              variant: "destructive",
            });
            return;
          }
          handleAdd();
        }}>
          <Plus className="h-4 w-4 mr-2" />
          Add Site
        </Button>
      </div>

      {/* Render modal dialogs conditionally */}
      {showItemsModal && selectedSite && (
        <Dialog open={showItemsModal} onOpenChange={setShowItemsModal}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                {selectedSite.name} - Materials and Waybills
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-6">
              {/* Materials List */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Materials at Site</h3>
                {assets.filter(asset => asset.siteId === selectedSite.id).length === 0 ? (
                  <p className="text-muted-foreground">No materials assigned to this site.</p>
                ) : (
                  <div className="space-y-2">
                    {assets.filter(asset => asset.siteId === selectedSite.id).map((asset) => (
                      <div key={asset.id} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                        <div>
                          <p className="font-medium">{asset.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {asset.quantity} {asset.unitOfMeasurement} • {asset.category}
                          </p>
                        </div>
                        <Badge variant="outline">{asset.type}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Waybills List */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Waybills for Site</h3>
                {waybills.filter(waybill => waybill.siteId === selectedSite.id).length === 0 ? (
                  <p className="text-muted-foreground">No waybills for this site.</p>
                ) : (
                  <div className="space-y-2">
                    {waybills.filter(waybill => waybill.siteId === selectedSite.id).map((waybill) => (
                      <div key={waybill.id} className="flex justify-between items-center p-3 bg-muted/30 rounded-lg">
                        <div>
                          <p className="font-medium">{waybill.id}</p>
                          <p className="text-sm text-muted-foreground">
                            {waybill.driverName} • {waybill.items.length} items • {waybill.status}
                          </p>
                        </div>
                        <Badge variant={
                          waybill.status === 'outstanding' ? 'default' :
                          waybill.status === 'return_initiated' ? 'secondary' : 'outline'
                        }>
                          {waybill.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button onClick={() => handleCreateReturnWaybill(selectedSite)} className="flex-1">
                  <FileText className="h-4 w-4 mr-2" />
                  Create Return Waybill
                </Button>
                <Button
                  onClick={() => handleGenerateReport(selectedSite)}
                  variant="outline"
                  className="flex-1"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Generate Report
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Return Waybill Form */}
      {showReturnWaybillForm && selectedSite && (
        <ReturnWaybillForm
          site={selectedSite}
          sites={sites}
          assets={assets}
          employees={employees}
          vehicles={vehicles}
      onCreateReturnWaybill={onCreateReturnWaybill}
          onCancel={() => setShowReturnWaybillForm(false)}
        />
      )}

      {/* Report Preview Dialog */}
      {showReportPreview && selectedSite && (
        <Dialog open={showReportPreview} onOpenChange={setShowReportPreview}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedSite.name} - Materials Preview</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Quantity</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewAssets.map((asset, index) => (
                    <TableRow key={index}>
                      <TableCell>{asset.name}</TableCell>
                      <TableCell>{asset.quantity}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="flex justify-end">
                <Button onClick={() => generateReport(previewAssets, `${selectedSite.name} Materials Report`)}>
                  <Download className="h-4 w-4 mr-2" />
                  Download PDF
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {sites.map((site) => {
          const siteAssets = assets.filter(asset => asset.siteId === site.id);
          const siteWaybills = waybills.filter(waybill => waybill.siteId === site.id);

          return (
            <Card key={site.id} className="border-0 shadow-soft">
              <CardHeader className="pb-3 flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <CardTitle className="text-lg">{site.name}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={site.status === "active" ? "default" : "secondary"}>
                    {site.status}
                  </Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm" className="p-1">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => {
                        if (!isAuthenticated) {
                          toast({
                            title: "Login Required",
                            description: "Please log in to edit site.",
                            variant: "destructive",
                          });
                          return;
                        }
                        handleEdit(site);
                      }}>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => {
                        if (!isAuthenticated) {
                          toast({
                            title: "Login Required",
                            description: "Please log in to delete site.",
                            variant: "destructive",
                          });
                          return;
                        }
                        handleDelete(site.id);
                      }}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleShowItems(site)}>
                        <FileText className="mr-2 h-4 w-4" />
                        Show Items
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  <strong>Location:</strong> {site.location}
                </p>
                {site.description && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Description:</strong> {site.description}
                  </p>
                )}
                {site.contactPerson && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Contact:</strong> {site.contactPerson}
                  </p>
                )}
                {site.phone && (
                  <p className="text-sm text-muted-foreground">
                    <strong>Phone:</strong> {site.phone}
                  </p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {sites.length === 0 && (
        <Card className="border-0 shadow-soft">
          <CardContent className="text-center py-8">
            <MapPin className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No sites added yet. Click "Add Site" to get started.</p>
          </CardContent>
        </Card>
      )}

      <SiteForm
        site={editingSite}
        onSave={handleSave}
        onCancel={() => setShowForm(false)}
        open={showForm}
      />
    </div>
  );
};
