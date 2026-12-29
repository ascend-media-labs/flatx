import { useState, createContext, useContext } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Phone } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { ListingModal } from '../components/ListingModal';
import { Listing } from '../data/listings';

interface ListingPreviewContextValue {
  openListing: (listing: Listing) => void;
}

const ListingPreviewContext = createContext<ListingPreviewContextValue>({
  openListing: () => {},
});

export function useListingPreview() {
  return useContext(ListingPreviewContext);
}

export function MainLayout() {
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const location = useLocation();

  return (
    <ListingPreviewContext.Provider value={{ openListing: setSelectedListing }}>
      <div className="min-h-screen flex flex-col bg-[#F7EEE5]/55 text-[#051320]">
        <Navbar />
        <main className="flex-1">
          <div key={location.pathname}>
            <Outlet />
          </div>
        </main>
        <Footer />
        <ListingModal listing={selectedListing} onClose={() => setSelectedListing(null)} />

        {/* Floating Call + WhatsApp Action Stack — Bottom Right of Website */}
        <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-center gap-3">
          <a
            href="tel:+918050280476"
            aria-label="Call FlatX"
            title="Call +91 80502 80476"
            className="w-12 h-12 rounded-full bg-[#154E33] hover:bg-[#046A28] text-white shadow-[0_10px_28px_rgba(21,78,51,0.4)] hover:shadow-[0_0_24px_rgba(21,78,51,0.65)] hover:scale-110 flex items-center justify-center transition-all duration-300"
          >
            <Phone className="w-5 h-5" />
          </a>

          <a
            href="https://wa.me/918050280476"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with FlatX on WhatsApp"
            className="w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#20BD5A] text-white shadow-[0_10px_28px_rgba(37,211,102,0.45)] hover:shadow-[0_0_26px_rgba(37,211,102,0.7)] hover:scale-110 flex items-center justify-center transition-all duration-300"
          >
            <svg viewBox="0 0 32 32" fill="currentColor" className="w-6 h-6">
              <path d="M16.004 2.667C8.64 2.667 2.667 8.64 2.667 16.004c0 2.35.614 4.645 1.78 6.666L2.56 29.55l7.04-1.845a13.27 13.27 0 0 0 6.404 1.635h.006c7.363 0 13.337-5.973 13.337-13.336 0-3.562-1.388-6.912-3.908-9.431a13.25 13.25 0 0 0-9.435-3.906zm7.768 18.89c-.325.915-1.894 1.75-2.616 1.857-.669.1-1.516.142-2.447-.154-.565-.18-1.29-.42-2.216-.82-3.898-1.683-6.445-5.61-6.64-5.869-.194-.26-1.584-2.109-1.584-4.022 0-1.914.999-2.855 1.353-3.244.354-.39.772-.487 1.03-.487.258 0 .515.002.74.013.237.012.556-.09.87.664.322.775 1.095 2.678 1.192 2.872.096.194.16.42.032.68-.129.26-.193.421-.386.648-.194.227-.407.507-.581.68-.194.194-.396.404-.17.793.226.39 1.005 1.658 2.159 2.687 1.483 1.323 2.733 1.733 3.123 1.928.39.194.616.162.842-.097.226-.26.968-1.13 1.226-1.519.258-.389.515-.324.869-.194.354.13 2.256 1.064 2.643 1.258.386.195.644.292.74.454.097.162.097.94-.228 1.855z" />
            </svg>
          </a>
        </div>
      </div>
    </ListingPreviewContext.Provider>
  );
}
