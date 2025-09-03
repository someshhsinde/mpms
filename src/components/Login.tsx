import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Shield, Eye, EyeOff, UserPlus } from 'lucide-react';
import { UserRole } from '../utils/supabase/client';
import { toast } from 'sonner';

interface LoginProps {
  onSuccess?: () => void;
}

export const Login: React.FC<LoginProps> = ({ onSuccess }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('guard');
  const [department, setDepartment] = useState('');
  const [shift, setShift] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [creatingDemoUsers, setCreatingDemoUsers] = useState(false);
  
  const { signIn, signUp } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await signUp(email, password, name, role);
        if (error) {
          setError(error);
        } else {
          setIsSignUp(false);
          setPassword('');
          setError('Account created successfully! Please sign in.');
        }
      } else {
        const { error } = await signIn(email, password);
        if (error) {
          setError(error);
        } else {
          onSuccess?.();
        }
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  // Demo accounts for testing
  const demoAccounts = [
    { 
      email: 'admin@prison.gov', 
      password: 'admin123', 
      role: 'Admin',
      description: 'Full system access, user management, reports',
      color: 'bg-red-50 border-red-200 text-red-800'
    },
    { 
      email: 'security@prison.gov', 
      password: 'security123', 
      role: 'Security Officer',
      description: 'Surveillance, incident management, inmate tracking',
      color: 'bg-blue-50 border-blue-200 text-blue-800'
    },
    { 
      email: 'supervisor@prison.gov', 
      password: 'supervisor123', 
      role: 'Supervisor',
      description: 'Staff oversight, shift management, reports',
      color: 'bg-green-50 border-green-200 text-green-800'
    },
    { 
      email: 'guard@prison.gov', 
      password: 'guard123', 
      role: 'Guard',
      description: 'Basic surveillance, incident reporting',
      color: 'bg-gray-50 border-gray-200 text-gray-800'
    },
  ];

  const handleDemoLogin = async (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setLoading(true);

    try {
      console.log(`Attempting demo login for ${demoEmail}...`);
      const { error } = await signIn(demoEmail, demoPassword);
      if (error) {
        console.error(`Demo login failed for ${demoEmail}:`, error);
        setError(`Demo login failed: ${error}. The demo user may need to be created first.`);
      } else {
        console.log(`Demo login successful for ${demoEmail}`);
        onSuccess?.();
      }
    } catch (err) {
      console.error('Demo login error:', err);
      setError('Demo login failed. Please try refreshing the page or contact support.');
    } finally {
      setLoading(false);
    }
  };

  const createDemoUsers = async () => {
    setCreatingDemoUsers(true);
    try {
      const response = await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/create-demo-users`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eHNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Demo users created:', result);
        toast.success('Demo users created successfully! You can now use the demo accounts.');
        setError('');
      } else {
        const errorText = await response.text();
        console.error('Failed to create demo users:', errorText);
        toast.error('Failed to create demo users. Please try again.');
        setError('Failed to create demo users. Please try again.');
      }
    } catch (error) {
      console.error('Error creating demo users:', error);
      toast.error('Network error while creating demo users.');
      setError('Network error while creating demo users.');
    } finally {
      setCreatingDemoUsers(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Login Form */}
        <Card className="w-full max-w-md mx-auto">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Shield className="h-12 w-12 text-primary" />
            </div>
            <CardTitle className="text-2xl">
              {isSignUp ? 'Create Account' : 'Prison Management System'}
            </CardTitle>
            <CardDescription>
              {isSignUp 
                ? 'Create a new account to access the system' 
                : 'Sign in to access the secure management dashboard'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {isSignUp && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={isSignUp}
                    placeholder="Enter your full name"
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="Enter your email"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter your password"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {isSignUp && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select value={role} onValueChange={(value: UserRole) => setRole(value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Administrator</SelectItem>
                        <SelectItem value="security_officer">Security Officer</SelectItem>
                        <SelectItem value="supervisor">Supervisor</SelectItem>
                        <SelectItem value="guard">Guard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department">Department (Optional)</Label>
                    <Input
                      id="department"
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      placeholder="e.g., Security, Administration"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="shift">Shift (Optional)</Label>
                    <Select value={shift} onValueChange={setShift}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select shift" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="day">Day (6 AM - 2 PM)</SelectItem>
                        <SelectItem value="evening">Evening (2 PM - 10 PM)</SelectItem>
                        <SelectItem value="night">Night (10 PM - 6 AM)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
              </Button>

              <div className="text-center">
                <Button
                  type="button"
                  variant="link"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    setError('');
                    setPassword('');
                  }}
                  className="text-sm"
                >
                  {isSignUp 
                    ? 'Already have an account? Sign in' 
                    : 'Need an account? Sign up'
                  }
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Demo Accounts */}
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Demo Accounts
            </CardTitle>
            <CardDescription>
              Click any account below to instantly sign in and explore different role permissions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {demoAccounts.map((account, index) => (
              <div 
                key={index} 
                className={`border rounded-lg p-4 space-y-3 transition-all hover:shadow-md cursor-pointer ${account.color}`}
                onClick={() => handleDemoLogin(account.email, account.password)}
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium">{account.role}</p>
                      {loading && email === account.email && (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                      )}
                    </div>
                    <p className="text-sm opacity-75 mb-2">{account.email}</p>
                    <p className="text-xs opacity-70">{account.description}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDemoLogin(account.email, account.password);
                    }}
                    disabled={loading}
                    className="bg-white/50 hover:bg-white/75"
                  >
                    {loading && email === account.email ? 'Signing in...' : 'Sign In'}
                  </Button>
                </div>
                <div className="flex items-center gap-2 text-xs opacity-60">
                  <span>Password: {account.password}</span>
                </div>
              </div>
            ))}
            
            <Alert className="mt-4">
              <AlertDescription className="text-xs">
                💡 These demo accounts showcase different permission levels in the AI-Enhanced Prison Management System.
                Each role has specific access rights and capabilities within the application.
              </AlertDescription>
            </Alert>

            <div className="mt-4 pt-4 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={createDemoUsers}
                disabled={creatingDemoUsers}
                className="w-full"
              >
                <UserPlus className="h-4 w-4 mr-2" />
                {creatingDemoUsers ? 'Creating Demo Users...' : 'Setup Demo Users'}
              </Button>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Click if demo accounts don't work
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};