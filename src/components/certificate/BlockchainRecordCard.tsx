import React, { useState } from 'react';
import { Certificate } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  Link2,
  Copy,
  ExternalLink,
  ShieldCheck,
  Check,
  Clock,
  AlertCircle,
  RotateCcw,
  ShieldAlert,
  Trash2,
  RefreshCw,
} from 'lucide-react';

interface BlockchainRecordCardProps {
  certificate: Certificate;
}

export const BlockchainRecordCard: React.FC<BlockchainRecordCardProps> = ({ certificate }) => {
  const {
    openBlockExplorer,
    showToast,
    registerCertificateOnChain,
    revokeCertificateOnChain,
    walletAddress,
    isWalletConnected,
  } = useApp();
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    showToast(`Copied ${label} to clipboard`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const isVerified =
    (certificate.status === 'Verified' || certificate.status === 'VALID') &&
    certificate.txHash &&
    certificate.txHash !== 'Pending';

  const isRevoked =
    certificate.status === 'Revoked' || certificate.status === 'REVOKED';

  const handleRegisterOnChain = async () => {
    setIsProcessing(true);
    setActionError(null);
    try {
      const res = await registerCertificateOnChain(certificate);
      if (res.success) {
        showToast('Certificate successfully registered on Ethereum Sepolia!');
      } else {
        setActionError(res.error || 'Failed to confirm transaction on Sepolia.');
      }
    } catch (err: any) {
      setActionError(err.message || 'Smart contract execution failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmRevoke = async () => {
    setIsProcessing(true);
    setActionError(null);
    try {
      const res = await revokeCertificateOnChain(certificate.id);
      if (res.success) {
        showToast('Certificate successfully revoked on Ethereum Sepolia and Firestore!');
        setShowRevokeModal(false);
      } else {
        setActionError(res.error || 'Failed to revoke certificate on Sepolia.');
      }
    } catch (err: any) {
      setActionError(err.message || 'Revocation failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white border border-[#c3c6d7] rounded-xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#c3c6d7] bg-[#eff4ff] flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-wider text-[#0b1c30] flex items-center gap-2">
          <Link2 className="w-4 h-4 text-[#004ac6]" />
          Smart Contract Record
        </h4>
        <span
          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded ${
            isVerified
              ? 'bg-[#dcfce7] text-[#166534]'
              : isRevoked
              ? 'bg-[#fee2e2] text-[#991b1b]'
              : 'bg-[#fef3c7] text-[#b45309]'
          }`}
        >
          {isVerified ? 'Ethereum Sepolia Live' : isRevoked ? 'Revoked On-Chain' : 'Pending Sepolia Sync'}
        </span>
      </div>

      {actionError && (
        <div className="p-3 bg-[#fef2f2] border-b border-[#fecaca] text-xs text-[#b91c1c] flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Smart Contract Info */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-[#434655] uppercase tracking-wider">
              EduProof Contract
            </span>
            <button
              onClick={() => copyToClipboard('0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687', 'Contract Address')}
              className="text-[11px] text-[#004ac6] hover:underline flex items-center gap-1 font-medium"
            >
              {copiedField === 'Contract Address' ? <Check className="w-3 h-3 text-[#16a34a]" /> : <Copy className="w-3 h-3" />}
              <span>{copiedField === 'Contract Address' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="bg-[#f8f9ff] p-2.5 rounded-lg border border-[#c3c6d7]/70 font-mono text-xs text-[#0b1c30] break-all select-all flex items-center justify-between">
            <span className="truncate">0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687</span>
            <button
              onClick={() => openBlockExplorer('0x06617a2b64C19Fe99635BB86d8A8E85EF2d4a687')}
              className="text-[#004ac6] ml-2 shrink-0 hover:underline"
              title="Inspect on Etherscan"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Network */}
        <div>
          <span className="block text-xs font-semibold text-[#434655] uppercase tracking-wider mb-1">
            Network Consensus
          </span>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#16a34a] animate-pulse"></span>
            <span className="text-sm font-semibold text-[#0b1c30]">Ethereum Sepolia</span>
            <span className="text-[10px] text-[#737686]">(Chain ID: 11155111)</span>
          </div>
        </div>

        {/* Certificate Hash */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-[#434655] uppercase tracking-wider">
              Certificate Hash (SHA-256 Digest)
            </span>
            <button
              onClick={() => copyToClipboard(certificate.certificateHash, 'Certificate Hash')}
              className="text-[11px] text-[#004ac6] hover:underline flex items-center gap-1 font-medium"
            >
              {copiedField === 'Certificate Hash' ? <Check className="w-3 h-3 text-[#16a34a]" /> : <Copy className="w-3 h-3" />}
              <span>{copiedField === 'Certificate Hash' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <div className="bg-[#f8f9ff] p-2.5 rounded-lg border border-[#c3c6d7]/70 font-mono text-xs text-[#0b1c30] break-all select-all">
            {certificate.certificateHash}
          </div>
        </div>

        {/* Transaction Hash */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-[#434655] uppercase tracking-wider">
              Transaction Hash
            </span>
            {certificate.txHash && certificate.txHash !== 'Pending' && (
              <button
                onClick={() => copyToClipboard(certificate.txHash, 'Transaction')}
                className="text-[11px] text-[#004ac6] hover:underline flex items-center gap-1 font-medium"
              >
                {copiedField === 'Transaction' ? <Check className="w-3 h-3 text-[#16a34a]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedField === 'Transaction' ? 'Copied' : 'Copy'}</span>
              </button>
            )}
          </div>
          <div className="bg-[#f8f9ff] p-2.5 rounded-lg border border-[#c3c6d7]/70 font-mono text-xs text-[#0b1c30] break-all select-all flex items-center justify-between">
            <span className="truncate">
              {certificate.txHash && certificate.txHash !== 'Pending' ? certificate.txHash : 'Not registered on-chain yet'}
            </span>
            {certificate.txHash && certificate.txHash !== 'Pending' && (
              <button
                onClick={() => openBlockExplorer(certificate.txHash)}
                className="text-[#004ac6] ml-2 shrink-0 hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Issuer Wallet */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-[#434655] uppercase tracking-wider">
              Issuer Wallet Address
            </span>
            {certificate.issuerWallet && (
              <button
                onClick={() => copyToClipboard(certificate.issuerWallet || '', 'Issuer Wallet')}
                className="text-[11px] text-[#004ac6] hover:underline flex items-center gap-1 font-medium"
              >
                {copiedField === 'Issuer Wallet' ? <Check className="w-3 h-3 text-[#16a34a]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedField === 'Issuer Wallet' ? 'Copied' : 'Copy'}</span>
              </button>
            )}
          </div>
          <div className="bg-[#f8f9ff] p-2.5 rounded-lg border border-[#c3c6d7]/70 font-mono text-xs text-[#0b1c30] break-all select-all">
            {certificate.issuerWallet || walletAddress || 'Pending signature'}
          </div>
        </div>

        {/* Actions based on status */}
        <div className="pt-3 border-t border-[#c3c6d7]/50 space-y-2">
          {!isVerified && !isRevoked ? (
            <button
              onClick={handleRegisterOnChain}
              disabled={isProcessing}
              className="w-full py-2.5 px-4 rounded-lg bg-[#004ac6] hover:bg-[#003ea8] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-75"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
              <span>{isProcessing ? 'Confirming on Sepolia...' : 'Register on Ethereum Sepolia'}</span>
            </button>
          ) : isVerified ? (
            <div className="flex gap-2">
              <button
                onClick={() => openBlockExplorer(certificate.txHash)}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#eff4ff] hover:bg-[#dbe1ff] text-[#004ac6] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                <span>View on Sepolia Explorer</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setShowRevokeModal(true)}
                className="py-2.5 px-3 rounded-lg bg-[#fef2f2] hover:bg-[#fee2e2] text-[#dc2626] border border-[#fecaca] text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                title="Revoke Certificate On-Chain"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Revoke</span>
              </button>
            </div>
          ) : (
            <div className="p-3 bg-[#fee2e2] text-[#991b1b] rounded-lg text-xs font-semibold text-center">
              This certificate has been revoked on Ethereum Sepolia and marked invalid.
            </div>
          )}
        </div>
      </div>

      {/* Revocation Confirmation Modal */}
      {showRevokeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl border border-[#c3c6d7] max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#fee2e2] text-[#dc2626] flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold text-[#0b1c30]">Revoke Certificate?</h3>
              <p className="text-xs text-[#434655] mt-1">
                This will invoke <code>revokeCertificate({certificate.id})</code> on the EduProof smart contract and update Firestore. This action is immutable on the blockchain.
              </p>
            </div>

            <div className="bg-[#f8f9ff] p-3 rounded-xl border border-[#c3c6d7] text-xs font-mono space-y-1">
              <div className="flex justify-between">
                <span className="text-[#737686]">ID:</span>
                <span className="font-bold text-[#004ac6]">{certificate.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#737686]">Recipient:</span>
                <span className="text-[#0b1c30]">{certificate.studentName}</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowRevokeModal(false)}
                disabled={isProcessing}
                className="flex-1 py-2.5 rounded-xl border border-[#c3c6d7] text-xs font-bold uppercase tracking-wider text-[#434655] hover:bg-[#f8f9ff]"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRevoke}
                disabled={isProcessing}
                className="flex-1 py-2.5 rounded-xl bg-[#dc2626] hover:bg-[#b91c1c] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2"
              >
                {isProcessing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>{isProcessing ? 'Revoking on Sepolia...' : 'Confirm Revoke'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
