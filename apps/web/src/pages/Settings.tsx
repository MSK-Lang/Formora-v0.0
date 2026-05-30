import { useEffect, useState } from 'react';
import { Save, Building2, Phone, Zap } from 'lucide-react';
import api from '../lib/api';

export function Settings() {
  const [clinic, setClinic] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/clinics/beverly-hills-clinic').then(res => {
      setClinic(res.data);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="p-8 text-muted-foreground italic">Syncing clinic configurations...</div>;

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Clinic Settings</h2>
        <p className="text-muted-foreground mt-1">Configure your revenue architecture and clinic identity.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        {/* Clinic Profile */}
        <div className="bg-muted rounded-2xl border border-white/5 overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center space-x-3">
            <Building2 className="text-accent" size={20} />
            <h3 className="font-semibold text-lg">Clinic Profile</h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Clinic Name</label>
                <input 
                  type="text" 
                  defaultValue={clinic?.name}
                  className="w-full bg-[#050505] border border-white/5 rounded-lg py-2 px-4 text-sm focus:outline-none focus:border-accent/50 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Business Email</label>
                <input 
                  type="email" 
                  defaultValue={clinic?.email}
                  className="w-full bg-[#050505] border border-white/5 rounded-lg py-2 px-4 text-sm focus:outline-none focus:border-accent/50 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Phone Number</label>
                <input 
                  type="tel" 
                  defaultValue={clinic?.phone}
                  className="w-full bg-[#050505] border border-white/5 rounded-lg py-2 px-4 text-sm focus:outline-none focus:border-accent/50 transition-colors"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Address</label>
                <input 
                  type="text" 
                  defaultValue={clinic?.address}
                  className="w-full bg-[#050505] border border-white/5 rounded-lg py-2 px-4 text-sm focus:outline-none focus:border-accent/50 transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        {/* AI Concierge Configuration */}
        <div className="bg-muted rounded-2xl border border-white/5 overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center space-x-3">
            <Phone className="text-blue-400" size={20} />
            <h3 className="font-semibold text-lg">AI Voice Concierge</h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
              <div className="space-y-1">
                <p className="font-medium">Active Status</p>
                <p className="text-xs text-muted-foreground">Enable 24/7 missed call recovery.</p>
              </div>
              <div className="w-12 h-6 bg-accent rounded-full relative cursor-pointer">
                <div className="absolute right-1 top-1 w-4 h-4 bg-accent-foreground rounded-full" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Concierge Persona</label>
              <select className="w-full bg-[#050505] border border-white/5 rounded-lg py-2 px-4 text-sm focus:outline-none focus:border-accent/50 transition-colors appearance-none">
                <option>Professional & Clinical (Standard)</option>
                <option>Warm & Welcoming</option>
                <option>High-End Concierge</option>
              </select>
            </div>
          </div>
        </div>

        {/* Vision Engine Settings */}
        <div className="bg-muted rounded-2xl border border-white/5 overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center space-x-3">
            <Zap className="text-purple-400" size={20} />
            <h3 className="font-semibold text-lg">Vision Engine (Simulations)</h3>
          </div>
          <div className="p-6 space-y-6">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
              <div className="space-y-1">
                <p className="font-medium">Identity Preservation</p>
                <p className="text-xs text-muted-foreground">Higher fidelity, slower generation.</p>
              </div>
              <div className="w-12 h-6 bg-white/10 rounded-full relative cursor-pointer">
                <div className="absolute left-1 top-1 w-4 h-4 bg-white/40 rounded-full" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button className="flex items-center space-x-2 bg-accent text-accent-foreground px-8 py-3 rounded-xl font-bold shadow-lg hover:opacity-90 transition-opacity">
            <Save size={18} />
            <span>Save Configuration</span>
          </button>
        </div>
      </div>
    </div>
  );
}
