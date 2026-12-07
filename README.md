# EduProof Portal

**Verify Education. Trust Achievement.**

EduProof is a digital certificate issuance and public verification platform. Educational institutions issue tamper-resistant digital certificates, and anyone can verify a certificate's authenticity instantly — by certificate ID, QR code, or a verification link.

> Live demo: https://eduproofportals.vercel.app

## What it does

- **Issue certificates** — an institution admin signs in and issues a certificate for a student, with course, institution, issue date, grade and description.
- **Register on-chain** — the certificate's SHA-256 hash is recorded on Ethereum Sepolia through the EduProof smart contract, so the record cannot be altered afterwards.
- **Verify publicly** — anyone can verify a certificate without an account, by entering its ID (for example `EDU-2026-001`), scanning its QR code, or opening `?verify=EDU-2026-001`.
- **Revoke certificates** — an authorised issuer can revoke a certificate on-chain, and verification then shows it as revoked.
- **Manage certificates** — dashboard with issued / verified counts, a certificates list, certificate details, and PDF export.
- **Institution profile** — institution details, wallet address, accreditation and authorised signers.

## How verification works

1. An institution issues a certificate. It is saved to Firestore with a SHA-256 `certificateHash` and status `Pending Blockchain Registration`.
2. The issuer connects a wallet (MetaMask) on Ethereum Sepolia and registers the certificate on-chain with `issueCertificate(certificateId, studentName, course, institution, certificateHash)`.
3. Verification reads the contract with `verifyCertificate(certificateId)` and compares the on-chain record with the stored certificate. It shows **VALID**, **REVOKED**, or not found.
4. Revocation calls `revokeCertificate(certificateId)` on-chain and updates the record to `REVOKED`.

## Tech stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6 |
| Styling | Tailwind CSS 4 |
| Auth & database | Firebase Auth, Cloud Firestore, Firebase Storage |
| Blockchain | ethers.js v6, Ethereum Sepolia |
| AI | Google Gemini (`@google/genai`) |
| PDF export | html2canvas, jsPDF |
| UI | lucide-react, motion |

## Blockchain — Sepolia testnet

- **Network:** Ethereum Sepolia, chain ID `11155111`
- **Contract:** `0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687`
- **Contract functions:** `issueCertificate`, `verifyCertificate`, `revokeCertificate`, `certificates`
- **Explorer:** https://sepolia.etherscan.io/address/0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687

Issuing and revoking need a browser wallet on Sepolia and Sepolia ETH for gas. Verification is read-only and works without a wallet, using public Sepolia RPCs.

## Project structure

```text
eduproofportals/
├── index.html
├── vite.config.ts
├── package.json
├── firebase-applet-config.json   # your Firebase project config
├── firebase-blueprint.json       # Firestore data model
├── firestore.rules
├── .env.example
└── src/
    ├── App.tsx                    # pages: landing, login, dashboard, issue,
    │                              # certificates, certificate-details, verify,
    │                              # profile, settings
    ├── main.tsx
    ├── index.css
    ├── types.ts
    ├── context/
    │   └── AppContext.tsx         # auth, certificates, wallet state
    ├── data/
    │   └── mockData.ts            # sample Web3Bridge institution + certificates
    ├── pages/
    │   ├── LandingPage.tsx
    │   ├── LoginPage.tsx
    │   ├── DashboardPage.tsx
    │   ├── IssueCertificatePage.tsx
    │   ├── CertificatesListPage.tsx
    │   ├── CertificateDetailsPage.tsx
    │   ├── VerifyCertificatePage.tsx
    │   ├── InstitutionProfilePage.tsx
    │   └── SettingsPage.tsx
    ├── services/
    │   ├── authService.ts
    │   ├── certificateService.ts
    │   ├── institutionService.ts
    │   ├── blockchainService.ts   # Sepolia contract calls
    │   ├── firebase.ts
    │   └── storageService.ts
    ├── components/
    │   ├── common/                # Header, Sidebar, Footer, Toast, StatCard, StatusBadge
    │   ├── certificate/           # CertificateDiploma, BlockchainRecordCard, PublicQrCard
    │   └── modals/                # QrScannerModal, BlockExplorerModal
    └── utils/
        └── pdfExport.ts
```

Firestore collections (see `firebase-blueprint.json`): `certificates`, `institutions`, `users`.

## Getting started

### Prerequisites

- Node.js (LTS) and npm
- A Firebase project (for Auth + Firestore)
- A Gemini API key
- MetaMask or another browser wallet, on Sepolia, only if you want to issue / revoke on-chain

### Run locally

```bash
git clone https://github.com/Gaphar20/eduproofportals.git
cd eduproofportals
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:3000

Other scripts, from `package.json`:

```bash
npm run build    # vite build, output to dist/
npm run preview  # preview the production build
npm run lint     # tsc --noEmit
```

## Environment variables

Copy `.env.example` to `.env` and fill in your own values. Never commit `.env`.

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | Yes | Gemini API key, for Gemini AI calls |
| `APP_URL` | Yes | URL where the app is hosted, e.g. `http://localhost:3000` locally, or your Netlify URL when deployed. Used for self-referential links and callbacks. |

Firebase is configured in `firebase-applet-config.json`, not in `.env`. Replace that file with the config from your own Firebase project.

## Demo data and demo sign-in

The app ships with sample data in `src/data/mockData.ts` — a Web3Bridge institution and five sample certificates (`EDU-2026-001` to `EDU-2026-005`). Firestore data replaces the sample data when it exists.

To try the admin side without creating an account, use the **1-Click Instant Demo Sign-In (Web3Bridge)** button on the login page.

> Demo data and the demo sign-in are for trying the app. Replace them with your own institution and Firebase project before real use.

## Deployment

Netlify:

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- Set `GEMINI_API_KEY` and `APP_URL` in Netlify under Site settings → Environment variables, then redeploy. Set `APP_URL` to the live Netlify URL once you have it.

The same build works on Vercel with the same build command and publish directory.

## Status and notes

- Sepolia testnet only — this is not a mainnet deployment.
- The smart contract address above is the one used in `src/services/blockchainService.ts`. If you deploy your own contract, update `EDUPROOF_CONTRACT_ADDRESS` there.
- Do not use the sample institution, sample certificates, or demo sign-in for real credentials.

## Author

Idris Abdulgafar Olalekan — https://github.com/Gaphar20
YOLO test
