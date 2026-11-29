import './globals.css';
import { AuthProvider } from '../components/context/AuthContext';
import { ToastProvider } from '../components/context/ToastContext';
import { WishlistProvider } from '../components/context/WishlistContext';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

export const metadata = {
  title: "Wedding Vendor Marketplace | India's Premier Wedding Planning Platform",
  description: "Discover verified Indian wedding photographers, royal heritage palaces across Rajasthan, caterers, mehndi artists, and manage your wedding budget in ₹ INR.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex flex-col min-h-full bg-[#fdfbf9] text-stone-800">
        <AuthProvider>
          <ToastProvider>
            <WishlistProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </WishlistProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
