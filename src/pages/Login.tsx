import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Shield, UserPlus, LogIn } from 'lucide-react';

const Login = () => {
  const { isAuthenticated, login, signup } = useAuth();
  const [isSignupMode, setIsSignupMode] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'error' | 'success'>('error');

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    
    if (isSignupMode) {
      const result = signup(username, password, confirmPassword);
      if (result.success) {
        setMessageType('success');
        setMessage(result.message || 'Account created successfully! You can now login.');
        setIsSignupMode(false);
        setUsername('');
        setPassword('');
        setConfirmPassword('');
      } else {
        setMessageType('error');
        setMessage(result.message || 'Signup failed');
      }
    } else {
      const result = login(username, password);
      if (!result.success) {
        setMessageType('error');
        setMessage(result.message || 'Invalid credentials');
      }
    }
  };

  const toggleMode = () => {
    setIsSignupMode(!isSignupMode);
    setMessage('');
    setUsername('');
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-medium">
        <CardHeader className="text-center space-y-4">
          <div className="mx-auto w-12 h-12 bg-gradient-primary rounded-xl flex items-center justify-center">
            {isSignupMode ? (
              <UserPlus className="w-6 h-6 text-primary-foreground" />
            ) : (
              <LogIn className="w-6 h-6 text-primary-foreground" />
            )}
          </div>
          <CardTitle className="text-2xl font-bold text-foreground">
            {isSignupMode ? 'Create Admin Account' : 'Admin Login'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>
            {isSignupMode && (
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  required
                />
              </div>
            )}
            {message && (
              <Alert variant={messageType === 'error' ? 'destructive' : 'default'}>
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full">
              {isSignupMode ? 'Create Account' : 'Login'}
            </Button>
          </form>
          
          <div className="mt-4 text-center">
            <Button
              variant="link"
              onClick={toggleMode}
              className="text-sm text-muted-foreground hover:text-primary"
            >
              {isSignupMode 
                ? 'Already have an account? Login' 
                : 'Need to create an admin account? Sign up'}
            </Button>
          </div>
          
          {!isSignupMode && (
            <div className="mt-2 text-center text-xs text-muted-foreground">
              Default login: <strong>admin</strong> / <strong>admin</strong>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Login;