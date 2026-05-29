import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Edit, Trash2 } from "lucide-react";

interface Campaign {
  id: string;
  name: string;
  description?: string;
  budget?: number;
  start_date?: string;
  end_date?: string;
  status: string;
  scope?: string;
  primary_location?: string;
}

interface EditCampaignModalProps {
  campaign: Campaign;
  onCampaignUpdated?: () => void;
  onCampaignDeleted?: () => void;
  trigger?: React.ReactNode;
}

export function EditCampaignModal({ campaign, onCampaignUpdated, onCampaignDeleted, trigger }: EditCampaignModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: campaign.name || "",
    description: campaign.description || "",
    budget: campaign.budget?.toString() || "",
    scope: campaign.scope || "",
    primary_location: campaign.primary_location || "",
    start_date: campaign.start_date || "",
    end_date: campaign.end_date || "",
    status: campaign.status || "draft"
  });
  
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('campaigns')
        .update({
          name: formData.name,
          description: formData.description || null,
          budget: formData.budget ? parseFloat(formData.budget) : null,
          scope: formData.scope || null,
          primary_location: formData.primary_location || null,
          start_date: formData.start_date || null,
          end_date: formData.end_date || null,
          status: formData.status,
          updated_at: new Date().toISOString()
        })
        .eq('id', campaign.id);

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Campaign updated successfully.",
      });

      setOpen(false);
      onCampaignUpdated?.();
    } catch (error) {
      console.error('Error updating campaign:', error);
      toast({
        title: "Error",
        description: "Failed to update campaign. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteCampaign = async () => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('campaigns')
        .delete()
        .eq('id', campaign.id);

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Campaign deleted successfully.",
      });

      setOpen(false);
      onCampaignDeleted?.();
    } catch (error) {
      console.error('Error deleting campaign:', error);
      toast({
        title: "Error",
        description: "Failed to delete campaign. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm">
            <Edit className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="w-[96vw] sm:w-[640px] md:w-[720px] lg:w-[800px] max-w-[96vw] max-h-[85vh] overflow-y-auto">
        <DialogDescription className="sr-only">
          Edit campaign details including name, description, budget, and timeline
        </DialogDescription>
        <DialogHeader>
          <DialogTitle>Edit Campaign</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="name">Campaign Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange("name", e.target.value)}
              placeholder="Enter campaign name"
              required
            />
          </div>
          
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              placeholder="Enter campaign description"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="scope">Campaign Scope</Label>
            <Textarea
              id="scope"
              value={formData.scope}
              onChange={(e) => handleInputChange("scope", e.target.value)}
              placeholder="Enter campaign scope"
              rows={2}
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="budget">Budget (INR)</Label>
              <Input
                id="budget"
                type="number"
                step="0.01"
                value={formData.budget}
                onChange={(e) => handleInputChange("budget", e.target.value)}
                placeholder="0.00"
              />
            </div>
            
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="primary_location">Primary Location</Label>
            <Input
              id="primary_location"
              value={formData.primary_location}
              onChange={(e) => handleInputChange("primary_location", e.target.value)}
              placeholder="Enter primary location"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="start_date">Start Date</Label>
              <Input
                id="start_date"
                type="date"
                value={formData.start_date}
                onChange={(e) => handleInputChange("start_date", e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="end_date">End Date</Label>
              <Input
                id="end_date"
                type="date"
                value={formData.end_date}
                onChange={(e) => handleInputChange("end_date", e.target.value)}
              />
            </div>
          </div>
          
          <div className="sticky bottom-0 flex justify-between items-center pt-4 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 border-t">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="outline" className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Campaign
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="z-50 w-[96vw] sm:w-[640px] md:w-[720px] max-w-[96vw] p-6 bg-background rounded-xl max-h-[85vh] overflow-y-auto">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-base sm:text-lg">Are you sure?</AlertDialogTitle>
                  <AlertDialogDescription className="text-sm sm:text-base break-words">
                    This action cannot be undone. This will permanently delete the campaign
                    <span className="font-medium"> "{campaign.name}"</span> and remove all associated data.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="flex-col sm:flex-row sm:justify-between gap-2 sm:gap-0">
                  <AlertDialogCancel className="w-full sm:w-auto">Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={deleteCampaign} 
                    disabled={loading}
                    className="w-full sm:w-auto bg-destructive hover:bg-destructive/90"
                  >
                    {loading ? "Deleting..." : "Delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            
            <div className="flex space-x-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading || !formData.name.trim()}>
                {loading ? "Updating..." : "Update Campaign"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}