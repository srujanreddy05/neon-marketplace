import mongoose from 'mongoose';

const { Schema, model } = mongoose;

export const SECTOR_GROUPS = [
  'industrial',
  'agriculture-food',
  'electronics',
  'automotive',
  'medical',
  'consumer',
];

export const INCOTERMS_2020 = [
  'EXW', 'FCA', 'FAS', 'FOB', 'CFR', 'CIF',
  'CPT', 'CIP', 'DAP', 'DPU', 'DDP',
];

// Sections 03 & 13–18
const categorySchema = new Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    sectorGroup: { type: String, enum: SECTOR_GROUPS, required: true },
    description: { type: String, default: '' },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Sections 09, 10, 41, 50, 56, 58
const supplierSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User' },
    companyName: { type: String, required: true, unique: true, trim: true },
    country: { type: String, required: true, trim: true },
    city: { type: String, default: '' },
    verificationStatus: {
      type: String,
      enum: ['pending', 'verified', 'rejected'],
      default: 'pending',
    },
    capabilities: [{ type: String }],
    categories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    exportMarkets: [{ type: String }],
    description: { type: String, default: '' },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Sections 27, 28, 55, 56, 57, 58
const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['buyer', 'supplier', 'admin'], default: 'buyer' },
    company: { type: String, default: '' },
    country: { type: String, default: 'IN' },
    wishlist: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
    recentlyViewed: [
      {
        product: { type: Schema.Types.ObjectId, ref: 'Product' },
        viewedAt: { type: Date, default: Date.now },
      },
    ],
    comparisonHistory: [
      {
        products: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
        comparedAt: { type: Date, default: Date.now },
      },
    ],
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Sections 04–26, 32–34, 47–52
const productSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    shortDescription: { type: String, default: '' },
    description: { type: String, default: '' },
    category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    subcategory: { type: String, default: '' },
    sectorGroup: { type: String, enum: SECTOR_GROUPS, required: true },
    supplier: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
    images: [{ type: String }],
    dataSheetUrl: { type: String, default: '' },
    origin: { type: String, required: true, trim: true },
    exportDestinations: [{ type: String }],
    destinationMarkets: [{ type: String }],
    tradeType: {
      type: String,
      enum: ['export', 'import', 'both'],
      default: 'export',
    },
    hsCode: { type: String, default: '' },
    specs: {
      dimensions: { type: String, default: '' },
      weight: { type: String, default: '' },
      material: { type: String, default: '' },
      grade: { type: String, default: '' },
      capacity: { type: String, default: '' },
      modelNumber: { type: String, default: '' },
      standard: { type: String, default: '' },
    },
    packaging: {
      type: { type: String, default: '' },
      bulkPackaging: { type: String, default: '' },
      customizable: { type: Boolean, default: false },
      privateLabel: { type: Boolean, default: false },
      dimensions: { type: String, default: '' },
      weight: { type: String, default: '' },
    },
    // Leave empty unless real, verified certificates are uploaded
    certifications: [
      {
        name: { type: String, required: true },
        standard: { type: String, default: '' },
        issuer: { type: String, default: '' },
        documentUrl: { type: String, default: '' },
        verified: { type: Boolean, default: false },
      },
    ],
    moq: { type: Number, required: true, min: 1 },
    unit: { type: String, required: true },
    bulkAvailable: { type: Boolean, default: true },
    customQuantityAllowed: { type: Boolean, default: true },
    indicativePrice: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
      currency: { type: String, default: 'USD' },
      isConfirmed: { type: Boolean, default: false },
    },
    incoterms: [{ type: String, enum: INCOTERMS_2020 }],
    availability: {
      status: {
        type: String,
        enum: ['in-stock', 'made-to-order', 'out-of-stock'],
        default: 'made-to-order',
      },
      leadTimeDays: { type: String, default: '' },
      dispatchNote: { type: String, default: '' },
    },
    tags: [{ type: String }],
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    isFeatured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
    enquiriesCount: { type: Number, default: 0 },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Sections 29–31, 54–56, 60–62
const enquirySchema = new Schema(
  {
    referenceCode: { type: String, required: true, unique: true },
    type: {
      type: String,
      enum: ['rfq', 'bulk', 'sourcing', 'partner', 'assistance', 'contact'],
      required: true,
    },
    buyer: { type: Schema.Types.ObjectId, ref: 'User' },
    product: { type: Schema.Types.ObjectId, ref: 'Product' },
    supplier: { type: Schema.Types.ObjectId, ref: 'Supplier' },
    productName: { type: String, default: '' },
    categoryName: { type: String, default: '' },
    quantity: { type: Number },
    unit: { type: String, default: '' },
    sourceCountry: { type: String, default: '' },
    destinationCountry: { type: String, default: '' },
    incoterm: { type: String, enum: [...INCOTERMS_2020, ''], default: '' },
    timeline: { type: String, default: '' },
    packagingRequirements: { type: String, default: '' },
    message: { type: String, default: '' },
    attachmentUrl: { type: String, default: '' },
    contactName: { type: String, required: true, trim: true },
    contactEmail: { type: String, required: true, lowercase: true, trim: true },
    companyName: { type: String, default: '' },
    phone: { type: String, default: '' },
    status: {
      type: String,
      enum: ['submitted', 'reviewing', 'quoted', 'accepted', 'closed'],
      default: 'submitted',
    },
    quote: {
      unitPrice: { type: Number },
      currency: { type: String, default: 'USD' },
      totalAmount: { type: Number },
      validUntil: { type: Date },
      notes: { type: String, default: '' },
      isConfirmed: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

export const Category = model('Category', categorySchema);
export const Supplier = model('Supplier', supplierSchema);
export const User = model('User', userSchema);
export const Product = model('Product', productSchema);
export const Enquiry = model('Enquiry', enquirySchema);