import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { InstitutionProfile } from '../types';
import { INITIAL_INSTITUTION } from '../data/mockData';

const COLLECTION_NAME = 'institutions';
const DEFAULT_INSTITUTION_ID = 'INST-WEB3B-2024';

export const institutionService = {
  // Get institution profile
  getInstitution: async (institutionId: string = DEFAULT_INSTITUTION_ID): Promise<InstitutionProfile> => {
    try {
      const docRef = doc(db, COLLECTION_NAME, institutionId);
      const snap = await getDoc(docRef);

      if (snap.exists()) {
        const data = snap.data();
        const officialName =
          data.institutionName || data.name || data.officialName || INITIAL_INSTITUTION.name;
        return {
          name: officialName,
          email: data.institutionEmail || data.email || INITIAL_INSTITUTION.email,
          logoUrl: data.logoUrl || INITIAL_INSTITUTION.logoUrl,
          walletAddress: data.walletAddress || INITIAL_INSTITUTION.walletAddress,
          institutionId: data.institutionId || institutionId,
          website: data.website || INITIAL_INSTITUTION.website,
          accreditation: data.accreditation || INITIAL_INSTITUTION.accreditation,
          verifiedSince: data.verifiedSince || INITIAL_INSTITUTION.verifiedSince,
          authorizedSigners: data.authorizedSigners ?? INITIAL_INSTITUTION.authorizedSigners,
          totalIssued: data.totalIssued ?? INITIAL_INSTITUTION.totalIssued,
          activePrograms: data.activePrograms ?? INITIAL_INSTITUTION.activePrograms,
        };
      }

      // If not yet saved in Firestore, seed default record
      return await institutionService.seedDefaultInstitution(institutionId);
    } catch (error) {
      console.warn('Error fetching institution from Firestore, using default:', error);
      return INITIAL_INSTITUTION;
    }
  },

  // Update institution profile in Firestore
  updateInstitution: async (
    institutionId: string = DEFAULT_INSTITUTION_ID,
    updates: Partial<InstitutionProfile>
  ): Promise<InstitutionProfile> => {
    try {
      const docRef = doc(db, COLLECTION_NAME, institutionId);
      const payload: any = {
        updatedAt: serverTimestamp(),
      };

      if (updates.name !== undefined) {
        payload.name = updates.name;
        payload.institutionName = updates.name;
        payload.officialName = updates.name;
      }
      if (updates.email !== undefined) {
        payload.email = updates.email;
        payload.institutionEmail = updates.email;
      }
      if (updates.website !== undefined) payload.website = updates.website;
      if (updates.accreditation !== undefined) payload.accreditation = updates.accreditation;
      if (updates.walletAddress !== undefined) payload.walletAddress = updates.walletAddress;
      if (updates.logoUrl !== undefined) payload.logoUrl = updates.logoUrl;
      if (updates.authorizedSigners !== undefined) payload.authorizedSigners = updates.authorizedSigners;
      if (updates.activePrograms !== undefined) payload.activePrograms = updates.activePrograms;
      if (updates.totalIssued !== undefined) payload.totalIssued = updates.totalIssued;

      await setDoc(docRef, payload, { merge: true });
      return await institutionService.getInstitution(institutionId);
    } catch (error) {
      console.warn('Error updating institution:', error);
      return {
        ...INITIAL_INSTITUTION,
        ...updates,
      };
    }
  },

  // Seed default institution document
  seedDefaultInstitution: async (institutionId: string = DEFAULT_INSTITUTION_ID): Promise<InstitutionProfile> => {
    try {
      const docRef = doc(db, COLLECTION_NAME, institutionId);
      const data = {
        institutionName: INITIAL_INSTITUTION.name,
        institutionEmail: INITIAL_INSTITUTION.email,
        institutionId: institutionId,
        logoUrl: INITIAL_INSTITUTION.logoUrl || '',
        walletAddress: INITIAL_INSTITUTION.walletAddress,
        website: INITIAL_INSTITUTION.website,
        accreditation: INITIAL_INSTITUTION.accreditation,
        verifiedSince: INITIAL_INSTITUTION.verifiedSince,
        authorizedSigners: INITIAL_INSTITUTION.authorizedSigners,
        totalIssued: INITIAL_INSTITUTION.totalIssued,
        activePrograms: INITIAL_INSTITUTION.activePrograms,
        createdAt: new Date().toISOString(),
      };

      await setDoc(docRef, data);
      return INITIAL_INSTITUTION;
    } catch (e) {
      console.warn('Error seeding institution:', e);
      return INITIAL_INSTITUTION;
    }
  },
};
