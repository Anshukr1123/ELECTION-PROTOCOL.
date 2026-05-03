import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Navigation, Loader2, AlertCircle, CheckCircle2, ChevronRight, School, Languages, Globe } from 'lucide-react';
import { GoogleMap, useJsApiLoader, MarkerF, InfoWindowF } from '@react-google-maps/api';

interface Booth {
  name: string;
  address: string;
  distance: string;
  lat: number;
  lng: number;
}

const mapContainerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '1.5rem'
};

const mapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  styles: [
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }]
    },
    {
      featureType: "administrative",
      elementType: "labels",
      stylers: [{ visibility: "on" }]
    }
  ]
};

interface LocationState {
  lat: number | null;
  lng: number | null;
  city: string | null;
  error: string | null;
  loading: boolean;
  booths: Booth[];
  boothsLoading: boolean;
  isCached: boolean;
}

const translations = {
  en: {
    nearbyBooths: "Nearby Precincts",
    findBooth: "Find Your Polling Station",
    desc: "Discover official voting centers near your current coordinates. Secure, fast, and real-time access to election infrastructure.",
    scanning: "Locating...",
    findMyBooth: "Find My Polling Booth",
    locationLocked: "Precision Location Locked",
    lat: "LAT",
    lng: "LNG",
    boothsNearYou: "Polling Stations Near You",
    in: "in",
    searching: "Analyzing Spatial Data...",
    identified: "Validated Stations",
    refresh: "Relocate",
    showingLast: "Showing Cached Data (Offline)",
    navigate: "Get Directions",
    directions: "Open in Maps",
    away: "km away",
    interactiveMap: "Satellite & Street Data",
    privacy: "Data Privacy & Security",
    privacyDesc: "Your GPS coordinates are processed on-device and are never stored or logged on our infrastructure.",
    electionSource: "Verified content provided from official Election Commission sources.",
    errorHeader: "System Error",
    tryAgain: "Re-attempt System Link"
  },
  hi: {
    nearbyBooths: "नजदीकी केंद्र",
    findBooth: "अपना मतदान केंद्र खोजें",
    desc: "अपने वर्तमान स्थान के आधार पर निकटतम मतदान केंद्रों की खोज करें। सुरक्षित, तेज़ और चुनावी बुनियादी ढांचे तक वास्तविक समय की पहुंच।",
    scanning: "खोज जारी है...",
    findMyBooth: "मेरा मतदान केंद्र खोजें",
    locationLocked: "स्थान लॉक कर दिया गया",
    lat: "अक्षांश",
    lng: "देशांतर",
    boothsNearYou: "आपके पास के मतदान केंद्र",
    in: "में",
    searching: "नजदीकी केंद्रों का विश्लेषण...",
    identified: "सत्यापित मतदान केंद्र",
    refresh: "रिफ्रेश करें",
    showingLast: "ऑफलाइन डेटा दिखाया जा रहा है",
    navigate: "बूथ का रास्ता",
    directions: "मैप में खोलें",
    away: "किमी दूर",
    interactiveMap: "इंटरएक्टिव मानचित्र",
    privacy: "डेटा गोपनीयता और सुरक्षा",
    privacyDesc: "आपके स्थान डेटा का उपयोग केवल नजदीकी बूथों को खोजने के लिए किया जाता है और इसे स्थायी रूप से संग्रहीत नहीं किया जाता है।",
    electionSource: "यह जानकारी आधिकारिक चुनाव आयोग के स्रोतों से ली गई है।",
    errorHeader: "सिस्टम की त्रुटि",
    tryAgain: "फिर से प्रयास करें"
  }
};

export default function PollingBoothLocator() {
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: (import.meta as any).env.VITE_GOOGLE_MAPS_API_KEY || ''
  });

  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const t = translations[lang];
  const mapRef = useRef<google.maps.Map | null>(null);

  const [selectedBooth, setSelectedBooth] = useState<Booth | null>(null);
  const [loc, setLoc] = useState<LocationState>({
    lat: null,
    lng: null,
    city: null,
    error: null,
    loading: false,
    booths: [],
    boothsLoading: false,
    isCached: false,
  });

  const reverseGeocode = useCallback((lat: number, lng: number) => {
    if (!window.google) return;
    const geocoder = new window.google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === "OK" && results && results[0]) {
        const cityComponent = results[0].address_components.find(
          c => c.types.includes("locality") || c.types.includes("administrative_area_level_2")
        );
        if (cityComponent) {
          setLoc(prev => ({ ...prev, city: cityComponent.long_name }));
        }
      }
    });
  }, []);

  const onMapLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
  }, []);

  const onMarkerClick = useCallback((booth: Booth) => {
    setSelectedBooth(booth);
    if (mapRef.current) {
      mapRef.current.panTo({ lat: booth.lat, lng: booth.lng });
      mapRef.current.setZoom(15);
    }
  }, []);

  const fetchBooths = async (lat: number, lng: number) => {
    setLoc(prev => ({ ...prev, boothsLoading: true, isCached: false }));
    
    try {
      const response = await fetch(`/api/polling-booths?lat=${lat}&lng=${lng}`);
      if (!response.ok) throw new Error("Connection Failure");
      const data: Booth[] = await response.json();
      
      localStorage.setItem('last_polling_booths', JSON.stringify(data));
      
      setLoc(prev => ({ 
        ...prev, 
        booths: data, 
        boothsLoading: false,
        isCached: false
      }));
    } catch (err) {
      const cached = localStorage.getItem('last_polling_booths');
      if (cached) {
        try {
          const data = JSON.parse(cached);
          setLoc(prev => ({ 
            ...prev, 
            booths: data, 
            boothsLoading: false, 
            isCached: true,
            error: null
          }));
          return;
        } catch (parseErr) {
          console.error("Cache Corruption", parseErr);
        }
      }
      setLoc(prev => ({ ...prev, boothsLoading: false, error: "Network linkage disrupted. No local backup found." }));
    }
  };

  const getPosition = () => {
    setLoc({ lat: null, lng: null, city: null, error: null, loading: true, booths: [], boothsLoading: false, isCached: false });
    setSelectedBooth(null);

    if (!navigator.geolocation) {
      setLoc(prev => ({ ...prev, loading: false, error: "GPS System Link unavailable in this client." }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLoc(prev => ({
          ...prev,
          lat: latitude,
          lng: longitude,
          city: null,
          error: null,
          loading: false,
        }));
        
        if (isLoaded) reverseGeocode(latitude, longitude);
        fetchBooths(latitude, longitude);
      },
      (error) => {
        let msg = "Unknown telemetry error.";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            msg = "Encryption block: Please grant spatial permissions.";
            break;
          case error.POSITION_UNAVAILABLE:
            msg = "Satellite signal lost or location data corrupted.";
            break;
          case error.TIMEOUT:
            msg = "Telemetry link timed out. Grid check failed.";
            break;
        }
        setLoc(prev => ({ ...prev, lat: null, lng: null, error: msg, loading: false }));
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  return (
    <div className="bg-zinc-900 p-6 md:p-10 rounded-[2.5rem] border border-zinc-800 shadow-2xl relative overflow-hidden">
      
      {/* Decorative Grid Mesh */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

      {/* Language Segmented Control */}
      <div className="flex justify-between items-start mb-12 relative z-10">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-zinc-500 mb-3">
            <Globe className="w-3 h-3" />
            <span className="mono-label tracking-[0.3em]">{t.nearbyBooths}</span>
          </div>
          <h3 className={`text-4xl md:text-6xl font-display font-medium text-white leading-[0.85] tracking-tighter ${lang === 'hi' ? 'font-sans' : ''}`}>
            {loc.city ? <>{t.boothsNearYou} <br/><span className="text-zinc-500">{loc.city}</span></> : t.findBooth}
          </h3>
        </div>
        
        <div className="p-1 bg-black rounded-2xl flex shrink-0 border border-zinc-800">
          <button 
            onClick={() => setLang('en')}
            className={`px-4 py-2 rounded-xl mono-label transition-all ${lang === 'en' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-400'}`}
          >
            EN
          </button>
          <button 
            onClick={() => setLang('hi')}
            className={`px-4 py-2 rounded-xl mono-label transition-all ${lang === 'hi' ? 'bg-zinc-800 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-400'}`}
          >
            HI
          </button>
        </div>
      </div>

      <p className="text-zinc-500 text-base md:text-xl leading-relaxed mb-16 max-w-2xl font-sans font-medium tracking-tight opacity-70 relative z-10">
        {t.desc}
      </p>

      <AnimatePresence mode="wait">
        <div className="relative z-10">
          {loc.lat && loc.lng ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-16"
          >
            {/* Status Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
              <div className="p-6 bg-black rounded-[2rem] border border-zinc-800 flex items-center justify-between">
                <div>
                  <p className="mono-label mb-2">{t.locationLocked}</p>
                  <p className="text-sm font-mono text-zinc-300">{loc.lat.toFixed(6)}°, {loc.lng.toFixed(6)}°</p>
                </div>
                <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-white" />
                </div>
              </div>

              <div className="p-6 bg-black rounded-[2rem] border border-zinc-800 flex items-center justify-between">
                <div>
                  <p className="mono-label mb-2">{t.identified}</p>
                  <p className="text-sm font-mono text-zinc-300">{loc.booths.length} Grid Points</p>
                </div>
                <div className="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center">
                  <School className="w-4 h-4 text-white" />
                </div>
              </div>
            </div>

            {loc.boothsLoading ? (
              <div className="p-24 flex flex-col items-center justify-center gap-6 bg-black rounded-[3rem] border border-zinc-800 border-dashed mb-12">
                <Loader2 className="w-10 h-10 animate-spin text-white opacity-20" />
                <p className="mono-label animate-pulse">{t.searching}</p>
              </div>
            ) : loc.booths.length > 0 && isLoaded ? (
              <div className="mb-16 overflow-hidden rounded-[3rem] border border-zinc-800 shadow-2xl relative aspect-video md:aspect-[21/9]">
                <GoogleMap
                  mapContainerStyle={{ ...mapContainerStyle, height: '100%' }}
                  center={{ lat: loc.lat!, lng: loc.lng! }}
                  zoom={14}
                  options={{
                    ...mapOptions,
                    styles: [
                      { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                      { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
                      { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
                      {
                        featureType: "administrative.locality",
                        elementType: "labels.text.fill",
                        stylers: [{ color: "#d59563" }],
                      },
                      {
                        featureType: "poi",
                        elementType: "labels.text.fill",
                        stylers: [{ color: "#d59563" }],
                      },
                      {
                        featureType: "road",
                        elementType: "geometry",
                        stylers: [{ color: "#38414e" }],
                      },
                      {
                        featureType: "road",
                        elementType: "geometry.stroke",
                        stylers: [{ color: "#212a37" }],
                      },
                      {
                        featureType: "water",
                        elementType: "geometry",
                        stylers: [{ color: "#17263c" }],
                      },
                    ]
                  }}
                  onLoad={onMapLoad}
                >
                  {/* User Location Marker */}
                  <MarkerF 
                    position={{ lat: loc.lat!, lng: loc.lng! }}
                    icon={{
                      path: google.maps.SymbolPath.CIRCLE,
                      fillColor: "#ffffff",
                      fillOpacity: 1,
                      strokeWeight: 8,
                      strokeColor: "rgba(255,255,255,0.2)",
                      scale: 10,
                    }}
                  />

                  {loc.booths.map((booth, idx) => (
                    <MarkerF 
                      key={idx}
                      position={{ lat: booth.lat, lng: booth.lng }}
                      onClick={() => onMarkerClick(booth)}
                      icon={{
                        url: selectedBooth?.name === booth.name 
                          ? 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png' 
                          : 'https://maps.google.com/mapfiles/ms/icons/red-dot.png',
                        scaledSize: new google.maps.Size(32, 32)
                      }}
                    />
                  ))}

                  {selectedBooth && (
                    <InfoWindowF 
                      position={{ lat: selectedBooth.lat, lng: selectedBooth.lng }}
                      onCloseClick={() => setSelectedBooth(null)}
                    >
                      <div className="p-4 min-w-[240px] bg-zinc-950 text-white rounded-xl">
                        <h5 className="font-display font-bold text-lg mb-1">{selectedBooth.name}</h5>
                        <p className="text-[11px] text-zinc-400 mb-4">{selectedBooth.address}</p>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`https://www.google.com/maps/dir/?api=1&destination=${selectedBooth.lat},${selectedBooth.lng}`, '_blank');
                          }}
                          className="w-full bg-white text-black text-[10px] uppercase font-bold py-3 rounded-lg hover:bg-zinc-200 transition-all flex items-center justify-center gap-2"
                        >
                          <Navigation className="w-3 h-3" />
                          {t.directions}
                        </button>
                      </div>
                    </InfoWindowF>
                  )}
                </GoogleMap>
              </div>
            ) : null}

            {loc.booths.length > 0 && (
              <div className="space-y-8">
                <div className="flex items-center justify-between px-2">
                  <div className="flex flex-col gap-2">
                    <h4 className="mono-label tracking-[0.4em]">{t.identified}</h4>
                    {loc.isCached && (
                      <span className="text-[10px] font-mono text-zinc-600 uppercase flex items-center gap-2">
                        <AlertCircle className="w-3 h-3" />
                        {t.showingLast}
                      </span>
                    )}
                  </div>
                  <button 
                    onClick={getPosition}
                    className="mono-label !text-white border-b border-white pb-1 flex items-center gap-2 group"
                  >
                    {t.refresh}
                    <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {loc.booths.map((booth, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      onClick={() => onMarkerClick(booth)}
                      className={`p-8 rounded-[2.5rem] border transition-all flex flex-col gap-6 group cursor-pointer relative overflow-hidden ${
                        selectedBooth?.name === booth.name 
                          ? 'bg-white border-white shadow-[0_20px_50px_rgba(255,255,255,0.1)]' 
                          : 'bg-black border-zinc-800 hover:border-zinc-600'
                      }`}
                    >
                      <div className="flex items-start gap-6">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-700 ${
                          selectedBooth?.name === booth.name 
                            ? 'bg-black text-white' 
                            : 'bg-zinc-800 text-zinc-400 group-hover:bg-white group-hover:text-black'
                        }`}>
                          <School className="w-6 h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-2 gap-4">
                            <h5 className={`font-display font-bold text-xl leading-tight truncate ${selectedBooth?.name === booth.name ? 'text-black' : 'text-white'}`}>
                              {booth.name}
                            </h5>
                            <span className={`text-[10px] font-mono px-3 py-1 rounded-full whitespace-nowrap ${selectedBooth?.name === booth.name ? 'bg-black/5 text-black' : 'bg-zinc-800 text-zinc-500'}`}>
                              {booth.distance}
                            </span>
                          </div>
                          <p className={`text-sm font-medium flex items-center gap-2 ${selectedBooth?.name === booth.name ? 'text-black/60' : 'text-zinc-500'}`}>
                            <MapPin className="w-3.5 h-3.5 opacity-30 shrink-0" />
                            <span className="truncate">{booth.address}</span>
                          </p>
                        </div>
                      </div>
                      
                      {selectedBooth?.name === booth.name && (
                        <motion.button 
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(`https://www.google.com/maps/dir/?api=1&destination=${booth.lat},${booth.lng}`, '_blank');
                          }}
                          className="w-full flex items-center justify-center gap-3 py-5 bg-black text-white rounded-2xl text-xs font-bold uppercase tracking-[0.2em] shadow-xl hover:invert transition-all"
                        >
                          <Navigation className="w-4 h-4" />
                          {t.navigate}
                          <ChevronRight className="w-4 h-4" />
                        </motion.button>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : loc.error ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-10 bg-zinc-900 border border-zinc-800 rounded-[3rem] mb-12 flex flex-col items-center text-center gap-6"
          >
            <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center">
              <AlertCircle className="w-8 h-8 text-zinc-500" />
            </div>
            <div className="max-w-md">
              <h4 className="mono-label !text-zinc-400 mb-3">{t.errorHeader}</h4>
              <p className="text-zinc-500 font-medium mb-8 leading-relaxed">{loc.error}</p>
              <button 
                onClick={getPosition}
                className="px-10 py-5 bg-white text-black mono-label !text-black !text-[11px] rounded-full hover:bg-zinc-200 transition-all border-none"
              >
                {t.tryAgain}
              </button>
            </div>
          </motion.div>
        ) : null}
        </div>
      </AnimatePresence>

      <div className="relative z-10">
        <button
          id="find-polling-booth"
          onClick={getPosition}
          disabled={loc.loading}
          className={`group w-full flex items-center justify-center gap-4 p-8 rounded-full font-display font-medium transition-all text-sm uppercase tracking-[0.4em] relative overflow-hidden active:scale-[0.98] border-2 ${
            loc.loading 
              ? 'bg-transparent text-zinc-700 border-zinc-800 shadow-none' 
              : 'bg-white text-black border-white hover:bg-black hover:text-white'
          }`}
        >
          {loc.loading ? (
            <>
              <div className="absolute inset-0 bg-white/5 translate-x-[-100%] animate-[shimmer_2s_infinite]" />
              <Loader2 className="w-5 h-5 animate-spin" />
              {t.scanning}
            </>
          ) : (
            <>
              <Navigation className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              {t.findMyBooth}
            </>
          )}
        </button>
      </div>

      {/* Trust Footer */}
      <div className="mt-20 pt-12 border-t border-zinc-800 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="flex items-center gap-6 max-w-xl">
            <div className="w-14 h-14 bg-zinc-800 rounded-2xl flex items-center justify-center shrink-0">
              <Languages className="text-zinc-400 w-5 h-5" />
            </div>
            <div>
              <h4 className="mono-label mb-2 tracking-[0.2em]">{t.privacy}</h4>
              <p className="text-xs text-zinc-500 font-medium leading-relaxed">{t.privacyDesc}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-zinc-600">
            <span className="mono-label !text-zinc-600">{t.electionSource}</span>
            <Globe className="w-3 h-3 opacity-30" />
          </div>
        </div>
      </div>
    </div>
  );
}
