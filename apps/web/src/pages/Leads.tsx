import { useEffect, useState } from 'react';
import { Search, Filter, MoreHorizontal, Phone, MessageSquare, Image as ImageIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../lib/api';

const statusStyles: Record<string, string> = {
  'booked': 'bg-green-400/10 text-green-400',
  'simulation_sent': 'bg-purple-400/10 text-purple-400',
  'contacted': 'bg-blue-400/10 text-blue-400',
  'new': 'bg-accent/10 text-accent',
};

export function Leads() {
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/leads').then(res => {
      setLeads(res.data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Lead Stream</h2>
          <p className="text-muted-foreground mt-1">Real-time interaction log and conversion pipeline.</p>
        </div>
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 bg-muted px-4 py-2 rounded-lg border border-white/5 text-sm font-medium hover:bg-white/5 transition-colors">
            <Filter size={16} />
            <span>Filter</span>
          </button>
          <button className="bg-accent text-accent-foreground px-4 py-2 rounded-lg text-sm font-medium shadow-lg hover:opacity-90 transition-opacity">
            Export Stream
          </button>
        </div>
      </div>

      <div className="bg-muted rounded-2xl border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
            <input 
              type="text" 
              placeholder="Search leads, treatments, or sources..." 
              className="w-full bg-[#050505] border border-white/5 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-white/20 transition-colors"
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-muted-foreground italic">Syncing stream...</div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-6 py-4 font-semibold">Lead</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Source</th>
                  <th className="px-6 py-4 font-semibold">Timeline</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead, i) => (
                  <motion.tr 
                    key={lead.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="border-b border-white/5 hover:bg-white/5 transition-colors group"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold">
                          {lead.first_name?.[0]}{lead.last_name?.[0]}
                        </div>
                        <span className="font-medium text-sm">{lead.first_name} {lead.last_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-md text-[9px] font-bold uppercase tracking-wider ${statusStyles[lead.status]}`}>
                        {lead.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-2">
                        {lead.source === 'voice_concierge' && <Phone size={14} />}
                        {lead.source === 'whatsapp' && <MessageSquare size={14} />}
                        {lead.source === 'web_simulation' && <ImageIcon size={14} />}
                        <span className="capitalize">{lead.source.replace('_', ' ')}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      {new Date(lead.created_at).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button className="text-muted-foreground hover:text-accent transition-colors">
                        <MoreHorizontal size={20} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
