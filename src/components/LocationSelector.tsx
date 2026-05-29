import React, { useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { indianStates, indianCities, getLocationString } from "@/data/locations";

interface LocationSelectorProps {
  value: string;
  onChange: (location: string) => void;
  label?: string;
  placeholder?: string;
  className?: string;
}

export default function LocationSelector({ 
  value, 
  onChange, 
  label = "Location",
  placeholder = "Select location",
  className 
}: LocationSelectorProps) {
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [pendingCity, setPendingCity] = useState("");

  // Parse existing value on mount and when it changes
  React.useEffect(() => {
    if (!value) {
      setSelectedState("");
      setSelectedCity("");
      setPendingCity("");
      return;
    }
    if (value.includes(',')) {
      const [partA, partB] = value.split(',').map(s => s.trim());
      const stateA = indianStates.find(s => s.name === partA || s.id === partA);
      const stateB = indianStates.find(s => s.name === partB || s.id === partB);

      if (stateA && !stateB) {
        setSelectedState(stateA.id);
        setPendingCity(partB);
        return;
      }
      if (stateB && !stateA) {
        setSelectedState(stateB.id);
        setPendingCity(partA);
        return;
      }
      if (stateA && stateB) {
        // Ambiguous, default to city first (partA), state second (partB)
        setSelectedState(stateB.id);
        setPendingCity(partA);
        return;
      }
      // If no state match found, do not change selections
    }
    // Handle values that are only state (name or id)
    const stateOnly = indianStates.find(s => s.name === value || s.id === value);
    if (stateOnly) {
      setSelectedState(stateOnly.id);
      setSelectedCity("");
      setPendingCity("");
    }
  }, [value]);

  // Apply pending city after state is set to avoid Radix Select race
  React.useEffect(() => {
    if (selectedState && pendingCity) {
      setSelectedCity(pendingCity);
      setPendingCity("");
    }
  }, [selectedState, pendingCity]);

  const handleStateChange = (stateId: string) => {
    setSelectedState(stateId);
    setSelectedCity("");
    setPendingCity("");
    // Do not override parent location until a city is selected
  };

  const handleCityChange = (city: string) => {
    setSelectedCity(city);
    const state = indianStates.find(s => s.id === selectedState)?.name;
    if (state) {
      onChange(getLocationString(city, state));
    }
  };

  const availableCities = selectedState ? (indianCities[selectedState as keyof typeof indianCities] || []) : [];
  // Ensure preselected city shows even if not in list
  const citiesToShow = selectedCity && !availableCities.includes(selectedCity)
    ? [selectedCity, ...availableCities]
    : availableCities;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && <Label className="text-sm font-medium">{label}</Label>}
      <div className="grid grid-cols-2 gap-2">
        <Select value={selectedState} onValueChange={handleStateChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select state" />
          </SelectTrigger>
          <SelectContent>
            {indianStates.map(state => (
              <SelectItem key={state.id} value={state.id}>
                {state.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select 
          value={selectedCity} 
          onValueChange={handleCityChange}
          disabled={!selectedState}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select city" />
          </SelectTrigger>
          <SelectContent>
            {citiesToShow.map(city => (
              <SelectItem key={city} value={city}>
                {city}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}