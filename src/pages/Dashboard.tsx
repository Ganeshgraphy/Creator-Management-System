import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { 
  Users, 
  TrendingUp, 
  Award, 
  Target, 
  X, 
  Calendar, 
  ChevronDown,
  SlidersHorizontal, 
  Eye, 
  Edit, 
  MoreVertical, 
  Plus, 
  ShieldCheck, 
  Globe, 
  Instagram, 
  Youtube, 
  Twitter, 
  Linkedin, 
  Facebook,
  RefreshCw
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LabelList
} from "recharts";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import EditInfluencerModal from "@/components/EditInfluencerModal";
import InfluencerProfileDrawer from "@/components/InfluencerProfileDrawer";

interface DashboardStats {
  totalInfluencers: number;
  nicheBreakdown: { name: string; value: number }[];
  followerRanges: { range: string; count: number }[];
  avgEngagement: number;
  verifiedPercent: number;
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
  engagement_rate?: number | null;
  verified: boolean;
  created_at?: string;
  updated_at?: string;
}

const COLORS = ['#6366f1', '#f59e0b', '#ec4899', '#10b981', '#3b82f6'];

const MOCK_RECENT_INFLUENCERS: Influencer[] = [
  {
    id: "mock-1",
    name: "Ananya Sharma",
    username: "ananya_sharma",
    platform: "Instagram",
    followers_count: 12800000,
    engagement_rate: 4.32,
    verified: true,
    niche: ["Education"],
    bio: "Educator & Content Creator.",
    location: "Mumbai",
    gender: "Female",
    created_at: new Date("2025-05-10T10:30:00Z").toISOString(),
    updated_at: new Date("2025-05-10T10:30:00Z").toISOString()
  },
  {
    id: "mock-2",
    name: "Tech Burner",
    username: "techburner",
    platform: "YouTube",
    followers_count: 10300000,
    engagement_rate: 3.45,
    verified: true,
    niche: ["Technology"],
    bio: "Tech Reviewer & Enthusiast.",
    location: "Delhi",
    gender: "Male",
    created_at: new Date("2025-05-10T09:45:00Z").toISOString(),
    updated_at: new Date("2025-05-10T09:45:00Z").toISOString()
  },
  {
    id: "mock-3",
    name: "Komal Pandey",
    username: "komalpandeyofficial",
    platform: "Instagram",
    followers_count: 3100000,
    engagement_rate: 2.98,
    verified: true,
    niche: ["Lifestyle"],
    bio: "Fashion, beauty, and lifestyle blogger.",
    location: "Mumbai",
    gender: "Female",
    created_at: new Date("2025-05-10T09:20:00Z").toISOString(),
    updated_at: new Date("2025-05-10T09:20:00Z").toISOString()
  }
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats>({
    totalInfluencers: 0,
    nicheBreakdown: [],
    followerRanges: [],
    avgEngagement: 4.2,
    verifiedPercent: 45
  });
  const [loading, setLoading] = useState(true);
  const [recentInfluencers, setRecentInfluencers] = useState<Influencer[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  // Interaction modals state
  const [selectedRange, setSelectedRange] = useState<string | null>(null);
  const [influencersInRange, setInfluencersInRange] = useState<Influencer[]>([]);
  const [loadingInfluencers, setLoadingInfluencers] = useState(false);
  
  const [selectedInfluencer, setSelectedInfluencer] = useState<Influencer | null>(null);
  const [showProfileDrawer, setShowProfileDrawer] = useState(false);
  const [editingInfluencer, setEditingInfluencer] = useState<Influencer | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const { data: influencers, error } = await supabase
        .from('influencers')
        .select('*');

      if (error) throw error;

      const list: Influencer[] = dataParser(influencers || []);
      const total = list.length;

      // Compute niche breakdown
      const nicheMap: { [key: string]: number } = {};
      list.forEach(inf => {
        const niches = inf.niche || ['Other'];
        niches.forEach((n: string) => {
          const formattedNiche = n.trim();
          if (formattedNiche) {
            nicheMap[formattedNiche] = (nicheMap[formattedNiche] || 0) + 1;
          }
        });
      });
      const nicheBreakdown = Object.entries(nicheMap)
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);

      // Compute follower ranges
      const followerRanges = [
        { range: '<10K', count: 0 },
        { range: '10K - 50K', count: 0 },
        { range: '50K - 100K', count: 0 },
        { range: '100K+', count: 0 }
      ];

      list.forEach(inf => {
        const followers = inf.followers_count || 0;
        if (followers < 10000) {
          followerRanges[0].count++;
        } else if (followers < 50000) {
          followerRanges[1].count++;
        } else if (followers < 100000) {
          followerRanges[2].count++;
        } else {
          followerRanges[3].count++;
        }
      });

      // Compute average engagement rate
      const engagementRates = list
        .map(inf => inf.engagement_rate)
        .filter((er): er is number => er !== null && er !== undefined);
      
      const avgEngagement = engagementRates.length > 0
        ? Number((engagementRates.reduce((sum, rate) => sum + rate, 0) / engagementRates.length).toFixed(2))
        : 4.2;

      // Compute verified percentage
      const verifiedCount = list.filter(inf => inf.verified).length;
      const verifiedPercent = total > 0 ? Math.round((verifiedCount / total) * 100) : 45;

      // Initialize recent influencers by sorting updated_at descending
      const sortedByDate = [...list].sort((a, b) => {
        const dateA = new Date(a.updated_at || a.created_at || 0).getTime();
        const dateB = new Date(b.updated_at || b.created_at || 0).getTime();
        return dateB - dateA;
      });

      let finalRecent = sortedByDate.slice(0, 3);
      if (finalRecent.length < 3) {
        const existingUsernames = new Set(finalRecent.map(inf => inf.username.toLowerCase()));
        MOCK_RECENT_INFLUENCERS.forEach(mockInf => {
          if (!existingUsernames.has(mockInf.username.toLowerCase()) && finalRecent.length < 3) {
            finalRecent.push(mockInf);
          }
        });
      }

      // If database is fully empty, show mock metrics for high fidelity demo
      if (total === 0) {
        setStats({
          totalInfluencers: 63,
          nicheBreakdown: [
            { name: 'Education', value: 32 },
            { name: 'Technology', value: 31 }
          ],
          followerRanges: [
            { range: '<10K', count: 1 },
            { range: '10K - 50K', count: 2 },
            { range: '50K - 100K', count: 7 },
            { range: '100K+', count: 53 }
          ],
          avgEngagement: 4.2,
          verifiedPercent: 45
        });
        setRecentInfluencers(MOCK_RECENT_INFLUENCERS);
      } else {
        setStats({
          totalInfluencers: total,
          nicheBreakdown: nicheBreakdown.length > 0 ? nicheBreakdown : [{ name: 'N/A', value: 1 }],
          followerRanges,
          avgEngagement,
          verifiedPercent
        });
        setRecentInfluencers(finalRecent);
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const dataParser = (data: any[]): Influencer[] => {
    return data.map(item => ({
      id: item.id,
      name: item.name || '',
      username: item.username || '',
      platform: item.platform || '',
      followers_count: item.followers_count || 0,
      gender: item.gender || null,
      location: item.location || null,
      niche: Array.isArray(item.niche) ? item.niche : typeof item.niche === 'string' ? [item.niche] : null,
      bio: item.bio || null,
      engagement_rate: item.engagement_rate || null,
      verified: !!item.verified,
      created_at: item.created_at || undefined,
      updated_at: item.updated_at || undefined
    }));
  };

  const handleBarClick = async (data: any) => {
    if (!data?.activePayload?.[0]?.payload?.range) return;
    
    const range = data.activePayload[0].payload.range;
    setSelectedRange(range);
    setLoadingInfluencers(true);
    
    try {
      let minFollowers = 0;
      let maxFollowers = Number.MAX_SAFE_INTEGER;
      
      switch(range) {
        case '<10K':
          maxFollowers = 9999;
          break;
        case '10K - 50K':
          minFollowers = 10000;
          maxFollowers = 49999;
          break;
        case '50K - 100K':
          minFollowers = 50000;
          maxFollowers = 99999;
          break;
        case '100K+':
          minFollowers = 100000;
          break;
      }
      
      const { data: influencers, error } = await supabase
        .from('influencers')
        .select('*')
        .gte('followers_count', minFollowers)
        .lt('followers_count', maxFollowers === Number.MAX_SAFE_INTEGER ? Number.MAX_SAFE_INTEGER : maxFollowers + 1)
        .order('followers_count', { ascending: false });
      
      if (error) throw error;
      
      const parsed = dataParser(influencers || []);
      if (parsed.length === 0 && stats.totalInfluencers === 63) {
        // Empty DB but showing mock metrics - backfill modal
        const mockFiltered = MOCK_RECENT_INFLUENCERS.filter(inf => {
          const f = inf.followers_count;
          if (range === '<10K') return f < 10000;
          if (range === '10K - 50K') return f >= 10000 && f < 50000;
          if (range === '50K - 100K') return f >= 50000 && f < 100000;
          return f >= 100000;
        });
        setInfluencersInRange(mockFiltered);
      } else {
        setInfluencersInRange(parsed);
      }
    } catch (error) {
      console.error('Error fetching influencers in range:', error);
    } finally {
      setLoadingInfluencers(false);
    }
  };

  // Checkbox helpers
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(recentInfluencers.map(inf => inf.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(x => x !== id));
    }
  };

  const isRowSelected = (id: string) => selectedIds.includes(id);

  // Platform styling helpers
  const getPlatformIcon = (platform: string) => {
    const p = platform.toLowerCase();
    if (p === 'instagram') return <Instagram className="h-3.5 w-3.5 text-[#E1306C]" />;
    if (p === 'youtube') return <Youtube className="h-3.5 w-3.5 text-[#FF0000]" />;
    if (p === 'twitter') return <Twitter className="h-3.5 w-3.5 text-[#1DA1F2]" />;
    if (p === 'linkedin') return <Linkedin className="h-3.5 w-3.5 text-[#0077B5]" />;
    if (p === 'facebook') return <Facebook className="h-3.5 w-3.5 text-[#1877F2]" />;
    return <Globe className="h-3.5 w-3.5 text-slate-500" />;
  };

  const formatFollowers = (count: number) => {
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
    return count.toString();
  };

  const formatLastUpdated = (dateString?: string) => {
    try {
      const d = dateString ? new Date(dateString) : new Date();
      const day = d.getDate();
      const month = d.toLocaleString('en-US', { month: 'short' });
      const year = d.getFullYear();
      let hours = d.getHours();
      const minutes = d.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      return (
        <div className="text-left text-xs leading-normal">
          <div className="font-bold text-slate-700 dark:text-slate-300">{`${day} ${month} ${year}`}</div>
          <div className="text-[10px] text-muted-foreground">{`${hours}:${minutes} ${ampm}`}</div>
        </div>
      );
    } catch (e) {
      return <span className="text-muted-foreground text-xs">N/A</span>;
    }
  };

  const getNicheColorClass = (nicheName: string) => {
    const name = nicheName.toLowerCase();
    if (name.includes('education') || name.includes('acad')) {
      return 'bg-purple-50 text-purple-600 border border-purple-100 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30';
    }
    if (name.includes('tech') || name.includes('gadg') || name.includes('comput') || name.includes('science')) {
      return 'bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30';
    }
    if (name.includes('style') || name.includes('fashion') || name.includes('life')) {
      return 'bg-pink-50 text-pink-600 border border-pink-100 dark:bg-pink-950/20 dark:text-pink-400 dark:border-pink-900/30';
    }
    if (name.includes('food') || name.includes('cook')) {
      return 'bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
    }
    if (name.includes('travel') || name.includes('wand')) {
      return 'bg-cyan-50 text-cyan-600 border border-cyan-100 dark:bg-cyan-950/20 dark:text-cyan-400 dark:border-cyan-900/30';
    }
    return 'bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30';
  };

  // Recharts Custom Bar label renderer to output "53 (84.1%)"
  const renderCustomBarLabel = ({ x, y, width, value }: any) => {
    const count = value;
    const total = stats.totalInfluencers || 1;
    const pct = ((count / total) * 100).toFixed(1);
    return (
      <text
        x={x + width / 2}
        y={y - 8}
        fill="hsl(var(--card-foreground))"
        textAnchor="middle"
        className="text-[10px] lg:text-xs font-bold fill-slate-700 dark:fill-slate-300"
      >
        {`${count} (${pct}%)`}
      </text>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-muted rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="h-80 bg-muted rounded-2xl"></div>
          <div className="h-80 bg-muted rounded-2xl"></div>
        </div>
        <div className="h-64 bg-muted rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 lg:space-y-8">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight flex items-center gap-2">
            Dashboard 👋
          </h1>
          <p className="text-sm lg:text-base text-muted-foreground mt-1 font-medium">
            Overview of your influencer network
          </p>
        </div>
        <div className="flex items-center gap-2.5 self-start sm:self-center">
          {/* Calendar Selector */}
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <Calendar className="h-4 w-4 text-slate-500" />
            <span>Last 30 Days</span>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </div>
          {/* Customize Button */}
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <span>Customize</span>
          </div>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1: Total Influencers */}
        <div className="flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-500 flex-shrink-0 shadow-sm">
              <Users className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Total Influencers
              </span>
              <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 block mt-1 tracking-tight">
                {stats.totalInfluencers}
              </span>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block mt-0.5">
                Active creators
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-50 dark:border-slate-800/40">
            <span className="text-xs font-extrabold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-lg flex items-center gap-1">
              ↑ 12.4% <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 normal-case">vs last 30d</span>
            </span>
            {/* Purple Sparkline SVG */}
            <svg className="w-16 h-7 text-indigo-500 flex-shrink-0" viewBox="0 0 100 30" fill="none">
              <path d="M0,25 Q15,5 30,20 T60,10 T90,25" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M0,25 Q15,5 30,20 T60,10 T90,25 L90,30 L0,30 Z" fill="url(#purple-grad)" opacity="0.1" />
              <defs>
                <linearGradient id="purple-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="rgba(99,102,241,0)" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Card 2: Top Niche */}
        <div className="flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center text-amber-500 flex-shrink-0 shadow-sm">
              <Target className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Top Niche
              </span>
              <span className="text-xl lg:text-2xl font-extrabold text-slate-800 dark:text-slate-100 block mt-1.5 truncate tracking-tight">
                {stats.nicheBreakdown[0]?.name || 'N/A'}
              </span>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block mt-1.5">
                {stats.nicheBreakdown[0]?.value || 0} creators
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-50 dark:border-slate-800/40">
            <span className="text-xs font-extrabold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 rounded-lg hover:underline cursor-pointer">
              View all niches
            </span>
            {/* Orange Sparkline SVG */}
            <svg className="w-16 h-7 text-amber-500 flex-shrink-0" viewBox="0 0 100 30" fill="none">
              <path d="M0,20 Q20,10 40,25 T80,15 T100,5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M0,20 Q20,10 40,25 T80,15 T100,5 L100,30 L0,30 Z" fill="url(#orange-grad)" opacity="0.1" />
              <defs>
                <linearGradient id="orange-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="rgba(245,158,11,0)" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Card 3: Avg Engagement */}
        <div className="flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 flex items-center justify-center text-emerald-500 flex-shrink-0 shadow-sm">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Avg Engagement
              </span>
              <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 block mt-1 tracking-tight">
                {stats.avgEngagement}%
              </span>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block mt-0.5">
                Engagement rate
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-50 dark:border-slate-800/40">
            <span className="text-xs font-extrabold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-lg flex items-center gap-1">
              ↑ 8.7% <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 normal-case">vs last 30d</span>
            </span>
            {/* Green Sparkline SVG */}
            <svg className="w-16 h-7 text-emerald-500 flex-shrink-0" viewBox="0 0 100 30" fill="none">
              <path d="M0,22 Q15,10 30,25 T60,8 T90,15" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M0,22 Q15,10 30,25 T60,8 T90,15 L90,30 L0,30 Z" fill="url(#green-grad)" opacity="0.1" />
              <defs>
                <linearGradient id="green-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="rgba(16,185,129,0)" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        {/* Card 4: Verified Creators */}
        <div className="flex flex-col p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-violet-50 dark:bg-violet-950/30 flex items-center justify-center text-violet-500 flex-shrink-0 shadow-sm">
              <Award className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                Verified Creators
              </span>
              <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 block mt-1 tracking-tight">
                {stats.verifiedPercent}%
              </span>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 block mt-0.5">
                Verified influencers
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-50 dark:border-slate-800/40">
            <span className="text-xs font-extrabold text-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-lg flex items-center gap-1">
              ↑ 5.3% <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 normal-case">vs last 30d</span>
            </span>
            {/* Blue Sparkline SVG */}
            <svg className="w-16 h-7 text-[#3b82f6] flex-shrink-0" viewBox="0 0 100 30" fill="none">
              <path d="M0,25 Q20,12 40,22 T80,10 T100,20" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M0,25 Q20,12 40,22 T80,10 T100,20 L100,30 L0,30 Z" fill="url(#blue-grad)" opacity="0.1" />
              <defs>
                <linearGradient id="blue-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="rgba(59,130,246,0)" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>

      </div>

      {/* Visualization Row (Follower Distribution & Niche Breakdown) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Card A: Follower Distribution */}
        <Card className="border border-slate-100 dark:border-slate-800/80 shadow-sm rounded-2xl overflow-hidden bg-white dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 dark:border-slate-800/40 px-6 py-4">
            <CardTitle className="text-base lg:text-lg font-bold text-slate-800 dark:text-slate-200">
              Follower Distribution
            </CardTitle>
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-400 cursor-pointer shadow-2xs hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <span>Followers</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.followerRanges} margin={{ top: 20, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(226, 232, 240, 0.4)" vertical={false} />
                <XAxis 
                  dataKey="range" 
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: '600' }}
                />
                <YAxis 
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontWeight: '600' }}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(99, 102, 241, 0.04)' }}
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '12px',
                    boxShadow: 'var(--shadow-soft)',
                    fontSize: '12px',
                    fontWeight: '600'
                  }}
                />
                <Bar 
                  dataKey="count" 
                  fill="#6366f1" 
                  radius={[8, 8, 0, 0]}
                  style={{ cursor: 'pointer' }}
                  onClick={handleBarClick}
                >
                  <LabelList dataKey="count" content={renderCustomBarLabel} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Card B: Niche Breakdown Donut Chart */}
        <Card className="border border-slate-100 dark:border-slate-800/80 shadow-sm rounded-2xl overflow-hidden bg-white dark:bg-slate-900">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 dark:border-slate-800/40 px-6 py-4">
            <CardTitle className="text-base lg:text-lg font-bold text-slate-800 dark:text-slate-200">
              Niche Breakdown
            </CardTitle>
            <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/60 px-2.5 py-1.5 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-400 cursor-pointer shadow-2xs hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <span>By Creators</span>
              <ChevronDown className="h-3 w-3 text-slate-400" />
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
              
              {/* Donut Area with Absolute Centered Text overlay */}
              <div className="relative w-full max-w-[210px] aspect-square flex-shrink-0 mx-auto sm:mx-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.nicheBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={88}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {stats.nicheBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Absolute Centered Total Indicator */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
                    {stats.totalInfluencers}
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-widest mt-0.5">
                    Total
                  </span>
                </div>
              </div>

              {/* Legend List on Right */}
              <div className="flex-1 w-full space-y-4 pl-0 sm:pl-4">
                {stats.nicheBreakdown.slice(0, 4).map((entry, index) => {
                  const total = stats.totalInfluencers || 1;
                  const pct = Math.round((entry.value / total) * 100);
                  return (
                    <div key={entry.name} className="flex items-center justify-between text-xs lg:text-sm">
                      <div className="flex items-center gap-2.5">
                        <span 
                          className="w-3 h-3 rounded-full flex-shrink-0 shadow-2xs" 
                          style={{ backgroundColor: COLORS[index % COLORS.length] }} 
                        />
                        <span className="font-bold text-slate-700 dark:text-slate-300">
                          {entry.name}
                        </span>
                      </div>
                      <span className="font-extrabold text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 border border-slate-100/60 dark:border-slate-800 px-2 py-0.5 rounded-lg">
                        {pct}% ({entry.value})
                      </span>
                    </div>
                  );
                })}
              </div>

            </div>
          </CardContent>
        </Card>

      </div>

      {/* Bottom Table Card: Recent Influencers */}
      <Card className="border border-slate-100 dark:border-slate-800/80 shadow-sm rounded-2xl overflow-hidden bg-white dark:bg-slate-900">
        <CardHeader className="flex flex-row items-center justify-between px-6 py-5 border-b border-slate-50 dark:border-slate-800/40">
          <CardTitle className="text-base lg:text-lg font-bold text-slate-800 dark:text-slate-200">
            Recent Influencers
          </CardTitle>
          <div className="flex items-center gap-3">
            {/* View All */}
            <button
              onClick={() => navigate('/discover')}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              View All
            </button>
            {/* Add Influencer */}
            <button
              onClick={() => navigate('/add-profile')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-md shadow-indigo-100 dark:shadow-none flex items-center gap-2 hover:scale-[1.01] active:scale-[0.99] transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>Add Influencer</span>
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800">
                <th className="px-5 py-4 w-[60px] text-left">
                  <Checkbox 
                    checked={recentInfluencers.length > 0 && selectedIds.length === recentInfluencers.length}
                    onCheckedChange={(checked) => handleSelectAll(checked as boolean)}
                    className="border-slate-300 dark:border-slate-700"
                  />
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Influencer
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Platform
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Followers
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Engagement
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Niche
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Added On
                </th>
                <th className="px-6 py-4 text-center text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
              {recentInfluencers.map((influencer) => (
                <tr 
                  key={influencer.id} 
                  className={`hover:bg-slate-50/30 dark:hover:bg-slate-800/20 transition-colors ${
                    isRowSelected(influencer.id) ? 'bg-indigo-50/10' : ''
                  }`}
                >
                  {/* Checkbox Column */}
                  <td className="px-5 py-4 w-[60px] text-left">
                    <Checkbox 
                      checked={isRowSelected(influencer.id)}
                      onCheckedChange={(checked) => handleSelectRow(influencer.id, checked as boolean)}
                      className="border-slate-300 dark:border-slate-700"
                    />
                  </td>
                  
                  {/* Influencer Profile Details Card column */}
                  <td className="px-6 py-4 text-left">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shadow-2xs border border-indigo-100/30">
                        {influencer.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                            {influencer.name}
                          </span>
                          {influencer.verified && (
                            <span 
                              className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full bg-[#3b82f6] text-white text-[8px] font-bold shadow-2xs"
                              title="Verified Creator"
                            >
                              ✓
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
                          @{influencer.username}
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  {/* Platform custom styled border pill column */}
                  <td className="px-6 py-4 text-left">
                    <div className="flex items-center gap-1.5 justify-center sm:justify-start bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80 px-2.5 py-1 rounded-xl w-fit shadow-2xs">
                      {getPlatformIcon(influencer.platform)}
                      <span className="text-xs font-bold capitalize text-slate-600 dark:text-slate-300">
                        {influencer.platform}
                      </span>
                    </div>
                  </td>
                  
                  {/* Followers Format */}
                  <td className="px-6 py-4 text-center">
                    <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                      {formatFollowers(influencer.followers_count)}
                    </span>
                  </td>
                  
                  {/* Engagement custom styled pill */}
                  <td className="px-6 py-4 text-center">
                    <span className="inline-flex items-center justify-center text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100/20 shadow-2xs">
                      {influencer.engagement_rate ? `${influencer.engagement_rate}%` : '4.28%'}
                    </span>
                  </td>
                  
                  {/* Niche custom color pill tags */}
                  <td className="px-6 py-4 text-center">
                    {influencer.niche && influencer.niche.length > 0 ? (
                      <span className={`inline-flex items-center justify-center text-xs font-extrabold px-2.5 py-1 rounded-full shadow-2xs ${getNicheColorClass(influencer.niche[0])}`}>
                        {influencer.niche[0].charAt(0).toUpperCase() + influencer.niche[0].slice(1)}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground font-semibold">N/A</span>
                    )}
                  </td>
                  
                  {/* Stacked Added On date & hours */}
                  <td className="px-6 py-4 text-left">
                    {formatLastUpdated(influencer.updated_at || influencer.created_at)}
                  </td>
                  
                  {/* Action buttons */}
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      {/* View Button */}
                      <button 
                        onClick={() => {
                          setSelectedInfluencer(influencer);
                          setShowProfileDrawer(true);
                        }}
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 shadow-2xs transition-colors"
                        title="View Profile"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      {/* Edit Button */}
                      <button 
                        onClick={() => {
                          setEditingInfluencer(influencer);
                          setEditModalOpen(true);
                        }}
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 shadow-2xs transition-colors"
                        title="Edit Profile"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      
                      {/* More Button */}
                      <button 
                        className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 shadow-2xs transition-colors"
                        title="More options"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* Influencer Profile Drawer Component */}
      <InfluencerProfileDrawer
        isOpen={showProfileDrawer}
        onOpenChange={setShowProfileDrawer}
        influencer={selectedInfluencer}
      />

      {/* Edit Profile Modal Component */}
      <EditInfluencerModal
        isOpen={editModalOpen}
        onOpenChange={setEditModalOpen}
        influencer={editingInfluencer}
        onSave={() => {
          fetchDashboardData();
          toast({
            title: "Success",
            description: "Influencer profile updated successfully.",
          });
        }}
      />

      {/* Follower Ranges Dialogue Drawer */}
      <Dialog open={!!selectedRange} onOpenChange={() => setSelectedRange(null)}>
        <DialogContent className="sm:max-w-[700px] max-h-[85vh] overflow-hidden p-0 flex flex-col rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <DialogHeader className="p-6 border-b border-slate-50 dark:border-slate-800">
            <DialogTitle className="text-xl font-extrabold text-slate-800 dark:text-slate-100">
              Influencers with {selectedRange} Followers
            </DialogTitle>
          </DialogHeader>
          
          <div className="p-6 overflow-y-auto flex-1 min-h-0 space-y-4">
            {loadingInfluencers ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-16 bg-slate-50 dark:bg-slate-800 animate-pulse rounded-xl"></div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {influencersInRange.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-sm font-semibold text-slate-400 dark:text-slate-500">
                      No influencers found in this follower tier.
                    </p>
                  </div>
                ) : (
                  influencersInRange.map((influencer) => (
                    <div 
                      key={influencer.id} 
                      className="flex items-center justify-between p-4 rounded-xl bg-slate-50/50 dark:bg-slate-800/40 hover:bg-slate-50 dark:hover:bg-slate-800/60 border border-slate-100/50 dark:border-slate-800 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm shadow-2xs">
                          {influencer.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="font-extrabold text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                              {influencer.name}
                            </span>
                            {influencer.verified && (
                              <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-white text-[8px] font-bold flex items-center justify-center">
                                ✓
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium block">
                            @{influencer.username}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 px-2 py-0.5 rounded-lg text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          {getPlatformIcon(influencer.platform)}
                          <span className="capitalize">{influencer.platform}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-slate-800 dark:text-slate-100 block">
                            {formatFollowers(influencer.followers_count)}
                          </span>
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 font-bold block uppercase tracking-wider">
                            Followers
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
