import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { UserPlus, Save, RefreshCw, Upload } from "lucide-react";
import { useNavigate } from "react-router-dom";
import BulkUpload from "@/components/BulkUpload";
import LocationSelector from "@/components/LocationSelector";
import { ALL_NICHES } from "@/data/niches";
import MultiSelectFilter from "@/components/MultiSelectFilter";

interface FormData {
  name: string;
  username: string;
  platform: string;
  followers_count: number;
  gender: string;
  location: string;
  niche: string[] | string;
  language: string;
  bio: string;
  engagement_rate: number;
  collaboration_rate: number;
  verified: boolean;
  exclusive: boolean;
  phone: string;
  email: string;
}

export default function AddProfile() {
  const [formData, setFormData] = useState<FormData>({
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
  const navigate = useNavigate();

  const handleInputChange = (field: keyof FormData, value: string | number | boolean | string[]) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('influencers')
        .insert({
          name: formData.name,
          username: formData.username,
          platform: formData.platform as any,
          followers_count: formData.followers_count,
          gender: formData.gender as any || null,
          location: formData.location || null,
          niche: Array.isArray(formData.niche) && formData.niche.length > 0 ? formData.niche : null,
          language: formData.language || null,
          bio: formData.bio || null,
          engagement_rate: formData.engagement_rate || null,
          collaboration_rate: formData.collaboration_rate || null,
          verified: formData.verified,
          phone: formData.phone || null,
          email: formData.email || null
        });

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Influencer profile has been added successfully.",
      });

      // Reset form
      setFormData({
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

      // Navigate to dashboard after a short delay
      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.error('Error adding influencer:', error);
      toast({
        title: "Error",
        description: "Failed to add influencer profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center mx-auto mb-4">
          <UserPlus className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-foreground">Add New Influencer</h1>
        <p className="text-muted-foreground mt-2">Create a new influencer profile to expand your network</p>
      </div>

      <Tabs defaultValue="single" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="single" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Single Profile
          </TabsTrigger>
          <TabsTrigger value="bulk" className="flex items-center gap-2">
            <Upload className="h-4 w-4" />
            Bulk Upload
          </TabsTrigger>
        </TabsList>

        <TabsContent value="single">
          <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="text-xl">Profile Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">Full Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="John Doe"
                  required
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="username" className="text-sm font-medium">Username/Handle *</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => handleInputChange('username', e.target.value)}
                  placeholder="@johndoe"
                  required
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="platform" className="text-sm font-medium">Platform *</Label>
                <Select value={formData.platform} onValueChange={(value) => handleInputChange('platform', value)}>
                  <SelectTrigger className="h-11">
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
                <Label htmlFor="followers" className="text-sm font-medium">Followers Count *</Label>
                <Input
                  id="followers"
                  type="number"
                  value={formData.followers_count}
                  onChange={(e) => handleInputChange('followers_count', parseInt(e.target.value) || 0)}
                  placeholder="10000"
                  required
                  min="0"
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="gender" className="text-sm font-medium">Gender</Label>
                <Select value={formData.gender} onValueChange={(value) => handleInputChange('gender', value)}>
                  <SelectTrigger className="h-11">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <LocationSelector
                  value={formData.location}
                  onChange={(location) => handleInputChange('location', location)}
                  label="Location"
                  placeholder="Select city and state"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="language" className="text-sm font-medium">Language</Label>
                <Select value={formData.language} onValueChange={(value) => handleInputChange('language', value)}>
                  <SelectTrigger className="h-11">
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
              
              <div className="space-y-2">
                <Label htmlFor="niche" className="text-sm font-medium">Niche/Category (Max 2)</Label>
                <MultiSelectFilter
                  options={ALL_NICHES.map(cat => ({ value: cat, label: cat }))}
                  selected={Array.isArray(formData.niche) ? formData.niche : []}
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
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="influencer@example.com"
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="engagement_rate" className="text-sm font-medium">Engagement Rate (%)</Label>
                <Input
                  id="engagement_rate"
                  type="number"
                  step="0.01"
                  value={formData.engagement_rate}
                  onChange={(e) => handleInputChange('engagement_rate', parseFloat(e.target.value) || 0)}
                  placeholder="2.5"
                  min="0"
                  max="100"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="collaboration_rate" className="text-sm font-medium">Collaboration Rate (₹)</Label>
                <Input
                  id="collaboration_rate"
                  type="number"
                  value={formData.collaboration_rate}
                  onChange={(e) => handleInputChange('collaboration_rate', parseFloat(e.target.value) || 0)}
                  placeholder="500"
                  min="0"
                  className="h-11"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium flex items-center gap-2">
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

            <div className="space-y-2">
              <Label htmlFor="bio" className="text-sm font-medium">Bio/Notes</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                placeholder="Brief description about the influencer..."
                rows={4}
                className="resize-none"
              />
            </div>

            <div className="flex gap-4 pt-6">
              <Button 
                type="submit" 
                disabled={loading || !formData.name || !formData.username}
                className="flex-1 h-12 text-base font-medium"
              >
                {loading ? (
                  <RefreshCw className="h-5 w-5 animate-spin mr-2" />
                ) : (
                  <Save className="h-5 w-5 mr-2" />
                )}
                {loading ? 'Adding...' : 'Add Influencer'}
              </Button>
              
              <Button 
                type="button" 
                variant="outline"
                onClick={() => navigate('/')}
                className="h-12 px-8"
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
        </TabsContent>

        <TabsContent value="bulk">
          <BulkUpload />
        </TabsContent>
      </Tabs>
    </div>
  );
}