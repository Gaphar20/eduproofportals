import { ethers, BrowserProvider, Contract, JsonRpcProvider } from 'ethers';

// Ethereum Sepolia Configuration
export const SEPOLIA_CHAIN_ID_DEC = 11155111;
export const SEPOLIA_CHAIN_ID_HEX = '0xaa36a7';
export const EDUPROOF_CONTRACT_ADDRESS = '0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687';

// Public Sepolia RPC endpoints for read-only contract verification
const PUBLIC_SEPOLIA_RPCS = [
  'https://ethereum-sepolia-rpc.publicnode.com',
  'https://rpc.sepolia.org',
  'https://sepolia.drpc.org',
  'https://1rpc.io/sepolia',
];

// EduProof Smart Contract ABI
export const EDUPROOF_ABI = [
  // issueCertificate
  {
    inputs: [
      { internalType: 'string', name: 'certificateId', type: 'string' },
      { internalType: 'string', name: 'studentName', type: 'string' },
      { internalType: 'string', name: 'course', type: 'string' },
      { internalType: 'string', name: 'institution', type: 'string' },
      { internalType: 'string', name: 'certificateHash', type: 'string' },
    ],
    name: 'issueCertificate',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // verifyCertificate
  {
    inputs: [{ internalType: 'string', name: 'certificateId', type: 'string' }],
    name: 'verifyCertificate',
    outputs: [
      { internalType: 'string', name: 'studentName', type: 'string' },
      { internalType: 'string', name: 'course', type: 'string' },
      { internalType: 'string', name: 'institution', type: 'string' },
      { internalType: 'string', name: 'certificateHash', type: 'string' },
      { internalType: 'uint256', name: 'issueDate', type: 'uint256' },
      { internalType: 'bool', name: 'isValid', type: 'bool' },
      { internalType: 'address', name: 'issuer', type: 'address' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  // revokeCertificate
  {
    inputs: [{ internalType: 'string', name: 'certificateId', type: 'string' }],
    name: 'revokeCertificate',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  // certificates mapping getter
  {
    inputs: [{ internalType: 'string', name: '', type: 'string' }],
    name: 'certificates',
    outputs: [
      { internalType: 'string', name: 'certificateId', type: 'string' },
      { internalType: 'string', name: 'studentName', type: 'string' },
      { internalType: 'string', name: 'course', type: 'string' },
      { internalType: 'string', name: 'institution', type: 'string' },
      { internalType: 'string', name: 'certificateHash', type: 'string' },
      { internalType: 'uint256', name: 'issueDate', type: 'uint256' },
      { internalType: 'bool', name: 'isValid', type: 'bool' },
      { internalType: 'address', name: 'issuer', type: 'address' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  chainId: number | null;
  isSepolia: boolean;
  isConnecting: boolean;
  error: string | null;
}

export interface OnChainCertificate {
  exists: boolean;
  isValid: boolean;
  studentName?: string;
  course?: string;
  institution?: string;
  certificateHash?: string;
  issueDateTimestamp?: number;
  issueDateFormatted?: string;
  issuerWallet?: string;
  rawResponse?: any;
}

// Convert user-friendly error messages from web3 exceptions
export function parseWeb3Error(error: any): string {
  if (!error) return 'Unknown blockchain error occurred';

  const errString = (error.message || error.toString() || '').toLowerCase();
  const errCode = error.code;

  if (errCode === 4001 || errString.includes('user rejected') || errString.includes('user denied')) {
    return 'Transaction was cancelled by the user in the wallet.';
  }
  if (errCode === -32002 || errString.includes('already pending')) {
    return 'A wallet request is already pending. Please open your wallet extension to approve.';
  }
  if (errString.includes('insufficient funds') || errString.includes('gas required exceeds')) {
    return 'Insufficient Sepolia ETH in your wallet to pay for gas fees.';
  }
  if (errString.includes('network') || errString.includes('chain')) {
    return 'Please switch your wallet network to Ethereum Sepolia.';
  }
  if (errString.includes('already exists') || errString.includes('already issued')) {
    return 'This Certificate ID is already registered on the EduProof smart contract.';
  }
  if (errString.includes('not authorized') || errString.includes('only issuer') || errString.includes('only owner')) {
    return 'Your wallet is not authorized to perform this contract action.';
  }
  if (error.reason) {
    return `Smart contract error: ${error.reason}`;
  }

  return error.message || 'Smart contract transaction failed.';
}

export const blockchainService = {
  // Check if Web3 browser wallet (e.g. MetaMask, Coinbase Wallet, etc.) is installed
  isWalletInstalled: (): boolean => {
    return typeof window !== 'undefined' && Boolean((window as any).ethereum);
  },

  // Get current connected accounts and chainId without prompting
  getConnectedWalletState: async (): Promise<{ address: string | null; chainId: number | null }> => {
    if (!blockchainService.isWalletInstalled()) {
      return { address: null, chainId: null };
    }

    try {
      const ethereum = (window as any).ethereum;
      const accounts: string[] = await ethereum.request({ method: 'eth_accounts' });
      const chainIdHex: string = await ethereum.request({ method: 'eth_chainId' });
      const chainId = parseInt(chainIdHex, 16);

      return {
        address: accounts && accounts.length > 0 ? accounts[0] : null,
        chainId: !isNaN(chainId) ? chainId : null,
      };
    } catch {
      return { address: null, chainId: null };
    }
  },

  // Connect browser wallet
  connectWallet: async (): Promise<{ address: string; chainId: number }> => {
    if (!blockchainService.isWalletInstalled()) {
      throw new Error(
        'No Web3 wallet detected. Please install MetaMask or another Ethereum browser extension.'
      );
    }

    try {
      const ethereum = (window as any).ethereum;
      const accounts: string[] = await ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts selected. Please select an account in your wallet.');
      }

      const chainIdHex: string = await ethereum.request({ method: 'eth_chainId' });
      const chainId = parseInt(chainIdHex, 16);

      return {
        address: accounts[0],
        chainId,
      };
    } catch (err: any) {
      throw new Error(parseWeb3Error(err));
    }
  },

  // Switch or Add Ethereum Sepolia Network
  switchToSepolia: async (): Promise<boolean> => {
    if (!blockchainService.isWalletInstalled()) {
      throw new Error('No Web3 wallet detected.');
    }

    const ethereum = (window as any).ethereum;

    try {
      await ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
      });
      return true;
    } catch (switchError: any) {
      // Error code 4902 indicates that the chain has not been added to the wallet
      if (switchError.code === 4902 || switchError.data?.originalError?.code === 4902) {
        try {
          await ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: SEPOLIA_CHAIN_ID_HEX,
                chainName: 'Ethereum Sepolia Testnet',
                nativeCurrency: {
                  name: 'Sepolia Ether',
                  symbol: 'SEP',
                  decimals: 18,
                },
                rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com', 'https://rpc.sepolia.org'],
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          });
          return true;
        } catch (addError: any) {
          throw new Error(`Failed to add Ethereum Sepolia network: ${parseWeb3Error(addError)}`);
        }
      }
      throw new Error(parseWeb3Error(switchError));
    }
  },

  // Issue Certificate on-chain via deployed EduProof contract
  issueCertificateOnChain: async (cert: {
    certificateId: string;
    studentName: string;
    course: string;
    institution: string;
    certificateHash: string;
  }): Promise<{
    txHash: string;
    blockNumber?: number;
    issuerWallet: string;
    network: string;
  }> => {
    if (!blockchainService.isWalletInstalled()) {
      throw new Error('Please install a browser wallet (e.g. MetaMask) to sign this blockchain transaction.');
    }

    const ethereum = (window as any).ethereum;

    // 1. Ensure connected
    const accounts: string[] = await ethereum.request({ method: 'eth_requestAccounts' });
    if (!accounts || accounts.length === 0) {
      throw new Error('Wallet connection required to issue certificates on Ethereum.');
    }
    const issuerWallet = accounts[0];

    // 2. Ensure Sepolia network
    const chainIdHex: string = await ethereum.request({ method: 'eth_chainId' });
    if (parseInt(chainIdHex, 16) !== SEPOLIA_CHAIN_ID_DEC) {
      await blockchainService.switchToSepolia();
    }

    try {
      const provider = new BrowserProvider(ethereum);
      const signer = await provider.getSigner();

      const contract = new Contract(EDUPROOF_CONTRACT_ADDRESS, EDUPROOF_ABI, signer);

      // Call issueCertificate(certificateId, studentName, course, institution, certificateHash)
      const tx = await contract.issueCertificate(
        cert.certificateId,
        cert.studentName,
        cert.course,
        cert.institution,
        cert.certificateHash
      );

      // Wait for 1 confirmation
      const receipt = await tx.wait(1);

      return {
        txHash: tx.hash || receipt.hash,
        blockNumber: receipt?.blockNumber,
        issuerWallet,
        network: 'Ethereum Sepolia',
      };
    } catch (err: any) {
      console.error('Smart contract issueCertificate error:', err);
      throw new Error(parseWeb3Error(err));
    }
  },

  // Read-only smart contract verification on Sepolia (works with or without wallet)
  verifyCertificateOnChain: async (certificateId: string): Promise<OnChainCertificate> => {
    const cleanedId = certificateId.trim();
    if (!cleanedId) {
      return { exists: false, isValid: false };
    }

    // Try providers in order (Browser provider if available on Sepolia, else public RPC fallbacks)
    let provider: ethers.Provider | null = null;

    if (blockchainService.isWalletInstalled()) {
      try {
        const browserProvider = new BrowserProvider((window as any).ethereum);
        const network = await browserProvider.getNetwork();
        if (Number(network.chainId) === SEPOLIA_CHAIN_ID_DEC) {
          provider = browserProvider;
        }
      } catch {
        // Fallback to public RPC
      }
    }

    if (!provider) {
      for (const rpc of PUBLIC_SEPOLIA_RPCS) {
        try {
          const jsonRpc = new JsonRpcProvider(rpc);
          // Ping block number
          await jsonRpc.getBlockNumber();
          provider = jsonRpc;
          break;
        } catch {
          // Try next RPC
        }
      }
    }

    if (!provider) {
      // Default fallback
      provider = new JsonRpcProvider(PUBLIC_SEPOLIA_RPCS[0]);
    }

    try {
      const contract = new Contract(EDUPROOF_CONTRACT_ADDRESS, EDUPROOF_ABI, provider);

      // Call verifyCertificate(certificateId)
      let studentName = '';
      let course = '';
      let institution = '';
      let certificateHash = '';
      let issueDateNum = 0;
      let isValid = false;
      let issuer = '';

      try {
        const res = await contract.verifyCertificate(cleanedId);
        if (res) {
          studentName = res.studentName ?? res[0] ?? '';
          course = res.course ?? res[1] ?? '';
          institution = res.institution ?? res[2] ?? '';
          certificateHash = res.certificateHash ?? res[3] ?? '';
          issueDateNum = Number(res.issueDate ?? res[4] ?? 0);
          isValid = Boolean(res.isValid ?? res[5] ?? false);
          issuer = res.issuer ?? res[6] ?? '';
        }
      } catch (verifyCallErr) {
        // Fallback to reading mapping certificates(certificateId)
        try {
          const resMap = await contract.certificates(cleanedId);
          if (resMap) {
            studentName = resMap.studentName ?? resMap[1] ?? '';
            course = resMap.course ?? resMap[2] ?? '';
            institution = resMap.institution ?? resMap[3] ?? '';
            certificateHash = resMap.certificateHash ?? resMap[4] ?? '';
            issueDateNum = Number(resMap.issueDate ?? resMap[5] ?? 0);
            isValid = Boolean(resMap.isValid ?? resMap[6] ?? false);
            issuer = resMap.issuer ?? resMap[7] ?? '';
          }
        } catch (mapErr) {
          console.warn('Could not read mapping or verify function:', mapErr);
        }
      }

      const exists = Boolean(
        (certificateHash && certificateHash !== '' && certificateHash !== '0x' && !certificateHash.startsWith('0x0000000000000000000000000000000000000000000000000000000000000000')) ||
        (studentName && studentName.length > 0) ||
        (issuer && issuer !== ethers.ZeroAddress)
      );

      let formattedDate: string | undefined = undefined;
      if (issueDateNum > 0) {
        try {
          const dateObj = new Date(issueDateNum * 1000);
          formattedDate = dateObj.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          });
        } catch {
          // ignore
        }
      }

      return {
        exists,
        isValid: exists && isValid,
        studentName,
        course,
        institution,
        certificateHash,
        issueDateTimestamp: issueDateNum,
        issueDateFormatted: formattedDate,
        issuerWallet: issuer && issuer !== ethers.ZeroAddress ? issuer : undefined,
      };
    } catch (error: any) {
      console.warn('On-chain verification query error:', error);
      return {
        exists: false,
        isValid: false,
      };
    }
  },

  // Revoke Certificate on-chain
  revokeCertificateOnChain: async (certificateId: string): Promise<{ txHash: string }> => {
    if (!blockchainService.isWalletInstalled()) {
      throw new Error('Please connect your institution wallet to revoke this certificate on-chain.');
    }

    const ethereum = (window as any).ethereum;
    const accounts: string[] = await ethereum.request({ method: 'eth_requestAccounts' });
    if (!accounts || accounts.length === 0) {
      throw new Error('Wallet connection required.');
    }

    const chainIdHex: string = await ethereum.request({ method: 'eth_chainId' });
    if (parseInt(chainIdHex, 16) !== SEPOLIA_CHAIN_ID_DEC) {
      await blockchainService.switchToSepolia();
    }

    try {
      const provider = new BrowserProvider(ethereum);
      const signer = await provider.getSigner();
      const contract = new Contract(EDUPROOF_CONTRACT_ADDRESS, EDUPROOF_ABI, signer);

      const tx = await contract.revokeCertificate(certificateId);
      await tx.wait(1);

      return { txHash: tx.hash };
    } catch (err: any) {
      console.error('Smart contract revokeCertificate error:', err);
      throw new Error(parseWeb3Error(err));
    }
  },
};
