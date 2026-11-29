# Wedding Vendor Marketplace — Indian Wedding Planning & Vendor Suite

A modern, full-stack web application designed for Indian weddings, connecting couples with professional wedding service providers across India (Delhi NCR, Mumbai, Jaipur, Udaipur, Goa, Bengaluru). The platform streamlines vendor discovery, live availability checks, Indian wedding budget planning (₹ Lakhs & Crores), booking requests, and verified reviews.

---

## 1. Technology Stack

- **Framework:** Next.js 14 (App Router)
- **Frontend:** React.js (JavaScript ES6+, **no TypeScript**)
- **Styling:** Tailwind CSS (Wedding luxury palette: Royal Blush `#f4587a`, Ivory `#fffdf9`, and Royal Gold `#c59448`)
- **Icons:** Lucide React
- **Image Optimization:** Next.js `Image` component with remote Unsplash CDN patterns
- **Database:** MongoDB & Mongoose schemas with seamless zero-config fallback to local persistent JSON store (`data/db.json`)
- **Authentication:** Secure JWT with HTTP-only cookies and `bcryptjs` password hashing
- **Notifications:** Built-in Toast notification context with animations

---

## 2. Key User Roles & Pre-Seeded Accounts

The platform comes pre-configured with rich Indian wedding sample data and 1-click test credentials accessible directly on the Login page:

| Role | Email | Password | Access & Capabilities |
| :--- | :--- | :--- | :--- |
| **Primary Admin** | `parakhtyagi8218@gmail.com` | `Kittu@891617` | Full platform administration, vendor approvals, category management, review moderation |
| **Wedding Couple** | `priya@example.com` | `password123` | Search & filter vendors, wishlist, submit bookings, manage ₹35L wedding budget, leave reviews |
| **Wedding Vendor** | `arjun@shutterstories.in` | `password123` | Manage business profile, services, portfolio, calendar blocking, accept/reject booking inquiries |


---

## 3. Core Features & Functional Modules

### Feature 1: Vendor Marketplace & Discovery (`/vendors`)
- Comprehensive search across 10 categories:
  - *Wedding Photographers, Wedding Venues, Makeup Artists, Caterers, Wedding Planners, Decorators, DJs & Entertainment, Bridal Wear, Mehndi Artists, Wedding Videographers*
- Multi-dimensional filtering by city, price range, and minimum star rating (4.8+, 4.5+, 4.0+).
- Dynamic sorting by highest rating, popularity (review count), and price (low to high / high to low).
- Interactive vendor cards displaying starting price, rating, verified badge, wishlist toggle, and quick navigation.

### Feature 2: Dedicated Vendor Profiles (`/vendors/[id]`)
- Editorial cover banner, business bio, and portfolio image gallery.
- Itemized service packages with pricing, durations, and descriptions.
- Verified customer reviews with 1–5 star breakdown and timestamps.
- Live availability calendar embedded on page.
- Direct booking modal with date selection and package selector.

### Feature 3: Wedding Budget Planner (`/budget`)
- Dynamic wedding ceiling setting and balance tracking.
- Metric cards for **Total Budget**, **Estimated Total**, **Actual Contract Spent**, and **Remaining Balance**.
- Responsive SVG Donut Chart illustrating category distribution (*Venue, Photography, Catering, Decoration, Makeup, Clothing, Entertainment, Miscellaneous*).
- Full itemized expense CRUD with payment status toggles (Paid / Pending) and budget alert calculations.

### Feature 4: Booking Management & Double-Booking Guard (`/bookings`)
- Step-by-step booking request form capturing date, package, budget, guest count, and notes.
- **Double-booking prevention:** If a vendor is already confirmed or blocked on a date, conflicting bookings are blocked with an immediate warning.
- Status workflow: `Pending` → `Accepted` / `Rejected` / `Cancelled` / `Completed`.

### Feature 5: Availability Calendar Control (`/calendar`)
- Interactive month-by-month calendar.
- Color-coded date statuses: **Available (green)**, **Booked (rose)**, and **Blocked (gray)**.
- Vendors can click any date to instantly toggle unavailability.

### Feature 6: Verified Reviews & Ratings (`/reviews`)
- Star rating system (1 to 5 stars) with comments.
- Prevents duplicate reviews for the same booking.
- Automatically recalculates vendor average rating and review counts.
- Administrator moderation to remove inappropriate reviews.

---

## 4. Complete Application Pages (All 18 Pages)

1. **Home Page** (`/`): Hero search bar, category showcase, featured vendors, budget spotlight, testimonials, vendor CTA.
2. **Login Page** (`/login`): Authentication with 1-click pre-filled demo accounts for Couple, Vendor, and Admin.
3. **Registration Page** (`/register`): Role-aware sign-up for Couples and Wedding Vendors.
4. **Vendor Marketplace** (`/vendors`): Search, category pills, price & rating filters, sorting, responsive card grid.
5. **Vendor Category Page** (`/categories`): Visual showcase of all 10 wedding categories.
6. **Vendor Details Page** (`/vendors/[id]`): Photo gallery, packages, live calendar, reviews, booking modal.
7. **Customer Dashboard** (`/dashboard/customer`): Active bookings, budget snapshot, saved vendors, review triggers.
8. **Vendor Dashboard** (`/dashboard/vendor`): Incoming inquiries, accept/reject controls, calendar control, stats.
9. **Admin Dashboard** (`/dashboard/admin`): Platform stats, vendor approvals, booking monitor, review moderation.
10. **Wedding Budget Planner** (`/budget`): Total budget manager, category charts, expense list with payment tracking.
11. **Booking Management** (`/bookings`): Status tabs (All, Pending, Accepted, Completed, Cancelled).
12. **Availability Calendar** (`/calendar`): Interactive date blocker and calendar viewer.
13. **Wishlist Page** (`/wishlist`): Saved vendors with 1-click booking and removal.
14. **Reviews Page** (`/reviews`): Verified couple testimonials across all platform vendors.
15. **User Profile & Settings** (`/profile`): User account details, password change, and vendor business settings.
16. **About Us Page** (`/about`): Marketplace mission, quality standards, and wedding coordination philosophy.
17. **Contact Us Page** (`/contact`): Inquiry form, direct support contact, and interactive FAQ accordion.
18. **404 Not Found Page** (`/_not-found`): Wedding-styled 404 page with navigation shortcuts.

---

## 5. Local Setup & Running Instructions

### Prerequisites
- Node.js 18+ (tested on Node v26)
- npm or yarn
- MongoDB (optional — the app includes an automatic JSON database fallback with zero configuration)

### Connecting to MongoDB Atlas (Cloud Database)
1. Log into your account at [cloud.mongodb.com](https://cloud.mongodb.com) using your credentials:
   - Email: `parakhtyagi8218@gmail.com`
   - Master Password: `Kittu@891617`
2. In your Atlas dashboard:
   - Ensure you have a cluster created (e.g. `Cluster0` in AWS Mumbai `ap-south-1`).
   - Go to **Security > Database Access** and ensure you have a database user (e.g. username `parakhtyagi` or `admin`).
   - Go to **Security > Network Access** and add IP `0.0.0.0/0` (Allow Access from Anywhere) so your local app can connect.
   - Click **Connect** on your cluster -> Choose **Drivers** (Node.js).
3. Copy your connection string. Since your password contains the `@` special character, encode `@` as `%40`:
   ```
   mongodb+srv://<username>:Kittu%40891617@<cluster-address>.mongodb.net/wedding_marketplace?retryWrites=true&w=majority
   ```
4. Put this connection string in `.env.local`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:Kittu%40891617@<cluster-address>.mongodb.net/wedding_marketplace?retryWrites=true&w=majority
   ```
5. Test your connection and seed the database:
   ```bash
   npm run test:mongo
   npm run seed
   ```

### Running the Application
```bash
# 1. Install dependencies
npm install

# 2. Test MongoDB connection (optional)
npm run test:mongo

# 3. Seed MongoDB database (optional)
npm run seed

# 4. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

### Production Build
```bash
npm run build
npm run start
```
