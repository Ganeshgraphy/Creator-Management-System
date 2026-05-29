import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Plus } from "lucide-react";
import { CreateCampaignModal } from "./CreateCampaignModal";

interface Campaign {
  id: string;
  name: string;
  status: string;
}

interface AddToCampaignModalProps {
  influencerId: string;
  influencerName: string;
  trigger?: React.ReactNode;
}

export function AddToCampaignModal({ influencerId, influencerName, trigger }: AddToCampaignModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<string>("");
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchCampaigns = async () => {
    if (!user) return;
    
    setLoadingCampaigns(true);
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select('id, name, status')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setCampaigns(data || []);
    } catch (error) {
      console.error('Error fetching campaigns:', error);
      toast({
        title: "Error",
        description: "Failed to load campaigns.",
        variant: "destructive"
      });
    } finally {
      setLoadingCampaigns(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchCampaigns();
    }
  }, [open, user]);

  const handleAddToCampaign = async () => {
    if (!user || !selectedCampaign) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('campaign_influencers')
        .insert({
          campaign_id: selectedCampaign,
          influencer_id: influencerId,
          added_by: user.id,
          status: 'pending'
        });

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          toast({
            title: "Already Added",
            description: `${influencerName} is already in this campaign.`,
            variant: "destructive"
          });
          return;
        }
        throw error;
      }

      const selectedCampaignName = campaigns.find(c => c.id === selectedCampaign)?.name;
      
      toast({
        title: "Success!",
        description: `${influencerName} added to ${selectedCampaignName} campaign.`,
      });

      setOpen(false);
      setSelectedCampaign("");
    } catch (error) {
      console.error('Error adding to campaign:', error);
      toast({
        title: "Error",
        description: "Failed to add influencer to campaign.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm" variant="outline">
            <Plus className="h-4 w-4 mr-1" />
            Add To Campaign
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="w-[95vw] max-w-[600px] sm:max-w-[600px] mx-4 sm:mx-0">
        <DialogHeader className="pb-6">
          <DialogTitle className="text-xl font-semibold">Add {influencerName} to Campaign</DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Select an existing campaign or create a new one to add {influencerName}.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 min-h-[240px]">
          {loadingCampaigns ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
                <p className="text-muted-foreground">Loading campaigns...</p>
              </div>
            </div>
          ) : campaigns.length === 0 ? (
            <div className="text-center py-12">
              <div className="mb-6">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-muted-foreground text-lg mb-2">No campaigns found</p>
                <p className="text-sm text-muted-foreground">Create your first campaign to get started!</p>
              </div>
              <CreateCampaignModal 
                onCampaignCreated={fetchCampaigns}
                trigger={
                  <Button size="lg" className="h-12 px-6">
                    <Plus className="h-5 w-5 mr-2" />
                    Create First Campaign
                  </Button>
                }
              />
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Select Campaign</label>
                  <p className="text-xs text-muted-foreground">
                    Choose a campaign to add {influencerName}
                  </p>
                </div>
                <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
                  <SelectTrigger className="h-14 text-left">
                    <SelectValue placeholder="Choose a campaign to add influencer" />
                  </SelectTrigger>
                  <SelectContent className="z-50">
                    {campaigns.map((campaign) => (
                      <SelectItem key={campaign.id} value={campaign.id} className="h-12">
                        <div className="flex items-center justify-between w-full pr-4">
                          <span className="font-medium">{campaign.name}</span>
                          <span className="text-xs text-muted-foreground capitalize bg-muted px-2 py-1 rounded-full">
                            {campaign.status}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 pt-6 border-t">
                <CreateCampaignModal 
                  onCampaignCreated={fetchCampaigns}
                  trigger={
                    <Button variant="outline" size="default" className="h-11 w-full sm:w-auto">
                      <Plus className="h-4 w-4 mr-2" />
                      Create New Campaign
                    </Button>
                  }
                />
                
                <div className="flex gap-3 w-full sm:w-auto">
                  <Button 
                    variant="outline" 
                    onClick={() => setOpen(false)}
                    className="flex-1 sm:flex-none h-11"
                  >
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleAddToCampaign} 
                    disabled={loading || !selectedCampaign}
                    className="flex-1 sm:flex-none h-11 min-w-[140px]"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Adding...
                      </>
                    ) : (
                      "Add to Campaign"
                    )}
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}