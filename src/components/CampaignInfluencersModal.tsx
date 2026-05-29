import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import * as XLSX from 'xlsx';

interface Campaign {
  id: string;
  name: string;
}

interface Influencer {
  id: string;
  name: string;
  username: string;
  platform: string;
  followers_count: number;
  location?: string;
  niche?: string[];
}

interface CampaignInfluencersModalProps {
  campaign: Campaign;
  trigger?: React.ReactNode;
}

export function CampaignInfluencersModal({ campaign, trigger }: CampaignInfluencersModalProps) {
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchInfluencers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('campaign_influencers')
        .select(`
          influencer_id,
          influencers (
            id,
            name,
            username,
            platform,
            followers_count,
            location,
            niche
          )
        `)
        .eq('campaign_id', campaign.id);

      if (error) throw error;

      const influencersList = data
        ?.map((item: any) => item.influencers)
        .filter(Boolean) || [];
      
      setInfluencers(influencersList);
    } catch (error) {
      console.error('Error fetching influencers:', error);
      toast({
        title: "Error",
        description: "Failed to load influencers.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const downloadExcel = () => {
    const exportData = influencers.map(inf => ({
      'Name': inf.name,
      'Instagram Link': `https://instagram.com/${inf.username}`,
      'Followers Count': inf.followers_count,
      'Location': inf.location || 'N/A',
      'Category': inf.niche ? inf.niche.join(', ') : 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, campaign.name.substring(0, 31)); // Excel sheet name limit
    
    XLSX.writeFile(wb, `${campaign.name}.xlsx`);
    
    toast({
      title: "Success!",
      description: "Campaign data exported successfully."
    });
  };

  return (
    <Dialog onOpenChange={(open) => open && fetchInfluencers()}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm">
            <Users className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="w-[96vw] sm:w-[800px] md:w-[900px] lg:w-[1000px] max-w-[96vw] max-h-[90vh] overflow-hidden">
        <DialogDescription className="sr-only">
          View and download influencers for {campaign.name}
        </DialogDescription>
        
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-foreground">
              {campaign.name}
            </DialogTitle>
            <Button 
              onClick={downloadExcel} 
              disabled={influencers.length === 0}
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download
            </Button>
          </div>
        </DialogHeader>

        <div className="mt-6 overflow-y-auto max-h-[calc(90vh-150px)]">
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <p className="text-muted-foreground">Loading influencers...</p>
            </div>
          ) : influencers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">No influencers added to this campaign yet.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Username</TableHead>
                  <TableHead>Platform</TableHead>
                  <TableHead className="text-right">Followers</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {influencers.map((influencer) => (
                  <TableRow key={influencer.id}>
                    <TableCell className="font-medium">{influencer.name}</TableCell>
                    <TableCell>
                      <a 
                        href={`https://instagram.com/${influencer.username}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        @{influencer.username}
                      </a>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">
                        {influencer.platform}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {influencer.followers_count.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {influencer.location || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1 flex-wrap">
                        {influencer.niche && influencer.niche.length > 0 ? (
                          influencer.niche.map((n, idx) => (
                            <Badge key={idx} variant="secondary">
                              {n}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">N/A</span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
