import crypto from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {
  Category,
  Supplier,
  User,
  Product,
  Enquiry,
  INCOTERMS_2020,
} from './models.js';
import { requireAuth, requireRole, serializeUser, signToken } from './auth.js';

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const AVAILABILITY_STATUSES = new Set(['in-stock', 'made-to-order', 'out-of-stock']);
const VERIFICATION_STATUSES = new Set(['pending', 'verified', 'rejected']);
const APPROVAL_STATUSES = new Set(['pending', 'approved', 'rejected']);

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

// Section 57: Become a Buyer
router.post('/auth/register-buyer', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const company = String(req.body?.company || '').trim();
    const country = String(req.body?.country || 'IN').trim();

    if (!name) return res.status(400).json({ error: 'Full name is required.' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Valid email is required.' });
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const exists = await User.findOne({ email }).select('_id');
    if (exists) return res.status(409).json({ error: 'An account with this email already exists.' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'buyer',
      company,
      country,
    });

    res.status(201).json({ token: signToken(user), user: serializeUser(user) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    next(err);
  }
});

// Section 58: Become a Supplier (starts pending verification — hidden from public catalog until approved)
router.post('/auth/register-supplier', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const companyName = String(req.body?.companyName || '').trim();
    const country = String(req.body?.country || '').trim();
    const city = String(req.body?.city || '').trim();
    const description = String(req.body?.description || '').trim();
    const capabilitiesRaw = String(req.body?.capabilities || '');
    const exportMarketsRaw = String(req.body?.exportMarkets || '');

    if (!name || !companyName || !country) {
      return res.status(400).json({ error: 'Name, company name, and country are required.' });
    }
    if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Valid email is required.' });
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const [emailExists, companyExists] = await Promise.all([
      User.findOne({ email }).select('_id'),
      Supplier.findOne({ companyName }).select('_id'),
    ]);
    if (emailExists) return res.status(409).json({ error: 'An account with this email already exists.' });
    if (companyExists) return res.status(409).json({ error: 'That company name is already registered.' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: 'supplier',
      company: companyName,
      country,
    });

    const capabilities = capabilitiesRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const exportMarkets = exportMarketsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const supplier = await Supplier.create({
      user: user._id,
      companyName,
      country,
      city,
      verificationStatus: 'pending',
      capabilities,
      exportMarkets,
      description,
      isDemo: false,
    });

    res.status(201).json({
      token: signToken(user),
      user: serializeUser(user),
      supplier: {
        _id: supplier._id,
        companyName: supplier.companyName,
        verificationStatus: supplier.verificationStatus,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Email or company name is already registered.' });
    }
    next(err);
  }
});

router.post('/auth/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid email or password.' });

    res.json({ token: signToken(user), user: serializeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.get('/auth/me', requireAuth, async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

// Section 55: Buyer Dashboard
router.get('/buyer/dashboard', requireAuth, async (req, res, next) => {
  try {
    const [userDoc, enquiries] = await Promise.all([
      User.findById(req.user._id)
        .select('wishlist comparisonHistory')
        .populate({
          path: 'wishlist',
          match: { status: 'approved' },
          select: 'name origin moq unit indicativePrice category supplier',
          populate: [
            { path: 'category', select: 'name slug' },
            { path: 'supplier', select: 'companyName country verificationStatus' },
          ],
        })
        .populate({
          path: 'comparisonHistory.products',
          select: 'name origin moq unit',
        }),
      Enquiry.find({
        $or: [{ buyer: req.user._id }, { contactEmail: req.user.email }],
      })
        .populate('supplier', 'companyName country verificationStatus')
        .sort({ createdAt: -1 })
        .limit(30),
    ]);

    res.json({
      wishlist: (userDoc?.wishlist || []).filter(Boolean),
      comparisonHistory: userDoc?.comparisonHistory || [],
      enquiries,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/buyer/wishlist/:productId', requireAuth, async (req, res, next) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }
    const exists = await Product.findOne({ _id: productId, status: 'approved' }).select('_id');
    if (!exists) return res.status(404).json({ error: 'Product not found.' });

    const user = await User.findById(req.user._id).select('wishlist');
    const idStr = String(productId);
    const has = user.wishlist.some((id) => String(id) === idStr);
    if (has) {
      user.wishlist = user.wishlist.filter((id) => String(id) !== idStr);
    } else {
      user.wishlist.push(productId);
    }
    await user.save();
    res.json({ saved: !has, wishlist: user.wishlist });
  } catch (err) {
    next(err);
  }
});

router.post('/buyer/comparisons', requireAuth, async (req, res, next) => {
  try {
    const ids = Array.isArray(req.body?.productIds)
      ? req.body.productIds.filter((id) => mongoose.isValidObjectId(id)).slice(0, 4)
      : [];
    if (ids.length < 2) {
      return res.status(400).json({ error: 'Select at least 2 products to save a comparison.' });
    }

    const user = await User.findById(req.user._id).select('comparisonHistory');
    const key = [...ids].sort().join(',');
    const filtered = (user.comparisonHistory || []).filter((entry) => {
      const eKey = (entry.products || []).map(String).sort().join(',');
      return eKey !== key;
    });
    user.comparisonHistory = [{ products: ids, comparedAt: new Date() }, ...filtered].slice(0, 10);
    await user.save();
    res.json({ ok: true, count: user.comparisonHistory.length });
  } catch (err) {
    next(err);
  }
});

// Section 56: Supplier Dashboard
router.get('/supplier/dashboard', requireAuth, requireRole('supplier', 'admin'), async (req, res, next) => {
  try {
    const supplier = await Supplier.findOne({ user: req.user._id });
    if (!supplier) {
      return res.json({ supplier: null, products: [], enquiries: [] });
    }

    const [products, enquiries] = await Promise.all([
      Product.find({ supplier: supplier._id })
        .populate('category', 'name slug')
        .sort({ createdAt: -1 }),
      Enquiry.find({ supplier: supplier._id })
        .sort({ createdAt: -1 })
        .limit(40),
    ]);

    res.json({ supplier, products, enquiries });
  } catch (err) {
    next(err);
  }
});

// Section 59: Sell Your Products on NEON (always starts as pending approval)
router.post('/supplier/products', requireAuth, requireRole('supplier', 'admin'), async (req, res, next) => {
  try {
    const supplier = await Supplier.findOne({ user: req.user._id });
    if (!supplier) {
      return res.status(400).json({ error: 'No supplier profile linked to this account.' });
    }

    const name = String(req.body?.name || '').trim();
    const categoryId = req.body?.category;
    const origin = String(req.body?.origin || supplier.country || '').trim();
    const shortDescription = String(req.body?.shortDescription || '').trim();
    const subcategory = String(req.body?.subcategory || '').trim();
    const hsCode = String(req.body?.hsCode || '').trim();
    const unit = String(req.body?.unit || '').trim();
    const moq = Number(req.body?.moq);
    const priceMin = Number(req.body?.priceMin);
    const priceMax = Number(req.body?.priceMax);
    const tradeType = ['export', 'import', 'both'].includes(req.body?.tradeType)
      ? req.body.tradeType
      : 'export';
    const availabilityStatus = AVAILABILITY_STATUSES.has(req.body?.availabilityStatus)
      ? req.body.availabilityStatus
      : 'made-to-order';
    const leadTimeDays = String(req.body?.leadTimeDays || '').trim();
    const packagingType = String(req.body?.packagingType || '').trim();
    const material = String(req.body?.material || '').trim();
    const grade = String(req.body?.grade || '').trim();
    const rawIncoterms = Array.isArray(req.body?.incoterms)
      ? req.body.incoterms
      : String(req.body?.incoterms || 'FOB').split(',');
    const incoterms = rawIncoterms
      .map((s) => String(s).trim().toUpperCase())
      .filter((s) => INCOTERMS_2020.includes(s));

    if (!name || !origin || !unit) {
      return res.status(400).json({ error: 'Product name, origin, and unit are required.' });
    }
    if (!mongoose.isValidObjectId(categoryId)) {
      return res.status(400).json({ error: 'Please select a valid category.' });
    }
    const category = await Category.findById(categoryId);
    if (!category) return res.status(404).json({ error: 'Category not found.' });

    if (!Number.isFinite(moq) || moq < 1) {
      return res.status(400).json({ error: 'MOQ must be at least 1.' });
    }
    if (!Number.isFinite(priceMin) || !Number.isFinite(priceMax) || priceMin < 0 || priceMax < priceMin) {
      return res.status(400).json({ error: 'Enter a valid indicative USD price range (max >= min).' });
    }

    const slug = `${slugify(name)}-${crypto.randomBytes(3).toString('hex')}`;
    const product = await Product.create({
      name,
      slug,
      shortDescription: shortDescription || `${name} listed by ${supplier.companyName}.`,
      description: String(req.body?.description || shortDescription || '').trim(),
      category: category._id,
      subcategory,
      sectorGroup: category.sectorGroup,
      supplier: supplier._id,
      images: [],
      origin,
      tradeType,
      hsCode,
      specs: { material, grade },
      packaging: { type: packagingType },
      certifications: [],
      moq,
      unit,
      indicativePrice: {
        min: priceMin,
        max: priceMax,
        currency: 'USD',
        isConfirmed: false,
      },
      incoterms: incoterms.length ? incoterms : ['FOB'],
      availability: {
        status: availabilityStatus,
        leadTimeDays,
        dispatchNote: 'Confirm exact dispatch schedule via RFQ',
      },
      tags: name.toLowerCase().split(/\s+/).slice(0, 6),
      status: 'pending',
      isFeatured: false,
      views: 0,
      enquiriesCount: 0,
      isDemo: false,
    });

    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// Section 56: Update listing inventory / MOQ / indicative price (cannot self-approve status)
router.patch('/supplier/products/:id', requireAuth, requireRole('supplier', 'admin'), async (req, res, next) => {
  try {
    const supplier = await Supplier.findOne({ user: req.user._id }).select('_id');
    if (!supplier) return res.status(403).json({ error: 'Supplier profile not found.' });
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }

    const updates = {};
    if (req.body?.availabilityStatus && AVAILABILITY_STATUSES.has(req.body.availabilityStatus)) {
      updates['availability.status'] = req.body.availabilityStatus;
    }
    if (req.body?.leadTimeDays !== undefined) {
      updates['availability.leadTimeDays'] = String(req.body.leadTimeDays).trim();
    }
    if (req.body?.moq !== undefined) {
      const m = Number(req.body.moq);
      if (!Number.isFinite(m) || m < 1) return res.status(400).json({ error: 'Invalid MOQ.' });
      updates.moq = m;
    }
    if (req.body?.priceMin !== undefined && req.body?.priceMax !== undefined) {
      const pMin = Number(req.body.priceMin);
      const pMax = Number(req.body.priceMax);
      if (!Number.isFinite(pMin) || !Number.isFinite(pMax) || pMin < 0 || pMax < pMin) {
        return res.status(400).json({ error: 'Invalid indicative price range.' });
      }
      updates['indicativePrice.min'] = pMin;
      updates['indicativePrice.max'] = pMax;
      updates['indicativePrice.isConfirmed'] = false;
    }

    const updated = await Product.findOneAndUpdate(
      { _id: req.params.id, supplier: supplier._id },
      { $set: updates },
      { returnDocument: 'after' }
    ).populate('category', 'name slug');

    if (!updated) return res.status(404).json({ error: 'Listing not found for your supplier account.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

// Section 56: Send confirmed quotation or update enquiry status
router.patch('/supplier/enquiries/:id/quote', requireAuth, requireRole('supplier', 'admin'), async (req, res, next) => {
  try {
    const supplier = await Supplier.findOne({ user: req.user._id }).select('_id');
    if (!supplier) return res.status(403).json({ error: 'Supplier profile not found.' });
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid enquiry ID.' });
    }

    const enquiry = await Enquiry.findOne({ _id: req.params.id, supplier: supplier._id });
    if (!enquiry) return res.status(404).json({ error: 'Enquiry not found for your account.' });

    const nextStatus = String(req.body?.status || 'quoted').trim();
    if (!['reviewing', 'quoted', 'closed'].includes(nextStatus)) {
      return res.status(400).json({ error: 'Invalid status transition.' });
    }

    enquiry.status = nextStatus;
    if (nextStatus === 'quoted') {
      const unitPrice = Number(req.body?.unitPrice);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        return res.status(400).json({ error: 'Enter a valid confirmed unit price.' });
      }
      const currency = String(req.body?.currency || 'USD').trim().toUpperCase().slice(0, 5);
      const totalAmount =
        req.body?.totalAmount && Number(req.body.totalAmount) > 0
          ? Number(req.body.totalAmount)
          : enquiry.quantity
            ? Math.round(unitPrice * enquiry.quantity * 100) / 100
            : undefined;
      enquiry.quote = {
        unitPrice,
        currency,
        totalAmount,
        validUntil: req.body?.validUntil ? new Date(req.body.validUntil) : undefined,
        notes: String(req.body?.notes || '').trim(),
        isConfirmed: true,
      };
    }

    await enquiry.save();
    res.json(enquiry);
  } catch (err) {
    next(err);
  }
});

// Admin approval & verification workflow (role-based access control)
router.get('/admin/dashboard', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const [suppliers, products, enquiries] = await Promise.all([
      Supplier.find().sort({ createdAt: -1 }).limit(50),
      Product.find()
        .populate('category', 'name')
        .populate('supplier', 'companyName country verificationStatus')
        .sort({ createdAt: -1 })
        .limit(50),
      Enquiry.find().sort({ createdAt: -1 }).limit(30),
    ]);
    res.json({ suppliers, products, enquiries });
  } catch (err) {
    next(err);
  }
});

router.patch('/admin/suppliers/:id/status', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const status = String(req.body?.verificationStatus || '').trim();
    if (!VERIFICATION_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid verification status.' });
    }
    const updated = await Supplier.findByIdAndUpdate(
      req.params.id,
      { $set: { verificationStatus: status } },
      { returnDocument: 'after' }
    );
    if (!updated) return res.status(404).json({ error: 'Supplier not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.patch('/admin/products/:id/status', requireAuth, requireRole('admin'), async (req, res, next) => {
  try {
    const status = String(req.body?.status || '').trim();
    if (!APPROVAL_STATUSES.has(status)) {
      return res.status(400).json({ error: 'Invalid product approval status.' });
    }
    const updated = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { returnDocument: 'after' }
    )
      .populate('category', 'name')
      .populate('supplier', 'companyName country verificationStatus');
    if (!updated) return res.status(404).json({ error: 'Product not found.' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;