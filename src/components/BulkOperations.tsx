import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Plus, Download, FileText, FileSpreadsheet } from "lucide-react";
import { CreateCampaignModal } from "./CreateCampaignModal";
import * as XLSX from 'xlsx';

interface Campaign {
  id: string;
  name: string;
  status: string;
}

interface Influencer {
  id: string;
  name: string;
  username: string;
  platform: string;
  followers_count: number;
  gender: string | null;
  location: string | null;
  niche: string[] | null;
  bio: string | null;
  phone?: string | null;
  email?: string | null;
  engagement_rate?: number | null;
  collaboration_rate?: number | null;
  verified: boolean;
  language: string | null;
}

interface BulkOperationsProps {
  selectedInfluencers: Influencer[];
  onClearSelection: () => void;
  allInfluencers: Influencer[];
}

export function BulkOperations({ selectedInfluencers, onClearSelection, allInfluencers }: BulkOperationsProps) {
  const [bulkCampaignModalOpen, setBulkCampaignModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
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

  const handleBulkAddToCampaign = async () => {
    if (!user || !selectedCampaign || selectedInfluencers.length === 0) return;

    setLoading(true);
    try {
      const campaignInfluencers = selectedInfluencers.map(influencer => ({
        campaign_id: selectedCampaign,
        influencer_id: influencer.id,
        added_by: user.id,
        status: 'pending'
      }));

      const { error } = await supabase
        .from('campaign_influencers')
        .insert(campaignInfluencers);

      if (error) throw error;

      const selectedCampaignName = campaigns.find(c => c.id === selectedCampaign)?.name;
      
      toast({
        title: "Success!",
        description: `${selectedInfluencers.length} influencers added to ${selectedCampaignName} campaign.`,
      });

      setBulkCampaignModalOpen(false);
      setSelectedCampaign("");
      onClearSelection();
    } catch (error: any) {
      console.error('Error adding to campaign:', error);
      if (error.code === '23505') {
        toast({
          title: "Partial Success",
          description: "Some influencers were already in this campaign. Others were added successfully.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Error",
          description: "Failed to add influencers to campaign.",
          variant: "destructive"
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const formatFollowers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
    return count.toString();
  };

  const formatLocation = (loc: string | null | undefined) => {
    if (!loc) return "N/A";
    return loc;
  };

  const toTitleCase = (s: string | null | undefined) => {
    if (!s) return "N/A";
    return s.replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const exportToExcel = () => {
    const dataToExport = selectedInfluencers.length > 0 ? selectedInfluencers : allInfluencers;
    
    const formattedData = dataToExport.map(influencer => ({
      'Name': influencer.name,
      'Username': `@${influencer.username}`,
      'Platform': toTitleCase(influencer.platform),
      'Followers': formatFollowers(influencer.followers_count),
      'Followers Count': influencer.followers_count,
      'Gender': toTitleCase(influencer.gender),
      'Location': formatLocation(influencer.location),
      'Niche': influencer.niche ? influencer.niche.map(n => toTitleCase(n)).join(', ') : 'N/A',
      'Language': toTitleCase(influencer.language),
      'Email': influencer.email || "N/A",
      'Phone': influencer.phone || "N/A",
      'Engagement Rate': influencer.engagement_rate ? `${influencer.engagement_rate}%` : "N/A",
      'Collaboration Rate': influencer.collaboration_rate ? `₹${influencer.collaboration_rate}` : "N/A",
      'Verified': influencer.verified ? "Yes" : "No",
      'Bio': influencer.bio || "N/A"
    }));

    const worksheet = XLSX.utils.json_to_sheet(formattedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Influencers");
    
    const filename = selectedInfluencers.length > 0 
      ? `selected_influencers_${new Date().toISOString().split('T')[0]}.xlsx`
      : `all_influencers_${new Date().toISOString().split('T')[0]}.xlsx`;
    
    XLSX.writeFile(workbook, filename);
    
    toast({
      title: "Export Successful",
      description: `Exported ${dataToExport.length} influencers to Excel.`,
    });
    
    setExportModalOpen(false);
  };

  if (selectedInfluencers.length === 0) return null;

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-background border border-border rounded-xl shadow-xl p-4 flex items-center gap-4 min-w-[320px] backdrop-blur-sm">
        <div className="text-sm font-semibold text-foreground">
          {selectedInfluencers.length} influencer{selectedInfluencers.length !== 1 ? 's' : ''} selected
        </div>
        
        <Dialog open={bulkCampaignModalOpen} onOpenChange={setBulkCampaignModalOpen}>
          <DialogTrigger asChild>
            <Button 
              size="sm" 
              onClick={fetchCampaigns}
              className="bg-primary hover:bg-primary/90 h-9 px-4"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add to Campaign
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-[600px] sm:max-w-[600px] mx-4 sm:mx-0">
            <DialogHeader className="pb-6">
              <DialogTitle className="text-xl font-semibold">Add {selectedInfluencers.length} Influencers to Campaign</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Select an existing campaign or create a new one to add the selected influencers.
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
                      <p className="text-xs text-muted-foreground">Choose which campaign to add the {selectedInfluencers.length} selected influencer{selectedInfluencers.length !== 1 ? 's' : ''} to</p>
                    </div>
                    <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
                      <SelectTrigger className="h-14 text-left">
                        <SelectValue placeholder="Choose a campaign to add influencers" />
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
                        onClick={() => setBulkCampaignModalOpen(false)}
                        className="flex-1 sm:flex-none h-11"
                      >
                        Cancel
                      </Button>
                      <Button 
                        onClick={handleBulkAddToCampaign} 
                        disabled={loading || !selectedCampaign}
                        className="flex-1 sm:flex-none h-11 min-w-[140px]"
                      >
                        {loading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Adding...
                          </>
                        ) : (
                          `Add to Campaign`
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={exportModalOpen} onOpenChange={setExportModalOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="h-9 px-4">
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
          </DialogTrigger>
          <DialogContent className="w-[95vw] max-w-[450px] sm:max-w-[450px] mx-4 sm:mx-0">
            <DialogHeader className="pb-6">
              <DialogTitle className="text-xl font-semibold">Export Influencers</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                Download selected influencers data to Excel format with all details.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="bg-muted/50 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <FileSpreadsheet className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">Ready to Export</p>
                    <p className="text-sm text-muted-foreground">
                      {selectedInfluencers.length} selected influencer{selectedInfluencers.length !== 1 ? 's' : ''} with complete profile data
                    </p>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mt-3">
                  Includes: Name, Username, Platform, Followers, Contact info, Engagement rates, and more
                </div>
              </div>
              
              <div className="flex flex-col gap-3">
                <Button 
                  onClick={exportToExcel}
                  className="h-12 flex items-center justify-center gap-2"
                >
                  <FileSpreadsheet className="h-5 w-5" />
                  Export to Excel
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => setExportModalOpen(false)}
                  className="h-11"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        <Button 
          size="sm" 
          variant="ghost" 
          onClick={onClearSelection}
          className="text-muted-foreground hover:text-foreground h-9 px-3"
        >
          Clear Selection
        </Button>
      </div>
    </div>
  );
}