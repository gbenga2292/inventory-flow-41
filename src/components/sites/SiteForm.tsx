import React, { useState, useEffect } from "react";
import { Site } from "@/types/asset";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { logActivity } from "@/utils/activityLogger";

interface SiteFormProps {
  site?: Site | null;
  onSave: (site: Site) => void;
  onCancel: () => void;
  open: boolean;
}

const SiteForm = ({ site, onSave, onCancel, open }: SiteFormProps) => {
  const [name, setName] = useState(site?.name || "");
  const [location, setLocation] = useState(site?.location || "");
  const [description, setDescription] = useState(site?.description || "");
  const [clientName, setClientName] = useState(site?.clientName || "");
  const [contactPerson, setContactPerson] = useState(site?.contactPerson || "");
  const [phone, setPhone] = useState(site?.phone || "");
  const [status, setStatus] = useState(site?.status || "active");

  useEffect(() => {
    if (site) {
      setName(site.name);
      setLocation(site.location);
      setDescription(site.description || "");
      setClientName(site.clientName || "");
      setContactPerson(site.contactPerson || "");
      setPhone(site.phone || "");
      setStatus(site.status || "active");
    } else {
      setName("");
      setLocation("");
      setDescription("");
      setClientName("");
      setContactPerson("");
      setPhone("");
      setStatus("active");
    }
  }, [site]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !location) {
      alert("Name and Location are required");
      return;
    }
    const newSite: Site = {
      id: site?.id || Date.now().toString(),
      name,
      location,
      description,
      clientName,
      contactPerson,
      phone,
      status,
      createdAt: site?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    onSave(newSite);

    // Log site creation if it's a new site
    if (!site) {
      logActivity({
        userId: 'current_user',
        userName: 'Admin',
        action: 'create',
        entity: 'site',
        entityId: newSite.id,
        details: `Added site ${newSite.name} at ${newSite.location}`
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={open ? () => {} : onCancel}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{site ? "Edit Site" : "Add New Site"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 font-medium">Name *</label>
            <Input value={name} onChange={e => setName(e.target.value)} required />
          </div>
          <div>
            <label className="block mb-1 font-medium">Location *</label>
            <Input value={location} onChange={e => setLocation(e.target.value)} required />
          </div>
          <div>
            <label className="block mb-1 font-medium">Description</label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} />
          </div>
          <div>
            <label className="block mb-1 font-medium">Client Name</label>
            <Input value={clientName} onChange={e => setClientName(e.target.value)} />
          </div>
          <div>
            <label className="block mb-1 font-medium">Contact Person</label>
            <Input value={contactPerson} onChange={e => setContactPerson(e.target.value)} />
          </div>
          <div>
            <label className="block mb-1 font-medium">Phone</label>
            <Input value={phone} onChange={e => setPhone(e.target.value)} />
          </div>
          <div>
            <label className="block mb-1 font-medium">Status</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value as 'active' | 'inactive')}
              className="w-full rounded border border-gray-300 p-2"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">{site ? "Save Changes" : "Add Site"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default SiteForm;
