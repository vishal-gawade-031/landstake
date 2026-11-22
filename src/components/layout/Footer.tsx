'use client';

import React from 'react';
import Link from 'next/link';
import {
  Map,
  ShieldCheck,
  FileText,
  AlertTriangle,
  BarChart3,
  UserCheck,
  Settings,
  Lock,
  ExternalLink,
} from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                <Map className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-base text-white tracking-tight">LANDSTACK</span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                ULPIN-GIS
              </span>
            </div>
            <p className="text-[11px] text-slate-400 max-w-sm leading-relaxed">
              Karnataka Cadastral GIS & Land Governance Platform. Enabling transparent spatial title verification, boundary conflict audits, and digital deed record synchronization.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="font-bold text-white text-xs uppercase tracking-wider">Quick Navigation</h4>
            <ul className="space-y-1.5 text-[11px]">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  GIS Map Cadastre
                </Link>
              </li>
              <li>
                <Link href="/parcels" className="hover:text-white transition-colors">
                  Parcels Directory
                </Link>
              </li>
              <li>
                <Link href="/citizen" className="hover:text-white transition-colors">
                  Citizen Portal
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-white transition-colors text-blue-400 font-semibold">
                  Member Login &rarr;
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center gap-1.5 text-amber-400 font-bold text-[11px]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>ACADEMIC NOTICE</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              This system is an academic capstone prototype. Parcels, ULPIN identifiers, and citizen data are synthetic records.
            </p>
            <p className="text-[10px] text-slate-500">
              Department of MCA &bull; 2026
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>&copy; 2026 Integrated GIS Land Governance Platform. All rights reserved.</p>
          <div className="flex items-center gap-4 text-[10px]">
            <span>OpenStreetMap &copy; OSM Contributors</span>
            <span>&bull;</span>
            <span>Turf.js Geodesic Engine</span>
            <span>&bull;</span>
            <span>Prisma ORM</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
