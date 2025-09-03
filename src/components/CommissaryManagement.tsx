import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Progress } from './ui/progress';
import { ScrollArea } from './ui/scroll-area';
import { Checkbox } from './ui/checkbox';
import { 
  ShoppingCart, Package, DollarSign, TrendingUp, AlertTriangle,
  Search, Filter, Download, Upload, Plus, Minus, Edit, Trash2,
  CheckCircle, XCircle, Clock, Users, BarChart3, PieChart,
  CreditCard, Wallet, Receipt, ShoppingBag, Archive, RefreshCw,
  AlertCircle, Info, ChevronRight, Calendar, Truck, Box
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart as RechartsPieChart, Pie,
  Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  maxPerOrder: number;
  unit: string;
  barcode: string;
  supplier: string;
  restricted: boolean;
  popular: boolean;
  lastRestocked: string;
}

interface InmateAccount {
  id: string;
  inmateId: string;
  inmateName: string;
  balance: number;
  spendingLimit: number;
  weeklySpent: number;
  monthlySpent: number;
  status: 'active' | 'frozen' | 'restricted';
  lastPurchase: string;
  trustFund: number;
  earnings: number;
}

interface Order {
  id: string;
  inmateId: string;
  inmateName: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'approved' | 'processing' | 'ready' | 'delivered' | 'cancelled';
  orderDate: string;
  deliveryDate: string;
  cellBlock: string;
  paymentMethod: 'account' | 'trust' | 'earnings';
}

interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface Transaction {
  id: string;
  inmateId: string;
  inmateName: string;
  type: 'purchase' | 'deposit' | 'transfer' | 'refund';
  amount: number;
  balance: number;
  timestamp: string;
  description: string;
  status: 'completed' | 'pending' | 'failed';
}

interface Supplier {
  id: string;
  name: string;
  contact: string;
  email: string;
  phone: string;
  address: string;
  products: number;
  lastDelivery: string;
  nextDelivery: string;
  rating: number;
}

export function CommissaryManagement() {
  const [selectedTab, setSelectedTab] = useState('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Mock products
  const products: Product[] = [
    {
      id: 'PRD001',
      name: 'Ramen Noodles',
      category: 'Food',
      price: 1.50,
      cost: 0.75,
      stock: 500,
      minStock: 100,
      maxPerOrder: 10,
      unit: 'pack',
      barcode: '123456789',
      supplier: 'Food Distributors Inc',
      restricted: false,
      popular: true,
      lastRestocked: '2024-01-10'
    },
    {
      id: 'PRD002',
      name: 'Toothpaste',
      category: 'Hygiene',
      price: 3.50,
      cost: 2.00,
      stock: 200,
      minStock: 50,
      maxPerOrder: 2,
      unit: 'tube',
      barcode: '234567890',
      supplier: 'Healthcare Supplies Co',
      restricted: false,
      popular: true,
      lastRestocked: '2024-01-08'
    },
    {
      id: 'PRD003',
      name: 'Writing Paper',
      category: 'Stationery',
      price: 2.00,
      cost: 1.00,
      stock: 300,
      minStock: 75,
      maxPerOrder: 5,
      unit: 'pad',
      barcode: '345678901',
      supplier: 'Office Supplies Ltd',
      restricted: false,
      popular: false,
      lastRestocked: '2024-01-05'
    },
    {
      id: 'PRD004',
      name: 'Instant Coffee',
      category: 'Beverages',
      price: 5.00,
      cost: 3.00,
      stock: 150,
      minStock: 40,
      maxPerOrder: 3,
      unit: 'jar',
      barcode: '456789012',
      supplier: 'Food Distributors Inc',
      restricted: false,
      popular: true,
      lastRestocked: '2024-01-09'
    },
    {
      id: 'PRD005',
      name: 'Playing Cards',
      category: 'Recreation',
      price: 4.00,
      cost: 2.50,
      stock: 75,
      minStock: 20,
      maxPerOrder: 1,
      unit: 'deck',
      barcode: '567890123',
      supplier: 'Recreation Supplies',
      restricted: true,
      popular: false,
      lastRestocked: '2024-01-07'
    }
  ];

  // Mock inmate accounts
  const inmateAccounts: InmateAccount[] = [
    {
      id: 'ACC001',
      inmateId: 'INM001',
      inmateName: 'John Smith',
      balance: 125.50,
      spendingLimit: 50.00,
      weeklySpent: 35.00,
      monthlySpent: 142.00,
      status: 'active',
      lastPurchase: '2 days ago',
      trustFund: 200.00,
      earnings: 45.00
    },
    {
      id: 'ACC002',
      inmateId: 'INM002',
      inmateName: 'Michael Johnson',
      balance: 45.25,
      spendingLimit: 50.00,
      weeklySpent: 48.00,
      monthlySpent: 185.00,
      status: 'restricted',
      lastPurchase: '1 day ago',
      trustFund: 50.00,
      earnings: 30.00
    },
    {
      id: 'ACC003',
      inmateId: 'INM003',
      inmateName: 'Robert Davis',
      balance: 0.00,
      spendingLimit: 0.00,
      weeklySpent: 0.00,
      monthlySpent: 0.00,
      status: 'frozen',
      lastPurchase: '2 weeks ago',
      trustFund: 15.00,
      earnings: 0.00
    },
    {
      id: 'ACC004',
      inmateId: 'INM004',
      inmateName: 'William Brown',
      balance: 82.75,
      spendingLimit: 75.00,
      weeklySpent: 22.50,
      monthlySpent: 98.00,
      status: 'active',
      lastPurchase: '3 days ago',
      trustFund: 150.00,
      earnings: 60.00
    }
  ];

  // Mock orders
  const orders: Order[] = [
    {
      id: 'ORD001',
      inmateId: 'INM001',
      inmateName: 'John Smith',
      items: [
        { productId: 'PRD001', productName: 'Ramen Noodles', quantity: 5, price: 1.50, subtotal: 7.50 },
        { productId: 'PRD002', productName: 'Toothpaste', quantity: 1, price: 3.50, subtotal: 3.50 }
      ],
      total: 11.00,
      status: 'processing',
      orderDate: '2024-01-15 10:30',
      deliveryDate: '2024-01-16 14:00',
      cellBlock: 'Block A',
      paymentMethod: 'account'
    },
    {
      id: 'ORD002',
      inmateId: 'INM002',
      inmateName: 'Michael Johnson',
      items: [
        { productId: 'PRD004', productName: 'Instant Coffee', quantity: 2, price: 5.00, subtotal: 10.00 },
        { productId: 'PRD003', productName: 'Writing Paper', quantity: 3, price: 2.00, subtotal: 6.00 }
      ],
      total: 16.00,
      status: 'pending',
      orderDate: '2024-01-15 11:45',
      deliveryDate: '2024-01-16 14:00',
      cellBlock: 'Block B',
      paymentMethod: 'trust'
    },
    {
      id: 'ORD003',
      inmateId: 'INM004',
      inmateName: 'William Brown',
      items: [
        { productId: 'PRD001', productName: 'Ramen Noodles', quantity: 10, price: 1.50, subtotal: 15.00 }
      ],
      total: 15.00,
      status: 'delivered',
      orderDate: '2024-01-14 09:00',
      deliveryDate: '2024-01-15 14:00',
      cellBlock: 'Block C',
      paymentMethod: 'earnings'
    }
  ];

  // Mock transactions
  const transactions: Transaction[] = [
    {
      id: 'TRX001',
      inmateId: 'INM001',
      inmateName: 'John Smith',
      type: 'purchase',
      amount: -11.00,
      balance: 125.50,
      timestamp: '2024-01-15 10:30',
      description: 'Commissary Order #ORD001',
      status: 'completed'
    },
    {
      id: 'TRX002',
      inmateId: 'INM001',
      inmateName: 'John Smith',
      type: 'deposit',
      amount: 50.00,
      balance: 136.50,
      timestamp: '2024-01-14 15:00',
      description: 'Family deposit',
      status: 'completed'
    },
    {
      id: 'TRX003',
      inmateId: 'INM002',
      inmateName: 'Michael Johnson',
      type: 'purchase',
      amount: -16.00,
      balance: 45.25,
      timestamp: '2024-01-15 11:45',
      description: 'Commissary Order #ORD002',
      status: 'pending'
    }
  ];

  // Mock suppliers
  const suppliers: Supplier[] = [
    {
      id: 'SUP001',
      name: 'Food Distributors Inc',
      contact: 'John Supplier',
      email: 'contact@fooddist.com',
      phone: '555-0101',
      address: '123 Distribution Way',
      products: 45,
      lastDelivery: '2024-01-10',
      nextDelivery: '2024-01-17',
      rating: 4.5
    },
    {
      id: 'SUP002',
      name: 'Healthcare Supplies Co',
      contact: 'Jane Medical',
      email: 'orders@healthcare.com',
      phone: '555-0102',
      address: '456 Medical Plaza',
      products: 28,
      lastDelivery: '2024-01-08',
      nextDelivery: '2024-01-15',
      rating: 4.8
    }
  ];

  // Analytics data
  const salesData = [
    { day: 'Mon', sales: 1250, orders: 42 },
    { day: 'Tue', sales: 1180, orders: 38 },
    { day: 'Wed', sales: 1320, orders: 45 },
    { day: 'Thu', sales: 1450, orders: 48 },
    { day: 'Fri', sales: 1680, orders: 56 },
    { day: 'Sat', sales: 1420, orders: 47 },
    { day: 'Sun', sales: 980, orders: 32 }
  ];

  const categoryDistribution = [
    { category: 'Food', value: 45, color: '#0088FE' },
    { category: 'Hygiene', value: 25, color: '#00C49F' },
    { category: 'Stationery', value: 15, color: '#FFBB28' },
    { category: 'Beverages', value: 10, color: '#FF8042' },
    { category: 'Recreation', value: 5, color: '#8884D8' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'frozen': return 'bg-red-100 text-red-800';
      case 'restricted': return 'bg-yellow-100 text-yellow-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      case 'ready': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.name === 'sales' ? `$${entry.value}` : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Commissary Management</h1>
          <p className="text-muted-foreground">Manage inventory, orders, and inmate accounts</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Import
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Order
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <ShoppingCart className="h-5 w-5 text-blue-600" />
              <Badge variant="outline">Today</Badge>
            </div>
            <p className="text-2xl font-bold">$1,680</p>
            <p className="text-xs text-muted-foreground">Daily Sales</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+12% from yesterday</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Package className="h-5 w-5 text-purple-600" />
              <Badge variant="outline">Active</Badge>
            </div>
            <p className="text-2xl font-bold">56</p>
            <p className="text-xs text-muted-foreground">Pending Orders</p>
            <div className="flex items-center gap-1 mt-2">
              <Clock className="h-3 w-3 text-orange-600" />
              <span className="text-xs text-orange-600">12 urgent</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Box className="h-5 w-5 text-green-600" />
              <Badge variant="outline">Stock</Badge>
            </div>
            <p className="text-2xl font-bold">1,425</p>
            <p className="text-xs text-muted-foreground">Total Items</p>
            <div className="flex items-center gap-1 mt-2">
              <AlertTriangle className="h-3 w-3 text-yellow-600" />
              <span className="text-xs text-yellow-600">8 low stock</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Wallet className="h-5 w-5 text-orange-600" />
              <Badge variant="outline">Accounts</Badge>
            </div>
            <p className="text-2xl font-bold">$45,280</p>
            <p className="text-xs text-muted-foreground">Total Balance</p>
            <div className="flex items-center gap-1 mt-2">
              <Users className="h-3 w-3 text-blue-600" />
              <span className="text-xs text-blue-600">1,847 active</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="orders">Orders</TabsTrigger>
          <TabsTrigger value="accounts">Accounts</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-6">
          {/* Inventory Filters */}
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="food">Food</SelectItem>
                <SelectItem value="hygiene">Hygiene</SelectItem>
                <SelectItem value="stationery">Stationery</SelectItem>
                <SelectItem value="beverages">Beverages</SelectItem>
                <SelectItem value="recreation">Recreation</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>

          {/* Products Table */}
          <Card>
            <CardHeader>
              <CardTitle>Product Inventory</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {products.map((product) => (
                  <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${
                        product.category === 'Food' ? 'bg-blue-100' :
                        product.category === 'Hygiene' ? 'bg-green-100' :
                        product.category === 'Stationery' ? 'bg-purple-100' :
                        product.category === 'Beverages' ? 'bg-orange-100' :
                        'bg-gray-100'
                      }`}>
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{product.name}</p>
                          {product.popular && (
                            <Badge variant="secondary" className="text-xs">Popular</Badge>
                          )}
                          {product.restricted && (
                            <Badge variant="destructive" className="text-xs">Restricted</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>SKU: {product.id}</span>
                          <span>Category: {product.category}</span>
                          <span>Supplier: {product.supplier}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="font-medium">${product.price.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">Cost: ${product.cost.toFixed(2)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{product.stock} {product.unit}s</p>
                        <Progress 
                          value={(product.stock / (product.minStock * 5)) * 100} 
                          className="w-20 h-2 mt-1"
                        />
                        {product.stock <= product.minStock && (
                          <p className="text-xs text-red-600 mt-1">Low stock</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="outline">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Low Stock Alert */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Low Stock Alert</AlertTitle>
            <AlertDescription>
              8 products are below minimum stock levels. Consider placing restock orders soon.
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent value="orders" className="space-y-6">
          {/* Orders List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Recent Orders</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="processing">Processing</SelectItem>
                      <SelectItem value="ready">Ready</SelectItem>
                      <SelectItem value="delivered">Delivered</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm">Process Batch</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {orders.map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <ShoppingBag className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">Order #{order.id}</p>
                          <Badge className={getStatusColor(order.status)}>
                            {order.status.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>{order.inmateName} ({order.inmateId})</span>
                          <span>{order.cellBlock}</span>
                          <span>{order.items.length} items</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-bold">${order.total.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">{order.paymentMethod}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">{order.orderDate}</p>
                        <p className="text-xs text-muted-foreground">Delivery: {order.deliveryDate}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => setSelectedOrder(order)}>
                          View
                        </Button>
                        {order.status === 'pending' && (
                          <Button size="sm" variant="default">Approve</Button>
                        )}
                        {order.status === 'processing' && (
                          <Button size="sm" variant="secondary">Ready</Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Order Queue Status */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold">12</p>
                    <p className="text-xs text-muted-foreground">Pending Approval</p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold">28</p>
                    <p className="text-xs text-muted-foreground">Processing</p>
                  </div>
                  <Package className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold">16</p>
                    <p className="text-xs text-muted-foreground">Ready for Pickup</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold">145</p>
                    <p className="text-xs text-muted-foreground">Delivered Today</p>
                  </div>
                  <Truck className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="accounts" className="space-y-6">
          {/* Accounts Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Inmate Accounts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {inmateAccounts.map((account) => (
                    <div key={account.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <Wallet className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{account.inmateName}</p>
                            <Badge className={getStatusColor(account.status)}>
                              {account.status.toUpperCase()}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                            <span>ID: {account.inmateId}</span>
                            <span>Last Purchase: {account.lastPurchase}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="text-right">
                          <p className="font-bold text-lg">${account.balance.toFixed(2)}</p>
                          <p className="text-xs text-muted-foreground">Current Balance</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">${account.weeklySpent.toFixed(2)} / ${account.spendingLimit.toFixed(2)}</p>
                          <Progress 
                            value={(account.weeklySpent / account.spendingLimit) * 100} 
                            className="w-20 h-2 mt-1"
                          />
                          <p className="text-xs text-muted-foreground mt-1">Weekly Limit</p>
                        </div>
                        <Button size="sm" variant="outline">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Account Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Account Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-muted-foreground">Total Accounts</span>
                    <span className="font-medium">1,847</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-muted-foreground">Active</span>
                    <span className="font-medium text-green-600">1,652</span>
                  </div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm text-muted-foreground">Restricted</span>
                    <span className="font-medium text-yellow-600">145</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Frozen</span>
                    <span className="font-medium text-red-600">50</span>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <p className="text-sm font-medium mb-2">Fund Sources</p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Trust Funds</span>
                      <span>$28,450</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Earnings</span>
                      <span>$12,830</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">External Deposits</span>
                      <span>$4,000</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Account Alerts */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Account Notifications</AlertTitle>
            <AlertDescription>
              12 accounts have reached their weekly spending limit. 8 accounts have insufficient funds for pending orders.
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-6">
          {/* Transaction History */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Transaction History</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="purchase">Purchases</SelectItem>
                      <SelectItem value="deposit">Deposits</SelectItem>
                      <SelectItem value="transfer">Transfers</SelectItem>
                      <SelectItem value="refund">Refunds</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${
                        transaction.type === 'purchase' ? 'bg-red-100' :
                        transaction.type === 'deposit' ? 'bg-green-100' :
                        transaction.type === 'transfer' ? 'bg-blue-100' :
                        'bg-purple-100'
                      }`}>
                        {transaction.type === 'purchase' && <ShoppingCart className="h-5 w-5 text-red-600" />}
                        {transaction.type === 'deposit' && <DollarSign className="h-5 w-5 text-green-600" />}
                        {transaction.type === 'transfer' && <RefreshCw className="h-5 w-5 text-blue-600" />}
                        {transaction.type === 'refund' && <Receipt className="h-5 w-5 text-purple-600" />}
                      </div>
                      <div>
                        <p className="font-medium">{transaction.inmateName}</p>
                        <p className="text-sm text-muted-foreground">{transaction.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className={`font-bold ${transaction.amount < 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {transaction.amount < 0 ? '-' : '+'}${Math.abs(transaction.amount).toFixed(2)}
                        </p>
                        <p className="text-xs text-muted-foreground">Balance: ${transaction.balance.toFixed(2)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">{transaction.timestamp}</p>
                        <Badge variant={transaction.status === 'completed' ? 'default' : 'secondary'}>
                          {transaction.status}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suppliers" className="space-y-6">
          {/* Suppliers List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Suppliers</CardTitle>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Supplier
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {suppliers.map((supplier) => (
                  <div key={supplier.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">{supplier.name}</p>
                      <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                        <span>Contact: {supplier.contact}</span>
                        <span>{supplier.email}</span>
                        <span>{supplier.phone}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="font-medium">{supplier.products}</p>
                        <p className="text-xs text-muted-foreground">Products</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">Next: {supplier.nextDelivery}</p>
                        <p className="text-xs text-muted-foreground">Last: {supplier.lastDelivery}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <div
                            key={i}
                            className={`h-4 w-4 ${
                              i < Math.floor(supplier.rating)
                                ? 'text-yellow-500 fill-yellow-500'
                                : 'text-gray-300'
                            }`}
                          >
                            ★
                          </div>
                        ))}
                      </div>
                      <Button size="sm" variant="outline">View</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Sales Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Sales Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} name="Sales ($)" />
                  <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#82ca9d" strokeWidth={2} name="Orders" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Category Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Sales by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPieChart>
                    <Pie
                      data={categoryDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.category}: ${entry.value}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Top Products */}
            <Card>
              <CardHeader>
                <CardTitle>Top Selling Products</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {products.filter(p => p.popular).map((product, index) => (
                    <div key={product.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-sm font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-xs text-muted-foreground">{product.category}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">342 units</p>
                        <p className="text-xs text-muted-foreground">$513.00</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
