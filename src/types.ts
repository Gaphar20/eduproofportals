export type CertificateStatus = 'VALID' | 'PENDING' | 'REVOKED' | 'Pending Blockchain Registration';

export interface Certificate {
  id: string; // e.g. EDU-2026-001 (or certificateId in firestore)
  certificateId?: string;
  studentName: string;
  studentEmail: string;
  course: string;
  institution: string;
  completionDate?: string;
  issueDate: string; // YYYY-MM-DD
  formattedDate: string; // e.g. August 26, 2026
  status: CertificateStatus | string;
  txHash: string;
  certificateHash: string;
  issuerWallet: string | null;
  network: string | null;
  blockchainNetwork?: string | null;
  blockchainTransaction?: string | null;
  description?: string;
  grade?: string;
  credentialUrl?: string;
  fileUrl?: string;
  createdAt?: string;
  createdBy?: string;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
  institutionId?: string;
  role?: string;
}

export interface BlockchainActivity {
  id: string;
  title: string;
  txHash: string;
  timeAgo: string;
  status: 'CONFIRMED' | 'PENDING' | 'FAILED';
  type: 'issuance' | 'verification' | 'batch';
  blockNumber?: number;
}

export interface InstitutionProfile {
  name: string;
  email: string;
  logoUrl?: string;
  walletAddress: string;
  institutionId: string;
  website: string;
  accreditation: string;
  verifiedSince: string;
  authorizedSigners: number;
  totalIssued: number;
  activePrograms: number;
}

export interface DashboardStats {
  certificatesIssued: number;
  verifiedCertificates: number;
  enrolledStudents: number;
  blockchainRegistrations: number;
}

export type AppPage =
  | 'landing'
  | 'login'
  | 'dashboard'
  | 'issue'
  | 'certificates'
  | 'certificate-details'
  | 'verify'
  | 'profile'
  | 'settings';

