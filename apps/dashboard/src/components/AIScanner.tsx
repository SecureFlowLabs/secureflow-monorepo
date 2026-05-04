'use client';

import { useState } from 'react';
import { Brain, Search, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface SuspiciousTransaction {
  id: string;
  hash: string;
  amount: string;
  asset: string;
  sourceAccount: string;
  timestamp: Date;
  riskScore: number;
  reason: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface ScanResult {
  scannedTransactions: number;
  suspiciousFound: number;
  scanDuration: number;
  transactions: SuspiciousTransaction[];
}

export default function AIScanner({ onScanComplete }: { onScanComplete?: (result: ScanResult) => void }) {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanProgress, setScanProgress] = useState(0);

  const mockScan = async () => {
    setIsScanning(true);
    setScanProgress(0);
    setScanResult(null);

    // Simulate scanning progress
    const progressInterval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 95) {
          clearInterval(progressInterval);
          return 95;
        }
        return prev + Math.random() * 15;
      });
    }, 500);

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 3000));

    clearInterval(progressInterval);
    setScanProgress(100);

    // Mock scan results
    const mockSuspiciousTransactions: SuspiciousTransaction[] = [
      {
        id: '1',
        hash: 'abc123def456789...',
        amount: '50,000',
        asset: 'XLM',
        sourceAccount: 'GD5QJ5S7FZQJHJ2K5...',
        timestamp: new Date(Date.now() - 10 * 60 * 1000),
        riskScore: 0.85,
        reason: 'Unusually large transaction amount',
        severity: 'high'
      },
      {
        id: '2',
        hash: 'xyz789uvw456123...',
        amount: '25,000',
        asset: 'USDC',
        sourceAccount: 'GABC123DEF456GHI...',
        timestamp: new Date(Date.now() - 25 * 60 * 1000),
        riskScore: 0.72,
        reason: 'Rapid sequential transactions detected',
        severity: 'medium'
      },
      {
        id: '3',
        hash: 'def456ghi789jkl...',
        amount: '100,000',
        asset: 'XLM',
        sourceAccount: 'GXYZ789UVW456ABC...',
        timestamp: new Date(Date.now() - 45 * 60 * 1000),
        riskScore: 0.95,
        reason: 'Blacklisted address involvement',
        severity: 'critical'
      }
    ];

    const result: ScanResult = {
      scannedTransactions: 1247,
      suspiciousFound: mockSuspiciousTransactions.length,
      scanDuration: 3.2,
      transactions: mockSuspiciousTransactions
    };

    setScanResult(result);
    setIsScanning(false);
    setScanProgress(0);

    if (onScanComplete) {
      onScanComplete(result);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-red-600';
    if (score >= 0.6) return 'text-orange-600';
    if (score >= 0.4) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-purple-100 rounded-lg">
            <Brain className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">AI Scanner</h3>
            <p className="text-sm text-gray-500">Advanced transaction analysis</p>
          </div>
        </div>
      </div>

      {/* Scan Button */}
      <div className="mb-6">
        <button
          onClick={mockScan}
          disabled={isScanning}
          className={`w-full flex items-center justify-center space-x-2 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${
            isScanning
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-purple-600 text-white hover:bg-purple-700 active:scale-95'
          }`}
        >
          {isScanning ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Scanning Ledger...</span>
            </>
          ) : (
            <>
              <Search className="h-5 w-5" />
              <span>Start AI Scan</span>
            </>
          )}
        </button>
      </div>

      {/* Progress Bar */}
      {isScanning && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Scanning Progress</span>
            <span className="text-sm text-gray-500">{Math.round(scanProgress)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${scanProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      {/* Scan Results */}
      {scanResult && !isScanning && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">{scanResult.scannedTransactions}</div>
                <div className="text-xs text-gray-500">Transactions Scanned</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">{scanResult.suspiciousFound}</div>
                <div className="text-xs text-gray-500">Suspicious Found</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{scanResult.scanDuration}s</div>
                <div className="text-xs text-gray-500">Scan Duration</div>
              </div>
            </div>
          </div>

          {/* Suspicious Transactions */}
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900 flex items-center space-x-2">
              <AlertTriangle className="h-4 w-4 text-yellow-500" />
              <span>Suspicious Transactions</span>
            </h4>
            
            {scanResult.transactions.map((transaction) => (
              <div key={transaction.id} className="bg-white border border-gray-200 rounded-lg p-4 hover:border-red-300 transition-colors">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-sm font-mono text-gray-600">{transaction.hash}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(transaction.severity)}`}>
                        {transaction.severity.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">{transaction.reason}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">{transaction.amount} {transaction.asset}</div>
                    <div className={`text-sm font-medium ${getRiskScoreColor(transaction.riskScore)}`}>
                      Risk: {Math.round(transaction.riskScore * 100)}%
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                  <span>From: {transaction.sourceAccount}</span>
                  <span>{transaction.timestamp.toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3">
            <button className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
              Flag All for Review
            </button>
            <button className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">
              Export Report
            </button>
          </div>
        </div>
      )}

      {/* Empty State */}
      {!scanResult && !isScanning && (
        <div className="text-center py-8">
          <Brain className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 mb-2">AI Scanner Ready</p>
          <p className="text-sm text-gray-400">Click "Start AI Scan" to analyze the Stellar ledger for suspicious transactions</p>
        </div>
      )}
    </div>
  );
}
