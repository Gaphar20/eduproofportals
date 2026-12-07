import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { storage, db } from './firebase';

export const storageService = {
  /**
   * Upload a certificate document/PDF/image to Firebase Storage
   * @param file The File or Blob to upload
   * @param certificateId The certificate identifier e.g. EDU-2026-001
   * @returns The public download URL of the uploaded asset
   */
  uploadCertificateFile: async (file: File | Blob, certificateId: string): Promise<string> => {
    try {
      const fileName = file instanceof File ? file.name : `certificate_${certificateId}.pdf`;
      const cleanCertId = certificateId.replace(/[^a-zA-Z0-9-_]/g, '_');
      const storageRef = ref(storage, `certificates/${cleanCertId}/${Date.now()}_${fileName}`);

      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);

      // Update corresponding Firestore certificate doc if it exists
      try {
        const certDocRef = doc(db, 'certificates', certificateId);
        await updateDoc(certDocRef, {
          fileUrl: downloadURL,
          updatedAt: serverTimestamp(),
        });
      } catch {
        // Document might be in progress of creation, ignore
      }

      return downloadURL;
    } catch (error: any) {
      console.warn('Firebase Storage upload error:', error);
      throw new Error(
        error.message ? `Storage error: ${error.message}` : 'Failed to upload certificate file.'
      );
    }
  },
};
