import { useEffect, useState } from 'react';
import { DEMO_LISTINGS, Listing } from '../data/listings';

export function useListings() {
  const [listings, setListings] = useState<Listing[]>(DEMO_LISTINGS);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/listings', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && Array.isArray(data.listings)) {
          setListings(data.listings);
        }
      })
      .catch(() => {
        // Keep DEMO_LISTINGS fallback if backend API is offline
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return listings;
}
