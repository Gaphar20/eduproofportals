/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { IssueCertificatePage } from './pages/IssueCertificatePage';
import { CertificatesListPage } from './pages/CertificatesListPage';
import { CertificateDetailsPage } from './pages/CertificateDetailsPage';
import { VerifyCertificatePage } from './pages/VerifyCertificatePage';
import { InstitutionProfilePage } from './pages/InstitutionProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { BlockExplorerModal } from './components/modals/BlockExplorerModal';
import { QrScannerModal } from './components/modals/QrScannerModal';
import { Toast } from './components/common/Toast';

const AppContent: React.FC = () => {
  const { currentPage, openVerifyWithQuery } = useApp();

  // Check URL query parameters for ?verify=ID or ?page=X on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const verifyId = params.get('verify');
      if (verifyId) {
        openVerifyWithQuery(verifyId);
      }
    } catch {
      // Ignore URL parsing errors in sandboxed iframes
    }
  }, []);

  const renderPage = () => {
    switch (currentPage) {
      case 'landing':
        return <LandingPage />;
      case 'login':
        return <LoginPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'issue':
        return <IssueCertificatePage />;
      case 'certificates':
        return <CertificatesListPage />;
      case 'certificate-details':
        return <CertificateDetailsPage />;
      case 'verify':
        return <VerifyCertificatePage />;
      case 'profile':
        return <InstitutionProfilePage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <LandingPage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] flex flex-col font-sans selection:bg-[#004ac6] selection:text-white">
      {renderPage()}
      <BlockExplorerModal />
      <QrScannerModal />
      <Toast />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

