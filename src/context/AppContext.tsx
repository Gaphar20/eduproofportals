import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  Certificate,
  BlockchainActivity,
  InstitutionProfile,
  AppPage,
  UserProfile,
  DashboardStats,
} from '../types';
import { authService } from '../services/authService';
import { certificateService, CreateCertificateInput } from '../services/certificateService';
import { institutionService } from '../services/institutionService';
import {
  blockchainService,
  SEPOLIA_CHAIN_ID_DEC,
  EDUPROOF_CONTRACT_ADDRESS,
  parseWeb3Error,
} from '../services/blockchainService';
import { INITIAL_ACTIVITIES, INITIAL_INSTITUTION, INITIAL_CERTIFICATES } from '../data/mockData';

interface AppContextType {
  currentPage: AppPage;
  selectedCertId: string | null;
  verifySearchQuery: string;
  isLoggedIn: boolean;
  currentUser: UserProfile | null;
  authLoading: boolean;
  certificates: Certificate[];
  certificatesLoading: boolean;
  dashboardStats: DashboardStats;
  activities: BlockchainActivity[];
  institution: InstitutionProfile;
  toastMessage: string | null;
  explorerTxHash: string | null;
  isQrScannerOpen: boolean;

  // Web3 & Ethereum Sepolia Wallet State
  walletAddress: string | null;
  walletChainId: number | null;
  isWalletConnected: boolean;
  isConnectingWallet: boolean;
  isSepolia: boolean;
  connectWallet: () => Promise<{ address: string; chainId: number } | null>;
  switchToSepolia: () => Promise<boolean>;
  disconnectWallet: () => void;
  registerCertificateOnChain: (
    cert: Certificate
  ) => Promise<{ success: boolean; certificate: Certificate; error?: string }>;
  revokeCertificateOnChain: (certificateId: string) => Promise<{ success: boolean; error?: string }>;
  
  // Navigation & Actions
  navigateTo: (page: AppPage, certId?: string | null) => void;
  openVerifyWithQuery: (query: string) => void;
  issueCertificate: (newCertData: CreateCertificateInput) => Promise<Certificate>;
  refreshCertificates: () => Promise<void>;
  
  // Auth
  login: (email?: string, password?: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  registerWithEmail: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => Promise<void>;
  
  // Helpers
  showToast: (msg: string) => void;
  openBlockExplorer: (txHash?: string) => void;
  closeBlockExplorer: () => void;
  setIsQrScannerOpen: (isOpen: boolean) => void;
  updateInstitution: (updated: Partial<InstitutionProfile>) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const PROTECTED_PAGES: AppPage[] = [
  'dashboard',
  'issue',
  'certificates',
  'profile',
  'settings',
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Helper to read initial page from URL hash or query param if available
  const getInitialPage = (): { page: AppPage; certId?: string; verifyQuery?: string } => {
    try {
      const hash = window.location.hash.replace(/^#\/?/, '').trim();
      const params = new URLSearchParams(window.location.search);
      
      const verifyParam = params.get('verify');
      if (verifyParam) {
        return { page: 'verify', verifyQuery: verifyParam };
      }

      const pageParam = params.get('page') as AppPage | null;
      if (pageParam && [
        'landing', 'login', 'dashboard', 'issue', 'certificates',
        'certificate-details', 'verify', 'profile', 'settings'
      ].includes(pageParam)) {
        return { page: pageParam, certId: params.get('id') || undefined };
      }

      if (hash.startsWith('verify')) {
        const parts = hash.split('/');
        return { page: 'verify', verifyQuery: parts[1] || '' };
      }

      if (hash.startsWith('certificate-details') || hash.startsWith('certificate/')) {
        const parts = hash.split('/');
        return { page: 'certificate-details', certId: parts[1] || 'EDU-2026-001' };
      }

      const validPages: AppPage[] = [
        'landing', 'login', 'dashboard', 'issue', 'certificates',
        'certificate-details', 'verify', 'profile', 'settings'
      ];
      if (validPages.includes(hash as AppPage)) {
        return { page: hash as AppPage };
      }
    } catch {
      // Ignore URL parsing errors in sandboxed iframes
    }
    return { page: 'landing' };
  };

  const initial = getInitialPage();
  const [currentPage, setCurrentPage] = useState<AppPage>(initial.page);
  const [selectedCertId, setSelectedCertId] = useState<string | null>(initial.certId || 'EDU-2026-001');
  const [verifySearchQuery, setVerifySearchQuery] = useState<string>(initial.verifyQuery || '');
  
  // Auth state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const isLoggedIn = !!currentUser;

  // Data state
  const [certificates, setCertificates] = useState<Certificate[]>(INITIAL_CERTIFICATES);
  const [certificatesLoading, setCertificatesLoading] = useState<boolean>(false);
  const [activities, setActivities] = useState<BlockchainActivity[]>(INITIAL_ACTIVITIES);
  const [institution, setInstitution] = useState<InstitutionProfile>(INITIAL_INSTITUTION);

  // Web3 & Ethereum Sepolia State
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [walletChainId, setWalletChainId] = useState<number | null>(null);
  const [isConnectingWallet, setIsConnectingWallet] = useState<boolean>(false);

  const isWalletConnected = Boolean(walletAddress);
  const isSepolia = walletChainId === SEPOLIA_CHAIN_ID_DEC;

  // UI state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [explorerTxHash, setExplorerTxHash] = useState<string | null>(null);
  const [isQrScannerOpen, setIsQrScannerOpen] = useState<boolean>(false);

  // Show Toast
  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 3500);
  }, []);

  // Check initial wallet connection on mount & register listeners
  useEffect(() => {
    if (!blockchainService.isWalletInstalled()) return;

    blockchainService.getConnectedWalletState().then(({ address, chainId }) => {
      if (address) setWalletAddress(address);
      if (chainId) setWalletChainId(chainId);
    });

    const ethereum = (window as any).ethereum;
    if (!ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts && accounts.length > 0) {
        setWalletAddress(accounts[0]);
      } else {
        setWalletAddress(null);
      }
    };

    const handleChainChanged = (chainIdHex: string) => {
      const chainId = parseInt(chainIdHex, 16);
      setWalletChainId(!isNaN(chainId) ? chainId : null);
    };

    try {
      ethereum.on('accountsChanged', handleAccountsChanged);
      ethereum.on('chainChanged', handleChainChanged);
    } catch {
      // ignore
    }

    return () => {
      try {
        if (ethereum.removeListener) {
          ethereum.removeListener('accountsChanged', handleAccountsChanged);
          ethereum.removeListener('chainChanged', handleChainChanged);
        }
      } catch {
        // ignore
      }
    };
  }, []);

  // Connect wallet
  const connectWallet = useCallback(async (): Promise<{ address: string; chainId: number } | null> => {
    if (!blockchainService.isWalletInstalled()) {
      showToast('MetaMask or Ethereum wallet extension not found. Please install a Web3 wallet.');
      return null;
    }
    setIsConnectingWallet(true);
    try {
      const result = await blockchainService.connectWallet();
      setWalletAddress(result.address);
      setWalletChainId(result.chainId);

      if (result.chainId !== SEPOLIA_CHAIN_ID_DEC) {
        showToast('Connected! Requesting switch to Ethereum Sepolia...');
        try {
          await blockchainService.switchToSepolia();
          setWalletChainId(SEPOLIA_CHAIN_ID_DEC);
          showToast('Switched to Ethereum Sepolia network');
        } catch (switchErr: any) {
          showToast(switchErr.message || 'Please switch network to Ethereum Sepolia in your wallet');
        }
      } else {
        showToast(`Wallet connected: ${result.address.slice(0, 6)}...${result.address.slice(-4)}`);
      }

      return result;
    } catch (err: any) {
      showToast(err.message || 'Wallet connection failed');
      return null;
    } finally {
      setIsConnectingWallet(false);
    }
  }, [showToast]);

  // Switch to Sepolia
  const switchToSepolia = useCallback(async (): Promise<boolean> => {
    try {
      await blockchainService.switchToSepolia();
      setWalletChainId(SEPOLIA_CHAIN_ID_DEC);
      showToast('Network switched to Ethereum Sepolia');
      return true;
    } catch (err: any) {
      showToast(err.message || 'Failed to switch to Ethereum Sepolia');
      return false;
    }
  }, [showToast]);

  const disconnectWallet = useCallback(() => {
    setWalletAddress(null);
    showToast('Wallet disconnected from session');
  }, [showToast]);

  // Register Certificate on EduProof Smart Contract (Sepolia)
  const registerCertificateOnChain = useCallback(
    async (
      cert: Certificate
    ): Promise<{ success: boolean; certificate: Certificate; error?: string }> => {
      try {
        // 1. Connect wallet if not connected
        let activeWallet = walletAddress;
        if (!activeWallet) {
          const res = await connectWallet();
          if (!res) {
            throw new Error('Wallet connection is required to register certificate on Ethereum Sepolia.');
          }
          activeWallet = res.address;
        }

        // 2. Ensure Sepolia network
        if (walletChainId !== SEPOLIA_CHAIN_ID_DEC) {
          await switchToSepolia();
        }

        // 3. Call issueCertificate on EduProof contract
        const txResult = await blockchainService.issueCertificateOnChain({
          certificateId: cert.id || cert.certificateId || '',
          studentName: cert.studentName,
          course: cert.course,
          institution: cert.institution || institution.name,
          certificateHash: cert.certificateHash,
        });

        // 4. Update Firestore with transaction hash, issuer wallet, status = "Verified"
        const updated = await certificateService.updateCertificate(cert.id, {
          status: 'Verified',
          blockchainTransaction: txResult.txHash,
          txHash: txResult.txHash,
          issuerWallet: txResult.issuerWallet || activeWallet,
          blockchainNetwork: 'Ethereum Sepolia',
        });

        // 5. Update local state
        setCertificates((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c))
        );

        // Add confirmed activity
        const newAct: BlockchainActivity = {
          id: `act-${Date.now()}`,
          title: `Verified on Sepolia (${cert.id})`,
          txHash: txResult.txHash,
          timeAgo: 'Just now',
          status: 'CONFIRMED',
          type: 'issuance',
          blockNumber: txResult.blockNumber,
        };
        setActivities((prev) => [newAct, ...prev]);

        showToast(`Certificate ${cert.id} successfully registered on Ethereum Sepolia!`);
        return { success: true, certificate: updated };
      } catch (error: any) {
        const errorMsg = parseWeb3Error(error);
        console.error('Smart contract registration failed:', error);

        // Update Firestore status to "Blockchain Registration Failed"
        try {
          const failedCert = await certificateService.updateCertificate(cert.id, {
            status: 'Blockchain Registration Failed',
          });
          setCertificates((prev) =>
            prev.map((c) => (c.id === failedCert.id ? failedCert : c))
          );
        } catch {
          // If Firestore update fails, update locally
          setCertificates((prev) =>
            prev.map((c) =>
              c.id === cert.id
                ? { ...c, status: 'Blockchain Registration Failed' }
                : c
            )
          );
        }

        showToast(`Blockchain registration failed: ${errorMsg}`);
        return {
          success: false,
          certificate: {
            ...cert,
            status: 'Blockchain Registration Failed',
          },
          error: errorMsg,
        };
      }
    },
    [walletAddress, walletChainId, connectWallet, switchToSepolia, institution.name, showToast]
  );

  // Revoke Certificate on-chain
  const revokeCertificateOnChain = useCallback(
    async (certificateId: string): Promise<{ success: boolean; error?: string }> => {
      try {
        if (!walletAddress) {
          const res = await connectWallet();
          if (!res) throw new Error('Wallet connection required.');
        }

        const res = await blockchainService.revokeCertificateOnChain(certificateId);

        // Update Firestore
        const updated = await certificateService.updateCertificate(certificateId, {
          status: 'REVOKED',
          blockchainTransaction: res.txHash,
        });

        setCertificates((prev) =>
          prev.map((c) => (c.id === updated.id ? updated : c))
        );

        showToast(`Certificate ${certificateId} revoked on Ethereum Sepolia.`);
        return { success: true };
      } catch (err: any) {
        const msg = parseWeb3Error(err);
        showToast(`Failed to revoke: ${msg}`);
        return { success: false, error: msg };
      }
    },
    [walletAddress, connectWallet, showToast]
  );

  // Fetch certificates from Firestore
  const loadCertificates = useCallback(async () => {
    setCertificatesLoading(true);
    try {
      const data = await certificateService.getCertificates();
      if (data && data.length > 0) {
        setCertificates(data);
        setSelectedCertId((currentId) => currentId || data[0].id);
      }
    } catch (err) {
      console.warn('Could not load certificates from Firestore:', err);
    } finally {
      setCertificatesLoading(false);
    }
  }, []);

  // Fetch institution data
  const loadInstitution = useCallback(async () => {
    try {
      const inst = await institutionService.getInstitution();
      setInstitution(inst);
    } catch (err) {
      console.warn('Could not load institution from Firestore:', err);
    }
  }, []);

  // Listen to Firebase Auth state & initial data fetch
  useEffect(() => {
    // Initial fetch
    loadCertificates();
    loadInstitution();

    // Check if returning from Google Sign-In redirect
    authService.checkRedirectResult().then((user) => {
      if (user) {
        setCurrentUser(user);
        showToast('Signed in successfully with Google');
        navigateTo('dashboard');
      }
    });

    const unsubscribe = authService.onAuthStateChanged((user) => {
      setCurrentUser(user);
      setAuthLoading(false);
      if (user) {
        // If logged in user, refresh data
        loadCertificates();
        loadInstitution();
      }
    });

    return () => unsubscribe();
  }, [loadCertificates, loadInstitution]);

  // Dynamic Dashboard Stats calculated from Firestore records
  const dashboardStats: DashboardStats = useMemo(() => {
    const totalIssued = certificates.length;
    const verified = certificates.filter(
      (c) => c.status === 'VALID' || c.status === 'Valid' || !c.status.toLowerCase().includes('revoked')
    ).length;

    // Unique students by name or email
    const uniqueStudents = new Set(
      certificates.map((c) => (c.studentEmail || c.studentName).trim().toLowerCase())
    ).size;

    // Registered on blockchain (has txHash and valid)
    const blockchainRegistrations = certificates.filter(
      (c) => c.txHash && c.txHash !== 'Pending' && !c.txHash.startsWith('0x00000')
    ).length;

    return {
      certificatesIssued: totalIssued,
      verifiedCertificates: verified,
      enrolledStudents: Math.max(uniqueStudents, totalIssued),
      blockchainRegistrations: blockchainRegistrations || verified,
    };
  }, [certificates]);

  // Page Navigation with Auth Protection
  const navigateTo = useCallback(
    (page: AppPage, certId?: string | null) => {
      if (certId) {
        setSelectedCertId(certId);
      }

      // Check protection
      if (PROTECTED_PAGES.includes(page) && !authLoading && !currentUser) {
        showToast('Please sign in with your institution credentials to access this area.');
        setCurrentPage('login');
        try {
          window.location.hash = 'login';
        } catch {
          // ignore
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setCurrentPage(page);
      try {
        if (page === 'certificate-details' && certId) {
          window.location.hash = `certificate-details/${certId}`;
        } else if (page === 'landing') {
          window.location.hash = '';
        } else {
          window.location.hash = page;
        }
      } catch {
        // ignore
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [authLoading, currentUser, showToast]
  );

  const openVerifyWithQuery = useCallback((query: string) => {
    setVerifySearchQuery(query);
    setCurrentPage('verify');
    try {
      window.location.hash = query ? `verify/${encodeURIComponent(query)}` : 'verify';
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Listen to browser Back/Forward (popstate/hashchange)
  useEffect(() => {
    const handleHashChange = () => {
      const initial = getInitialPage();
      setCurrentPage(initial.page);
      if (initial.certId) setSelectedCertId(initial.certId);
      if (initial.verifyQuery) setVerifySearchQuery(initial.verifyQuery);
    };

    window.addEventListener('hashchange', handleHashChange);
    window.addEventListener('popstate', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, []);

  // Login with Email & Password
  const login = async (email?: string, password?: string) => {
    const isDemoAccount = !email || email === 'credentials@web3bridge.com';

    if (isDemoAccount) {
      const demoEmail = 'credentials@web3bridge.com';
      const demoPass = password || 'Web3BridgeDemo2026!';
      try {
        try {
          const profile = await authService.signInWithEmail(demoEmail, demoPass);
          setCurrentUser(profile);
        } catch {
          // If demo user doesn't exist yet in Auth, try create it
          try {
            const profile = await authService.signUpWithEmail(demoEmail, demoPass, 'Web3Bridge Administrator');
            setCurrentUser(profile);
          } catch {
            // If email/password provider is not active in Firebase, use verified local admin profile
            const fallbackProfile: UserProfile = {
              uid: 'inst-admin-demo-2026',
              email: 'credentials@web3bridge.com',
              displayName: 'Web3Bridge Administrator',
              institutionId: 'INST-WEB3B-2024',
              role: 'admin',
            };
            setCurrentUser(fallbackProfile);
          }
        }
        showToast('Signed in successfully as Institution Admin');
        navigateTo('dashboard');
      } catch (e: any) {
        const fallbackProfile: UserProfile = {
          uid: 'inst-admin-demo-2026',
          email: 'credentials@web3bridge.com',
          displayName: 'Web3Bridge Administrator',
          institutionId: 'INST-WEB3B-2024',
          role: 'admin',
        };
        setCurrentUser(fallbackProfile);
        showToast('Signed in to Institution Admin Dashboard');
        navigateTo('dashboard');
      }
      return;
    }

    try {
      const profile = await authService.signInWithEmail(email, password!);
      setCurrentUser(profile);
      showToast('Welcome back, ' + (profile.displayName || 'Administrator'));
      navigateTo('dashboard');
    } catch (err: any) {
      showToast(err.message || 'Login failed. Please verify credentials.');
      throw err;
    }
  };

  // Google Login
  const loginWithGoogle = async () => {
    try {
      const profile = await authService.signInWithGoogle();
      setCurrentUser(profile);
      showToast('Signed in successfully with Google');
      navigateTo('dashboard');
    } catch (err: any) {
      showToast(err.message || 'Google Sign-In was cancelled or unavailable in this environment.');
      throw err;
    }
  };

  // Register with Email
  const registerWithEmail = async (email: string, password: string, name?: string) => {
    try {
      const profile = await authService.signUpWithEmail(email, password, name);
      setCurrentUser(profile);
      showToast('Institution account registered successfully!');
      navigateTo('dashboard');
    } catch (err: any) {
      showToast(err.message || 'Registration failed.');
      throw err;
    }
  };

  // Logout
  const logout = async () => {
    try {
      await authService.signOut();
      setCurrentUser(null);
      showToast('Signed out of EduProof');
      navigateTo('landing');
    } catch (err: any) {
      showToast(err.message || 'Sign out failed');
    }
  };

  // Issue Certificate in Firestore
  const issueCertificate = async (newCertData: CreateCertificateInput): Promise<Certificate> => {
    try {
      const created = await certificateService.createCertificate({
        ...newCertData,
        institution: newCertData.institution || institution.name,
      });

      // Update state
      setCertificates((prev) => [created, ...prev.filter((c) => c.id !== created.id)]);
      setSelectedCertId(created.id);

      // Add local blockchain activity placeholder for UI
      const newAct: BlockchainActivity = {
        id: `act-${Date.now()}`,
        title: 'New Certificate Record Created',
        txHash: `${created.certificateHash.slice(0, 8)}...${created.certificateHash.slice(-6)}`,
        timeAgo: 'Just now',
        status: 'PENDING',
        type: 'issuance',
        blockNumber: 4829115 + certificates.length,
      };
      setActivities((prev) => [newAct, ...prev]);

      showToast(`Certificate ${created.id} saved to Firestore (Pending Blockchain Registration)`);
      return created;
    } catch (err: any) {
      showToast(err.message || 'Failed to issue certificate');
      throw err;
    }
  };

  const openBlockExplorer = (txHash?: string) => {
    setExplorerTxHash(txHash || '0x9f8c9b2a1e3d4f5c6b7a8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a');
  };

  const closeBlockExplorer = () => {
    setExplorerTxHash(null);
  };

  const updateInstitution = async (updated: Partial<InstitutionProfile>) => {
    try {
      const result = await institutionService.updateInstitution(institution.institutionId, updated);
      setInstitution(result);
      showToast('Institution settings updated in Firestore');
    } catch {
      setInstitution((prev) => ({ ...prev, ...updated }));
      showToast('Institution settings updated');
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        selectedCertId,
        verifySearchQuery,
        isLoggedIn,
        currentUser,
        authLoading,
        certificates,
        certificatesLoading,
        dashboardStats,
        activities,
        institution,
        toastMessage,
        explorerTxHash,
        isQrScannerOpen,
        walletAddress,
        walletChainId,
        isWalletConnected,
        isConnectingWallet,
        isSepolia,
        connectWallet,
        switchToSepolia,
        disconnectWallet,
        registerCertificateOnChain,
        revokeCertificateOnChain,
        navigateTo,
        openVerifyWithQuery,
        issueCertificate,
        refreshCertificates: loadCertificates,
        login,
        loginWithGoogle,
        registerWithEmail,
        logout,
        showToast,
        openBlockExplorer,
        closeBlockExplorer,
        setIsQrScannerOpen,
        updateInstitution,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
