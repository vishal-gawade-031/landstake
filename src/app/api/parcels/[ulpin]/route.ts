import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { apiSuccess, apiError } from '@/lib/apiResponse';
import { RiskEngine } from '@/services/riskEngine';
import { getUserFromRequest } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ ulpin: string }> }
) {
  try {
    const user = getUserFromRequest(req);
    const isPrivileged = user && (user.role === 'ADMIN' || user.role === 'OFFICER');
    const { ulpin } = await params;

    const parcel = await prisma.parcel.findUnique({
      where: { ulpin },
      include: {
        ownershipRecords: true,
        rorRecords: true,
        registrations: true,
        encumbrances: true,
        mortgages: true,
        landUseRecords: true,
        buildingPermissions: true,
        propertyTaxes: true,
        restrictions: true,
        utilities: true,
        disputes: true,
        documents: true,
        fraudAlerts: true,
        auditLogs: {
          orderBy: { timestamp: 'desc' },
          take: 10,
        },
      },
    });

    if (!parcel) {
      return apiError(`No parcel found for ULPIN: ${ulpin}`, 404);
    }

    // Dynamic risk assessment computation
    const riskAssessment = RiskEngine.evaluateRisk({
      hasAreaMismatch: parcel.hasAreaMismatch,
      areaDifference: parcel.areaDifference,
      hasBoundaryOverlap: parcel.hasBoundaryOverlap,
      hasOwnershipConflict: parcel.hasOwnershipConflict,
      hasRegistrationConflict: parcel.hasRegistrationConflict,
      hasEncumbrance: parcel.hasEncumbrance,
      hasTaxIssue: parcel.hasTaxIssue,
    });

    // Redact internal administrative and confidential fields for Citizen or Unauthenticated callers
    const safeParcel = {
      ...parcel,
      auditLogs: isPrivileged ? parcel.auditLogs : [],
      fraudAlerts: isPrivileged ? parcel.fraudAlerts : [],
      mortgages: isPrivileged ? parcel.mortgages : [],
      evaluatedRisk: isPrivileged
        ? riskAssessment
        : {
            riskScore: parcel.riskScore,
            riskLevel: parcel.riskLevel,
            factors: [],
            recommendations: ['Public Cadastral Record verified with State Revenue GIS.'],
          },
    };

    return apiSuccess(
      safeParcel,
      'Parcel retrieved successfully'
    );
  } catch (error: any) {
    console.error('Error retrieving parcel:', error);
    return apiError('Failed to fetch parcel', 500);
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ ulpin: string }> }
) {
  try {
    const { ulpin } = await params;
    const body = await req.json();
    const { currentPrice, ratePerAcre, guidanceValue, remarks } = body;

    const existing = await prisma.parcel.findUnique({ where: { ulpin } });
    if (!existing) {
      return apiError(`No parcel found for ULPIN: ${ulpin}`, 404);
    }

    const newCurrentPrice = currentPrice !== undefined ? parseFloat(currentPrice) : (existing.currentPrice ?? 4500000);
    const newRatePerAcre = ratePerAcre !== undefined ? parseFloat(ratePerAcre) : (existing.ratePerAcre ?? 1800000);
    const newGuidance = guidanceValue !== undefined ? parseFloat(guidanceValue) : (existing.guidanceValue ?? 1600000);

    const updated = await prisma.parcel.update({
      where: { ulpin },
      data: {
        currentPrice: newCurrentPrice,
        ratePerAcre: newRatePerAcre,
        guidanceValue: newGuidance,
      },
      include: {
        ownershipRecords: true,
        rorRecords: true,
        registrations: true,
        encumbrances: true,
        mortgages: true,
        landUseRecords: true,
        buildingPermissions: true,
        propertyTaxes: true,
        restrictions: true,
        utilities: true,
        disputes: true,
        documents: true,
        fraudAlerts: true,
      },
    });

    // Update in parcels.geojson if file exists to keep GIS map synced
    try {
      const geojsonPath = path.join(process.cwd(), 'data', 'geojson', 'parcels.geojson');
      if (fs.existsSync(geojsonPath)) {
        const raw = fs.readFileSync(geojsonPath, 'utf8');
        const geo = JSON.parse(raw);
        let found = false;
        for (const feature of geo.features) {
          if (feature.properties?.ulpin === ulpin) {
            feature.properties.currentPrice = newCurrentPrice;
            feature.properties.ratePerAcre = newRatePerAcre;
            feature.properties.guidanceValue = newGuidance;
            found = true;
            break;
          }
        }
        if (found) {
          fs.writeFileSync(geojsonPath, JSON.stringify(geo, null, 2), 'utf8');
        }
      }
    } catch (geoErr) {
      console.warn('Failed to sync parcels.geojson:', geoErr);
    }

    // Add Audit Log
    try {
      const user = getUserFromRequest(req);
      await prisma.auditLog.create({
        data: {
          action: 'PARCEL_UPDATED',
          entityType: 'PARCEL_PRICE',
          entityId: ulpin,
          parcelUlpin: ulpin,
          performedBy: user?.name || 'Revenue Officer / Valuer',
          userRole: user?.role || 'CITIZEN',
          details: `Current land valuation updated to ₹${newCurrentPrice?.toLocaleString('en-IN')}${remarks ? ` (${remarks})` : ''}`,
        },
      });
    } catch (auditErr) {
      console.warn('Failed to create audit log:', auditErr);
    }

    return apiSuccess(updated, 'Current land price updated successfully');
  } catch (error: any) {
    console.error('Error updating parcel price:', error);
    return apiError('Failed to update parcel price', 500);
  }
}
