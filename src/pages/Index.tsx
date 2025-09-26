import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { useIsMobile } from "@/hooks/use-mobile";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { AssetTable } from "@/components/assets/AssetTable";
import { AddAssetForm } from "@/components/assets/AddAssetForm";
import { WaybillList } from "@/components/waybills/WaybillList";
import { WaybillForm } from "@/components/waybills/WaybillForm";
import { EditWaybillForm } from "@/components/waybills/EditWaybillForm";
import { WaybillDocument } from "@/components/waybills/WaybillDocument";
import { ReturnForm } from "@/components/waybills/ReturnForm";
import { SiteWaybills } from "@/components/waybills/SiteWaybills";
import { ReturnWaybillForm } from "@/components/waybills/ReturnWaybillForm";
import { ReturnWaybillDocument } from "@/components/waybills/ReturnWaybillDocument";
import { ReturnProcessingDialog } from "@/components/waybills/ReturnProcessingDialog";
import { QuickCheckoutForm } from "@/components/checkout/QuickCheckoutForm";
import { CompanySettings } from "@/components/settings/CompanySettings";
import { Asset, Waybill, WaybillItem, QuickCheckout, ReturnBill, Site, CompanySettings as CompanySettingsType, Employee, ReturnItem, SiteTransaction } from "@/types/asset";
import { ReturnsList } from "@/components/waybills/ReturnsList";
import { useToast } from "@/hooks/use-toast";
import { BulkImportAssets } from "@/components/assets/BulkImportAssets";
import { InventoryReport } from "@/components/assets/InventoryReport";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogFooter, DialogTitle } from "@/components/ui/dialog";
import { SitesPage } from "@/components/sites/SitesPage";
import { useAuth } from "@/contexts/AuthContext";

const Index = () => {
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const isMobile = useIsMobile();
  const params = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(() => {
    const saved = localStorage.getItem("activeTab");
    const urlTab = params.tab;
    const validTabs = ["dashboard", "assets", "add-asset", "waybills", "returns", "site-waybills", "prepare-return-waybill", "quick-checkout", "settings", "sites"];
    const tabFromUrl = urlTab && validTabs.includes(urlTab) ? urlTab : null;
    return tabFromUrl || saved || "dashboard";
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showWaybillDocument, setShowWaybillDocument] = useState<Waybill | null>(null);
  const [showReturnWaybillDocument, setShowReturnWaybillDocument] = useState<Waybill | null>(null);
  const [showReturnForm, setShowReturnForm] = useState<Waybill | null>(null);
  const [processingReturnWaybill, setProcessingReturnWaybill] = useState<Waybill | null>(null);
  const [editingWaybill, setEditingWaybill] = useState<Waybill | null>(null);
  const [editingReturnWaybill, setEditingReturnWaybill] = useState<Waybill | null>(null);
  const [assets, setAssets] = useState<Asset[]>(() => {
    const saved = localStorage.getItem("assets");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((item: any) => ({
          ...item,
          createdAt: new Date(item.createdAt),
          updatedAt: new Date(item.updatedAt)
        }));
      } catch {
        // Fallback to hardcoded if parse fails
      }
    }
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

const [waybills, setWaybills] = useState<Waybill[]>(() => {
  const saved = localStorage.getItem("waybills");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((item: any) => ({
        ...item,
        issueDate: new Date(item.issueDate),
        expectedReturnDate: new Date(item.expectedReturnDate),
        createdAt: new Date(item.createdAt),
        updatedAt: new Date(item.updatedAt)
      }));
    } catch {
      // Fallback to hardcoded if parse fails
    }
  }
  return [
    {
      id: "WB001",
      items: [
        { assetId: "1", assetName: "Industrial Water Pump", quantity: 1, returnedQuantity: 0, status: "outstanding" }
      ],
      siteId: "site1",
      driverName: "Mike Driver",
      vehicle: "Toyota Hilux - ABC-123D",
      issueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      expectedReturnDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      purpose: "Site delivery",
      service: "dewatering",
      status: "outstanding",
      type: "waybill",
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "RB001",
      items: [
        { assetId: "2", assetName: "Waterproof Membrane", quantity: 10, returnedQuantity: 0, status: "outstanding" },
        { assetId: "4", assetName: "Sealant Tubes", quantity: 5, returnedQuantity: 0, status: "outstanding" }
      ],
      siteId: "site1",
      driverName: "Collins",
      vehicle: "Hiab Reg No (SMK637YF)",
      issueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      expectedReturnDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      purpose: "Materials return for dewatering materials from South Energy X (Eko Atlantic) to DCEL Warehouse",
      service: "dewatering",
      status: "outstanding",
      type: "return",
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "WB002",
      items: [
        { assetId: "3", assetName: "Submersible Pump", quantity: 2, returnedQuantity: 0, status: "outstanding" }
      ],
      siteId: "site2",
      driverName: "Jane Smith",
      vehicle: "Ford Ranger - XYZ-789A",
      issueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      expectedReturnDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      purpose: "Equipment delivery",
      service: "waterproofing",
      status: "outstanding",
      type: "waybill",
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];
});

const [quickCheckouts, setQuickCheckouts] = useState<QuickCheckout[]>(() => {
  const saved = localStorage.getItem("quickCheckouts");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((item: any) => ({
        ...item,
        checkoutDate: new Date(item.checkoutDate)
      }));
    } catch {
      // Fallback to hardcoded if parse fails
    }
  }
  return [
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
  ];
});

  const [showClearDialog, setShowClearDialog] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [deletingAsset, setDeletingAsset] = useState<Asset | null>(null);
const [employees, setEmployees] = useState<Employee[]>(() => {
  const saved = localStorage.getItem("employees");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((item: any) => ({
        ...item,
        createdAt: new Date(item.createdAt),
        updatedAt: new Date(item.updatedAt)
      }));
    } catch {
      // Fallback to hardcoded if parse fails
    }
  }
  return [
    {
      id: "emp1",
      name: "John Doe",
      role: "Driver",
      phone: "123-456-7890",
      email: "john@example.com",
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "emp2",
      name: "Jane Smith",
      role: "Driver",
      phone: "098-765-4321",
      email: "jane@example.com",
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date()
    },
    {
      id: "emp3",
      name: "Mike Johnson",
      role: "Manager",
      phone: "555-123-4567",
      email: "mike@example.com",
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];
});

  const [vehicles, setVehicles] = useState<string[]>(() => {
    const saved = localStorage.getItem("vehicles");
    if (saved) return JSON.parse(saved);
    return [];
  });
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
const [sites, setSites] = useState<Site[]>(() => {
  const saved = localStorage.getItem("sites");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((item: any) => ({
        ...item,
        createdAt: new Date(item.createdAt),
        updatedAt: new Date(item.updatedAt)
      }));
    } catch {
      // Fallback to hardcoded if parse fails
    }
  }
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

const [siteTransactions, setSiteTransactions] = useState<SiteTransaction[]>(() => {
  const saved = localStorage.getItem("siteTransactions");
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      return parsed.map((item: any) => ({
        ...item,
        createdAt: new Date(item.createdAt)
      }));
    } catch {
      // Fallback to empty array if parse fails
    }
  }
  return [];
});

  // Debug log for dialog open state
  useEffect(() => {
    console.log('Dialog open check:', !!editingReturnWaybill);
  }, [editingReturnWaybill]);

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

  useEffect(() => {
    localStorage.setItem("waybills", JSON.stringify(waybills));
  }, [waybills]);

  useEffect(() => {
    localStorage.setItem("quickCheckouts", JSON.stringify(quickCheckouts));
  }, [quickCheckouts]);

  useEffect(() => {
    localStorage.setItem("sites", JSON.stringify(sites));
  }, [sites]);

  useEffect(() => {
    localStorage.setItem("siteTransactions", JSON.stringify(siteTransactions));
  }, [siteTransactions]);

  useEffect(() => {
    localStorage.setItem("activeTab", activeTab);
  }, [activeTab]);

  const handleAddAsset = (assetData: Omit<Asset, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please login to add assets",
        variant: "destructive"
      });
      return;
    }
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
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please login to edit assets",
        variant: "destructive"
      });
      return;
    }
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
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please login to delete assets",
        variant: "destructive"
      });
      return;
    }
    if (deletingAsset) {
      setAssets(prev => prev.filter(asset => asset.id !== deletingAsset.id));
      setDeletingAsset(null);
    }
  };

  const handleCreateWaybill = (waybillData: Partial<Waybill>) => {
    // Generate sequential waybill ID
    const waybillCount = waybills.filter(wb => wb.type === 'waybill').length + 1;
    const waybillId = `WB${waybillCount.toString().padStart(3, '0')}`;

    const newWaybill: Waybill = {
      ...waybillData,
      id: waybillId,
      issueDate: waybillData.issueDate || new Date(),
      status: waybillData.status || 'outstanding',
      service: waybillData.service || 'dewatering',
      type: 'waybill',
      createdAt: new Date(),
      updatedAt: new Date(),
      items: (waybillData.items || []).map(item => ({
        ...item,
        status: item.status || 'outstanding'
      }))
    } as Waybill;

    // Note: Asset quantities are NOT updated here - only when waybill is sent to site
    // This allows waybills to be created without immediately affecting inventory

    setWaybills(prev => [...prev, newWaybill]);
    setShowWaybillDocument(newWaybill);
    setActiveTab("waybills");

    toast({
      title: "Waybill Created",
      description: `Waybill ${newWaybill.id} created successfully`
    });
  };

  const handleDeleteWaybill = (waybill: Waybill) => {
    if (waybill.type === 'return') {
      if (waybill.status !== 'outstanding') {
        toast({
          title: "Cannot Delete",
          description: `Processed returns cannot be deleted.`,
          variant: "destructive"
        });
        return;
      }

      // For outstanding return waybills: just delete without affecting inventory
      // since inventory wasn't changed when created
      setWaybills(prev => prev.filter(wb => wb.id !== waybill.id));

      toast({
        title: "Return Deleted",
        description: `Return ${waybill.id} deleted successfully.`
      });
    } else {
      // For regular waybills: reverse by increasing quantities and removing siteId
      waybill.items.forEach(item => {
        setAssets(prev => prev.map(asset =>
          asset.id === item.assetId
            ? { ...asset, quantity: asset.quantity + item.quantity, siteId: undefined, updatedAt: new Date() }
            : asset
        ));
      });

      setWaybills(prev => prev.filter(wb => wb.id !== waybill.id));

      toast({
        title: "Waybill Deleted",
        description: `Waybill ${waybill.id} deleted successfully`
      });
    }
  };

  const handleSentToSite = (waybill: Waybill) => {
    // Update waybill status
    setWaybills(prev => prev.map(wb =>
      wb.id === waybill.id
        ? { ...wb, status: 'sent_to_site' as const, updatedAt: new Date() }
        : wb
    ));

    // Move materials to site: set site quantity and siteId
    waybill.items.forEach(item => {
      setAssets(prev => prev.map(asset => {
        if (asset.id === item.assetId) {
          if (asset.siteId === undefined) {
            // Office asset, set to site quantity
            return { ...asset, quantity: item.quantity, siteId: waybill.siteId, updatedAt: new Date() };
          } else if (asset.siteId === waybill.siteId) {
            // Already at this site, add to site quantity
            return { ...asset, quantity: asset.quantity + item.quantity, updatedAt: new Date() };
          } else {
            // At different site, move to new site
            return { ...asset, quantity: item.quantity, siteId: waybill.siteId, updatedAt: new Date() };
          }
        }
        return asset;
      }));
    });

    // Record site transactions
    const newTransactions: SiteTransaction[] = waybill.items.map(item => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      siteId: waybill.siteId,
      assetId: item.assetId,
      assetName: item.assetName,
      quantity: item.quantity,
      type: 'out' as const,
      transactionType: 'waybill' as const,
      referenceId: waybill.id,
      referenceType: 'waybill' as const,
      notes: waybill.purpose,
      createdAt: new Date(),
      createdBy: waybill.driverName
    }));

    setSiteTransactions(prev => [...prev, ...newTransactions]);

    toast({
      title: "Waybill Sent to Site",
      description: `Waybill ${waybill.id} sent to site. Materials moved to site inventory.`
    });
  };

  const handleCreateReturnWaybill = (waybillData: {
    siteId: string;
    returnToSiteId?: string;
    items: WaybillItem[];
    driverName: string;
    vehicle: string;
    purpose: string;
    service: string;
    expectedReturnDate?: Date;
  }) => {
    // Check for existing pending returns or zero stock warnings
    const warnings: string[] = [];
    const errors: string[] = [];
    waybillData.items.forEach(item => {
      // Check for pending returns
      const pendingReturns = waybills.filter(wb =>
        wb.type === 'return' &&
        wb.status === 'outstanding' &&
        wb.siteId === waybillData.siteId &&
        wb.items.some(wbItem => wbItem.assetId === item.assetId)
      );
      const pendingQty = pendingReturns.reduce((sum, wb) => {
        const wbItem = wb.items.find(i => i.assetId === item.assetId);
        return sum + (wbItem?.quantity || 0);
      }, 0);

      // Check effective site stock (current site quantity minus pending returns)
      const siteAsset = assets.find(a => a.id === item.assetId && a.siteId === waybillData.siteId);
      const currentSiteQty = siteAsset ? siteAsset.quantity : 0;
      const effectiveAvailable = currentSiteQty - pendingQty;

      if (pendingQty > 0) {
        warnings.push(`${item.assetName} (${pendingQty} quantity) already has pending return(s) at this site.`);
      }

      if (effectiveAvailable < item.quantity) {
        errors.push(`Quantity exceeds what is on site for ${item.assetName}: Only ${effectiveAvailable} effectively available (requested: ${item.quantity}).`);
      }
    });

    if (errors.length > 0) {
      toast({
        title: "Return Error",
        description: errors.join(' '),
        variant: "destructive"
      });
      return; // Block creation
    }

    if (warnings.length > 0) {
      toast({
        title: "Return Warning",
        description: warnings.join(' '),
        variant: "default"
      });
    }

    // Generate sequential return waybill ID
    const returnCount = waybills.filter(wb => wb.type === 'return').length + 1;
    const returnId = `RB${returnCount.toString().padStart(3, '0')}`;

    const newReturnWaybill = {
      id: returnId,
      items: waybillData.items.map(item => ({
        ...item,
        status: item.status || 'outstanding'
      })) as WaybillItem[],
      siteId: waybillData.siteId,
      returnToSiteId: waybillData.returnToSiteId,
      driverName: waybillData.driverName,
      vehicle: waybillData.vehicle,
      issueDate: new Date(),
      expectedReturnDate: waybillData.expectedReturnDate,
      purpose: waybillData.purpose,
      service: waybillData.service || 'dewatering',
      status: 'outstanding' as const,
      type: 'return' as const,
      createdAt: new Date(),
      updatedAt: new Date()
    } as Waybill;



    setWaybills(prev => [...prev, newReturnWaybill]);
    setShowReturnWaybillDocument(newReturnWaybill);
    setActiveTab("returns");

    toast({
      title: "Return Waybill Created",
      description: `Return waybill ${newReturnWaybill.id} created successfully.`
    });
  };

  const handleUpdateReturnWaybill = (updatedData: {
    id?: string;
    siteId: string;
    returnToSiteId?: string;
    items: WaybillItem[];
    driverName: string;
    vehicle: string;
    purpose: string;
    service: string;
    expectedReturnDate?: Date;
  }) => {
    if (!updatedData.id) {
      toast({
        title: "Error",
        description: "Waybill ID is required for update.",
        variant: "destructive"
      });
      return;
    }

    setWaybills(prev => prev.map(wb => {
      if (wb.id === updatedData.id) {
        // Update items quantities, preserve returnedQuantity and status
        const updatedItems = wb.items.map(existingItem => {
          const updatedItem = updatedData.items.find(uItem => uItem.assetId === existingItem.assetId);
          if (updatedItem) {
            return {
              ...existingItem,
              quantity: updatedItem.quantity,
              assetName: updatedItem.assetName // in case name changed, but unlikely
            };
          }
          return existingItem;
        });

        return {
          ...wb,
          ...updatedData,
          items: updatedItems,
          returnToSiteId: updatedData.returnToSiteId,
          updatedAt: new Date()
        };
      }
      return wb;
    }));

    setEditingReturnWaybill(null);

    toast({
      title: "Return Waybill Updated",
      description: `Return waybill ${updatedData.id} updated successfully.`
    });
  };

  const handleViewWaybill = (waybill: Waybill) => {
    console.log('handleViewWaybill called with waybill:', waybill.id, waybill.type);
    if (waybill.type === 'return') {
      console.log('Setting showReturnWaybillDocument for return waybill');
      setShowReturnWaybillDocument(waybill);
    } else {
      console.log('Setting showWaybillDocument for regular waybill');
      setShowWaybillDocument(waybill);
    }
  };

  const handleEditWaybill = (waybill: Waybill) => {
    console.log('handleEditWaybill called with:', waybill.id, waybill.type, waybill.status);
    if (waybill.type === 'return' && waybill.status === 'outstanding') {
      console.log('Setting editingReturnWaybill for return waybill');
      setEditingReturnWaybill(waybill);
    } else {
      console.log('Setting editingWaybill for regular waybill');
      setEditingWaybill(waybill);
    }
  };

  const handleInitiateReturn = (waybill: Waybill) => {
    setShowReturnForm(waybill);
  };

  const handleOpenReturnDialog = (returnData: { waybillId: string; items: WaybillItem[] }) => {
    const waybill = waybills.find(wb => wb.id === returnData.waybillId);
    if (waybill) {
      setProcessingReturnWaybill(waybill);
    }
  };

  const handleProcessReturn = (returnData: { waybillId: string; items: ReturnItem[] }) => {
    // Global validation: Ensure total returns don't exceed total sent for each asset across all waybills
    returnData.items.forEach(returnItem => {
      const totalSent = waybills.reduce((sum, wb) => {
        if (wb.type === 'waybill' && wb.status !== 'return_completed') {  // Only count active waybills
          const item = wb.items.find(i => i.assetId === returnItem.assetId);
          return sum + (item?.quantity || 0);
        }
        return sum;
      }, 0);

      const totalAlreadyReturned = waybills.reduce((sum, wb) => {
        if (wb.type === 'return') {
          const item = wb.items.find(i => i.assetId === returnItem.assetId);
          return sum + (item?.returnedQuantity || 0);
        }
        return sum;
      }, 0);

      if (totalAlreadyReturned + returnItem.quantity > totalSent) {
        throw new Error(`Total returns (${totalAlreadyReturned + returnItem.quantity}) exceed sent quantity (${totalSent}) for asset ${returnItem.assetName} (assetId: ${returnItem.assetId}).`);
      }
    });

    // Per-waybill validation (existing)
    for (const returnItem of returnData.items) {
      const originalWaybill = waybills.find(wb => wb.id === returnData.waybillId);
      if (!originalWaybill) {
        // Waybill not found, skip validation
        continue;
      }
      const originalItem = originalWaybill.items.find(item => item.assetId === returnItem.assetId);
      if (!originalItem) {
        throw new Error(`Cannot return item with assetId ${returnItem.assetId} that was not sent out.`);
      }
      const totalReturned = originalItem.returnedQuantity + returnItem.quantity;
      if (totalReturned > originalItem.quantity) {
        throw new Error(`Return quantity for assetId ${returnItem.assetId} exceeds quantity sent out in this waybill.`);
      }
    }

    // Get the waybill to know which site this return is from
    const waybill = waybills.find(wb => wb.id === returnData.waybillId);
    const siteId = waybill?.siteId;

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
                : 'partial_returned' as const
            };
          }
          return item;
        });

        const allItemsReturned = updatedItems.every(item => item.returnedQuantity >= item.quantity);

        return {
          ...waybill,
          items: updatedItems,
          status: allItemsReturned ? 'return_completed' as const : 'partial_returned' as const,
          updatedAt: new Date()
        };
      }
      return waybill;
    }));

    // Update site inventory by decreasing quantities for returned items
    returnData.items.forEach(returnItem => {
      setAssets(prev => prev.map(asset => {
        if (asset.id === returnItem.assetId && asset.siteId === siteId) {
          const newQuantity = asset.quantity - returnItem.quantity;
          return {
            ...asset,
            quantity: newQuantity,
            siteId: newQuantity <= 0 ? undefined : asset.siteId,
            updatedAt: new Date()
          };
        }
        return asset;
      }));
    });

    // Update office inventory based on return condition
    returnData.items.forEach(returnItem => {
      if (returnItem.condition === 'good') {
        setAssets(prev => {
          const officeAsset = prev.find(a => a.id === returnItem.assetId && !a.siteId);
          if (officeAsset) {
            return prev.map(a => a.id === officeAsset.id ? { ...a, quantity: a.quantity + returnItem.quantity, updatedAt: new Date() } : a);
          } else {
            const asset = prev.find(a => a.id === returnItem.assetId);
            if (asset) {
              const newOfficeAsset = {
                ...asset,
                siteId: undefined,
                quantity: returnItem.quantity,
                updatedAt: new Date()
              };
              return [...prev, newOfficeAsset];
            }
            return prev;
          }
        });
      } else if (returnItem.condition === 'damaged') {
        setAssets(prev => prev.map(asset => {
          if (asset.id === returnItem.assetId) {
            return { ...asset, damagedCount: (asset.damagedCount || 0) + returnItem.quantity, updatedAt: new Date() };
          }
          return asset;
        }));
      } else if (returnItem.condition === 'missing') {
        setAssets(prev => prev.map(asset => {
          if (asset.id === returnItem.assetId) {
            return { ...asset, missingCount: (asset.missingCount || 0) + returnItem.quantity, updatedAt: new Date() };
          }
          return asset;
        }));
      }
    });

    // Record site transactions for returned items - link to original waybill if possible
    const originalWaybill = waybills.find(wb => wb.id === returnData.waybillId && wb.type === 'waybill');
    const returnTransactions: SiteTransaction[] = returnData.items.map(returnItem => ({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      siteId: siteId || '',
      assetId: returnItem.assetId,
      assetName: returnItem.assetName,
      quantity: returnItem.quantity,
      type: 'in' as const,
      transactionType: 'return' as const,
      referenceId: originalWaybill?.id || returnData.waybillId,  // Prefer original waybill ID for traceability
      referenceType: 'return_waybill' as const,
      condition: returnItem.condition,
      notes: `Return processed: ${returnItem.condition}`,
      createdAt: new Date(),
      createdBy: waybill?.driverName
    }));

    // Prevent duplicates: Check if similar transaction already exists (same asset, quantity, reference, recent timestamp)
    const recentTime = Date.now() - 5000;  // Within 5 seconds
    const filteredTransactions = returnTransactions.filter(newTrans => {
      return !siteTransactions.some(existing => 
        existing.assetId === newTrans.assetId &&
        existing.quantity === newTrans.quantity &&
        existing.referenceId === newTrans.referenceId &&
        existing.type === newTrans.type &&
        new Date(existing.createdAt).getTime() > recentTime
      );
    });

    setSiteTransactions(prev => [...prev, ...filteredTransactions]);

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
          onEdit={isAuthenticated ? handleEditAsset : undefined}
          onDelete={isAuthenticated ? handleDeleteAsset : undefined}
          onUpdateAsset={(updatedAsset) => {
            if (!isAuthenticated) {
              toast({
                title: "Authentication Required",
                description: "Please login to update assets",
                variant: "destructive"
              });
              return;
            }
            setAssets(prev =>
              prev.map(asset => (asset.id === updatedAsset.id ? updatedAsset : asset))
            );
          }}
        />;
      case "add-asset":
        return isAuthenticated ? <AddAssetForm onAddAsset={handleAddAsset} sites={sites} /> : <div>You must be logged in to add assets.</div>;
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
          waybills={waybills.filter(wb => wb.type === 'waybill')}
          sites={sites}
          onViewWaybill={handleViewWaybill}
          onEditWaybill={handleEditWaybill}
          onInitiateReturn={handleInitiateReturn}
          onDeleteWaybill={handleDeleteWaybill}
          onSentToSite={handleSentToSite}
          disableDelete={false}
        />;
      case "returns":
        return <ReturnsList
          waybills={waybills.filter(wb => wb.type === 'return')}
          sites={sites}
          onViewWaybill={(waybill) => {
            setShowReturnWaybillDocument(waybill);
          }}
          onEditWaybill={handleEditWaybill}
          onDeleteWaybill={handleDeleteWaybill}
          onProcessReturn={handleOpenReturnDialog}
        />;
      case "site-waybills":
        return <SiteWaybills
          sites={sites}
          waybills={waybills}
          assets={assets}
          employees={employees}
          onViewWaybill={handleViewWaybill}
          onPrepareReturnWaybill={(site) => {
            setActiveTab("prepare-return-waybill");
            setSelectedSite(site);
          }}
          onProcessReturn={(site) => {
            // For simplicity, open return form for first outstanding return waybill at site
            const returnInitiatedWaybill = waybills.find(wb => wb.siteId === site.id && wb.type === 'return' && wb.status === 'outstanding');
            if (returnInitiatedWaybill) {
              setShowReturnForm(returnInitiatedWaybill);
              setActiveTab("returns");
            }
          }}
        />;
      case "prepare-return-waybill":
        return selectedSite ? <ReturnWaybillForm
          site={selectedSite}
          sites={sites}
          assets={assets}
          employees={employees}
          vehicles={vehicles}
          onCreateReturnWaybill={handleCreateReturnWaybill}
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
          onDeleteCheckout={(checkoutId) => {
            if (!isAuthenticated) {
              toast({
                title: "Authentication Required",
                description: "Please login to delete checkout items",
                variant: "destructive"
              });
              return;
            }
            setQuickCheckouts(prev => prev.filter(c => c.id !== checkoutId));
            toast({
              title: "Checkout Deleted",
              description: `Checkout item deleted successfully`
            });
          }}
        />;
      case "settings":
        return (
          <CompanySettings
            settings={companySettings}
            onSave={(settings) => {
              if (!isAuthenticated) {
                toast({
                  title: "Authentication Required",
                  description: "Please login to save company settings",
                  variant: "destructive"
                });
                return;
              }
              setCompanySettings(settings);
            }}
            employees={employees}
            onEmployeesChange={(emps) => {
              if (!isAuthenticated) {
                toast({
                  title: "Authentication Required",
                  description: "Please login to manage employees",
                  variant: "destructive"
                });
                return;
              }
              setEmployees(emps);
            }}
            vehicles={vehicles}
            onVehiclesChange={(vehs) => {
              if (!isAuthenticated) {
                toast({
                  title: "Authentication Required",
                  description: "Please login to manage vehicles",
                  variant: "destructive"
                });
                return;
              }
              setVehicles(vehs);
            }}
            assets={assets}
            onAssetsChange={(asts) => {
              if (!isAuthenticated) {
                toast({
                  title: "Authentication Required",
                  description: "Please login to manage assets",
                  variant: "destructive"
                });
                return;
              }
              setAssets(asts);
            }}
            waybills={waybills}
            onWaybillsChange={(wbills) => {
              if (!isAuthenticated) {
                toast({
                  title: "Authentication Required",
                  description: "Please login to manage waybills",
                  variant: "destructive"
                });
                return;
              }
              setWaybills(wbills);
            }}
            quickCheckouts={quickCheckouts}
            onQuickCheckoutsChange={(qcos) => {
              if (!isAuthenticated) {
                toast({
                  title: "Authentication Required",
                  description: "Please login to manage quick checkouts",
                  variant: "destructive"
                });
                return;
              }
              setQuickCheckouts(qcos);
            }}
            sites={sites}
            onSitesChange={(sts) => {
              if (!isAuthenticated) {
                toast({
                  title: "Authentication Required",
                  description: "Please login to manage sites",
                  variant: "destructive"
                });
                return;
              }
              setSites(sts);
            }}
            siteTransactions={siteTransactions}
            onSiteTransactionsChange={(stTrans) => {
              if (!isAuthenticated) {
                toast({
                  title: "Authentication Required",
                  description: "Please login to manage site transactions",
                  variant: "destructive"
                });
                return;
              }
              setSiteTransactions(stTrans);
            }}
            onResetAllData={handleResetAllData}
          />
        );
      case "sites":
        return (
        <SitesPage
          sites={sites}
          assets={assets}
          waybills={waybills}
          employees={employees}
          vehicles={vehicles}
          transactions={siteTransactions}
          onAddSite={site => {
            if (!isAuthenticated) {
              toast({
                title: "Authentication Required",
                description: "Please login to add sites",
                variant: "destructive"
              });
              return;
            }
            setSites(prev => {
              const newSites = [...prev, site];
              localStorage.setItem("sites", JSON.stringify(newSites));
              return newSites;
            });
          }}
          onUpdateSite={updatedSite => {
            if (!isAuthenticated) {
              toast({
                title: "Authentication Required",
                description: "Please login to update sites",
                variant: "destructive"
              });
              return;
            }
            setSites(prev => {
              const newSites = prev.map(site => (site.id === updatedSite.id ? updatedSite : site));
              localStorage.setItem("sites", JSON.stringify(newSites));
              return newSites;
            });
          }}
          onDeleteSite={siteId => {
            if (!isAuthenticated) {
              toast({
                title: "Authentication Required",
                description: "Please login to delete sites",
                variant: "destructive"
              });
              return;
            }
            setSites(prev => {
              const newSites = prev.filter(site => site.id !== siteId);
              localStorage.setItem("sites", JSON.stringify(newSites));
              return newSites;
            });
          }}
          onUpdateAsset={(updatedAsset) => {
            if (!isAuthenticated) {
              toast({
                title: "Authentication Required",
                description: "Please login to update assets",
                variant: "destructive"
              });
              return;
            }
            setAssets(prev => {
              const newAssets = prev.map(asset => (asset.id === updatedAsset.id ? updatedAsset : asset));
              localStorage.setItem("assets", JSON.stringify(newAssets));
              return newAssets;
            });
          }}
          onCreateWaybill={handleCreateWaybill}
          onCreateReturnWaybill={handleCreateReturnWaybill}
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
    if (!isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "Please login to import assets",
        variant: "destructive"
      });
      return;
    }
    const mapped: Asset[] = importedAssets.map((item, idx) => ({
      id: Date.now().toString() + idx,
      name: item.name || item.Name || "",
      description: item.description || item.Description || "",
      quantity: Number(item.quantity || item.Quantity || 0),
      unitOfMeasurement: item.unitOfMeasurement || item.UnitOfMeasurement || "",
      category: (item.category || item.Category || "dewatering") as 'dewatering' | 'waterproofing',
      type: (item.type || item.Type || "equipment") as 'consumable' | 'non-consumable' | 'tools' | 'equipment',
      location: item.location || item.Location || "",
      status: 'active' as const,
      condition: 'good' as const,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    setAssets(prev => [...prev, ...mapped]);
  };

  const handleResetAllData = () => {
    // Clear all states
    setAssets([]);
    setWaybills([]);
    setQuickCheckouts([]);
    setSites([]);
    setSiteTransactions([]);
    setEmployees([]);
    setVehicles([]);

    // Clear localStorage to make reset persistent on refresh
    localStorage.removeItem("assets");
    localStorage.removeItem("waybills");
    localStorage.removeItem("quickCheckouts");
    localStorage.removeItem("sites");
    localStorage.removeItem("siteTransactions");
    localStorage.removeItem("employees");
    localStorage.removeItem("vehicles");
    localStorage.removeItem("companySettings");
  };

  const isAssetInventoryTab = activeTab === "assets";

  return (
    <div className="flex h-screen bg-background">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      )}
      
      {/* Mobile Header */}
      {isMobile && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-background border-b border-border p-4 flex items-center justify-between">
          <h1 className="text-lg font-bold bg-gradient-primary bg-clip-text text-transparent">
            DCEL Asset Manager
          </h1>
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <Sidebar 
                activeTab={activeTab} 
                onTabChange={(tab) => {
                  setActiveTab(tab);
                  setMobileMenuOpen(false);
                }} 
              />
            </SheetContent>
          </Sheet>
        </div>
      )}
      
      <main className={cn(
        "flex-1 overflow-y-auto p-4 md:p-6",
        isMobile && "pt-20"
      )}>
        {isAssetInventoryTab && (
          <div className="flex flex-col space-y-3 md:space-y-0 md:flex-row md:justify-between md:items-center mb-6">
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
              <BulkImportAssets onImport={handleImport} />
              <InventoryReport assets={assets} companySettings={companySettings} />
            </div>
            {isAuthenticated && (
              <Button
                variant="destructive"
                onClick={() => setShowClearDialog(true)}
                className="w-full sm:w-auto"
                size={isMobile ? "lg" : "default"}
              >
                Clear All Assets
              </Button>
            )}
          </div>
        )}
        {processingReturnWaybill && (
          <ReturnProcessingDialog
            waybill={processingReturnWaybill}
            onClose={() => setProcessingReturnWaybill(null)}
            onSubmit={(returnData) => {
              setProcessingReturnWaybill(null);
              handleProcessReturn(returnData);
            }}
          />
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
          sites={sites}
          companySettings={companySettings}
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

        {/* Return Waybill Document Modal */}
      {showReturnWaybillDocument && (
        <ReturnWaybillDocument 
          waybill={showReturnWaybillDocument} 
          sites={sites}
          companySettings={companySettings}
          onClose={() => setShowReturnWaybillDocument(null)} 
        />
      )}

        {/* Edit Waybill Dialog */}
        <Dialog open={!!editingWaybill} onOpenChange={open => !open && setEditingWaybill(null)}>
          <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Waybill {editingWaybill?.id}</DialogTitle>
            </DialogHeader>
            {editingWaybill && (
              <EditWaybillForm
                waybill={editingWaybill}
                assets={assets}
                sites={sites}
                employees={employees}
                vehicles={vehicles}
                onUpdate={(updatedWaybill) => {
                  setWaybills(prev => prev.map(wb =>
                    wb.id === updatedWaybill.id ? { ...wb, ...updatedWaybill, updatedAt: new Date() } : wb
                  ));
                  setEditingWaybill(null);
                  toast({
                    title: "Waybill Updated",
                    description: `Waybill ${updatedWaybill.id} updated successfully`
                  });
                }}
                onCancel={() => setEditingWaybill(null)}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Edit Return Waybill Dialog */}
        <Dialog open={!!editingReturnWaybill} onOpenChange={open => !open && setEditingReturnWaybill(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Return Waybill</DialogTitle>
            </DialogHeader>
            {editingReturnWaybill ? (
              <ReturnWaybillForm
                site={sites.find(s => s.id === editingReturnWaybill.siteId) || { id: editingReturnWaybill.siteId, name: 'Unknown Site', location: '', description: '', contactPerson: '', phone: '', status: 'active', createdAt: new Date(), updatedAt: new Date() } as Site}
                sites={sites}
                assets={assets}
                employees={employees}
                vehicles={vehicles}
                initialWaybill={editingReturnWaybill}
                isEditMode={true}
                onCreateReturnWaybill={handleCreateReturnWaybill}
                onUpdateReturnWaybill={handleUpdateReturnWaybill}
                onCancel={() => setEditingReturnWaybill(null)}
              />
            ) : null}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
};

export default Index;
