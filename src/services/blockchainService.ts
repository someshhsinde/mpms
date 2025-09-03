import { ethers } from 'ethers';
import CryptoJS from 'crypto-js';
import { auditService, AuditEventType, AuditSeverity } from './auditService';
import { securityService } from './securityService';

// Block structure
export interface Block {
  index: number;
  timestamp: string;
  previousHash: string;
  hash: string;
  nonce: number;
  merkleRoot: string;
  transactions: Transaction[];
}

// Transaction structure
export interface Transaction {
  id: string;
  timestamp: string;
  type: TransactionType;
  data: any;
  sender: string;
  signature: string;
  metadata?: {
    prisonerId?: string;
    incidentId?: string;
    recordType?: string;
    action?: string;
  };
}

// Transaction Types
export enum TransactionType {
  PRISONER_RECORD = 'PRISONER_RECORD',
  INCIDENT_LOG = 'INCIDENT_LOG',
  MEDICAL_RECORD = 'MEDICAL_RECORD',
  VISITOR_LOG = 'VISITOR_LOG',
  TRANSFER_RECORD = 'TRANSFER_RECORD',
  DISCIPLINARY_ACTION = 'DISCIPLINARY_ACTION',
  RELEASE_RECORD = 'RELEASE_RECORD',
  EVIDENCE_RECORD = 'EVIDENCE_RECORD',
  COURT_ORDER = 'COURT_ORDER',
  AUDIT_LOG = 'AUDIT_LOG'
}

// Smart Contract Interface
export interface SmartContract {
  address: string;
  abi: any[];
  bytecode: string;
  name: string;
  version: string;
  deployedAt: Date;
}

// Blockchain Network Configuration
export interface NetworkConfig {
  chainId: number;
  networkName: string;
  rpcUrl: string;
  contractAddress?: string;
  gasLimit: number;
  gasPrice: string;
}

// Record verification result
export interface VerificationResult {
  valid: boolean;
  blockNumber?: number;
  transactionHash?: string;
  timestamp?: string;
  signature?: string;
  error?: string;
}

// Blockchain Statistics
export interface BlockchainStats {
  totalBlocks: number;
  totalTransactions: number;
  lastBlockHash: string;
  lastBlockTime: Date;
  averageBlockTime: number;
  networkHashRate: number;
  pendingTransactions: number;
}

// IPFS Integration for large data
export interface IPFSRecord {
  hash: string;
  size: number;
  timestamp: Date;
  metadata: any;
}

// Merkle Tree Node
class MerkleNode {
  left: MerkleNode | null;
  right: MerkleNode | null;
  hash: string;

  constructor(left: MerkleNode | null, right: MerkleNode | null, hash: string) {
    this.left = left;
    this.right = right;
    this.hash = hash;
  }
}

// Blockchain Service Class
export class BlockchainService {
  private chain: Block[] = [];
  private pendingTransactions: Transaction[] = [];
  private difficulty: number = 4;
  private miningReward: number = 100;
  private provider: ethers.JsonRpcProvider | null = null;
  private wallet: ethers.Wallet | null = null;
  private contract: ethers.Contract | null = null;
  private networkConfig: NetworkConfig;
  private ipfsRecords: Map<string, IPFSRecord> = new Map();

  constructor(config?: NetworkConfig) {
    this.networkConfig = config || {
      chainId: 1337, // Local development chain
      networkName: 'Maharashtra Prison Chain',
      rpcUrl: 'http://localhost:8545',
      gasLimit: 3000000,
      gasPrice: '20000000000' // 20 Gwei
    };

    this.initializeBlockchain();
  }

  // Initialize blockchain
  private async initializeBlockchain(): Promise<void> {
    try {
      // Create genesis block
      this.createGenesisBlock();

      // Initialize Ethereum provider
      await this.initializeEthereumProvider();

      // Deploy smart contracts
      await this.deploySmartContracts();

      console.log('Blockchain initialized successfully');
    } catch (error) {
      console.error('Failed to initialize blockchain:', error);
    }
  }

  // Create genesis block
  private createGenesisBlock(): void {
    const genesisBlock: Block = {
      index: 0,
      timestamp: new Date('2024-01-01').toISOString(),
      previousHash: '0',
      hash: '',
      nonce: 0,
      merkleRoot: '',
      transactions: []
    };

    genesisBlock.hash = this.calculateHash(genesisBlock);
    this.chain.push(genesisBlock);
  }

  // Initialize Ethereum provider
  private async initializeEthereumProvider(): Promise<void> {
    try {
      // Connect to Ethereum network
      this.provider = new ethers.JsonRpcProvider(this.networkConfig.rpcUrl);

      // Create wallet (in production, use secure key management)
      const privateKey = import.meta.env.VITE_BLOCKCHAIN_PRIVATE_KEY || 
        '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
      
      this.wallet = new ethers.Wallet(privateKey, this.provider);

      console.log('Connected to blockchain network:', this.networkConfig.networkName);
    } catch (error) {
      console.error('Failed to connect to Ethereum network:', error);
    }
  }

  // Deploy smart contracts
  private async deploySmartContracts(): Promise<void> {
    if (!this.wallet) return;

    try {
      // Prison Record Contract ABI and Bytecode
      const contractABI = [
        'function addRecord(string memory recordHash, uint256 timestamp) public',
        'function getRecord(string memory recordHash) public view returns (uint256)',
        'function verifyRecord(string memory recordHash) public view returns (bool)',
        'event RecordAdded(string indexed recordHash, uint256 timestamp, address indexed sender)'
      ];

      const contractBytecode = '0x608060405234801561001057600080fd5b50...'; // Actual bytecode

      // Check if contract is already deployed
      if (this.networkConfig.contractAddress) {
        this.contract = new ethers.Contract(
          this.networkConfig.contractAddress,
          contractABI,
          this.wallet
        );
      } else {
        // Deploy new contract
        const factory = new ethers.ContractFactory(contractABI, contractBytecode, this.wallet);
        this.contract = await factory.deploy();
        await this.contract.waitForDeployment();
        
        this.networkConfig.contractAddress = await this.contract.getAddress();
        console.log('Smart contract deployed at:', this.networkConfig.contractAddress);
      }
    } catch (error) {
      console.error('Failed to deploy smart contracts:', error);
    }
  }

  // Calculate block hash
  private calculateHash(block: Omit<Block, 'hash'>): string {
    const data = block.index + 
                 block.timestamp + 
                 block.previousHash + 
                 block.nonce + 
                 block.merkleRoot +
                 JSON.stringify(block.transactions);
    
    return CryptoJS.SHA256(data).toString();
  }

  // Calculate Merkle Root
  private calculateMerkleRoot(transactions: Transaction[]): string {
    if (transactions.length === 0) return '';
    
    const leaves = transactions.map(tx => 
      CryptoJS.SHA256(JSON.stringify(tx)).toString()
    );
    
    const tree = this.buildMerkleTree(leaves);
    return tree.hash;
  }

  // Build Merkle Tree
  private buildMerkleTree(leaves: string[]): MerkleNode {
    if (leaves.length === 0) {
      return new MerkleNode(null, null, '');
    }
    
    if (leaves.length === 1) {
      return new MerkleNode(null, null, leaves[0]);
    }

    const nodes: MerkleNode[] = leaves.map(leaf => 
      new MerkleNode(null, null, leaf)
    );

    while (nodes.length > 1) {
      const temp: MerkleNode[] = [];
      
      for (let i = 0; i < nodes.length; i += 2) {
        const left = nodes[i];
        const right = i + 1 < nodes.length ? nodes[i + 1] : left;
        const combinedHash = CryptoJS.SHA256(left.hash + right.hash).toString();
        temp.push(new MerkleNode(left, right, combinedHash));
      }
      
      nodes.length = 0;
      nodes.push(...temp);
    }

    return nodes[0];
  }

  // Mine block (Proof of Work)
  private mineBlock(block: Block): void {
    while (!block.hash.startsWith('0'.repeat(this.difficulty))) {
      block.nonce++;
      block.hash = this.calculateHash(block);
    }
  }

  // Get latest block
  public getLatestBlock(): Block {
    return this.chain[this.chain.length - 1];
  }

  // Create new transaction
  public async createTransaction(
    type: TransactionType,
    data: any,
    metadata?: any
  ): Promise<Transaction> {
    const transaction: Transaction = {
      id: `tx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      type,
      data: await this.encryptSensitiveData(data),
      sender: this.wallet?.address || 'system',
      signature: '',
      metadata
    };

    // Sign transaction
    transaction.signature = await this.signTransaction(transaction);

    // Add to pending transactions
    this.pendingTransactions.push(transaction);

    // Log transaction creation
    await auditService.log({
      eventType: AuditEventType.DATA_CREATE,
      severity: AuditSeverity.INFO,
      resourceType: 'BLOCKCHAIN_TRANSACTION',
      resourceId: transaction.id,
      result: 'SUCCESS',
      metadata: { type, metadata }
    });

    return transaction;
  }

  // Sign transaction
  private async signTransaction(transaction: Transaction): Promise<string> {
    const message = JSON.stringify({
      id: transaction.id,
      timestamp: transaction.timestamp,
      type: transaction.type,
      data: transaction.data,
      sender: transaction.sender
    });

    if (this.wallet) {
      return await this.wallet.signMessage(message);
    }

    return securityService.hash(message, 'SHA256');
  }

  // Verify transaction signature
  public async verifyTransactionSignature(transaction: Transaction): Promise<boolean> {
    const message = JSON.stringify({
      id: transaction.id,
      timestamp: transaction.timestamp,
      type: transaction.type,
      data: transaction.data,
      sender: transaction.sender
    });

    try {
      const recoveredAddress = ethers.verifyMessage(message, transaction.signature);
      return recoveredAddress.toLowerCase() === transaction.sender.toLowerCase();
    } catch (error) {
      return false;
    }
  }

  // Encrypt sensitive data
  private async encryptSensitiveData(data: any): Promise<any> {
    if (typeof data === 'object') {
      const encrypted: any = {};
      
      for (const key in data) {
        if (this.isSensitiveField(key)) {
          encrypted[key] = securityService.encryptAES(JSON.stringify(data[key])).ciphertext;
        } else {
          encrypted[key] = data[key];
        }
      }
      
      return encrypted;
    }
    
    return data;
  }

  // Check if field is sensitive
  private isSensitiveField(fieldName: string): boolean {
    const sensitiveFields = [
      'ssn', 'aadhaar', 'medical', 'psychiatric', 
      'address', 'phone', 'email', 'biometric'
    ];
    
    return sensitiveFields.some(field => 
      fieldName.toLowerCase().includes(field)
    );
  }

  // Mine pending transactions
  public async minePendingTransactions(): Promise<Block | null> {
    if (this.pendingTransactions.length === 0) {
      console.log('No pending transactions to mine');
      return null;
    }

    const block: Block = {
      index: this.chain.length,
      timestamp: new Date().toISOString(),
      previousHash: this.getLatestBlock().hash,
      hash: '',
      nonce: 0,
      merkleRoot: this.calculateMerkleRoot(this.pendingTransactions),
      transactions: [...this.pendingTransactions]
    };

    // Mine the block
    this.mineBlock(block);

    // Add block to chain
    this.chain.push(block);

    // Store on Ethereum if available
    if (this.contract && this.wallet) {
      try {
        const tx = await this.contract.addRecord(
          block.hash,
          Math.floor(Date.now() / 1000)
        );
        await tx.wait();
        console.log('Block stored on Ethereum:', tx.hash);
      } catch (error) {
        console.error('Failed to store block on Ethereum:', error);
      }
    }

    // Clear pending transactions
    this.pendingTransactions = [];

    // Log block creation
    await auditService.log({
      eventType: AuditEventType.DATA_CREATE,
      severity: AuditSeverity.INFO,
      resourceType: 'BLOCKCHAIN_BLOCK',
      resourceId: block.hash,
      result: 'SUCCESS',
      metadata: {
        blockNumber: block.index,
        transactionCount: block.transactions.length
      }
    });

    return block;
  }

  // Add prisoner record to blockchain
  public async addPrisonerRecord(prisonerData: any): Promise<Transaction> {
    // Store large data on IPFS
    const ipfsHash = await this.storeOnIPFS(prisonerData);
    
    const transaction = await this.createTransaction(
      TransactionType.PRISONER_RECORD,
      {
        prisonerId: prisonerData.id,
        name: prisonerData.name,
        entryDate: prisonerData.entryDate,
        ipfsHash, // Reference to full data
        dataHash: securityService.hash(JSON.stringify(prisonerData), 'SHA256')
      },
      { prisonerId: prisonerData.id }
    );

    // Mine immediately for important records
    await this.minePendingTransactions();

    return transaction;
  }

  // Add incident log to blockchain
  public async addIncidentLog(incidentData: any): Promise<Transaction> {
    const transaction = await this.createTransaction(
      TransactionType.INCIDENT_LOG,
      {
        incidentId: incidentData.id,
        type: incidentData.type,
        severity: incidentData.severity,
        timestamp: incidentData.timestamp,
        involvedParties: incidentData.involvedParties,
        dataHash: securityService.hash(JSON.stringify(incidentData), 'SHA256')
      },
      { 
        incidentId: incidentData.id,
        prisonerId: incidentData.prisonerId 
      }
    );

    return transaction;
  }

  // Store data on IPFS (simulated)
  private async storeOnIPFS(data: any): Promise<string> {
    // In production, integrate with actual IPFS
    const dataString = JSON.stringify(data);
    const hash = CryptoJS.SHA256(dataString).toString();
    
    const ipfsRecord: IPFSRecord = {
      hash,
      size: dataString.length,
      timestamp: new Date(),
      metadata: { type: 'prisoner_record' }
    };
    
    this.ipfsRecords.set(hash, ipfsRecord);
    
    return hash;
  }

  // Retrieve from IPFS (simulated)
  public async retrieveFromIPFS(hash: string): Promise<any> {
    const record = this.ipfsRecords.get(hash);
    if (!record) {
      throw new Error('IPFS record not found');
    }
    return record;
  }

  // Verify record integrity
  public async verifyRecord(
    recordHash: string,
    recordData?: any
  ): Promise<VerificationResult> {
    try {
      // Search for transaction in blockchain
      for (const block of this.chain) {
        for (const transaction of block.transactions) {
          if (transaction.data.dataHash === recordHash || 
              transaction.data.ipfsHash === recordHash) {
            
            // Verify on Ethereum if available
            if (this.contract) {
              try {
                const isValid = await this.contract.verifyRecord(recordHash);
                if (!isValid) {
                  return {
                    valid: false,
                    error: 'Record not found on Ethereum blockchain'
                  };
                }
              } catch (error) {
                console.error('Ethereum verification failed:', error);
              }
            }

            // Verify data integrity if provided
            if (recordData) {
              const calculatedHash = securityService.hash(
                JSON.stringify(recordData), 
                'SHA256'
              );
              
              if (calculatedHash !== recordHash) {
                return {
                  valid: false,
                  error: 'Data integrity check failed'
                };
              }
            }

            return {
              valid: true,
              blockNumber: block.index,
              transactionHash: transaction.id,
              timestamp: transaction.timestamp,
              signature: transaction.signature
            };
          }
        }
      }

      return {
        valid: false,
        error: 'Record not found in blockchain'
      };
    } catch (error: any) {
      return {
        valid: false,
        error: error.message
      };
    }
  }

  // Get transaction history for a prisoner
  public getTransactionHistory(prisonerId: string): Transaction[] {
    const transactions: Transaction[] = [];
    
    for (const block of this.chain) {
      for (const transaction of block.transactions) {
        if (transaction.metadata?.prisonerId === prisonerId) {
          transactions.push(transaction);
        }
      }
    }
    
    return transactions.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }

  // Validate blockchain integrity
  public validateChain(): boolean {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // Verify current block hash
      const calculatedHash = this.calculateHash({
        index: currentBlock.index,
        timestamp: currentBlock.timestamp,
        previousHash: currentBlock.previousHash,
        nonce: currentBlock.nonce,
        merkleRoot: currentBlock.merkleRoot,
        transactions: currentBlock.transactions
      });

      if (currentBlock.hash !== calculatedHash) {
        console.error(`Block ${i} has been tampered with`);
        return false;
      }

      // Verify link to previous block
      if (currentBlock.previousHash !== previousBlock.hash) {
        console.error(`Block ${i} is not linked to previous block`);
        return false;
      }

      // Verify proof of work
      if (!currentBlock.hash.startsWith('0'.repeat(this.difficulty))) {
        console.error(`Block ${i} does not meet difficulty requirements`);
        return false;
      }

      // Verify Merkle root
      const calculatedMerkleRoot = this.calculateMerkleRoot(currentBlock.transactions);
      if (currentBlock.merkleRoot !== calculatedMerkleRoot) {
        console.error(`Block ${i} Merkle root is invalid`);
        return false;
      }
    }

    return true;
  }

  // Get blockchain statistics
  public getStatistics(): BlockchainStats {
    let totalTransactions = 0;
    let totalBlockTime = 0;
    
    for (let i = 0; i < this.chain.length; i++) {
      totalTransactions += this.chain[i].transactions.length;
      
      if (i > 0) {
        const currentTime = new Date(this.chain[i].timestamp).getTime();
        const previousTime = new Date(this.chain[i - 1].timestamp).getTime();
        totalBlockTime += currentTime - previousTime;
      }
    }

    const lastBlock = this.getLatestBlock();
    
    return {
      totalBlocks: this.chain.length,
      totalTransactions,
      lastBlockHash: lastBlock.hash,
      lastBlockTime: new Date(lastBlock.timestamp),
      averageBlockTime: this.chain.length > 1 ? totalBlockTime / (this.chain.length - 1) : 0,
      networkHashRate: this.calculateHashRate(),
      pendingTransactions: this.pendingTransactions.length
    };
  }

  // Calculate network hash rate
  private calculateHashRate(): number {
    if (this.chain.length < 2) return 0;
    
    const lastBlock = this.chain[this.chain.length - 1];
    const previousBlock = this.chain[this.chain.length - 2];
    
    const timeDiff = (new Date(lastBlock.timestamp).getTime() - 
                     new Date(previousBlock.timestamp).getTime()) / 1000;
    
    const hashesRequired = Math.pow(2, this.difficulty * 4);
    
    return hashesRequired / timeDiff;
  }

  // Export blockchain data
  public exportChain(): string {
    return JSON.stringify(this.chain, null, 2);
  }

  // Import blockchain data
  public importChain(chainData: string): boolean {
    try {
      const importedChain = JSON.parse(chainData);
      
      // Validate imported chain
      const tempChain = this.chain;
      this.chain = importedChain;
      
      if (this.validateChain()) {
        console.log('Blockchain imported successfully');
        return true;
      } else {
        this.chain = tempChain;
        console.error('Imported blockchain is invalid');
        return false;
      }
    } catch (error) {
      console.error('Failed to import blockchain:', error);
      return false;
    }
  }

  // Create smart contract for prisoner management
  public async deployPrisonerContract(): Promise<string> {
    if (!this.wallet) throw new Error('Wallet not initialized');

    const contractCode = `
      pragma solidity ^0.8.0;
      
      contract PrisonerManagement {
          struct Prisoner {
              string id;
              string name;
              uint256 entryDate;
              uint256 releaseDate;
              string recordHash;
              bool active;
          }
          
          mapping(string => Prisoner) public prisoners;
          mapping(string => string[]) public incidentLogs;
          
          event PrisonerAdded(string id, string name, uint256 entryDate);
          event IncidentLogged(string prisonerId, string incidentHash, uint256 timestamp);
          event PrisonerReleased(string id, uint256 releaseDate);
          
          function addPrisoner(
              string memory _id,
              string memory _name,
              uint256 _entryDate,
              string memory _recordHash
          ) public {
              prisoners[_id] = Prisoner(_id, _name, _entryDate, 0, _recordHash, true);
              emit PrisonerAdded(_id, _name, _entryDate);
          }
          
          function logIncident(string memory _prisonerId, string memory _incidentHash) public {
              incidentLogs[_prisonerId].push(_incidentHash);
              emit IncidentLogged(_prisonerId, _incidentHash, block.timestamp);
          }
          
          function releasePrisoner(string memory _id) public {
              prisoners[_id].active = false;
              prisoners[_id].releaseDate = block.timestamp;
              emit PrisonerReleased(_id, block.timestamp);
          }
          
          function getPrisoner(string memory _id) public view returns (Prisoner memory) {
              return prisoners[_id];
          }
          
          function getIncidents(string memory _prisonerId) public view returns (string[] memory) {
              return incidentLogs[_prisonerId];
          }
      }
    `;

    // In production, compile and deploy the contract
    console.log('Smart contract ready for deployment');
    return '0x' + CryptoJS.SHA256(contractCode).toString().substring(0, 40);
  }

  // Get pending transactions
  public getPendingTransactions(): Transaction[] {
    return [...this.pendingTransactions];
  }

  // Get blockchain
  public getBlockchain(): Block[] {
    return [...this.chain];
  }

  // Search blocks by criteria
  public searchBlocks(criteria: {
    startDate?: Date;
    endDate?: Date;
    transactionType?: TransactionType;
    prisonerId?: string;
  }): Block[] {
    return this.chain.filter(block => {
      // Filter by date
      const blockDate = new Date(block.timestamp);
      if (criteria.startDate && blockDate < criteria.startDate) return false;
      if (criteria.endDate && blockDate > criteria.endDate) return false;
      
      // Filter by transaction criteria
      if (criteria.transactionType || criteria.prisonerId) {
        const hasMatchingTransaction = block.transactions.some(tx => {
          if (criteria.transactionType && tx.type !== criteria.transactionType) return false;
          if (criteria.prisonerId && tx.metadata?.prisonerId !== criteria.prisonerId) return false;
          return true;
        });
        
        if (!hasMatchingTransaction) return false;
      }
      
      return true;
    });
  }
}

// Export singleton instance
export const blockchainService = new BlockchainService();

// Export default
export default BlockchainService;
