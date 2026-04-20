import React, { useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { AlertTriangle, TrendingUp, Package, Database, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { materials, products, loading } = useInventory();

  // Advanced React: useMemo to calculate heavy totals only when materials array changes
  const { totalValue, lowStockItems } = useMemo(() => {
    let value = 0;
    const lowStock = [];

    materials.forEach(mat => {
      value += (mat.currentStock * mat.costPerUnit);
      if (mat.currentStock <= mat.alertThreshold) {
        lowStock.push(mat);
      }
    });

    return { totalValue: value, lowStockItems: lowStock };
  }, [materials]);

  if (loading) {
     return <div className="p-8 text-center text-muted-foreground animate-pulse">Calculating Inventory Data...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time telemetry of your business inventory and raw materials.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="saas-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Database size={48} /></div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Total Material Value</h3>
          <p className="text-3xl font-bold text-foreground">₹{totalValue.toFixed(2)}</p>
        </div>
        
        <div className="saas-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-destructive"><AlertTriangle size={48} /></div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Low Stock Alerts</h3>
          <p className="text-3xl font-bold text-destructive">{lowStockItems.length}</p>
        </div>

        <div className="saas-card relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Package size={48} /></div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">Active Products</h3>
          <p className="text-3xl font-bold text-foreground">{products.length}</p>
        </div>

        <div className="saas-card bg-primary text-primary-foreground relative overflow-hidden group">
           <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><TrendingUp size={48} /></div>
           <h3 className="text-sm font-semibold text-primary-foreground/80 mb-2">Tracked Materials</h3>
           <p className="text-3xl font-bold">{materials.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="saas-card flex flex-col h-[400px]">
          <h2 className="text-lg font-semibold mb-1 flex items-center gap-2">
            <AlertTriangle className="text-destructive" size={18} /> Urgent Restock Alerts
          </h2>
          <p className="text-xs text-muted-foreground mb-6">Materials currently at or below their safety threshold.</p>
          
          <div className="flex-1 overflow-auto">
            {lowStockItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-muted-foreground">
                <CheckCircle2 size={32} className="mb-2 opacity-50 text-green-500" />
                <p className="text-sm font-medium">All materials are healthy.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {lowStockItems.map(item => (
                  <div key={item.id} className="flex justify-between items-center p-3 rounded-lg border border-destructive/20 bg-destructive/5">
                    <div>
                      <p className="font-semibold text-sm">{item.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Threshold: {item.alertThreshold} {item.unit}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-destructive">{item.currentStock} {item.unit}</p>
                      <Link to="/materials" className="text-[10px] uppercase font-bold text-primary hover:underline">Update Stock →</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="saas-card">
           <h2 className="text-lg font-semibold mb-1 flex items-center gap-2">
             Recent Products
           </h2>
           <p className="text-xs text-muted-foreground mb-6">Your most recently configured product recipes.</p>

           <div className="space-y-4">
              {products.slice(0, 5).map(prod => (
                <div key={prod.id} className="flex justify-between items-center border-b border-border/50 pb-3 last:border-0 last:pb-0">
                   <div>
                     <p className="font-semibold text-sm text-foreground">{prod.name}</p>
                     <p className="text-xs text-muted-foreground">{prod.recipe.length} ingredients</p>
                   </div>
                   <span className="text-sm font-bold text-green-600">₹{prod.price}</span>
                </div>
              ))}
              {products.length === 0 && (
                <p className="text-sm text-muted-foreground italic">No products created yet. Head to the Products tab to build one.</p>
              )}
           </div>
        </div>
      </div>
    </div>
  );
}

