import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Site } from "@/types/asset";
import { MapPin } from "lucide-react";

interface SitesPageProps {
  sites: Site[];
  onAddSite: (site: Site) => void;
  onUpdateSite: (site: Site) => void;
}

export const SitesPage = ({ sites, onAddSite, onUpdateSite }: SitesPageProps) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          Site Management
        </h1>
        <p className="text-muted-foreground mt-2">
          Manage project sites and locations
        </p>
      </div>

      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Sites ({sites.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Site management functionality coming soon...</p>
        </CardContent>
      </Card>
    </div>
  );
};