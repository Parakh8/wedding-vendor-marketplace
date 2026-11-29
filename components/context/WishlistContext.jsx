'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!user) {
      setWishlist([]);
      return;
    }
    try {
      setLoading(true);
      const res = await fetch('/api/wishlist');
      if (res.ok) {
        const data = await res.json();
        setWishlist(data.wishlist || []);
      }
    } catch (err) {
      console.error('Failed to fetch wishlist', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = useCallback(
    (vendorId) => {
      return wishlist.some((item) => (item.vendor?._id || item.vendor) === vendorId);
    },
    [wishlist]
  );

  const toggleWishlist = async (vendorId, vendorObj = null) => {
    if (!user) {
      toast.info('Please log in to save vendors to your wishlist.');
      return false;
    }

    try {
      const isAlready = isInWishlist(vendorId);

      // Optimistic update
      if (isAlready) {
        setWishlist((prev) => prev.filter((item) => (item.vendor?._id || item.vendor) !== vendorId));
        toast.info('Removed from your wishlist');
      } else {
        const dummyItem = {
          _id: 'temp_' + Date.now(),
          vendor: vendorObj || vendorId,
          createdAt: new Date().toISOString(),
        };
        setWishlist((prev) => [...prev, dummyItem]);
        toast.success('Added to your wishlist!');
      }

      const res = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendorId }),
      });

      if (!res.ok) {
        // Revert on failure
        fetchWishlist();
        toast.error('Failed to update wishlist');
      }
    } catch (err) {
      fetchWishlist();
      toast.error('Error updating wishlist');
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        wishlistCount: wishlist.length,
        isInWishlist,
        toggleWishlist,
        refreshWishlist: fetchWishlist,
        loading,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
