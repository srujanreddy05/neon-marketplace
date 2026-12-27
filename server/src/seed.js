import 'dotenv/config';
import mongoose from 'mongoose';
import { Category, Supplier, Product } from './models.js';

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// Exact 16 mandatory categories from Section 03 of the assignment PDF
const categoriesData = [
  ['Machinery, Tools & Industrial Equipment', 'industrial', 'CNC machines, workshop equipment, and heavy industrial tools.'],
  ['Electronics & Electrical Equipment', 'electronics', 'Industrial electronics, lighting, drives, and electrical assemblies.'],
  ['Agriculture & Agricultural Commodities', 'agriculture-food', 'Grains, seeds, pulses, and bulk agricultural commodities.'],
  ['Food, Fruits & Beverages', 'agriculture-food', 'Processed foods, fruit pulps, spices, and beverage ingredients.'],
  ['Medical, Healthcare & Pharmaceuticals', 'medical', 'Clinical monitoring units, lab gear, and medical consumables.'],
  ['Automobiles & Automotive Components', 'automotive', 'OEM-grade spares, braking parts, batteries, and transport assemblies.'],
  ['Chemicals & Petrochemical Products', 'industrial', 'Industrial reagents, solvents, and raw chemical feedstocks.'],
  ['Metals, Minerals & Raw Materials', 'industrial', 'Stainless steel sheets, alloys, bars, and bulk industrial minerals.'],
  ['Textiles, Apparel & Garments', 'consumer', 'Knitted garments, fabrics, uniforms, and bulk apparel programs.'],
  ['Furniture, Home & Interior Products', 'consumer', 'Commercial, office, and hospitality furniture and interiors.'],
  ['Construction & Building Materials', 'industrial', 'Ceramic tiles, fixtures, and structural building supplies.'],
  ['Packaging & Paper Products', 'industrial', 'Export-grade corrugated boxes, kraft mailers, and pallet wraps.'],
  ['Consumer Goods & General Merchandise', 'consumer', 'Drinkware, home essentials, and general retail merchandise.'],
  ['Renewable Energy & Power Equipment', 'electronics', 'Solar PV modules, inverters, and commercial energy hardware.'],
  ['Safety & Protective Equipment', 'industrial', 'Industrial PPE, helmets, gloves, and workplace safety gear.'],
  ['Marine, Shipping & Logistics Equipment', 'industrial', 'Cargo lashing, securing straps, and container handling gear.'],
];

// Clearly labelled demo suppliers (verificationStatus: 'verified' for demo filtering only)
const suppliersData = [
  {
    companyName: 'Bharat Precision Exports (Demo Supplier)',
    country: 'India',
    city: 'Pune',
    capabilities: ['Bulk export packing', 'Custom branding', 'Pre-shipment inspection coordination'],
    exportMarkets: ['UAE', 'Germany', 'United States', 'United Kingdom', 'Singapore'],
    description: 'Demo supplier profile representing Indian industrial, agri-food, and PPE exporters.',
    catIndices: [2, 3, 4, 7, 9, 11, 14],
  },
  {
    companyName: 'RheinWerk Industrial GmbH (Demo Supplier)',
    country: 'Germany',
    city: 'Stuttgart',
    capabilities: ['Precision CNC fabrication', 'OEM spare part runs', 'Calibration docs on request'],
    exportMarkets: ['India', 'UAE', 'United States', 'Japan'],
    description: 'Demo supplier profile representing German machinery, medical, and automotive exporters.',
    catIndices: [0, 4, 5],
  },
  {
    companyName: 'Shenzhen VoltCore Tech Co. (Demo Supplier)',
    country: 'China',
    city: 'Shenzhen',
    capabilities: ['Contract electronics assembly', 'Private labeling', 'Air & ocean consolidation'],
    exportMarkets: ['India', 'Germany', 'United States', 'Australia'],
    description: 'Demo supplier profile representing electrical, automation, and consumer merchandise suppliers.',
    catIndices: [1, 12],
  },
  {
    companyName: 'Mekong Solar & Power Ltd. (Demo Supplier)',
    country: 'Vietnam',
    city: 'Ho Chi Minh City',
    capabilities: ['Container-load PV shipping', 'Palletized glass crating', 'BOM matching'],
    exportMarkets: ['India', 'UAE', 'Netherlands', 'Australia'],
    description: 'Demo supplier profile representing Southeast Asian renewable energy suppliers.',
    catIndices: [13],
  },
  {
    companyName: 'Bengal Loom Textiles Ltd. (Demo Supplier)',
    country: 'Bangladesh',
    city: 'Dhaka',
    capabilities: ['High-volume garment production', 'Custom GSM & sizing', 'Private label tags'],
    exportMarkets: ['United Kingdom', 'Germany', 'United States', 'India'],
    description: 'Demo supplier profile representing bulk apparel and knitted garment manufacturers.',
    catIndices: [8],
  },
  {
    companyName: 'GulfHarbor Trade Supply LLC (Demo Supplier)',
    country: 'UAE',
    city: 'Dubai',
    capabilities: ['Regional hub stocking', 'Mixed-container consolidation', 'Road & sea freight'],
    exportMarkets: ['India', 'Saudi Arabia', 'Kenya', 'Oman'],
    description: 'Demo supplier profile representing Gulf chemical, building material, and marine logistics suppliers.',
    catIndices: [6, 10, 15],
  },
];

// 18 demo products covering every single one of the 16 categories
const productsData = [
  {
    name: 'CNC Lathe Machine CL-400',
    catIdx: 0, supIdx: 1, subcategory: 'Metalworking Machinery',
    origin: 'Germany', tradeType: 'export', hsCode: '8458', isFeatured: true,
    shortDescription: 'Compact horizontal CNC lathe designed for precision turning batches.',
    specs: { dimensions: '2150 x 1450 x 1680 mm', weight: '2800 kg', material: 'Cast iron bed', grade: 'Industrial', capacity: '400 mm swing', modelNumber: 'CL-400-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Heat-treated wooden crate', bulkPackaging: '20ft / 40ft flat-rack container', customizable: false, privateLabel: false, dimensions: '2300 x 1600 x 1850 mm', weight: '3050 kg' },
    moq: 1, unit: 'unit', indicativePrice: { min: 18500, max: 22000 },
    incoterms: ['EXW', 'FOB', 'CIF', 'DAP'],
    availability: { status: 'made-to-order', leadTimeDays: '35–45 days', dispatchNote: 'Demo listing — confirm lead time via RFQ' },
    exportDestinations: ['India', 'UAE', 'United States'],
    destinationMarkets: ['India', 'UAE'],
    tags: ['cnc', 'lathe', 'machinery', 'industrial', 'turning'],
  },
  {
    name: 'Industrial LED High-Bay Light 150W',
    catIdx: 1, supIdx: 2, subcategory: 'Industrial Lighting',
    origin: 'China', tradeType: 'import', hsCode: '9405', isFeatured: true,
    shortDescription: 'High-lumen die-cast aluminum bay fixture for warehouses and factories.',
    specs: { dimensions: '340 x 340 x 145 mm', weight: '3.2 kg', material: 'Die-cast aluminum', grade: 'Commercial', capacity: '150W / 21000 lm', modelNumber: 'HB-150-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Foam-lined carton', bulkPackaging: '4 units per master carton', customizable: true, privateLabel: true, dimensions: '420 x 420 x 380 mm', weight: '14 kg' },
    moq: 200, unit: 'pieces', indicativePrice: { min: 22, max: 29 },
    incoterms: ['FOB', 'CIF', 'CFR', 'DDP'],
    availability: { status: 'in-stock', leadTimeDays: '10–14 days', dispatchNote: 'Demo stock status' },
    exportDestinations: ['India', 'Germany', 'Australia'],
    destinationMarkets: ['India'],
    tags: ['led', 'lighting', 'warehouse', 'electrical', 'high-bay'],
  },
  {
    name: 'Aged 1121 Basmati Rice',
    catIdx: 2, supIdx: 0, subcategory: 'Grains & Cereals',
    origin: 'India', tradeType: 'export', hsCode: '1006', isFeatured: true,
    shortDescription: 'Extra-long grain parboiled/raw basmati packed for bulk food importers.',
    specs: { dimensions: 'Grain length ~8.3 mm', weight: '25 kg / 50 kg bags', material: 'Natural agricultural grain', grade: 'Sortex Grade (Demo)', capacity: '24 MT per 20ft FCL', modelNumber: 'BR-1121-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'PP woven / jute sacks', bulkPackaging: 'Palletized 20ft container', customizable: true, privateLabel: true, dimensions: 'Standard sack pallet', weight: '1000 kg / pallet' },
    moq: 10, unit: 'tonnes', indicativePrice: { min: 980, max: 1180 },
    incoterms: ['FOB', 'CFR', 'CIF'],
    availability: { status: 'in-stock', leadTimeDays: '7–12 days', dispatchNote: 'Subject to crop availability' },
    exportDestinations: ['UAE', 'United Kingdom', 'Germany', 'United States'],
    destinationMarkets: ['UAE', 'European Union'],
    tags: ['rice', 'basmati', 'agriculture', 'grain', 'food'],
  },
  {
    name: 'Aseptic Alphonso Mango Pulp',
    catIdx: 3, supIdx: 0, subcategory: 'Processed Fruit Products',
    origin: 'India', tradeType: 'export', hsCode: '2007', isFeatured: false,
    shortDescription: 'Aseptically packed mango puree for beverage, dairy, and bakery processors.',
    specs: { dimensions: '215 kg steel drum', weight: '215 kg net', material: 'Fruit pulp concentrate', grade: 'Food grade (Demo)', capacity: '80 drums per 20ft FCL', modelNumber: 'AMP-215-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Aseptic bag-in-drum', bulkPackaging: '4 drums per pallet', customizable: true, privateLabel: false, dimensions: '580 x 580 x 890 mm', weight: '230 kg gross' },
    moq: 5, unit: 'tonnes', indicativePrice: { min: 1450, max: 1750 },
    incoterms: ['FOB', 'CIF'],
    availability: { status: 'made-to-order', leadTimeDays: '14–21 days', dispatchNote: 'Seasonal processing window applies' },
    exportDestinations: ['UAE', 'Germany', 'Singapore'],
    destinationMarkets: ['Middle East', 'Europe'],
    tags: ['mango', 'pulp', 'food', 'beverage', 'fruit'],
  },
  {
    name: 'Multi-Parameter Patient Monitor',
    catIdx: 4, supIdx: 1, subcategory: 'Hospital Equipment',
    origin: 'Germany', tradeType: 'import', hsCode: '9018', isFeatured: true,
    shortDescription: '12.1-inch bedside monitoring unit for ECG, SpO2, NIBP, and temperature.',
    specs: { dimensions: '318 x 264 x 152 mm', weight: '4.1 kg', material: 'ABS medical housing', grade: 'Clinical (Demo)', capacity: '12.1-inch display', modelNumber: 'PM-120-DEMO', standard: 'Verify destination approvals before import' },
    packaging: { type: 'Shock-absorbent retail box', bulkPackaging: '2 units per export carton', customizable: false, privateLabel: false, dimensions: '420 x 360 x 330 mm', weight: '6.2 kg' },
    moq: 5, unit: 'units', indicativePrice: { min: 820, max: 1120 },
    incoterms: ['EXW', 'FCA', 'CIF', 'DAP'],
    availability: { status: 'made-to-order', leadTimeDays: '18–25 days', dispatchNote: 'Medical import permits vary by country' },
    exportDestinations: ['India', 'UAE'],
    destinationMarkets: ['India'],
    tags: ['medical', 'hospital', 'monitor', 'healthcare', 'diagnostic'],
  },
  {
    name: 'Ventilated Disc Brake Rotor Set',
    catIdx: 5, supIdx: 1, subcategory: 'Brake & Chassis Parts',
    origin: 'Germany', tradeType: 'both', hsCode: '8708', isFeatured: false,
    shortDescription: 'High-carbon cast iron front brake rotors for commercial and passenger fleets.',
    specs: { dimensions: '320 mm OD x 28 mm thick', weight: '9.4 kg / rotor', material: 'High-carbon grey iron', grade: 'Replacement OEM-style', capacity: 'Pair-packed set', modelNumber: 'BR-320-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Anti-rust VCI bag + box', bulkPackaging: '50 sets per Euro pallet', customizable: true, privateLabel: true, dimensions: '340 x 340 x 140 mm', weight: '19.5 kg / set' },
    moq: 50, unit: 'sets', indicativePrice: { min: 48, max: 66 },
    incoterms: ['FCA', 'FOB', 'CIF', 'DAP'],
    availability: { status: 'in-stock', leadTimeDays: '12–18 days', dispatchNote: 'Demo inventory figure' },
    exportDestinations: ['India', 'UAE', 'United States'],
    destinationMarkets: ['India', 'UAE'],
    tags: ['automotive', 'brake', 'rotor', 'spare-parts', 'car'],
  },
  {
    name: 'Caustic Soda Flakes (Industrial)',
    catIdx: 6, supIdx: 5, subcategory: 'Industrial Chemicals',
    origin: 'UAE', tradeType: 'import', hsCode: '2815', isFeatured: false,
    shortDescription: 'Solid sodium hydroxide flakes for textile, soap, and water-treatment buyers.',
    specs: { dimensions: 'Flake form', weight: '25 kg / bag', material: 'NaOH flakes', grade: 'Industrial (Demo)', capacity: '20–24 MT per 20ft FCL', modelNumber: 'CS-99-DEMO', standard: 'SDS required for shipping' },
    packaging: { type: 'PE-lined laminated PP bag', bulkPackaging: 'Jumbo 1000 kg FIBC bags', customizable: false, privateLabel: false, dimensions: 'Standard pallet stack', weight: '1000 kg / pallet' },
    moq: 10, unit: 'tonnes', indicativePrice: { min: 490, max: 590 },
    incoterms: ['FOB', 'CFR', 'CIF'],
    availability: { status: 'in-stock', leadTimeDays: '7–14 days', dispatchNote: 'Subject to hazmat carrier clearance' },
    exportDestinations: ['India', 'Kenya', 'Oman'],
    destinationMarkets: ['India'],
    tags: ['chemical', 'caustic-soda', 'raw-material', 'industrial'],
  },
  {
    name: 'Stainless Steel Sheet Grade 304',
    catIdx: 7, supIdx: 0, subcategory: 'Flat Stainless Products',
    origin: 'India', tradeType: 'export', hsCode: '7219', isFeatured: false,
    shortDescription: 'Cold-rolled 2B finish stainless steel sheets for fabrication and kitchen equipment.',
    specs: { dimensions: '1250 x 2500 x 1.5 mm', weight: '37.5 kg / sheet', material: 'Austenitic SS 304', grade: '304 / 2B (Demo)', capacity: 'Up to 20 MT bundles', modelNumber: 'SS304-15-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'PVC film + steel strapping', bulkPackaging: 'Wooden skid bundles', customizable: true, privateLabel: false, dimensions: '1280 x 2540 mm skid', weight: '2000 kg / bundle' },
    moq: 5, unit: 'tonnes', indicativePrice: { min: 2350, max: 2700 },
    incoterms: ['FOB', 'CFR', 'CIF'],
    availability: { status: 'made-to-order', leadTimeDays: '15–22 days', dispatchNote: 'Price tracks nickel index' },
    exportDestinations: ['UAE', 'Germany', 'Singapore'],
    destinationMarkets: ['UAE', 'Europe'],
    tags: ['steel', 'stainless', 'metal', 'sheet', 'raw-material'],
  },
  {
    name: 'Combed Cotton Crew-Neck T-Shirt',
    catIdx: 8, supIdx: 4, subcategory: 'Knitted Apparel',
    origin: 'Bangladesh', tradeType: 'export', hsCode: '6109', isFeatured: true,
    shortDescription: '180 GSM single-jersey blank tees ready for corporate or retail private labeling.',
    specs: { dimensions: 'XS–XXL sizing', weight: '180 GSM fabric', material: '100% combed cotton', grade: 'Export retail grade', capacity: '50000 pcs / month (demo)', modelNumber: 'CT-180-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Individual polybag', bulkPackaging: '100 pcs per master carton', customizable: true, privateLabel: true, dimensions: '600 x 400 x 400 mm', weight: '19 kg / carton' },
    moq: 500, unit: 'pieces', indicativePrice: { min: 2.4, max: 3.6 },
    incoterms: ['FOB', 'CIF', 'DDP'],
    availability: { status: 'made-to-order', leadTimeDays: '21–30 days', dispatchNote: 'Colorway sampling prior to bulk run' },
    exportDestinations: ['United Kingdom', 'Germany', 'United States', 'India'],
    destinationMarkets: ['Europe', 'North America'],
    tags: ['cotton', 't-shirt', 'garments', 'textiles', 'apparel'],
  },
  {
    name: 'Solid Teakwood Conference Table',
    catIdx: 9, supIdx: 0, subcategory: 'Office & Commercial Furniture',
    origin: 'India', tradeType: 'export', hsCode: '9403', isFeatured: false,
    shortDescription: 'Knock-down 10-seater hardwood meeting table built for flat-pack export.',
    specs: { dimensions: '3000 x 1200 x 760 mm', weight: '115 kg', material: 'Seasoned teakwood', grade: 'Commercial interior', capacity: '10 seats', modelNumber: 'CT-300-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Corrugated corner guards + foam', bulkPackaging: 'ISPM-style flat-pack crates', customizable: true, privateLabel: false, dimensions: '3100 x 1280 x 260 mm', weight: '132 kg' },
    moq: 5, unit: 'units', indicativePrice: { min: 640, max: 890 },
    incoterms: ['EXW', 'FOB', 'CIF'],
    availability: { status: 'made-to-order', leadTimeDays: '25–35 days', dispatchNote: 'Custom cable-tray cutouts available' },
    exportDestinations: ['UAE', 'United Kingdom', 'United States'],
    destinationMarkets: ['UAE', 'United Kingdom'],
    tags: ['furniture', 'table', 'office', 'wood', 'interior'],
  },
  {
    name: 'Vitrified Porcelain Floor Tiles',
    catIdx: 10, supIdx: 5, subcategory: 'Ceramic & Porcelain Tiles',
    origin: 'UAE', tradeType: 'import', hsCode: '6907', isFeatured: false,
    shortDescription: 'Low-porosity 600x600 mm matte tiles for commercial lobbies and projects.',
    specs: { dimensions: '600 x 600 x 9 mm', weight: '28 kg / box', material: 'Glazed porcelain', grade: 'Commercial PEI-4 (Demo)', capacity: '1.44 sqm / box', modelNumber: 'PT-600-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Reinforced printed box', bulkPackaging: '40 boxes per wooden pallet', customizable: true, privateLabel: true, dimensions: '1220 x 1020 x 750 mm', weight: '1150 kg / pallet' },
    moq: 1000, unit: 'sqm', indicativePrice: { min: 6.5, max: 9.2 },
    incoterms: ['FOB', 'CFR', 'CIF'],
    availability: { status: 'in-stock', leadTimeDays: '10–15 days', dispatchNote: 'Verify batch shade matching' },
    exportDestinations: ['India', 'Saudi Arabia', 'Oman'],
    destinationMarkets: ['India'],
    tags: ['tiles', 'porcelain', 'construction', 'flooring', 'building'],
  },
  {
    name: '5-Ply Corrugated Export Cartons',
    catIdx: 11, supIdx: 0, subcategory: 'Shipping Cartons',
    origin: 'India', tradeType: 'export', hsCode: '4819', isFeatured: false,
    shortDescription: 'High-burst double-wall kraft cartons engineered for long ocean transit.',
    specs: { dimensions: '600 x 400 x 400 mm', weight: '1.15 kg / box', material: 'Virgin kraft 5-ply board', grade: 'Double-wall export', capacity: 'Up to 30 kg load', modelNumber: 'EC-5P-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Flat-bundled & strapped', bulkPackaging: '500 boxes per shrink pallet', customizable: true, privateLabel: true, dimensions: '1050 x 1250 x 1100 mm', weight: '580 kg / pallet' },
    moq: 2000, unit: 'pieces', indicativePrice: { min: 0.78, max: 1.2 },
    incoterms: ['EXW', 'FOB', 'CIF'],
    availability: { status: 'made-to-order', leadTimeDays: '8–12 days', dispatchNote: 'Custom flexo print available' },
    exportDestinations: ['UAE', 'United Kingdom', 'Singapore'],
    destinationMarkets: ['UAE', 'Europe'],
    tags: ['packaging', 'carton', 'corrugated', 'paper', 'boxes'],
  },
  {
    name: 'Vacuum Insulated Steel Flask 750ml',
    catIdx: 12, supIdx: 2, subcategory: 'Drinkware & Lifestyle',
    origin: 'China', tradeType: 'import', hsCode: '9617', isFeatured: false,
    shortDescription: 'Double-wall reusable bottle suited for retail and corporate gifting.',
    specs: { dimensions: '78 mm dia x 272 mm height', weight: '380 g', material: 'Food-contact SS 304 inner', grade: 'Retail grade (Demo)', capacity: '750 ml', modelNumber: 'VF-750-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Kraft gift tube / box', bulkPackaging: '24 units per master carton', customizable: true, privateLabel: true, dimensions: '520 x 360 x 300 mm', weight: '11.2 kg / carton' },
    moq: 300, unit: 'pieces', indicativePrice: { min: 3.1, max: 4.5 },
    incoterms: ['FOB', 'CIF', 'DDP'],
    availability: { status: 'in-stock', leadTimeDays: '12–16 days', dispatchNote: 'Laser-logo customization available' },
    exportDestinations: ['India', 'Germany', 'United States'],
    destinationMarkets: ['India', 'Europe'],
    tags: ['flask', 'bottle', 'consumer', 'drinkware', 'lifestyle'],
  },
  {
    name: 'Monocrystalline Solar PV Module 550W',
    catIdx: 13, supIdx: 3, subcategory: 'Solar Panels',
    origin: 'Vietnam', tradeType: 'import', hsCode: '8541', isFeatured: true,
    shortDescription: 'Half-cut cell commercial solar module built for rooftop and utility arrays.',
    specs: { dimensions: '2278 x 1134 x 35 mm', weight: '28.5 kg', material: 'Tempered glass + aluminum frame', grade: 'Commercial (Demo)', capacity: '550 Wp', modelNumber: 'PV-550-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Vertical palletized crate', bulkPackaging: '31 panels per pallet', customizable: false, privateLabel: false, dimensions: '2310 x 1150 x 1260 mm', weight: '920 kg / pallet' },
    moq: 50, unit: 'pieces', indicativePrice: { min: 82, max: 105 },
    incoterms: ['FOB', 'CIF', 'CFR'],
    availability: { status: 'in-stock', leadTimeDays: '14–20 days', dispatchNote: 'Check local solar import duties' },
    exportDestinations: ['India', 'UAE', 'Australia'],
    destinationMarkets: ['India', 'Australia'],
    tags: ['solar', 'renewable', 'energy', 'panel', 'power'],
  },
  {
    name: 'HDPE Industrial Safety Helmet',
    catIdx: 14, supIdx: 0, subcategory: 'Head Protection (PPE)',
    origin: 'India', tradeType: 'export', hsCode: '6506', isFeatured: false,
    shortDescription: 'Ratchet-suspension ventilated hard hat for construction and plant crews.',
    specs: { dimensions: 'Adjustable 54–62 cm', weight: '360 g', material: 'High-density polyethylene', grade: 'Industrial PPE (Demo)', capacity: '6-point harness', modelNumber: 'SH-HDPE-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Polybag sleeved', bulkPackaging: '25 helmets per carton', customizable: true, privateLabel: true, dimensions: '620 x 450 x 420 mm', weight: '10.5 kg / carton' },
    moq: 100, unit: 'pieces', indicativePrice: { min: 2.1, max: 3.4 },
    incoterms: ['EXW', 'FOB', 'CIF'],
    availability: { status: 'in-stock', leadTimeDays: '7–10 days', dispatchNote: 'Multiple shell colors stocked' },
    exportDestinations: ['UAE', 'Germany', 'Singapore'],
    destinationMarkets: ['UAE', 'Europe'],
    tags: ['safety', 'helmet', 'ppe', 'construction', 'protective'],
  },
  {
    name: 'Heavy-Duty Cargo Lashing Straps',
    catIdx: 15, supIdx: 5, subcategory: 'Container Securing Gear',
    origin: 'UAE', tradeType: 'both', hsCode: '5609', isFeatured: false,
    shortDescription: '50 mm polyester ratchet tie-downs for flatbed, rail, and container cargo.',
    specs: { dimensions: '50 mm width x 9 m length', weight: '2.1 kg / assembly', material: 'High-tenacity polyester webbing', grade: 'Heavy cargo (Demo)', capacity: '5000 kg LC rating (demo)', modelNumber: 'CLS-50-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Shrink-wrapped coils', bulkPackaging: '10 sets per export carton', customizable: true, privateLabel: false, dimensions: '480 x 380 x 280 mm', weight: '22 kg / carton' },
    moq: 100, unit: 'sets', indicativePrice: { min: 7.5, max: 11.0 },
    incoterms: ['EXW', 'FOB', 'CIF', 'DAP'],
    availability: { status: 'in-stock', leadTimeDays: '5–9 days', dispatchNote: 'Custom strap lengths available' },
    exportDestinations: ['India', 'Saudi Arabia', 'Kenya'],
    destinationMarkets: ['India', 'Middle East'],
    tags: ['marine', 'cargo', 'shipping', 'logistics', 'straps'],
  },
  {
    name: 'Variable Frequency Drive 7.5kW',
    catIdx: 1, supIdx: 2, subcategory: 'Motor Control & Automation',
    origin: 'China', tradeType: 'import', hsCode: '8504', isFeatured: false,
    shortDescription: '3-phase AC motor speed controller for HVAC pumps, conveyors, and fans.',
    specs: { dimensions: '250 x 145 x 165 mm', weight: '3.6 kg', material: 'Flame-retardant enclosure', grade: 'Industrial automation', capacity: '7.5 kW / 380–480V', modelNumber: 'VFD-75-DEMO', standard: 'Reference spec only' },
    packaging: { type: 'Padded inner box', bulkPackaging: '4 units per master carton', customizable: false, privateLabel: true, dimensions: '410 x 340 x 360 mm', weight: '16 kg' },
    moq: 10, unit: 'units', indicativePrice: { min: 145, max: 195 },
    incoterms: ['FOB', 'FCA', 'CIF', 'DAP'],
    availability: { status: 'made-to-order', leadTimeDays: '10–15 days', dispatchNote: 'Manual included in English' },
    exportDestinations: ['India', 'Germany'],
    destinationMarkets: ['India'],
    tags: ['vfd', 'inverter', 'electronics', 'motor', 'automation'],
  },
  {
    name: 'Powder-Free Nitrile Exam Gloves',
    catIdx: 4, supIdx: 0, subcategory: 'Medical Consumables',
    origin: 'India', tradeType: 'export', hsCode: '4015', isFeatured: false,
    shortDescription: 'Single-use textured nitrile gloves packed for hospital and lab buyers.',
    specs: { dimensions: 'Sizes S / M / L / XL', weight: '4.5 g / glove (M)', material: 'Synthetic nitrile rubber', grade: 'Exam-grade (Demo)', capacity: '100 gloves / dispenser box', modelNumber: 'NG-100-DEMO', standard: 'Verify destination approvals before import' },
    packaging: { type: 'Dispenser box', bulkPackaging: '10 boxes per master carton', customizable: true, privateLabel: true, dimensions: '380 x 250 x 240 mm', weight: '5.4 kg / carton' },
    moq: 500, unit: 'boxes', indicativePrice: { min: 3.8, max: 5.2 },
    incoterms: ['FOB', 'CIF', 'DDP'],
    availability: { status: 'in-stock', leadTimeDays: '10–14 days', dispatchNote: 'Demo lot availability' },
    exportDestinations: ['UAE', 'Germany', 'United Kingdom'],
    destinationMarkets: ['Europe', 'Middle East'],
    tags: ['gloves', 'nitrile', 'medical', 'healthcare', 'ppe'],
  },
];

async function run() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing in server/.env');
  }

  await mongoose.connect(process.env.MONGO_URI);
  try {
    const categories = [];
    for (let i = 0; i < categoriesData.length; i++) {
      const [name, sectorGroup, description] = categoriesData[i];
      const slug = slugify(name);
      const doc = await Category.findOneAndUpdate(
        { slug },
        { name, slug, sectorGroup, description, sortOrder: i + 1 },
        { upsert: true, returnDocument: 'after' }
      );
      categories.push(doc);
    }

    const suppliers = [];
    for (const s of suppliersData) {
      const doc = await Supplier.findOneAndUpdate(
        { companyName: s.companyName },
        {
          companyName: s.companyName,
          country: s.country,
          city: s.city,
          verificationStatus: 'verified',
          capabilities: s.capabilities,
          categories: s.catIndices.map((idx) => categories[idx]._id),
          exportMarkets: s.exportMarkets,
          description: s.description,
          isDemo: true,
        },
        { upsert: true, returnDocument: 'after' }
      );
      suppliers.push(doc);
    }

    await Product.deleteMany({ isDemo: true });
    await Product.insertMany(
      productsData.map((p) => {
        const cat = categories[p.catIdx];
        const sup = suppliers[p.supIdx];
        return {
          name: p.name,
          slug: slugify(p.name),
          shortDescription: p.shortDescription,
          description: `${p.shortDescription} (Demo catalog entry created for the NEON assignment — verify technical specs, HS classification, and trade terms via RFQ.)`,
          category: cat._id,
          subcategory: p.subcategory,
          sectorGroup: cat.sectorGroup,
          supplier: sup._id,
          images: [],
          origin: p.origin,
          exportDestinations: p.exportDestinations,
          destinationMarkets: p.destinationMarkets,
          tradeType: p.tradeType,
          hsCode: p.hsCode,
          specs: p.specs,
          packaging: p.packaging,
          certifications: [],
          moq: p.moq,
          unit: p.unit,
          indicativePrice: { ...p.indicativePrice, currency: 'USD', isConfirmed: false },
          incoterms: p.incoterms,
          availability: p.availability,
          tags: p.tags,
          status: 'approved',
          isFeatured: p.isFeatured,
          views: 0,
          enquiriesCount: 0,
          isDemo: true,
        };
      })
    );

    console.log(
      `Seed complete: ${categories.length} categories, ${suppliers.length} demo suppliers, ${productsData.length} demo products`
    );
  } finally {
    await mongoose.disconnect();
  }
}

run().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});