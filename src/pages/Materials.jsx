import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { Plus, Trash2, AlertTriangle, CheckCircle } from 'lucide-react';

export default function Materials() {
  const { materials, addMaterial, deleteMaterial, loading } = useInventory();
  
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('g');
  const [currentStock, setCurrentStock] = useState('');
  const [alertThreshold, setAlertThreshold] = useState('');
  const [costPerUnit, setCostPerUnit] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await addMaterial({
        name,
        unit,
        currentStock: Number(currentStock),
        alertThreshold: Number(alertThreshold),
        costPerUnit: Number(costPerUnit)
      });
      // Reset form
      setName(''); setCurrentStock(''); setAlertThreshold(''); setCostPerUnit('');
    } catch (err) {
      console.error(err);
      alert("Failed to add material");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Raw Materials</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage bulk ingredients and components.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* ADD MATERIAL FORM */}
        <div className="md:col-span-1">
          <div className="saas-card">
            <h2 className="text-lg font-semibold mb-4 border-b border-border pb-2">Add New Material</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="saas-label">Material Name</label>
                <input required type="text" value={name} onChange={e => setName(e.target.value)} className="saas-input" placeholder="e.g. All-Purpose Flour" />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label">Initial Stock</label>
                  <input required type="number" min="0" step="any" value={currentStock} onChange={e => setCurrentStock(e.target.value)} className="saas-input" placeholder="1000" />
                </div>
                <div>
                  <label className="saas-label">Unit</label>
                  <select value={unit} onChange={e => setUnit(e.target.value)} className="saas-input">
                    <option value="g">Grams (g)</option>
                    <option value="kg">Kilograms (kg)</option>
                    <option value="ml">Milliliters (ml)</option>
                    <option value="L">Liters (L)</option>
                    <option value="pcs">Pieces (pcs)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="saas-label">Low Stock Alert (Threshold)</label>
                <input required type="number" min="0" step="any" value={alertThreshold} onChange={e => setAlertThreshold(e.target.value)} className="saas-input" placeholder="e.g. 200" />
              </div>

              <div>
                <label className="saas-label">Cost per Unit (₹)</label>
                <input required type="number" min="0" step="0.01" value={costPerUnit} onChange={e => setCostPerUnit(e.target.value)} className="saas-input" placeholder="0.05" />
              </div>

              <button type="submit" disabled={isSubmitting} className="saas-button w-full mt-4">
                <Plus size={16} /> Add Material
              </button>
            </form>
          </div>
        </div>

        {/* MATERIAL INVENTORY TABLE */}
        <div className="md:col-span-2">
          <div className="saas-card overflow-hidden p-0">
             <div className="p-4 border-b border-border bg-muted/30">
               <h2 className="text-lg font-semibold">Inventory Log</h2>
             </div>
             
             {loading ? (
               <div className="p-8 text-center text-muted-foreground">Loading inventory...</div>
             ) : materials.length === 0 ? (
               <div className="p-8 text-center flex flex-col items-center text-muted-foreground">
                 <div className="bg-muted p-4 rounded-full mb-3 shadow-inner"><Plus size={24} className="text-muted-foreground opacity-50" /></div>
                 <p className="font-medium">No materials tracked yet.</p>
                 <p className="text-xs mt-1">Add your first raw material on the left.</p>
               </div>
             ) : (
               <div className="overflow-x-auto">
                 <table className="saas-table">
                   <thead>
                     <tr>
                       <th>Name</th>
                       <th>Stock Level</th>
                       <th>Status</th>
                       <th>Value</th>
                       <th className="text-right">Action</th>
                     </tr>
                   </thead>
                   <tbody>
                     {materials.map(mat => {
                       const isLowStock = mat.currentStock <= mat.alertThreshold;
                       const totalValue = (mat.currentStock * mat.costPerUnit).toFixed(2);
                       return (
                         <tr key={mat.id}>
                           <td className="font-medium">{mat.name}</td>
                           <td>{mat.currentStock} {mat.unit}</td>
                           <td>
                             {isLowStock ? (
                               <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-destructive/10 text-destructive border border-destructive/20">
                                 <AlertTriangle size={12} /> Low Stock
                               </span>
                             ) : (
                               <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-green-500/10 text-green-700 border border-green-500/20">
                                 <CheckCircle size={12} /> Healthy
                               </span>
                             )}
                           </td>
                           <td className="text-muted-foreground">₹{totalValue}</td>
                           <td className="text-right flex justify-end">
                             <button 
                               onClick={() => {
                                 if(window.confirm('Delete this material? Any products using it will break.')) {
                                   deleteMaterial(mat.id);
                                 }
                               }} 
                               className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 p-2 rounded-lg transition-colors"
                             >
                               <Trash2 size={16} />
                             </button>
                           </td>
                         </tr>
                       );
                     })}
                   </tbody>
                 </table>
               </div>
             )}
          </div>
        </div>

      </div>
    </div>
  );
}
