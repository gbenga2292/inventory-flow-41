import { useState, useEffect } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { AssetTable } from "@/components/assets/AssetTable";
import { AddAssetForm } from "@/components/assets/AddAssetForm";
import { WaybillList } from "@/components/waybills/WaybillList";
import { WaybillForm } from "@/components/waybills/WaybillForm";
import { WaybillDocument } from "@/components/waybills/WaybillDocument";
import { ReturnForm } from "@/components/waybills/ReturnForm";
import { SiteWaybills } from "@/components/waybills/SiteWaybills";
import { ReturnWaybillForm } from "@/components/waybills/ReturnWaybillForm";
import { QuickCheckoutForm } from "@/components/checkout/QuickCheckoutForm";
import { CompanySettings } from "@/components/settings/CompanySettings";
import { Asset, Waybill, WaybillItem, QuickCheckout, ReturnBill, Site, CompanySettings as CompanySettingsType, Employee } from "@/types/asset";
import { useToast } from "@/hooks/use-toast";
import { BulkImportAssets } from "@/components/assets/BulkImportAssets";
import { InventoryReport } from "@/components/assets/InventoryReport";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogFooter } from "@/components/ui/dialog";
import { SitesPage } from "@/components/sites/SitesPage";

const Index = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showWaybillDocument, setShowWaybillDocument] = useState<Waybill | null>(null);
  const [showReturnForm, setShowReturnForm] = useState<Waybill | null>(null);
  const [assets, setAssets] = useState<Asset[]>(() => {
    const saved = localStorage.getItem("assets");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "1",
        name: "Industrial Water Pump",
        description: "High-capacity centrifugal pump for dewatering operations",
        quantity: 3,
        unitOfMeasurement: "pcs",
        category: "dewatering",
        type: "equipment",
        location: "Warehouse A",
        siteId: "site1",
        service: "Pumping",
        status: "active",
        condition: "good",
        cost: 1500,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "2",
        name: "Waterproof Membrane",
        description: "Heavy-duty waterproofing membrane sheets",
        quantity: 150,
        unitOfMeasurement: "rolls",
        category: "waterproofing",
        type: "consumable",
        location: "Storage Room B",
        siteId: "site1",
        service: "Sealing",
        status: "active",
        condition: "excellent",
        cost: 25,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "3",
        name: "Submersible Pump",
        description: "Compact submersible pump for small scale dewatering",
        quantity: 0,
        unitOfMeasurement: "pcs",
        category: "dewatering",
        type: "equipment",
        location: "Warehouse A",
        service: "Pumping",
        status: "missing",
        condition: "good",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "4",
        name: "Sealant Tubes",
        description: "Professional grade waterproof sealant",
        quantity: 25,
        unitOfMeasurement: "pcs",
        category: "waterproofing",
        type: "consumable",
        location: "Storage Room B",
        siteId: "site2",
        service: "Sealing",
        status: "active",
        condition: "good",
        cost: 15,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "5",
        name: "Concrete Mixer",
        description: "Heavy-duty concrete mixing equipment",
        quantity: 2,
        unitOfMeasurement: "pcs",
        category: "dewatering",
        type: "equipment",
        location: "Equipment Yard",
        siteId: "site2",
        service: "Mixing",
        status: "maintenance",
        condition: "fair",
        cost: 2500,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]
  });

  const [waybills, setWaybills] = useState<Waybill[]>([
    {
      id: "WB001",
      items: [
        { assetId: "1", assetName: "Industrial Water Pump", quantity: 1, returnedQuantity: 0, status: "outstanding" }
      ],
      siteId: "",
      driverName: "Mike Driver",
      vehicle: "Toyota Hilux - ABC-123D",
      issueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      expectedReturnDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      purpose: "Site delivery",
      status: "outstanding",
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ]);

  const [quickCheckouts, setQuickCheckouts] = useState<QuickCheckout[]>([
    {
      id: "QC001",
      assetId: "4",
      assetName: "Sealant Tubes",
      quantity: 2,
      employee: "Mike Johnson",
      checkoutDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      expectedReturnDays: 7,
      status: "outstanding"
    }
  ]);

  const [showClearDialog, setShowClearDialog] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [deletingAsset, setDeletingAsset] = useState<Asset | null>(null);
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem("employees");
    if (saved) return JSON.parse(saved);
    return [];
  });

  const [vehicles, setVehicles] = useState<string[]>(() => {
    const saved = localStorage.getItem("vehicles");
    if (saved) return JSON.parse(saved);
    return [];
  });
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [sites, setSites] = useState<Site[]>(() => {
    const saved = localStorage.getItem("sites");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "site1",
        name: "Downtown Construction Site",
        location: "123 Main Street, Downtown",
        description: "Major building construction project",
        contactPerson: "John Smith",
        phone: "+1-555-0123",
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: "site2",
        name: "Riverside Development",
        location: "456 River Road, Riverside",
        description: "Residential development project",
        contactPerson: "Sarah Johnson",
        phone: "+1-555-0456",
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  });

  const [companySettings, setCompanySettings] = useState<CompanySettingsType>(() => {
    const saved = localStorage.getItem("companySettings");
    if (saved) return JSON.parse(saved);
    return {
      companyName: "",
      logo: null,
      address: "",
      phone: "",
      email: "",
      website: "",
      currency: "USD",
      dateFormat: "MM/dd/yyyy",
      theme: "light",
      notifications: {
        email: true,
        push: true,
      },
    };
  });

  // Save assets to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("assets", JSON.stringify(assets));
  }, [assets]);

  useEffect(() => {
    localStorage.setItem("companySettings", JSON.stringify(companySettings));
  }, [companySettings]);

  useEffect(() => {
    localStorage.setItem("employees", JSON.stringify(employees));
  }, [employees]);

  useEffect(() => {
    localStorage.setItem("vehicles", JSON.stringify(vehicles));
  }, [vehicles]);

  const handleAddAsset = (assetData: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newAsset: Asset = {
      ...assetData,
      id: Date.now().toString(),
      status: assetData.status || 'active',
      condition: assetData.condition || 'good',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setAssets(prev => [...prev, newAsset]);
  };

  const handleEditAsset = (asset: Asset) => setEditingAsset(asset);

  const handleDeleteAsset = (asset: Asset) => setDeletingAsset(asset);

  const handleSaveAsset = (updatedAsset: Asset) => {
    const assetWithUpdatedDate = {
      ...updatedAsset,
      updatedAt: new Date()
    };
    setAssets(prev =>
      prev.map(asset => (asset.id === updatedAsset.id ? assetWithUpdatedDate : asset))
    );
    setEditingAsset(null);
  };

  const confirmDeleteAsset = () => {
    if (deletingAsset) {
      setAssets(prev => prev.filter(asset => asset.id !== deletingAsset.id));
      setDeletingAsset(null);
    }
  };

  const handleCreateWaybill = (waybillData: Partial<Waybill>) => {
    const newWaybill: Waybill = {
      ...waybillData,
      id: `WB${Date.now().toString().slice(-6)}`,
      issueDate: waybillData.issueDate || new Date(),
      status: waybillData.status || 'outstanding',
      createdAt: new Date(),
      updatedAt: new Date()
    } as Waybill;

    // Update asset quantities
    waybillData.items?.forEach(item => {
      setAssets(prev => prev.map(asset =>
        asset.id === item.assetId
          ? { ...asset, quantity: asset.quantity - item.quantity, updatedAt: new Date() }
          : asset
      ));
    });

    setWaybills(prev => [...prev, newWaybill]);
    setShowWaybillDocument(newWaybill);
    setActiveTab("waybills");

    toast({
      title: "Waybill Created",
      description: `Waybill ${newWaybill.id} created successfully`
    });
  };

  const handleCreateReturnWaybill = (waybillData: {
    siteId: string;
    returnToSiteId?: string;
    items: { assetId: string; assetName: string; quantity: number; returnedQuantity: number; status: 'outstanding' | 'return_initiated' | 'return_completed' | 'lost' | 'damaged' }[];
    driverName: string;
    vehicle: string;
    purpose: string;
    expectedReturnDate?: Date;
  }) => {
    const newReturnWaybill: Waybill = {
      id: `WB${Date.now().toString().slice(-6)}`,
      items: waybillData.items,
      siteId: waybillData.siteId,
      driverName: waybillData.driverName,
      vehicle: waybillData.vehicle,
      issueDate: new Date(),
      expectedReturnDate: waybillData.expectedReturnDate,
      purpose: waybillData.purpose,
      status: 'outstanding',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Update asset quantities by subtracting returned quantities
    waybillData.items.forEach(item => {
      setAssets(prev => prev.map(asset =>
        asset.id === item.assetId
          ? { ...asset, quantity: asset.quantity - item.quantity, updatedAt: new Date() }
          : asset
      ));
    });

    setWaybills(prev => [...prev, newReturnWaybill]);
    setActiveTab("site-waybills");
    setSelectedSite(null);

    toast({
      title: "Return Waybill Created",
      description: `Return waybill ${newReturnWaybill.id} created successfully`
    });
  };

  const handleViewWaybill = (waybill: Waybill) => {
    setShowWaybillDocument(waybill);
  };

  const handleInitiateReturn = (waybill: Waybill) => {
    setShowReturnForm(waybill);
  };

  const handleProcessReturn = (returnData: Omit<ReturnBill, 'id'>) => {
    // Update waybill items with returned quantities
    setWaybills(prev => prev.map(waybill => {
      if (waybill.id === returnData.waybillId) {
        const updatedItems = waybill.items.map(item => {
          const returnItem = returnData.items.find(ri => ri.assetId === item.assetId);
          if (returnItem) {
            return {
              ...item,
              returnedQuantity: item.returnedQuantity + returnItem.quantity,
              status: (item.returnedQuantity + returnItem.quantity >= item.quantity)
                ? 'return_completed' as const
                : 'return_initiated' as const
            };
          }
          return item;
        });

        const allItemsReturned = updatedItems.every(item => item.returnedQuantity >= item.quantity);

        return {
          ...waybill,
          items: updatedItems,
          status: allItemsReturned ? 'return_completed' as const : 'return_initiated' as const,
          updatedAt: new Date()
        };
      }
      return waybill;
    }));

    // Update asset quantities for items in good condition
    returnData.items.forEach(returnItem => {
      if (returnItem.condition === 'good') {
        setAssets(prev => prev.map(asset =>
          asset.id === returnItem.assetId
            ? { ...asset, quantity: asset.quantity + returnItem.quantity, updatedAt: new Date() }
            : asset
        ));
      }
    });

    setShowReturnForm(null);

    toast({
      title: "Return Processed",
      description: `Return processed successfully for waybill ${returnData.waybillId}`
    });
  };

  const handleQuickCheckout = (checkoutData: Omit<QuickCheckout, 'id'>) => {
    const newCheckout: QuickCheckout = {
      ...checkoutData,
      id: Date.now().toString()
    };

    // Update asset quantity
    setAssets(prev => prev.map(asset =>
      asset.id === checkoutData.assetId
        ? { ...asset, quantity: asset.quantity - checkoutData.quantity, updatedAt: new Date() }
        : asset
    ));

    setQuickCheckouts(prev => [...prev, newCheckout]);
  };

  const handleReturnItem = (checkoutId: string) => {
    const checkout = quickCheckouts.find(c => c.id === checkoutId);
    if (!checkout) return;

    // Update checkout status
    setQuickCheckouts(prev => prev.map(c =>
      c.id === checkoutId ? { ...c, status: 'return_completed' } : c
    ));

    // Return quantity to asset
    setAssets(prev => prev.map(asset =>
      asset.id === checkout.assetId
        ? { ...asset, quantity: asset.quantity + checkout.quantity, updatedAt: new Date() }
        : asset
    ));

    toast({
      title: "Item Returned",
      description: `${checkout.assetName} returned by ${checkout.employee}`
    });
  };

  function renderContent() {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard assets={assets} waybills={waybills} quickCheckouts={quickCheckouts} />;
      case "assets":
        return <AssetTable
          assets={assets}
          onEdit={handleEditAsset}
          onDelete={handleDeleteAsset}
          onUpdateAsset={(updatedAsset) => {
            setAssets(prev =>
              prev.map(asset => (asset.id === updatedAsset.id ? updatedAsset : asset))
            );
          }}
        />;
      case "add-asset":
        return <AddAssetForm onAddAsset={handleAddAsset} sites={sites} />;
      case "create-waybill":
        return <WaybillForm
          assets={assets}
          sites={sites}
          employees={employees}
          vehicles={vehicles}
          onCreateWaybill={handleCreateWaybill}
          onCancel={() => setActiveTab("dashboard")}
        />;
      case "waybills":
        return <WaybillList
          waybills={waybills}
          onViewWaybill={handleViewWaybill}
          onInitiateReturn={handleInitiateReturn}
        />;
      case "site-waybills":
        return <SiteWaybills
          sites={sites}
          waybills={waybills}
          assets={assets}
          employees={employees}
          onPrepareReturnWaybill={(site) => {
            setActiveTab("prepare-return-waybill");
            setSelectedSite(site);
          }}
          onProcessReturn={(site) => {
            // For simplicity, open return form for first return initiated waybill at site
            const returnInitiatedWaybill = waybills.find(wb => wb.siteId === site.id && wb.status === 'return_initiated');
            if (returnInitiatedWaybill) {
              setShowReturnForm(returnInitiatedWaybill);
              setActiveTab("waybills");
            }
          }}
        />;
      case "prepare-return-waybill":
        return selectedSite ? <ReturnWaybillForm
          site={selectedSite}
          sites={sites}
          assets={assets}
          employees={employees}
          onCreateReturnWaybill={(waybillData) => {
            handleCreateWaybill(waybillData);
            setActiveTab("site-waybills");
            setSelectedSite(null);
          }}
          onCancel={() => {
            setActiveTab("site-waybills");
            setSelectedSite(null);
          }}
        /> : null;
      case "quick-checkout":
        return <QuickCheckoutForm
          assets={assets}
          employees={employees}
          quickCheckouts={quickCheckouts}
          onQuickCheckout={handleQuickCheckout}
          onReturnItem={handleReturnItem}
        />;
      case "settings":
        return (
          <CompanySettings
            settings={companySettings}
            onSave={setCompanySettings}
            employees={employees}
            onEmployeesChange={setEmployees}
            vehicles={vehicles}
            onVehiclesChange={setVehicles}
          />
        );
      case "sites":
        return (
          <SitesPage
            sites={sites}
            assets={assets}
            waybills={waybills}
            onAddSite={site => {
              setSites(prev => {
                const newSites = [...prev, site];
                localStorage.setItem("sites", JSON.stringify(newSites));
                return newSites;
              });
            }}
            onUpdateSite={updatedSite => {
              setSites(prev => {
                const newSites = prev.map(site => (site.id === updatedSite.id ? updatedSite : site));
                localStorage.setItem("sites", JSON.stringify(newSites));
                return newSites;
              });
            }}
            onDeleteSite={siteId => {
              setSites(prev => {
                const newSites = prev.filter(site => site.id !== siteId);
                localStorage.setItem("sites", JSON.stringify(newSites));
                return newSites;
              });
            }}
            onCreateWaybill={handleCreateWaybill}
            onProcessReturn={(returnData) => {
              // Check if returnData has siteId and waybill items
              if (returnData && returnData.waybillId) {
                handleProcessReturn(returnData);
              } else {
                // If no returnData, fallback to previous behavior
                handleProcessReturn(returnData);
              }
            }}
          />
        );
      default:
        return <Dashboard assets={assets} waybills={waybills} quickCheckouts={quickCheckouts} />;
    }
  }

  // Update handleImport to map imported data to Asset type
  const handleImport = (importedAssets: any[]) => {
    const mapped = importedAssets.map((item, idx) => ({
      id: Date.now().toString() + idx,
      name: item.name || item.Name || "",
      description: item.description || item.Description || "",
      quantity: Number(item.quantity || item.Quantity || 0),
      unitOfMeasurement: item.unitOfMeasurement || item.UnitOfMeasurement || "",
      category: (item.category || item.Category || "dewatering") as 'dewatering' | 'waterproofing',
      type: (item.type || item.Type || "equipment") as 'consumable' | 'non-consumable' | 'tools' | 'equipment',
      location: item.location || item.Location || "",
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    setAssets(prev => [...prev, ...mapped]);
  };

  const isAssetInventoryTab = activeTab === "assets";

  return (
    <div className="flex h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-y-auto p-6">
        {isAssetInventoryTab && (
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <div className="flex gap-4 w-full md:w-auto">
              <BulkImportAssets onImport={handleImport} />
              <InventoryReport assets={assets} companySettings={companySettings} />
            </div>
            <Button
              variant="destructive"
              onClick={() => setShowClearDialog(true)}
              className="w-full md:w-auto"
            >
              Clear All Assets
            </Button>
          </div>
        )}

        {renderContent()}

        {/* Edit Dialog */}
        <Dialog open={!!editingAsset} onOpenChange={open => !open && setEditingAsset(null)}>
          <DialogContent>
            <DialogHeader>Edit Asset</DialogHeader>
            {editingAsset && (
              <AddAssetForm
                asset={editingAsset}
                onSave={handleSaveAsset}
                onCancel={() => setEditingAsset(null)}
                sites={sites}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!deletingAsset} onOpenChange={open => !open && setDeletingAsset(null)}>
          <DialogContent>
            <DialogHeader>
              Are you sure you want to delete this asset?
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeletingAsset(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDeleteAsset}
              >
                Yes, Delete
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Clear All Assets Dialog */}
        <Dialog open={showClearDialog} onOpenChange={setShowClearDialog}>
          <DialogContent>
            <DialogHeader>
              Are you sure you want to clear all assets? This action cannot be undone.
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowClearDialog(false)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  setAssets([]);
                  localStorage.removeItem("assets");
                  setShowClearDialog(false);
                }}
              >
                Yes, Clear All
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Waybill Document Modal */}
        {showWaybillDocument && (
          <WaybillDocument 
            waybill={showWaybillDocument} 
            onClose={() => setShowWaybillDocument(null)} 
          />
        )}

        {/* Return Form Modal */}
        {showReturnForm && (
          <ReturnForm 
            waybill={showReturnForm} 
            onSubmit={handleProcessReturn}
            onClose={() => setShowReturnForm(null)} 
          />
        )}
      </main>
    </div>
  );
};

export default Index;