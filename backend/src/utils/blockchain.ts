import crypto from 'crypto';

export interface IBlockData {
  licenseNumber: string;
  userId: string;
  type: 'LL' | 'DL';
  name: string;
  vehicleClasses: string[];
  issueDate: string;
  expiryDate: string;
}

export interface IBlock {
  index: number;
  timestamp: number;
  data: IBlockData;
  previousHash: string;
  hash: string;
  nonce: number;
}

export class LicenseBlockchain {
  private static chain: IBlock[] = [];

  private static calculateHash(
    index: number,
    previousHash: string,
    timestamp: number,
    data: IBlockData,
    nonce: number
  ): string {
    const dataStr = JSON.stringify(data);
    return crypto
      .createHash('sha256')
      .update(index + previousHash + timestamp + dataStr + nonce)
      .digest('hex');
  }

  public static getChain(): IBlock[] {
    if (this.chain.length === 0) {
      this.createGenesisBlock();
    }
    return this.chain;
  }

  private static createGenesisBlock() {
    const genesisData: IBlockData = {
      licenseNumber: 'GENESIS-BLOCK',
      userId: '000000000000000000000000',
      type: 'LL',
      name: 'Genesis block',
      vehicleClasses: [],
      issueDate: '',
      expiryDate: ''
    };
    const timestamp = Date.now();
    const hash = this.calculateHash(0, '0', timestamp, genesisData, 0);
    
    this.chain.push({
      index: 0,
      timestamp,
      data: genesisData,
      previousHash: '0',
      hash,
      nonce: 0
    });
  }

  public static addLicenseBlock(data: IBlockData): string {
    const chain = this.getChain();
    const lastBlock = chain[chain.length - 1];
    const index = lastBlock.index + 1;
    const previousHash = lastBlock.hash;
    const timestamp = Date.now();
    
    let nonce = 0;
    let hash = this.calculateHash(index, previousHash, timestamp, data, nonce);
    
    // Simple Proof of Work Simulation (hash must start with '00')
    const difficultyPrefix = '00';
    while (!hash.startsWith(difficultyPrefix)) {
      nonce++;
      hash = this.calculateHash(index, previousHash, timestamp, data, nonce);
    }

    const newBlock: IBlock = {
      index,
      timestamp,
      data,
      previousHash,
      hash,
      nonce
    };

    this.chain.push(newBlock);
    console.log(`[BLOCKCHAIN] Added Block #${index} for License ${data.licenseNumber}. Hash: ${hash}`);
    return hash;
  }

  public static verifyChain(): boolean {
    const chain = this.getChain();
    for (let i = 1; i < chain.length; i++) {
      const currentBlock = chain[i];
      const previousBlock = chain[i - 1];

      // Re-calculate hash
      const recHash = this.calculateHash(
        currentBlock.index,
        currentBlock.previousHash,
        currentBlock.timestamp,
        currentBlock.data,
        currentBlock.nonce
      );

      if (currentBlock.hash !== recHash) {
        console.error(`[BLOCKCHAIN ALERT] Tampering detected at block #${currentBlock.index}. Hash mismatch.`);
        return false;
      }

      if (currentBlock.previousHash !== previousBlock.hash) {
        console.error(`[BLOCKCHAIN ALERT] Tampering detected at block #${currentBlock.index}. Previous hash mismatch.`);
        return false;
      }
    }
    return true;
  }
}
