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
import { Calendar } from './ui/calendar';
import { 
  Utensils, Calendar as CalendarIcon, Users, Clock, AlertTriangle,
  ChefHat, Apple, Wheat, Fish, Coffee, Pizza, Salad, Cookie,
  TrendingUp, TrendingDown, Info, CheckCircle, XCircle, Plus,
  Edit, Trash2, Download, Upload, Filter, Search, BarChart3,
  ShoppingCart, Package, DollarSign, Heart, Scale, Flame,
  Activity, AlertCircle, Settings, ChevronRight, Soup
} from 'lucide-react';
import {
  BarChart, Bar, LineChart, Line, PieChart as RechartsPieChart, Pie,
  Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

interface Meal {
  id: string;
  name: string;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodium: number;
  cost: number;
  servings: number;
  ingredients: Ingredient[];
  allergens: string[];
  dietary: string[];
}

interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  calories: number;
  cost: number;
}

interface DietaryRequirement {
  id: string;
  inmateId: string;
  inmateName: string;
  type: string;
  restrictions: string[];
  allergies: string[];
  medicalDiet: boolean;
  religiousDiet: string;
  notes: string;
}

interface MenuPlan {
  id: string;
  week: string;
  status: 'draft' | 'approved' | 'active' | 'archived';
  meals: Meal[];
  totalCost: number;
  avgCalories: number;
  avgNutrition: {
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
  };
  approvedBy?: string;
  approvedDate?: string;
}

interface NutritionTarget {
  category: string;
  min: number;
  max: number;
  current: number;
  unit: string;
}

interface FoodInventory {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  expiryDate: string;
  supplier: string;
  costPerUnit: number;
  minStock: number;
  allergens: string[];
}

export function MealPlanning() {
  const [selectedTab, setSelectedTab] = useState('menu');
  const [selectedWeek, setSelectedWeek] = useState('current');
  const [selectedMealType, setSelectedMealType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock meals data
  const todaysMeals: Meal[] = [
    {
      id: 'MEAL001',
      name: 'Scrambled Eggs with Toast',
      type: 'breakfast',
      date: '2024-01-15',
      calories: 380,
      protein: 18,
      carbs: 32,
      fat: 20,
      fiber: 3,
      sodium: 520,
      cost: 2.50,
      servings: 1850,
      ingredients: [
        { id: 'ING001', name: 'Eggs', quantity: 3700, unit: 'units', calories: 280, cost: 1.50 },
        { id: 'ING002', name: 'Bread', quantity: 3700, unit: 'slices', calories: 100, cost: 1.00 }
      ],
      allergens: ['eggs', 'gluten'],
      dietary: ['vegetarian']
    },
    {
      id: 'MEAL002',
      name: 'Chicken and Rice Bowl',
      type: 'lunch',
      date: '2024-01-15',
      calories: 520,
      protein: 35,
      carbs: 48,
      fat: 18,
      fiber: 5,
      sodium: 680,
      cost: 4.25,
      servings: 1850,
      ingredients: [
        { id: 'ING003', name: 'Chicken Breast', quantity: 462, unit: 'kg', calories: 320, cost: 2.75 },
        { id: 'ING004', name: 'Rice', quantity: 370, unit: 'kg', calories: 200, cost: 1.50 }
      ],
      allergens: [],
      dietary: ['gluten-free']
    },
    {
      id: 'MEAL003',
      name: 'Spaghetti with Meat Sauce',
      type: 'dinner',
      date: '2024-01-15',
      calories: 580,
      protein: 28,
      carbs: 62,
      fat: 22,
      fiber: 6,
      sodium: 780,
      cost: 3.75,
      servings: 1850,
      ingredients: [
        { id: 'ING005', name: 'Pasta', quantity: 370, unit: 'kg', calories: 350, cost: 1.75 },
        { id: 'ING006', name: 'Ground Beef', quantity: 277, unit: 'kg', calories: 230, cost: 2.00 }
      ],
      allergens: ['gluten'],
      dietary: []
    }
  ];

  // Mock dietary requirements
  const dietaryRequirements: DietaryRequirement[] = [
    {
      id: 'DIET001',
      inmateId: 'INM001',
      inmateName: 'John Smith',
      type: 'Medical',
      restrictions: ['low-sodium', 'diabetic'],
      allergies: ['peanuts'],
      medicalDiet: true,
      religiousDiet: '',
      notes: 'Type 2 diabetes, hypertension'
    },
    {
      id: 'DIET002',
      inmateId: 'INM045',
      inmateName: 'Ahmed Hassan',
      type: 'Religious',
      restrictions: ['halal'],
      allergies: [],
      medicalDiet: false,
      religiousDiet: 'Islam',
      notes: 'Requires halal meals'
    },
    {
      id: 'DIET003',
      inmateId: 'INM078',
      inmateName: 'David Cohen',
      type: 'Religious',
      restrictions: ['kosher'],
      allergies: ['shellfish'],
      medicalDiet: false,
      religiousDiet: 'Judaism',
      notes: 'Kosher dietary requirements'
    },
    {
      id: 'DIET004',
      inmateId: 'INM112',
      inmateName: 'Michael Brown',
      type: 'Medical',
      restrictions: ['gluten-free'],
      allergies: ['gluten', 'dairy'],
      medicalDiet: true,
      religiousDiet: '',
      notes: 'Celiac disease'
    },
    {
      id: 'DIET005',
      inmateId: 'INM156',
      inmateName: 'James Wilson',
      type: 'Preference',
      restrictions: ['vegetarian'],
      allergies: [],
      medicalDiet: false,
      religiousDiet: '',
      notes: 'Vegetarian by choice'
    }
  ];

  // Mock inventory
  const foodInventory: FoodInventory[] = [
    {
      id: 'INV001',
      name: 'Chicken Breast',
      category: 'Protein',
      quantity: 500,
      unit: 'kg',
      expiryDate: '2024-01-20',
      supplier: 'Fresh Foods Co',
      costPerUnit: 5.99,
      minStock: 200,
      allergens: []
    },
    {
      id: 'INV002',
      name: 'Rice',
      category: 'Grains',
      quantity: 800,
      unit: 'kg',
      expiryDate: '2024-06-15',
      supplier: 'Grain Suppliers Ltd',
      costPerUnit: 2.50,
      minStock: 400,
      allergens: []
    },
    {
      id: 'INV003',
      name: 'Eggs',
      category: 'Protein',
      quantity: 5000,
      unit: 'units',
      expiryDate: '2024-01-25',
      supplier: 'Farm Fresh',
      costPerUnit: 0.30,
      minStock: 2000,
      allergens: ['eggs']
    },
    {
      id: 'INV004',
      name: 'Bread',
      category: 'Grains',
      quantity: 4000,
      unit: 'loaves',
      expiryDate: '2024-01-18',
      supplier: 'Bakery Plus',
      costPerUnit: 1.50,
      minStock: 2000,
      allergens: ['gluten']
    }
  ];

  // Nutrition targets
  const nutritionTargets: NutritionTarget[] = [
    { category: 'Calories', min: 2000, max: 2400, current: 2180, unit: 'kcal' },
    { category: 'Protein', min: 50, max: 70, current: 65, unit: 'g' },
    { category: 'Carbohydrates', min: 250, max: 350, current: 280, unit: 'g' },
    { category: 'Fat', min: 60, max: 80, current: 70, unit: 'g' },
    { category: 'Fiber', min: 25, max: 35, current: 28, unit: 'g' },
    { category: 'Sodium', min: 1500, max: 2300, current: 1980, unit: 'mg' }
  ];

  // Analytics data
  const costTrend = [
    { week: 'W1', cost: 45000, budget: 50000 },
    { week: 'W2', cost: 46500, budget: 50000 },
    { week: 'W3', cost: 44800, budget: 50000 },
    { week: 'W4', cost: 47200, budget: 50000 },
    { week: 'W5', cost: 45900, budget: 50000 },
    { week: 'W6', cost: 46100, budget: 50000 }
  ];

  const mealDistribution = [
    { meal: 'Breakfast', count: 7, satisfaction: 4.2 },
    { meal: 'Lunch', count: 7, satisfaction: 4.0 },
    { meal: 'Dinner', count: 7, satisfaction: 4.3 },
    { meal: 'Snacks', count: 3, satisfaction: 3.8 }
  ];

  const allergenStats = [
    { allergen: 'Gluten', affected: 145, color: '#FF6B6B' },
    { allergen: 'Dairy', affected: 89, color: '#4ECDC4' },
    { allergen: 'Peanuts', affected: 67, color: '#45B7D1' },
    { allergen: 'Eggs', affected: 45, color: '#96CEB4' },
    { allergen: 'Shellfish', affected: 23, color: '#FFEAA7' }
  ];

  const nutritionRadarData = [
    { nutrient: 'Protein', value: 92, fullMark: 100 },
    { nutrient: 'Carbs', value: 88, fullMark: 100 },
    { nutrient: 'Fat', value: 85, fullMark: 100 },
    { nutrient: 'Fiber', value: 78, fullMark: 100 },
    { nutrient: 'Vitamins', value: 82, fullMark: 100 },
    { nutrient: 'Minerals', value: 75, fullMark: 100 }
  ];

  const getMealIcon = (type: string) => {
    switch (type) {
      case 'breakfast': return <Coffee className="h-5 w-5" />;
      case 'lunch': return <Pizza className="h-5 w-5" />;
      case 'dinner': return <Utensils className="h-5 w-5" />;
      case 'snack': return <Cookie className="h-5 w-5" />;
      default: return <Utensils className="h-5 w-5" />;
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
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
          <h1 className="text-2xl font-medium mb-2">Meal Planning & Nutrition</h1>
          <p className="text-muted-foreground">Manage meal plans, nutrition, and dietary requirements</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <CalendarIcon className="h-4 w-4 mr-2" />
            Schedule
          </Button>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Menu
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Menu
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Utensils className="h-5 w-5 text-blue-600" />
              <Badge variant="outline">Today</Badge>
            </div>
            <p className="text-2xl font-bold">5,550</p>
            <p className="text-xs text-muted-foreground">Meals Served</p>
            <Progress value={95} className="mt-2 h-1" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <Badge variant="outline">Daily</Badge>
            </div>
            <p className="text-2xl font-bold">$6,825</p>
            <p className="text-xs text-muted-foreground">Food Cost</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingDown className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">-5% from avg</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Flame className="h-5 w-5 text-orange-600" />
              <Badge variant="outline">Avg</Badge>
            </div>
            <p className="text-2xl font-bold">2,180</p>
            <p className="text-xs text-muted-foreground">Calories/Day</p>
            <Progress value={91} className="mt-2 h-1" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Heart className="h-5 w-5 text-red-600" />
              <Badge variant="outline">Special</Badge>
            </div>
            <p className="text-2xl font-bold">234</p>
            <p className="text-xs text-muted-foreground">Dietary Needs</p>
            <div className="flex items-center gap-1 mt-2">
              <AlertCircle className="h-3 w-3 text-yellow-600" />
              <span className="text-xs text-yellow-600">12 new</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Scale className="h-5 w-5 text-purple-600" />
              <Badge variant="outline">Score</Badge>
            </div>
            <p className="text-2xl font-bold">4.2/5</p>
            <p className="text-xs text-muted-foreground">Satisfaction</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+0.3</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="menu">Today's Menu</TabsTrigger>
          <TabsTrigger value="planning">Planning</TabsTrigger>
          <TabsTrigger value="dietary">Dietary</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
          <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="menu" className="space-y-6">
          {/* Today's Menu */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Today's Menu - January 15, 2024</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline">1,850 Inmates</Badge>
                  <Button size="sm" variant="outline">
                    <Edit className="h-4 w-4 mr-1" />
                    Modify
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todaysMeals.map((meal) => (
                  <div key={meal.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className={`p-2 rounded-lg ${
                          meal.type === 'breakfast' ? 'bg-yellow-100' :
                          meal.type === 'lunch' ? 'bg-blue-100' :
                          meal.type === 'dinner' ? 'bg-purple-100' :
                          'bg-gray-100'
                        }`}>
                          {getMealIcon(meal.type)}
                        </div>
                        <div className="space-y-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{meal.name}</h4>
                              <Badge variant="outline" className="capitalize">{meal.type}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              Servings: {meal.servings.toLocaleString()} • Cost: ${meal.cost.toFixed(2)}/serving
                            </p>
                          </div>
                          
                          {/* Nutrition Info */}
                          <div className="flex items-center gap-6 text-sm">
                            <div className="flex items-center gap-1">
                              <Flame className="h-4 w-4 text-orange-500" />
                              <span>{meal.calories} cal</span>
                            </div>
                            <div>Protein: {meal.protein}g</div>
                            <div>Carbs: {meal.carbs}g</div>
                            <div>Fat: {meal.fat}g</div>
                            <div>Fiber: {meal.fiber}g</div>
                            <div>Sodium: {meal.sodium}mg</div>
                          </div>

                          {/* Allergens & Dietary */}
                          <div className="flex items-center gap-2">
                            {meal.allergens.length > 0 && (
                              <div className="flex items-center gap-1">
                                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                                {meal.allergens.map((allergen) => (
                                  <Badge key={allergen} variant="secondary" className="text-xs">
                                    {allergen}
                                  </Badge>
                                ))}
                              </div>
                            )}
                            {meal.dietary.map((diet) => (
                              <Badge key={diet} variant="outline" className="text-xs">
                                {diet}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">${(meal.cost * meal.servings).toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">Total Cost</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Daily Summary */}
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Total Meals</p>
                    <p className="font-bold text-lg">5,550</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Total Cost</p>
                    <p className="font-bold text-lg">$19,425</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Avg Calories</p>
                    <p className="font-bold text-lg">1,480</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Special Diets</p>
                    <p className="font-bold text-lg">234</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Meal Distribution Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Breakfast</p>
                    <p className="text-2xl font-bold">1,847 / 1,850</p>
                    <Progress value={99.8} className="mt-2" />
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Lunch</p>
                    <p className="text-2xl font-bold">0 / 1,850</p>
                    <Progress value={0} className="mt-2" />
                  </div>
                  <Clock className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Dinner</p>
                    <p className="text-2xl font-bold">0 / 1,850</p>
                    <Progress value={0} className="mt-2" />
                  </div>
                  <Clock className="h-8 w-8 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dietary" className="space-y-6">
          {/* Dietary Requirements */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Special Dietary Requirements</CardTitle>
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Search inmates..."
                    className="w-64"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    Add Requirement
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dietaryRequirements.map((req) => (
                  <div key={req.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${
                        req.type === 'Medical' ? 'bg-red-100' :
                        req.type === 'Religious' ? 'bg-purple-100' :
                        'bg-green-100'
                      }`}>
                        <Heart className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{req.inmateName}</p>
                          <Badge variant={req.type === 'Medical' ? 'destructive' : 'secondary'}>
                            {req.type}
                          </Badge>
                          {req.medicalDiet && (
                            <Badge variant="outline">Medical Diet</Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>ID: {req.inmateId}</span>
                          {req.religiousDiet && <span>Religion: {req.religiousDiet}</span>}
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          {req.restrictions.map((restriction) => (
                            <Badge key={restriction} variant="outline" className="text-xs">
                              {restriction}
                            </Badge>
                          ))}
                          {req.allergies.map((allergy) => (
                            <Badge key={allergy} variant="destructive" className="text-xs">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              {allergy}
                            </Badge>
                          ))}
                        </div>
                        {req.notes && (
                          <p className="text-xs text-muted-foreground mt-1">Note: {req.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        View Meals
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Dietary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Dietary Categories</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span>Medical Requirements</span>
                    <span className="font-medium">89</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Religious Diets</span>
                    <span className="font-medium">67</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Allergies</span>
                    <span className="font-medium">145</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Vegetarian/Vegan</span>
                    <span className="font-medium">78</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Common Allergies</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <RechartsPieChart>
                    <Pie
                      data={allergenStats}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="affected"
                    >
                      {allergenStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Compliance Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm">Requirements Met</span>
                    <span className="text-sm font-medium">96%</span>
                  </div>
                  <Progress value={96} />
                </div>
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    3 inmates require menu adjustments for tomorrow
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-6">
          {/* Food Inventory */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Food Inventory</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      <SelectItem value="protein">Protein</SelectItem>
                      <SelectItem value="grains">Grains</SelectItem>
                      <SelectItem value="dairy">Dairy</SelectItem>
                      <SelectItem value="produce">Produce</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="outline">
                    <ShoppingCart className="h-4 w-4 mr-1" />
                    Order Supplies
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {foodInventory.map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${
                        item.category === 'Protein' ? 'bg-red-100' :
                        item.category === 'Grains' ? 'bg-yellow-100' :
                        item.category === 'Dairy' ? 'bg-blue-100' :
                        'bg-green-100'
                      }`}>
                        <Package className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-muted-foreground">
                          <span>Category: {item.category}</span>
                          <span>Supplier: {item.supplier}</span>
                          <span>Expires: {item.expiryDate}</span>
                        </div>
                        {item.allergens.length > 0 && (
                          <div className="flex items-center gap-1 mt-1">
                            {item.allergens.map((allergen) => (
                              <Badge key={allergen} variant="secondary" className="text-xs">
                                {allergen}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="font-medium">{item.quantity} {item.unit}</p>
                        <Progress 
                          value={(item.quantity / (item.minStock * 3)) * 100} 
                          className="w-20 h-2 mt-1"
                        />
                        {item.quantity <= item.minStock && (
                          <p className="text-xs text-red-600 mt-1">Low stock</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-medium">${item.costPerUnit}/{item.unit}</p>
                        <p className="text-xs text-muted-foreground">Unit Cost</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Inventory Alerts */}
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Inventory Alerts</AlertTitle>
            <AlertDescription>
              4 items are below minimum stock levels. 2 items expire within the next 3 days.
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent value="nutrition" className="space-y-6">
          {/* Nutrition Targets */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Nutrition Targets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {nutritionTargets.map((target) => (
                  <div key={target.category} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{target.category}</span>
                      <span className="text-sm text-muted-foreground">
                        {target.current} / {target.min}-{target.max} {target.unit}
                      </span>
                    </div>
                    <Progress 
                      value={((target.current - target.min) / (target.max - target.min)) * 100}
                      className="h-2"
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Nutrition Balance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Nutritional Balance</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={nutritionRadarData}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="nutrient" />
                    <PolarRadiusAxis />
                    <Radar name="Current" dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Nutrition Compliance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span className="text-sm">Federal Guidelines</span>
                    <Badge variant="default">Compliant</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span className="text-sm">State Requirements</span>
                    <Badge variant="default">Compliant</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span className="text-sm">Caloric Standards</span>
                    <Badge variant="default">Met</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span className="text-sm">Dietary Diversity</span>
                    <Badge variant="secondary">Good</Badge>
                  </div>
                </div>
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription className="text-sm">
                    All nutritional standards are being met for the current menu cycle
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Cost Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Cost Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={costTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Line type="monotone" dataKey="cost" stroke="#8884d8" strokeWidth={2} name="Actual Cost" />
                  <Line type="monotone" dataKey="budget" stroke="#82ca9d" strokeWidth={2} strokeDasharray="5 5" name="Budget" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Meal Satisfaction */}
            <Card>
              <CardHeader>
                <CardTitle>Meal Satisfaction Scores</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={mealDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="meal" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="satisfaction" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Key Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Key Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between p-3 border rounded">
                  <span className="text-sm">Cost per Meal</span>
                  <span className="font-medium">$3.69</span>
                </div>
                <div className="flex justify-between p-3 border rounded">
                  <span className="text-sm">Food Waste</span>
                  <span className="font-medium text-green-600">2.8%</span>
                </div>
                <div className="flex justify-between p-3 border rounded">
                  <span className="text-sm">Special Diet Compliance</span>
                  <span className="font-medium">96%</span>
                </div>
                <div className="flex justify-between p-3 border rounded">
                  <span className="text-sm">Menu Variety Score</span>
                  <span className="font-medium">8.5/10</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="planning" className="space-y-6">
          {/* Weekly Menu Planner */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Weekly Menu Planner</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="current">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="current">Current Week</SelectItem>
                      <SelectItem value="next">Next Week</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm">Generate Menu</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-96 bg-muted rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Weekly menu planner interface</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
