import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { Certificate, CertificateStatus } from '../types';
import { INITIAL_CERTIFICATES } from '../data/mockData';

const COLLECTION_NAME = 'certificates';

export interface CreateCertificateInput {
  studentName: string;
  studentEmail: string;
  course: string;
  institution: string;
  issueDate: string; // YYYY-MM-DD
  completionDate?: string;
  grade?: string;
  description?: string;
  fileUrl?: string;
}

// Generate SHA-256 hash using native Web Crypto API
export async function generateSha256Hash(content: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(content);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
    return `0x${hashHex}`;
  } catch {
    // Fallback pseudo-hash
    const randomHex = () =>
      Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    return `0x${randomHex()}`;
  }
}

// Map Firestore document to Certificate interface
function mapDocToCertificate(id: string, data: any): Certificate {
  const certId = data.certificateId || id;
  const issueDate = data.issueDate || new Date().toISOString().split('T')[0];
  
  let formattedDate = data.formattedDate;
  if (!formattedDate && issueDate) {
    try {
      const dateObj = new Date(issueDate);
      formattedDate = dateObj.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      formattedDate = issueDate;
    }
  }

  return {
    id: certId,
    certificateId: certId,
    studentName: data.studentName || 'Student Name',
    studentEmail: data.studentEmail || '',
    course: data.course || 'Course Program',
    institution: data.institution || 'Web3Bridge Academy',
    completionDate: data.completionDate || issueDate,
    issueDate: issueDate,
    formattedDate: formattedDate || 'August 26, 2026',
    status: data.status || 'Pending Blockchain Registration',
    certificateHash: data.certificateHash || '0x0000000000000000000000000000000000000000000000000000000000000000',
    txHash: data.blockchainTransaction || data.txHash || 'Pending',
    issuerWallet: data.issuerWallet || null,
    network: data.blockchainNetwork || 'Ethereum Sepolia',
    blockchainNetwork: data.blockchainNetwork || 'Ethereum Sepolia',
    blockchainTransaction: data.blockchainTransaction || null,
    description: data.description || '',
    grade: data.grade || '',
    fileUrl: data.fileUrl || '',
    credentialUrl: data.credentialUrl || '',
    createdAt: data.createdAt || new Date().toISOString(),
    createdBy: data.createdBy || '',
  };
}

export const certificateService = {
  // Get all certificates from Firestore
  getCertificates: async (): Promise<Certificate[]> => {
    try {
      const certsRef = collection(db, COLLECTION_NAME);
      const snapshot = await getDocs(certsRef);

      if (snapshot.empty) {
        // Seed default initial certificates if empty
        return await certificateService.seedInitialCertificates();
      }

      const list: Certificate[] = [];
      snapshot.forEach((docSnap) => {
        list.push(mapDocToCertificate(docSnap.id, docSnap.data()));
      });

      // Sort by creation date desc
      return list.sort((a, b) => {
        const timeA = new Date(a.createdAt || a.issueDate).getTime();
        const timeB = new Date(b.createdAt || b.issueDate).getTime();
        return timeB - timeA;
      });
    } catch (error: any) {
      console.warn('Firestore fetch error, falling back to local records:', error);
      return INITIAL_CERTIFICATES;
    }
  },

  // Get single certificate by ID
  getCertificateById: async (id: string): Promise<Certificate | null> => {
    try {
      const cleaned = id.trim();
      
      // Direct doc get
      const docRef = doc(db, COLLECTION_NAME, cleaned);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return mapDocToCertificate(docSnap.id, docSnap.data());
      }

      // Query by certificateId
      const certsRef = collection(db, COLLECTION_NAME);
      const q = query(certsRef, where('certificateId', '==', cleaned), limit(1));
      const qSnap = await getDocs(q);
      if (!qSnap.empty) {
        const found = qSnap.docs[0];
        return mapDocToCertificate(found.id, found.data());
      }

      // Case-insensitive / normalized search fallback across all docs
      const allCerts = await certificateService.getCertificates();
      const match = allCerts.find(
        (c) =>
          c.id.toLowerCase() === cleaned.toLowerCase() ||
          (c.certificateId && c.certificateId.toLowerCase() === cleaned.toLowerCase())
      );
      return match || null;
    } catch (error: any) {
      console.warn('Error fetching certificate by ID:', error);
      const match = INITIAL_CERTIFICATES.find((c) => c.id.toLowerCase() === id.trim().toLowerCase());
      return match || null;
    }
  },

  // Verify certificate by query (ID, SHA-256 hash, or txHash)
  verifyCertificate: async (queryStr: string): Promise<Certificate | null> => {
    try {
      const cleaned = queryStr.trim().toLowerCase();
      if (!cleaned) return null;

      const certs = await certificateService.getCertificates();
      const match = certs.find(
        (c) =>
          c.id.toLowerCase() === cleaned ||
          (c.certificateId && c.certificateId.toLowerCase() === cleaned) ||
          c.certificateHash.toLowerCase() === cleaned ||
          (c.txHash && c.txHash.toLowerCase() === cleaned)
      );

      return match || null;
    } catch (error: any) {
      console.warn('Error verifying certificate:', error);
      return null;
    }
  },

  // Verify specifically by SHA-256 hash
  verifyCertificateByHash: async (hash: string): Promise<Certificate | null> => {
    return certificateService.verifyCertificate(hash);
  },

  // Create new certificate and persist to Firestore
  createCertificate: async (input: CreateCertificateInput): Promise<Certificate> => {
    // 1. Validation
    if (!input.studentName.trim()) {
      throw new Error('Student name is required');
    }
    if (!input.course.trim()) {
      throw new Error('Course name is required');
    }
    if (!input.issueDate) {
      throw new Error('Issue date is required');
    }

    // 2. Generate unique certificate ID
    const year = new Date().getFullYear();
    const existing = await certificateService.getCertificates();
    const nextSeq = existing.length + 1;
    const padded = String(nextSeq).padStart(3, '0');
    const certificateId = `EDU-${year}-${padded}`;

    // 3. Generate cryptographic SHA-256 hash from certificate data
    const rawPayload = JSON.stringify({
      certificateId,
      studentName: input.studentName.trim(),
      studentEmail: input.studentEmail.trim(),
      course: input.course.trim(),
      institution: input.institution.trim(),
      issueDate: input.issueDate,
      completionDate: input.completionDate || input.issueDate,
      grade: input.grade || '',
      timestamp: Date.now(),
    });
    const certificateHash = await generateSha256Hash(rawPayload);

    // 4. Format human-readable date
    const dateObj = new Date(input.issueDate);
    const formattedDate = dateObj.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });

    const currentUser = auth.currentUser;
    const createdBy = currentUser ? currentUser.uid : 'admin';
    const createdAt = new Date().toISOString();

    // 5. Initial status: Pending Blockchain Registration (as requested)
    const initialStatus: CertificateStatus = 'Pending Blockchain Registration';

    const certData = {
      certificateId,
      studentName: input.studentName.trim(),
      studentEmail: input.studentEmail.trim(),
      course: input.course.trim(),
      institution: input.institution.trim() || 'Web3Bridge Academy',
      completionDate: input.completionDate || input.issueDate,
      description: input.description || '',
      issueDate: input.issueDate,
      formattedDate: formattedDate || 'August 26, 2026',
      status: initialStatus,
      certificateHash,
      blockchainNetwork: 'Ethereum Sepolia',
      blockchainTransaction: null,
      issuerWallet: null,
      fileUrl: input.fileUrl || '',
      createdAt,
      createdBy,
      grade: input.grade || '',
      updatedAt: serverTimestamp(),
    };

    // Save to Firestore with certificateId as document ID
    const docRef = doc(db, COLLECTION_NAME, certificateId);
    await setDoc(docRef, certData);

    return mapDocToCertificate(certificateId, certData);
  },

  // Update certificate in Firestore (e.g. after blockchain registration or status update)
  updateCertificate: async (
    certificateId: string,
    updates: Partial<Certificate>
  ): Promise<Certificate> => {
    const docRef = doc(db, COLLECTION_NAME, certificateId);
    
    // Prepare firestore-compatible update object
    const updateData: Record<string, any> = {
      updatedAt: serverTimestamp(),
    };

    if (updates.status !== undefined) updateData.status = updates.status;
    if (updates.blockchainTransaction !== undefined) {
      updateData.blockchainTransaction = updates.blockchainTransaction;
      updateData.txHash = updates.blockchainTransaction;
    }
    if (updates.txHash !== undefined && updates.blockchainTransaction === undefined) {
      updateData.blockchainTransaction = updates.txHash;
      updateData.txHash = updates.txHash;
    }
    if (updates.issuerWallet !== undefined) updateData.issuerWallet = updates.issuerWallet;
    if (updates.blockchainNetwork !== undefined) updateData.blockchainNetwork = updates.blockchainNetwork;
    if (updates.certificateHash !== undefined) updateData.certificateHash = updates.certificateHash;

    await setDoc(docRef, updateData, { merge: true });

    // Fetch and return the updated certificate
    const updated = await certificateService.getCertificateById(certificateId);
    if (!updated) {
      throw new Error(`Failed to retrieve updated certificate ${certificateId}`);
    }
    return updated;
  },

  // Seed default 3 verified certificates if collection is empty
  seedInitialCertificates: async (): Promise<Certificate[]> => {
    try {
      const seeded: Certificate[] = [];
      for (const item of INITIAL_CERTIFICATES) {
        const certData = {
          certificateId: item.id,
          studentName: item.studentName,
          studentEmail: item.studentEmail,
          course: item.course,
          institution: item.institution,
          completionDate: item.issueDate,
          description: item.description || '',
          issueDate: item.issueDate,
          formattedDate: item.formattedDate,
          status: 'VALID',
          certificateHash: item.certificateHash,
          blockchainNetwork: 'Ethereum Sepolia',
          blockchainTransaction: item.txHash,
          issuerWallet: item.issuerWallet,
          grade: item.grade || 'Distinction',
          createdAt: new Date().toISOString(),
          createdBy: 'system_seed',
        };

        const docRef = doc(db, COLLECTION_NAME, item.id);
        await setDoc(docRef, certData);
        seeded.push(mapDocToCertificate(item.id, certData));
      }
      return seeded;
    } catch (e) {
      console.warn('Seeding initial certificates error:', e);
      return INITIAL_CERTIFICATES;
    }
  },
};
