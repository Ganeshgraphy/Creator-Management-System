import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Upload, Download, RefreshCw, FileSpreadsheet, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import * as XLSX from 'xlsx';

interface ExcelRow {
  'Creator Name': string;
  'Platform': string;
  'Followers': string;
  'Instagram Link': string;
  'Category': string;
  'Location': string;
  'Gender': string;
  'Language': string;
  'Mobile Number': string;
  'E-Mail': string;
  'Commercails': string;
  'Previously Worked': string;
}

export default function BulkUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<any[]>([]);
  const { toast } = useToast();

  const parseFollowerCount = (followingStr: string): number => {
    if (!followingStr) return 0;
    
    const cleanStr = followingStr.toString().toLowerCase().replace(/[,\s]/g, '');
    
    if (cleanStr.includes('k')) {
      return Math.round(parseFloat(cleanStr.replace('k', '')) * 1000);
    } else if (cleanStr.includes('m')) {
      return Math.round(parseFloat(cleanStr.replace('m', '')) * 1000000);
    } else if (cleanStr.includes('b')) {
      return Math.round(parseFloat(cleanStr.replace('b', '')) * 1000000000);
    }
    
    return parseInt(cleanStr) || 0;
  };

  const extractUsernameFromUrl = (url: string): string => {
    if (!url) return '';
    
    try {
      const cleanUrl = url.replace(/\/$/, ''); // Remove trailing slash
      let username = '';
      
      // Extract username from URL path or query parameters
      if (cleanUrl.includes('instagram.com/')) {
        const parts = cleanUrl.split('/');
        const instagramIndex = parts.findIndex(part => part.includes('instagram.com'));
        if (instagramIndex !== -1 && parts[instagramIndex + 1]) {
          username = parts[instagramIndex + 1].split('?')[0]; // Remove query parameters
        }
      } else {
        // Fallback: take the last part of the URL
        const parts = cleanUrl.split('/');
        username = parts[parts.length - 1].split('?')[0];
      }
      
      // Remove @ if present and clean the username
      username = username.replace('@', '').trim();
      
      return username;
    } catch (error) {
      return '';
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      parseExcelFile(selectedFile);
    }
  };

  const parseExcelFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet) as ExcelRow[];
        
        console.log('Parsed Excel data:', jsonData);
        setPreview(jsonData.slice(0, 5)); // Show first 5 rows as preview
      } catch (error) {
        console.error('Error parsing Excel file:', error);
        toast({
          title: "Error",
          description: "Failed to parse Excel file. Please check the format.",
          variant: "destructive"
        });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleBulkUpload = async () => {
    if (!file) return;

    setLoading(true);
    
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet) as ExcelRow[];

          const influencers = jsonData.map((row) => {
            const genderValue = row['Gender']?.toLowerCase();
            let gender: 'male' | 'female' | 'not_specified' = 'not_specified';
            if (genderValue === 'female') gender = 'female';
            else if (genderValue === 'male') gender = 'male';
            
            return {
              name: row['Creator Name'] || '',
              username: extractUsernameFromUrl(row['Instagram Link'] || ''),
              platform: 'instagram' as const,
              followers_count: parseFollowerCount(row['Followers'] || ''),
              gender,
              location: row['Location'] || null,
              niche: row['Category'] ? [row['Category']] : null,
              language: row['Language'] || null,
              bio: null,
              email: row['E-Mail'] || null,
              phone: row['Mobile Number'] || null
            };
          }).filter(inf => inf.name); // Include all rows with names, duplicates allowed

          console.log('Processed influencer data:', influencers);

          if (influencers.length === 0) {
            throw new Error('No valid influencer data found in the file');
          }

          // Check for existing usernames in database
          const usernames = influencers.map(inf => inf.username).filter(Boolean);
          const { data: existingInfluencers } = await supabase
            .from('influencers')
            .select('username')
            .in('username', usernames);

          const existingUsernames = new Set(existingInfluencers?.map(inf => inf.username) || []);
          
          // Separate duplicates from new records
          const duplicates = influencers.filter(inf => existingUsernames.has(inf.username));
          const newInfluencers = influencers.filter(inf => !existingUsernames.has(inf.username));

          // Show duplicate information
          if (duplicates.length > 0) {
            const duplicateNames = duplicates.map(inf => `${inf.name} (@${inf.username})`).join(', ');
            toast({
              title: "Duplicate Records Found",
              description: `${duplicates.length} duplicate(s) skipped: ${duplicateNames}`,
              variant: "destructive"
            });
          }

          // Insert only new records
          if (newInfluencers.length > 0) {
            const { error } = await supabase
              .from('influencers')
              .insert(newInfluencers);

            if (error) throw error;

            toast({
              title: "Success!",
              description: `Successfully uploaded ${newInfluencers.length} new influencer profiles. ${duplicates.length > 0 ? `${duplicates.length} duplicates were skipped.` : ''}`,
            });
          } else if (duplicates.length > 0) {
            toast({
              title: "No New Records",
              description: "All records were duplicates and have been skipped.",
              variant: "destructive"
            });
          }

          // Reset form
          setFile(null);
          setPreview([]);
          // Reset file input
          const fileInput = document.getElementById('excel-file') as HTMLInputElement;
          if (fileInput) fileInput.value = '';

        } catch (error) {
          console.error('Error processing file:', error);
          toast({
            title: "Error",
            description: error instanceof Error ? error.message : "Failed to upload influencers. Please try again.",
            variant: "destructive"
          });
        } finally {
          setLoading(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error('Error reading file:', error);
      setLoading(false);
      toast({
        title: "Error",
        description: "Failed to read file. Please try again.",
        variant: "destructive"
      });
    }
  };

  const downloadTemplate = () => {
    const templateData = [
      {
        'Creator Name': 'Usha sweety',
        'Platform': 'Insta',
        'Followers': '201k',
        'Instagram Link': 'https://www.instagram.com/usha_sweety23?igsh=MXE5M3c4Z3VuYjd4&utm_source=',
        'Category': 'Entertainment',
        'Location': 'Hyderabad',
        'Gender': 'Female',
        'Language': 'Telugu',
        'Mobile Number': '7671837804',
        'E-Mail': '',
        'Commercails': '',
        'Previously Worked': ''
      },
      {
        'Creator Name': 'John Doe',
        'Platform': 'Instagram',
        'Followers': '500K',
        'Instagram Link': 'https://www.instagram.com/johndoe/',
        'Category': 'Lifestyle',
        'Location': 'Mumbai',
        'Gender': 'Male',
        'Language': 'Hindi',
        'Mobile Number': '',
        'E-Mail': 'john@example.com',
        'Commercails': '',
        'Previously Worked': ''
      }
    ];

    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Influencers');
    XLSX.writeFile(wb, 'influencer_template.xlsx');
  };

  return (
    <div className="space-y-6">
      <Card className="border-0 shadow-soft">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Bulk Upload from Excel
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Upload an Excel file with columns: <strong>Creator Name</strong>, <strong>Platform</strong>, <strong>Followers</strong>, <strong>Instagram Link</strong>, <strong>Category</strong>, <strong>Location</strong>, <strong>Gender</strong>, <strong>Language</strong>, <strong>Mobile Number</strong>, <strong>E-Mail</strong>, etc. Not all columns are required.
            </AlertDescription>
          </Alert>

          <div className="flex gap-4">
            <Button 
              onClick={downloadTemplate}
              variant="outline"
              className="flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Download Template
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="excel-file" className="text-sm font-medium">Excel File *</Label>
            <Input
              id="excel-file"
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileChange}
              className="h-11"
            />
          </div>

          {preview.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Preview (First 5 rows)</Label>
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-muted p-3 border-b">
                  <div className="grid grid-cols-6 gap-2 text-xs font-medium">
                    <div>Name</div>
                    <div>Platform</div>
                    <div>Followers</div>
                    <div>Username</div>
                    <div>Category</div>
                    <div>Language</div>
                  </div>
                </div>
                <div className="divide-y">
                  {preview.map((row, index) => (
                    <div key={index} className="p-3">
                      <div className="grid grid-cols-6 gap-2 text-xs">
                        <div className="truncate">{row['Creator Name']}</div>
                        <div className="truncate">{row['Platform']}</div>
                        <div className="truncate">{row['Followers']}</div>
                        <div className="truncate text-muted-foreground">
                          {extractUsernameFromUrl(row['Instagram Link'])}
                        </div>
                        <div className="truncate">{row['Category']}</div>
                        <div className="truncate">{row['Language']}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <Button 
            onClick={handleBulkUpload}
            disabled={!file || loading}
            className="w-full h-12 text-base font-medium"
          >
            {loading ? (
              <RefreshCw className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <Upload className="h-5 w-5 mr-2" />
            )}
            {loading ? 'Uploading...' : 'Upload Influencers'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}