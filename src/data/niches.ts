// Modern comprehensive niche list for creators and influencers
export const ALL_NICHES = [
  "Education",
  "Technology",
  "Business",
  "Finance",
  "Investment",
  "Trading",
  "Marketing",
  "Digital Marketing",
  "Fashion",
  "Beauty",
  "Lifestyle",
  "Fitness",
  "Health",
  "Food",
  "Travel",
  "Gaming",
  "Entertainment",
  "Comedy",
  "Memes",
  "Motivation",
  "Podcast",
  "Music",
  "Dance",
  "Photography",
  "Art",
  "News",
  "Automobile",
  "Sports",
  "Parenting",
  "Luxury",
  "Real Estate",
  "AI",
  "Software Development",
  "Web Development",
  "Personal Branding",
  "Other"
] as const;

export type NicheType = typeof ALL_NICHES[number];

// Comprehensive language list for creators
export const ALL_LANGUAGES = [
  "English",
  "Hindi",
  "Telugu",
  "Tamil",
  "Kannada",
  "Malayalam",
  "Marathi",
  "Gujarati",
  "Punjabi",
  "Bengali",
  "Odia",
  "Urdu",
  "Assamese"
] as const;

export type LanguageType = typeof ALL_LANGUAGES[number];
