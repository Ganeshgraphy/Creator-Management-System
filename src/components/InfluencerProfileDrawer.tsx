import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, ExternalLink, Heart, Copy, Share2, MoreHorizontal, Users, MapPin, TrendingUp, Instagram } from "lucide-react";
import { indianStates } from "@/data/locations";
interface Influencer {
  id: string;
  name: string;
  username: string;
  platform: string;
  followers_count: number;
  gender: string | null;
  location: string | null;
  niche: string[] | null;
  language: string | null;
  bio: string | null;
  engagement_rate?: number | null;
  collaboration_rate?: number | null;
  verified: boolean;
  phone?: string | null;
  email?: string | null;
}
interface InfluencerProfileDrawerProps {
  influencer: Influencer | null;
  open: boolean;
  onClose: () => void;
}
export default function InfluencerProfileDrawer({
  influencer,
  open,
  onClose
}: InfluencerProfileDrawerProps) {
  if (!influencer) return null;
  const formatFollowers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
    return count.toString();
  };
  const getInstagramUrl = (username: string) => {
    const cleanUsername = username.startsWith('@') ? username.slice(1) : username;
    return `https://instagram.com/${cleanUsername}`;
  };
  const getEngagementRating = (rate: number | null | undefined) => {
    if (!rate) return "N/A";
    if (rate > 6) return "Excellent";
    if (rate > 3) return "Good";
    if (rate > 1) return "Average";
    return "Low";
  };
  const getEngagementColor = (rate: number | null | undefined) => {
    if (!rate) return "bg-gray-100 text-gray-600";
    if (rate > 6) return "bg-purple-100 text-purple-800";
    if (rate > 3) return "bg-green-100 text-green-800";
    if (rate > 1) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };
  const formatLocation = (loc: string | null) => {
    if (!loc) return 'Not specified';
    const parts = loc.split(',').map(s => s.trim());
    if (parts.length === 2) {
      const [city, statePart] = parts;
      const stateName = indianStates.find(s => s.id === statePart || s.name === statePart)?.name || statePart;
      return `${city}, ${stateName}`;
    }
    return loc;
  };
  return <Sheet open={open} onOpenChange={o => {
    if (!o) onClose();
  }}>
      <SheetContent side="right" className="w-full sm:w-1/3 sm:max-w-none p-0 overflow-y-auto bg-gradient-to-br from-background via-background to-muted/30">
        <SheetHeader className="sticky top-0 z-10 p-6 border-b bg-background/95 backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-slate-950">
              Influencer Profile
            </SheetTitle>
          </div>
        </SheetHeader>

        <div className="p-6 space-y-8">
          {/* Profile Header - Enhanced */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary-glow/10 to-primary/10 rounded-2xl blur-3xl"></div>
            <div className="relative bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-lg">
              <div className="flex items-start gap-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-200 via-blue-300 to-blue-400 shadow-2xl flex items-center justify-center text-white font-bold text-3xl ">
                    {influencer.name.charAt(0)}
                  </div>
                  {influencer.verified && <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center shadow-lg">
                      <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>}
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <h1 className="text-2xl font-bold text-foreground mb-1">{influencer.name}</h1>
                    <p className="text-lg text-muted-foreground font-medium">@{influencer.username}</p>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary">
                      <Users className="h-4 w-4" />
                      <span className="font-semibold">{formatFollowers(influencer.followers_count)}</span>
                    </div>
                    {influencer.location && <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-muted/50">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground font-medium">{formatLocation(influencer.location)}</span>
                      </div>}
                  </div>
                  
                  {/* Instagram Link Button */}
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm" className="flex items-center gap-2 bg-primary text-white border-0 hover:bg-primary/90 shadow-lg" onClick={() => window.open(getInstagramUrl(influencer.username), '_blank')}>
                      <Instagram className="h-4 w-4 text-white" />
                      <span className="font-medium text-white">View Profile</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Engagement Stats - Enhanced */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-card/60 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center shadow-sm hover:shadow-md transition-shadow">
              <div className="text-2xl font-bold text-foreground mb-1">
                {influencer.engagement_rate ? `${influencer.engagement_rate.toFixed(2)}%` : "N/A"}
              </div>
              <div className="text-sm text-muted-foreground font-medium">Engagement Rate</div>
            </div>
            <div className="bg-card/60 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center shadow-sm hover:shadow-md transition-shadow">
              <div className="text-2xl font-bold text-foreground mb-1">N/A</div>
              <div className="text-sm text-muted-foreground font-medium">Avg. Likes</div>
            </div>
            <div className="bg-card/60 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center shadow-sm hover:shadow-md transition-shadow">
              <div className="text-2xl font-bold text-foreground mb-1">N/A</div>
              <div className="text-sm text-muted-foreground font-medium">Est. Reach</div>
            </div>
            <div className="bg-card/60 backdrop-blur-sm border border-border/30 rounded-xl p-4 text-center shadow-sm hover:shadow-md transition-shadow">
              <div className="text-xl font-bold text-foreground mb-1">
                {influencer.collaboration_rate ? `${new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                maximumFractionDigits: 0
              }).format(influencer.collaboration_rate)}` : "N/A"}
              </div>
              <div className="text-sm text-muted-foreground font-medium">Collaboration Rate</div>
            </div>
          </div>

          {/* Contact Info Section */}
          <div className="bg-card/60 backdrop-blur-sm border border-border/30 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              Contact Information
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/20">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Phone Number</div>
                    <div className="font-semibold text-foreground">{influencer.phone || 'Not provided'}</div>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg border border-border/20">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                    <svg className="w-4 h-4 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-muted-foreground">Email Address</div>
                    <div className="font-semibold text-foreground">{influencer.email || 'Not provided'}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Details - Enhanced */}
          <div className="bg-card/60 backdrop-blur-sm border border-border/30 rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center">
                <Users className="h-4 w-4 text-white" />
              </div>
              Profile Details
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3 bg-muted/30 rounded-lg border border-border/20">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Gender</div>
                  <div className="font-semibold text-foreground capitalize">{influencer.gender || 'Not specified'}</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg border border-border/20">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Language</div>
                  <div className="font-semibold text-foreground capitalize">{influencer.language || 'Not specified'}</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg border border-border/20">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Location</div>
                  <div className="font-semibold text-foreground">{formatLocation(influencer.location)}</div>
                </div>
                <div className="p-3 bg-muted/30 rounded-lg border border-border/20">
                  <div className="text-sm font-medium text-muted-foreground mb-1">Category</div>
                  <div className="font-semibold text-foreground">{influencer.niche || 'Not specified'}</div>
                </div>
              </div>
              {influencer.bio && <div className="p-4 bg-muted/30 rounded-lg border border-border/20">
                  <div className="text-sm font-medium text-muted-foreground mb-2">Bio</div>
                  <p className="text-foreground leading-relaxed">{influencer.bio}</p>
                </div>}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>;
}