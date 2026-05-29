import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Save, RefreshCw, Trash2 } from "lucide-react";
import LocationSelector from "@/components/LocationSelector";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import MultiSelectFilter from "@/components/MultiSelectFilter";
import { ALL_NICHES } from "@/data/niches";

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
  exclusive?: boolean;
  phone?: string | null;
  email?: string | null;
}

interface EditInfluencerModalProps {
  influencer: Influencer | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function EditInfluencerModal({ 
  influencer, 
  open, 
  onOpenChange, 
  onSuccess 
}: EditInfluencerModalProps) {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    platform: "instagram",
    followers_count: 0,
    gender: "",
    location: "",
    niche: [] as string[],
    language: "",
    bio: "",
    engagement_rate: 0,
    collaboration_rate: 0,
    verified: false,
    exclusive: false,
    phone: "",
    email: ""
  });
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (influencer && open) {
      setFormData({
        name: influencer.name || "",
        username: influencer.username || "",
        platform: influencer.platform || "instagram",
        followers_count: influencer.followers_count || 0,
        gender: influencer.gender || "",
        location: influencer.location || "",
        niche: influencer.niche || [],
        language: influencer.language || "",
        bio: influencer.bio || "",
        engagement_rate: influencer.engagement_rate || 0,
        collaboration_rate: influencer.collaboration_rate || 0,
        verified: influencer.verified || false,
        exclusive: influencer.exclusive || false,
        phone: influencer.phone || "",
        email: influencer.email || ""
      });
    }
  }, [influencer, open]);

  const handleInputChange = (field: string, value: string | number | boolean | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleDelete = async () => {
    if (!influencer) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('influencers')
        .delete()
        .eq('id', influencer.id);

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Influencer has been deleted successfully.",
      });

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('Error deleting influencer:', error);
      toast({
        title: "Error",
        description: "Failed to delete influencer. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const normalizeLocationForSave = (loc: string): string | null => {
    if (!loc) return null;
    const parts = loc.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length >= 2) return `${parts[0]}, ${parts[1]}`;
    if (parts.length === 1) return parts[0];
    return null;
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!influencer) return;

    setLoading(true);

    try {
      console.log('Updating influencer with data:', formData);
      const originalLoc = influencer.location || null;
      const normalizedLoc = normalizeLocationForSave(formData.location || "");
      const locationToSave =
        (formData.location?.trim() || "") === (originalLoc || "").trim()
          ? originalLoc
          : normalizedLoc;

      const { data, error } = await supabase
        .from('influencers')
        .update({
          name: formData.name,
          username: formData.username,
          platform: formData.platform as any,
          followers_count: formData.followers_count,
          gender: formData.gender as any || null,
          location: locationToSave,
          niche: formData.niche.length > 0 ? formData.niche : null,
          language: formData.language || null,
          bio: formData.bio || null,
          engagement_rate: formData.engagement_rate || null,
          collaboration_rate: formData.collaboration_rate || null,
          verified: formData.verified,
          phone: formData.phone || null,
          email: formData.email || null
        })
        .eq('id', influencer.id)
        .select();

      console.log('Update result:', { data, error });
      if (error) throw error;

      toast({
        title: "Success!",
        description: "Influencer profile has been updated successfully.",
      });

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating influencer:', error);
      toast({
        title: "Error",
        description: "Failed to update influencer profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!influencer) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">Edit Influencer Profile</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name" className="text-sm font-medium">Full Name *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="John Doe"
                required
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-username" className="text-sm font-medium">Username/Handle *</Label>
              <Input
                id="edit-username"
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                placeholder="@johndoe"
                required
                className="h-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-platform" className="text-sm font-medium">Platform *</Label>
              <Select value={formData.platform} onValueChange={(value) => handleInputChange('platform', value)}>
                <SelectTrigger className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="youtube">YouTube</SelectItem>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                  <SelectItem value="twitter">Twitter</SelectItem>
                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-followers" className="text-sm font-medium">Followers Count *</Label>
              <Input
                id="edit-followers"
                type="number"
                value={formData.followers_count}
                onChange={(e) => handleInputChange('followers_count', parseInt(e.target.value) || 0)}
                placeholder="10000"
                required
                min="0"
                className="h-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-gender" className="text-sm font-medium">Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                <SelectTrigger className="h-10">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-location" className="text-sm font-medium">Location</Label>
              <LocationSelector
                key={influencer.id}
                value={formData.location}
                onChange={(location) => handleInputChange('location', location)}
                label=""
                placeholder="Select city and state"
              />
            </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-language" className="text-sm font-medium">Language</Label>
                <Select value={formData.language} onValueChange={(value) => handleInputChange('language', value)}>
                  <SelectTrigger className="h-10">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hindi">Hindi</SelectItem>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="bengali">Bengali</SelectItem>
                    <SelectItem value="telugu">Telugu</SelectItem>
                    <SelectItem value="marathi">Marathi</SelectItem>
                    <SelectItem value="tamil">Tamil</SelectItem>
                    <SelectItem value="gujarati">Gujarati</SelectItem>
                    <SelectItem value="urdu">Urdu</SelectItem>
                    <SelectItem value="kannada">Kannada</SelectItem>
                    <SelectItem value="odia">Odia</SelectItem>
                    <SelectItem value="punjabi">Punjabi</SelectItem>
                    <SelectItem value="malayalam">Malayalam</SelectItem>
                    <SelectItem value="assamese">Assamese</SelectItem>
                    <SelectItem value="maithili">Maithili</SelectItem>
                    <SelectItem value="santali">Santali</SelectItem>
                    <SelectItem value="kashmiri">Kashmiri</SelectItem>
                    <SelectItem value="nepali">Nepali</SelectItem>
                    <SelectItem value="sindhi">Sindhi</SelectItem>
                    <SelectItem value="konkani">Konkani</SelectItem>
                    <SelectItem value="dogri">Dogri</SelectItem>
                    <SelectItem value="manipuri">Manipuri</SelectItem>
                    <SelectItem value="bodo">Bodo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-niche" className="text-sm font-medium">
                Niche/Category (Max 2)
              </Label>
              <MultiSelectFilter
                options={ALL_NICHES.map(cat => ({ value: cat, label: cat }))}
                selected={formData.niche}
                onChange={(values) => {
                  if (values.length <= 2) {
                    handleInputChange('niche', values);
                  } else {
                    toast({
                      title: "Limit reached",
                      description: "You can select a maximum of 2 categories.",
                      variant: "destructive"
                    });
                  }
                }}
                placeholder="Select up to 2 categories"
                searchPlaceholder="Search categories..."
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.verified}
                  onChange={(e) => handleInputChange('verified', e.target.checked)}
                  className="rounded"
                />
                Verified Account
              </Label>
              
              <Label className="text-sm font-medium flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  checked={formData.exclusive}
                  onChange={(e) => handleInputChange('exclusive', e.target.checked)}
                  className="rounded"
                />
                <span className="flex items-center gap-1">
                  Exclusive
                </span>
              </Label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-phone" className="text-sm font-medium">Phone Number</Label>
              <Input
                id="edit-phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="+91 98765 43210"
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-email" className="text-sm font-medium">Email Address</Label>
              <Input
                id="edit-email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="influencer@example.com"
                className="h-10"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-engagement" className="text-sm font-medium">Engagement Rate (%)</Label>
              <Input
                id="edit-engagement"
                type="number"
                step="0.01"
                value={formData.engagement_rate}
                onChange={(e) => handleInputChange('engagement_rate', parseFloat(e.target.value) || 0)}
                placeholder="2.5"
                min="0"
                max="100"
                className="h-10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-collaboration" className="text-sm font-medium">Collaboration Rate (₹)</Label>
              <Input
                id="edit-collaboration"
                type="number"
                value={formData.collaboration_rate}
                onChange={(e) => handleInputChange('collaboration_rate', parseFloat(e.target.value) || 0)}
                placeholder="500"
                min="0"
                className="h-10"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-bio" className="text-sm font-medium">Bio/Notes</Label>
            <Textarea
              id="edit-bio"
              value={formData.bio}
              onChange={(e) => handleInputChange('bio', e.target.value)}
              placeholder="Brief description about the influencer..."
              rows={3}
              className="resize-none"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button 
              type="submit" 
              disabled={loading || !formData.name || !formData.username}
              className="flex-1 h-10 text-sm font-medium"
            >
              {loading ? (
                <RefreshCw className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {loading ? 'Updating...' : 'Update Profile'}
            </Button>
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  type="button" 
                  variant="destructive"
                  className="h-10 px-6"
                  disabled={loading}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Influencer</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete this influencer? This action cannot be undone and will remove them from all campaigns.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            
            <Button 
              type="button" 
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-10 px-6"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}