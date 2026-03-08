import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Activity, 
  Cpu, 
  Wallet, 
  ArrowUpRight, 
  Power, 
  History, 
  TrendingUp,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Zap,
  Bitcoin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatBTC, formatHash, cn } from '../lib/utils';
import toast from 'react-hot-toast';
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip } from 'recharts';

const mockChartData = Array.from({ length: 20 }, (_, i) => ({
  time: i,
  hash: 30 + Math.random() * 10
}));

const LiveBalance = ({ initialBalance, isMining, hashRate }: { initialBalance: number, isMining: boolean, hashRate: number }) => {
  const [balance, setBalance] = useState(initialBalance);

  useEffect(() => {
    setBalance(initialBalance);
  }, [initialBalance]);

  useEffect(() => {
    let interval: any;
    if (isMining) {
      interval = setInterval(() => {
        setBalance(prev => prev + (hashRate * 0.00000001) / 10);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isMining, hashRate]);

  return <>{formatBTC(balance)}</>;
};

export default function Dashboard() {
  const { user, logout, toggleMining, withdraw, getHistory } = useAuth();
  const [loading, setLoading] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [walletAddress, setWalletAddress] = useState('');
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [activeTab, setActiveTab] = useState<'mine' | 'history' | 'wallet' | 'nodes'>('mine');
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    if (activeTab === 'history') {
      fetchHistory();
    }
  }, [activeTab]);

  const fetchHistory = () => {
    setHistory(getHistory());
  };

  const handleToggleMining = async () => {
    setLoading(true);
    try {
      await toggleMining();
      toast.success(!user?.is_mining ? 'Mining started successfully' : 'Mining stopped');
    } catch (e) {
      toast.error('Failed to toggle mining');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletAddress || !withdrawAmount) return;
    
    setLoading(true);
    try {
      await withdraw(walletAddress, parseFloat(withdrawAmount));
      toast.success('Withdrawal request submitted');
      setShowWithdraw(false);
      setWithdrawAmount('');
      if (activeTab === 'history') fetchHistory();
    } catch (e: any) {
      toast.error(e.message || 'Withdrawal failed');
    } finally {
      setLoading(false);
    }
  };

  const renderMine = () => (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Balance Card */}
      <section className="relative overflow-hidden glass-panel p-8 bg-gradient-to-br from-orange-500/10 to-transparent border-orange-500/20">
        <div className="relative z-10">
          <p className="text-white/40 text-sm font-medium uppercase tracking-widest mb-2">Total Earnings</p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-4xl font-mono font-bold tracking-tighter">
              <LiveBalance initialBalance={user?.balance || 0} isMining={user?.is_mining || false} hashRate={user?.hash_rate || 0} />
            </h3>
            <span className="text-orange-500 font-bold text-xl">BTC</span>
          </div>
          <div className="mt-6 flex gap-3">
            <button 
              onClick={() => setShowWithdraw(true)}
              className="flex-1 btn-primary flex items-center justify-center gap-2 py-4"
            >
              <ArrowUpRight className="w-5 h-5" />
              Withdraw
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors"
            >
              <History className="w-6 h-6 text-white/60" />
            </button>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 blur-3xl rounded-full -mr-16 -mt-16" />
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass-panel p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <Activity className="w-5 h-5 text-blue-500" />
            </div>
            <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Hashrate</span>
          </div>
          <div>
            <p className="text-2xl font-mono font-bold">{formatHash(user?.hash_rate || 0)}</p>
            <p className="text-xs text-white/40 mt-1">Network Stability: 99.8%</p>
          </div>
        </div>
        <div className="glass-panel p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="p-2 rounded-lg bg-emerald-500/10">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
            </div>
            <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Security</span>
          </div>
          <div>
            <p className="text-2xl font-mono font-bold">Encrypted</p>
            <p className="text-xs text-white/40 mt-1">SSL/TLS 1.3 Active</p>
          </div>
        </div>
      </div>

      {/* Mining Control */}
      <section className="glass-panel p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={cn("p-2 rounded-lg", user?.is_mining ? "bg-orange-500/20" : "bg-white/5")}>
              <Cpu className={cn("w-5 h-5", user?.is_mining ? "text-orange-500" : "text-white/30")} />
            </div>
            <h4 className="font-bold">Mining Engine</h4>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-white/40">Auto-Optimization</span>
            <div className="w-8 h-4 bg-orange-500 rounded-full relative">
              <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full" />
            </div>
          </div>
        </div>

        <div className="h-24 w-full mb-6">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={mockChartData}>
              <Line 
                type="monotone" 
                dataKey="hash" 
                stroke="#f97316" 
                strokeWidth={2} 
                dot={false}
                animationDuration={1000}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <button
          onClick={handleToggleMining}
          disabled={loading}
          className={cn(
            "w-full py-5 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all active:scale-[0.98]",
            user?.is_mining 
              ? "bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500/20" 
              : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 hover:bg-emerald-500/20"
          )}
        >
          <Power className="w-6 h-6" />
          {user?.is_mining ? "Stop Mining Process" : "Start Mining Engine"}
        </button>
      </section>

      {/* Features List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between p-4 glass-panel hover:bg-white/10 transition-colors cursor-pointer group">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-purple-500" />
            </div>
            <div>
              <p className="font-semibold text-sm">Turbo Boost</p>
              <p className="text-xs text-white/40">Increase hashrate by 25%</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-white/40 transition-colors" />
        </div>
      </div>
    </motion.div>
  );

  const renderHistory = () => (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold">Transaction History</h3>
        <button 
          onClick={fetchHistory}
          className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
        >
          <Activity className="w-4 h-4 text-white/40" />
        </button>
      </div>

      <div className="space-y-4">
        {history.length === 0 ? (
          <div className="glass-panel p-12 text-center">
            <History className="w-12 h-12 text-white/10 mx-auto mb-4" />
            <p className="text-white/40">No transactions found</p>
          </div>
        ) : (
          history.map((item) => (
            <div key={item.id} className="glass-panel p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                  <Bitcoin className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="font-mono font-bold">-{formatBTC(item.amount)} BTC</p>
                  <p className="text-[10px] text-white/30 truncate w-32">{item.address}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md",
                  item.status === 'pending' ? "bg-yellow-500/10 text-yellow-500" : "bg-emerald-500/10 text-emerald-500"
                )}>
                  {item.status}
                </span>
                <p className="text-[10px] text-white/20 mt-1">
                  {new Date(item.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );

  const renderWallet = () => (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <h3 className="text-2xl font-bold">Wallet Management</h3>
      
      <div className="glass-panel p-6 space-y-6">
        <div className="p-4 rounded-xl bg-white/5 border border-white/10">
          <p className="text-xs text-white/40 uppercase font-bold tracking-widest mb-1">Available Balance</p>
          <p className="text-3xl font-mono font-bold">
            <LiveBalance initialBalance={user?.balance || 0} isMining={user?.is_mining || false} hashRate={user?.hash_rate || 0} /> BTC
          </p>
        </div>

        <div className="space-y-4">
          <button 
            onClick={() => setShowWithdraw(true)}
            className="w-full btn-primary py-4 flex items-center justify-center gap-2"
          >
            <ArrowUpRight className="w-5 h-5" />
            Send Bitcoin
          </button>
          <button className="w-full btn-secondary py-4 flex items-center justify-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Receive Bitcoin
          </button>
        </div>
      </div>

      <div className="glass-panel p-6">
        <h4 className="font-bold mb-4">Linked Addresses</h4>
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                <Bitcoin className="w-4 h-4 text-orange-500" />
              </div>
              <p className="text-sm font-mono text-white/60">Main Wallet</p>
            </div>
            <span className="text-[10px] font-bold text-emerald-500 uppercase">Primary</span>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const renderNodes = () => (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <h3 className="text-2xl font-bold">Mining Nodes</h3>
      
      <div className="grid grid-cols-1 gap-4">
        {[
          { name: 'Node Alpha-1', location: 'Frankfurt, DE', status: 'Online', load: '45%' },
          { name: 'Node Beta-4', location: 'Singapore, SG', status: 'Online', load: '12%' },
          { name: 'Node Gamma-9', location: 'New York, US', status: 'Offline', load: '0%' },
        ].map((node, i) => (
          <div key={i} className="glass-panel p-5 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center",
                node.status === 'Online' ? "bg-emerald-500/10" : "bg-red-500/10"
              )}>
                <Cpu className={cn("w-6 h-6", node.status === 'Online' ? "text-emerald-500" : "text-red-500")} />
              </div>
              <div>
                <p className="font-bold">{node.name}</p>
                <p className="text-xs text-white/40">{node.location}</p>
              </div>
            </div>
            <div className="text-right">
              <p className={cn(
                "text-xs font-bold",
                node.status === 'Online' ? "text-emerald-500" : "text-red-500"
              )}>{node.status}</p>
              <p className="text-[10px] text-white/20 mt-1">Load: {node.load}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="glass-panel p-6 bg-blue-500/5 border-blue-500/20">
        <div className="flex items-center gap-3 mb-2">
          <ShieldCheck className="w-5 h-5 text-blue-500" />
          <h4 className="font-bold text-blue-500">Node Protection</h4>
        </div>
        <p className="text-xs text-white/60 leading-relaxed">
          Your mining sessions are protected by a decentralized network of nodes. 
          Automatic failover is enabled to ensure zero downtime.
        </p>
      </div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0B] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0A0A0B]/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight">BitMine Pro</h2>
            <div className="flex items-center gap-1.5">
              <div className={cn("w-1.5 h-1.5 rounded-full", user?.is_mining ? "bg-emerald-500 animate-pulse" : "bg-white/20")} />
              <span className="text-[10px] uppercase tracking-wider text-white/40 font-semibold">
                {user?.is_mining ? "System Active" : "Standby Mode"}
              </span>
            </div>
          </div>
        </div>
        <button onClick={logout} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 transition-colors">
          <LogOut className="w-5 h-5" />
        </button>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        {activeTab === 'mine' && renderMine()}
        {activeTab === 'history' && renderHistory()}
        {activeTab === 'wallet' && renderWallet()}
        {activeTab === 'nodes' && renderNodes()}
      </main>

      {/* Withdrawal Modal */}
      <AnimatePresence>
        {showWithdraw && (
          <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowWithdraw(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="relative w-full max-w-md glass-panel p-8 bg-[#121214]"
            >
              <h3 className="text-2xl font-bold mb-6">Withdraw Funds</h3>
              <form onSubmit={handleWithdraw} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/60">Bitcoin Wallet Address</label>
                  <input
                    type="text"
                    required
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    placeholder="bc1q..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/60">Amount (BTC)</label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.00000001"
                      required
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      placeholder="0.00000000"
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-4 focus:outline-none focus:ring-2 focus:ring-orange-500/50"
                    />
                    <button 
                      type="button"
                      onClick={() => setWithdrawAmount(user?.balance.toString() || '0')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-orange-500 uppercase"
                    >
                      Max
                    </button>
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowWithdraw(false)}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={loading}
                    className="flex-[2] btn-primary"
                  >
                    Confirm Withdrawal
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Navigation (Mobile Feel) */}
      <nav className="fixed bottom-0 inset-x-0 bg-[#0A0A0B]/80 backdrop-blur-xl border-t border-white/5 px-8 py-4 flex justify-between items-center z-50">
        <button 
          onClick={() => setActiveTab('mine')}
          className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'mine' ? "text-orange-500" : "text-white/40")}
        >
          <TrendingUp className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Mine</span>
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'history' ? "text-orange-500" : "text-white/40")}
        >
          <History className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">History</span>
        </button>
        <button 
          onClick={() => setActiveTab('wallet')}
          className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'wallet' ? "text-orange-500" : "text-white/40")}
        >
          <Wallet className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Wallet</span>
        </button>
        <button 
          onClick={() => setActiveTab('nodes')}
          className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'nodes' ? "text-orange-500" : "text-white/40")}
        >
          <Cpu className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">Nodes</span>
        </button>
      </nav>
    </div>
  );
}
