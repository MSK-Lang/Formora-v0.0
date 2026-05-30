import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { PhoneMissed, DollarSign, TrendingUp, Users } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../lib/api';

const data = [
  { name: 'Mon', missed: 4, recovered: 2, revenue: 2400 },
  { name: 'Tue', missed: 3, recovered: 3, revenue: 4500 },
  { name: 'Wed', missed: 7, recovered: 5, revenue: 7800 },
  { name: 'Thu', missed: 2, recovered: 2, revenue: 3200 },
  { name: 'Fri', missed: 5, recovered: 4, revenue: 6100 },
  { name: 'Sat', missed: 8, recovered: 6, revenue: 9200 },
  { name: 'Sun', missed: 3, recovered: 1, revenue: 1500 },
];

export function Dashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get('/pipelines').then(res => {
      setStats([
        { label: 'Missed Calls Saved', value: res.data.missed_calls_saved.toString(), icon: PhoneMissed, trend: '+12%', color: 'text-blue-500' },
        { label: 'Recovered Revenue', value: `$${res.data.recovered_revenue.toLocaleString()}`, icon: DollarSign, trend: '+24%', color: 'text-green-500' },
        { label: 'Conversion Rate', value: `${res.data.conversion_rate}%`, icon: TrendingUp, trend: '+5%', color: 'text-accent' },
        { label: 'New Simulations', value: res.data.new_simulations.toString(), icon: Users, trend: '+18%', color: 'text-purple-500' },
      ]);
    });
  }, []);

  if (!stats) return <div className="p-8 text-muted-foreground italic">Loading architecture data...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Revenue Architecture</h2>
        <p className="text-muted-foreground mt-1">Real-time performance and leakage recovery metrics.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat: any, i: number) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-muted p-6 rounded-2xl border border-white/5 hover:border-white/10 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className={stat.color}>
                <stat.icon size={24} />
              </div>
              <span className="text-xs font-medium text-green-400 bg-green-400/10 px-2 py-1 rounded-full">
                {stat.trend}
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-muted p-6 rounded-2xl border border-white/5 h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold mb-6">Call Recovery Pipeline</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Bar dataKey="missed" fill="#333" radius={[4, 4, 0, 0]} name="Missed Calls" />
                <Bar dataKey="recovered" fill="#fff" radius={[4, 4, 0, 0]} name="Recovered" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-muted p-6 rounded-2xl border border-white/5 h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold mb-6">Recovered Revenue Stream</h3>
          <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#fff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#fff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                <XAxis dataKey="name" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#fff" fillOpacity={1} fill="url(#colorRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
