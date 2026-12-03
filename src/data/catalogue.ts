/**
 * Model reference list for the Brands catalogue.
 * Only well-known production models are listed (name + body type). No prices, no specs and no photos are stored here:
 * photos are looked up live from Wikipedia / Wikimedia Commons (see components/ModelPhoto.tsx) and credited on the card.
 * Entry: [model name, body type, optional exact Wikipedia article title when it differs from "<Brand> <Model>"].
 */
export type CatModel = { name: string; body: string; wiki?: string };

const L: Record<string, [string, string, string?][]> = {
  Toyota: [["Corolla", "Sedan"], ["Camry", "Sedan"], ["RAV4", "SUV"], ["Land Cruiser", "SUV"], ["Land Cruiser Prado", "SUV", "Toyota Land Cruiser Prado"], ["Hilux", "Pickup"], ["Harrier", "SUV"], ["Fortuner", "SUV"], ["Vitz", "Hatchback"], ["Hiace", "Van", "Toyota HiAce"]],
  Honda: [["Civic", "Sedan"], ["Accord", "Sedan"], ["CR-V", "SUV"], ["HR-V", "SUV"], ["Fit", "Hatchback"], ["Odyssey", "Minivan"], ["Jazz", "Hatchback", "Honda Jazz"]],
  Nissan: [["X-Trail", "SUV"], ["Qashqai", "SUV"], ["Juke", "SUV"], ["Patrol", "SUV"], ["Navara", "Pickup"], ["Note", "Hatchback"], ["Leaf", "Hatchback"], ["March (Micra)", "Hatchback", "Nissan Micra"]],
  Mazda: [["Mazda2 (Demio)", "Hatchback", "Mazda2"], ["Mazda3", "Sedan", "Mazda3"], ["Mazda6", "Sedan", "Mazda6"], ["CX-3", "SUV"], ["CX-5", "SUV"], ["CX-9", "SUV"], ["BT-50", "Pickup"], ["MX-5", "Convertible"]],
  Suzuki: [["Swift", "Hatchback"], ["Vitara", "SUV"], ["Jimny", "SUV"], ["Alto", "Hatchback"], ["Baleno", "Hatchback"], ["Ertiga", "Minivan"]],
  Mitsubishi: [["Pajero", "SUV"], ["Outlander", "SUV"], ["ASX", "SUV"], ["Eclipse Cross", "SUV"], ["L200 (Triton)", "Pickup", "Mitsubishi Triton"], ["Lancer", "Sedan"]],
  Subaru: [["Forester", "SUV"], ["Outback", "Wagon"], ["Impreza", "Sedan"], ["XV (Crosstrek)", "SUV", "Subaru Crosstrek"], ["Legacy", "Sedan"], ["WRX", "Sedan", "Subaru WRX"]],
  Lexus: [["RX", "SUV"], ["NX", "SUV"], ["LX", "SUV"], ["GX", "SUV"], ["ES", "Sedan"], ["IS", "Sedan"]],
  Isuzu: [["D-Max", "Pickup"], ["MU-X", "SUV"], ["Elf (N-Series)", "Truck", "Isuzu Elf"], ["Trooper", "SUV", "Isuzu Trooper"]],
  Daihatsu: [["Terios", "SUV"], ["Rocky", "SUV"], ["Mira", "Hatchback"], ["Move", "Hatchback"], ["Hijet", "Van"]],
  Hyundai: [["Tucson", "SUV"], ["Santa Fe", "SUV"], ["Creta", "SUV"], ["Kona", "SUV"], ["Palisade", "SUV"], ["Elantra", "Sedan"], ["Accent", "Sedan"], ["i10", "Hatchback"], ["Ioniq 5", "SUV"]],
  Kia: [["Sportage", "SUV"], ["Sorento", "SUV"], ["Seltos", "SUV"], ["Picanto", "Hatchback"], ["Rio", "Sedan"], ["Carnival", "Minivan"], ["EV6", "SUV"], ["Stinger", "Sedan"]],
  Genesis: [["G70", "Sedan"], ["G80", "Sedan"], ["G90", "Sedan"], ["GV70", "SUV"], ["GV80", "SUV"]],
  SsangYong: [["Rexton", "SUV"], ["Tivoli", "SUV"], ["Korando", "SUV"], ["Musso", "Pickup"], ["Actyon", "SUV"]],
  "Mercedes-Benz": [["A-Class", "Hatchback"], ["C-Class", "Sedan"], ["E-Class", "Sedan"], ["S-Class", "Sedan"], ["GLA", "SUV"], ["GLC", "SUV"], ["GLE", "SUV"], ["G-Class", "SUV"]],
  BMW: [["3 Series", "Sedan"], ["5 Series", "Sedan"], ["7 Series", "Sedan"], ["X1", "SUV"], ["X3", "SUV"], ["X5", "SUV"], ["i4", "Sedan"], ["M3", "Sedan"]],
  Audi: [["A3", "Hatchback"], ["A4", "Sedan"], ["A6", "Sedan"], ["Q3", "SUV"], ["Q5", "SUV"], ["Q7", "SUV"], ["TT", "Coupe"], ["e-tron GT", "Sedan"]],
  Volkswagen: [["Polo", "Hatchback"], ["Golf", "Hatchback"], ["Jetta", "Sedan"], ["Passat", "Sedan"], ["Tiguan", "SUV"], ["Touareg", "SUV"], ["Amarok", "Pickup"], ["ID.4", "SUV"]],
  Porsche: [["911", "Coupe"], ["718 Boxster / Cayman", "Sports", "Porsche 718"], ["Cayenne", "SUV"], ["Macan", "SUV"], ["Panamera", "Sedan"], ["Taycan", "Sedan"]],
  Opel: [["Corsa", "Hatchback"], ["Astra", "Hatchback"], ["Insignia", "Sedan"], ["Mokka", "SUV"], ["Grandland", "SUV"], ["Zafira", "Minivan"]],
  Ford: [["Ranger", "Pickup", "Ford Ranger (T6)"], ["F-150", "Pickup"], ["Everest", "SUV", "Ford Everest"], ["Explorer", "SUV"], ["EcoSport", "SUV"], ["Focus", "Hatchback"], ["Fiesta", "Hatchback"], ["Mustang", "Coupe"], ["Transit", "Van"]],
  Chevrolet: [["Silverado", "Pickup"], ["Colorado", "Pickup"], ["Tahoe", "SUV"], ["Equinox", "SUV"], ["Malibu", "Sedan"], ["Spark", "Hatchback"], ["Camaro", "Coupe"], ["Corvette", "Sports"]],
  Cadillac: [["Escalade", "SUV"], ["XT5", "SUV"], ["CT4", "Sedan"], ["CT5", "Sedan"], ["Lyriq", "SUV"]],
  GMC: [["Sierra", "Pickup"], ["Yukon", "SUV"], ["Acadia", "SUV"], ["Terrain", "SUV"], ["Hummer EV", "Pickup"]],
  Jeep: [["Wrangler", "SUV"], ["Grand Cherokee", "SUV"], ["Cherokee", "SUV"], ["Compass", "SUV"], ["Renegade", "SUV"], ["Gladiator", "Pickup"]],
  Tesla: [["Model 3", "Sedan"], ["Model S", "Sedan"], ["Model X", "SUV"], ["Model Y", "SUV"], ["Cybertruck", "Pickup"]],
  Lincoln: [["Navigator", "SUV"], ["Aviator", "SUV"], ["Corsair", "SUV"], ["Nautilus", "SUV"], ["Continental", "Sedan"]],
  Chrysler: [["300", "Sedan"], ["Pacifica", "Minivan"], ["Voyager", "Minivan"], ["PT Cruiser", "Wagon"], ["Sebring", "Sedan"]],
  "Land Rover": [["Defender", "SUV"], ["Discovery", "SUV"], ["Range Rover", "SUV", "Range Rover"], ["Range Rover Sport", "SUV", "Range Rover Sport"], ["Range Rover Evoque", "SUV", "Range Rover Evoque"], ["Range Rover Velar", "SUV", "Range Rover Velar"]],
  Jaguar: [["XE", "Sedan"], ["XF", "Sedan"], ["E-Pace", "SUV"], ["F-Pace", "SUV"], ["F-Type", "Coupe"], ["I-Pace", "SUV"]],
  "Aston Martin": [["DB11", "Coupe"], ["Vantage", "Coupe", "Aston Martin Vantage (2018)"], ["DBS", "Coupe", "Aston Martin DBS Superleggera"], ["DBX", "SUV"], ["Valkyrie", "Sports"]],
  Bentley: [["Continental GT", "Coupe"], ["Flying Spur", "Sedan"], ["Bentayga", "SUV"], ["Mulsanne", "Sedan"]],
  "Rolls-Royce": [["Phantom", "Sedan", "Rolls-Royce Phantom VIII"], ["Ghost", "Sedan", "Rolls-Royce Ghost (2020)"], ["Cullinan", "SUV"], ["Wraith", "Coupe"], ["Dawn", "Convertible"], ["Spectre", "Coupe"]],
  McLaren: [["570S", "Sports"], ["720S", "Sports"], ["P1", "Sports"], ["GT", "Sports"], ["Artura", "Sports"]],
  Mini: [["Cooper (Hatch)", "Hatchback", "Mini Hatch"], ["Countryman", "SUV"], ["Clubman", "Wagon"], ["Convertible", "Convertible"]],
  Ferrari: [["488", "Sports", "Ferrari 488"], ["F8 Tributo", "Sports"], ["Roma", "Coupe"], ["Portofino", "Convertible"], ["812 Superfast", "Sports"], ["SF90 Stradale", "Sports"], ["296 GTB", "Sports"], ["Purosangue", "SUV"]],
  Lamborghini: [["Huracán", "Sports"], ["Aventador", "Sports"], ["Gallardo", "Sports"], ["Urus", "SUV"], ["Revuelto", "Sports"]],
  Maserati: [["Ghibli", "Sedan", "Maserati Ghibli (M157)"], ["Quattroporte", "Sedan"], ["Levante", "SUV"], ["GranTurismo", "Coupe"], ["MC20", "Sports"]],
  Fiat: [["500", "Hatchback", "Fiat 500 (2007)"], ["Panda", "Hatchback"], ["Tipo", "Sedan", "Fiat Tipo (2015)"], ["Punto", "Hatchback"], ["Doblò", "Van", "Fiat Doblò"]],
  "Alfa Romeo": [["Giulia", "Sedan", "Alfa Romeo Giulia (952)"], ["Stelvio", "SUV"], ["Giulietta", "Hatchback"], ["MiTo", "Hatchback"], ["4C", "Sports"]],
  Peugeot: [["208", "Hatchback"], ["308", "Hatchback"], ["508", "Sedan"], ["2008", "SUV"], ["3008", "SUV"], ["5008", "SUV"], ["206", "Hatchback"]],
  Renault: [["Clio", "Hatchback"], ["Mégane", "Hatchback", "Renault Mégane"], ["Captur", "SUV"], ["Kwid", "Hatchback"], ["Duster", "SUV", "Dacia Duster"], ["Kangoo", "Van"], ["Symbol", "Sedan"]],
  "Citroën": [["C3", "Hatchback"], ["C4", "Hatchback"], ["C5 Aircross", "SUV"], ["Berlingo", "Van"], ["2CV", "Hatchback"]],
  Bugatti: [["Veyron", "Sports"], ["Chiron", "Sports"], ["Divo", "Sports"], ["Mistral", "Convertible"]],
  Volvo: [["XC40", "SUV"], ["XC60", "SUV"], ["XC90", "SUV"], ["S60", "Sedan"], ["S90", "Sedan"], ["V60", "Wagon"]],
  Koenigsegg: [["Agera", "Sports"], ["Regera", "Sports"], ["Jesko", "Sports"], ["Gemera", "Sports"], ["CC850", "Sports"]],
  BYD: [["Atto 3", "SUV"], ["Dolphin", "Hatchback"], ["Seal", "Sedan"], ["Han", "Sedan"], ["Tang", "SUV"], ["Song", "SUV"]],
  Geely: [["Coolray", "SUV"], ["Emgrand", "Sedan"], ["Atlas", "SUV"], ["Tugella", "SUV"], ["Geometry C", "Hatchback"]],
  "Great Wall Motors": [["Haval H6", "SUV", "Haval H6"], ["Haval Jolion", "SUV", "Haval Jolion"], ["Tank 300", "SUV", "Tank 300"], ["Poer", "Pickup", "Great Wall Poer"], ["Wingle", "Pickup", "Great Wall Wingle"]],
  Chery: [["Tiggo 7 Pro", "SUV", "Chery Tiggo 7"], ["Tiggo 8 Pro", "SUV", "Chery Tiggo 8"], ["Arrizo 5", "Sedan", "Chery Arrizo 5"], ["Omoda 5", "SUV", "Omoda 5"], ["QQ", "Hatchback", "Chery QQ"]],
  MG: [["MG3", "Hatchback", "MG3"], ["MG5", "Wagon", "MG 5"], ["ZS", "SUV", "MG ZS"], ["HS", "SUV", "MG HS"], ["MG4", "Hatchback", "MG4"], ["Hector", "SUV", "MG Hector"]],
  NIO: [["ET5", "Sedan", "Nio ET5"], ["ET7", "Sedan", "Nio ET7"], ["ES6", "SUV", "Nio ES6"], ["ES8", "SUV", "Nio ES8"]],
  "Tata Motors": [["Nexon", "SUV"], ["Harrier", "SUV"], ["Safari", "SUV"], ["Punch", "SUV"], ["Tiago", "Hatchback"], ["Altroz", "Hatchback"]],
  Mahindra: [["Scorpio", "SUV"], ["Thar", "SUV"], ["XUV700", "SUV"], ["XUV300", "SUV"], ["Bolero", "SUV"]],
  "Škoda": [["Fabia", "Hatchback"], ["Octavia", "Sedan"], ["Superb", "Sedan"], ["Kamiq", "SUV"], ["Karoq", "SUV"], ["Kodiaq", "SUV"]],
  Proton: [["Saga", "Sedan"], ["Persona", "Sedan"], ["Iriz", "Hatchback"], ["Exora", "Minivan"], ["X50", "SUV"], ["X70", "SUV"]],
  Perodua: [["Myvi", "Hatchback"], ["Axia", "Hatchback"], ["Bezza", "Sedan"], ["Alza", "Minivan"], ["Aruz", "SUV"], ["Ativa", "SUV"]],
};


// More models popular in Kenya (mostly Japanese imports). Added to the lists above.
const EXTRA: Record<string, [string, string, string?][]> = {
  Toyota: [["Axio", "Sedan"], ["Fielder", "Wagon"], ["Probox", "Wagon"], ["Succeed", "Wagon"], ["Allion", "Sedan"], ["Premio", "Sedan"], ["Noah", "Minivan"], ["Voxy", "Minivan"], ["Wish", "Minivan"], ["Passo", "Hatchback"], ["Belta (Vios)", "Sedan", "Toyota Vios"], ["Ractis", "Hatchback"], ["Rush", "SUV"], ["Mark X", "Sedan"], ["Crown", "Sedan"], ["Alphard", "Minivan"], ["Vellfire", "Minivan"], ["Sienta", "Minivan"], ["Aqua", "Hatchback"], ["Prius", "Hatchback"], ["Auris", "Hatchback"], ["Blade", "Hatchback", "Toyota Auris"], ["Ist", "Hatchback"], ["Corolla Cross", "SUV"], ["Raize", "SUV"], ["Avensis", "Sedan"], ["Runx", "Hatchback", "Toyota Corolla Runx"]],
  Honda: [["Vezel", "SUV", "Honda HR-V"], ["Freed", "Minivan"], ["Stepwgn", "Minivan", "Honda StepWGN"], ["Grace", "Sedan"], ["Shuttle", "Wagon", "Honda Fit Shuttle"], ["Insight", "Hatchback"], ["Stream", "Minivan"], ["N-Box", "Hatchback"], ["Legend", "Sedan"], ["Pilot", "SUV"]],
  Nissan: [["Sylphy", "Sedan", "Nissan Sylphy"], ["Tiida", "Hatchback"], ["Wingroad", "Wagon"], ["AD Van", "Van", "Nissan AD"], ["Serena", "Minivan"], ["Murano", "SUV"], ["Teana", "Sedan"], ["Elgrand", "Minivan"], ["Skyline", "Sedan"], ["Fuga", "Sedan"], ["Cube", "Hatchback"], ["Sunny", "Sedan"], ["Almera", "Sedan"], ["NV350 Caravan", "Van"]],
  Mazda: [["Premacy", "Minivan"], ["Verisa", "Hatchback"], ["CX-8", "SUV"], ["CX-30", "SUV"], ["Familia", "Sedan"], ["Bongo", "Van"]],
  Subaru: [["Levorg", "Wagon"], ["Exiga", "Minivan"], ["BRZ", "Coupe"], ["Sambar", "Van"]],
  Mitsubishi: [["Delica", "Van"], ["Colt", "Hatchback"], ["Pajero Sport", "SUV"], ["Canter", "Truck", "Mitsubishi Fuso Canter"], ["Xpander", "Minivan"]],
  Suzuki: [["Wagon R", "Hatchback"], ["Spacia", "Hatchback"], ["Solio", "Hatchback"], ["Hustler", "Hatchback"], ["Every", "Van"], ["Carry", "Truck"], ["Ignis", "Hatchback"], ["Dzire", "Sedan"], ["Celerio", "Hatchback"]],
  Daihatsu: [["Tanto", "Hatchback"], ["Cast", "Hatchback"], ["Thor", "Hatchback"], ["Taft", "SUV"], ["Boon", "Hatchback"], ["Sirion", "Hatchback"]],
  Hyundai: [["i20", "Hatchback"], ["i30", "Hatchback"], ["Venue", "SUV"], ["Sonata", "Sedan"], ["Grand i10", "Hatchback"], ["H-1 (Starex)", "Van", "Hyundai Starex"]],
  Kia: [["Cerato", "Sedan"], ["Soul", "Hatchback"], ["Niro", "SUV"], ["Stonic", "SUV"], ["K5", "Sedan"]],
  Volkswagen: [["Beetle", "Hatchback"], ["T-Roc", "SUV"], ["Touran", "Minivan"], ["Caddy", "Van"], ["Transporter", "Van"], ["Scirocco", "Coupe"]],
  "Mercedes-Benz": [["B-Class", "Hatchback"], ["CLA", "Sedan"], ["GLB", "SUV"], ["GLS", "SUV"], ["Sprinter", "Van"], ["V-Class", "Minivan"], ["SL", "Convertible"], ["AMG GT", "Coupe"], ["EQE", "Sedan"], ["EQS", "Sedan"]],
  BMW: [["1 Series", "Hatchback"], ["4 Series", "Coupe"], ["X2", "SUV"], ["X6", "SUV"], ["X7", "SUV"], ["Z4", "Convertible"], ["i3", "Hatchback"], ["iX", "SUV"]],
  Audi: [["A5", "Coupe"], ["A7", "Sedan"], ["A8", "Sedan"], ["Q2", "SUV"], ["Q8", "SUV"], ["R8", "Sports"], ["e-tron", "SUV"]],
  Ford: [["Figo", "Hatchback"], ["Kuga", "SUV"], ["Escape", "SUV"], ["Edge", "SUV"], ["Bronco", "SUV"]],
  Volvo: [["V40", "Hatchback"], ["V90", "Wagon"], ["C40", "SUV"], ["EX90", "SUV"]],
};
for (const [brand, more] of Object.entries(EXTRA)) {
  const have = new Set((L[brand] ?? []).map((m) => m[0]));
  L[brand] = [...(L[brand] ?? []), ...more.filter((m) => !have.has(m[0]))];
}

/** Spec-sheet fields staff can fill in for each model (Admin → Catalogue photos & specs). Only filled fields are shown publicly. */
export const SPEC_FIELDS: { key: string; label: string; hint?: string }[] = [
  { key: "manufacturer", label: "Manufacturer / parent company", hint: "e.g. Toyota Motor Corporation" },
  { key: "modelCode", label: "Chassis / model code", hint: "e.g. GRJ150W, ZRE186" },
  { key: "yearFrom", label: "Production start year", hint: "e.g. 2013" },
  { key: "yearTo", label: "Production end year", hint: "leave blank if still produced" },
  { key: "generation", label: "Generation", hint: "e.g. 3rd generation" },
  { key: "assembly", label: "Country of assembly" },
  { key: "engine", label: "Engine", hint: "e.g. 2.7L 4-cyl petrol" },
  { key: "displacement", label: "Engine size (cc)" },
  { key: "power", label: "Power", hint: "e.g. 120 kW" },
  { key: "torque", label: "Torque", hint: "e.g. 246 Nm" },
  { key: "fuel", label: "Fuel type" },
  { key: "transmission", label: "Transmission" },
  { key: "drive", label: "Drivetrain", hint: "2WD / AWD / 4WD" },
  { key: "doors", label: "Doors" },
  { key: "seats", label: "Seats" },
  { key: "length", label: "Length (mm)" },
  { key: "width", label: "Width (mm)" },
  { key: "height", label: "Height (mm)" },
  { key: "wheelbase", label: "Wheelbase (mm)" },
  { key: "clearance", label: "Ground clearance (mm)" },
  { key: "weight", label: "Kerb weight (kg)" },
  { key: "tank", label: "Fuel tank (L)" },
  { key: "consumption", label: "Fuel consumption", hint: "e.g. 9.5 L/100 km" },
  { key: "topSpeed", label: "Top speed (km/h)" },
  { key: "safety", label: "Safety rating", hint: "e.g. 5-star ANCAP" },
  { key: "notes", label: "Notes" },
];
export type ModelSpecs = Record<string, string>;

export const CATALOGUE: Record<string, CatModel[]> = Object.fromEntries(
  Object.entries(L).map(([brand, models]) => [brand, models.map(([name, body, wiki]) => ({ name, body, wiki: wiki ?? `${brand} ${name}` }))]),
);

/** "2013–2018", "2013–present", or "" when no start year is known. */
export function yearsLabel(s?: Record<string, string>): string {
  const from = (s?.yearFrom ?? "").trim();
  if (!from) return "";
  const to = (s?.yearTo ?? "").trim();
  return to && to !== from ? `${from}–${to}` : to ? from : `${from}–present`;
}

/** True when the model was produced in `year` (needs a start year to be known). */
export function producedIn(s: Record<string, string> | undefined, year: number): boolean {
  const from = Number(s?.yearFrom);
  if (!from) return false;
  const to = Number(s?.yearTo) || 9999;
  return year >= from && year <= to;
}