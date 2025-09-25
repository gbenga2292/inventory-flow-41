import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Waybill } from "@/types/asset";
import { Search, Eye, RotateCcw, FileText, Trash2, Send } from "lucide-react";

interface WaybillListProps {
  waybills: Waybill[];
  onViewWaybill: (waybill: Waybill) => void;
  onInitiateReturn?: (waybill: Waybill) => void;
  onProcessReturn?: (returnData: any) => void;
  onDeleteWaybill?: (waybill: Waybill) => void;
  onSentToSite?: (waybill: Waybill) => void;
  disableDelete?: boolean;
}

export const WaybillList = ({ waybills, onViewWaybill, onInitiateReturn, onProcessReturn, onDeleteWaybill, onSentToSite, disableDelete }: WaybillListProps) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredWaybills = waybills.filter(waybill =>
    waybill.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    waybill.purpose.toLowerCase().includes(searchTerm.toLowerCase()) ||
    waybill.driverName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status: Waybill['status']) => {
    switch (status) {
      case 'outstanding':
        return <Badge className="bg-gradient-warning text-warning-foreground">Outstanding</Badge>;
      case 'sent_to_site':
        return <Badge className="bg-blue-500 text-white">Sent to Site</Badge>;
      case 'return_initiated':
        return <Badge className="bg-primary">Return Initiated</Badge>;
      case 'return_completed':
        return <Badge className="bg-gradient-success">Returned</Badge>;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Waybill Management
        </h1>
        <p className="text-muted-foreground mt-2">
          Track and manage asset deliveries and returns
        </p>
      </div>

      {/* Search */}
      <Card className="border-0 shadow-soft">
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search waybills by ID, purpose, or driver..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-0 bg-muted/50 focus:bg-background transition-all duration-300"
            />
          </div>
        </CardContent>
      </Card>

      {/* Waybill List */}
      <div className="grid gap-4">
        {filteredWaybills.map((waybill, index) => (
          <Card 
            key={waybill.id} 
            className="border-0 shadow-soft hover:shadow-medium transition-all duration-300 animate-slide-up"
            style={{animationDelay: `${index * 0.1}s`}}
          >
            <CardContent className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <h3 className="text-lg font-semibold">Waybill {waybill.id}</h3>
                    <Badge variant="secondary" className="capitalize">{waybill.type}</Badge>
                    {getStatusBadge(waybill.status)}
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground mb-1">Purpose:</p>
                      <p className="font-medium">{waybill.purpose}</p>
                    </div>
                    
                    <div>
                      <p className="text-muted-foreground mb-1">Driver & Vehicle:</p>
                      <p className="font-medium">{waybill.driverName}</p>
                      <p className="text-muted-foreground">{waybill.vehicle}</p>
                    </div>
                    
                    <div>
                      <p className="text-muted-foreground mb-1">Issue Date:</p>
                      <p className="font-medium">{waybill.issueDate.toLocaleDateString()}</p>
                    </div>
                    
                    {waybill.expectedReturnDate && (
                      <div>
                        <p className="text-muted-foreground mb-1">Expected Return:</p>
                        <p className="font-medium">{waybill.expectedReturnDate.toLocaleDateString()}</p>
                      </div>
                    )}
                  </div>

                  <div className="mt-3">
                    <p className="text-muted-foreground mb-2">Items ({waybill.items.length}):</p>
                    <div className="flex flex-wrap gap-2">
                      {waybill.items.map((item, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {item.quantity}x {item.assetName}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 lg:w-auto w-full">
                  <Button
                    onClick={() => onViewWaybill(waybill)}
                    variant="outline"
                    className="gap-2"
                  >
                    <Eye className="h-4 w-4" />
                    View Document
                  </Button>

                  {waybill.type === 'waybill' && waybill.status === 'outstanding' && onSentToSite && (
                    <Button
                      onClick={() => onSentToSite(waybill)}
                      className="gap-2 bg-blue-500 hover:bg-blue-600"
                    >
                      <Send className="h-4 w-4" />
                      Send to Site
                    </Button>
                  )}

                  {waybill.type === 'return' && waybill.status === 'outstanding' && onProcessReturn && (
                    <Button
                      onClick={() => onProcessReturn({ waybillId: waybill.id, items: waybill.items })}
                      className="gap-2 bg-gradient-primary"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Process Return
                    </Button>
                  )}

                  {false && waybill.type === 'waybill' && waybill.status === 'outstanding' && onInitiateReturn && (
                    <Button
                      onClick={() => onInitiateReturn(waybill)}
                      className="gap-2 bg-gradient-primary"
                    >
                      <RotateCcw className="h-4 w-4" />
                      Process Return
                    </Button>
                  )}

                  {onDeleteWaybill && waybill.status === 'outstanding' && (
                    <Button
                      onClick={() => onDeleteWaybill(waybill)}
                      variant="destructive"
                      className="gap-2"
                      disabled={disableDelete}
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredWaybills.length === 0 && (
        <Card className="border-0 shadow-soft">
          <CardContent className="text-center py-12">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No waybills found</h3>
            <p className="text-muted-foreground">
              {searchTerm ? "Try adjusting your search" : "Create your first waybill to get started"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
