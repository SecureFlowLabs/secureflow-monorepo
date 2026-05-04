'use client';

import { useState, useEffect } from 'react';
import { Server, Networks } from '@stellar/stellar-sdk';
import { Wallet, TrendingUp, AlertCircle } from 'lucide-react';

interface VaultBalanceProps {
  contractAddress?: string;
  network?: 'testnet' | 'mainnet';
}

interface BalanceData {
  balance: string;
  asset: string;
  lastUpdated: Date;
  change24h: number;
}

export default function VaultBalance({ 
  contractAddress = 'GD5QJ5S7FZQJHJ2K5G5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q5Q', // Mock address
  network = 'testnet' 
}: VaultBalanceProps) {
  const [balance, setBalance] = useState<BalanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        setLoading(true);
        setError(null);

        // Initialize Stellar server
        const serverUrl = network === 'testnet' 
          ? 'https://horizon-testnet.stellar.org'
          : 'https://horizon.stellar.org';
        const server = new Server(serverUrl);

        // Mock balance data - in real implementation, this would query the contract
        const mockBalance: BalanceData = {
          balance: '1,234,567.89',
          asset: 'XLM',
          lastUpdated: new Date(),
          change24h: 2.34
        };

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        setBalance(mockBalance);
      } catch (err) {
        setError('Failed to fetch vault balance');
        console.error('Balance fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBalance();

    // Set up polling for real-time updates
    const interval = setInterval(fetchBalance, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, [contractAddress, network]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
        <div className="animate-pulse">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 bg-gray-300 rounded-full"></div>
              <div className="h-4 w-32 bg-gray-300 rounded"></div>
            </div>
            <div className="h-4 w-20 bg-gray-300 rounded"></div>
          </div>
          <div className="h-12 w-48 bg-gray-300 rounded mb-2"></div>
          <div className="h-4 w-24 bg-gray-300 rounded"></div>
        </div>
      </div>
    );
  }

  if (error || !balance) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 border border-red-200">
        <div className="flex items-center space-x-3 text-red-600">
          <AlertCircle className="h-6 w-6" />
          <div>
            <h3 className="font-semibold">Vault Balance Error</h3>
            <p className="text-sm">{error || 'Unable to load balance'}</p>
          </div>
        </div>
      </div>
    );
  }

  const isPositive = balance.change24h >= 0;

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow duration-300">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Wallet className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Vault Balance</h3>
            <p className="text-sm text-gray-500">
              Contract: {contractAddress.slice(0, 8)}...{contractAddress.slice(-4)}
            </p>
          </div>
        </div>
        <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-sm ${
          isPositive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
        }`}>
          <TrendingUp className="h-3 w-3" />
          <span>{isPositive ? '+' : ''}{balance.change24h.toFixed(2)}%</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="text-3xl font-bold text-gray-900">
          {balance.balance} {balance.asset}
        </div>
        <div className="flex items-center justify-between text-sm text-gray-500">
          <span>Last updated: {balance.lastUpdated.toLocaleTimeString()}</span>
          <span className="flex items-center space-x-1">
            <div className={`h-2 w-2 rounded-full ${isPositive ? 'bg-green-500' : 'bg-red-500'}`}></div>
            <span>{network}</span>
          </span>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">24h Change</span>
            <div className={`font-semibold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? '+' : ''}{balance.change24h.toFixed(2)}%
            </div>
          </div>
          <div>
            <span className="text-gray-500">Network</span>
            <div className="font-semibold text-gray-900 capitalize">{network}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
