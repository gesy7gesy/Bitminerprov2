import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  password?: string;
  balance: number;
  hash_rate: number;
  is_mining: boolean;
  last_update: number;
}

interface Withdrawal {
  id: string;
  user_id: string;
  address: string;
  amount: number;
  status: string;
  created_at: number;
}

interface AuthContextType {
  user: User | null;
  login: (e: string, p: string) => Promise<void>;
  register: (e: string, p: string) => Promise<void>;
  logout: () => void;
  toggleMining: () => Promise<void>;
  withdraw: (address: string, amount: number) => Promise<void>;
  getHistory: () => Withdrawal[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('mining_token');
    if (token) {
      const users = JSON.parse(localStorage.getItem('mining_users') || '[]');
      const found = users.find((u: User) => u.id === token);
      if (found) {
        if (found.is_mining) {
          const now = Date.now();
          const elapsed = (now - found.last_update) / 1000;
          found.balance += (found.hash_rate * 0.00000001) * elapsed;
          found.last_update = now;
          saveUser(found);
        }
        setUser(found);
      } else {
        localStorage.removeItem('mining_token');
      }
    }
  }, []);

  const saveUser = (u: User) => {
    const users = JSON.parse(localStorage.getItem('mining_users') || '[]');
    const idx = users.findIndex((x: User) => x.id === u.id);
    if (idx >= 0) users[idx] = u;
    else users.push(u);
    localStorage.setItem('mining_users', JSON.stringify(users));
  };

  const login = async (email: string, pass: string) => {
    await new Promise(r => setTimeout(r, 800)); // Simulate network
    const users = JSON.parse(localStorage.getItem('mining_users') || '[]');
    const found = users.find((u: User) => u.email === email && u.password === pass);
    if (!found) throw new Error('Invalid credentials');
    
    if (found.is_mining) {
      const now = Date.now();
      const elapsed = (now - found.last_update) / 1000;
      found.balance += (found.hash_rate * 0.00000001) * elapsed;
      found.last_update = now;
      saveUser(found);
    }
    
    localStorage.setItem('mining_token', found.id);
    setUser(found);
  };

  const register = async (email: string, pass: string) => {
    await new Promise(r => setTimeout(r, 800));
    const users = JSON.parse(localStorage.getItem('mining_users') || '[]');
    if (users.find((u: User) => u.email === email)) throw new Error('Email already exists');
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      password: pass,
      balance: 0,
      hash_rate: 0,
      is_mining: false,
      last_update: Date.now()
    };
    users.push(newUser);
    localStorage.setItem('mining_users', JSON.stringify(users));
    localStorage.setItem('mining_token', newUser.id);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('mining_token');
    setUser(null);
  };

  const toggleMining = async () => {
    if (!user) return;
    await new Promise(r => setTimeout(r, 500));
    
    let newBalance = user.balance;
    if (user.is_mining) {
      const elapsed = (Date.now() - user.last_update) / 1000;
      newBalance += (user.hash_rate * 0.00000001) * elapsed;
    }

    const active = !user.is_mining;
    const hashRate = active ? (Math.random() * 50 + 10) : 0;
    const updated = { ...user, is_mining: active, hash_rate: hashRate, balance: newBalance, last_update: Date.now() };
    saveUser(updated);
    setUser(updated);
  };

  const withdraw = async (address: string, amount: number) => {
    if (!user) return;
    await new Promise(r => setTimeout(r, 1000));
    
    let currentBalance = user.balance;
    if (user.is_mining) {
      const elapsed = (Date.now() - user.last_update) / 1000;
      currentBalance += (user.hash_rate * 0.00000001) * elapsed;
    }

    if (currentBalance < amount) throw new Error('Insufficient balance');
    
    const updated = { ...user, balance: currentBalance - amount, last_update: Date.now() };
    saveUser(updated);
    setUser(updated);

    const withdrawals = JSON.parse(localStorage.getItem('mining_withdrawals') || '[]');
    withdrawals.push({
      id: Math.random().toString(36).substr(2, 9),
      user_id: user.id,
      address,
      amount,
      status: 'pending',
      created_at: Date.now()
    });
    localStorage.setItem('mining_withdrawals', JSON.stringify(withdrawals));
  };

  const getHistory = () => {
    if (!user) return [];
    const withdrawals = JSON.parse(localStorage.getItem('mining_withdrawals') || '[]');
    return withdrawals.filter((w: Withdrawal) => w.user_id === user.id).sort((a: any, b: any) => b.created_at - a.created_at);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, toggleMining, withdraw, getHistory }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
