export interface TransactionData {
  id: string;
  hash: string;
  sourceAccount: string;
  destinationAccount?: string;
  amount: string;
  asset: string;
  memo?: string;
  timestamp: number;
  operations: Operation[];
  ledger: number;
}

export interface Operation {
  type: string;
  sourceAccount?: string;
  body: any;
}

export interface SecurityAlert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  transactionId: string;
  description: string;
  timestamp: number;
  confidence: number;
  metadata?: Record<string, any>;
}

export enum AlertType {
  SUSPICIOUS_AMOUNT = 'suspicious_amount',
  RAPID_TRANSACTIONS = 'rapid_transactions',
  BLACKLISTED_ADDRESS = 'blacklisted_address',
  UNUSUAL_PATTERN = 'unusual_pattern',
  CONTRACT_ANOMALY = 'contract_anomaly'
}

export enum AlertSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface MonitoringConfig {
  enabled: boolean;
  checkInterval: number; // milliseconds
  alertThresholds: {
    maxAmount: string;
    maxTransactionsPerMinute: number;
    suspiciousPatterns: string[];
  };
  blacklist: string[];
  contractAddresses: string[];
}

export interface AnalysisResult {
  transactionId: string;
  riskScore: number;
  alerts: SecurityAlert[];
  patterns: string[];
  recommendations: string[];
  timestamp: number;
}
