import React from 'react';
import { useApp } from '../../context/AppContext';
import { X, ExternalLink, ShieldCheck, CheckCircle2, Copy, Check, Blocks, ArrowRight } from 'lucide-react';

export const BlockExplorerModal: React.FC = () => {
  const { explorerTxHash, closeBlockExplorer, certificates, showToast } = useApp();
  const [copied, setCopied] = React.useState(false);

  if (!explorerTxHash) return null;

  // Find certificate corresponding to txHash if available
  const cert = certificates.find((c) => c.txHash === explorerTxHash || explorerTxHash.includes(c.id));

  const copyHash = () => {
    navigator.clipboard.writeText(explorerTxHash);
    setCopied(true);
    showToast('Transaction hash copied');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-[#c3c6d7] max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#c3c6d7] bg-[#eff4ff] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#004ac6] flex items-center justify-center text-white">
              <Blocks className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#0b1c30]">EduProof Testnet Explorer</h3>
              <p className="text-[11px] text-[#434655]">Ethereum Testnet • Sepolia Consensus</p>
            </div>
          </div>
          <button
            onClick={closeBlockExplorer}
            className="p-1.5 text-[#737686] hover:text-[#0b1c30] hover:bg-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Status banner */}
          <div className="bg-[#dcfce7] border border-[#bbf7d0] rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-full bg-[#16a34a] text-white flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-[#166534] text-sm">Transaction Confirmed</p>
                <p className="text-[#166534] text-[11px]">12 Block Confirmations • Gas: 21,000 wei</p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-[#166534] bg-white px-2.5 py-1 rounded-full border border-[#bbf7d0]">
              Success (0x1)
            </span>
          </div>

          {/* Details Table */}
          <div className="border border-[#c3c6d7] rounded-xl overflow-hidden divide-y divide-[#c3c6d7]/60">
            <div className="p-3.5 bg-[#f8f9ff] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-[#434655] font-semibold w-36 uppercase tracking-wider text-[11px]">Tx Hash</span>
              <div className="font-mono text-[#0b1c30] flex items-center gap-2 flex-1 justify-end">
                <span className="truncate max-w-xs">{explorerTxHash}</span>
                <button onClick={copyHash} className="text-[#004ac6] hover:underline p-1">
                  {copied ? <Check className="w-3.5 h-3.5 text-[#16a34a]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-[#434655] font-semibold w-36 uppercase tracking-wider text-[11px]">Timestamp</span>
              <span className="text-[#0b1c30] font-medium">Aug 26, 2026 07:15:22 UTC (15 mins ago)</span>
            </div>

            <div className="p-3.5 bg-[#f8f9ff] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-[#434655] font-semibold w-36 uppercase tracking-wider text-[11px]">Contract Method</span>
              <span className="font-mono bg-[#dbe1ff] text-[#003ea8] px-2 py-0.5 rounded font-bold">
                issueCertificate(bytes32,string,string)
              </span>
            </div>

            <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <span className="text-[#434655] font-semibold w-36 uppercase tracking-wider text-[11px]">Issuer Contract</span>
              <span className="font-mono text-[#0b1c30]">0x71C84A96213426e2f17042AA074F9696</span>
            </div>

            {cert && (
              <>
                <div className="p-3.5 bg-[#f8f9ff] flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#434655] font-semibold w-36 uppercase tracking-wider text-[11px]">Registered ID</span>
                  <span className="font-mono font-bold text-[#004ac6]">{cert.id}</span>
                </div>
                <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span className="text-[#434655] font-semibold w-36 uppercase tracking-wider text-[11px]">Student / Subject</span>
                  <span className="font-semibold text-[#0b1c30]">{cert.studentName} ({cert.course})</span>
                </div>
              </>
            )}
          </div>

          <div className="bg-[#eff4ff] p-3.5 rounded-xl border border-[#c3c6d7]/70 text-[11px] text-[#434655] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#004ac6] shrink-0 mt-0.5" />
            <p>
              This transaction represents an immutable state registration on EduProof's Ethereum Testnet verifier registry. In production, this anchors to Sepolia or Ethereum Mainnet smart contracts.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-[#c3c6d7] bg-[#f8f9ff] flex justify-end">
          <button
            onClick={closeBlockExplorer}
            className="px-5 py-2 rounded-lg bg-[#004ac6] text-white text-xs font-semibold hover:bg-[#003ea8] transition-colors"
          >
            Close Explorer
          </button>
        </div>
      </div>
    </div>
  );
};
