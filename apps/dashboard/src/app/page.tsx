import VaultBalance from '@/components/VaultBalance';
import SecurityStatus from '@/components/SecurityStatus';
import AIScanner from '@/components/AIScanner';
import SuspiciousTransactions from '@/components/SuspiciousTransactions';

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                SecureFlow-AI Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Drip Stellar Wave Transaction Monitoring
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Live Monitoring</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top Row - Vault Balance and Security Status */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <VaultBalance />
          <SecurityStatus />
        </div>

        {/* AI Scanner Section */}
        <div className="mb-8">
          <AIScanner />
        </div>

        {/* Suspicious Transactions Section */}
        <div>
          <SuspiciousTransactions />
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>SecureFlow-AI © 2026 - Powered by Protocol 26 & CAP-0077</p>
            <p className="mt-1">Real-time Stellar transaction monitoring and security analysis</p>
          </div>
        </div>
      </footer>
    </main>
  )
}
