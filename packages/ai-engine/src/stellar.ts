import { Server, Networks, Transaction, AccountResponse } from 'stellar-sdk';
import { TransactionData } from './types';

export class StellarClient {
  private server: Server;
  private networkPassphrase: string;

  constructor(network: 'testnet' | 'mainnet' | 'public' = 'testnet') {
    switch (network) {
      case 'testnet':
        this.server = new Server('https://horizon-testnet.stellar.org');
        this.networkPassphrase = Networks.TESTNET;
        break;
      case 'mainnet':
        this.server = new Server('https://horizon.stellar.org');
        this.networkPassphrase = Networks.PUBLIC;
        break;
      case 'public':
        this.server = new Server('https://horizon.stellar.org');
        this.networkPassphrase = Networks.PUBLIC;
        break;
      default:
        throw new Error(`Unsupported network: ${network}`);
    }
  }

  async getTransaction(transactionHash: string): Promise<TransactionData | null> {
    try {
      const transaction = await this.server.transactions()
        .transaction(transactionHash)
        .call();

      return this.transformTransactionData(transaction);
    } catch (error) {
      console.error(`Failed to fetch transaction ${transactionHash}:`, error);
      return null;
    }
  }

  async getAccountTransactions(accountId: string, limit: number = 10): Promise<TransactionData[]> {
    try {
      const transactions = await this.server.transactions()
        .forAccount(accountId)
        .limit(limit)
        .order('desc')
        .call();

      return transactions.records.map(tx => this.transformTransactionData(tx));
    } catch (error) {
      console.error(`Failed to fetch transactions for account ${accountId}:`, error);
      return [];
    }
  }

  async streamTransactions(onTransaction: (transaction: TransactionData) => void): Promise<void> {
    const es = this.server.transactions()
      .cursor('now')
      .stream({
        onmessage: (transaction) => {
          const txData = this.transformTransactionData(transaction);
          onTransaction(txData);
        },
        onerror: (error) => {
          console.error('Stream error:', error);
        }
      });
  }

  private transformTransactionData(transaction: any): TransactionData {
    return {
      id: transaction.id,
      hash: transaction.hash,
      sourceAccount: transaction.source_account,
      destinationAccount: this.extractDestination(transaction),
      amount: this.extractAmount(transaction),
      asset: this.extractAsset(transaction),
      memo: transaction.memo,
      timestamp: new Date(transaction.created_at).getTime(),
      operations: transaction.operations.map((op: any) => ({
        type: op.type,
        sourceAccount: op.source_account,
        body: op
      })),
      ledger: transaction.ledger
    };
  }

  private extractDestination(transaction: any): string | undefined {
    // Extract destination from payment operations
    const paymentOp = transaction.operations.find((op: any) => op.type === 'payment');
    return paymentOp?.destination;
  }

  private extractAmount(transaction: any): string {
    // Extract amount from payment operations
    const paymentOp = transaction.operations.find((op: any) => op.type === 'payment');
    return paymentOp?.amount || '0';
  }

  private extractAsset(transaction: any): string {
    // Extract asset from payment operations
    const paymentOp = transaction.operations.find((op: any) => op.type === 'payment');
    if (paymentOp?.asset_type === 'native') {
      return 'XLM';
    }
    return paymentOp?.asset_code || 'unknown';
  }

  getNetworkPassphrase(): string {
    return this.networkPassphrase;
  }
}
