'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, Eye, Ban, Download, RefreshCw } from 'lucide-react';

interface SuspiciousTransaction {
  id: string;
  hash: string;
  amount: string;
  asset: string;
  sourceAccount: string;
  destinationAccount?: string;
  timestamp: Date;
  riskScore: number;
  reason: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'pending' | 'flagged' | 'reviewed' | 'cleared';
}

export default function SuspiciousTransactions() {
  const [transactions, setTransactions] = useState<SuspiciousTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'flagged'>('all');

  useEffect(() => {
    const fetchSuspiciousTransactions = async () => {
      try {
        setLoading(true);

        // Mock data - in real implementation, this would come from the AI engine
        const mockTransactions: SuspiciousTransaction[] = [
          {
            id: '1',
            hash: 'abc123def456789012345678901234567890abcd',
            amount: '50,000',
            asset: 'XLM',
            sourceAccount: 'GD5QJ5S7FZQJHJ2K5G5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q',
            destinationAccount: 'GABC123DEF456GHI789JKL012MNO345PQR678STU901VWX234YZA567B89',
            timestamp: new Date(Date.now() - 10 * 60 * 1000),
            riskScore: 0.85,
            reason: 'Unusually large transaction amount',
            severity: 'high',
            status: 'pending'
          },
          {
            id: '2',
            hash: 'xyz789uvw456123789012345678901234567890def',
            amount: '25,000',
            asset: 'USDC',
            sourceAccount: 'GABC123DEF456GHI789JKL012MNO345PQR678STU901VWX234YZA567B89',
            timestamp: new Date(Date.now() - 25 * 60 * 1000),
            riskScore: 0.72,
            reason: 'Rapid sequential transactions detected',
            severity: 'medium',
            status: 'flagged'
          },
          {
            id: '3',
            hash: 'def456ghi789jkl012345678901234567890abc123',
            amount: '100,000',
            asset: 'XLM',
            sourceAccount: 'GXYZ789UVW456ABC123DEF456GHI789JKL012MNO345PQR678STU901VWX',
            timestamp: new Date(Date.now() - 45 * 60 * 1000),
            riskScore: 0.95,
            reason: 'Blacklisted address involvement',
            severity: 'critical',
            status: 'flagged'
          }
        ];

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        setTransactions(mockTransactions);
      } catch (err) {
        console.error('Failed to fetch suspicious transactions:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSuspiciousTransactions();
  }, []);

  const filteredTransactions = transactions.filter(tx => {
    if (filter === 'all') return true;
    return tx.status === filter;
  });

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'flagged':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'reviewed':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'cleared':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getRiskScoreColor = (score: number) => {
    if (score >= 0.8) return 'text-red-600 bg-red-50';
    if (score >= 0.6) return 'text-orange-600 bg-orange-50';
    if (score >= 0.4) return 'text-yellow-600 bg-yellow-50';
    return 'text-green-600 bg-green-50';
  };

  const handleFlagTransaction = (transactionId: string) => {
    setTransactions(prev => prev.map(tx => 
      tx.id === transactionId ? { ...tx, status: 'flagged' } : tx
    ));
  };

  const handleClearTransaction = (transactionId: string) => {
    setTransactions(prev => prev.map(tx => 
      tx.id === transactionId ? { ...tx, status: 'cleared' } : tx
    ));
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
        <div className="animate-pulse">
          <div className="h-6 w-32 bg-gray-300 rounded mb-4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4">
                <div className="h-4 w-3/4 bg-gray-300 rounded mb-2"></div>
                <div className="h-3 w-1/2 bg-gray-300 rounded mb-2"></div>
                <div className="h-3 w-1/4 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-red-100 rounded-lg">
            <AlertTriangle className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Suspicious Transactions</h3>
            <p className="text-sm text-gray-500">AI-detected anomalies requiring review</p>
          </div>
        </div>
        <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <RefreshCw className="h-5 w-5" />
        </button>
      </div>

      {/* Filters */}
      <div className="flex space-x-2 mb-6">
        {(['all', 'pending', 'flagged'] as const).map((filterType) => (
          <button
            key={filterType}
            onClick={() => setFilter(filterType)}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              filter === filterType
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {filterType.charAt(0).toUpperCase() + filterType.slice(1)} 
            {filterType !== 'all' && (
              <span className="ml-1">
                ({transactions.filter(tx => tx.status === filterType).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Transactions List */}
      <div className="space-y-3">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-8">
            <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">
              {filter === 'all' ? 'No suspicious transactions detected' : `No ${filter} transactions`}
            </p>
          </div>
        ) : (
          filteredTransactions.map((transaction) => (
            <div key={transaction.id} className="border border-gray-200 rounded-lg p-4 hover:border-red-300 transition-colors">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-sm font-mono text-gray-600">
                      {transaction.hash.slice(0, 16)}...{transaction.hash.slice(-8)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(transaction.severity)}`}>
                      {transaction.severity.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(transaction.status)}`}>
                      {transaction.status.toUpperCase()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600 mb-1">{transaction.reason}</div>
                </div>
                <div className="text-right ml-4">
                  <div className="text-lg font-bold text-gray-900">{transaction.amount} {transaction.asset}</div>
                  <div className={`text-sm font-medium px-2 py-1 rounded ${getRiskScoreColor(transaction.riskScore)}`}>
                    Risk: {Math.round(transaction.riskScore * 100)}%
                  </div>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-xs text-gray-500 mb-3 pb-3 border-b border-gray-100">
                <div>
                  <span className="font-medium">From:</span> {transaction.sourceAccount.slice(0, 8)}...{transaction.sourceAccount.slice(-4)}
                </div>
                {transaction.destinationAccount && (
                  <div>
                    <span className="font-medium">To:</span> {transaction.destinationAccount.slice(0, 8)}...{transaction.destinationAccount.slice(-4)}
                  </div>
                )}
                <div>{transaction.timestamp.toLocaleString()}</div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                {transaction.status === 'pending' && (
                  <>
                    <button
                      onClick={() => handleFlagTransaction(transaction.id)}
                      className="flex items-center space-x-1 px-3 py-1 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors"
                    >
                      <Ban className="h-3 w-3" />
                      <span>Flag</span>
                    </button>
                    <button className="flex items-center space-x-1 px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300 transition-colors">
                      <Eye className="h-3 w-3" />
                      <span>Details</span>
                    </button>
                  </>
                )}
                {transaction.status === 'flagged' && (
                  <>
                    <button
                      onClick={() => handleClearTransaction(transaction.id)}
                      className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
                    >
                      <Eye className="h-3 w-3" />
                      <span>Clear</span>
                    </button>
                    <button className="flex items-center space-x-1 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors">
                      <Eye className="h-3 w-3" />
                      <span>Review</span>
                    </button>
                  </>
                )}
                <button className="flex items-center space-x-1 px-3 py-1 bg-gray-200 text-gray-700 text-xs rounded hover:bg-gray-300 transition-colors">
                  <Download className="h-3 w-3" />
                  <span>Export</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary */}
      {transactions.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-lg font-bold text-gray-900">{transactions.length}</div>
              <div className="text-xs text-gray-500">Total</div>
            </div>
            <div>
              <div className="text-lg font-bold text-yellow-600">
                {transactions.filter(tx => tx.severity === 'critical').length}
              </div>
              <div className="text-xs text-gray-500">Critical</div>
            </div>
            <div>
              <div className="text-lg font-bold text-orange-600">
                {transactions.filter(tx => tx.status === 'flagged').length}
              </div>
              <div className="text-xs text-gray-500">Flagged</div>
            </div>
            <div>
              <div className="text-lg font-bold text-blue-600">
                {Math.round(transactions.reduce((acc, tx) => acc + tx.riskScore, 0) / transactions.length * 100)}%
              </div>
              <div className="text-xs text-gray-500">Avg Risk</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
