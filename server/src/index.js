import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import multer from 'multer';
import { Category, Supplier, Product, Enquiry, INCOTERMS_2020 } from './models.js';
import { optionalAuth } from './auth.js';
import dashboardRoutes from './dashboardRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDir = path.resolve(__dirname, '../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const ALLOWED_EXTS = new Set([
  '.pdf', '.doc', '.docx', '.png', '.jpg', '.jpeg', '.csv', '.xlsx', '.txt',
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTS.has(ext)) {
      return cb(
        new Error('Unsupported file type. Allowed: PDF, DOC, DOCX, PNG, JPG, CSV, XLSX, TXT.')
      );
    }
    cb(null, true);
  },
});

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(uploadsDir));

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ENQUIRY_TYPES = new Set(['rfq', 'bulk', 'sourcing', 'partner', 'assistance', 'contact']);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

app.get('/', (req, res) => res.json({ status: 'ok', message: 'NEON API is running' }));
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api', dashboardRoutes);

async function getVerifiedSupplierIds() {
  return Supplier.find({ verificationStatus: 'verified' }).distinct('_id');
}

app.get('/api/stats', async (req, res) => {
  const verifiedIds = await getVerifiedSupplierIds();
  const [approvedProducts, categories, originCountries, enquiriesCount] =
    await Promise.all([
      Product.countDocuments({ status: 'approved', supplier: { $in: verifiedIds } }),
      Category.countDocuments(),
      Product.distinct('origin', { status: 'approved', supplier: { $in: verifiedIds } }),
      Enquiry.countDocuments(),
    ]);

  res.json({
    approvedProducts,
    categories,
    verifiedSuppliers: verifiedIds.length,
    originCountries: originCountries.length,
    enquiriesCount,
  });
});

app.get('/api/categories', async (req, res) => {
  const filter = {};
  if (req.query.sector) filter.sectorGroup = req.query.sector;
  const list = await Category.find(filter).sort({ sortOrder: 1 });
  res.json(list);
});

app.get('/api/suppliers', async (req, res) => {
  const filter = { verificationStatus: 'verified' };
  if (req.query.country) {
    filter.country = new RegExp(`^${escapeRegex(req.query.country)}$`, 'i');
  }
  if (req.query.category && mongoose.isValidObjectId(req.query.category)) {
    filter.categories = req.query.category;
  }
  const list = await Supplier.find(filter)
    .populate('categories', 'name slug')
    .sort({ companyName: 1 });
  res.json(list);
});

app.get('/api/products', async (req, res) => {
  const {
    q,
    category,
    sector,
    origin,
    tradeType,
    featured,
    availability,
    moqMax,
    priceMin,
    priceMax,
    sort,
    supplier,
    limit,
  } = req.query;

  const verifiedIds = await getVerifiedSupplierIds();
  const filter = { status: 'approved', supplier: { $in: verifiedIds } };

  if (supplier && mongoose.isValidObjectId(supplier)) {
    const isVerified = verifiedIds.some((id) => String(id) === String(supplier));
    if (!isVerified) return res.json([]);
    filter.supplier = supplier;
  }

  if (category) {
    if (mongoose.isValidObjectId(category)) {
      filter.category = category;
    } else {
      const cat = await Category.findOne({ slug: category });
      if (!cat) return res.json([]);
      filter.category = cat._id;
    }
  }

  if (sector) filter.sectorGroup = sector;
  if (origin) filter.origin = new RegExp(`^${escapeRegex(origin)}$`, 'i');

  if (tradeType === 'export') filter.tradeType = { $in: ['export', 'both'] };
  else if (tradeType === 'import') filter.tradeType = { $in: ['import', 'both'] };

  if (featured === 'true') filter.isFeatured = true;
  if (availability) filter['availability.status'] = availability;

  if (moqMax && !Number.isNaN(Number(moqMax))) filter.moq = { $lte: Number(moqMax) };
  if (priceMin && !Number.isNaN(Number(priceMin))) {
    filter['indicativePrice.max'] = { $gte: Number(priceMin) };
  }
  if (priceMax && !Number.isNaN(Number(priceMax))) {
    filter['indicativePrice.min'] = { $lte: Number(priceMax) };
  }

  if (q && q.trim()) {
    const rx = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [
      { name: rx },
      { shortDescription: rx },
      { description: rx },
      { subcategory: rx },
      { origin: rx },
      { hsCode: rx },
      { tags: rx },
    ];
  }

  let sortObj = { isFeatured: -1, createdAt: -1 };
  if (sort === 'popular') sortObj = { views: -1, enquiriesCount: -1, createdAt: -1 };
  else if (sort === 'trending') sortObj = { enquiriesCount: -1, views: -1, createdAt: -1 };
  else if (sort === 'newest') sortObj = { createdAt: -1 };
  else if (sort === 'price_asc') sortObj = { 'indicativePrice.min': 1 };
  else if (sort === 'price_desc') sortObj = { 'indicativePrice.min': -1 };

  const maxItems = Math.min(Math.max(Number(limit) || 50, 1), 100);

  const products = await Product.find(filter)
    .populate('category', 'name slug sectorGroup')
    .populate('supplier', 'companyName country city verificationStatus isDemo')
    .sort(sortObj)
    .limit(maxItems);

  res.json(products);
});

app.get('/api/products/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid product ID' });
  }
  const product = await Product.findOne({ _id: req.params.id, status: 'approved' })
    .populate('category', 'name slug sectorGroup')
    .populate(
      'supplier',
      'companyName country city verificationStatus capabilities exportMarkets description isDemo'
    );

  if (!product || product.supplier?.verificationStatus !== 'verified') {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json(product);
});

app.post('/api/products/:id/view', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Invalid product ID' });
  }
  const updated = await Product.findOneAndUpdate(
    { _id: req.params.id, status: 'approved' },
    { $inc: { views: 1 } },
    { returnDocument: 'after' }
  ).select('views enquiriesCount');

  if (!updated) return res.status(404).json({ error: 'Product not found' });
  res.json(updated);
});

app.post('/api/enquiries', optionalAuth, upload.single('attachment'), async (req, res) => {
  const type = String(req.body?.type || 'rfq').trim().toLowerCase();
  if (!ENQUIRY_TYPES.has(type)) {
    return res.status(400).json({ error: 'Invalid enquiry type.' });
  }

  const contactName = String(req.body?.contactName || '').trim();
  const contactEmail = String(req.body?.contactEmail || '').trim().toLowerCase();
  if (!contactName) return res.status(400).json({ error: 'Contact name is required.' });
  if (!EMAIL_RE.test(contactEmail)) {
    return res.status(400).json({ error: 'Please provide a valid contact email.' });
  }

  const rawIncoterm = String(req.body?.incoterm || '').trim().toUpperCase();
  if (rawIncoterm && !INCOTERMS_2020.includes(rawIncoterm)) {
    return res.status(400).json({ error: 'Invalid Incoterm selection.' });
  }

  let quantity;
  if (req.body?.quantity !== undefined && String(req.body.quantity).trim() !== '') {
    const parsed = Number(req.body.quantity);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return res.status(400).json({ error: 'Quantity must be a positive number.' });
    }
    quantity = parsed;
  }

  const productId =
    req.body?.product && mongoose.isValidObjectId(req.body.product)
      ? req.body.product
      : undefined;
  const supplierId =
    req.body?.supplier && mongoose.isValidObjectId(req.body.supplier)
      ? req.body.supplier
      : undefined;

  const productDoc = productId
    ? await Product.findOne({ _id: productId, status: 'approved' }).select(
        '_id name supplier category unit'
      )
    : null;

  const verifiedSupplierId = supplierId
    ? (await Supplier.findOne({ _id: supplierId, verificationStatus: 'verified' }).select('_id'))?._id
    : productDoc?.supplier;

  const referenceCode = `NEON-${type.toUpperCase()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

  const enquiry = await Enquiry.create({
    referenceCode,
    type,
    buyer: req.user?._id,
    product: productDoc?._id,
    supplier: verifiedSupplierId,
    productName: String(req.body?.productName || productDoc?.name || '').trim(),
    categoryName: String(req.body?.categoryName || '').trim(),
    quantity,
    unit: String(req.body?.unit || productDoc?.unit || '').trim(),
    sourceCountry: String(req.body?.sourceCountry || '').trim(),
    destinationCountry: String(req.body?.destinationCountry || '').trim(),
    incoterm: rawIncoterm,
    timeline: String(req.body?.timeline || '').trim(),
    packagingRequirements: String(req.body?.packagingRequirements || '').trim(),
    message: String(req.body?.message || '').trim(),
    attachmentUrl: req.file ? `/uploads/${req.file.filename}` : '',
    contactName,
    contactEmail,
    companyName: String(req.body?.companyName || '').trim(),
    phone: String(req.body?.phone || '').trim(),
    status: 'submitted',
  });

  const idsToIncrement = new Set();
  if (productDoc?._id) idsToIncrement.add(String(productDoc._id));
  if (req.body?.productIds) {
    const extras = String(req.body.productIds)
      .split(',')
      .map((s) => s.trim())
      .filter((s) => mongoose.isValidObjectId(s));
    for (const id of extras) idsToIncrement.add(id);
  }
  if (idsToIncrement.size > 0) {
    await Product.updateMany(
      { _id: { $in: [...idsToIncrement] }, status: 'approved' },
      { $inc: { enquiriesCount: 1 } }
    );
  }

  res.status(201).json({
    _id: enquiry._id,
    referenceCode: enquiry.referenceCode,
    type: enquiry.type,
    productName: enquiry.productName,
    categoryName: enquiry.categoryName,
    quantity: enquiry.quantity,
    unit: enquiry.unit,
    destinationCountry: enquiry.destinationCountry,
    incoterm: enquiry.incoterm,
    attachmentUrl: enquiry.attachmentUrl,
    contactEmail: enquiry.contactEmail,
    status: enquiry.status,
    createdAt: enquiry.createdAt,
  });
});

app.get('/api/enquiries/track', async (req, res) => {
  const ref = String(req.query.ref || '').trim().toUpperCase();
  const email = String(req.query.email || '').trim().toLowerCase();

  if (!ref || !email) {
    return res.status(400).json({ error: 'Enter both your reference code and email address.' });
  }

  const enquiry = await Enquiry.findOne({ referenceCode: ref, contactEmail: email })
    .populate('supplier', 'companyName country city verificationStatus')
    .select(
      'referenceCode type productName categoryName quantity unit sourceCountry destinationCountry incoterm timeline packagingRequirements message attachmentUrl status quote supplier createdAt updatedAt'
    );

  if (!enquiry) {
    return res.status(404).json({
      error: 'No enquiry found matching that reference code and email address.',
    });
  }

  res.json(enquiry);
});

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      error:
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File too large. Maximum allowed size is 5 MB.'
          : err.message,
    });
  }
  if (err?.message?.startsWith('Unsupported file type')) {
    return res.status(400).json({ error: err.message });
  }
  console.error('API Error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

const start = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing. Check that server/.env exists and is saved.');
    }
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Database connected');
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log(`API running on http://localhost:${port}`));
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  }
};

start();