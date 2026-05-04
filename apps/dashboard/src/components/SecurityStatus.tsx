'use client';

import { useState, useEffect } from 'react';
import { Shield, AlertTriangle, CheckCircle, XCircle, Activity } from 'lucide-react';

interface SecurityStatusProps {
  vaultContractAddress?: string;
}

interface SecurityMetric {
  name: string;
  status: 'healthy' | 'warning' | 'critical';
  value: string;
  description: string;
}

interface SecurityData {
  overallStatus: 'secure' | 'warning' | 'critical';
  score: number;
  lastScan: Date;
  metrics: SecurityMetric[];
  activeAlerts: number;
  frozenTransactions: number;
}

export default function SecurityStatus({ vaultContractAddress }: SecurityStatusProps) {
  const [securityData, setSecurityData] = useState<SecurityData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSecurityStatus = async () => {
      try {
        setLoading(true);

        // Mock security data - in real implementation, this would query the contract
        const mockSecurityData: SecurityData = {
          overallStatus: 'warning',
          score: 78,
          lastScan: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
          activeAlerts: 3,
          frozenTransactions: 1,
          metrics: [
            {
              name: 'Vault Lock Status',
              status: 'healthy',
              value: 'Unlocked',
              description: 'Vault is currently operational'
            },
            {
              name: 'Guardian Coverage',
              status: 'healthy',
              value: '3/3 Active',
              description: 'All guardian accounts are active'
            },
            {
              name: 'Transaction Monitoring',
              status: 'warning',
              value: 'Active',
              description: 'AI monitoring is running with alerts'
            },
            {
              name: 'Contract Health',
              status: 'healthy',
              value: '100%',
              description: 'All contract functions operational'
            }
          ]
        };

        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        setSecurityData(mockSecurityData);
      } catch (err) {
        console.error('Security status fetch error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSecurityStatus();

    // Set up polling for real-time updates
    const interval = setInterval(fetchSecurityStatus, 20000); // Update every 20 seconds

    return () => clearInterval(interval);
  }, [vaultContractAddress]);

  const getStatusIcon = (status: 'secure' | 'warning' | 'critical') => {
    switch (status) {
      case 'secure':
        return <CheckCircle className="h-6 w-6 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-6 w-6 text-yellow-500" />;
      case 'critical':
        return <XCircle className="h-6 w-6 text-red-500" />;
    }
  };

  const getStatusColor = (status: 'secure' | 'warning' | 'critical') => {
    switch (status) {
      case 'secure':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      case 'critical':
        return 'bg-red-50 border-red-200 text-red-800';
    }
  };

  const getMetricIcon = (status: 'healthy' | 'warning' | 'critical') => {
    switch (status) {
      case 'healthy':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'critical':
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
        <div className="animate-pulse">
          <div className="flex items-center space-x-3 mb-4">
            <div className="h-8 w-8 bg-gray-300 rounded-full"></div>
            <div className="h-4 w-32 bg-gray-300 rounded"></div>
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="h-4 w-24 bg-gray-300 rounded"></div>
                <div className="h-4 w-16 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!securityData) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200">
        <div className="text-center text-gray-500">
          <Shield className="h-12 w-12 mx-auto mb-2 text-gray-300" />
          <p>Unable to load security status</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-shadow duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Shield className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Security Status</h3>
            <p className="text-sm text-gray-500">Real-time vault protection</p>
          </div>
        </div>
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border ${getStatusColor(securityData.overallStatus)}`}>
          {getStatusIcon(securityData.overallStatus)}
          <span className="text-sm font-medium capitalize">{securityData.overallStatus}</span>
        </div>
      </div>

      {/* Security Score */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Security Score</span>
          <span className="text-sm text-gray-500">{securityData.score}/100</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-500 ${
              securityData.score >= 80 ? 'bg-green-500' :
              securityData.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            style={{ width: `${securityData.score}%` }}
          ></div>
        </div>
      </div>

      {/* Metrics */}
      <div className="space-y-3 mb-6">
        {securityData.metrics.map((metric, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              {getMetricIcon(metric.status)}
              <div>
                <p className="text-sm font-medium text-gray-900">{metric.name}</p>
                <p className="text-xs text-gray-500">{metric.description}</p>
              </div>
            </div>
            <div className="text-sm font-medium text-gray-900">{metric.value}</div>
          </div>
        ))}
      </div>

      {/* Activity Summary */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Activity className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Recent Activity</span>
          </div>
          <span className="text-xs text-gray-500">
            Last scan: {securityData.lastScan.toLocaleTimeString()}
          </span>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-200">
            <div className="text-2xl font-bold text-yellow-800">{securityData.activeAlerts}</div>
            <div className="text-xs text-yellow-600">Active Alerts</div>
          </div>
          <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-800">{securityData.frozenTransactions}</div>
            <div className="text-xs text-blue-600">Frozen TXs</div>
          </div>
        </div>
      </div>
    </div>
  );
}
