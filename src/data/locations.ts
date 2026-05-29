// Indian States and Cities data
export const indianStates = [
  { id: "AN", name: "Andaman and Nicobar Islands" },
  { id: "AP", name: "Andhra Pradesh" },
  { id: "AR", name: "Arunachal Pradesh" },
  { id: "AS", name: "Assam" },
  { id: "BR", name: "Bihar" },
  { id: "CH", name: "Chandigarh" },
  { id: "CT", name: "Chhattisgarh" },
  { id: "DN", name: "Dadra and Nagar Haveli" },
  { id: "DD", name: "Daman and Diu" },
  { id: "DL", name: "Delhi" },
  { id: "GA", name: "Goa" },
  { id: "GJ", name: "Gujarat" },
  { id: "HR", name: "Haryana" },
  { id: "HP", name: "Himachal Pradesh" },
  { id: "JK", name: "Jammu and Kashmir" },
  { id: "JH", name: "Jharkhand" },
  { id: "KA", name: "Karnataka" },
  { id: "KL", name: "Kerala" },
  { id: "LD", name: "Lakshadweep" },
  { id: "MP", name: "Madhya Pradesh" },
  { id: "MH", name: "Maharashtra" },
  { id: "MN", name: "Manipur" },
  { id: "ML", name: "Meghalaya" },
  { id: "MZ", name: "Mizoram" },
  { id: "NL", name: "Nagaland" },
  { id: "OR", name: "Odisha" },
  { id: "PY", name: "Puducherry" },
  { id: "PB", name: "Punjab" },
  { id: "RJ", name: "Rajasthan" },
  { id: "SK", name: "Sikkim" },
  { id: "TN", name: "Tamil Nadu" },
  { id: "TG", name: "Telangana" },
  { id: "TR", name: "Tripura" },
  { id: "UP", name: "Uttar Pradesh" },
  { id: "UT", name: "Uttarakhand" },
  { id: "WB", name: "West Bengal" }
];

export const indianCities = {
  "AP": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Rajahmundry", "Tirupati", "Kakinada"],
  "TG": ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam", "Mahbubnagar"],
  "KA": ["Bangalore", "Mysore", "Hubli", "Mangalore", "Belgaum", "Gulbarga", "Davanagere"],
  "TN": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Erode", "Tiruppur", "Vellore"],
  "MH": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad", "Solapur", "Kolhapur", "Thane"],
  "GJ": ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Junagadh"],
  "RJ": ["Jaipur", "Jodhpur", "Kota", "Bikaner", "Udaipur", "Ajmer", "Bharatpur"],
  "UP": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Varanasi", "Meerut", "Allahabad", "Bareilly"],
  "DL": ["New Delhi", "Central Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi"],
  "WB": ["Kolkata", "Asansol", "Siliguri", "Durgapur", "Bardhaman", "Malda"],
  "KL": ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Kottayam"],
  "OR": ["Bhubaneswar", "Cuttack", "Rourkela", "Brahmapur", "Sambalpur"],
  "PB": ["Chandigarh", "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
  "HR": ["Gurugram", "Faridabad", "Hisar", "Panipat", "Ambala", "Karnal"],
  "JH": ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar"],
  "CT": ["Raipur", "Bhilai", "Bilaspur", "Korba", "Durg"],
  "MP": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain", "Sagar"],
  "AS": ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon"],
  "BR": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Darbhanga"],
  "GA": ["Panaji", "Vasco da Gama", "Margao", "Mapusa"],
  "HP": ["Shimla", "Dharamshala", "Solan", "Mandi", "Kullu"],
  "JK": ["Srinagar", "Jammu", "Anantnag", "Baramulla", "Udhampur"],
  "MN": ["Imphal", "Thoubal", "Ukhrul", "Churachandpur"],
  "ML": ["Shillong", "Tura", "Jowai", "Nongpoh"],
  "MZ": ["Aizawl", "Lunglei", "Saiha", "Champhai"],
  "NL": ["Kohima", "Dimapur", "Mokokchung", "Tuensang"],
  "SK": ["Gangtok", "Namchi", "Gyalshing", "Mangan"],
  "TR": ["Agartala", "Dharmanagar", "Udaipur", "Kailasahar"],
  "UT": ["Dehradun", "Haridwar", "Roorkee", "Haldwani"],
  "AN": ["Port Blair", "Car Nicobar"],
  "CH": ["Chandigarh"],
  "DN": ["Silvassa"],
  "DD": ["Daman", "Diu"],
  "LD": ["Kavaratti"],
  "PY": ["Puducherry", "Karaikal", "Mahe", "Yanam"]
};

export const getLocationString = (city: string, state: string) => {
  return `${city}, ${state}`;
};

export const parseLocationString = (location: string): { city: string; state: string } | null => {
  if (!location || !location.includes(',')) return null;
  const [city, state] = location.split(',').map(s => s.trim());
  return { city, state };
};