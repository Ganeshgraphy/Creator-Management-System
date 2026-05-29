import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Plus, ChevronRight, FileText, Target, DollarSign, Trophy, Users, X } from "lucide-react";
import MultiSelectFilter from "@/components/MultiSelectFilter";

interface CreateCampaignModalProps {
  onCampaignCreated?: () => void;
  trigger?: React.ReactNode;
}

const FOLLOWER_RANGES = [
  { label: "Nano (1K-10K)", min: 1000, max: 10000 },
  { label: "Micro (10K-100K)", min: 10000, max: 100000 },
  { label: "Mid-tier (100K-1M)", min: 100000, max: 1000000 },
  { label: "Macro (1M-10M)", min: 1000000, max: 10000000 },
  { label: "Mega (10M+)", min: 10000000, max: 999999999 }
];

const CONTENT_TYPES = [
  "Reel", "Collaboration Reel", "Story", "Video Story", 
  "Post (Static/Carousel)", "Reshare on Story", "Link in Bio"
];

const AGE_GROUPS = [
  "13-17", "18-24", "25-34", "35-44", "45-54", "55-64", "65+"
];

const PLATFORMS = ["instagram", "youtube"];
const GENDER_OPTIONS = ["male", "female"];

const CATEGORY_OPTIONS = [
  { value: "fashion", label: "Fashion" },
  { value: "beauty", label: "Beauty" },
  { value: "fitness", label: "Fitness" },
  { value: "food", label: "Food" },
  { value: "travel", label: "Travel" },
  { value: "lifestyle", label: "Lifestyle" },
  { value: "tech", label: "Technology" },
  { value: "gaming", label: "Gaming" },
  { value: "sports", label: "Sports" },
  { value: "music", label: "Music" },
  { value: "art", label: "Art & Design" },
  { value: "business", label: "Business" },
  { value: "education", label: "Education" },
  { value: "parenting", label: "Parenting" },
  { value: "comedy", label: "Comedy" },
  { value: "pets", label: "Pets" },
  { value: "automotive", label: "Automotive" },
  { value: "finance", label: "Finance" }
];

export function CreateCampaignModal({ onCampaignCreated, trigger }: CreateCampaignModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Basic Info
    name: "",
    budget: "",
    description: "",
    // Target
    platform: ["instagram"] as string[],
    categories: [] as string[],
    followers_ranges: [] as string[],
    // Goals
    content_types: [] as string[],
    // Audience
    age_groups: [] as string[],
    gender_focus: [] as string[],
    primary_location: "",
    // System
    status: "draft" as const,
    start_date: "",
    end_date: ""
  });
  
  const { user } = useAuth();
  const { toast } = useToast();

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return formData.name.trim() && formData.description.trim() && formData.start_date && formData.end_date;
      case 2:
        return formData.platform.length > 0 && formData.categories.length > 0 && formData.followers_ranges.length > 0;
      case 3:
        return formData.content_types.length > 0;
      case 4:
        return formData.age_groups.length > 0 && formData.gender_focus.length > 0 && formData.primary_location.trim();
      case 5:
        return true;
      default:
        return false;
    }
  };

  const handleSubmit = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('campaigns')
        .insert({
          name: formData.name,
          description: formData.description,
          budget: formData.budget ? parseFloat(formData.budget) : null,
          platform: formData.platform,
          categories: formData.categories,
          followers_range_min: formData.followers_ranges.length > 0 ? Math.min(...formData.followers_ranges.map(r => FOLLOWER_RANGES.find(fr => fr.label === r)?.min || 0)) : null,
          followers_range_max: formData.followers_ranges.length > 0 ? Math.max(...formData.followers_ranges.map(r => FOLLOWER_RANGES.find(fr => fr.label === r)?.max || 0)) : null,
          content_types: formData.content_types,
          age_groups: formData.age_groups,
          gender_focus: formData.gender_focus,
          primary_location: formData.primary_location,
          start_date: formData.start_date || null,
          end_date: formData.end_date || null,
          status: formData.status,
          created_by: user.id,
          currency: 'INR'
        });

      if (error) throw error;

      toast({
        title: "Success!",
        description: "Campaign created successfully.",
      });

      setOpen(false);
      setCurrentStep(1);
      setFormData({
        name: "",
        budget: "",
        description: "",
        platform: ["instagram"],
        categories: [],
        followers_ranges: [],
        content_types: [],
        age_groups: [],
        gender_focus: [],
        primary_location: "",
        status: "draft",
        start_date: "",
        end_date: ""
      });
      onCampaignCreated?.();
    } catch (error) {
      console.error('Error creating campaign:', error);
      toast({
        title: "Error",
        description: "Failed to create campaign. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleArrayToggle = (field: string, value: string) => {
    setFormData(prev => {
      const currentArray = prev[field as keyof typeof prev] as string[];
      return {
        ...prev,
        [field]: currentArray.includes(value)
          ? currentArray.filter((item: string) => item !== value)
          : [...currentArray, value]
      };
    });
  };

  const handleFollowerRangeToggle = (rangeLabel: string) => {
    setFormData(prev => {
      const currentRanges = prev.followers_ranges || [];
      return {
        ...prev,
        followers_ranges: currentRanges.includes(rangeLabel)
          ? currentRanges.filter(item => item !== rangeLabel)
          : [...currentRanges, rangeLabel]
      };
    });
  };

  const removeCategory = (category: string) => {
    setFormData(prev => ({
      ...prev,
      categories: prev.categories.filter(cat => cat !== category)
    }));
  };

  const nextStep = () => {
    if (validateCurrentStep() && currentStep < 5) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <FileText className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Campaign Basics</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Tell us about your campaign in simple terms
              </p>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="name" className="text-sm font-medium">Campaign Title *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Give your campaign a catchy, memorable name"
                  className="mt-1"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_date" className="text-sm font-medium">Start Date *</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => handleInputChange("start_date", e.target.value)}
                    className="mt-1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="end_date" className="text-sm font-medium">End Date *</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => handleInputChange("end_date", e.target.value)}
                    className="mt-1"
                    min={formData.start_date}
                    required
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="budget" className="text-sm font-medium">Campaign Amount (INR)</Label>
                <Input
                  id="budget"
                  type="number"
                  step="0.01"
                  value={formData.budget}
                  onChange={(e) => handleInputChange("budget", e.target.value)}
                  placeholder="₹0.00"
                  className="mt-1"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="description" className="text-sm font-medium">Campaign Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange("description", e.target.value)}
                placeholder="The more details, the better we can help you succeed"
                rows={4}
                className="mt-1"
                required
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Target className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Targeting</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Define your target audience and reach
              </p>
            </div>
            
            <div>
              <Label className="text-sm font-medium">Platform *</Label>
              <div className="flex gap-6 mt-2 p-4 border rounded-lg bg-muted/20">
                {PLATFORMS.map((platform) => (
                  <div key={platform} className="flex items-center space-x-2">
                    <Checkbox
                      id={platform}
                      checked={formData.platform.includes(platform)}
                      onCheckedChange={() => handleArrayToggle("platform", platform)}
                    />
                    <Label htmlFor={platform} className="capitalize cursor-pointer text-sm">{platform}</Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Categories *</Label>
              {formData.categories.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2 mb-3">
                  {formData.categories.map((category) => {
                    const categoryLabel = CATEGORY_OPTIONS.find(opt => opt.value === category)?.label || category;
                    return (
                      <Badge key={category} variant="secondary" className="flex items-center gap-1">
                        {categoryLabel}
                        <X 
                          className="h-3 w-3 cursor-pointer hover:text-destructive" 
                          onClick={() => removeCategory(category)}
                        />
                      </Badge>
                    );
                  })}
                </div>
              )}
              <div>
                <MultiSelectFilter
                  options={CATEGORY_OPTIONS}
                  selected={formData.categories}
                  onChange={(selected) => handleInputChange("categories", selected)}
                  placeholder="Select categories"
                  searchPlaceholder="Search categories..."
                  className="z-50"
                />
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Followers Range *</Label>
              <div className="grid grid-cols-1 gap-2 mt-2 p-4 border rounded-lg bg-muted/20">
                {FOLLOWER_RANGES.map((range) => (
                  <div key={range.label} className="flex items-center space-x-2">
                    <Checkbox
                      id={range.label}
                      checked={formData.followers_ranges.includes(range.label)}
                      onCheckedChange={() => handleFollowerRangeToggle(range.label)}
                    />
                    <Label htmlFor={range.label} className="cursor-pointer text-sm">{range.label}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <DollarSign className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Budget & Goals</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Set your budget and define success metrics
              </p>
            </div>
            

            <div>
              <Label className="text-sm font-medium">Content Types *</Label>
              <div className="grid grid-cols-2 gap-3 mt-2 p-4 border rounded-lg bg-muted/20">
                {CONTENT_TYPES.map((type) => (
                  <div key={type} className="flex items-center space-x-2">
                    <Checkbox
                      id={type}
                      checked={formData.content_types.includes(type)}
                      onCheckedChange={() => handleArrayToggle("content_types", type)}
                    />
                    <Label htmlFor={type} className="text-sm cursor-pointer">{type}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Audience</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Define your target audience demographics
              </p>
            </div>
            
            <div>
              <Label className="text-sm font-medium">Age Groups *</Label>
              <div className="grid grid-cols-4 gap-2 mt-2 p-4 border rounded-lg bg-muted/20">
                {AGE_GROUPS.map((age) => (
                  <div key={age} className="flex items-center space-x-2">
                    <Checkbox
                      id={age}
                      checked={formData.age_groups.includes(age)}
                      onCheckedChange={() => handleArrayToggle("age_groups", age)}
                    />
                    <Label htmlFor={age} className="cursor-pointer text-sm">{age}</Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label>Gender Focus *</Label>
              <div className="flex gap-4 mt-2">
                {GENDER_OPTIONS.map((gender) => (
                  <div key={gender} className="flex items-center space-x-2">
                    <Checkbox
                      id={gender}
                      checked={formData.gender_focus.includes(gender)}
                      onCheckedChange={() => handleArrayToggle("gender_focus", gender)}
                    />
                    <Label htmlFor={gender} className="capitalize">{gender}</Label>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="primary_location">Primary Location *</Label>
              <Input
                id="primary_location"
                value={formData.primary_location}
                onChange={(e) => handleInputChange("primary_location", e.target.value)}
                placeholder="Enter primary location"
                required
              />
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-foreground">Campaign Summary</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Review your campaign details before creating
              </p>
            </div>
            
            <Card className="border-2">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Campaign Overview</CardTitle>
                <CardDescription>Everything looks good? Let's create your campaign!</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <strong>Basic Info:</strong>
                  <p>Title: {formData.name}</p>
                  {formData.budget && <p>Amount: ₹{formData.budget}</p>}
                  <p>Description: {formData.description}</p>
                </div>
                <div>
                  <strong>Target:</strong>
                  <p>Platforms: {formData.platform.join(", ")}</p>
                  <p>Categories: {formData.categories.join(", ")}</p>
                  <p>Followers Ranges: {formData.followers_ranges.join(", ")}</p>
                </div>
                <div>
                  <strong>Goals:</strong>
                  <p>Content Types: {formData.content_types.join(", ")}</p>
                </div>
                <div>
                  <strong>Audience:</strong>
                  <p>Age Groups: {formData.age_groups.join(", ")}</p>
                  <p>Gender Focus: {formData.gender_focus.join(", ")}</p>
                  <p>Primary Location: {formData.primary_location}</p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  const stepTitles = [
    { title: "Basic Info", icon: FileText },
    { title: "Targeting", icon: Target },
    { title: "Budget", icon: DollarSign },
    { title: "Goals", icon: Trophy },
    { title: "Audience", icon: Users }
  ];

  const currentStepData = stepTitles[currentStep - 1];
  const progressPercentage = (currentStep / stepTitles.length) * 100;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Campaign
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[900px] max-h-[85vh] overflow-hidden p-0 flex flex-col z-50">
        <DialogDescription className="sr-only">
          Create a new campaign with detailed targeting and budget information
        </DialogDescription>
        
        {/* Header */}
        <div className="bg-gradient-to-r from-background to-muted p-6 border-b">
          <div className="flex justify-between items-start mb-4">
            <div>
              <DialogTitle className="text-2xl font-bold text-foreground mb-2">
                Create Your Campaign
              </DialogTitle>
              <p className="text-muted-foreground">
                Let's build something amazing together ✨
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-muted-foreground mb-1">Progress</p>
              <div className="flex items-center gap-2">
                <Progress value={progressPercentage} className="w-24 h-2" />
                <span className="text-sm font-medium text-primary">{Math.round(progressPercentage)}%</span>
              </div>
            </div>
          </div>

          {/* Stepper */}
          <div className="flex justify-between items-center relative">
            {/* Progress line */}
            <div className="absolute top-6 left-6 right-6 h-0.5 bg-muted-foreground/20">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${((currentStep - 1) / (stepTitles.length - 1)) * 100}%` }}
              />
            </div>
            
            {stepTitles.map((step, index) => {
              const StepIcon = step.icon;
              const isActive = index + 1 === currentStep;
              const isCompleted = index + 1 < currentStep;
              
              return (
                <div key={index} className="flex flex-col items-center relative z-10">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all ${
                    isActive 
                      ? "bg-primary border-primary text-primary-foreground shadow-lg" 
                      : isCompleted
                      ? "bg-primary border-primary text-primary-foreground"
                      : "bg-background border-muted-foreground/30 text-muted-foreground"
                  }`}>
                    <StepIcon className="h-5 w-5" />
                  </div>
                  <span className={`text-xs font-medium mt-2 ${
                    isActive ? "text-primary" : isCompleted ? "text-primary" : "text-muted-foreground"
                  }`}>
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 min-h-0">
          {renderStepContent()}
        </div>

        {/* Footer */}
        <div className="bg-muted/30 p-6 border-t flex justify-between items-center flex-shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            className="px-6"
          >
            Cancel
          </Button>

          <div className="flex gap-3">
            {currentStep > 1 && (
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                className="px-6"
              >
                Previous
              </Button>
            )}

            {currentStep < 5 ? (
              <Button
                type="button"
                onClick={nextStep}
                disabled={!validateCurrentStep()}
                className="px-6 bg-primary hover:bg-primary/90"
              >
                Next Step
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={handleSubmit}
                disabled={loading || !validateCurrentStep()}
                className="px-6 bg-primary hover:bg-primary/90"
              >
                {loading ? "Creating..." : "Create Campaign"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}