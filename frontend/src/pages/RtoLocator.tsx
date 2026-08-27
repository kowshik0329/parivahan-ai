import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Search, Compass, Phone, Clock } from 'lucide-react';

// Fix default marker icon issues in React builds with Leaflet
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const RtoLocator: React.FC = () => {
  const [offices, setOffices] = useState<any[]>([]);
  const [filteredOffices, setFilteredOffices] = useState<any[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  
  // Filters
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeOffice, setActiveOffice] = useState<any>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.Marker[]>([]);

  // Fetch seeded offices
  useEffect(() => {
    const fetchOffices = async () => {
      try {
        const res = await api.get('/rto-offices');
        setOffices(res.data);
        setFilteredOffices(res.data);

        // Get unique states
        const uniqueStates = Array.from(new Set(res.data.map((o: any) => o.state))) as string[];
        setStates(uniqueStates);
      } catch (err) {
        console.error('Failed to load RTO offices:', err);
      }
    };
    fetchOffices();
  }, []);

  // Update districts list when state changes
  useEffect(() => {
    if (selectedState) {
      const filtered = offices.filter(o => o.state === selectedState);
      const uniqueDistricts = Array.from(new Set(filtered.map(o => o.district))) as string[];
      setDistricts(uniqueDistricts);
    } else {
      setDistricts([]);
    }
    setSelectedDistrict('');
  }, [selectedState, offices]);

  // Apply filters
  useEffect(() => {
    let result = offices;

    if (selectedState) {
      result = result.filter(o => o.state === selectedState);
    }
    if (selectedDistrict) {
      result = result.filter(o => o.district === selectedDistrict);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(o => 
        o.name.toLowerCase().includes(q) || 
        o.address.toLowerCase().includes(q)
      );
    }

    setFilteredOffices(result);
  }, [selectedState, selectedDistrict, searchQuery, offices]);

  // Initialize Map
  useEffect(() => {
    // Standard starting coordinates for India
    const map = L.map('rto-map').setView([20.5937, 78.9629], 5);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Sync Markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    if (filteredOffices.length === 0) return;

    const bounds: L.LatLngTuple[] = [];

    filteredOffices.forEach(office => {
      const marker = L.marker([office.lat, office.lng])
        .addTo(map)
        .bindPopup(`
          <div style="font-family: sans-serif; font-size: 11px;">
            <strong style="color: #000080; font-size: 13px;">${office.name}</strong>
            <p style="margin: 5px 0;">${office.address}</p>
            <p style="margin: 2px 0;"><strong>Phone:</strong> ${office.contact}</p>
            <p style="margin: 2px 0;"><strong>Working Hours:</strong> ${office.workingHours}</p>
          </div>
        `);
      
      marker.on('click', () => {
        setActiveOffice(office);
      });

      markersRef.current.push(marker);
      bounds.push([office.lat, office.lng]);
    });

    // Auto-fit markers to view bounds
    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [filteredOffices]);

  const handleFocusOffice = (office: any) => {
    setActiveOffice(office);
    const map = mapRef.current;
    if (map) {
      map.setView([office.lat, office.lng], 14, { animate: true });
      // Find and open popup
      const marker = markersRef.current.find(m => {
        const latlng = m.getLatLng();
        return latlng.lat === office.lat && latlng.lng === office.lng;
      });
      if (marker) {
        marker.openPopup();
      }
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl min-h-screen space-y-6 flex flex-col">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white font-sans flex items-center gap-1.5">
          <Compass className="text-saffron-500" />
          RTO Office Locator
        </h2>
        <p className="text-xs text-slate-500">Locate offices, verify daily capacity slots, and check working hours.</p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-sm grid grid-cols-1 sm:grid-cols-4 gap-3 items-center">
        {/* Search */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, address..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:border-saffron-500"
          />
          <Search size={14} className="absolute left-3 top-3.5 text-slate-400" />
        </div>

        {/* State Filter */}
        <select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:border-saffron-500"
        >
          <option value="">-- All States --</option>
          {states.map(s => <option key={s} value={s}>{s}</option>)}
        </select>

        {/* District Filter */}
        <select
          value={selectedDistrict}
          disabled={!selectedState}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:outline-none focus:border-saffron-500 disabled:opacity-40"
        >
          <option value="">-- All Districts --</option>
          {districts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>

        {/* Reset Buttons */}
        <button
          onClick={() => {
            setSelectedState('');
            setSelectedDistrict('');
            setSearchQuery('');
            setActiveOffice(null);
          }}
          className="py-2 px-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 transition-all"
        >
          Reset Filters
        </button>
      </div>

      {/* Main split display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 h-[500px]">
        {/* Left List Pane */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-y-auto p-4 space-y-3 h-full">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            Matching Locations ({filteredOffices.length})
          </span>
          {filteredOffices.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-10">No offices match the selected filter criteria.</p>
          ) : (
            filteredOffices.map(o => {
              const isActive = activeOffice?._id === o._id;
              return (
                <div
                  key={o._id}
                  onClick={() => handleFocusOffice(o)}
                  className={`p-4 border rounded-xl text-left cursor-pointer transition-all duration-200 ${
                    isActive 
                      ? 'border-saffron-500 bg-saffron-500/10'
                      : 'border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700/60 bg-slate-50/50 dark:bg-slate-800/20'
                  }`}
                >
                  <div className="font-bold text-xs text-slate-800 dark:text-slate-200 flex items-center gap-1">
                    <MapPin size={12} className="text-saffron-500" />
                    {o.name}
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{o.address}</p>
                  
                  <div className="flex gap-4 mt-3 text-[9px] text-slate-400 font-medium">
                    <span className="flex items-center gap-0.5">
                      <Phone size={10} />
                      {o.contact}
                    </span>
                    <span className="flex items-center gap-0.5">
                      <Clock size={10} />
                      {o.workingHours}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Map Pane */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm relative h-full">
          <div id="rto-map" className="w-full h-full z-10" />
        </div>
      </div>
    </div>
  );
};

export default RtoLocator;
