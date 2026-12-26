/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { MainLayout } from './layouts/MainLayout';
import { HomePage } from './pages/HomePage';
import { ListingsPage } from './pages/ListingsPage';
import { AboutPage } from './pages/AboutPage';
import { PricingPage } from './pages/PricingPage';
import { FaqPage } from './pages/FaqPage';
import { LoginPage } from './pages/LoginPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<MainLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/listings" element={<ListingsPage />} />
            <Route
              path="/flats-for-rent-bangalore"
              element={
                <ListingsPage
                  presetCity="Bengaluru"
                  presetCategory="Entire Flat"
                  pageTitle="Flats for Rent in Bengaluru"
                  pageSubtitle="Direct-from-owner demo flats across HSR Layout, Indiranagar, Whitefield, and Bellandur with zero brokerage."
                />
              }
            />
            <Route
              path="/rooms-for-rent-bangalore"
              element={
                <ListingsPage
                  presetCity="Bengaluru"
                  presetCategory="Room for Rent"
                  pageTitle="Rooms for Rent in Bengaluru"
                  pageSubtitle="Explore furnished spare rooms and shared flatmate setups in Bengaluru’s primary residential hubs."
                />
              }
            />
            <Route path="/locality/:slug" element={<ListingsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<LoginPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}
