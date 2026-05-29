import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Eye, MapPin, Calendar, Users, Target, DollarSign, Trophy, Clock, Star } from "lucide-react";

interface Campaign {
  id: string;
  name: string;
  description?: string;
  budget?: number;
  start_date?: string;
  end_date?: string;
  status: string;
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
  created_at: string;
  campaign_influencers: { id: string }[];
}

interface ViewCampaignModalProps {
  campaign: Campaign;
  trigger?: React.ReactNode;
}

export function ViewCampaignModal({ campaign, trigger }: ViewCampaignModalProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800';
      case 'draft':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-800';
      case 'completed':
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-800';
      case 'paused':
        return 'bg-muted text-muted-foreground border-border';
      default:
        return 'bg-muted text-muted-foreground border-border';
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="sm">
            <Eye className="h-4 w-4" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="w-[96vw] sm:w-[800px] md:w-[900px] lg:w-[1000px] max-w-[96vw] max-h-[90vh] overflow-hidden p-0 bg-background border-border">
        <DialogDescription className="sr-only">
          Detailed view of campaign information including targeting, budget, and demographics
        </DialogDescription>
        
        {/* Hero Header */}
        <div className="relative p-8 bg-muted/30 border-b border-border">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-accent/5 opacity-50"></div>
          <DialogHeader className="relative z-10">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <DialogTitle className="text-3xl font-bold text-foreground mb-2">
                  {campaign.name}
                </DialogTitle>
                {campaign.description && (
                  <p className="text-lg text-muted-foreground leading-relaxed">{campaign.description}</p>
                )}
              </div>
              <div className="flex flex-col items-end gap-3">
                <Badge className={`${getStatusColor(campaign.status)} px-4 py-2 text-sm font-medium border`}>
                  <Star className="w-3 h-3 mr-2" />
                  {campaign.status.toUpperCase()}
                </Badge>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground">Created</p>
                  <p className="text-sm font-medium">{new Date(campaign.created_at).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* Scrollable Content */}
        <div className="p-8 pb-16">

          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
            <div className="bg-primary/5 p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Budget</p>
                  <p className="text-2xl font-bold text-primary">
                    {campaign.budget ? `₹${campaign.budget.toLocaleString()}` : 'TBD'}
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-primary" />
              </div>
            </div>
            
            <div className="bg-accent/5 p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Influencers</p>
                  <p className="text-2xl font-bold text-foreground">
                    {campaign.campaign_influencers?.length || 0}
                  </p>
                </div>
                <Users className="h-8 w-8 text-accent" />
              </div>
            </div>
            
            <div className="bg-secondary/5 p-6 rounded-2xl border border-border shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">Duration</p>
                  <p className="text-2xl font-bold text-foreground">
                    {campaign.start_date && campaign.end_date 
                      ? `${Math.ceil((new Date(campaign.end_date).getTime() - new Date(campaign.start_date).getTime()) / (1000 * 60 * 60 * 24))} days`
                      : 'Ongoing'
                    }
                  </p>
                </div>
                <Clock className="h-8 w-8 text-secondary" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Campaign Details */}
            <Card className="border-border shadow-sm bg-card">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
                    <Target className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-xl font-semibold">Campaign Details</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {campaign.scope && (
                  <div className="p-4 bg-muted/50 rounded-lg border border-border">
                    <p className="text-sm font-medium text-muted-foreground mb-2">Campaign Scope</p>
                    <p className="text-sm leading-relaxed">{campaign.scope}</p>
                  </div>
                )}
                
                {campaign.primary_location && (
                  <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border border-border">
                    <MapPin className="h-4 w-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Primary Location</p>
                      <p className="text-sm font-medium">{campaign.primary_location}</p>
                    </div>
                  </div>
                )}

                {(campaign.start_date || campaign.end_date) && (
                  <div className="p-4 bg-muted/50 rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-3">
                      <Calendar className="h-4 w-4 text-primary" />
                      <p className="text-sm font-medium text-muted-foreground">Timeline</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Start Date</p>
                        <p className="text-sm font-medium">
                          {campaign.start_date ? new Date(campaign.start_date).toLocaleDateString() : 'Not set'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">End Date</p>
                        <p className="text-sm font-medium">
                          {campaign.end_date ? new Date(campaign.end_date).toLocaleDateString() : 'Not set'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Target Audience */}
            <Card className="border-border shadow-sm bg-card">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-accent/10 rounded-lg border border-accent/20">
                    <Users className="h-5 w-5 text-accent" />
                  </div>
                  <CardTitle className="text-xl font-semibold">Target Audience</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Platforms</p>
                    <div className="flex flex-wrap gap-2">
                      {campaign.platform?.map((platform) => (
                        <Badge key={platform} className="bg-primary/10 text-primary border-primary/30">
                          {platform}
                        </Badge>
                      )) || <span className="text-sm text-muted-foreground italic">All platforms</span>}
                    </div>
                  </div>
                  
                  <Separator className="opacity-50" />
                  
                  <div>
                    <p className="text-sm font-medium text-muted-foreground mb-2">Categories</p>
                    <div className="flex flex-wrap gap-2">
                      {campaign.categories?.map((category) => (
                        <Badge key={category} variant="outline" className="bg-accent/5 border-accent/30 text-foreground">
                          {category}
                        </Badge>
                      )) || <span className="text-sm text-muted-foreground italic">All categories</span>}
                    </div>
                  </div>

                  {campaign.followers_range_min && campaign.followers_range_max && (
                    <>
                      <Separator className="opacity-50" />
                      <div className="p-3 bg-muted/50 rounded-lg border border-border">
                        <p className="text-sm font-medium text-muted-foreground mb-1">Follower Range</p>
                        <p className="text-lg font-semibold text-primary">
                          {campaign.followers_range_min.toLocaleString()} - {campaign.followers_range_max.toLocaleString()}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Demographics */}
            <Card className="border-border shadow-sm bg-card">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-secondary/10 rounded-lg border border-secondary/20">
                    <MapPin className="h-5 w-5 text-secondary" />
                  </div>
                  <CardTitle className="text-xl font-semibold">Demographics</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Age Groups</p>
                  <div className="flex flex-wrap gap-2">
                    {campaign.age_groups?.map((age) => (
                      <Badge key={age} className="bg-secondary/10 text-foreground border-secondary/30">
                        {age}
                      </Badge>
                    )) || <span className="text-sm text-muted-foreground italic">All ages</span>}
                  </div>
                </div>
                
                <Separator className="opacity-50" />
                
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-2">Gender Focus</p>
                  <div className="flex flex-wrap gap-2">
                    {campaign.gender_focus?.map((gender) => (
                      <Badge key={gender} className="bg-accent/10 text-accent border-accent/30 capitalize">
                        {gender}
                      </Badge>
                    )) || <span className="text-sm text-muted-foreground italic">All genders</span>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Content Types */}
            <Card className="border-border shadow-sm bg-card">
              <CardHeader className="pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg border border-primary/20">
                    <Trophy className="h-5 w-5 text-primary" />
                  </div>
                  <CardTitle className="text-xl font-semibold">Content Strategy</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-3">Content Types</p>
                  <div className="flex flex-wrap gap-2">
                    {campaign.content_types?.map((type) => (
                      <Badge key={type} className="bg-primary/10 text-primary border-primary/30 px-3 py-1">
                        {type}
                      </Badge>
                    )) || (
                      <div className="text-center p-6 text-muted-foreground">
                        <Trophy className="h-8 w-8 mx-auto mb-2 opacity-50" />
                        <p className="text-sm italic">No specific content types defined</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}