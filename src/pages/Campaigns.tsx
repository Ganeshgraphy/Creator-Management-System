import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Plus, Users, Target, DollarSign, TrendingUp, Eye, Edit, Trash2 } from "lucide-react";
import { CreateCampaignModal } from "@/components/CreateCampaignModal";
import { ViewCampaignModal } from "@/components/ViewCampaignModal";
import { EditCampaignModal } from "@/components/EditCampaignModal";
import { CampaignInfluencersModal } from "@/components/CampaignInfluencersModal";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

interface Campaign {
  id: string;
  name: string;
  description?: string;
  budget?: number;
  start_date?: string;
  end_date?: string;
  status: string;
  created_at: string;
  scope?: string;
  platform?: string[];
  categories?: string[];
  followers_range_min?: number;
  followers_range_max?: number;
  content_types?: string[];
  age_groups?: string[];
  gender_focus?: string[];
  primary_location?: string;
  currency?: string;
  campaign_influencers: { id: string }[];
}

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchCampaigns = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('campaigns')
        .select(`
          *,
          campaign_influencers(id)
        `)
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
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'paused':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const deleteCampaign = async (campaignId: string) => {
    try {
      const { error } = await supabase
        .from('campaigns')
        .delete()
        .eq('id', campaignId);

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Campaign deleted successfully.",
      });

      fetchCampaigns();
    } catch (error) {
      console.error('Error deleting campaign:', error);
      toast({
        title: "Error",
        description: "Failed to delete campaign. Please try again.",
        variant: "destructive"
      });
    }
  };

  const activeCampaigns = campaigns.filter(c => c.status === 'active').length;
  const totalInfluencers = campaigns.reduce((acc, c) => acc + (c.campaign_influencers?.length || 0), 0);

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading campaigns...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Campaigns</h1>
          <p className="text-muted-foreground">Manage your influencer marketing campaigns</p>
        </div>
        <CreateCampaignModal onCampaignCreated={fetchCampaigns} />
      </div>

      {campaigns.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/10 to-primary-glow/10 flex items-center justify-center mx-auto mb-6">
            <Target className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-4">No Campaigns Yet</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Create your first influencer marketing campaign to start collaborating with creators and tracking your results.
          </p>
          <CreateCampaignModal 
            onCampaignCreated={fetchCampaigns}
            trigger={
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create Your First Campaign
              </Button>
            }
          />
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{campaigns.length}</div>
                <p className="text-xs text-muted-foreground">
                  All campaigns created
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Campaigns</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activeCampaigns}</div>
                <p className="text-xs text-muted-foreground">
                  Currently running
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Influencers</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalInfluencers}</div>
                <p className="text-xs text-muted-foreground">
                  Across all campaigns
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Budget</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹{campaigns.reduce((acc, c) => acc + (c.budget || 0), 0).toLocaleString()}
                </div>
                <p className="text-xs text-muted-foreground">
                  Budget allocated
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All Campaigns</CardTitle>
              <CardDescription>
                Manage and monitor your influencer campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign Details</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Target & Budget</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {campaigns.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell>
                        <div className="space-y-1.5">
                          <CampaignInfluencersModal 
                            campaign={{ id: campaign.id, name: campaign.name }}
                            trigger={
                              <button className="font-semibold text-base text-primary hover:underline text-left">
                                {campaign.name}
                              </button>
                            }
                          />
                          {(campaign.start_date || campaign.end_date) && (
                            <div className="flex items-center gap-2 text-sm">
                              {campaign.start_date && campaign.end_date ? (
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                  <span className="font-medium">{new Date(campaign.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                  <span>→</span>
                                  <span className="font-medium">{new Date(campaign.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                </div>
                              ) : campaign.start_date ? (
                                <span className="text-muted-foreground">Starts: {new Date(campaign.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                              ) : campaign.end_date ? (
                                <span className="text-muted-foreground">Ends: {new Date(campaign.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                              ) : null}
                            </div>
                          )}
                          {campaign.scope && (
                            <div className="text-xs text-muted-foreground">
                              <Badge variant="outline" className="text-xs">{campaign.scope.charAt(0).toUpperCase() + campaign.scope.slice(1)}</Badge>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(campaign.status)}>
                          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="font-semibold">
                              {campaign.budget ? `₹${campaign.budget.toLocaleString()}` : 'Budget TBD'}
                            </Badge>
                            <span className="text-sm text-muted-foreground">
                              {campaign.campaign_influencers?.length || 0} {campaign.campaign_influencers?.length === 1 ? 'creator' : 'creators'}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {campaign.platform?.map(p => (
                              <Badge key={p} variant="outline" className="text-xs capitalize">
                                {p}
                              </Badge>
                            ))}
                          </div>
                          {campaign.followers_range_min && campaign.followers_range_max && (
                            <div className="text-xs text-muted-foreground">
                              {campaign.followers_range_min.toLocaleString()}-{campaign.followers_range_max.toLocaleString()} followers
                            </div>
                          )}
                          {campaign.categories && campaign.categories.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1">
                              {campaign.categories.slice(0, 3).map(cat => (
                                <Badge key={cat} variant="outline" className="text-xs">
                                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                </Badge>
                              ))}
                              {campaign.categories.length > 3 && (
                                <Badge variant="outline" className="text-xs">+{campaign.categories.length - 3}</Badge>
                              )}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <ViewCampaignModal campaign={campaign} />
                          <EditCampaignModal 
                            campaign={campaign} 
                            onCampaignUpdated={fetchCampaigns}
                            onCampaignDeleted={fetchCampaigns}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default Campaigns;