'use client';

import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-xs py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
        <p>&copy; 2026 Integrated GIS Land Governance Platform. All rights reserved.</p>
        <div className="flex items-center gap-3 text-[10px]">
          <span>OpenStreetMap &copy; OSM Contributors</span>
          <span>&bull;</span>
          <span>Turf.js Geodesic Engine</span>
          <span>&bull;</span>
          <span>Prisma ORM</span>
        </div>
      </div>
    </footer>
  );
}
