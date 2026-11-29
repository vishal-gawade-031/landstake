# PROJECT REPORT INFORMATION DOCUMENT
**Project:** LANDSTACK — GIS-Based Integrated Land Governance Platform  
**Purpose:** Comprehensive Technical & Academic Facts for MCA Final Year Project Report  
**Generated Date:** November 29, 2026  
**Repository Working Directory:** `c:\Users\Manjunath\Desktop\vishal\anushari_gis`

---

## 1. PROJECT OVERVIEW

### 1.1 Suggested Project Title
**LANDSTACK: A Parcel-Centric Integrated GIS Cadastral Land Governance and Spatial Fraud Detection Platform Using ULPIN**

### 1.2 One-Paragraph Description
LANDSTACK is an enterprise-grade cadastral Geographic Information System (GIS) and land governance platform designed to eliminate silos across revenue administration, survey departments, town planning authorities, and registration registries. Built around India's 14-digit Unique Land Parcel Identification Number (ULPIN), the system links geospatial boundary polygons with Record of Rights (RoR/RTC), deed registrations, encumbrances/bank charges, master plan zoning, property tax assessments, and utility connections. It incorporates interactive Leaflet/Turf.js geospatial analytics for real-time boundary overlap detection and geodesic area verification, an automated 100-point explainable risk and fraud evaluation engine, downloadable cryptographic land card certificates with dynamic verification QR codes, and role-based workflows for citizens, revenue officers, and district administrators.

### 1.3 Problem It Solves
In traditional land administration across Indian states:
- **Fragmented Data Silos:** Cadastral survey maps (Tippani/Bhoomi), sale deeds (Kaveri/Sub-Registrar), municipal building permissions (MUDA/BUDA), and bank mortgages operate on disconnected legacy databases.
- **Title Fraud & Duplicate Sales:** Lack of spatial cross-verification allows fraudulent multi-party registrations of the same plot or sale of disputed/encumbered assets.
- **Boundary Encroachment:** Citizens face unrecorded spatial overlaps and illegal encroachment into statutory green belts, floodplains, and ASI heritage buffer zones.
- **Disputed Land Transactions:** Legally prohibited conflict lands (barred under Section 67 & 192A of the Karnataka Land Revenue Act) are inadvertently traded due to absent transfer restrictions on public portals.

### 1.4 Target Users & Stakeholders
1. **Citizens / Khatadars:** Landowners and prospective buyers who need verified spatial ownership records, Form 15 non-encumbrance status, online mutation requests, and downloadable land cards.
2. **Revenue Officers (Tahasildars / Surveyors):** Field officers reviewing mutation requests, conducting boundary hearings, issuing Section 95 land conversion orders, and inspecting fraud alerts.
3. **District Administrators / Commissioners (IAS/KAS):** Supervisory authorities monitoring district-wide spatial anomalies, land revenue tax collection, dispute backlogs, and platform audit forensics.

### 1.5 Real-World Use Case
A prospective land buyer or khatadar searches a survey number (e.g., `101/A`) or ULPIN (e.g., `KA-BLG-001-000101`) in Belagavi District. LANDSTACK instantly visualizes the surveyed cadastral boundary on a live interactive map, verifies calculated GIS area against registered extent, computes geodesic boundaries via Turf.js, displays active bank encumbrances, checks master plan zoning, flags any boundary disputes, calculates market price and guidance value, and stamps "⛔ NOT FOR SALE" if active title conflicts exist—preventing fraudulent transactions before deed registration.

---

## 2. USERS AND ROLES

The system enforces strict Role-Based Access Control (RBAC) across three primary actors defined in `src/lib/auth.ts`:

| Role | Persona / Representation | Core Responsibilities & Privileges |
| :--- | :--- | :--- |
| **CITIZEN** | Landholder / Khatadar (`anushri@landstack.demo`) | • View public cadastral map and layer overlays<br>• Search parcels by ULPIN, Survey Number, Village, or Taluk<br>• Inspect Parcel 360 records (RoR, tax, utilities, deed history)<br>• Submit online Service Requests (Mutation, Survey, Verification)<br>• Track real-time lifecycle status of own applications<br>• File revenue disputes and boundary encroachment grievances<br>• Download Official Land Card PDFs with dynamic verification QR codes |
| **OFFICER** | Revenue Officer / Tahasildar (`officer@landstack.demo`) | • Access Officer Workspace (`/officer`)<br>• Process application verification queue (Approve/Reject/Under Review)<br>• Review and adjudicate filed revenue disputes<br>• Inspect assigned potential fraud alerts and spatial boundary overlaps<br>• Conduct cadastral scrutiny and update property valuation records<br>• Issue land conversion orders and mutation certificates<br>• *Restricted from altering system settings, deleting audit logs, or modifying user roles* |
| **ADMIN** | District Commissioner / System Admin (`admin@landstack.demo`) | • Full access to Admin Console (`/admin`) and Executive Analytics (`/dashboard`)<br>• Platform user provisioning, role assignments, and credential management<br>• District-wide conflict surveillance (`/admin/fraud-alerts`)<br>• Cadastral GIS layer configuration and GeoJSON boundary uploads<br>• Immutable audit log forensics (`/api/audit-logs`)<br>• Override parcel risk parameters and enforce statutory transfer restrictions |

---

## 3. FEATURES AND MODULES

### 3.1 Interactive Cadastral GIS Map Explorer (`/`)
Built with Leaflet.js, OpenStreetMap, and Turf.js. Renders vector polygon boundaries of 110 cadastral parcels across Belagavi, Mysuru, and Dharwad. Supports dynamic layer switching (Parcels, Administrative Boundaries, Master Plan Land Use, Utilities, Statutory Restrictions, and Risk Choropleth), multi-field search (Area Name or Survey/ULPIN Number), geolocation centering, and polygon click popups displaying title status, valuation, and legal restrictions.

### 3.2 Parcel 360 Master Record (`/parcels/[ulpin]`)
A unified relational dashboard organizing 12 administrative dimensions for any parcel into tabbed panels: Overview, Ownership & Pedigree, RoR/RTC, Sub-Registrar Deeds, Financial Encumbrance/Mortgages, Land Use & Zoning, Municipal Building Permissions, Property Tax Ledger, Environmental/Statutory Restrictions, Infrastructure & Utilities, Digitized Documents, and Audit Logs.

### 3.3 Explainable 100-Point Weighted Risk Engine (`src/services/riskEngine.ts`)
A deterministic, explainable risk scoring system evaluating 6 parameters: Boundary Overlap (+20 pts), Cadastral Area Mismatch (+20 pts), Ownership Dispute (+25 pts), Registration Anomaly (+20 pts), Active Bank Encumbrance (+10 pts), and Tax Arrears (+5 pts). Categorizes parcels into LOW (0-25), MEDIUM (26-50), HIGH (51-75), and CRITICAL (76-100) with a public "Why?" breakdown card.

### 3.4 Spatial Anomaly & Boundary Overlap Engine (`src/lib/turfAnalysis.ts`)
Executes client-side and server-side spatial analysis using Turf.js: computes polygon area in acres and guntas, computes geographic centroids, measures geodesic distances between survey monuments, and detects boundary intersection/overlaps between adjacent parcels with square-meter precision.

### 3.5 Disputed Land Statutory Protection ("NOT FOR SALE")
For any parcel flagged with active litigation, boundary overlap, or restricted status (`DISPUTED`, `RESTRICTED`), the system prominently stamps a red `⛔ NOT FOR SALE` banner across map popups, directory cards, Parcel 360 view, and exported PDFs, citing legal transfer prohibition under Sections 67 & 192A of the Karnataka Land Revenue Act.

### 3.6 Land Valuation & Price Management
Displays Current Market Price, Rate per Acre, and Government Guidance Value across map cards, directory tables, and 360 profiles. Provides an authorized modal (`PATCH /api/parcels/[ulpin]`) allowing revenue officers to update property market valuations, which automatically updates SQLite and synchronizes `data/geojson/parcels.geojson`.

### 3.7 Public QR Code Verification (`/verify/[ulpin]`)
A mobile-optimized, high-contrast digital land certificate rendered dynamically with an SVG/PNG QR code. Allows external parties (banks, courts, buyers) to scan and verify authentic land title parameters directly against the database.

### 3.8 Official Land Card & Dossier PDF Generator (`src/lib/generateLandCardPdf.ts`)
Client-side PDF compilation using `jsPDF` and `qrcode`. Formats formal land card certificates with national/state headers, survey specs, owner particulars, GIS coordinates, financial status, valuation, verification attestation, and academic disclaimer.

### 3.9 Executive Analytics Dashboard (`/dashboard`)
Visualizes macro-level land governance metrics using Recharts: total parcels (110), verified extent (186.4 Acres), active revenue disputes, total market valuation, land use distribution pie charts, risk classification bar charts, monthly mutation trends, and revenue collection progress.

### 3.10 Service Request Pipeline (`/services`)
Citizen-facing portal to submit requests for Mutation, Boundary Resurvey, Title Verification, and Non-Encumbrance Certificates. Auto-generates IDs (`REQ-2026-XXXXXX`) and tracks requests through a 6-stage lifecycle (`SUBMITTED -> UNDER_REVIEW -> DOCUMENT_VERIFICATION -> OFFICER_REVIEW -> APPROVED -> COMPLETED`).

### 3.11 Revenue Dispute Redressal Portal (`/disputes`)
Enables citizens to file formal appeals regarding boundary encroachment, inheritance objections, or erroneous tax assessments. Generates dispute tracking numbers (`DIS-2026-XXXX`), schedules hearings with Assistant Commissioners, and records formal case summaries.

### 3.12 Fraud Surveillance & Conflict Center (`/admin/fraud-alerts`)
Supervisory interface for administrators and officers to monitor system-detected conflicts: duplicate ULPINs, boundary overlaps, area variances, and multiple rapid conveyances. Supports workflow status transitions (`OPEN -> UNDER_REVIEW -> RESOLVED -> DISMISSED`).

### 3.13 Administration Console (`/admin`)
Central governance hub featuring 10 administrative panels: System Health, User Provisioning, Department Directory, Parcel Master Index, GIS Layer Registry, Security Policies, and Immutable Audit Log Forensics.

---

## 4. TECH STACK (Exact Versions from `package.json`)

### 4.1 Programming Languages & Environments
- **TypeScript:** `^7.0.2` (Strict type-checking across frontend and backend)
- **Node.js:** v18.0.0+ / v20+ runtime environment
- **TSX Execution Engine:** `tsx ^4.23.15` (TypeScript script and seed runner)

### 4.2 Frontend Architecture
- **Framework:** Next.js `^16.3.8` (App Router, Server Components, Route Handlers, Edge/Node Middleware)
- **Core UI Library:** React `^19.3.0` & React-DOM `^19.3.0`
- **Styling Framework:** Tailwind CSS `^4.3.3` with `@tailwindcss/postcss ^4.3.3`, PostCSS `^8.5.28`, Autoprefixer `^10.6.1`
- **Utility Helpers:** `clsx ^2.1.1`, `tailwind-merge ^3.7.0`
- **Iconography:** `lucide-react ^1.51.0`
- **Animation Library:** `framer-motion ^14.0.0`
- **Data Visualization Charts:** `recharts ^3.10.1`

### 4.3 Geospatial & Mapping Stack
- **Mapping Engine:** Leaflet `^1.9.4` with `@types/leaflet ^1.9.22`
- **React Mapping Wrapper:** `react-leaflet ^5.0.0`
- **Spatial Analysis Engine:** Turf.js (`@turf/turf ^7.4.0`)
- **Base Map Tiles:** OpenStreetMap Standard Tile Layer (Zero paid API keys)
- **Vector Data Format:** GeoJSON (RFC 7946 standard)

### 4.4 Backend & API Stack
- **Primary API Server:** Next.js App Router API Route Handlers (`src/app/api/*`)
- **Secondary Standalone Server:** Express.js `^5.2.1` with `@types/express ^5.0.6` (`server/index.ts`)
- **Cross-Origin Resource Sharing:** `cors ^2.8.6` with `@types/cors ^2.8.19`
- **Environment Configuration:** `dotenv ^18.0.5`
- **Concurrent Task Runner:** `concurrently ^9.2.4`

### 4.5 Database & ORM Stack
- **Database Engine:** SQLite 3 (file-based database stored at `prisma/dev.db`)
- **Object-Relational Mapping:** Prisma ORM `^5.22.0` (`@prisma/client ^5.22.0`, `prisma ^5.22.0`)
- **Database Tooling:** Prisma CLI (`prisma db push`, `prisma generate`)

### 4.6 Security & Cryptography
- **Password Hashing:** `bcryptjs ^3.0.3` (10 salt rounds) with `@types/bcryptjs ^2.4.6`
- **Session Authentication:** `jsonwebtoken ^9.0.3` (HMAC SHA-256 JWT tokens, 7-day expiration) with `@types/jsonwebtoken ^9.0.10`
- **Cookie Transport:** HTTP Cookie (`landstack_token`)

### 4.7 Document Generation & QR Verification
- **PDF Document Engine:** `jspdf ^4.2.1`
- **QR Code Matrix Generator:** `qrcode ^1.5.4` with `@types/qrcode ^1.5.6`

### 4.8 Machine Learning / Deep Learning Models
- **Status:** **NOT FOUND** in codebase. The project uses a deterministic, rule-based Risk Engine and Turf.js topological algorithms. AI/ML FastAPI microservice connectivity is scaffolded as an architectural hook for future extension.

---

## 5. PROJECT STRUCTURE

```
anushari_gis/
├── .env                              # Environment variables (DATABASE_URL, JWT_SECRET, PORT)
├── package.json                      # NPM dependencies, scripts, and build configuration
├── tsconfig.json                     # TypeScript compiler configuration (strict mode, path aliases)
├── next.config.mjs                   # Next.js configuration
├── README.md                         # Detailed system documentation and architecture guide
├── SETUP.md                          # Quick setup and evaluation instructions
├── prisma/
│   ├── schema.prisma                 # 17 Prisma data models and SQLite datasource definition
│   ├── dev.db                        # Active SQLite database containing 110 seeded parcels
│   └── seed.ts                       # Database seeding script for users, roles, and parcels
├── data/
│   └── geojson/
│       ├── parcels.geojson           # GeoJSON FeatureCollection of 110 cadastral parcel polygons
│       ├── infrastructure.geojson    # Roads, electrical lines, water pipelines
│       └── restrictions.geojson      # Flood zones, environmental green belts, ASI heritage buffers
├── server/
│   └── index.ts                      # Standalone Express.js TypeScript REST API server (Port 5000)
├── scripts/
│   ├── generate-data.ts              # Synthetic parcel, RoR, and transaction generator
│   └── update-prices.js              # Script to populate and sync current market prices
├── test/
│   └── api.test.ts                   # Comprehensive automated test suite (40+ assertions)
└── src/
    ├── middleware.ts                 # Next.js middleware enforcing authentication and RBAC routing
    ├── app/
    │   ├── layout.tsx                # Root layout wrapping Navbar, Footer, and AuthProvider
    │   ├── page.tsx                  # Root route: GIS Cadastre Map (Redirects to /login if unauth)
    │   ├── globals.css               # Tailwind CSS v4 styling rules and map markers
    │   ├── login/page.tsx            # Login and Citizen Registration portal with quick-login personas
    │   ├── parcels/
    │   │   ├── page.tsx              # Cadastral land directory (Table & Grid views with filters)
    │   │   └── [ulpin]/page.tsx      # Parcel 360 Master View (12 relational tabs, price update modal)
    │   ├── verify/
    │   │   └── [ulpin]/page.tsx      # Public QR Code Verification Certificate
    │   ├── services/page.tsx         # Citizen service application pipeline (Mutation, Survey, etc.)
    │   ├── citizen/page.tsx          # Citizen self-service portal (Applications, Lands, Disputes)
    │   ├── officer/page.tsx          # Revenue Officer workspace (Verification queue, Hearings)
    │   ├── admin/
    │   │   ├── page.tsx              # Administrator console (Users, layers, departments, audit logs)
    │   │   └── fraud-alerts/page.tsx # Potential data conflict and boundary overlap surveillance
    │   ├── dashboard/page.tsx        # Executive analytics dashboard with Recharts visualizations
    │   ├── disputes/page.tsx         # Revenue dispute grievance filing and hearing management
    │   └── api/                      # Next.js App Router Backend API Route Handlers
    │       ├── auth/                 # /api/auth/login, /api/auth/register, /api/auth/me
    │       ├── parcels/              # /api/parcels, /api/parcels/[ulpin] (and 9 relational subroutes)
    │       ├── geojson/              # /api/geojson layer distribution
    │       ├── service-requests/     # /api/service-requests, /api/service-requests/[id]/status
    │       ├── disputes/             # /api/disputes
    │       ├── fraud-alerts/         # /api/fraud-alerts, /api/fraud-alerts/[id]
    │       ├── dashboard/statistics/ # /api/dashboard/statistics
    │       ├── audit-logs/           # /api/audit-logs
    │       └── users/                # /api/users, /api/users/[id]
    ├── components/
    │   ├── layout/
    │   │   ├── Navbar.tsx            # Global navigation header with RBAC links and search
    │   │   └── Footer.tsx            # Minimal academic prototype copyright and attribution footer
    │   └── map/
    │       ├── LandMap.tsx           # Leaflet GIS vector map implementation with Turf.js tools
    │       └── LandMapWrapper.tsx    # Dynamic client-only SSR wrapper for Leaflet map
    ├── context/
    │   └── AuthContext.tsx           # Client-side React authentication state and session manager
    ├── lib/
    │   ├── auth.ts                   # JWT signing, verification, and RBAC permission matrix
    │   ├── prisma.ts                 # Global PrismaClient singleton instance
    │   ├── turfAnalysis.ts           # Turf.js area, centroid, distance, and overlap algorithms
    │   ├── generateLandCardPdf.ts    # jsPDF Official Land Card certificate builder
    │   ├── generateDocumentPdfs.ts   # jsPDF RTC, Tippani map, and title deed extract generator
    │   ├── pdfHelper.ts              # Browser PDF blob and download utility
    │   └── apiResponse.ts            # Standardized JSON API response formatter
    └── services/
        └── riskEngine.ts             # 100-point transparent weighted risk and anomaly calculator
```

---

## 6. DATABASE SCHEMA & RELATIONAL ARCHITECTURE

The application uses **SQLite** through **Prisma ORM**. It contains **17 distinct relational models** centered around the `Parcel` entity (`ulpin` as primary foreign key):

### 6.1 Entity Definitions & Fields

1. **`User`**: System identities and credentials
   - `id` (String, PK, UUID), `email` (String, Unique), `password` (String, Bcrypt hashed), `name` (String), `phone` (String?), `role` (String, default "CITIZEN"), `department` (String?), `createdAt` (DateTime), `updatedAt` (DateTime).
2. **`Role`**: Access tiers
   - `id` (String, PK, UUID), `name` (String, Unique), `description` (String?).
3. **`Parcel`**: Master Cadastral Spatial Record
   - `id` (String, PK, UUID), `ulpin` (String, Unique, 14-character alphanumeric identifier), `surveyNo` (String), `subDivision` (String?), `district` (String), `taluk` (String), `village` (String), `hobli` (String?), `area` (Float, recorded extent in Acres), `gisArea` (Float, GIS calculated extent), `areaDifference` (Float, `abs(area - gisArea)`), `landUse` (String), `status` (String, default "VERIFIED" - VERIFIED, PENDING_VERIFICATION, DISPUTED, RESTRICTED), `centroidLat` (Float), `centroidLng` (Float), `boundsJson` (String?), `geojsonGeometry` (String?), `riskScore` (Int, 0-100), `riskLevel` (String - LOW, MEDIUM, HIGH, CRITICAL), `riskReasons` (String?), `hasBoundaryOverlap` (Boolean), `hasAreaMismatch` (Boolean), `hasOwnershipConflict` (Boolean), `hasRegistrationConflict` (Boolean), `hasEncumbrance` (Boolean), `hasTaxIssue` (Boolean), `currentPrice` (Float?), `ratePerAcre` (Float?), `guidanceValue` (Float?), `createdAt` (DateTime), `updatedAt` (DateTime).
4. **`OwnershipRecord`**: Titleholder record of rights
   - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `ownerName` (String), `ownershipType` (String), `ownershipStatus` (String), `rorReference` (String), `mutationDate` (String), `mutationNumber` (String), `sharePercentage` (Float), `aadharMasked` (String?), `contactNumber` (String?), `createdAt`, `updatedAt`.
5. **`RorRecord`**: Record of Rights, Tenancy and Crops (RTC)
   - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `khataNumber` (String), `ownerName` (String), `fatherHusbandName` (String?), `cultivatorName` (String?), `tenancyType` (String), `soilClassification` (String), `waterSource` (String), `dryWetGarden` (String), `treeDetails` (String?), `liabilities` (String?), `createdAt`.
6. **`Registration`**: Registered Title Deeds
   - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `registrationNumber` (String), `documentType` (String), `registrationDate` (String), `transactionStatus` (String), `subRegistrarOffice` (String), `marketValue` (Float), `considerationAmount` (Float), `stampDutyPaid` (Float), `previousOwner` (String), `currentOwner` (String), `createdAt`.
7. **`Encumbrance`**: Bank Charges and Judicial Liens
   - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `status` (String - NONE, ACTIVE, DISCHARGED), `encumbranceType` (String), `institution` (String?), `amount` (Float?), `startDate` (String?), `endDate` (String?), `documentReference` (String?), `remarks` (String?), `createdAt`, `updatedAt`.
8. **`Mortgage`**: Financial Mortgages
   - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `bankName` (String), `loanAccountNumber` (String), `sanctionedAmount` (Float), `outstandingAmount` (Float), `mortgageType` (String), `status` (String), `createdAt`.
9. **`LandUse`**: Master Plan Zoning & Section 95 Conversions
   - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `currentLandUse` (String), `masterPlanZone` (String), `conversionRequirement` (String), `conversionOrderNumber` (String?), `permittedUses` (String), `violationDetected` (Boolean), `createdAt`.
10. **`BuildingPermission`**: Town Planning Sanctioned Plans
    - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `applicationId` (String), `buildingType` (String), `floors` (String), `approvedBuiltupArea` (Float), `applicationDate` (String), `approvalDate` (String?), `status` (String), `issuingAuthority` (String), `completionCertificateNumber` (String?), `createdAt`.
11. **`PropertyTax`**: Municipal / Gram Panchayat Tax Ledger
    - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `assessmentYear` (String), `annualTax` (Float), `paidAmount` (Float), `outstandingAmount` (Float), `paymentStatus` (String), `lastPaymentDate` (String?), `receiptNumber` (String?), `createdAt`, `updatedAt`.
12. **`Restriction`**: Environmental & Statutory Buffers
    - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `zoneType` (String), `severity` (String), `description` (String), `bufferDistanceMeters` (Float), `status` (String), `legalActReference` (String?), `createdAt`.
13. **`Utility`**: Physical Infrastructure Connectivity
    - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `electricityStatus` (String), `electricityRrNumber` (String?), `waterStatus` (String), `sewerageStatus` (String), `roadAccessStatus` (String), `internetFiberStatus` (String), `createdAt`.
14. **`ServiceRequest`**: Public Citizen Applications
    - `id` (String, PK), `requestNumber` (String, Unique), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `citizenId` (String?), `citizenName` (String), `citizenEmail` (String), `citizenPhone` (String), `serviceType` (String), `status` (String - SUBMITTED, UNDER_REVIEW, DOCUMENT_VERIFICATION, OFFICER_REVIEW, APPROVED, REJECTED, COMPLETED), `remarks` (String?), `assignedOfficer` (String?), `createdAt`, `updatedAt`.
15. **`Dispute`**: Revenue Appeals and Boundary Grievances
    - `id` (String, PK), `disputeNumber` (String, Unique), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `surveyNumber` (String), `citizenName` (String), `disputeType` (String), `description` (String), `documents` (String?), `assignedOfficer` (String?), `status` (String - OPEN, UNDER_INVESTIGATION, HEARING_SCHEDULED, RESOLVED, DISMISSED), `remarks` (String?), `createdAt`, `updatedAt`.
16. **`Document`**: Digitized Cadastral Records & Certified Copies
    - `id` (String, PK), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `title` (String), `documentType` (String), `fileUrl` (String?), `verificationHash` (String), `uploadedAt`.
17. **`FraudAlert`**: System-Detected Spatial & Title Anomalies
    - `id` (String, PK), `alertNumber` (String, Unique), `parcelUlpin` (String, FK -> `Parcel.ulpin`), `conflictType` (String), `severity` (String - LOW, MEDIUM, HIGH, CRITICAL), `reason` (String), `detectedDate` (String), `status` (String - OPEN, UNDER_REVIEW, RESOLVED, DISMISSED), `assignedOfficer` (String?), `remarks` (String?), `resolvedAt` (DateTime?), `createdAt`, `updatedAt`.
18. **`AuditLog`**: Immutable Platform Event Forensics
    - `id` (String, PK), `action` (String), `entityType` (String), `entityId` (String), `parcelUlpin` (String?, FK -> `Parcel.ulpin`), `performedBy` (String), `userRole` (String), `ipAddress` (String?), `details` (String?), `timestamp` (DateTime).
19. **`Notification`**: System Alerts & Notifications
    - `id` (String, PK), `userId` (String?), `title` (String), `message` (String), `type` (String), `isRead` (Boolean), `createdAt` (DateTime).

### 6.2 Relational Integrity & Cascade Rules
- Every child administrative record links to `Parcel` via foreign key `parcelUlpin -> Parcel.ulpin`.
- Deletion cascade rule: `onDelete: Cascade` ensures referential integrity (removing a parcel purges linked sub-records).
- Audit log reference rule: `onDelete: SetNull` ensures forensic audit trails persist even if an entity is removed.

---

## 7. ROUTES, API ENDPOINTS, AND USER PAGES

### 7.1 Frontend User Interface Pages

| Page Route | Access Level | Description | Key User Actions |
| :--- | :--- | :--- | :--- |
| `/login` | Public | Authentication & Registration | Sign in with email/pass, one-click persona switcher, register new citizen account |
| `/` | Authenticated | Interactive GIS Map Explorer | Vector parcel layer toggle, area/number search, polygon inspection, distance measurement |
| `/parcels` | Authenticated | Cadastral Land Directory | Browse 110 parcels, filter by District/LandUse/Status/Risk, Table/Grid toggle, PDF download |
| `/parcels/[ulpin]` | Authenticated | Parcel 360 Master Record | 12-tab deep dive, land valuation card, "Update Land Price" modal, document downloads |
| `/verify/[ulpin]` | Public | QR Certificate Verification | High-contrast public certificate, dynamic QR code generation, browser print view |
| `/services` | Authenticated | Citizen Service Pipeline | Apply for mutation/survey/verification, 6-stage lifecycle stepper progress tracking |
| `/citizen` | CITIZEN | Citizen Self-Service Portal | View owned lands, track filed service requests, view filed disputes |
| `/officer` | OFFICER, ADMIN | Revenue Officer Workspace | Scrutiny queue, status adjudication, dispute hearings, conversion orders |
| `/admin` | ADMIN | Administrator Console | 10 admin sections, user provisioning, layer configuration, audit logs |
| `/admin/fraud-alerts` | OFFICER, ADMIN | Spatial Conflict Surveillance | Review boundary overlaps, area variances, multiple transactions, mark resolved |
| `/dashboard` | Authenticated | Executive Analytics | 8 macro metrics, 6 Recharts visualizations (risk, land use, mutation trends) |
| `/disputes` | Authenticated | Revenue Dispute Redressal | File boundary/ownership grievances, view hearing notices, case status |

### 7.2 Backend REST API Endpoints (Next.js & Express.js)

| HTTP Method | API Endpoint | Access Level | Request Payload / Params | Response Data |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `{ token, user: { id, email, name, role } }` |
| `POST` | `/api/auth/register` | Public | `{ name, email, password, phone }` | `{ token, user: { ... } }` |
| `GET` | `/api/auth/me` | Authenticated | Bearer Token / Cookie | Current user profile and role permissions |
| `GET` | `/api/parcels` | Authenticated | Query: `search, district, landUse, riskLevel, limit` | Array of parcel summaries with ownership |
| `GET` | `/api/parcels/:ulpin` | Authenticated | Param: `ulpin` | Full Parcel 360 entity with all 12 relations |
| `PATCH`| `/api/parcels/:ulpin` | OFFICER, ADMIN| `{ currentPrice, ratePerAcre, guidanceValue }` | Updated parcel valuation; syncs GeoJSON |
| `GET` | `/api/parcels/:ulpin/ownership` | Authenticated | Param: `ulpin` | Ownership chain, mutation orders, pedigree |
| `GET` | `/api/parcels/:ulpin/ror` | Authenticated | Param: `ulpin` | Record of Rights, soil, water source, trees |
| `GET` | `/api/parcels/:ulpin/registration` | Authenticated | Param: `ulpin` | Sub-Registrar deeds, stamp duty records |
| `GET` | `/api/parcels/:ulpin/encumbrance` | Authenticated | Param: `ulpin` | Active bank charges, mortgages, liens |
| `GET` | `/api/parcels/:ulpin/land-use` | Authenticated | Param: `ulpin` | Master plan zoning, Sec 95 conversion status |
| `GET` | `/api/parcels/:ulpin/building` | Authenticated | Param: `ulpin` | Building approvals, sanctioned built-up area |
| `GET` | `/api/parcels/:ulpin/tax` | Authenticated | Param: `ulpin` | Property tax assessment cycle, paid/due amounts |
| `GET` | `/api/parcels/:ulpin/restrictions` | Authenticated | Param: `ulpin` | Environmental buffers, flood zone overlaps |
| `GET` | `/api/parcels/:ulpin/utilities` | Authenticated | Param: `ulpin` | Electricity RR numbers, water pipeline, road |
| `GET` | `/api/geojson` | Authenticated | Query: `layer=parcels\|restrictions\|infrastructure` | GeoJSON FeatureCollection RFC 7946 |
| `GET` | `/api/service-requests` | Authenticated | Token (Citizens get own; Officers get all) | Array of service request application records |
| `POST`| `/api/service-requests` | CITIZEN, ADMIN| `{ parcelUlpin, serviceType, citizenName, ... }` | Newly created service request (`REQ-2026-XXXXXX`) |
| `PATCH`| `/api/service-requests/:id/status`| OFFICER, ADMIN| `{ status, remarks }` | Updated application status and remarks |
| `GET` | `/api/disputes` | Authenticated | Token (Citizens get own; Officers get all) | Array of filed land disputes |
| `POST`| `/api/disputes` | Authenticated | `{ parcelUlpin, disputeType, description }` | Created dispute record (`DIS-2026-XXXX`) |
| `GET` | `/api/fraud-alerts` | OFFICER, ADMIN| None | All system-flagged spatial & title anomalies |
| `PATCH`| `/api/fraud-alerts/:id` | OFFICER, ADMIN| `{ status, remarks }` | Updated conflict resolution state |
| `GET` | `/api/dashboard/statistics` | Authenticated | None | Aggregated governance counts & metrics |
| `GET` | `/api/audit-logs` | ADMIN Excl. | None | Immutable audit event log array |
| `GET` | `/api/users` | ADMIN Excl. | None | List of all registered platform users |
| `POST`| `/api/users` | ADMIN Excl. | `{ name, email, password, role, department }` | Newly provisioned user account |

---

## 8. WORKFLOW & DATA FLOW

### 8.1 Authentication & Security Architecture
1. **Password Hashing:** Passwords are never stored in plaintext. They are salted and hashed using `bcryptjs` (cost factor 10) on registration and seed generation.
2. **Session Token Issuance:** On valid credential verification (`/api/auth/login`), the server issues an HMAC SHA-256 JSON Web Token (JWT) containing `userId`, `email`, `name`, `role`, and `department`, with a 7-day expiration.
3. **Transport Mechanisms:** The JWT is transmitted in the JSON response body, saved to browser `localStorage`, set as an HTTP cookie (`landstack_token`), and attached as an `Authorization: Bearer <token>` header on subsequent API requests.
4. **Middleware Protection (`src/middleware.ts`):** Next.js middleware intercepts all root, admin, officer, and citizen routes. Unauthenticated visitors to `/` are immediately redirected to `/login`. Non-admin users attempting to open `/admin` are redirected to their respective role portal.
5. **IDOR & Resource Isolation:** For `/api/service-requests` and `/api/disputes`, citizen queries are programmatically constrained by `authReq.user.email`, preventing Insecure Direct Object References (IDOR) and cross-citizen data leakage.

### 8.2 Citizen Workflow (End-to-End)
1. **Login:** Citizen logs in at `/login` (e.g. `anushri@landstack.demo` / `citizen123`).
2. **Explore & Search:** Citizen opens Cadastre (`/`) or Directory (`/parcels`) and searches by survey number (`101`) or area name (`Konnur`).
3. **Inspect 360:** Clicks `360 View` to open `/parcels/KA-BLG-001-000101`, verifying boundaries, ownership chain, non-encumbrance status, and valuation.
4. **Download Land Card:** Clicks "Download Card" to receive an attestation PDF with embedded QR code.
5. **Apply for Service:** Navigates to `/services`, selects "Mutation Request" for parcel `KA-BLG-001-000101`, enters particulars, and submits. Server creates `REQ-2026-000007`.
6. **Track Status:** Application appears on `/citizen` dashboard showing real-time stage progression.

### 8.3 Revenue Officer Workflow (End-to-End)
1. **Login:** Officer logs in at `/login` (`officer@landstack.demo` / `officer123`).
2. **Workspace Queue:** Opens `/officer` to view pending citizen service requests and scheduled dispute hearings.
3. **Adjudicate Request:** Selects application `REQ-2026-000007`, inspects attached cadastral data, and changes status from `UNDER_REVIEW` to `DOCUMENT_VERIFICATION` or `APPROVED`.
4. **Inspect Spatial Anomalies:** Navigates to `/admin/fraud-alerts`, reviews flagged boundary overlap on parcel `KA-BLG-001-000112`, inspects the overlap polygon, and logs resolution remarks.
5. **Update Valuation:** Opens Parcel 360 view, clicks "Update Land Price", modifies rate per acre to `₹20,00,000`, which commits changes to SQLite and updates the vector GeoJSON layer.

### 8.4 Administrator Workflow (End-to-End)
1. **Login:** Administrator logs in (`admin@landstack.demo` / `admin123`).
2. **Executive Monitoring:** Opens `/dashboard` to review live KPIs, risk distributions, and district-wide mutation metrics.
3. **System Administration:** Navigates to `/admin`, provisions new department officers, modifies user roles, and audits GIS layer configurations.
4. **Forensic Audit Inspection:** Accesses `/api/audit-logs` within the Admin Console to review immutable audit trails of all user logins, price modifications, and dispute updates.

---

## 9. MACHINE LEARNING & DATA DETAILS

- **ML / Deep Learning Models:** **NOT FOUND** in codebase.
- **Neural Networks / Frameworks:** **NOT FOUND** (no PyTorch, TensorFlow, Keras, Scikit-learn, or ONNX libraries in dependencies).
- **Training Datasets & Splits:** **NOT FOUND** (no train/val/test splits or training loss/accuracy metrics exist).
- **Actual Implementation Found:**
  - Spatial anomaly detection is executed using **deterministic geometric algorithms** in **Turf.js** (`turf.intersect`, `turf.area`, `turf.bbox`).
  - Risk scoring is implemented via a **100-point transparent rule-based Risk Engine** (`src/services/riskEngine.ts`).
  - The codebase contains architectural hooks (interfaces and comments) documenting future integration with prospective Python FastAPI microservices (e.g. Isolation Forest / XGBoost anomaly detection).

---

## 10. HOW TO RUN THE PROJECT

### 10.1 Minimum Hardware & Software Requirements
- **Operating System:** Windows 10/11, Ubuntu 20.04+, or macOS
- **CPU:** Dual-core 2.0 GHz or higher (Intel Core i3/i5 or equivalent)
- **RAM:** Minimum 4 GB RAM (8 GB recommended for simultaneous Next.js build and Express backend)
- **Disk Space:** Minimum 1 GB free disk space
- **Node.js Runtime:** Node.js v18.0.0 or higher (v20+ recommended)
- **Package Manager:** NPM v9.0.0 or higher
- **Web Browser:** Modern Chromium-based browser (Google Chrome, Microsoft Edge, Brave) or Mozilla Firefox

### 10.2 Setup & Execution Commands

1. **Install Dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```
2. **Initialize Database & Seed 110 Cadastral Records:**
   ```bash
   npm run db
   ```
   *(Executes `prisma db push` to create SQLite schema at `prisma/dev.db` and runs `tsx prisma/seed.ts`)*
3. **Start Next.js Development Server (Frontend + Embedded API):**
   ```bash
   npm run dev
   ```
   *Application active at: **`http://localhost:3000`***
4. **Start Standalone Express.js Backend Server (Optional):**
   ```bash
   npm run backend
   ```
   *Express REST API active at: **`http://localhost:5000/api`***
5. **Run Both Concurrently in a Single Terminal:**
   ```bash
   npm run dev:all
   ```
6. **Execute Automated Test Suite:**
   ```bash
   npm run test
   ```

### 10.3 Pre-Seeded Demonstration Accounts

| Role | Email | Password | Persona & Department |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@landstack.demo` | `admin123` | anushri — District Land Governance Commissioner (IAS) |
| **Revenue Officer**| `officer@landstack.demo` | `officer123` | Shri Anand Kulkarni (KAS) — Tahasildar & Executive Magistrate |
| **Citizen** | `anushri@landstack.demo` / `citizen@landstack.demo` | `citizen123` | anushri — Registered Landholder / Khatadar |

---

### 10.4 Screen Capture Guide (12 Recommended Screenshots)

| # | Screen Name | URL Route | Steps / Inputs to Reach Screen |
| :-: | :--- | :--- | :--- |
| **1** | **Authentication Portal** | `http://localhost:3000/login` | Open root URL while logged out. Displays role persona selector, email/password form, and citizen registration tab. |
| **2** | **Cadastral GIS Map** | `http://localhost:3000/` | Log in as Citizen or Admin. View full-screen Leaflet vector map, vector layer toggles, and search bar. |
| **3** | **Parcel Inspection Popup** | `http://localhost:3000/` | Click any parcel polygon on the map (e.g. Survey 101/A in Belagavi). Shows Leaflet popup with ULPIN, owner, price, and "360 View" link. |
| **4** | **Disputed Land Notice** | `http://localhost:3000/` | Click on a disputed parcel (e.g. `KA-BLG-001-000112`). Shows red `⛔ NOT FOR SALE` badge with Section 67/192A legal notice. |
| **5** | **Cadastral Land Directory** | `http://localhost:3000/parcels` | Click "Parcels" in navigation. Shows filter toolbar (District, Land Use, Status, Risk) and Grid/Table toggle. |
| **6** | **Parcel 360 Master View** | `http://localhost:3000/parcels/KA-BLG-001-000101` | Click "360 View" on parcel 101. Displays 12 relational tabs, risk score gauge, and Official Land Valuation card. |
| **7** | **Update Land Price Modal** | `http://localhost:3000/parcels/KA-BLG-001-000101` | On Parcel 360, click "Update Land Price" button. Displays interactive modal with rate per acre and real-time recalculation. |
| **8** | **Digital Land Card PDF** | Generated from `/parcels` or `/parcels/[ulpin]` | Click "Download Card". Opens generated PDF certificate featuring state banner, survey specs, valuation, and verification QR. |
| **9** | **Public QR Verification** | `http://localhost:3000/verify/KA-BLG-001-000101` | Navigate to URL or scan QR code. Displays official verification attestation certificate. |
| **10**| **Citizen Portal** | `http://localhost:3000/citizen` | Log in as Citizen (`anushri@landstack.demo`). Displays active applications, owned lands, and dispute filing quick-actions. |
| **11**| **Officer Workspace** | `http://localhost:3000/officer` | Log in as Officer (`officer@landstack.demo`). Displays application verification queue and hearing schedules. |
| **12**| **Executive Analytics** | `http://localhost:3000/dashboard` | Log in as Admin (`admin@landstack.demo`). Displays 8 summary KPI cards and 6 Recharts analytics charts. |

---

## 11. TESTING & QUALITY ASSURANCE

### 11.1 Existing Test Suite (`test/api.test.ts`)
The project contains an automated test script executed via `npm run test` (`tsx test/api.test.ts`). It performs **40+ assertion checks** across 12 test suites:
1. Database connectivity and minimum parcel count verification ($\ge 100$ parcels).
2. Multi-member authentication, password hashing comparison via `bcrypt.compare`, and rejection of incorrect passwords.
3. JWT session token signing, cryptographic verification, and payload decoding.
4. Parcel 360 relational integrity (Ownership, RoR, Registration deeds, Land Use).
5. Explainable Risk Engine evaluation: validates that clean parcels receive Score 0 (LOW) and multi-conflict parcels receive Score 100 (CRITICAL) with all 6 factors triggered.
6. Turf.js geometric area calculation (square meters, acres, guntas) and geodesic distance measurement.
7. Boundary overlap detection: verifies intersecting polygon geometry calculation.
8. Service Request ID convention validation (`REQ-2026-XXXXXX`).
9. GeoJSON boundary polygon coordinate closure verification.
10. Revenue Dispute status workflow enum checks.
11. Audit logging action and target entity traceability.
12. Comprehensive Role-Based Access Control (RBAC) permission matrix tests:
    - Verifies Admin privileges (`users.manage`, `audit_logs.read`).
    - Verifies Officer restrictions (cannot manage users or modify system settings).
    - Verifies Citizen restrictions (cannot process requests or view global risk alerts).
    - Verifies HTTP 401 Unauthorized for missing or tampered tokens.
    - Verifies HTTP 403 Forbidden for unauthorized role access.
    - Verifies resource-level isolation preventing Insecure Direct Object References (IDOR).

### 11.2 Suggested Black-Box Test Cases for Project Report

| Test ID | Test Scenario | Input Data / Preconditions | Expected Outcome |
| :--- | :--- | :--- | :--- |
| **TC-01** | User authentication with valid credentials | Email: `admin@landstack.demo`, Password: `admin123` | Status 200; JWT token returned; user redirected to Cadastral GIS Map |
| **TC-02** | User authentication with invalid password | Email: `admin@landstack.demo`, Password: `wrongpassword` | Status 401 Unauthorized; error message "Invalid credentials" |
| **TC-03** | Unauthenticated access to protected route | Direct navigation to `http://localhost:3000/` without token | Request intercepted by Next.js middleware; redirected to `/login` |
| **TC-04** | Role-based route access restriction | Citizen token navigating to `/admin` | Status 403 Forbidden / redirected to `/citizen` portal |
| **TC-05** | Cadastral search by survey number | Search input: `101` on `/` or `/parcels` | Autocomplete displays parcels matching Survey 101; map centers on geometry |
| **TC-06** | Cadastral search by area / village name | Search input: `Konnur` | Filters table/grid to parcels located in Konnur village |
| **TC-07** | Boundary overlap detection algorithm | Two overlapping polygon geometries passed to `detectBoundaryOverlap()` | Returns `hasOverlap: true` with computed overlap area in square meters |
| **TC-08** | Explainable Risk Engine calculation | Input: `hasOwnershipConflict: true`, `hasBoundaryOverlap: true` | Risk score computes to 45 (MEDIUM); returns explanation breakdown |
| **TC-09** | Disputed land transaction restriction | Parcel with `status: 'DISPUTED'` selected | Displays prominent `⛔ NOT FOR SALE` badge with legal notice citing Sec 67/192A |
| **TC-10** | Land price update persistence | Officer submits PATCH with `ratePerAcre: 2000000` for parcel `KA-BLG-001-000101` | Status 200; SQLite record updated; `parcels.geojson` synced; AuditLog created |
| **TC-11** | Citizen service request registration | Citizen submits Mutation Request on `/services` | Application created with unique ID `REQ-2026-XXXXXX` and status `SUBMITTED` |
| **TC-12** | Officer application status update | Officer updates request from `SUBMITTED` to `APPROVED` | Status updated in DB; visible on citizen application tracking timeline |
| **TC-13** | Land Card PDF generation | User clicks "Download Card" on Parcel 360 page | Browser initiates download of `LAND_CARD_<ULPIN>.pdf` with embedded QR code |
| **TC-14** | Public QR Code verification endpoint | Navigating to `/verify/KA-BLG-001-000101` | Displays official digital verification certificate with matching parcel details |
| **TC-15** | Cross-citizen data isolation (IDOR check)| Citizen `citizen@landstack.demo` requests `/api/service-requests` | Response contains ONLY service requests registered by `citizen@landstack.demo` |

---

## 12. LIMITATIONS AND FUTURE ENHANCEMENTS

### 12.1 Current Limitations Visible in the Code
1. **Synthetic Demonstration Dataset:** All 110 parcels, ULPINs, citizen identities, and mutation entries are synthetically generated for academic demonstration. The system does not connect to live production state servers (e.g., Karnataka Bhoomi or Kaveri 2.0).
2. **File-Based SQLite Database:** SQLite is utilized for zero-configuration local deployment. Under high-concurrency production enterprise loads, SQLite's database-level write locking would present a bottleneck compared to PostgreSQL with PostGIS.
3. **Absence of Native PostGIS Extension:** Geospatial analysis is currently executed in Node.js/browser memory via Turf.js rather than spatial SQL database extensions (PostGIS `ST_Intersects`, `ST_Area`).
4. **Mocked Satellite Change Detection:** The optical before/after satellite comparison (`/satellite-ai`) is implemented as an interactive dual-image slider demonstrating the concept rather than real-time Sentinel-2 or Landsat-8 GeoTIFF raster processing.

### 12.2 Realistic Future Enhancements
1. **PostgreSQL / PostGIS Migration:** Migrate database tier to PostgreSQL with PostGIS extension for spatial SQL querying, spatial indexing (`GIST`), and handling millions of cadastral polygons.
2. **Integration of Real ML Anomaly Detection:** Connect the application to a Python FastAPI microservice utilizing Isolation Forest or XGBoost models trained on historical land litigation datasets to predict mutation dispute probabilities.
3. **Blockchain-Backed Land Registry:** Store cryptographic hashes of title deeds and mutation transitions on an immutable permissioned Hyperledger Fabric ledger to prevent retroactive tampering.
4. **Satellite Raster Pipeline:** Incorporate Google Earth Engine or Sentinel Hub APIs to automatically detect unauthorized agricultural-to-non-agricultural conversions from periodic NDVI/NDBI satellite spectral indices.

---

## 13. FACTS FOR SYSTEM DESIGN DIAGRAMS

### 13.1 Context Diagram (Level 0 DFD)
- **External Entities (Actors):**
  1. *Citizen / Landholder*
  2. *Revenue Officer / Tahasildar*
  3. *District Administrator / Commissioner*
  4. *OpenStreetMap Tile Server*
- **Central Process:**
  - `0.0 LANDSTACK Integrated Cadastral GIS Platform`
- **Data Inflows:**
  - Citizen -> Login credentials, service applications, dispute grievances.
  - Officer -> Application approvals/rejections, dispute hearings, price updates.
  - Admin -> User provisioning, layer configuration, security rules.
  - OpenStreetMap -> Standard OSM map tiles.
- **Data Outflows:**
  - System -> Citizen: Interactive GIS map, Parcel 360 data, Land Card PDFs, QR verification.
  - System -> Officer: Scrutiny queues, boundary conflict alerts, cadastral dossier.
  - System -> Admin: Executive analytics, system audit logs, user management metrics.
- **Main Data Stores:**
  - `D1: SQLite Database (dev.db / Prisma ORM)`
  - `D2: GeoJSON Cadastral Spatial Repository (data/geojson)`

### 13.2 System Architecture Diagram
The platform follows a modern **Three-Tier Component Architecture**:
1. **Presentation Tier (Frontend Client):**
   - Next.js 16 App Router (React 19, Tailwind CSS v4, Lucide Icons)
   - Leaflet.js Vector Map Renderer (`react-leaflet`)
   - Client-side Turf.js Spatial Processing Engine
   - Recharts Visual Analytics Components
   - jsPDF & QRCode Document Generation Engine
2. **Application & Business Logic Tier (Server / API):**
   - Next.js Route Handlers (`src/app/api/*`) & Standalone Express.js API (`server/index.ts`)
   - Next.js Middleware (`src/middleware.ts`) enforcing Route RBAC
   - Authentication & Security Module (Bcrypt password hashing, JWT signing/verification)
   - 100-Point Explainable Risk Engine (`src/services/riskEngine.ts`)
   - Audit Logger & Event Traceability Interceptor
3. **Data & Storage Tier (Database & Spatial Storage):**
   - Prisma ORM Query Engine v5.22.0
   - SQLite Relational Database Engine (`prisma/dev.db`)
   - GeoJSON Spatial Data Files (`parcels.geojson`, `infrastructure.geojson`, `restrictions.geojson`)

### 13.3 Use Case Diagram Actors & Capabilities
- **Citizen:**
  - `UC-01: Sign In / Register Account`
  - `UC-02: Search Cadastral Parcel (by Area Name or Number)`
  - `UC-03: View Parcel 360 Master Record`
  - `UC-04: Verify Land Conflict & "NOT FOR SALE" Status`
  - `UC-05: Download Attested Land Card PDF`
  - `UC-06: Verify Digital QR Certificate`
  - `UC-07: Apply for Land Governance Service (Mutation/Survey)`
  - `UC-08: Track Service Application Lifecycle`
  - `UC-09: File Revenue Dispute Grievance`
- **Revenue Officer:**
  - `UC-10: Review Application Verification Queue`
  - `UC-11: Adjudicate Service Request (Approve/Reject)`
  - `UC-12: Inspect Potential Spatial Conflict & Boundary Overlap`
  - `UC-13: Conduct Dispute Redressal & Record Hearing`
  - `UC-14: Update Land Valuation & Guidance Value`
- **Administrator:**
  - `UC-15: Manage Users & Assign System Roles`
  - `UC-16: Configure GIS Layers & Spatial GeoJSON`
  - `UC-17: View Executive Analytics & Macro Metrics`
  - `UC-18: Inspect Platform Audit Forensics`

### 13.4 Activity Diagram (Main Scenario: Cadastral Land Search & Title Verification)
1. User opens application URL (`/`).
2. Middleware checks for active session token. If missing, redirects to `/login`.
3. User enters credentials and logs in; server validates JWT and navigates to `/`.
4. User enters Survey Number (e.g. `101`) or Area Name (e.g. `Konnur`) in search bar.
5. System queries `/api/parcels?search=101` and displays autocomplete suggestions.
6. User selects parcel `KA-BLG-001-000101`.
7. Leaflet map smoothly centers and zooms to parcel polygon; opens popup.
8. User clicks `360 View` to navigate to `/parcels/KA-BLG-001-000101`.
9. Page loads 12 relational tabs from database (Ownership, RoR, Registration, Encumbrances).
10. Risk Engine computes 100-point risk score based on active database flags.
11. If status is `DISPUTED` or has boundary overlap, system displays red `⛔ NOT FOR SALE` banner.
12. User clicks "Download Card"; `jsPDF` compiles vector certificate with dynamic QR code and initiates file download.

### 13.5 Entity-Relationship (ER) Diagram Facts
- **`Parcel`** is the master central entity with `ulpin` (Unique Key) and `id` (Primary Key).
- **`Parcel` to `OwnershipRecord`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `RorRecord`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `Registration`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `Encumbrance`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `Mortgage`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `LandUse`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `BuildingPermission`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `PropertyTax`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `Restriction`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `Utility`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `ServiceRequest`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `Dispute`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `Document`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `FraudAlert`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin`.
- **`Parcel` to `AuditLog`:** One-to-Many ($1:N$) via `parcelUlpin -> Parcel.ulpin` (`onDelete: SetNull`).
- **`User` and `Role`:** Standalone identity tables; `User.role` maps to role strings (`CITIZEN`, `OFFICER`, `ADMIN`).

---

## 14. ITEMS NOT FOUND / COULD NOT BE DETERMINED

In compliance with strict reporting instructions, the following items were analyzed and confirmed as **NOT FOUND** in the project repository:
1. **Machine Learning Model Weights & Training Logs:** No trained `.pkl`, `.h5`, `.pt`, `.onnx` model files, Jupyter notebooks (`.ipynb`), Python ML scripts, or hyperparameter training logs exist. The platform uses a rule-based algorithm and Turf.js.
2. **Third-Party Paid API Keys:** No Google Maps API, Mapbox token, or commercial cloud GIS credentials exist. All mapping utilizes free, open-source OpenStreetMap tiles.
3. **SMS / Email Gateway Credentials:** Citizen notification dispatch uses simulated database records (`Notification` model) rather than live Twilio, MSG91, or AWS SES integrations.
4. **External Government Server Integrations:** No direct network connections or scraping hooks to Karnataka Bhoomi, Kaveri 2.0, or Survey of India production databases exist (per academic capstone demo notice).
5. **Student Personal Academic Information:** Student name, USN, guide name, college name, department, and academic subject codes are not present in codebase configuration files and must be supplied from Section A by the student.

---
*End of Technical Report Information Document (`PROJECT_REPORT_INFO.md`).*
