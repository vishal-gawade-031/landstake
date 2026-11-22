'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Search,
  Filter,
  MapPin,
  Layers,
  ShieldCheck,
  AlertTriangle,
  Download,
  Eye,
  CheckCircle,
  Clock,
  ChevronRight,
  ExternalLink,
  QrCode,
  Building,
  TreePine,
  Briefcase,
  Factory,
  DollarSign,
  AlertOctagon,
} from 'lucide-react';
import { generateLandCardPdf } from '@/lib/generateLandCardPdf';

interface ParcelItem {
  id: string;
  ulpin: string;
  surveyNo: string;
  subDivision?: string;
  district: string;
  taluk: string;
  village: string;
  area: number;
  gisArea: number;
  areaDifference: number;
  landUse: string;
  status: string;
  centroidLat: number;
  centroidLng: number;
  riskScore: number;
  riskLevel: string;
  currentPrice?: number;
  ratePerAcre?: number;
  guidanceValue?: number;
  hasBoundaryOverlap?: boolean;
  ownershipRecords?: Array<{ ownerName: string }>;
  registrations?: Array<{ transactionStatus: string }>;
  encumbrances?: Array<{ status: string }>;
  propertyTaxes?: Array<{ paymentStatus: string }>;
}

export default function ParcelsDirectoryPage() {
  const [parcels, setParcels] = useState<ParcelItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('ALL');
  const [selectedLandUse, setSelectedLandUse] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedRisk, setSelectedRisk] = useState('ALL');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  useEffect(() => {
    async function fetchParcels() {
      try {
        setLoading(true);
        const res = await fetch('/api/parcels?limit=200');
        const json = await res.json();
        if (json.success && json.data?.parcels) {
          setParcels(json.data.parcels);
        }
      } catch (err) {
        console.error('Failed to load parcels directory', err);
      } finally {
        setLoading(false);
      }
    }
    fetchParcels();
  }, []);

  const filteredParcels = useMemo(() => {
    return parcels.filter((p) => {
      const owner = p.ownershipRecords?.[0]?.ownerName || '';
      const isConflict = p.status === 'DISPUTED' || p.status === 'RESTRICTED' || p.hasBoundaryOverlap;
      const matchesSearch =
        p.ulpin.toLowerCase().includes(search.toLowerCase()) ||
        p.surveyNo.toLowerCase().includes(search.toLowerCase()) ||
        p.village.toLowerCase().includes(search.toLowerCase()) ||
        p.taluk.toLowerCase().includes(search.toLowerCase()) ||
        p.district.toLowerCase().includes(search.toLowerCase()) ||
        p.landUse.toLowerCase().includes(search.toLowerCase()) ||
        owner.toLowerCase().includes(search.toLowerCase());

      const matchesDistrict = selectedDistrict === 'ALL' || p.district.toLowerCase() === selectedDistrict.toLowerCase();
      const matchesLandUse = selectedLandUse === 'ALL' || p.landUse.toLowerCase() === selectedLandUse.toLowerCase();
      const matchesStatus =
        selectedStatus === 'ALL'
          ? true
          : selectedStatus === 'NOT_FOR_SALE'
          ? isConflict
          : p.status.toUpperCase() === selectedStatus.toUpperCase();
      const matchesRisk = selectedRisk === 'ALL' || p.riskLevel.toUpperCase() === selectedRisk.toUpperCase();

      return matchesSearch && matchesDistrict && matchesLandUse && matchesStatus && matchesRisk;
    });
  }, [parcels, search, selectedDistrict, selectedLandUse, selectedStatus, selectedRisk]);

  const stats = useMemo(() => {
    const total = parcels.length;
    const verified = parcels.filter((p) => p.status === 'VERIFIED').length;
    const disputed = parcels.filter((p) => p.status === 'DISPUTED' || p.hasBoundaryOverlap).length;
    const highRisk = parcels.filter((p) => p.riskLevel === 'HIGH' || p.riskLevel === 'CRITICAL').length;
    return { total, verified, disputed, highRisk };
  }, [parcels]);

  return (
    <div className="flex-1 bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold uppercase tracking-wider border border-blue-500/30">
              State Cadastral Registry
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Karnataka Cadastral Land Directory
            </h1>
            <p className="text-xs text-slate-300 max-w-xl">
              Inspect 14-digit Unique Land Parcel Identification Numbers (ULPIN), registered extents, GIS cadastral
              boundaries, title status, and landholder registry data.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
              <p className="text-lg font-extrabold text-blue-400">{stats.total}</p>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Parcels</p>
            </div>
            <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
              <p className="text-lg font-extrabold text-emerald-400">{stats.verified}</p>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Verified</p>
            </div>
            <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
              <p className="text-lg font-extrabold text-amber-400">{stats.disputed}</p>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Disputed</p>
            </div>
            <div className="bg-slate-800/80 p-3 rounded-2xl border border-slate-700">
              <p className="text-lg font-extrabold text-red-400">{stats.highRisk}</p>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">High Risk</p>
            </div>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by ULPIN, Survey No, Village, Taluk, or Landholder Name (e.g. anushri)..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedDistrict}
                onChange={(e) => setSelectedDistrict(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="ALL">All Districts</option>
                <option value="Belagavi">Belagavi</option>
                <option value="Mysuru">Mysuru</option>
                <option value="Dharwad">Dharwad</option>
                <option value="Bengaluru Rural">Bengaluru Rural</option>
              </select>

              <select
                value={selectedLandUse}
                onChange={(e) => setSelectedLandUse(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="ALL">All Land Uses</option>
                <option value="Residential">Residential</option>
                <option value="Agricultural">Agricultural</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
                <option value="Mixed Use">Mixed Use</option>
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none"
              >
                <option value="ALL">All Statuses</option>
                <option value="NOT_FOR_SALE">⛔ Not For Sale (Conflict)</option>
                <option value="VERIFIED">Verified</option>
                <option value="PENDING_VERIFICATION">Pending</option>
                <option value="DISPUTED">Disputed</option>
                <option value="RESTRICTED">Restricted</option>
              </select>

              <div className="flex border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`px-3 py-2 text-xs font-bold ${
                    viewMode === 'grid'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Grid
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-2 text-xs font-bold ${
                    viewMode === 'table'
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Table
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>
              Showing <strong className="text-slate-800 dark:text-white">{filteredParcels.length}</strong> of{' '}
              {parcels.length} cadastral parcels
            </span>
            {search && (
              <button onClick={() => setSearch('')} className="text-blue-600 dark:text-blue-400 hover:underline">
                Clear search
              </button>
            )}
          </div>
        </div>

        {/* Directory Content */}
        {loading ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
            <Clock className="w-8 h-8 mx-auto mb-2 animate-spin text-blue-600" />
            <p className="text-xs">Loading cadastral directory...</p>
          </div>
        ) : filteredParcels.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
            <AlertTriangle className="w-8 h-8 mx-auto mb-2 text-amber-500" />
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">No parcels found</p>
            <p className="text-xs text-slate-500 mt-1">Try relaxing your search terms or filters.</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredParcels.map((parcel) => {
              const owner = parcel.ownershipRecords?.[0]?.ownerName || 'State Land Registry';
              const isAnushri = owner.toLowerCase().includes('anushri');
              const isConflict = parcel.status === 'DISPUTED' || parcel.status === 'RESTRICTED' || !!parcel.hasBoundaryOverlap;

              return (
                <div
                  key={parcel.id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border transition-all hover:shadow-lg flex flex-col justify-between ${
                    isConflict
                      ? 'border-red-400 dark:border-red-800 ring-1 ring-red-400/30'
                      : isAnushri
                      ? 'border-blue-500/70 shadow-blue-500/10 dark:border-blue-400/60 ring-1 ring-blue-500/30'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400 truncate">
                        {parcel.ulpin}
                      </span>
                      {isConflict ? (
                        <span className="px-2 py-0.5 rounded text-[10px] font-black tracking-wide uppercase bg-red-600 text-white shadow-xs">
                          ⛔ NOT FOR SALE
                        </span>
                      ) : (
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide uppercase ${
                            parcel.status === 'VERIFIED'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                              : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {parcel.status}
                        </span>
                      )}
                    </div>

                    {isConflict && (
                      <div className="bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-900/60 rounded-xl p-2.5 text-xs text-red-700 dark:text-red-400 space-y-1">
                        <div className="flex items-center gap-1.5 font-black uppercase text-[11px] tracking-wide text-red-800 dark:text-red-300">
                          <AlertOctagon className="w-3.5 h-3.5 text-red-600 flex-shrink-0" />
                          <span>⛔ NOT FOR SALE — CONFLICT LAND</span>
                        </div>
                        <p className="text-[10px] leading-tight text-red-600/90 dark:text-red-400/90 font-medium">
                          Land under legal dispute/boundary conflict. Commercial sale, deed registration, mutation & bank lien barred under Sec 67 & 192A KLR Act.
                        </p>
                      </div>
                    )}

                    <div className="space-y-1">
                      <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
                        <span>Survey No. {parcel.surveyNo}</span>
                        <span className="text-xs font-semibold text-slate-500">{parcel.area} Acres</span>
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {parcel.village}, {parcel.taluk} ({parcel.district})
                      </p>
                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="text-slate-500">Khatadar / Owner:</span>
                        <span
                          className={`font-semibold truncate max-w-[170px] ${
                            isAnushri ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {owner}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-slate-500 font-medium">Current Price:</span>
                        <span className="font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                          ₹{((parcel.currentPrice || (parcel.area || 1) * 1800000)).toLocaleString('en-IN')}
                          <span className="text-[10px] text-slate-400 font-normal ml-1">
                            (₹{(((parcel.ratePerAcre || 1800000)) / 100000).toFixed(1)}L/ac)
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium">
                        {parcel.landUse}
                      </span>
                      <span
                        className={`font-bold ${
                          parcel.riskLevel === 'LOW'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : parcel.riskLevel === 'MEDIUM'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        Risk: {parcel.riskLevel} ({parcel.riskScore})
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        generateLandCardPdf({
                          ulpin: parcel.ulpin,
                          surveyNo: parcel.surveyNo,
                          district: parcel.district,
                          taluk: parcel.taluk,
                          village: parcel.village,
                          area: parcel.area,
                          gisArea: parcel.gisArea || parcel.area,
                          landUse: parcel.landUse,
                          ownerName: owner,
                          status: parcel.status,
                          currentPrice: parcel.currentPrice,
                          ratePerAcre: parcel.ratePerAcre,
                          guidanceValue: parcel.guidanceValue,
                          hasBoundaryOverlap: parcel.hasBoundaryOverlap,
                          registrationStatus: parcel.registrations?.[0]?.transactionStatus || 'COMPLETED',
                          encumbranceStatus: parcel.encumbrances?.[0]?.status || 'NONE',
                          taxStatus: parcel.propertyTaxes?.[0]?.paymentStatus || 'PAID',
                          centroidLat: parcel.centroidLat,
                          centroidLng: parcel.centroidLng,
                          riskScore: parcel.riskScore,
                          riskLevel: parcel.riskLevel,
                        })
                      }
                      title="Download Land Card PDF"
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 text-xs font-bold flex items-center gap-1 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Card</span>
                    </button>

                    <Link
                      href={`/verify/${parcel.ulpin}`}
                      title="Verify QR Code"
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 text-xs font-bold flex items-center gap-1 transition-colors"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      <span>Verify</span>
                    </Link>

                    <Link
                      href={`/parcels/${parcel.ulpin}`}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-colors"
                    >
                      <span>360 View</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">ULPIN</th>
                  <th className="py-3 px-4">Survey No</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Extent (Acres)</th>
                  <th className="py-3 px-4">Current Price</th>
                  <th className="py-3 px-4">Landholder</th>
                  <th className="py-3 px-4">Land Use</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Risk Level</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredParcels.map((parcel) => {
                  const owner = parcel.ownershipRecords?.[0]?.ownerName || 'State Land Registry';
                  const isAnushri = owner.toLowerCase().includes('anushri');
                  const isConflict = parcel.status === 'DISPUTED' || parcel.status === 'RESTRICTED' || !!parcel.hasBoundaryOverlap;

                  return (
                    <tr
                      key={parcel.id}
                      className={`hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors ${
                        isConflict
                          ? 'bg-red-50/30 dark:bg-red-950/20'
                          : isAnushri
                          ? 'bg-blue-50/40 dark:bg-blue-950/20'
                          : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                        {parcel.ulpin}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white">
                        {parcel.surveyNo}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {parcel.village}, {parcel.taluk}
                      </td>
                      <td className="py-3 px-4 text-slate-800 dark:text-slate-200">
                        {parcel.area} Ac
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        ₹{((parcel.currentPrice || (parcel.area || 1) * 1800000)).toLocaleString('en-IN')}
                        <div className="text-[10px] text-slate-400 font-normal">
                          ₹{(((parcel.ratePerAcre || 1800000)) / 100000).toFixed(1)}L/ac
                        </div>
                      </td>
                      <td
                        className={`py-3 px-4 font-semibold ${
                          isAnushri ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {owner}
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {parcel.landUse}
                      </td>
                      <td className="py-3 px-4">
                        {isConflict ? (
                          <div className="space-y-1">
                            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-red-600 text-white flex items-center gap-1 w-fit shadow-xs">
                              <AlertOctagon className="w-3 h-3" />
                              NOT FOR SALE
                            </span>
                            <span className="text-[10px] font-semibold text-red-600 block">
                              {parcel.status}
                            </span>
                          </div>
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              parcel.status === 'VERIFIED'
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                                : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {parcel.status}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-bold">
                        <span
                          className={
                            parcel.riskLevel === 'LOW'
                              ? 'text-emerald-600'
                              : parcel.riskLevel === 'MEDIUM'
                              ? 'text-amber-600'
                              : 'text-red-600'
                          }
                        >
                          {parcel.riskLevel} ({parcel.riskScore})
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/verify/${parcel.ulpin}`}
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                            title="Verify QR"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </Link>
                          <Link
                            href={`/parcels/${parcel.ulpin}`}
                            className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700"
                          >
                            360 &rarr;
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
