import { TransactionData, SecurityAlert, AnalysisResult, AlertSeverity } from './types';

export class SecurityAnalyzer {
  private riskFactors: Map<string, number> = new Map();
  private historicalData: Map<string, TransactionData[]> = new Map();

  constructor() {
    this.initializeRiskFactors();
  }

  private initializeRiskFactors(): void {
    this.riskFactors.set('high_amount', 0.3);
    this.riskFactors.set('rapid_transactions', 0.4);
    this.riskFactors.set('blacklisted_address', 0.8);
    this.riskFactors.set('unusual_pattern', 0.5);
    this.riskFactors.set('contract_anomaly', 0.2);
    this.riskFactors.set('new_account', 0.3);
    this.riskFactors.set('large_memo', 0.2);
  }

  async analyzeTransaction(
    transaction: TransactionData,
    alerts: SecurityAlert[],
    historicalContext?: TransactionData[]
  ): Promise<AnalysisResult> {
    const riskScore = this.calculateRiskScore(transaction, alerts);
    const patterns = this.identifyPatterns(transaction, historicalContext);
    const recommendations = this.generateRecommendations(riskScore, alerts, patterns);

    // Store transaction for future analysis
    this.storeHistoricalData(transaction);

    return {
      transactionId: transaction.id,
      riskScore,
      alerts,
      patterns,
      recommendations,
      timestamp: Date.now()
    };
  }

  private calculateRiskScore(transaction: TransactionData, alerts: SecurityAlert[]): number {
    let score = 0;

    // Base score from alerts
    alerts.forEach(alert => {
      const severityWeight = {
        [AlertSeverity.LOW]: 0.1,
        [AlertSeverity.MEDIUM]: 0.3,
        [AlertSeverity.HIGH]: 0.6,
        [AlertSeverity.CRITICAL]: 0.9
      };
      score += severityWeight[alert.severity] * alert.confidence;
    });

    // Transaction amount risk
    const amountRisk = this.calculateAmountRisk(transaction.amount);
    score += amountRisk;

    // Account age risk (simplified - would need actual account creation data)
    const accountRisk = this.calculateAccountRisk(transaction.sourceAccount);
    score += accountRisk;

    // Memo risk
    const memoRisk = this.calculateMemoRisk(transaction.memo);
    score += memoRisk;

    // Normalize to 0-1 range
    return Math.min(score, 1.0);
  }

  private calculateAmountRisk(amount: string): number {
    const amountNum = parseFloat(amount);
    
    // Risk increases with amount (logarithmic scale)
    if (amountNum < 1) return 0;
    if (amountNum < 10) return 0.1;
    if (amountNum < 100) return 0.2;
    if (amountNum < 1000) return 0.3;
    if (amountNum < 10000) return 0.4;
    if (amountNum < 100000) return 0.6;
    return 0.8;
  }

  private calculateAccountRisk(accountId: string): number {
    const history = this.historicalData.get(accountId);
    
    if (!history || history.length === 0) {
      // New account - higher risk
      return 0.3;
    }

    // Account with history - lower risk
    return Math.max(0, 0.3 - (history.length * 0.01));
  }

  private calculateMemoRisk(memo?: string): number {
    if (!memo) return 0;
    
    // Long memos might indicate suspicious activity
    if (memo.length > 100) return 0.2;
    if (memo.length > 50) return 0.1;
    
    return 0;
  }

  private identifyPatterns(
    transaction: TransactionData, 
    historicalContext?: TransactionData[]
  ): string[] {
    const patterns: string[] = [];

    // Round number patterns
    if (this.isRoundNumber(transaction.amount)) {
      patterns.push('round_amount');
    }

    // Sequential transactions
    if (historicalContext && this.isSequentialTransaction(transaction, historicalContext)) {
      patterns.push('sequential_transactions');
    }

    // Multiple operations
    if (transaction.operations.length > 3) {
      patterns.push('complex_transaction');
    }

    // Same asset transfers
    if (historicalContext && this.isSameAssetPattern(transaction, historicalContext)) {
      patterns.push('same_asset_pattern');
    }

    return patterns;
  }

  private isRoundNumber(amount: string): boolean {
    const amountNum = parseFloat(amount);
    const roundedAmount = Math.round(amountNum);
    return amountNum === roundedAmount && amountNum > 0;
  }

  private isSequentialTransaction(
    transaction: TransactionData, 
    historicalContext: TransactionData[]
  ): boolean {
    if (historicalContext.length === 0) return false;

    const latestTx = historicalContext[0];
    const timeDiff = transaction.timestamp - latestTx.timestamp;
    
    // Transactions within 1 minute
    return timeDiff < 60000 && transaction.sourceAccount === latestTx.sourceAccount;
  }

  private isSameAssetPattern(
    transaction: TransactionData, 
    historicalContext: TransactionData[]
  ): boolean {
    if (historicalContext.length < 3) return false;

    const recentTxs = historicalContext.slice(0, 3);
    return recentTxs.every(tx => tx.asset === transaction.asset);
  }

  private generateRecommendations(
    riskScore: number, 
    alerts: SecurityAlert[], 
    patterns: string[]
  ): string[] {
    const recommendations: string[] = [];

    if (riskScore > 0.8) {
      recommendations.push('Immediate manual review required');
      recommendations.push('Consider freezing account temporarily');
    } else if (riskScore > 0.6) {
      recommendations.push('Enhanced monitoring recommended');
      recommendations.push('Verify transaction legitimacy');
    } else if (riskScore > 0.4) {
      recommendations.push('Continue monitoring');
    }

    // Alert-specific recommendations
    alerts.forEach(alert => {
      switch (alert.type) {
        case 'blacklisted_address':
          recommendations.push('Block transactions from this address');
          break;
        case 'rapid_transactions':
          recommendations.push('Implement rate limiting');
          break;
        case 'suspicious_amount':
          recommendations.push('Verify large transaction purpose');
          break;
      }
    });

    // Pattern-specific recommendations
    if (patterns.includes('sequential_transactions')) {
      recommendations.push('Monitor for potential automated activity');
    }

    if (patterns.includes('complex_transaction')) {
      recommendations.push('Review all operations in detail');
    }

    return recommendations;
  }

  private storeHistoricalData(transaction: TransactionData): void {
    const accountHistory = this.historicalData.get(transaction.sourceAccount) || [];
    accountHistory.unshift(transaction);
    
    // Keep only last 100 transactions per account
    if (accountHistory.length > 100) {
      accountHistory.pop();
    }
    
    this.historicalData.set(transaction.sourceAccount, accountHistory);
  }

  getAccountHistory(accountId: string): TransactionData[] {
    return this.historicalData.get(accountId) || [];
  }

  clearHistoricalData(): void {
    this.historicalData.clear();
  }

  updateRiskFactor(factor: string, weight: number): void {
    this.riskFactors.set(factor, weight);
  }

  getRiskFactors(): Map<string, number> {
    return new Map(this.riskFactors);
  }
}
