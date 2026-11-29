import fs from 'fs';
import path from 'path';
import connectToDatabase from './mongodb';
import User from '../models/User';
import Vendor from '../models/Vendor';
import Category from '../models/Category';
import Booking from '../models/Booking';
import Review from '../models/Review';
import Budget from '../models/Budget';
import Wishlist from '../models/Wishlist';
import Availability from '../models/Availability';
import {
  seedUsers,
  seedVendors,
  seedCategories,
  seedBookings,
  seedReviews,
  seedBudgets,
  seedWishlists,
  seedAvailability
} from '../data/seedData';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Initialize local JSON storage if not exists
function getLocalData() {
  try {
    if (!fs.existsSync(path.dirname(DB_FILE))) {
      fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    }
    if (!fs.existsSync(DB_FILE)) {
      const initial = {
        users: seedUsers,
        vendors: seedVendors,
        categories: seedCategories,
        bookings: seedBookings,
        reviews: seedReviews,
        budgets: seedBudgets,
        wishlists: seedWishlists,
        availability: seedAvailability,
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const content = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    console.error('Error reading local db file:', err);
    return {
      users: seedUsers,
      vendors: seedVendors,
      categories: seedCategories,
      bookings: seedBookings,
      reviews: seedReviews,
      budgets: seedBudgets,
      wishlists: seedWishlists,
      availability: seedAvailability,
    };
  }
}

function saveLocalData(data) {
  try {
    if (!fs.existsSync(path.dirname(DB_FILE))) {
      fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error saving local db file:', err);
  }
}

// Check if MongoDB is currently available
let isMongoOnline = null;
let isSeededMongo = false;
let lastCheckTime = 0;
const MONGO_RETRY_INTERVAL = 20000; // 20s cooldown on connection failures to prevent request blocking

async function autoSeedMongoIfNeeded() {
  if (isSeededMongo) return;
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('--- Empty MongoDB detected. Auto-seeding initial Wedding Vendor Marketplace data... ---');
      await Category.deleteMany({});
      await Category.insertMany(seedCategories);

      await User.deleteMany({});
      await User.insertMany(seedUsers);

      await Vendor.deleteMany({});
      await Vendor.insertMany(seedVendors);

      await Booking.deleteMany({});
      await Booking.insertMany(seedBookings);

      await Review.deleteMany({});
      await Review.insertMany(seedReviews);

      await Budget.deleteMany({});
      await Budget.insertMany(seedBudgets);

      await Wishlist.deleteMany({});
      await Wishlist.insertMany(seedWishlists);

      await Availability.deleteMany({});
      await Availability.insertMany(seedAvailability);

      console.log('✓ Successfully auto-seeded all collections into MongoDB!');
    }
    isSeededMongo = true;
  } catch (err) {
    console.warn('Auto-seed check notice:', err.message);
  }
}

async function checkMongo() {
  if (isMongoOnline === true) {
    return true;
  }

  // If connection failed recently, return false instantly so user experiences 0ms lag
  const now = Date.now();
  if (isMongoOnline === false && now - lastCheckTime < MONGO_RETRY_INTERVAL) {
    return false;
  }

  lastCheckTime = now;
  try {
    await connectToDatabase();
    isMongoOnline = true;
    await autoSeedMongoIfNeeded();
    return true;
  } catch (err) {
    isMongoOnline = false;
    return false;
  }
}

// Database Layer Operations
export const db = {
  // USER OPERATIONS
  async findUserByEmail(email) {
    const normEmail = email ? email.toLowerCase().trim() : '';
    const isAdminAlias = normEmail.startsWith('admin@');
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const query = isAdminAlias
          ? { $or: [{ email: normEmail }, { role: 'admin' }] }
          : { email: normEmail };
        const user = await User.findOne(query).lean();
        if (user) return { ...user, _id: user._id.toString() };
      } catch (e) {
        console.warn('Mongo findUserByEmail fallback to local store');
      }
    }
    const data = getLocalData();
    if (isAdminAlias) {
      const found = data.users.find((u) => u.email.toLowerCase() === normEmail) || data.users.find((u) => u.role === 'admin');
      if (found) return found;
    }
    return data.users.find((u) => u.email.toLowerCase() === normEmail) || null;
  },

  async findUserById(id) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const user = await User.findById(id).select('-password').lean();
        if (user) return { ...user, _id: user._id.toString() };
      } catch (e) {
        console.warn('Mongo findUserById fallback to local store');
      }
    }
    const data = getLocalData();
    const user = data.users.find((u) => u._id === id);
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  },

  async createUser(userData) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const newUser = await User.create(userData);
        const userObj = newUser.toObject();
        return { ...userObj, _id: userObj._id.toString() };
      } catch (e) {
        console.warn('Mongo createUser fallback to local store');
      }
    }
    const data = getLocalData();
    const newUser = {
      _id: 'user_' + Date.now(),
      ...userData,
      createdAt: new Date().toISOString(),
    };
    data.users.push(newUser);
    saveLocalData(data);
    const { password, ...safeUser } = newUser;
    return safeUser;
  },

  async getAllUsers() {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const users = await User.find().select('-password').lean();
        return users.map((u) => ({ ...u, _id: u._id.toString() }));
      } catch (e) {
        console.warn('Mongo getAllUsers fallback');
      }
    }
    const data = getLocalData();
    return data.users.map(({ password, ...u }) => u);
  },

  async updateUser(id, updateData) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const updated = await User.findByIdAndUpdate(id, updateData, { new: true }).select('-password').lean();
        if (updated) return { ...updated, _id: updated._id.toString() };
      } catch (e) {
        console.warn('Mongo updateUser fallback');
      }
    }
    const data = getLocalData();
    const index = data.users.findIndex((u) => u._id === id);
    if (index !== -1) {
      data.users[index] = { ...data.users[index], ...updateData };
      saveLocalData(data);
      const { password, ...safeUser } = data.users[index];
      return safeUser;
    }
    return null;
  },

  // VENDOR OPERATIONS
  async getVendors({ category, city, minPrice, maxPrice, minRating, search, featured, approvedOnly = true } = {}) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const query = {};
        if (approvedOnly) query.isApproved = true;
        if (category) query.category = category;
        if (city) query['location.city'] = new RegExp(city, 'i');
        if (featured !== undefined) query.featured = featured;
        if (minRating) query.rating = { $gte: Number(minRating) };
        if (minPrice || maxPrice) {
          query.startingPrice = {};
          if (minPrice) query.startingPrice.$gte = Number(minPrice);
          if (maxPrice) query.startingPrice.$lte = Number(maxPrice);
        }
        if (search) {
          query.$or = [
            { businessName: new RegExp(search, 'i') },
            { description: new RegExp(search, 'i') },
            { category: new RegExp(search, 'i') },
            { 'location.city': new RegExp(search, 'i') },
          ];
        }
        const vendors = await Vendor.find(query).lean();
        return vendors.map((v) => ({ ...v, _id: v._id.toString() }));
      } catch (e) {
        console.warn('Mongo getVendors fallback');
      }
    }
    const data = getLocalData();
    let result = [...data.vendors];

    if (approvedOnly) {
      result = result.filter((v) => v.isApproved !== false);
    }
    if (category) {
      result = result.filter((v) => v.category.toLowerCase() === category.toLowerCase());
    }
    if (city) {
      result = result.filter((v) => v.location.city.toLowerCase().includes(city.toLowerCase()));
    }
    if (featured !== undefined) {
      result = result.filter((v) => Boolean(v.featured) === Boolean(featured));
    }
    if (minRating) {
      result = result.filter((v) => (v.rating || 0) >= Number(minRating));
    }
    if (minPrice) {
      result = result.filter((v) => (v.startingPrice || 0) >= Number(minPrice));
    }
    if (maxPrice) {
      result = result.filter((v) => (v.startingPrice || 0) <= Number(maxPrice));
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((v) =>
        v.businessName.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.location.city.toLowerCase().includes(q)
      );
    }
    return result;
  },

  async getVendorById(id) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const vendor = await Vendor.findById(id).lean();
        if (vendor) return { ...vendor, _id: vendor._id.toString() };
      } catch (e) {
        console.warn('Mongo getVendorById fallback');
      }
    }
    const data = getLocalData();
    return data.vendors.find((v) => v._id === id || v.slug === id) || null;
  },

  async getVendorByUserId(userId) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const vendor = await Vendor.findOne({ user: userId }).lean();
        if (vendor) return { ...vendor, _id: vendor._id.toString() };
      } catch (e) {
        console.warn('Mongo getVendorByUserId fallback');
      }
    }
    const data = getLocalData();
    return data.vendors.find((v) => v.user === userId) || null;
  },

  async createVendor(vendorData) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const newVendor = await Vendor.create(vendorData);
        const obj = newVendor.toObject();
        return { ...obj, _id: obj._id.toString() };
      } catch (e) {
        console.warn('Mongo createVendor fallback');
      }
    }
    const data = getLocalData();
    const newVendor = {
      _id: 'ven_' + Date.now(),
      ...vendorData,
      slug: vendorData.businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      rating: 5.0,
      reviewCount: 0,
      isApproved: true,
      featured: false,
      createdAt: new Date().toISOString(),
    };
    data.vendors.push(newVendor);
    saveLocalData(data);
    return newVendor;
  },

  async updateVendor(id, updateData) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const updated = await Vendor.findByIdAndUpdate(id, updateData, { new: true }).lean();
        if (updated) return { ...updated, _id: updated._id.toString() };
      } catch (e) {
        console.warn('Mongo updateVendor fallback');
      }
    }
    const data = getLocalData();
    const index = data.vendors.findIndex((v) => v._id === id);
    if (index !== -1) {
      data.vendors[index] = { ...data.vendors[index], ...updateData };
      saveLocalData(data);
      return data.vendors[index];
    }
    return null;
  },

  async deleteVendor(id) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        await Vendor.findByIdAndDelete(id);
      } catch (e) {
        console.warn('Mongo deleteVendor fallback');
      }
    }
    const data = getLocalData();
    data.vendors = data.vendors.filter((v) => v._id !== id);
    saveLocalData(data);
    return true;
  },

  // CATEGORIES
  async getCategories() {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const cats = await Category.find().lean();
        if (cats && cats.length > 0) {
          return cats.map((c) => ({ ...c, _id: c._id.toString() }));
        }
      } catch (e) {
        console.warn('Mongo getCategories fallback');
      }
    }
    const data = getLocalData();
    return data.categories;
  },

  async getCategoryBySlug(slug) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const cat = await Category.findOne({ slug }).lean();
        if (cat) return { ...cat, _id: cat._id.toString() };
      } catch (e) {
        console.warn('Mongo getCategoryBySlug fallback');
      }
    }
    const data = getLocalData();
    return data.categories.find((c) => c.slug === slug) || null;
  },

  // BOOKINGS
  async getBookings({ customerId, vendorId, status } = {}) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const query = {};
        if (customerId) query.customer = customerId;
        if (vendorId) query.vendor = vendorId;
        if (status) query.status = status;
        const bookings = await Booking.find(query)
          .populate('customer', 'name email phone avatar')
          .populate('vendor', 'businessName category location coverImage startingPrice contact')
          .sort({ createdAt: -1 })
          .lean();
        return bookings.map((b) => ({ ...b, _id: b._id.toString() }));
      } catch (e) {
        console.warn('Mongo getBookings fallback');
      }
    }
    const data = getLocalData();
    let result = [...data.bookings];
    if (customerId) result = result.filter((b) => b.customer === customerId);
    if (vendorId) result = result.filter((b) => b.vendor === vendorId);
    if (status) result = result.filter((b) => b.status === status);

    // populate customer and vendor
    return result.map((b) => {
      const cust = data.users.find((u) => u._id === b.customer);
      const vend = data.vendors.find((v) => v._id === b.vendor);
      return {
        ...b,
        customer: cust ? { _id: cust._id, name: cust.name, email: cust.email, phone: cust.phone, avatar: cust.avatar } : b.customer,
        vendor: vend ? { _id: vend._id, businessName: vend.businessName, category: vend.category, location: vend.location, coverImage: vend.coverImage, startingPrice: vend.startingPrice } : b.vendor,
      };
    });
  },

  async getBookingById(id) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const booking = await Booking.findById(id)
          .populate('customer', 'name email phone avatar')
          .populate('vendor', 'businessName category location coverImage startingPrice contact')
          .lean();
        if (booking) return { ...booking, _id: booking._id.toString() };
      } catch (e) {
        console.warn('Mongo getBookingById fallback');
      }
    }
    const data = getLocalData();
    const b = data.bookings.find((item) => item._id === id);
    if (!b) return null;
    const cust = data.users.find((u) => u._id === b.customer);
    const vend = data.vendors.find((v) => v._id === b.vendor);
    return {
      ...b,
      customer: cust ? { _id: cust._id, name: cust.name, email: cust.email, phone: cust.phone, avatar: cust.avatar } : b.customer,
      vendor: vend ? { _id: vend._id, businessName: vend.businessName, category: vend.category, location: vend.location, coverImage: vend.coverImage } : b.vendor,
    };
  },

  async createBooking(bookingData) {
    // Check if the vendor is already booked or blocked on this date
    const isUnavailable = await this.isVendorBookedOnDate(bookingData.vendor, bookingData.eventDate);
    if (isUnavailable) {
      throw new Error('This vendor is already booked or unavailable on the selected date.');
    }

    const mongo = await checkMongo();
    if (mongo) {
      try {
        const newB = await Booking.create(bookingData);
        const obj = newB.toObject();
        return { ...obj, _id: obj._id.toString() };
      } catch (e) {
        console.warn('Mongo createBooking fallback');
      }
    }
    const data = getLocalData();
    const newBooking = {
      _id: 'book_' + Date.now(),
      ...bookingData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    data.bookings.unshift(newBooking);
    saveLocalData(data);
    return newBooking;
  },

  async updateBookingStatus(id, status, vendorNotes = '') {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const updated = await Booking.findByIdAndUpdate(
          id,
          { status, vendorNotes, updatedAt: new Date() },
          { new: true }
        ).lean();

        // If accepted, also mark date as booked in availability
        if (status === 'accepted' && updated) {
          await Availability.findOneAndUpdate(
            { vendor: updated.vendor, date: updated.eventDate },
            { vendor: updated.vendor, date: updated.eventDate, status: 'booked', reason: 'Booking confirmed', booking: updated._id },
            { upsert: true }
          );
        }
        if (updated) return { ...updated, _id: updated._id.toString() };
      } catch (e) {
        console.warn('Mongo updateBookingStatus fallback');
      }
    }
    const data = getLocalData();
    const index = data.bookings.findIndex((b) => b._id === id);
    if (index !== -1) {
      data.bookings[index].status = status;
      if (vendorNotes) data.bookings[index].vendorNotes = vendorNotes;
      data.bookings[index].updatedAt = new Date().toISOString();

      if (status === 'accepted') {
        const b = data.bookings[index];
        // add to availability
        const existingAvail = data.availability.find(
          (a) => a.vendor === b.vendor && a.date === b.eventDate
        );
        if (existingAvail) {
          existingAvail.status = 'booked';
          existingAvail.reason = 'Booking confirmed';
          existingAvail.booking = b._id;
        } else {
          data.availability.push({
            _id: 'avail_' + Date.now(),
            vendor: b.vendor,
            date: b.eventDate,
            status: 'booked',
            reason: 'Booking confirmed',
            booking: b._id,
          });
        }
      }
      saveLocalData(data);
      return data.bookings[index];
    }
    return null;
  },

  async isVendorBookedOnDate(vendorId, dateStr) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const existingBooking = await Booking.findOne({
          vendor: vendorId,
          eventDate: dateStr,
          status: 'accepted',
        });
        if (existingBooking) return true;

        const avail = await Availability.findOne({
          vendor: vendorId,
          date: dateStr,
          status: { $in: ['blocked', 'booked'] },
        });
        if (avail) return true;
        return false;
      } catch (e) {
        console.warn('Mongo isVendorBookedOnDate fallback');
      }
    }
    const data = getLocalData();
    const hasBooking = data.bookings.some(
      (b) => (b.vendor === vendorId || b.vendor?._id === vendorId) && b.eventDate === dateStr && b.status === 'accepted'
    );
    if (hasBooking) return true;
    const hasBlock = data.availability.some(
      (a) => a.vendor === vendorId && a.date === dateStr && (a.status === 'blocked' || a.status === 'booked')
    );
    return hasBlock;
  },

  // REVIEWS
  async getReviews({ vendorId, customerId } = {}) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const query = {};
        if (vendorId) query.vendor = vendorId;
        if (customerId) query.customer = customerId;
        const reviews = await Review.find(query)
          .populate('customer', 'name avatar')
          .populate('vendor', 'businessName category')
          .sort({ createdAt: -1 })
          .lean();
        return reviews.map((r) => ({ ...r, _id: r._id.toString() }));
      } catch (e) {
        console.warn('Mongo getReviews fallback');
      }
    }
    const data = getLocalData();
    let result = [...data.reviews];
    if (vendorId) result = result.filter((r) => r.vendor === vendorId);
    if (customerId) result = result.filter((r) => r.customer === customerId);

    return result.map((r) => {
      const cust = data.users.find((u) => u._id === r.customer);
      const vend = data.vendors.find((v) => v._id === r.vendor);
      return {
        ...r,
        customer: cust ? { _id: cust._id, name: cust.name, avatar: cust.avatar } : r.customer,
        vendor: vend ? { _id: vend._id, businessName: vend.businessName, category: vend.category } : r.vendor,
      };
    });
  },

  async createReview(reviewData) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const newRev = await Review.create(reviewData);
        // Recalculate vendor rating
        const allReviews = await Review.find({ vendor: reviewData.vendor }).lean();
        const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / (allReviews.length || 1);
        await Vendor.findByIdAndUpdate(reviewData.vendor, {
          rating: Number(avg.toFixed(1)),
          reviewCount: allReviews.length,
        });
        const obj = newRev.toObject();
        return { ...obj, _id: obj._id.toString() };
      } catch (e) {
        console.warn('Mongo createReview fallback');
      }
    }
    const data = getLocalData();
    // prevent duplicate review for same booking
    const existing = data.reviews.find((r) => r.booking === reviewData.booking);
    if (existing) {
      throw new Error('A review has already been submitted for this booking.');
    }
    const newReview = {
      _id: 'rev_' + Date.now(),
      ...reviewData,
      createdAt: new Date().toISOString(),
    };
    data.reviews.unshift(newReview);

    // update vendor rating
    const vendorReviews = data.reviews.filter((r) => r.vendor === reviewData.vendor);
    const avg = vendorReviews.reduce((sum, r) => sum + r.rating, 0) / (vendorReviews.length || 1);
    const vIdx = data.vendors.findIndex((v) => v._id === reviewData.vendor);
    if (vIdx !== -1) {
      data.vendors[vIdx].rating = Number(avg.toFixed(1));
      data.vendors[vIdx].reviewCount = vendorReviews.length;
    }
    saveLocalData(data);
    return newReview;
  },

  async deleteReview(reviewId) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const rev = await Review.findById(reviewId);
        if (rev) {
          const vId = rev.vendor;
          await Review.findByIdAndDelete(reviewId);
          const allReviews = await Review.find({ vendor: vId }).lean();
          const avg = allReviews.length > 0 ? allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length : 5.0;
          await Vendor.findByIdAndUpdate(vId, {
            rating: Number(avg.toFixed(1)),
            reviewCount: allReviews.length,
          });
        }
      } catch (e) {
        console.warn('Mongo deleteReview fallback');
      }
    }
    const data = getLocalData();
    const rev = data.reviews.find((r) => r._id === reviewId);
    if (rev) {
      const vId = rev.vendor;
      data.reviews = data.reviews.filter((r) => r._id !== reviewId);
      const vendorReviews = data.reviews.filter((r) => r.vendor === vId);
      const avg = vendorReviews.length > 0 ? vendorReviews.reduce((sum, r) => sum + r.rating, 0) / vendorReviews.length : 5.0;
      const vIdx = data.vendors.findIndex((v) => v._id === vId);
      if (vIdx !== -1) {
        data.vendors[vIdx].rating = Number(avg.toFixed(1));
        data.vendors[vIdx].reviewCount = vendorReviews.length;
      }
      saveLocalData(data);
    }
    return true;
  },

  // BUDGET PLANNER
  async getBudget(customerId) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        let budget = await Budget.findOne({ customer: customerId }).lean();
        if (!budget) {
          const created = await Budget.create({ customer: customerId, totalBudget: 3500000, expenses: [] });
          budget = created.toObject();
        }
        return { ...budget, _id: budget._id.toString() };
      } catch (e) {
        console.warn('Mongo getBudget fallback');
      }
    }
    const data = getLocalData();
    let b = data.budgets.find((item) => item.customer === customerId);
    if (!b) {
      b = {
        _id: 'bud_' + Date.now(),
        customer: customerId,
        totalBudget: 3500000,
        expenses: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      data.budgets.push(b);
      saveLocalData(data);
    }
    return b;
  },

  async updateBudgetTotal(customerId, totalBudget) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const updated = await Budget.findOneAndUpdate(
          { customer: customerId },
          { totalBudget: Number(totalBudget), updatedAt: new Date() },
          { new: true, upsert: true }
        ).lean();
        return { ...updated, _id: updated._id.toString() };
      } catch (e) {
        console.warn('Mongo updateBudgetTotal fallback');
      }
    }
    const data = getLocalData();
    let b = data.budgets.find((item) => item.customer === customerId);
    if (!b) {
      b = {
        _id: 'bud_' + Date.now(),
        customer: customerId,
        totalBudget: Number(totalBudget),
        expenses: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      data.budgets.push(b);
    } else {
      b.totalBudget = Number(totalBudget);
      b.updatedAt = new Date().toISOString();
    }
    saveLocalData(data);
    return b;
  },

  async addExpense(customerId, expenseData) {
    const newExpense = {
      id: 'exp_' + Date.now(),
      title: expenseData.title,
      category: expenseData.category,
      estimatedCost: Number(expenseData.estimatedCost || 0),
      actualCost: Number(expenseData.actualCost || 0),
      paid: Boolean(expenseData.paid),
      notes: expenseData.notes || '',
      date: expenseData.date || '',
      createdAt: new Date().toISOString(),
    };

    const mongo = await checkMongo();
    if (mongo) {
      try {
        const updated = await Budget.findOneAndUpdate(
          { customer: customerId },
          { $push: { expenses: newExpense }, updatedAt: new Date() },
          { new: true, upsert: true }
        ).lean();
        return { ...updated, _id: updated._id.toString() };
      } catch (e) {
        console.warn('Mongo addExpense fallback');
      }
    }
    const data = getLocalData();
    let b = data.budgets.find((item) => item.customer === customerId);
    if (!b) {
      b = {
        _id: 'bud_' + Date.now(),
        customer: customerId,
        totalBudget: 3500000,
        expenses: [newExpense],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      data.budgets.push(b);
    } else {
      b.expenses.unshift(newExpense);
      b.updatedAt = new Date().toISOString();
    }
    saveLocalData(data);
    return b;
  },

  async updateExpense(customerId, expenseId, updateData) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const budget = await Budget.findOne({ customer: customerId });
        if (budget) {
          const exp = budget.expenses.find((e) => e.id === expenseId || e._id.toString() === expenseId);
          if (exp) {
            if (updateData.title !== undefined) exp.title = updateData.title;
            if (updateData.category !== undefined) exp.category = updateData.category;
            if (updateData.estimatedCost !== undefined) exp.estimatedCost = Number(updateData.estimatedCost);
            if (updateData.actualCost !== undefined) exp.actualCost = Number(updateData.actualCost);
            if (updateData.paid !== undefined) exp.paid = Boolean(updateData.paid);
            if (updateData.notes !== undefined) exp.notes = updateData.notes;
            if (updateData.date !== undefined) exp.date = updateData.date;
            budget.updatedAt = new Date();
            await budget.save();
            const obj = budget.toObject();
            return { ...obj, _id: obj._id.toString() };
          }
        }
      } catch (e) {
        console.warn('Mongo updateExpense fallback');
      }
    }
    const data = getLocalData();
    const b = data.budgets.find((item) => item.customer === customerId);
    if (b) {
      const eIdx = b.expenses.findIndex((e) => e.id === expenseId || e._id === expenseId);
      if (eIdx !== -1) {
        b.expenses[eIdx] = {
          ...b.expenses[eIdx],
          ...updateData,
          estimatedCost: updateData.estimatedCost !== undefined ? Number(updateData.estimatedCost) : b.expenses[eIdx].estimatedCost,
          actualCost: updateData.actualCost !== undefined ? Number(updateData.actualCost) : b.expenses[eIdx].actualCost,
          paid: updateData.paid !== undefined ? Boolean(updateData.paid) : b.expenses[eIdx].paid,
        };
        b.updatedAt = new Date().toISOString();
        saveLocalData(data);
        return b;
      }
    }
    return null;
  },

  async deleteExpense(customerId, expenseId) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const updated = await Budget.findOneAndUpdate(
          { customer: customerId },
          { $pull: { expenses: { $or: [{ id: expenseId }, { _id: expenseId }] } }, updatedAt: new Date() },
          { new: true }
        ).lean();
        if (updated) return { ...updated, _id: updated._id.toString() };
      } catch (e) {
        console.warn('Mongo deleteExpense fallback');
      }
    }
    const data = getLocalData();
    const b = data.budgets.find((item) => item.customer === customerId);
    if (b) {
      b.expenses = b.expenses.filter((e) => e.id !== expenseId && e._id !== expenseId);
      b.updatedAt = new Date().toISOString();
      saveLocalData(data);
      return b;
    }
    return null;
  },

  // WISHLIST
  async getWishlist(customerId) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const wishlists = await Wishlist.find({ customer: customerId })
          .populate('vendor')
          .lean();
        return wishlists.map((w) => ({
          ...w,
          _id: w._id.toString(),
          vendor: w.vendor ? { ...w.vendor, _id: w.vendor._id.toString() } : null,
        }));
      } catch (e) {
        console.warn('Mongo getWishlist fallback');
      }
    }
    const data = getLocalData();
    const userWishes = data.wishlists.filter((w) => w.customer === customerId);
    return userWishes.map((w) => {
      const vendor = data.vendors.find((v) => v._id === w.vendor);
      return {
        ...w,
        vendor: vendor || null,
      };
    });
  },

  async toggleWishlist(customerId, vendorId) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const existing = await Wishlist.findOne({ customer: customerId, vendor: vendorId });
        if (existing) {
          await Wishlist.findByIdAndDelete(existing._id);
          return { wishlisted: false };
        } else {
          await Wishlist.create({ customer: customerId, vendor: vendorId });
          return { wishlisted: true };
        }
      } catch (e) {
        console.warn('Mongo toggleWishlist fallback');
      }
    }
    const data = getLocalData();
    const index = data.wishlists.findIndex(
      (w) => w.customer === customerId && w.vendor === vendorId
    );
    if (index !== -1) {
      data.wishlists.splice(index, 1);
      saveLocalData(data);
      return { wishlisted: false };
    } else {
      data.wishlists.push({
        _id: 'wish_' + Date.now(),
        customer: customerId,
        vendor: vendorId,
        createdAt: new Date().toISOString(),
      });
      saveLocalData(data);
      return { wishlisted: true };
    }
  },

  // AVAILABILITY CALENDAR
  async getVendorAvailability(vendorId) {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const items = await Availability.find({ vendor: vendorId }).lean();
        return items.map((i) => ({ ...i, _id: i._id.toString() }));
      } catch (e) {
        console.warn('Mongo getVendorAvailability fallback');
      }
    }
    const data = getLocalData();
    return data.availability.filter((a) => a.vendor === vendorId);
  },

  async toggleDateAvailability(vendorId, dateStr, reason = 'Unavailable') {
    const mongo = await checkMongo();
    if (mongo) {
      try {
        const existing = await Availability.findOne({ vendor: vendorId, date: dateStr });
        if (existing) {
          if (existing.status === 'booked') {
            throw new Error('Cannot unblock a date that is booked by a customer.');
          }
          await Availability.findByIdAndDelete(existing._id);
          return { date: dateStr, available: true };
        } else {
          await Availability.create({
            vendor: vendorId,
            date: dateStr,
            status: 'blocked',
            reason,
          });
          return { date: dateStr, available: false, status: 'blocked' };
        }
      } catch (e) {
        console.warn('Mongo toggleDateAvailability fallback');
      }
    }
    const data = getLocalData();
    const index = data.availability.findIndex(
      (a) => a.vendor === vendorId && a.date === dateStr
    );
    if (index !== -1) {
      if (data.availability[index].status === 'booked') {
        throw new Error('Cannot unblock a date that is booked by a customer.');
      }
      data.availability.splice(index, 1);
      saveLocalData(data);
      return { date: dateStr, available: true };
    } else {
      data.availability.push({
        _id: 'avail_' + Date.now(),
        vendor: vendorId,
        date: dateStr,
        status: 'blocked',
        reason,
      });
      saveLocalData(data);
      return { date: dateStr, available: false, status: 'blocked' };
    }
  },

  // PLATFORM ADMIN STATS
  async getAdminStats() {
    const users = await this.getAllUsers();
    const vendors = await this.getVendors({ approvedOnly: false });
    const bookings = await this.getBookings();
    const reviews = await this.getReviews();

    const customerCount = users.filter((u) => u.role === 'customer').length;
    const vendorCount = vendors.length;
    const pendingVendors = vendors.filter((v) => !v.isApproved).length;
    const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
    const acceptedBookings = bookings.filter((b) => b.status === 'accepted').length;
    const totalVolume = bookings
      .filter((b) => b.status === 'accepted' || b.status === 'completed')
      .reduce((sum, b) => sum + (b.budget || 0), 0);

    return {
      totalUsers: users.length,
      customers: customerCount,
      vendors: vendorCount,
      pendingVendors,
      totalBookings: bookings.length,
      pendingBookings,
      acceptedBookings,
      totalReviews: reviews.length,
      totalVolume,
    };
  },
};

export default db;
