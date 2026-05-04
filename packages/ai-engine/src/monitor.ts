import { StellarClient } from './stellar';
import { TransactionData, MonitoringConfig, SecurityAlert, AlertType, AlertSeverity } from './types';

export class TransactionMonitor {
  private stellarClient: StellarClient;
  private config: MonitoringConfig;
  private isMonitoring: boolean = false;
  private transactionCounts: Map<string, { count: number; lastReset: number }> = new Map();

  constructor(config: MonitoringConfig, network: 'testnet' | 'mainnet' | 'public' = 'testnet') {
    this.stellarClient = new StellarClient(network);
    this.config = config;
  }

  async startMonitoring(onAlert: (alert: SecurityAlert) => void): Promise<void> {
    if (!this.config.enabled) {
      throw new Error('Monitoring is disabled in configuration');
    }

    if (this.isMonitoring) {
      throw new Error('Monitoring is already active');
    }

    this.isMonitoring = true;

    // Start streaming transactions
    await this.stellarClient.streamTransactions((transaction) => {
      this.processTransaction(transaction, onAlert);
    });
  }

  stopMonitoring(): void {
    this.isMonitoring = false;
  }

  private async processTransaction(
    transaction: TransactionData, 
    onAlert: (alert: SecurityAlert) => void
  ): Promise<void> {
    const alerts: SecurityAlert[] = [];

    // Check for suspicious amounts
    if (this.isSuspiciousAmount(transaction.amount)) {
      alerts.push(this.createAlert(
        AlertType.SUSPICIOUS_AMOUNT,
        AlertSeverity.HIGH,
        transaction,
        `Suspicious transaction amount: ${transaction.amount} ${transaction.asset}`
      ));
    }

    // Check for blacklisted addresses
    if (this.isBlacklistedAddress(transaction.sourceAccount) || 
        (transaction.destinationAccount && this.isBlacklistedAddress(transaction.destinationAccount))) {
      alerts.push(this.createAlert(
        AlertType.BLACKLISTED_ADDRESS,
        AlertSeverity.CRITICAL,
        transaction,
        'Transaction involves blacklisted address'
      ));
    }

    // Check for rapid transactions
    if (this.isRapidTransaction(transaction.sourceAccount)) {
      alerts.push(this.createAlert(
        AlertType.RAPID_TRANSACTIONS,
        AlertSeverity.MEDIUM,
        transaction,
        'Rapid transaction pattern detected'
      ));
    }

    // Check contract interactions
    if (this.isContractTransaction(transaction)) {
      alerts.push(this.createAlert(
        AlertType.CONTRACT_ANOMALY,
        AlertSeverity.LOW,
        transaction,
        'Contract interaction detected'
      ));
    }

    // Send alerts
    alerts.forEach(alert => onAlert(alert));
  }

  private isSuspiciousAmount(amount: string): boolean {
    const amountNum = parseFloat(amount);
    const maxAmount = parseFloat(this.config.alertThresholds.maxAmount);
    return amountNum > maxAmount;
  }

  private isBlacklistedAddress(address: string): boolean {
    return this.config.blacklist.includes(address);
  }

  private isRapidTransaction(sourceAccount: string): boolean {
    const now = Date.now();
    const accountData = this.transactionCounts.get(sourceAccount);

    if (!accountData) {
      this.transactionCounts.set(sourceAccount, { count: 1, lastReset: now });
      return false;
    }

    const timeSinceReset = now - accountData.lastReset;
    
    // Reset counter if more than 1 minute has passed
    if (timeSinceReset > 60000) {
      this.transactionCounts.set(sourceAccount, { count: 1, lastReset: now });
      return false;
    }

    // Increment counter and check threshold
    accountData.count++;
    return accountData.count > this.config.alertThresholds.maxTransactionsPerMinute;
  }

  private isContractTransaction(transaction: TransactionData): boolean {
    // Check if any operation involves a contract address
    return transaction.operations.some(op => 
      this.config.contractAddresses.some(contractAddr => 
        this.operationInvolvesAddress(op, contractAddr)
      )
    );
  }

  private operationInvolvesAddress(operation: any, address: string): boolean {
    // Simple check - can be enhanced based on operation type
    const opString = JSON.stringify(operation);
    return opString.includes(address);
  }

  private createAlert(
    type: AlertType,
    severity: AlertSeverity,
    transaction: TransactionData,
    description: string
  ): SecurityAlert {
    return {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      severity,
      transactionId: transaction.id,
      description,
      timestamp: Date.now(),
      confidence: this.calculateConfidence(type, severity),
      metadata: {
        transactionHash: transaction.hash,
        sourceAccount: transaction.sourceAccount,
        destinationAccount: transaction.destinationAccount,
        amount: transaction.amount,
        asset: transaction.asset
      }
    };
  }

  private calculateConfidence(type: AlertType, severity: AlertSeverity): number {
    const baseConfidence = {
      [AlertSeverity.LOW]: 0.3,
      [AlertSeverity.MEDIUM]: 0.6,
      [AlertSeverity.HIGH]: 0.8,
      [AlertSeverity.CRITICAL]: 0.95
    };

    const typeMultiplier = {
      [AlertType.SUSPICIOUS_AMOUNT]: 1.0,
      [AlertType.RAPID_TRANSACTIONS]: 0.8,
      [AlertType.BLACKLISTED_ADDRESS]: 1.0,
      [AlertType.UNUSUAL_PATTERN]: 0.7,
      [AlertType.CONTRACT_ANOMALY]: 0.5
    };

    return baseConfidence[severity] * typeMultiplier[type];
  }

  updateConfig(newConfig: MonitoringConfig): void {
    this.config = { ...this.config, ...newConfig };
  }

  getConfig(): MonitoringConfig {
    return { ...this.config };
  }

  isMonitoringActive(): boolean {
    return this.isMonitoring;
  }
}
