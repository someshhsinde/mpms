import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Progress } from './ui/progress';
import { Avatar, AvatarFallback } from './ui/avatar';
import { 
  DollarSign, TrendingUp, TrendingDown, Wallet, ShoppingCart,
  CreditCard, Receipt, FileText, BarChart3, PieChart, LineChart,
  AlertTriangle, CheckCircle, Clock, Calendar, Download, Upload,
  Plus, Minus, ArrowUpRight, ArrowDownRight, Filter, Search,
  Building, Users, Package, Truck, AlertCircle, Info, Settings,
  Calculator, Banknote, HandCoins, CircleDollarSign, Archive
} from 'lucide-react';

interface Budget {
  id: string;
  category: string;
  department: string;
  fiscalYear: string;
  allocated: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  status: 'on-track' | 'warning' | 'critical' | 'surplus';
  lastUpdated: string;
  subCategories: SubCategory[];
}

interface SubCategory {
  name: string;
  allocated: number;
  spent: number;
  items: number;
}

interface Transaction {
  id: string;
  date: string;
  type: 'income' | 'expense' | 'transfer';
  category: string;
  subCategory?: string;
  description: string;
  amount: number;
  paymentMethod: 'cash' | 'check' | 'transfer' | 'card' | 'ach';
  vendor?: string;
  approvedBy: string;
  department: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  invoiceNumber?: string;
  attachments?: string[];
  notes?: string;
}

interface CommissaryAccount {
  id: string;
  inmateId: string;
  inmateName: string;
  inmateNumber: string;
  balance: number;
  spendingLimit: number;
  lastDeposit: string;
  lastPurchase: string;
  transactions: CommissaryTransaction[];
  restrictions: string[];
  trustAccount: number;
  status: 'active' | 'frozen' | 'restricted';
}

interface CommissaryTransaction {
  id: string;
  date: string;
  type: 'deposit' | 'purchase' | 'transfer' | 'adjustment';
  amount: number;
  description: string;
  balance: number;
  authorizedBy?: string;
  items?: CommissaryItem[];
}

interface CommissaryItem {
  name: string;
  quantity: number;
  price: number;
  category: string;
}

interface Vendor {
  id: string;
  name: string;
  category: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  totalSpent: number;
  lastTransaction: string;
  rating: number;
  paymentTerms: string;
  contracts: Contract[];
  status: 'active' | 'inactive' | 'pending';
}

interface Contract {
  id: string;
  contractNumber: string;
  startDate: string;
  endDate: string;
  value: number;
  status: 'active' | 'expired' | 'pending';
  description: string;
}

interface FinancialReport {
  period: string;
  totalRevenue: number;
  totalExpenses: number;
  netIncome: number;
  cashFlow: number;
  outstandingPayables: number;
  outstandingReceivables: number;
  budgetVariance: number;
  categories: CategoryBreakdown[];
}

interface CategoryBreakdown {
  category: string;
  amount: number;
  percentage: number;
  change: number;
}

export function FinanceManagement() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [commissaryAccounts, setCommissaryAccounts] = useState<CommissaryAccount[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [financialReport, setFinancialReport] = useState<FinancialReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dateRange, setDateRange] = useState('month');
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [dialogType, setDialogType] = useState<'transaction' | 'deposit' | 'vendor'>('transaction');

  // Form states
  const [newTransaction, setNewTransaction] = useState({
    type: 'expense',
    category: '',
    description: '',
    amount: '',
    vendor: '',
    department: ''
  });

  useEffect(() => {
    loadFinancialData();
  }, []);

  const loadFinancialData = async () => {
    try {
      setLoading(true);
      // Mock data
      const mockBudgets: Budget[] = [
        {
          id: '1',
          category: 'Personnel',
          department: 'Security',
          fiscalYear: '2024',
          allocated: 5000000,
          spent: 3750000,
          remaining: 1250000,
          percentUsed: 75,
          status: 'on-track',
          lastUpdated: '2024-04-01',
          subCategories: [
            { name: 'Salaries', allocated: 4000000, spent: 3000000, items: 150 },
            { name: 'Benefits', allocated: 800000, spent: 600000, items: 150 },
            { name: 'Training', allocated: 200000, spent: 150000, items: 25 }
          ]
        },
        {
          id: '2',
          category: 'Operations',
          department: 'Facilities',
          fiscalYear: '2024',
          allocated: 2000000,
          spent: 1800000,
          remaining: 200000,
          percentUsed: 90,
          status: 'warning',
          lastUpdated: '2024-04-01',
          subCategories: [
            { name: 'Utilities', allocated: 800000, spent: 750000, items: 12 },
            { name: 'Maintenance', allocated: 600000, spent: 550000, items: 85 },
            { name: 'Supplies', allocated: 600000, spent: 500000, items: 320 }
          ]
        },
        {
          id: '3',
          category: 'Food Services',
          department: 'Kitchen',
          fiscalYear: '2024',
          allocated: 1500000,
          spent: 1100000,
          remaining: 400000,
          percentUsed: 73,
          status: 'on-track',
          lastUpdated: '2024-04-01',
          subCategories: [
            { name: 'Food Supplies', allocated: 1200000, spent: 880000, items: 450 },
            { name: 'Kitchen Equipment', allocated: 200000, spent: 150000, items: 15 },
            { name: 'Contract Services', allocated: 100000, spent: 70000, items: 4 }
          ]
        },
        {
          id: '4',
          category: 'Medical Services',
          department: 'Healthcare',
          fiscalYear: '2024',
          allocated: 3000000,
          spent: 2850000,
          remaining: 150000,
          percentUsed: 95,
          status: 'critical',
          lastUpdated: '2024-04-01',
          subCategories: [
            { name: 'Medical Staff', allocated: 1500000, spent: 1450000, items: 45 },
            { name: 'Medications', allocated: 800000, spent: 780000, items: 1200 },
            { name: 'Equipment', allocated: 700000, spent: 620000, items: 85 }
          ]
        },
        {
          id: '5',
          category: 'Education Programs',
          department: 'Education',
          fiscalYear: '2024',
          allocated: 800000,
          spent: 500000,
          remaining: 300000,
          percentUsed: 62.5,
          status: 'surplus',
          lastUpdated: '2024-04-01',
          subCategories: [
            { name: 'Instructors', allocated: 500000, spent: 320000, items: 25 },
            { name: 'Materials', allocated: 200000, spent: 120000, items: 180 },
            { name: 'Technology', allocated: 100000, spent: 60000, items: 35 }
          ]
        }
      ];

      const mockTransactions: Transaction[] = [
        {
          id: '1',
          date: '2024-04-01',
          type: 'expense',
          category: 'Food Services',
          subCategory: 'Food Supplies',
          description: 'Weekly food supplies order',
          amount: 25000,
          paymentMethod: 'ach',
          vendor: 'Premier Food Distributors',
          approvedBy: 'John Smith',
          department: 'Kitchen',
          status: 'completed',
          invoiceNumber: 'INV-2024-0401'
        },
        {
          id: '2',
          date: '2024-04-02',
          type: 'expense',
          category: 'Medical Services',
          subCategory: 'Medications',
          description: 'Monthly pharmaceutical supplies',
          amount: 45000,
          paymentMethod: 'check',
          vendor: 'MedSupply Corp',
          approvedBy: 'Dr. Sarah Chen',
          department: 'Healthcare',
          status: 'approved',
          invoiceNumber: 'INV-2024-0402'
        },
        {
          id: '3',
          date: '2024-04-03',
          type: 'income',
          category: 'State Funding',
          description: 'Q2 State allocation',
          amount: 2500000,
          paymentMethod: 'transfer',
          approvedBy: 'Finance Director',
          department: 'Administration',
          status: 'completed'
        },
        {
          id: '4',
          date: '2024-04-03',
          type: 'expense',
          category: 'Operations',
          subCategory: 'Utilities',
          description: 'Electricity bill - March',
          amount: 65000,
          paymentMethod: 'ach',
          vendor: 'State Power Company',
          approvedBy: 'Facilities Manager',
          department: 'Facilities',
          status: 'pending',
          invoiceNumber: 'ELEC-2024-03'
        },
        {
          id: '5',
          date: '2024-04-04',
          type: 'expense',
          category: 'Personnel',
          subCategory: 'Salaries',
          description: 'Bi-weekly payroll',
          amount: 385000,
          paymentMethod: 'ach',
          approvedBy: 'HR Director',
          department: 'Human Resources',
          status: 'completed'
        }
      ];

      const mockCommissaryAccounts: CommissaryAccount[] = [
        {
          id: '1',
          inmateId: 'INM001',
          inmateName: 'John Smith',
          inmateNumber: 'A2847',
          balance: 125.50,
          spendingLimit: 200,
          lastDeposit: '2024-03-28',
          lastPurchase: '2024-04-02',
          trustAccount: 450.00,
          status: 'active',
          restrictions: [],
          transactions: [
            {
              id: '1',
              date: '2024-04-02',
              type: 'purchase',
              amount: -35.50,
              description: 'Commissary purchase',
              balance: 125.50,
              items: [
                { name: 'Soap', quantity: 2, price: 3.50, category: 'Hygiene' },
                { name: 'Snacks', quantity: 5, price: 2.50, category: 'Food' },
                { name: 'Writing Paper', quantity: 1, price: 5.00, category: 'Stationery' }
              ]
            },
            {
              id: '2',
              date: '2024-03-28',
              type: 'deposit',
              amount: 100.00,
              description: 'Family deposit',
              balance: 161.00,
              authorizedBy: 'Finance Office'
            }
          ]
        },
        {
          id: '2',
          inmateId: 'INM002',
          inmateName: 'Michael Johnson',
          inmateNumber: 'B3521',
          balance: 45.75,
          spendingLimit: 150,
          lastDeposit: '2024-03-15',
          lastPurchase: '2024-04-01',
          trustAccount: 200.00,
          status: 'active',
          restrictions: ['No tobacco products'],
          transactions: [
            {
              id: '3',
              date: '2024-04-01',
              type: 'purchase',
              amount: -22.25,
              description: 'Commissary purchase',
              balance: 45.75,
              items: [
                { name: 'Shampoo', quantity: 1, price: 4.50, category: 'Hygiene' },
                { name: 'Deodorant', quantity: 1, price: 3.75, category: 'Hygiene' },
                { name: 'Chips', quantity: 3, price: 2.00, category: 'Food' }
              ]
            }
          ]
        },
        {
          id: '3',
          inmateId: 'INM003',
          inmateName: 'Robert Williams',
          inmateNumber: 'C1892',
          balance: 12.30,
          spendingLimit: 100,
          lastDeposit: '2024-02-20',
          lastPurchase: '2024-03-30',
          trustAccount: 50.00,
          status: 'restricted',
          restrictions: ['Limited to essentials only'],
          transactions: []
        }
      ];

      const mockVendors: Vendor[] = [
        {
          id: '1',
          name: 'Premier Food Distributors',
          category: 'Food Services',
          contactPerson: 'Mike Wilson',
          phone: '555-0100',
          email: 'mike@premierfood.com',
          address: '123 Supply Road, City, State 12345',
          totalSpent: 450000,
          lastTransaction: '2024-04-01',
          rating: 4.5,
          paymentTerms: 'Net 30',
          status: 'active',
          contracts: [
            {
              id: '1',
              contractNumber: 'CTR-2024-001',
              startDate: '2024-01-01',
              endDate: '2024-12-31',
              value: 600000,
              status: 'active',
              description: 'Annual food supply contract'
            }
          ]
        },
        {
          id: '2',
          name: 'MedSupply Corp',
          category: 'Medical Services',
          contactPerson: 'Dr. Lisa Brown',
          phone: '555-0200',
          email: 'lisa@medsupply.com',
          address: '456 Medical Plaza, City, State 12346',
          totalSpent: 780000,
          lastTransaction: '2024-04-02',
          rating: 4.8,
          paymentTerms: 'Net 45',
          status: 'active',
          contracts: [
            {
              id: '2',
              contractNumber: 'CTR-2024-002',
              startDate: '2024-01-01',
              endDate: '2024-12-31',
              value: 1000000,
              status: 'active',
              description: 'Pharmaceutical supplies contract'
            }
          ]
        },
        {
          id: '3',
          name: 'State Power Company',
          category: 'Utilities',
          contactPerson: 'James Taylor',
          phone: '555-0300',
          email: 'billing@statepower.com',
          address: '789 Energy Ave, City, State 12347',
          totalSpent: 520000,
          lastTransaction: '2024-04-03',
          rating: 4.0,
          paymentTerms: 'Due on receipt',
          status: 'active',
          contracts: []
        }
      ];

      const mockReport: FinancialReport = {
        period: 'Q1 2024',
        totalRevenue: 8500000,
        totalExpenses: 7850000,
        netIncome: 650000,
        cashFlow: 450000,
        outstandingPayables: 320000,
        outstandingReceivables: 180000,
        budgetVariance: -2.5,
        categories: [
          { category: 'Personnel', amount: 3750000, percentage: 47.8, change: 2.3 },
          { category: 'Operations', amount: 1800000, percentage: 22.9, change: -1.5 },
          { category: 'Medical Services', amount: 1450000, percentage: 18.5, change: 5.2 },
          { category: 'Food Services', amount: 550000, percentage: 7.0, change: -0.8 },
          { category: 'Education', amount: 300000, percentage: 3.8, change: 1.2 }
        ]
      };

      setBudgets(mockBudgets);
      setTransactions(mockTransactions);
      setCommissaryAccounts(mockCommissaryAccounts);
      setVendors(mockVendors);
      setFinancialReport(mockReport);
    } catch (error) {
      console.error('Error loading financial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': case 'active': case 'completed': case 'surplus': return 'secondary';
      case 'warning': case 'pending': return 'default';
      case 'critical': case 'rejected': return 'destructive';
      case 'frozen': case 'restricted': return 'outline';
      default: return 'outline';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatCurrencyDecimal = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  // Calculate statistics
  const stats = {
    totalBudget: budgets.reduce((acc, b) => acc + b.allocated, 0),
    totalSpent: budgets.reduce((acc, b) => acc + b.spent, 0),
    totalRemaining: budgets.reduce((acc, b) => acc + b.remaining, 0),
    pendingTransactions: transactions.filter(t => t.status === 'pending').length,
    activeVendors: vendors.filter(v => v.status === 'active').length,
    commissaryBalance: commissaryAccounts.reduce((acc, a) => acc + a.balance, 0)
  };

  const overallBudgetUsage = stats.totalBudget > 0 ? (stats.totalSpent / stats.totalBudget) * 100 : 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-medium">Finance Management</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="h-20 bg-muted rounded"></div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Finance Management</h1>
          <p className="text-muted-foreground">Budget tracking, expenses, and financial reporting</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Transaction
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[600px]">
              <DialogHeader>
                <DialogTitle>
                  {dialogType === 'transaction' && 'New Transaction'}
                  {dialogType === 'deposit' && 'Commissary Deposit'}
                  {dialogType === 'vendor' && 'Add Vendor'}
                </DialogTitle>
              </DialogHeader>
              <Tabs value={dialogType} onValueChange={(v) => setDialogType(v as any)}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="transaction">Transaction</TabsTrigger>
                  <TabsTrigger value="deposit">Deposit</TabsTrigger>
                  <TabsTrigger value="vendor">Vendor</TabsTrigger>
                </TabsList>
                <TabsContent value="transaction" className="space-y-4">
                  <div className="grid gap-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="type">Type</Label>
                        <Select value={newTransaction.type} onValueChange={(value) => 
                          setNewTransaction(prev => ({ ...prev, type: value }))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="expense">Expense</SelectItem>
                            <SelectItem value="income">Income</SelectItem>
                            <SelectItem value="transfer">Transfer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="category">Category</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="personnel">Personnel</SelectItem>
                            <SelectItem value="operations">Operations</SelectItem>
                            <SelectItem value="medical">Medical Services</SelectItem>
                            <SelectItem value="food">Food Services</SelectItem>
                            <SelectItem value="education">Education</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Description</Label>
                      <Input id="description" placeholder="Enter transaction description" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="amount">Amount</Label>
                        <Input id="amount" type="number" placeholder="0.00" />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="vendor">Vendor</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select vendor" />
                          </SelectTrigger>
                          <SelectContent>
                            {vendors.map(v => (
                              <SelectItem key={v.id} value={v.id}>{v.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowAddDialog(false)}>
                  Save Transaction
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Budget</p>
              <p className="text-2xl font-medium">{formatCurrency(stats.totalBudget)}</p>
            </div>
            <CircleDollarSign className="h-8 w-8 text-primary opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Spent</p>
              <p className="text-2xl font-medium">{formatCurrency(stats.totalSpent)}</p>
              <p className="text-xs text-muted-foreground mt-1">{overallBudgetUsage.toFixed(1)}% used</p>
            </div>
            <TrendingDown className="h-8 w-8 text-red-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Remaining</p>
              <p className="text-2xl font-medium">{formatCurrency(stats.totalRemaining)}</p>
            </div>
            <Wallet className="h-8 w-8 text-green-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Pending</p>
              <p className="text-2xl font-medium">{stats.pendingTransactions}</p>
              <p className="text-xs text-muted-foreground mt-1">Transactions</p>
            </div>
            <Clock className="h-8 w-8 text-orange-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Vendors</p>
              <p className="text-2xl font-medium">{stats.activeVendors}</p>
              <p className="text-xs text-muted-foreground mt-1">Active</p>
            </div>
            <Building className="h-8 w-8 text-blue-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Commissary</p>
              <p className="text-2xl font-medium">{formatCurrencyDecimal(stats.commissaryBalance)}</p>
              <p className="text-xs text-muted-foreground mt-1">Total Balance</p>
            </div>
            <ShoppingCart className="h-8 w-8 text-purple-500 opacity-20" />
          </div>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="budget">Budget</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="commissary">Commissary</TabsTrigger>
          <TabsTrigger value="vendors">Vendors</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {financialReport && (
            <>
              {/* Financial Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Revenue vs Expenses</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Revenue</span>
                          <span className="font-medium">{formatCurrency(financialReport.totalRevenue)}</span>
                        </div>
                        <Progress value={100} className="h-2 bg-green-100" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Expenses</span>
                          <span className="font-medium">{formatCurrency(financialReport.totalExpenses)}</span>
                        </div>
                        <Progress 
                          value={(financialReport.totalExpenses / financialReport.totalRevenue) * 100} 
                          className="h-2"
                        />
                      </div>
                      <div className="pt-2 border-t">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">Net Income</span>
                          <span className={`font-bold ${financialReport.netIncome > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(financialReport.netIncome)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Cash Flow Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Available Cash</span>
                        <span className="font-medium">{formatCurrency(financialReport.cashFlow)}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Payables</span>
                        <span className="font-medium text-red-600">
                          -{formatCurrency(financialReport.outstandingPayables)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">Receivables</span>
                        <span className="font-medium text-green-600">
                          +{formatCurrency(financialReport.outstandingReceivables)}
                        </span>
                      </div>
                      <div className="pt-2 border-t">
                        <div className="flex justify-between">
                          <span className="text-sm font-medium">Net Position</span>
                          <span className="font-bold">
                            {formatCurrency(
                              financialReport.cashFlow - financialReport.outstandingPayables + financialReport.outstandingReceivables
                            )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Expense Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {financialReport.categories.slice(0, 5).map((cat) => (
                        <div key={cat.category}>
                          <div className="flex justify-between text-sm mb-1">
                            <span>{cat.category}</span>
                            <span className="font-medium">{cat.percentage.toFixed(1)}%</span>
                          </div>
                          <Progress value={cat.percentage} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Budget Status by Department */}
              <Card>
                <CardHeader>
                  <CardTitle>Budget Status by Department</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {budgets.map((budget) => (
                      <div key={budget.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-medium">{budget.category}</h4>
                            <Badge variant={getStatusColor(budget.status)}>
                              {budget.status}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm text-muted-foreground">
                              <span>Budget: {formatCurrency(budget.allocated)}</span>
                              <span>Spent: {formatCurrency(budget.spent)}</span>
                              <span>Remaining: {formatCurrency(budget.remaining)}</span>
                            </div>
                            <Progress value={budget.percentUsed} className="h-2" />
                            <p className="text-xs text-muted-foreground text-right">
                              {budget.percentUsed}% utilized
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="budget" className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="personnel">Personnel</SelectItem>
                  <SelectItem value="operations">Operations</SelectItem>
                  <SelectItem value="medical">Medical Services</SelectItem>
                  <SelectItem value="food">Food Services</SelectItem>
                  <SelectItem value="education">Education</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Budget Settings
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {budgets.map((budget) => (
              <Card key={budget.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{budget.category}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        {budget.department} • FY {budget.fiscalYear}
                      </p>
                    </div>
                    <Badge variant={getStatusColor(budget.status)} className="text-sm">
                      {budget.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Allocated</p>
                      <p className="text-xl font-medium">{formatCurrency(budget.allocated)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Spent</p>
                      <p className="text-xl font-medium">{formatCurrency(budget.spent)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Remaining</p>
                      <p className="text-xl font-medium">{formatCurrency(budget.remaining)}</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Budget Utilization</span>
                      <span className="font-medium">{budget.percentUsed}%</span>
                    </div>
                    <Progress value={budget.percentUsed} className="h-3" />
                  </div>

                  {budget.subCategories.length > 0 && (
                    <div className="space-y-2 pt-2 border-t">
                      <p className="text-sm font-medium mb-2">Subcategories</p>
                      {budget.subCategories.map((sub) => (
                        <div key={sub.name} className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{sub.name}</span>
                          <div className="flex items-center gap-4">
                            <span>{formatCurrency(sub.spent)} / {formatCurrency(sub.allocated)}</span>
                            <Progress 
                              value={(sub.spent / sub.allocated) * 100} 
                              className="w-20 h-2"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2">
                    <p className="text-xs text-muted-foreground">
                      Last updated: {budget.lastUpdated}
                    </p>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-sm"
              />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-full ${
                        transaction.type === 'income' ? 'bg-green-100' : 
                        transaction.type === 'expense' ? 'bg-red-100' : 'bg-blue-100'
                      }`}>
                        {transaction.type === 'income' ? 
                          <ArrowDownRight className="h-5 w-5 text-green-600" /> :
                          transaction.type === 'expense' ?
                          <ArrowUpRight className="h-5 w-5 text-red-600" /> :
                          <ArrowUpRight className="h-5 w-5 text-blue-600" />
                        }
                      </div>
                      <div>
                        <p className="font-medium">{transaction.description}</p>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground">
                          <span>{transaction.date}</span>
                          <span>•</span>
                          <span>{transaction.category}</span>
                          {transaction.vendor && (
                            <>
                              <span>•</span>
                              <span>{transaction.vendor}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className={`text-lg font-medium ${
                          transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'income' ? '+' : '-'}
                          {formatCurrency(transaction.amount)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {transaction.paymentMethod}
                        </p>
                      </div>
                      <Badge variant={getStatusColor(transaction.status)}>
                        {transaction.status}
                      </Badge>
                      <Button size="sm" variant="outline">
                        <Receipt className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="commissary" className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search by inmate name or number..."
                className="max-w-sm"
              />
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Deposit
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {commissaryAccounts.map((account) => (
              <Card key={account.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          {account.inmateName.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">
                          {account.inmateName} - {account.inmateNumber}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          ID: {account.inmateId}
                        </p>
                      </div>
                    </div>
                    <Badge variant={getStatusColor(account.status)}>
                      {account.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Commissary Balance</p>
                      <p className="text-xl font-medium">{formatCurrencyDecimal(account.balance)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Trust Account</p>
                      <p className="text-xl font-medium">{formatCurrencyDecimal(account.trustAccount)}</p>
                    </div>
                  </div>

                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Spending Limit</span>
                      <span>{formatCurrencyDecimal(account.spendingLimit)}/week</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Deposit</span>
                      <span>{account.lastDeposit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Purchase</span>
                      <span>{account.lastPurchase}</span>
                    </div>
                  </div>

                  {account.restrictions.length > 0 && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        <strong>Restrictions:</strong> {account.restrictions.join(', ')}
                      </AlertDescription>
                    </Alert>
                  )}

                  {account.transactions.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Recent Transactions</p>
                      {account.transactions.slice(0, 2).map((trans) => (
                        <div key={trans.id} className="flex justify-between text-sm">
                          <span className="text-muted-foreground">
                            {trans.date} - {trans.description}
                          </span>
                          <span className={trans.amount > 0 ? 'text-green-600' : 'text-red-600'}>
                            {trans.amount > 0 ? '+' : ''}{formatCurrencyDecimal(trans.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" className="flex-1">
                      <HandCoins className="h-4 w-4 mr-1" />
                      Deposit
                    </Button>
                    <Button size="sm" variant="outline" className="flex-1">
                      <FileText className="h-4 w-4 mr-1" />
                      Statement
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="vendors" className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search vendors..."
                className="max-w-sm"
              />
              <Select>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="food">Food Services</SelectItem>
                  <SelectItem value="medical">Medical Services</SelectItem>
                  <SelectItem value="utilities">Utilities</SelectItem>
                  <SelectItem value="supplies">Supplies</SelectItem>
                </SelectContent>
              </Select>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Vendor
              </Button>
            </div>
          </Card>

          <div className="grid grid-cols-1 gap-4">
            {vendors.map((vendor) => (
              <Card key={vendor.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{vendor.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{vendor.category}</p>
                    </div>
                    <Badge variant={getStatusColor(vendor.status)}>
                      {vendor.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Contact</p>
                      <p className="font-medium">{vendor.contactPerson}</p>
                      <p className="text-xs text-muted-foreground">{vendor.phone}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Spent</p>
                      <p className="font-medium">{formatCurrency(vendor.totalSpent)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Payment Terms</p>
                      <p className="font-medium">{vendor.paymentTerms}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Rating</p>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`h-4 w-4 ${
                              i < Math.floor(vendor.rating)
                                ? 'text-yellow-500'
                                : 'text-gray-300'
                            }`}
                          >
                            ★
                          </div>
                        ))}
                        <span className="text-sm ml-1">{vendor.rating}</span>
                      </div>
                    </div>
                  </div>

                  {vendor.contracts.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Active Contracts</p>
                      {vendor.contracts.map((contract) => (
                        <div key={contract.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div>
                            <p className="text-sm font-medium">{contract.contractNumber}</p>
                            <p className="text-xs text-muted-foreground">{contract.description}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium">{formatCurrency(contract.value)}</p>
                            <p className="text-xs text-muted-foreground">
                              Expires: {contract.endDate}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2">
                    <p className="text-xs text-muted-foreground">
                      Last transaction: {vendor.lastTransaction}
                    </p>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">
                        <FileText className="h-4 w-4 mr-1" />
                        Contracts
                      </Button>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
