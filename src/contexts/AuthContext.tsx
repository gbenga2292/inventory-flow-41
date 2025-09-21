import React, { createContext, useContext, useState, useEffect } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  login: (username: string, password: string) => { success: boolean; message?: string };
  signup: (username: string, password: string, confirmPassword: string) => { success: boolean; message?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    // Check if user is already logged in
    const loggedIn = localStorage.getItem('isAuthenticated') === 'true';
    setIsAuthenticated(loggedIn);
  }, []);

  const login = (username: string, password: string): { success: boolean; message?: string } => {
    // Check default admin
    if (username === 'admin' && password === 'admin') {
      setIsAuthenticated(true);
      localStorage.setItem('isAuthenticated', 'true');
      return { success: true };
    }
    
    // Check stored admins
    const storedAdmins = JSON.parse(localStorage.getItem('adminAccounts') || '[]');
    const foundAdmin = storedAdmins.find((admin: any) => admin.username === username && admin.password === password);
    
    if (foundAdmin) {
      setIsAuthenticated(true);
      localStorage.setItem('isAuthenticated', 'true');
      return { success: true };
    }
    
    return { success: false, message: 'Invalid credentials' };
  };

  const signup = (username: string, password: string, confirmPassword: string): { success: boolean; message?: string } => {
    if (password !== confirmPassword) {
      return { success: false, message: 'Passwords do not match' };
    }
    
    if (password.length < 4) {
      return { success: false, message: 'Password must be at least 4 characters' };
    }
    
    // Check if username already exists
    const storedAdmins = JSON.parse(localStorage.getItem('adminAccounts') || '[]');
    const existingAdmin = storedAdmins.find((admin: any) => admin.username === username);
    
    if (existingAdmin || username === 'admin') {
      return { success: false, message: 'Username already exists' };
    }
    
    // Create new admin account
    const newAdmin = { username, password };
    const updatedAdmins = [...storedAdmins, newAdmin];
    localStorage.setItem('adminAccounts', JSON.stringify(updatedAdmins));
    
    return { success: true, message: 'Admin account created successfully' };
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('isAuthenticated');
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};