import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/navigation/Navbar';
import Footer from '../components/navigation/Footer';

const CustomerLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-oat text-ink w-full max-w-full overflow-x-hidden">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 desktop:px-8 py-4 sm:py-6 tablet:py-8 min-w-0 overflow-x-hidden">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default CustomerLayout;

