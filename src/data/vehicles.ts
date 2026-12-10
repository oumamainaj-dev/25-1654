export const PHOTO = {
  porsche: "photo-1503376780353-7e6692767b70",
  mercBlue: "photo-1552519507-da3b142c6e3d",
  mustangRed: "photo-1494976388531-d1058494cdd8",
  whiteSuv: "photo-1568605117036-5fe5e7bab0b7",
  lambo: "photo-1583121274602-3e2820c69888",
  blackCar: "photo-1580273916550-e323be2ae537",
  roadMustang: "photo-1502877338535-766e1452684a",
  interior: "photo-1449965408869-eaa3f722e40d",
  audi: "photo-1519641471654-76ce0107ad1b",
  engine: "photo-1486262715619-67b85e0b08d3",
  greyCar: "photo-1533473359331-0135ef1b58bf",
  tesla: "photo-1618843479313-40f8afb4b4d8",
  showroom: "photo-1517672651691-24622a91b550",
  suvRoad: "photo-1544620347-c4fd4a3d5957",
  keys: "photo-1541899481282-d53bffe3c35d",
  // Added — verified directly from unsplash.com search/photo pages (not guessed),
  // to fix cases where a vehicle's body type or brand didn't match its photo at all.
  pickupTruck: "photo-1547269257-ee55681ca2cd",   // "silver crew cab pickup truck on road"
  lexusRx: "photo-1657180220872-3cb760683349",     // tagged "lexus" on Unsplash — actual Lexus RX
  bmwSedan: "photo-1533239538464-b23ee39003da",    // tagged "bmw", "sedan" on Unsplash
  suvField: "photo-1603094539103-af7ea353eda4",    // "white SUV on brown grass field, daytime"
  suvMountain: "photo-1510776817148-07252939cf4d", // "SUV parked in front of building, mountains"
  nissanSuv: "photo-1603094540414-364b5748850f",   // tagged "Nissan" on Unsplash — white SUV, snow
  suvSunset: "photo-1603094538748-ccb39148dd1f",   // "white SUV on blue grass field during sunset"
  suvDesert: "photo-1708267416480-d139f1e0ec31",   // "jeep driving on desert road near cliff"
  jeepRocky: "photo-1603094541004-f31aeafaf0e6",   // "white and black jeep on grey rocky coast"
  suvGreyField: "photo-1603094539392-0d73239f4682", // "grey SUV in brown field, daytime"
};

/** Build an Unsplash delivery URL at an exact crop, OR pass through a real
 *  uploaded photo URL (Supabase Storage) unchanged if one is already given. */
/** Only photos the dealer uploaded (full URLs) count as real vehicle photos. Bundled stock-photo ids
 *  from the design are placeholders of *other* cars, so they are never shown against a named vehicle. */
export const realPhoto = (id?: string) => (id && /^https?:\/\//.test(id) ? id : "");

export function img(id: string, w: number, h: number) {
  if (/^https?:\/\//.test(id)) return id;
  return `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&auto=format&q=75`;
}

export type Klass = "Budget-Friendly" | "Mid-Range" | "Premium";
export type Lifestyle = "Family" | "Executive" | "Adventure" | "Eco-Friendly";
export type Origin = "Japan" | "Dubai" | "South Africa" | "Locally used" | "Brand new";

export type Vehicle = {
  id: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuel: "Petrol" | "Diesel" | "Hybrid" | "Electric" | "Plug-in Hybrid";
  gearbox: "Automatic" | "Manual" | "CVT" | "Single-speed";
  drive: "2WD" | "AWD" | "4WD";
  engine: string;
  body: string;
  seats: number;
  klass: Klass;
  lifestyles: Lifestyle[];
  origin: Origin;
  photo: string;
  gallery: string[];
  status: "Available" | "In transit" | "Reserved" | "Arriving soon";
  safety: number;
  rating: number;
  reviews: number;
  consumption: string;
  colour: string;
  features: string[];
  blurb: string;
  chassis?: string; // chassis / VIN number of this exact car
  modelCode?: string; // manufacturer chassis/model code, e.g. GRJ150W
  dealPrice?: number; // hot-deal price set by staff; 0/absent = no deal
  dealEndsAt?: string; // YYYY-MM-DD, last day of the deal; empty = no end date
};

const F = {
  family: ["ISOFIX child anchors", "Reverse camera + sensors", "Third-row seating", "Roof rails"],
  exec: ["Ventilated leather seats", "Ambient cabin lighting", "Adaptive cruise", "Burmester audio"],
  offroad: ["Locking rear differential", "Hill descent control", "Snorkel-ready intake", "Full-size spare"],
  eco: ["Regenerative braking", "Heat-pump climate", "Eco/EV drive modes", "Type-2 fast charging"],
  base: ["Bluetooth + Apple CarPlay", "Alloy wheels", "Dual front airbags", "Keyless entry"],
};

function v(x: Vehicle): Vehicle {
  return x;
}

export const vehicles: Vehicle[] = [
  v({
    id: "TA-101", slug: "toyota-land-cruiser-prado-2021", make: "Toyota", model: "Land Cruiser Prado TX-L", year: 2021,
    price: 9250000, mileage: 41000, fuel: "Diesel", gearbox: "Automatic", drive: "4WD", engine: "2.8L turbo diesel",
    body: "SUV", seats: 7, klass: "Premium", lifestyles: ["Family", "Adventure"], origin: "Japan",
    photo: PHOTO.suvMountain, gallery: [PHOTO.suvMountain, PHOTO.interior, PHOTO.suvRoad, PHOTO.engine],
    status: "Available", safety: 5, rating: 4.8, reviews: 34, consumption: "9.4 km/L", colour: "Pearl White",
    features: [...F.offroad, ...F.family, "Multi-terrain select", "Kinetic dynamic suspension"],
    blurb: "The default answer for upcountry roads. Ex-Japan, KRA duty settled, full service history from Toyota Kenya.",
  }),
  v({
    id: "TA-102", slug: "mercedes-benz-gle-450-2022", make: "Mercedes-Benz", model: "GLE 450 4MATIC", year: 2022,
    price: 15980000, mileage: 18500, fuel: "Hybrid", gearbox: "Automatic", drive: "AWD", engine: "3.0L inline-6 EQ Boost",
    body: "SUV Coupé", seats: 5, klass: "Premium", lifestyles: ["Executive", "Family"], origin: "Dubai",
    photo: PHOTO.mercBlue, gallery: [PHOTO.mercBlue, PHOTO.interior, PHOTO.blackCar, PHOTO.showroom],
    status: "In transit", safety: 5, rating: 4.9, reviews: 21, consumption: "11.2 km/L", colour: "Cavansite Blue",
    features: [...F.exec, "MBUX twin 12.3\" displays", "Airmatic suspension", "360° camera"],
    blurb: "Currently on the water from Jebel Ali. Reserve now and it clears Mombasa in your name.",
  }),
  v({
    id: "TA-103", slug: "volvo-xc90-b5-2021", make: "Volvo", model: "XC90 B5 Inscription", year: 2021,
    price: 10500000, mileage: 32000, fuel: "Hybrid", gearbox: "Automatic", drive: "AWD", engine: "2.0L mild-hybrid",
    body: "SUV", seats: 7, klass: "Premium", lifestyles: ["Family", "Executive"], origin: "Japan",
    photo: PHOTO.suvSunset, gallery: [PHOTO.suvSunset, PHOTO.interior, PHOTO.showroom, PHOTO.engine],
    status: "Available", safety: 5, rating: 4.9, reviews: 46, consumption: "12.0 km/L", colour: "Denim Blue",
    features: [...F.family, ...F.exec, "Pilot Assist", "City Safety collision avoidance"],
    blurb: "Five-star Euro NCAP across every category. The safest seven-seater we stock, and it isn't close.",
  }),
  v({
    id: "TA-104", slug: "nissan-patrol-y62-2020", make: "Nissan", model: "Patrol Y62 LE", year: 2020,
    price: 9800000, mileage: 56000, fuel: "Petrol", gearbox: "Automatic", drive: "4WD", engine: "5.6L V8",
    body: "SUV", seats: 8, klass: "Premium", lifestyles: ["Adventure", "Family"], origin: "Dubai",
    photo: PHOTO.nissanSuv, gallery: [PHOTO.nissanSuv, PHOTO.interior, PHOTO.suvRoad, PHOTO.engine],
    status: "Available", safety: 4, rating: 4.6, reviews: 28, consumption: "6.8 km/L", colour: "Gun Metallic",
    features: [...F.offroad, "Hydraulic body motion control", "Around-view monitor", "Cooled centre console"],
    blurb: "Gulf-spec, so the cooling was built for heat. Eight seats and a V8 that never complains.",
  }),
  v({
    id: "TA-105", slug: "toyota-rav4-hybrid-2022", make: "Toyota", model: "RAV4 Hybrid G", year: 2022,
    price: 5200000, mileage: 27400, fuel: "Hybrid", gearbox: "CVT", drive: "AWD", engine: "2.5L hybrid e-Four",
    body: "SUV", seats: 5, klass: "Mid-Range", lifestyles: ["Family", "Eco-Friendly"], origin: "Japan",
    photo: PHOTO.suvGreyField, gallery: [PHOTO.suvGreyField, PHOTO.interior, PHOTO.whiteSuv, PHOTO.engine],
    status: "Available", safety: 5, rating: 4.8, reviews: 62, consumption: "18.6 km/L", colour: "Attitude Black",
    features: [...F.eco, ...F.family, "Toyota Safety Sense 2.0", "Power tailgate"],
    blurb: "Our best-selling car three years running. 18 km/L in Nairobi traffic is not a typo.",
  }),
  v({
    id: "TA-106", slug: "toyota-hilux-double-cab-2021", make: "Toyota", model: "Hilux Double Cab Legend", year: 2021,
    price: 6450000, mileage: 63000, fuel: "Diesel", gearbox: "Manual", drive: "4WD", engine: "2.8L GD-6 turbo diesel",
    body: "Pickup", seats: 5, klass: "Mid-Range", lifestyles: ["Adventure"], origin: "South Africa",
    photo: PHOTO.pickupTruck, gallery: [PHOTO.pickupTruck, PHOTO.engine, PHOTO.interior, PHOTO.keys],
    status: "Available", safety: 4, rating: 4.7, reviews: 39, consumption: "11.4 km/L", colour: "Emotional Red",
    features: [...F.offroad, "Rear diff lock", "Tow bar rated 3,500 kg", "Bed liner + roll bar"],
    blurb: "Durban-sourced, right-hand drive, already on Kenyan tyres. Farm, site, and Loita Hills capable.",
  }),
  v({
    id: "TA-107", slug: "mazda-cx-5-2021", make: "Mazda", model: "CX-5 XD Proactive", year: 2021,
    price: 4150000, mileage: 48200, fuel: "Diesel", gearbox: "Automatic", drive: "AWD", engine: "2.2L Skyactiv-D",
    body: "SUV", seats: 5, klass: "Mid-Range", lifestyles: ["Family"], origin: "Japan",
    photo: PHOTO.suvField, gallery: [PHOTO.suvField, PHOTO.interior, PHOTO.audi, PHOTO.showroom],
    status: "Available", safety: 5, rating: 4.6, reviews: 51, consumption: "15.2 km/L", colour: "Soul Red Crystal",
    features: [...F.base, ...F.family, "Bose 10-speaker audio", "Radar cruise control"],
    blurb: "Drives tighter than anything else at this money. Diesel torque with no diesel drama.",
  }),
  v({
    id: "TA-108", slug: "subaru-forester-xt-2020", make: "Subaru", model: "Forester Advance", year: 2020,
    price: 3980000, mileage: 59000, fuel: "Hybrid", gearbox: "CVT", drive: "AWD", engine: "2.0L e-Boxer",
    body: "SUV", seats: 5, klass: "Mid-Range", lifestyles: ["Adventure", "Family"], origin: "Japan",
    photo: PHOTO.suvDesert, gallery: [PHOTO.suvDesert, PHOTO.interior, PHOTO.suvRoad, PHOTO.engine],
    status: "Reserved", safety: 5, rating: 4.5, reviews: 33, consumption: "13.8 km/L", colour: "Crystal White",
    features: [...F.eco, "Symmetrical AWD", "X-Mode dual function", "EyeSight driver assist"],
    blurb: "Symmetrical AWD earns its keep the first time it rains on the Nakuru escarpment.",
  }),
  v({
    id: "TA-109", slug: "bmw-x5-xdrive40i-2021", make: "BMW", model: "X5 xDrive40i M Sport", year: 2021,
    price: 12400000, mileage: 34000, fuel: "Petrol", gearbox: "Automatic", drive: "AWD", engine: "3.0L turbo inline-6",
    body: "SUV", seats: 5, klass: "Premium", lifestyles: ["Executive", "Family"], origin: "Dubai",
    photo: PHOTO.jeepRocky, gallery: [PHOTO.jeepRocky, PHOTO.interior, PHOTO.showroom, PHOTO.engine],
    status: "Available", safety: 5, rating: 4.7, reviews: 19, consumption: "9.1 km/L", colour: "Carbon Black",
    features: [...F.exec, "Laserlight headlamps", "Panoramic sky roof", "Harman Kardon audio"],
    blurb: "M Sport package, adaptive suspension, and a straight-six that sounds like a promise.",
  }),
  v({
    id: "TA-110", slug: "mercedes-benz-c200-2020", make: "Mercedes-Benz", model: "C200 AMG Line", year: 2020,
    price: 5850000, mileage: 42800, fuel: "Petrol", gearbox: "Automatic", drive: "2WD", engine: "1.5L turbo + EQ Boost",
    body: "Sedan", seats: 5, klass: "Mid-Range", lifestyles: ["Executive"], origin: "Japan",
    photo: PHOTO.mercBlue, gallery: [PHOTO.mercBlue, PHOTO.interior, PHOTO.showroom, PHOTO.keys],
    status: "Available", safety: 5, rating: 4.6, reviews: 27, consumption: "13.1 km/L", colour: "Obsidian Black",
    features: [...F.exec, ...F.base, "AMG body kit", "Wireless charging tray"],
    blurb: "The cheapest way into a three-pointed star that still feels like one from the driver's seat.",
  }),
  v({
    id: "TA-111", slug: "toyota-alphard-2019", make: "Toyota", model: "Alphard 2.5 SC", year: 2019,
    price: 5600000, mileage: 72000, fuel: "Petrol", gearbox: "CVT", drive: "2WD", engine: "2.5L Dynamic Force",
    body: "Minivan", seats: 7, klass: "Mid-Range", lifestyles: ["Family", "Executive"], origin: "Japan",
    photo: PHOTO.greyCar, gallery: [PHOTO.greyCar, PHOTO.interior, PHOTO.showroom, PHOTO.keys],
    status: "Available", safety: 4, rating: 4.8, reviews: 44, consumption: "11.8 km/L", colour: "Graphite Metallic",
    features: [...F.family, "Captain's chairs with ottoman", "Twin power sliding doors", "Rear entertainment"],
    blurb: "School run in the morning, airport transfers in the evening. Nothing else does both this well.",
  }),
  v({
    id: "TA-112", slug: "nissan-x-trail-2020", make: "Nissan", model: "X-Trail 20X Hybrid", year: 2020,
    price: 3450000, mileage: 66500, fuel: "Hybrid", gearbox: "CVT", drive: "AWD", engine: "2.0L hybrid",
    body: "SUV", seats: 5, klass: "Mid-Range", lifestyles: ["Family", "Eco-Friendly"], origin: "Japan",
    photo: PHOTO.whiteSuv, gallery: [PHOTO.whiteSuv, PHOTO.interior, PHOTO.suvRoad, PHOTO.engine],
    status: "Available", safety: 4, rating: 4.4, reviews: 58, consumption: "16.4 km/L", colour: "Brilliant Silver",
    features: [...F.eco, ...F.family, "Intelligent 4x4-i", "Divide-N-Hide boot"],
    blurb: "Hybrid economy without hybrid anxiety. Parts are everywhere and every mechanic knows it.",
  }),
  v({
    id: "TA-113", slug: "tesla-model-3-long-range-2022", make: "Tesla", model: "Model 3 Long Range", year: 2022,
    price: 7150000, mileage: 21000, fuel: "Electric", gearbox: "Single-speed", drive: "AWD", engine: "Dual motor 82 kWh",
    body: "Sedan", seats: 5, klass: "Premium", lifestyles: ["Eco-Friendly", "Executive"], origin: "Dubai",
    photo: PHOTO.tesla, gallery: [PHOTO.tesla, PHOTO.interior, PHOTO.blackCar, PHOTO.showroom],
    status: "Arriving soon", safety: 5, rating: 4.7, reviews: 16, consumption: "560 km range", colour: "Midnight Silver",
    features: [...F.eco, "Autopilot", "Glass roof", "Type-2 AC + DC fast charge", "Over-the-air updates"],
    blurb: "Charges overnight on a 32A wall box. We install the box in Nairobi as part of the sale.",
  }),
  v({
    id: "TA-114", slug: "nissan-leaf-2021", make: "Nissan", model: "Leaf e+ Tekna", year: 2021,
    price: 3250000, mileage: 29800, fuel: "Electric", gearbox: "Single-speed", drive: "2WD", engine: "62 kWh battery",
    body: "Hatchback", seats: 5, klass: "Mid-Range", lifestyles: ["Eco-Friendly"], origin: "Japan",
    photo: PHOTO.greyCar, gallery: [PHOTO.greyCar, PHOTO.interior, PHOTO.keys, PHOTO.showroom],
    status: "Available", safety: 4, rating: 4.3, reviews: 37, consumption: "385 km range", colour: "Gun Metallic",
    features: [...F.eco, "e-Pedal one-pedal driving", "ProPILOT", "CHAdeMO fast charge"],
    blurb: "The cheapest genuinely usable EV in Kenya. Battery health report included, no exceptions.",
  }),
  v({
    id: "TA-115", slug: "toyota-prius-2019", make: "Toyota", model: "Prius S Touring", year: 2019,
    price: 2380000, mileage: 84000, fuel: "Hybrid", gearbox: "CVT", drive: "2WD", engine: "1.8L hybrid synergy",
    body: "Hatchback", seats: 5, klass: "Budget-Friendly", lifestyles: ["Eco-Friendly"], origin: "Japan",
    photo: PHOTO.greyCar, gallery: [PHOTO.greyCar, PHOTO.interior, PHOTO.keys, PHOTO.showroom],
    status: "Available", safety: 4, rating: 4.5, reviews: 71, consumption: "22.4 km/L", colour: "Super White",
    features: [...F.eco, ...F.base, "Head-up display", "Solar ventilation roof"],
    blurb: "22 km/L. If your commute is Ruiru to Westlands, this car pays for itself in fuel.",
  }),
  v({
    id: "TA-116", slug: "honda-fit-hybrid-2019", make: "Honda", model: "Fit Hybrid L Package", year: 2019,
    price: 1580000, mileage: 78000, fuel: "Hybrid", gearbox: "CVT", drive: "2WD", engine: "1.5L i-DCD hybrid",
    body: "Hatchback", seats: 5, klass: "Budget-Friendly", lifestyles: ["Eco-Friendly", "Family"], origin: "Japan",
    photo: PHOTO.greyCar, gallery: [PHOTO.greyCar, PHOTO.interior, PHOTO.keys, PHOTO.showroom],
    status: "Available", safety: 4, rating: 4.4, reviews: 89, consumption: "24.1 km/L", colour: "Lunar Silver",
    features: [...F.base, "Magic Seat folding", "Cruise control", "Reverse camera"],
    blurb: "Small outside, absurd inside. First-car buyers take this one home more than any other.",
  }),
  v({
    id: "TA-117", slug: "toyota-vitz-2018", make: "Toyota", model: "Vitz F Safety Edition", year: 2018,
    price: 1150000, mileage: 91000, fuel: "Petrol", gearbox: "CVT", drive: "2WD", engine: "1.0L 3-cylinder",
    body: "Hatchback", seats: 5, klass: "Budget-Friendly", lifestyles: ["Eco-Friendly"], origin: "Japan",
    photo: PHOTO.greyCar, gallery: [PHOTO.greyCar, PHOTO.interior, PHOTO.keys, PHOTO.showroom],
    status: "Available", safety: 3, rating: 4.2, reviews: 104, consumption: "20.8 km/L", colour: "Cyan Metallic",
    features: [...F.base, "Toyota Safety Sense C", "Idle stop"],
    blurb: "Under 1.2 million, insured and registered. The honest starting point, not a compromise.",
  }),
  v({
    id: "TA-118", slug: "toyota-probox-2018", make: "Toyota", model: "Probox DX", year: 2018,
    price: 985000, mileage: 118000, fuel: "Petrol", gearbox: "CVT", drive: "2WD", engine: "1.5L",
    body: "Van", seats: 5, klass: "Budget-Friendly", lifestyles: ["Adventure"], origin: "Locally used",
    photo: PHOTO.greyCar, gallery: [PHOTO.greyCar, PHOTO.interior, PHOTO.keys, PHOTO.engine],
    status: "Available", safety: 3, rating: 4.6, reviews: 133, consumption: "17.5 km/L", colour: "Silver",
    features: ["Flat load floor", "Leaf-spring rear", "Dual airbags", "Reinforced suspension"],
    blurb: "Kenya's actual national vehicle. Carries anything, breaks nothing, resells in a week.",
  }),
  v({
    id: "TA-119", slug: "toyota-axio-2019", make: "Toyota", model: "Corolla Axio Hybrid", year: 2019,
    price: 1720000, mileage: 87000, fuel: "Hybrid", gearbox: "CVT", drive: "2WD", engine: "1.5L hybrid",
    body: "Sedan", seats: 5, klass: "Budget-Friendly", lifestyles: ["Eco-Friendly", "Family"], origin: "Japan",
    photo: PHOTO.greyCar, gallery: [PHOTO.greyCar, PHOTO.interior, PHOTO.keys, PHOTO.showroom],
    status: "Available", safety: 4, rating: 4.5, reviews: 96, consumption: "25.0 km/L", colour: "White Pearl",
    features: [...F.base, "Hybrid battery 8-yr warranty", "Eco drive monitor"],
    blurb: "The taxi-fleet favourite for a reason: 25 km/L and service parts on every corner.",
  }),
  v({
    id: "TA-120", slug: "mazda-demio-2018", make: "Mazda", model: "Demio 13S", year: 2018,
    price: 1090000, mileage: 96500, fuel: "Petrol", gearbox: "Automatic", drive: "2WD", engine: "1.3L Skyactiv-G",
    body: "Hatchback", seats: 5, klass: "Budget-Friendly", lifestyles: ["Eco-Friendly"], origin: "Japan",
    photo: PHOTO.greyCar, gallery: [PHOTO.greyCar, PHOTO.interior, PHOTO.keys, PHOTO.showroom],
    status: "Available", safety: 3, rating: 4.3, reviews: 68, consumption: "19.6 km/L", colour: "Dynamic Blue",
    features: [...F.base, "Mazda Connect 7\" display", "Hill launch assist"],
    blurb: "Nicer inside than a Vitz for the same money, if you can live with a smaller boot.",
  }),
  v({
    id: "TA-121", slug: "land-rover-defender-110-2022", make: "Land Rover", model: "Defender 110 D250 SE", year: 2022,
    price: 16850000, mileage: 22000, fuel: "Diesel", gearbox: "Automatic", drive: "4WD", engine: "3.0L Ingenium D250",
    body: "SUV", seats: 7, klass: "Premium", lifestyles: ["Adventure", "Executive"], origin: "South Africa",
    photo: PHOTO.suvField, gallery: [PHOTO.suvField, PHOTO.interior, PHOTO.suvRoad, PHOTO.engine],
    status: "In transit", safety: 5, rating: 4.8, reviews: 12, consumption: "10.2 km/L", colour: "Gondwana Stone",
    features: [...F.offroad, ...F.exec, "Terrain Response 2", "900 mm wading depth", "ClearSight ground view"],
    blurb: "Built for Africa and sold from it. Sailing from Durban, arrives Mombasa in eleven days.",
  }),
  v({
    id: "TA-122", slug: "lexus-rx-350-2020", make: "Lexus", model: "RX 350 F Sport", year: 2020,
    price: 8900000, mileage: 38000, fuel: "Petrol", gearbox: "Automatic", drive: "AWD", engine: "3.5L V6",
    body: "SUV", seats: 5, klass: "Premium", lifestyles: ["Executive", "Family"], origin: "Dubai",
    photo: PHOTO.lexusRx, gallery: [PHOTO.lexusRx, PHOTO.interior, PHOTO.showroom, PHOTO.blackCar],
    status: "Available", safety: 5, rating: 4.7, reviews: 24, consumption: "9.8 km/L", colour: "Sonic Titanium",
    features: [...F.exec, "Mark Levinson 15-speaker", "Adaptive variable suspension", "Heads-up display"],
    blurb: "Toyota reliability wearing a dinner jacket. The quietest cabin under ten million.",
  }),
  v({
    id: "TA-123", slug: "toyota-harrier-2021", make: "Toyota", model: "Harrier Z Leather", year: 2021,
    price: 6350000, mileage: 33500, fuel: "Hybrid", gearbox: "CVT", drive: "AWD", engine: "2.5L hybrid",
    body: "SUV", seats: 5, klass: "Mid-Range", lifestyles: ["Executive", "Eco-Friendly"], origin: "Japan",
    photo: PHOTO.suvGreyField, gallery: [PHOTO.suvGreyField, PHOTO.interior, PHOTO.suvRoad, PHOTO.showroom],
    status: "Available", safety: 5, rating: 4.8, reviews: 41, consumption: "17.9 km/L", colour: "Precious Black",
    features: [...F.exec, ...F.eco, "Panoramic dimming roof", "JBL premium audio"],
    blurb: "Looks like ten million, drinks like a Prius. Our most-shortlisted car on the site.",
  }),
  v({
    id: "TA-124", slug: "vw-tiguan-2020", make: "Volkswagen", model: "Tiguan 2.0 TSI Highline", year: 2020,
    price: 4280000, mileage: 51000, fuel: "Petrol", gearbox: "Automatic", drive: "AWD", engine: "2.0L TSI",
    body: "SUV", seats: 5, klass: "Mid-Range", lifestyles: ["Family"], origin: "South Africa",
    photo: PHOTO.whiteSuv, gallery: [PHOTO.whiteSuv, PHOTO.interior, PHOTO.audi, PHOTO.engine],
    status: "Available", safety: 5, rating: 4.4, reviews: 30, consumption: "12.6 km/L", colour: "Pure White",
    features: [...F.family, ...F.base, "Digital Cockpit Pro", "Park Assist"],
    blurb: "South African assembly means genuine parts through VW Kenya, no grey-import guessing.",
  }),
  v({
    id: "TA-125", slug: "isuzu-d-max-2021", make: "Isuzu", model: "D-Max LS 3.0", year: 2021,
    price: 5480000, mileage: 71000, fuel: "Diesel", gearbox: "Manual", drive: "4WD", engine: "3.0L turbo diesel",
    body: "Pickup", seats: 5, klass: "Mid-Range", lifestyles: ["Adventure"], origin: "Locally used",
    photo: PHOTO.pickupTruck, gallery: [PHOTO.pickupTruck, PHOTO.engine, PHOTO.interior, PHOTO.keys],
    status: "Available", safety: 4, rating: 4.5, reviews: 26, consumption: "10.8 km/L", colour: "Splash White",
    features: [...F.offroad, "Isuzu Kenya service history", "Canopy fitted", "Dual battery tray"],
    blurb: "Bought new in Kenya, serviced at Isuzu East Africa every 5,000 km. Papers are spotless.",
  }),
  v({
    id: "TA-126", slug: "mitsubishi-outlander-phev-2021", make: "Mitsubishi", model: "Outlander PHEV G", year: 2021,
    price: 4950000, mileage: 36000, fuel: "Plug-in Hybrid", gearbox: "CVT", drive: "AWD", engine: "2.4L PHEV twin-motor",
    body: "SUV", seats: 5, klass: "Mid-Range", lifestyles: ["Eco-Friendly", "Family"], origin: "Japan",
    photo: PHOTO.suvSunset, gallery: [PHOTO.suvSunset, PHOTO.interior, PHOTO.whiteSuv, PHOTO.engine],
    status: "Available", safety: 5, rating: 4.5, reviews: 22, consumption: "54 km electric-only", colour: "Titanium Grey",
    features: [...F.eco, ...F.family, "Vehicle-to-home power out", "Twin-motor 4WD"],
    blurb: "Runs the Nairobi school run on electricity alone, then road-trips on petrol. Best of both.",
  }),
  v({
    id: "TA-127", slug: "bmw-320i-2019", make: "BMW", model: "320i Sport Line", year: 2019,
    price: 3980000, mileage: 62000, fuel: "Petrol", gearbox: "Automatic", drive: "2WD", engine: "2.0L TwinPower turbo",
    body: "Sedan", seats: 5, klass: "Mid-Range", lifestyles: ["Executive"], origin: "Japan",
    photo: PHOTO.bmwSedan, gallery: [PHOTO.bmwSedan, PHOTO.interior, PHOTO.audi, PHOTO.showroom],
    status: "Available", safety: 5, rating: 4.4, reviews: 35, consumption: "13.4 km/L", colour: "Melbourne Red",
    features: [...F.exec, ...F.base, "Live Cockpit Professional", "Sport suspension"],
    blurb: "Rear-wheel drive and a proper limited-slip feel. The enthusiast pick under four million.",
  }),
  v({
    id: "TA-128", slug: "porsche-macan-s-2021", make: "Porsche", model: "Macan S", year: 2021,
    price: 13750000, mileage: 26000, fuel: "Petrol", gearbox: "Automatic", drive: "AWD", engine: "2.9L twin-turbo V6",
    body: "SUV", seats: 5, klass: "Premium", lifestyles: ["Executive"], origin: "Dubai",
    photo: PHOTO.porsche, gallery: [PHOTO.porsche, PHOTO.interior, PHOTO.blackCar, PHOTO.showroom],
    status: "Available", safety: 5, rating: 4.9, reviews: 14, consumption: "8.6 km/L", colour: "Carrara White",
    features: [...F.exec, "PASM adaptive dampers", "Sport Chrono package", "PDK 7-speed"],
    blurb: "The one car here people photograph in the showroom. Full Porsche Dubai service book.",
  }),
  v({
    id: "TA-129", slug: "subaru-outback-2020", make: "Subaru", model: "Outback X-Break", year: 2020,
    price: 3650000, mileage: 68000, fuel: "Petrol", gearbox: "CVT", drive: "AWD", engine: "2.5L Boxer",
    body: "Wagon", seats: 5, klass: "Mid-Range", lifestyles: ["Adventure", "Family"], origin: "Japan",
    photo: PHOTO.suvDesert, gallery: [PHOTO.suvDesert, PHOTO.interior, PHOTO.engine, PHOTO.greyCar],
    status: "Available", safety: 5, rating: 4.6, reviews: 29, consumption: "12.2 km/L", colour: "Autumn Green",
    features: [...F.offroad, ...F.family, "213 mm ground clearance", "Roof-tent rated rails"],
    blurb: "Wagon boot, SUV clearance. Loita, Lake Turkana, and back without a lift kit.",
  }),
  v({
    id: "TA-130", slug: "range-rover-sport-hse-2021", make: "Land Rover", model: "Range Rover Sport HSE", year: 2021,
    price: 18400000, mileage: 29500, fuel: "Diesel", gearbox: "Automatic", drive: "4WD", engine: "3.0L SDV6",
    body: "SUV", seats: 5, klass: "Premium", lifestyles: ["Executive", "Adventure"], origin: "Dubai",
    photo: PHOTO.jeepRocky, gallery: [PHOTO.jeepRocky, PHOTO.interior, PHOTO.suvRoad, PHOTO.showroom],
    status: "Arriving soon", safety: 5, rating: 4.7, reviews: 11, consumption: "9.6 km/L", colour: "Santorini Black",
    features: [...F.exec, ...F.offroad, "Air suspension", "Meridian surround audio", "Terrain Response 2"],
    blurb: "Top of our stock list. Reserve before it lands and the KRA valuation is locked at today's rate.",
  }),
];

export const KLASS_META: Record<Klass, { blurb: string; range: string; count: number; tint: string; text: string; bar: string }> = {
  "Budget-Friendly": {
    blurb: "Under KES 2.5M. Verified mileage, fresh service, ready to register.",
    range: "KES 950K – 2.4M", count: 7, tint: "bg-gold-soft", text: "text-gold", bar: "bg-gold-bright",
  },
  "Mid-Range": {
    blurb: "KES 2.5M – 7M. The family and executive sweet spot.",
    range: "KES 2.5M – 6.9M", count: 14, tint: "bg-sky-soft", text: "text-sky", bar: "bg-sky",
  },
  Premium: {
    blurb: "Above KES 7M. Low-mileage imports with full service books.",
    range: "KES 7M – 18.4M", count: 9, tint: "bg-plum-soft", text: "text-plum", bar: "bg-plum",
  },
};

export const LIFESTYLE_META: Record<Lifestyle, { label: string; sub: string; photo: string; tint: string; text: string; dot: string }> = {
  Family: { label: "Family cars", sub: "Seven-seat SUVs and minivans", photo: PHOTO.whiteSuv, tint: "bg-sky-soft", text: "text-sky", dot: "bg-sky" },
  Executive: { label: "Executive cars", sub: "Luxury sedans and coupés", photo: PHOTO.mercBlue, tint: "bg-plum-soft", text: "text-plum", dot: "bg-plum" },
  Adventure: { label: "Adventure & off-road", sub: "4x4s, pickups, wagons", photo: PHOTO.suvRoad, tint: "bg-clay-soft", text: "text-clay", dot: "bg-clay" },
  "Eco-Friendly": { label: "Eco-friendly", sub: "Hybrids, plug-ins and EVs", photo: PHOTO.tesla, tint: "bg-acacia-soft", text: "text-acacia", dot: "bg-acacia" },
};

export const kes = (n: number) => "KES " + n.toLocaleString("en-KE");
export const kesShort = (n: number) =>
  n >= 1_000_000 ? "KES " + (n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1) + "M" : "KES " + Math.round(n / 1000) + "K";

export const makes = Array.from(new Set(vehicles.map((x) => x.make))).sort();
export const bySlug = (slug: string) => vehicles.find((x) => x.slug === slug) ?? vehicles[0];