import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Calendar, User, Activity } from 'lucide-react';

export const Progression = () => {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`http://localhost:3001/api/progression/${id}`);
        setData(response.data);
      } catch (err) {
        setError('Failed to load progression data. Please make sure the private link is correct.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="flex items-center justify-center min-h-screen">Loading your visual progression...</div>;
  if (error) return <div className="flex items-center justify-center min-h-screen text-red-500">{error}</div>;

  const { record, simulations } = data;

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{record.clinic_name}</h1>
          <p className="text-gray-600">Visual Progression Matrix for {record.first_name} {record.last_name}</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-lg text-blue-600"><Activity size={24} /></div>
            <div>
              <p className="text-sm text-gray-500">Treatment</p>
              <p className="font-semibold">{record.treatment_type}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-green-100 p-3 rounded-lg text-green-600"><Calendar size={24} /></div>
            <div>
              <p className="text-sm text-gray-500">Last Session</p>
              <p className="font-semibold">{new Date(record.treatment_date).toLocaleDateString()}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="bg-amber-100 p-3 rounded-lg text-amber-600"><User size={24} /></div>
            <div>
              <p className="text-sm text-gray-500">Next Recommended</p>
              <p className="font-semibold">Day 90-120</p>
            </div>
          </div>
        </div>

        <section className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl font-bold mb-6">Visual Progression Matrix</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {simulations && simulations.length > 0 ? (
              simulations.map((sim: any) => (
                <div key={sim.id} className="space-y-4">
                  <div className="aspect-square bg-gray-100 rounded-xl overflow-hidden flex items-center justify-center border border-gray-200">
                     <img 
                       src={sim.simulated_image_url || 'https://via.placeholder.com/400x400?text=Simulation+Asset'} 
                       alt="Simulated Result"
                       className="w-full h-full object-cover"
                     />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-sm font-medium text-gray-700">Simulated Outcome</span>
                    <span className="text-xs text-gray-400">{new Date(sim.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 py-12 text-center text-gray-400">
                No visual simulations found for this treatment.
              </div>
            )}
            
            <div className="space-y-4">
              <div className="aspect-square bg-blue-50 rounded-xl overflow-hidden flex items-center justify-center border-2 border-dashed border-blue-200 relative">
                <div className="text-center p-6">
                   <p className="text-blue-600 font-medium mb-2">Degradation Snapshot</p>
                   <p className="text-xs text-blue-400">Day 75 Estimate</p>
                </div>
                <div className="absolute inset-0 bg-blue-600/5 flex items-center justify-center">
                   <p className="text-blue-700 font-bold text-lg opacity-50 uppercase tracking-widest">ESTIMATED DEGRADATION</p>
                </div>
              </div>
              <p className="text-sm text-center text-gray-500 italic">Expected movement return: 15-20%</p>
            </div>
          </div>

          <div className="mt-12 bg-gray-900 text-white p-8 rounded-xl text-center">
            <h3 className="text-xl font-bold mb-2">Ready for your touch-up?</h3>
            <p className="text-gray-400 mb-6">Maintain your results by booking a follow-up session.</p>
            <button 
              className="bg-white text-gray-900 px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition-colors"
              style={{ backgroundColor: record.brand_color }}
            >
              Book Now
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
