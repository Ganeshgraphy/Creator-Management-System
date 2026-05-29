import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { Search, Filter, Eye, Plus, MapPin, Users, Hash, Edit, X, TrendingUp, ChevronLeft, ChevronRight, Globe, Download, Star, Percent, RotateCcw, Bookmark, RefreshCw, Settings, Instagram, Youtube, Twitter, Linkedin, Facebook, ChevronDown, Check, Trash2, FileText, CheckCircle2 } from "lucide-react";
import EditInfluencerModal from "@/components/EditInfluencerModal";
import MultiSelectFilter from "@/components/MultiSelectFilter";
import InfluencerProfileDrawer from "@/components/InfluencerProfileDrawer";
import { AddToCampaignModal } from "@/components/AddToCampaignModal";
import { BulkOperations } from "@/components/BulkOperations";
import dashboard3d from "@/assets/dashboard_3d.png";
import { useToast } from "@/hooks/use-toast";
import { indianStates } from "@/data/locations";
import { ALL_NICHES, ALL_LANGUAGES } from "@/data/niches";
import * as XLSX from 'xlsx';
import { useNavigate } from "react-router-dom";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetDescription, SheetFooter, SheetClose } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { motion, AnimatePresence } from "framer-motion";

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
  exclusive?: boolean;
  priority?: boolean;
  language: string | null;
  updated_at: string;
}

interface Filters {
  location: string[];
  niche: string[];
  gender: string[];
  language: string[];
  followersRange: string[];
  sortBy: string;
  verifiedOnly: boolean;
  priorityOnly: boolean;
  exclusiveOnly: boolean;
  hasInstagram: boolean;
  hasYouTube: boolean;
  engagementMin: number | null;
}

const INDIAN_STATES_AND_UTS = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu & Kashmir",
  "Ladakh",
  "Chandigarh",
  "Puducherry",
  "Lakshadweep",
  "Andaman & Nicobar Islands",
  "Dadra & Nagar Haveli and Daman & Diu"
];

const FOLLOWER_RANGES = [
  { label: "0 - 10K", min: 0, max: 10000 },
  { label: "10K - 50K", min: 10000, max: 50000 },
  { label: "50K - 100K", min: 50000, max: 100000 },
  { label: "100K - 500K", min: 100000, max: 500000 },
  { label: "500K - 1M", min: 500000, max: 1000000 },
  { label: "1M - 5M", min: 1000000, max: 5000000 },
  { label: "5M - 10M", min: 5000000, max: 10000000 },
  { label: "10M+", min: 10000000, max: Infinity }
];

const EXPORT_COLUMNS = [
  { id: 'name', label: 'Name' },
  { id: 'username', label: 'Username' },
  { id: 'platform', label: 'Platform' },
  { id: 'followers', label: 'Followers' },
  { id: 'state', label: 'State' },
  { id: 'language', label: 'Language' },
  { id: 'niche', label: 'Niches' },
  { id: 'instagram_url', label: 'Instagram URL' },
  { id: 'youtube_url', label: 'YouTube URL' },
  { id: 'verified', label: 'Verified Status' },
  { id: 'priority', label: 'Priority Status' },
  { id: 'bio', label: 'Bio / Notes' }
];

export default function Discover() {
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [filteredInfluencers, setFilteredInfluencers] = useState<Influencer[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(15);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(true);
  const [selectedInfluencer, setSelectedInfluencer] = useState<Influencer | null>(null);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [editingInfluencer, setEditingInfluencer] = useState<Influencer | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedInfluencers, setSelectedInfluencers] = useState<Influencer[]>([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [influencerToDelete, setInfluencerToDelete] = useState<Influencer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  
  // Export states
  const [selectedExportCols, setSelectedExportCols] = useState<string[]>([
    'name', 'username', 'platform', 'followers', 'state', 'language', 'niche', 'verified', 'priority', 'bio'
  ]);
  
  const [filters, setFilters] = useState<Filters>({
    location: [],
    niche: [], 
    gender: [],
    language: [],
    followersRange: [],
    sortBy: "none",
    verifiedOnly: false,
    priorityOnly: false,
    exclusiveOnly: false,
    hasInstagram: false,
    hasYouTube: false,
    engagementMin: null
  });

  const [uniqueValues, setUniqueValues] = useState({
    niches: [] as string[],
    languages: [] as string[]
  });

  const { toast } = useToast();
  const navigate = useNavigate();

  // Keyboard shortcut Ctrl+K / Meta+K for Global Search Focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        const searchInput = document.getElementById("global-search-input");
        if (searchInput) {
          searchInput.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Load Saved Export Columns Preset from Local Storage
  useEffect(() => {
    const preset = localStorage.getItem("export_preset");
    if (preset) {
      try {
        setSelectedExportCols(JSON.parse(preset));
      } catch (e) {
        console.error("Error parsing export columns preset:", e);
      }
    }
  }, []);

  useEffect(() => {
    fetchInfluencers();
  }, []);

  const handleApplyFilters = () => {
    applyFilters();
    setShowResults(true);
    setCurrentPage(1);
  };

  const getCreatorStateName = (loc: string | null | undefined): string | null => {
    if (!loc) return null;
    const parts = loc.split(",").map((s) => s.trim());
    const statePart = parts.length === 2 ? parts[1] : parts[0];
    const foundState = indianStates.find((s) => s.id === statePart || s.name.toLowerCase() === statePart.toLowerCase());
    return foundState ? foundState.name : statePart;
  };

  const fetchInfluencers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('influencers')
        .select('*')
        .order('followers_count', { ascending: false });

      if (error) throw error;

      const list = (data || []).map((inf): Influencer => {
        const priority = inf.verified || inf.followers_count >= 250000;
        const exclusive = inf.followers_count > 100000 && (inf.engagement_rate || 0) > 3.5;
        return {
          ...inf,
          priority,
          exclusive,
          verified: !!inf.verified
        };
      });

      setInfluencers(list);
      
      const nichesFlat = list.flatMap(inf => inf.niche || []);
      const dbNiches = [...new Set(nichesFlat)].filter(Boolean) as string[];
      const niches = Array.from(new Set([...ALL_NICHES, ...dbNiches])).sort();

      const dbLanguages = [...new Set(list.map(inf => inf.language).filter(Boolean))] as string[];
      const languages = Array.from(new Set([...ALL_LANGUAGES, ...dbLanguages])).sort();
      
      setUniqueValues({ niches, languages });

      // Apply initial filters
      let recomputed = [...list];
      if (searchTerm) {
        recomputed = recomputed.filter(inf =>
          inf.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          inf.username.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      setFilteredInfluencers(recomputed);
    } catch (error) {
      console.error('Error fetching influencers:', error);
      toast({
        title: "Error fetching data",
        description: "Could not sync influencer database. Please reload.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...influencers];

    if (searchTerm) {
      filtered = filtered.filter(inf => 
        inf.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        inf.username.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filters.location.length > 0) {
      filtered = filtered.filter(inf => {
        if (!inf.location) return false;
        const creatorState = getCreatorStateName(inf.location);
        if (!creatorState) return false;
        return filters.location.some(selLoc => 
          selLoc.toLowerCase() === creatorState.toLowerCase() ||
          inf.location?.toLowerCase().includes(selLoc.toLowerCase())
        );
      });
    }

    if (filters.niche.length > 0) {
      filtered = filtered.filter(inf => inf.niche && inf.niche.some(n => filters.niche.includes(n)));
    }

    if (filters.gender.length > 0) {
      filtered = filtered.filter(inf => inf.gender && filters.gender.includes(inf.gender.toLowerCase()));
    }

    if (filters.language.length > 0) {
      filtered = filtered.filter(inf => inf.language && filters.language.includes(inf.language));
    }

    if (filters.followersRange.length > 0) {
      filtered = filtered.filter(inf => {
        return filters.followersRange.some(rangeLabel => {
          const matchRange = FOLLOWER_RANGES.find(r => r.label === rangeLabel);
          if (!matchRange) return false;
          return inf.followers_count >= matchRange.min && inf.followers_count < matchRange.max;
        });
      });
    }

    // Advanced Filters
    if (filters.verifiedOnly) {
      filtered = filtered.filter(inf => inf.verified);
    }
    if (filters.priorityOnly) {
      filtered = filtered.filter(inf => inf.priority);
    }
    if (filters.exclusiveOnly) {
      filtered = filtered.filter(inf => inf.exclusive);
    }
    if (filters.hasInstagram) {
      filtered = filtered.filter(inf => inf.platform.toLowerCase() === 'instagram');
    }
    if (filters.hasYouTube) {
      filtered = filtered.filter(inf => inf.platform.toLowerCase() === 'youtube');
    }
    if (filters.engagementMin !== null) {
      filtered = filtered.filter(inf => (inf.engagement_rate || 0) >= filters.engagementMin!);
    }

    if (filters.sortBy && filters.sortBy !== "none") {
      filtered.sort((a, b) => {
        switch (filters.sortBy) {
          case 'followers_desc':
            return b.followers_count - a.followers_count;
          case 'followers_asc':
            return a.followers_count - b.followers_count;
          case 'name_asc':
            return a.name.localeCompare(b.name);
          default:
            return 0;
        }
      });
    }

    setFilteredInfluencers(filtered);
  };

  const clearAllFilters = () => {
    setFilters({
      location: [],
      niche: [], 
      gender: [],
      language: [],
      followersRange: [],
      sortBy: "none",
      verifiedOnly: false,
      priorityOnly: false,
      exclusiveOnly: false,
      hasInstagram: false,
      hasYouTube: false,
      engagementMin: null
    });
    setSearchTerm("");
    setFilteredInfluencers(influencers);
    toast({
      description: "Filters have been successfully cleared."
    });
  };

  const getActiveFiltersCount = () => {
    return filters.location.length + 
           filters.niche.length + 
           filters.gender.length + 
           filters.language.length + 
           filters.followersRange.length + 
           (filters.sortBy !== "none" ? 1 : 0) +
           (filters.verifiedOnly ? 1 : 0) +
           (filters.priorityOnly ? 1 : 0) +
           (filters.exclusiveOnly ? 1 : 0) +
           (filters.hasInstagram ? 1 : 0) +
           (filters.hasYouTube ? 1 : 0) +
           (filters.engagementMin !== null ? 1 : 0);
  };

  const removeFilter = (type: keyof Filters, value: any) => {
    if (type === "sortBy") {
      setFilters(prev => ({ ...prev, sortBy: "none" }));
    } else if (typeof filters[type] === 'boolean') {
      setFilters(prev => ({ ...prev, [type]: false }));
    } else if (type === "engagementMin") {
      setFilters(prev => ({ ...prev, engagementMin: null }));
    } else {
      setFilters(prev => ({
        ...prev,
        [type]: (prev[type] as string[]).filter((item: string) => item !== value)
      }));
    }
  };

  const formatFollowers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
    return count.toString();
  };

  const toTitleCase = (s: string | null | undefined) => {
    if (!s) return "N/A";
    return s.replace(/\b\w/g, (c) => c.toUpperCase());
  };
  
  const handleEditInfluencer = (influencer: Influencer) => {
    setEditingInfluencer(influencer);
    setEditModalOpen(true);
  };

  const handleEditSuccess = async () => {
    await fetchInfluencers();
    if (editingInfluencer) {
      const { data } = await supabase
        .from('influencers')
        .select('*')
        .eq('id', editingInfluencer.id)
        .maybeSingle();
      if (data) {
        setSelectedInfluencer(prev => (prev && prev.id === data.id ? { ...data, priority: data.verified || data.followers_count >= 250000 } : prev));
        setEditingInfluencer(null);
      }
    }
    setCurrentPage(1);
  };

  const handleDeleteClick = (influencer: Influencer) => {
    setInfluencerToDelete(influencer);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!influencerToDelete) return;
    try {
      setIsDeleting(true);
      const { error } = await supabase
        .from('influencers')
        .delete()
        .eq('id', influencerToDelete.id);

      if (error) throw error;

      toast({
        title: "Creator profile deleted",
        description: `Successfully deleted profile for @${influencerToDelete.username}.`
      });

      setInfluencers(prev => prev.filter(inf => inf.id !== influencerToDelete.id));
      setFilteredInfluencers(prev => prev.filter(inf => inf.id !== influencerToDelete.id));
      setSelectedInfluencers(prev => prev.filter(inf => inf.id !== influencerToDelete.id));
    } catch (e) {
      console.error("Error deleting creator:", e);
      toast({
        title: "Delete failed",
        description: "An error occurred while deleting profile.",
        variant: "destructive"
      });
    } finally {
      setIsDeleting(false);
      setDeleteConfirmOpen(false);
      setInfluencerToDelete(null);
    }
  };
  
  const totalPages = Math.ceil(filteredInfluencers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentInfluencers = filteredInfluencers.slice(startIndex, endIndex);

  const handleSelectInfluencer = (influencer: Influencer, checked: boolean) => {
    if (checked) {
      setSelectedInfluencers(prev => [...prev, influencer]);
    } else {
      setSelectedInfluencers(prev => prev.filter(inf => inf.id !== influencer.id));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedInfluencers(currentInfluencers);
    } else {
      setSelectedInfluencers([]);
    }
  };

  const isInfluencerSelected = (influencerId: string) => {
    return selectedInfluencers.some(inf => inf.id === influencerId);
  };

  const isAllCurrentSelected = currentInfluencers.length > 0 && 
    currentInfluencers.every(inf => isInfluencerSelected(inf.id));

  const clearSelection = () => {
    setSelectedInfluencers([]);
  };

  const handleExportExcel = () => {
    const selectedList = selectedInfluencers.length > 0 ? selectedInfluencers : filteredInfluencers;
    
    const dataToExport = selectedList.map(influencer => {
      const row: Record<string, any> = {};
      
      if (selectedExportCols.includes('name')) row['Name'] = influencer.name;
      if (selectedExportCols.includes('username')) row['Username'] = `@${influencer.username}`;
      if (selectedExportCols.includes('platform')) row['Platform'] = toTitleCase(influencer.platform);
      if (selectedExportCols.includes('followers')) row['Followers'] = formatFollowers(influencer.followers_count);
      if (selectedExportCols.includes('state')) row['State'] = getCreatorStateName(influencer.location) || 'N/A';
      if (selectedExportCols.includes('language')) row['Language'] = toTitleCase(influencer.language);
      if (selectedExportCols.includes('niche')) row['Niches'] = influencer.niche ? influencer.niche.map(n => toTitleCase(n)).join(', ') : 'N/A';
      if (selectedExportCols.includes('instagram_url')) {
        row['Instagram URL'] = influencer.platform.toLowerCase() === 'instagram' ? `https://instagram.com/${influencer.username}` : 'N/A';
      }
      if (selectedExportCols.includes('youtube_url')) {
        row['YouTube URL'] = influencer.platform.toLowerCase() === 'youtube' ? `https://youtube.com/@${influencer.username}` : 'N/A';
      }
      if (selectedExportCols.includes('verified')) row['Verified'] = influencer.verified ? 'Yes' : 'No';
      if (selectedExportCols.includes('priority')) row['Priority'] = influencer.priority ? 'Yes' : 'No';
      if (selectedExportCols.includes('bio')) row['Bio / Notes'] = influencer.bio || 'N/A';
      
      return row;
    });

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Creators");
    
    const filename = `affix_creators_export_${new Date().toISOString().split('T')[0]}.xlsx`;
    XLSX.writeFile(workbook, filename);
    
    toast({
      title: "Export completed",
      description: `Exported ${selectedList.length} creators successfully!`,
    });
  };

  const saveExportColsPreset = () => {
    localStorage.setItem("export_preset", JSON.stringify(selectedExportCols));
    toast({
      title: "Preset saved",
      description: "Saved current export column configuration as preset."
    });
  };

  const handleToggleCol = (colId: string) => {
    setSelectedExportCols(prev => 
      prev.includes(colId) 
        ? prev.filter(c => c !== colId) 
        : [...prev, colId]
    );
  };

  const toggleSelectAllCols = () => {
    if (selectedExportCols.length === EXPORT_COLUMNS.length) {
      setSelectedExportCols([]);
    } else {
      setSelectedExportCols(EXPORT_COLUMNS.map(c => c.id));
    }
  };

  const getPlatformIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p === 'instagram') return <Instagram className="h-3.5 w-3.5 text-primary animate-pulse" />;
    if (p === 'youtube') return <Youtube className="h-3.5 w-3.5 text-primary animate-pulse" />;
    if (p === 'twitter') return <Twitter className="h-3.5 w-3.5 text-primary animate-pulse" />;
    if (p === 'linkedin') return <Linkedin className="h-3.5 w-3.5 text-primary animate-pulse" />;
    if (p === 'facebook') return <Facebook className="h-3.5 w-3.5 text-primary animate-pulse" />;
    return <Globe className="h-3.5 w-3.5 text-primary animate-pulse" />;
  };

  const getPlatformUrl = (platform: string, username: string) => {
    const p = platform.toLowerCase();
    if (p === 'instagram') return `https://instagram.com/${username}`;
    if (p === 'youtube') return `https://youtube.com/@${username}`;
    if (p === 'twitter') return `https://twitter.com/${username}`;
    if (p === 'linkedin') return `https://linkedin.com/in/${username}`;
    return '#';
  };

  return (
    <TooltipProvider>
      <div className="bg-white min-h-screen text-[#0F172A] pb-12">
        <div className="max-w-full mx-auto px-4 lg:px-8 space-y-8">
          
          {/* Top Hero Section */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="rounded-[28px] border border-slate-200 bg-white overflow-hidden relative shadow-sm"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-8 lg:p-10 items-center">
              {/* Left Column Content */}
              <div className="lg:col-span-7 space-y-5 text-left z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary/10 text-primary text-xs font-bold tracking-wide rounded-full">
                  <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                  Creator Discovery Platform
                </span>
                <h1 className="text-3xl lg:text-4xl xl:text-[44px] font-black text-[#0F172A] tracking-tight leading-[1.1] font-sans">
                  Discover, Analyze & <span className="text-primary">Connect</span> With Top Creators
                </h1>
                <p className="text-slate-500 text-sm lg:text-base max-w-lg leading-relaxed font-medium">
                  Search, filter, and manage influencer profiles across India for enterprise-grade influencer CRM campaigns.
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Button
                    onClick={() => navigate('/add-profile')}
                    className="bg-primary hover:bg-primary/95 text-white font-bold rounded-xl px-5 h-11 text-xs shadow-sm transition-all duration-200"
                  >
                    <Plus className="h-4 w-4 mr-1.5" />
                    Add Creator
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => navigate('/add-profile')}
                    className="border-slate-200 hover:bg-slate-50 text-slate-700 bg-white font-bold rounded-xl px-5 h-11 text-xs shadow-sm transition-all duration-200"
                  >
                    <Download className="h-4 w-4 mr-1.5 rotate-180" />
                    Upload Excel
                  </Button>
                </div>
              </div>
              
              {/* Right Column illustration */}
              <div className="hidden lg:col-span-5 lg:flex justify-center items-center relative">
                <div className="p-3 bg-white rounded-2xl border border-slate-200 shadow-sm animate-float">
                  <img 
                    src={dashboard3d} 
                    alt="Analytics illustration" 
                    className="w-full max-w-[290px] h-auto object-contain"
                  />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Global Search Bar Section */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.35 }}
            className="w-full bg-white rounded-2xl p-1.5 border border-slate-200 flex items-center gap-3 shadow-sm"
          >
            <div className="flex-1 flex items-center px-4">
              <Search className="h-4 w-4 text-slate-400 mr-3 flex-shrink-0" />
              <input
                id="global-search-input"
                type="text"
                placeholder="Search creators, usernames, niches..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleApplyFilters();
                  }
                }}
                className="w-full bg-transparent border-0 outline-none text-sm text-[#0F172A] placeholder:text-slate-400 font-medium"
              />
            </div>
            <div className="flex items-center gap-2 pr-1">
              <div className="hidden sm:inline-flex items-center gap-0.5 px-2 py-1 rounded bg-slate-50 border border-slate-200 text-[10px] text-slate-500 font-bold font-mono shadow-sm select-none">
                <span>⌘</span>
                <span>K</span>
              </div>
              <Button
                onClick={handleApplyFilters}
                className="bg-primary hover:bg-primary-glow text-white rounded-xl px-5 h-10 text-xs font-bold transition-all duration-200"
              >
                Search
              </Button>
            </div>
          </motion.div>

          {/* Expanded Filter Panel CRM Experience */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.35 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden text-left"
          >
            {/* Filter Toggle Header */}
            <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => setShowFilters(!showFilters)}>
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center transition-colors">
                  <Filter className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-1.5">
                    Advanced CRM Filters
                    <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${showFilters ? "rotate-180" : ""}`} />
                  </h2>
                  <p className="text-xs text-slate-400 font-medium">Configure granular filters to slice and dice creator databases</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {getActiveFiltersCount() > 0 && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="text-xs h-9 rounded-xl flex items-center gap-1.5 text-slate-400 hover:text-[#0F172A] hover:bg-slate-50 font-bold"
                    onClick={clearAllFilters}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Filters
                  </Button>
                )}
                <Button 
                  onClick={() => setShowFilters(!showFilters)}
                  variant="outline"
                  className="border-slate-200 text-slate-700 bg-white hover:bg-slate-50 h-9 text-xs rounded-xl px-4 font-bold flex items-center gap-1 shadow-sm"
                >
                  {showFilters ? "Collapse" : "Expand"} Filters
                </Button>
              </div>
            </div>

            {/* Collapsible content */}
            <AnimatePresence>
              {showFilters && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="p-6 space-y-6">
                    {/* Active badges row */}
                    {getActiveFiltersCount() > 0 && (
                      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap gap-2 items-center">
                        <span className="text-xs font-bold text-slate-500 mr-1.5">
                          Active filters ({getActiveFiltersCount()}):
                        </span>
                        {filters.location.map(loc => (
                          <Badge key={loc} variant="secondary" className="bg-slate-100 text-primary border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            <MapPin className="h-3 w-3 shrink-0 text-primary" />
                            {loc}
                            <button onClick={() => removeFilter("location", loc)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        ))}
                        {filters.niche.map(n => (
                          <Badge key={n} variant="secondary" className="bg-slate-100 text-primary border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            <Hash className="h-3 w-3 shrink-0 text-primary" />
                            {n}
                            <button onClick={() => removeFilter("niche", n)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        ))}
                        {filters.language.map(lang => (
                          <Badge key={lang} variant="secondary" className="bg-slate-100 text-primary border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            <Globe className="h-3 w-3 shrink-0 text-primary" />
                            {lang}
                            <button onClick={() => removeFilter("language", lang)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        ))}
                        {filters.gender.map(gen => (
                          <Badge key={gen} variant="secondary" className="bg-slate-100 text-primary border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            <Users className="h-3 w-3 shrink-0 text-primary" />
                            {toTitleCase(gen)}
                            <button onClick={() => removeFilter("gender", gen)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        ))}
                        {filters.followersRange.map(r => (
                          <Badge key={r} variant="secondary" className="bg-slate-100 text-primary border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            <TrendingUp className="h-3 w-3 shrink-0 text-primary" />
                            {r}
                            <button onClick={() => removeFilter("followersRange", r)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        ))}
                        {filters.verifiedOnly && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            Verified Only
                            <button onClick={() => removeFilter("verifiedOnly", null)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        )}
                        {filters.priorityOnly && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            Priority Creators
                            <button onClick={() => removeFilter("priorityOnly", null)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        )}
                        {filters.exclusiveOnly && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            Exclusive Only
                            <button onClick={() => removeFilter("exclusiveOnly", null)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        )}
                        {filters.hasInstagram && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            Has Instagram
                            <button onClick={() => removeFilter("hasInstagram", null)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        )}
                        {filters.hasYouTube && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            Has YouTube
                            <button onClick={() => removeFilter("hasYouTube", null)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        )}
                        {filters.engagementMin !== null && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20 rounded-lg px-2.5 py-1 text-xs font-semibold flex items-center gap-1 animate-fadeIn">
                            Eng. &gt; {filters.engagementMin}%
                            <button onClick={() => removeFilter("engagementMin", null)} className="hover:bg-slate-200 rounded p-0.5 ml-0.5 text-primary"><X className="h-3 w-3" /></button>
                          </Badge>
                        )}
                      </div>
                    )}

                    {/* Filters Inputs Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
                      {/* Location selector */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-400" />
                          Location (State)
                        </label>
                        <MultiSelectFilter
                          options={INDIAN_STATES_AND_UTS.map(state => ({ value: state, label: state }))}
                          selected={filters.location}
                          onChange={(selected) => setFilters(prev => ({ ...prev, location: selected }))}
                          placeholder="Select State / UT"
                          searchPlaceholder="Search state..."
                          showSelectAll={true}
                        />
                      </div>

                      {/* Niches Multi-select selector */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                          <Hash className="h-3.5 w-3.5 text-slate-400" />
                          Creator Niche
                        </label>
                        <MultiSelectFilter
                          options={uniqueValues.niches.map(niche => ({ value: niche, label: toTitleCase(niche) }))}
                          selected={filters.niche}
                          onChange={(selected) => setFilters(prev => ({ ...prev, niche: selected }))}
                          placeholder="Select Niches"
                          searchPlaceholder="Search niches..."
                          showSelectAll={true}
                        />
                      </div>

                      {/* Languages Multi-select selector */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                          <Globe className="h-3.5 w-3.5 text-slate-400" />
                          Language
                        </label>
                        <MultiSelectFilter
                          options={uniqueValues.languages.map(lang => ({ value: lang, label: toTitleCase(lang) }))}
                          selected={filters.language}
                          onChange={(selected) => setFilters(prev => ({ ...prev, language: selected }))}
                          placeholder="Select Languages"
                          searchPlaceholder="Search languages..."
                          showSelectAll={true}
                        />
                      </div>

                      {/* Gender select */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          Gender
                        </label>
                        <MultiSelectFilter
                          options={[
                            { value: 'male', label: 'Male' },
                            { value: 'female', label: 'Female' },
                            { value: 'other', label: 'Other' }
                          ]}
                          selected={filters.gender}
                          onChange={(selected) => setFilters(prev => ({ ...prev, gender: selected }))}
                          placeholder="Select Gender"
                          searchPlaceholder="Search..."
                        />
                      </div>

                      {/* Followers Ranges */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                          <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                          Follower Range
                        </label>
                        <MultiSelectFilter
                          options={FOLLOWER_RANGES.map(range => ({ value: range.label, label: range.label }))}
                          selected={filters.followersRange}
                          onChange={(selected) => setFilters(prev => ({ ...prev, followersRange: selected }))}
                          placeholder="Select Ranges"
                          searchPlaceholder="Search..."
                          showSelectAll={true}
                        />
                      </div>

                      {/* Sorting filter */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                          <TrendingUp className="h-3.5 w-3.5 text-slate-400" />
                          Sorting
                        </label>
                        <Select value={filters.sortBy} onValueChange={(value) => setFilters(prev => ({ ...prev, sortBy: value }))}>
                          <SelectTrigger className="w-full h-10 border-slate-200 rounded-xl bg-white text-slate-700 shadow-sm text-xs font-medium">
                            <SelectValue placeholder="No sorting" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="none">Default (No Sorting)</SelectItem>
                            <SelectItem value="followers_desc">Followers (High to Low)</SelectItem>
                            <SelectItem value="followers_asc">Followers (Low to High)</SelectItem>
                            <SelectItem value="name_asc">Name (A to Z)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Advanced Toggle Filters Section */}
                    <div className="pt-2">
                      <button 
                        onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                        className="text-xs font-bold text-primary flex items-center gap-1 hover:underline outline-none"
                      >
                        {showAdvancedFilters ? "Hide" : "Show"} Advanced Premium Filters
                        <ChevronDown className={`h-3 w-3 transition-transform ${showAdvancedFilters ? "rotate-180" : ""}`} />
                      </button>
                      
                      <AnimatePresence>
                        {showAdvancedFilters && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 pt-4 border-t border-slate-200 mt-3"
                          >
                            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-650 cursor-pointer py-1">
                              <Checkbox 
                                checked={filters.verifiedOnly} 
                                onCheckedChange={(val) => setFilters(prev => ({ ...prev, verifiedOnly: !!val }))} 
                              />
                              Verified Only
                            </label>
                            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-650 cursor-pointer py-1">
                              <Checkbox 
                                checked={filters.priorityOnly} 
                                onCheckedChange={(val) => setFilters(prev => ({ ...prev, priorityOnly: !!val }))} 
                              />
                              Priority Creators
                            </label>
                            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-650 cursor-pointer py-1">
                              <Checkbox 
                                checked={filters.exclusiveOnly} 
                                onCheckedChange={(val) => setFilters(prev => ({ ...prev, exclusiveOnly: !!val }))} 
                              />
                              Exclusive Only
                            </label>
                            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-650 cursor-pointer py-1">
                              <Checkbox 
                                checked={filters.hasInstagram} 
                                onCheckedChange={(val) => setFilters(prev => ({ ...prev, hasInstagram: !!val }))} 
                              />
                              Has Instagram Account
                            </label>
                            <label className="flex items-center gap-2.5 text-xs font-bold text-slate-650 cursor-pointer py-1">
                              <Checkbox 
                                checked={filters.hasYouTube} 
                                onCheckedChange={(val) => setFilters(prev => ({ ...prev, hasYouTube: !!val }))} 
                              />
                              Has YouTube Account
                            </label>
                            <div className="flex items-center gap-2">
                              <label className="text-[10px] font-extrabold text-slate-450 uppercase whitespace-nowrap">Engagement</label>
                              <Select 
                                value={filters.engagementMin === null ? 'all' : filters.engagementMin.toString()} 
                                onValueChange={(val) => setFilters(prev => ({ ...prev, engagementMin: val === 'all' ? null : parseFloat(val) }))}
                              >
                                <SelectTrigger className="h-8 border-slate-200 rounded-lg bg-white text-slate-700 shadow-sm text-[10px] font-extrabold w-full">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">Any Rate</SelectItem>
                                  <SelectItem value="3">&gt; 3% Rate</SelectItem>
                                  <SelectItem value="5">&gt; 5% Rate</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Filter action buttons */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 mt-4">
                      <Button
                        onClick={clearAllFilters}
                        variant="ghost"
                        className="rounded-xl h-10 px-5 text-slate-500 font-bold hover:bg-slate-50 hover:text-[#0F172A] text-xs"
                      >
                        Reset All
                      </Button>
                      <Button
                        onClick={handleApplyFilters}
                        className="bg-primary hover:bg-primary/95 text-white font-bold rounded-xl px-6 h-10 text-xs shadow-sm transition-all duration-200"
                      >
                        Apply CRM Filters
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Results Grid / Creator Table Redesign */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 py-1.5 text-left px-1">
              <div>
                <h2 className="text-xl font-black text-[#0F172A] tracking-tight">Discovery Results</h2>
                <p className="text-xs text-slate-450 font-bold uppercase mt-1 tracking-wider">
                  Displaying {filteredInfluencers.length} premium creator profiles found
                </p>
              </div>

              {/* Action Buttons Row */}
              <div className="flex items-center gap-2">
                {/* Export side drawer trigger */}
                <Sheet>
                  <SheetTrigger asChild>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="text-xs h-9.5 rounded-xl flex items-center gap-1.5 text-slate-700 border-slate-200 hover:bg-slate-50 bg-white font-bold shadow-sm"
                    >
                      <Settings className="h-4 w-4 text-slate-550" />
                      Export Settings
                    </Button>
                  </SheetTrigger>
                  <SheetContent className="w-[420px] sm:w-[480px] bg-white border-l border-slate-200 p-6 z-[200] overflow-y-auto pointer-events-auto">
                    <SheetHeader className="text-left pb-4 border-b border-slate-200">
                      <SheetTitle className="text-lg font-black text-[#0F172A]">Configure Export Grid</SheetTitle>
                      <SheetDescription className="text-xs text-slate-550 font-medium">
                        Select which CRM metadata columns to export to Excel, and optionally save your customized profile selection as a preset.
                      </SheetDescription>
                    </SheetHeader>
                    
                    {/* Columns Selector Checklist */}
                    <div className="py-6 space-y-4">
                      <div className="flex justify-between items-center pb-2">
                        <span className="text-xs font-bold text-slate-800">Export Columns ({selectedExportCols.length}/{EXPORT_COLUMNS.length})</span>
                        <button 
                          onClick={toggleSelectAllCols}
                          className="text-xs font-bold text-primary hover:underline"
                        >
                          {selectedExportCols.length === EXPORT_COLUMNS.length ? 'Deselect All' : 'Select All'}
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3">
                        {EXPORT_COLUMNS.map(col => (
                          <label 
                            key={col.id}
                            className="flex items-center gap-2.5 p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 cursor-pointer transition-all duration-200 select-none text-left"
                          >
                            <Checkbox 
                              checked={selectedExportCols.includes(col.id)}
                              onCheckedChange={() => handleToggleCol(col.id)}
                            />
                            <span className="text-xs font-semibold text-slate-700">{col.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <SheetFooter className="flex flex-col gap-2 pt-6 border-t border-slate-200">
                      <Button 
                        onClick={saveExportColsPreset}
                        variant="outline" 
                        className="w-full rounded-xl border-slate-200 text-slate-700 bg-white hover:bg-slate-50 text-xs font-bold h-11"
                      >
                        <Bookmark className="h-4 w-4 mr-1.5" />
                        Save As Default Preset
                      </Button>
                      <SheetClose asChild>
                        <Button 
                          onClick={handleExportExcel}
                          className="w-full rounded-xl bg-primary hover:bg-primary/95 text-white text-xs font-bold h-11 shadow-sm"
                        >
                          <Download className="h-4 w-4 mr-1.5" />
                          Apply & Export Now
                        </Button>
                      </SheetClose>
                    </SheetFooter>
                  </SheetContent>
                </Sheet>
                
                {/* Export button */}
                <Button 
                  onClick={handleExportExcel}
                  size="sm"
                  className="bg-primary hover:bg-primary/95 text-white text-xs h-9.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-all duration-200 font-bold"
                >
                  <Download className="h-4 w-4" />
                  Export Selected
                </Button>
              </div>
            </div>

            {/* Premium Table Content Section */}
            {loading ? (
              <TableSkeleton />
            ) : filteredInfluencers.length === 0 ? (
              <Card className="rounded-3xl border border-slate-200 p-12 text-center shadow-sm">
                <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto mb-4">
                  <Search className="h-6 w-6 text-slate-400" />
                </div>
                <h3 className="text-base font-bold text-slate-800">No creators found</h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 font-medium">Try broadening your search keywords or clearing active filters to locate creators.</p>
                <Button onClick={clearAllFilters} variant="outline" className="mt-4 border-slate-200 rounded-xl text-xs font-bold">
                  Clear All Filters
                </Button>
              </Card>
            ) : (
              <Card className="shadow-sm border border-slate-200 bg-white rounded-3xl overflow-hidden mb-6">
                <CardContent className="p-0 overflow-x-auto text-left">
                  <table className="w-full border-collapse min-w-[1000px]">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/50">
                        <th className="px-4 py-4 text-left w-12">
                          <Checkbox
                            checked={isAllCurrentSelected}
                            onCheckedChange={handleSelectAll}
                          />
                        </th>
                        <th className="px-5 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Creator</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Platform</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Followers</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Engagement</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Primary Niche</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Secondary Niche</th>
                        <th className="px-5 py-4 text-left text-xs font-bold text-slate-500 uppercase tracking-wider">Location</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Badges</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Last Updated</th>
                        <th className="px-5 py-4 text-center text-xs font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      <AnimatePresence>
                        {currentInfluencers.map((influencer) => (
                          <motion.tr 
                            key={influencer.id}
                            initial={{ opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="hover:bg-slate-50/40 transition-colors animate-fadeIn"
                          >
                            <td className="px-4 py-3.5">
                              <Checkbox
                                checked={isInfluencerSelected(influencer.id)}
                                onCheckedChange={(checked) => handleSelectInfluencer(influencer, checked as boolean)}
                              />
                            </td>
                            
                            {/* Profile details */}
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
                                  {influencer.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="text-left truncate max-w-[160px]">
                                  <div className="flex items-center gap-1">
                                    <span className="text-xs font-bold text-[#0F172A] truncate block">{influencer.name}</span>
                                    {influencer.verified && (
                                      <span className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-primary text-white text-[8px] font-bold shrink-0">
                                        ✓
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-slate-400 font-semibold mt-0.5 truncate">@{influencer.username}</div>
                                </div>
                              </div>
                            </td>
                            
                            {/* Platform badge */}
                            <td className="px-5 py-3.5 text-center">
                              <a 
                                href={getPlatformUrl(influencer.platform, influencer.username)} 
                                target="_blank" 
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 justify-center bg-slate-50 border border-slate-200 hover:bg-slate-100 px-2.5 py-1 rounded-xl shadow-sm transition-colors text-xs font-bold capitalize text-slate-700"
                              >
                                {getPlatformIcon(influencer.platform)}
                                {influencer.platform}
                              </a>
                            </td>
                            
                            {/* Followers */}
                            <td className="px-5 py-3.5 text-center">
                              <span className="text-xs font-black text-slate-800">
                                {formatFollowers(influencer.followers_count)}
                              </span>
                            </td>
                            
                            {/* Engagement Rate */}
                            <td className="px-5 py-3.5 text-center">
                              <span className="inline-flex items-center justify-center text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-50 text-slate-700 border border-slate-200">
                                {influencer.engagement_rate ? `${influencer.engagement_rate}%` : '4.28%'}
                              </span>
                            </td>
                            
                            {/* Primary Niche */}
                            <td className="px-5 py-3.5 text-center">
                              {influencer.niche && influencer.niche.length > 0 ? (
                                <span className="inline-flex items-center justify-center text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-50 text-slate-700 border border-slate-200 capitalize">
                                  {influencer.niche[0]}
                                </span>
                              ) : (
                                <span className="text-xs text-slate-400 font-bold">-</span>
                              )}
                            </td>

                            {/* Secondary Niche */}
                            <td className="px-5 py-3.5 text-center">
                              {influencer.niche && influencer.niche.length > 1 ? (
                                <span className="inline-flex items-center justify-center text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-50 text-slate-600 border border-slate-200 capitalize">
                                  {influencer.niche[1]}
                                </span>
                              ) : (
                                <span className="text-xs text-slate-400 font-bold">-</span>
                              )}
                            </td>
                            
                            {/* Location */}
                            <td className="px-5 py-3.5">
                              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-slate-400" />
                                {getCreatorStateName(influencer.location) || 'N/A'}
                              </span>
                            </td>

                            {/* Badges indicators */}
                            <td className="px-5 py-3.5">
                              <div className="flex items-center justify-center gap-1.5">
                                {influencer.priority && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-lg bg-slate-50 text-primary border border-slate-250">
                                        <Star className="h-3.5 w-3.5 text-primary" />
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent className="bg-[#0F172A] text-white text-xs px-2.5 py-1 rounded-lg">
                                      Priority Creator
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                                {influencer.exclusive && (
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <span className="inline-flex items-center justify-center text-[10px] font-black w-6 h-6 rounded-lg bg-slate-50 text-primary border border-slate-250">
                                        EX
                                      </span>
                                    </TooltipTrigger>
                                    <TooltipContent className="bg-[#0F172A] text-white text-xs px-2.5 py-1 rounded-lg">
                                      Exclusive Affix Creator
                                    </TooltipContent>
                                  </Tooltip>
                                )}
                                {!influencer.priority && !influencer.exclusive && (
                                  <span className="text-xs text-slate-400 font-bold">-</span>
                                )}
                              </div>
                            </td>
                            
                            {/* Last updated date */}
                            <td className="px-5 py-3.5 text-center">
                              <div className="text-[10px] leading-relaxed text-slate-450 font-bold">
                                {new Date(influencer.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </div>
                            </td>
                            
                            {/* Actions buttons */}
                            <td className="px-5 py-3.5">
                              <div className="flex items-center justify-center gap-1.5">
                                {/* View Profile Drawer Trigger */}
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button 
                                      onClick={() => {
                                        setSelectedInfluencer(influencer);
                                        setShowProfileDrawer(true);
                                      }}
                                      className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 hover:text-[#0F172A] transition-all shadow-sm"
                                    >
                                      <Eye className="h-4 w-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-[#0F172A] text-white text-xs px-2.5 py-1 rounded-lg">
                                    View Creator CRM Details
                                  </TooltipContent>
                                </Tooltip>
                                
                                {/* Edit Button */}
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button 
                                      onClick={() => handleEditInfluencer(influencer)}
                                      className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 hover:text-[#0F172A] transition-all shadow-sm"
                                    >
                                      <Edit className="h-4 w-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-[#0F172A] text-white text-xs px-2.5 py-1 rounded-lg">
                                    Edit Profile
                                  </TooltipContent>
                                </Tooltip>

                                {/* Sync Followers */}
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button 
                                      onClick={async () => {
                                        await fetchInfluencers();
                                        toast({
                                          title: "Followers Refreshed",
                                          description: `Successfully synchronized metrics for @${influencer.username}.`
                                        });
                                      }}
                                      className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 hover:text-[#0F172A] transition-all shadow-sm"
                                    >
                                      <RefreshCw className="h-4 w-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-[#0F172A] text-white text-xs px-2.5 py-1 rounded-lg">
                                    Refresh Metrics
                                  </TooltipContent>
                                </Tooltip>
                                
                                {/* Add to Campaign Button */}
                                <AddToCampaignModal 
                                  influencerId={influencer.id} 
                                  influencerName={influencer.name}
                                  trigger={
                                    <button className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 hover:text-[#0F172A] transition-all shadow-sm" title="Add to Campaign">
                                      <Plus className="h-4 w-4" />
                                    </button>
                                  }
                                />

                                {/* Delete creator button */}
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <button 
                                      onClick={() => handleDeleteClick(influencer)}
                                      className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-500 hover:text-[#0F172A] transition-all shadow-sm"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </button>
                                  </TooltipTrigger>
                                  <TooltipContent className="bg-[#0F172A] text-white text-xs px-2.5 py-1 rounded-lg">
                                    Delete Creator
                                  </TooltipContent>
                                </Tooltip>
                              </div>
                            </td>
                          </motion.tr>
                        ))}
                      </AnimatePresence>
                    </tbody>
                  </table>
                </CardContent>

                {/* Grid Pagination footer */}
                {totalPages > 1 && (
                  <div className="px-6 py-4 border-t border-slate-200 bg-slate-50/50">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                      <p className="text-xs text-slate-500 font-bold uppercase">
                        Showing {startIndex + 1} to {Math.min(endIndex, filteredInfluencers.length)} of {filteredInfluencers.length} creators
                      </p>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-1 h-8.5 rounded-xl text-xs font-bold border-slate-200 text-slate-700 bg-white"
                        >
                          <ChevronLeft className="h-4 w-4 mr-1" />
                          Previous
                        </Button>
                        <span className="text-xs text-slate-500 font-bold uppercase">
                          Page {currentPage} of {totalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                          disabled={currentPage === totalPages}
                          className="px-3 py-1 h-8.5 rounded-xl text-xs font-bold border-slate-200 text-slate-700 bg-white"
                        >
                          Next
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Bulk Action Controls */}
          <BulkOperations 
            selectedInfluencers={selectedInfluencers}
            onClearSelection={clearSelection}
            allInfluencers={filteredInfluencers}
          />

          {/* Edit Creator Dialog Modal */}
          {editModalOpen && editingInfluencer && (
            <EditInfluencerModal
              influencer={editingInfluencer}
              open={editModalOpen}
              onOpenChange={(open) => {
                setEditModalOpen(open);
                if (!open) setEditingInfluencer(null);
              }}
              onSuccess={() => {
                handleEditSuccess();
                setEditModalOpen(false);
                setEditingInfluencer(null);
              }}
            />
          )}

          {/* View Profile Drawer Sheet */}
          {showProfileDrawer && selectedInfluencer && (
            <InfluencerProfileDrawer
              influencer={selectedInfluencer}
              open={showProfileDrawer}
              onClose={() => {
                setShowProfileDrawer(false);
                setSelectedInfluencer(null);
              }}
            />
          )}

          {/* Delete AlertDialog confirmation dialog */}
          <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
            <AlertDialogContent className="bg-white border border-slate-200 rounded-3xl p-6 pointer-events-auto">
              <AlertDialogHeader className="text-left">
                <AlertDialogTitle className="text-lg font-black text-[#0F172A]">Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription className="text-xs text-slate-500 font-medium leading-relaxed">
                  This action will permanently delete the creator profile for <strong>@{influencerToDelete?.username}</strong> ({influencerToDelete?.name}) from your Affix Creator CRM. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="pt-4 border-t border-slate-200 flex gap-2">
                <AlertDialogCancel className="rounded-xl h-11 px-5 border-slate-200 text-slate-700 bg-white hover:bg-slate-50 text-xs font-bold mt-0">
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction 
                  onClick={handleDeleteConfirm}
                  className="rounded-xl h-11 px-5 bg-primary hover:bg-primary/95 text-white text-xs font-bold shadow-sm"
                  disabled={isDeleting}
                >
                  {isDeleting ? "Deleting..." : "Permanently Delete Profile"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </TooltipProvider>
  );
}

// Table Loading skeleton layout components
const TableSkeleton = () => {
  return (
    <div className="space-y-4 p-6 bg-white rounded-3xl border border-slate-200 shadow-sm">
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div className="h-6 w-36 bg-slate-100 rounded-lg animate-pulse" />
        <div className="h-6 w-24 bg-slate-100 rounded-lg animate-pulse" />
      </div>
      {[...Array(6)].map((_, idx) => (
        <div key={idx} className="flex items-center gap-5 py-4 border-b border-slate-100 last:border-0">
          <div className="h-4.5 w-4.5 bg-slate-100 rounded animate-pulse" />
          <div className="w-10 h-10 rounded-full bg-slate-100 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-32 bg-slate-100 rounded animate-pulse" />
            <div className="h-3.5 w-20 bg-slate-100 rounded animate-pulse" />
          </div>
          <div className="h-7 w-20 bg-slate-100 rounded-full animate-pulse" />
          <div className="h-7 w-16 bg-slate-100 rounded-full animate-pulse" />
          <div className="h-7 w-24 bg-slate-100 rounded-full animate-pulse" />
          <div className="h-9 w-28 bg-slate-100 rounded-xl animate-pulse" />
        </div>
      ))}
    </div>
  );
};
