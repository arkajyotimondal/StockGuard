import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { Receipt, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Sales() {
  const { products, materials, logSale } = useInventory();
  
  const [selectedProductId, setSelectedProductId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const selectedProduct = products.find(p => p.id === selectedProductId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedProduct || quantity < 1) return;

    setIsSubmitting(true);
    setSuccessMessage('');
    try {
      await logSale(selectedProduct, quantity);
      setSuccessMessage(`Successfully logged sale of ${quantity}x ${selectedProduct.name}. Inventory deducted.`);
      setTimeout(() => setSuccessMessage(''), 5000);
      setQuantity(1);
      setSelectedProductId('');
    } catch (err) {
      console.error(err);
      alert("Failed to log sale. Ensure database connection is active.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Pre-calculate what selling this amount will do to stock
  const deductionPreview = selectedProduct ? selectedProduct.recipe.map(r => {
    const mat = materials.find(m => m.id === r.materialId);
    const totalRequired = r.quantityRequired * quantity;
    const willRunOut = mat ? mat.currentStock < totalRequired : true;
    return {
      name: mat ? mat.name : 'Unknown Material',
      unit: mat ? mat.unit : '',
      required: totalRequired,
      current: mat ? mat.currentStock : 0,
      willRunOut
    };
  }) : [];

  const cantSell = deductionPreview.some(p => p.willRunOut);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Log Sales & Deduct Stock</h1>
        <p className="text-sm text-muted-foreground mt-1">Record a sale to automatically subtract raw materials from your inventory.</p>
      </div>

      {successMessage && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg flex items-center gap-3 border border-green-200">
          <CheckCircle2 size={20} />
          <span className="font-medium text-sm">{successMessage}</span>
        </div>
      )}

      <div className="saas-card">
        <div className="flex items-center gap-2 mb-6 border-b border-border pb-4">
          <div className="bg-primary/10 p-2 rounded-lg text-primary"><Receipt size={20} /></div>
          <h2 className="text-lg font-semibold">New Transaction</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <label className="saas-label">Select Product Sold</label>
              <select 
                required 
                className="saas-input"
                value={selectedProductId}
                onChange={e => setSelectedProductId(e.target.value)}
              >
                <option value="">-- Choose a product --</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (₹{p.price})</option>
                ))}
              </select>
            </div>
            
            <div className="md:col-span-1">
              <label className="saas-label">Quantity</label>
              <input 
                required 
                type="number" 
                min="1" 
                className="saas-input" 
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
              />
            </div>
          </div>

          {selectedProduct && (
            <div className="bg-muted/40 p-5 rounded-lg border border-border">
              <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                Inventory Deduction Preview
              </h3>
              <div className="space-y-2">
                {deductionPreview.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center text-sm border-b border-border/50 pb-2 last:border-0 last:pb-0">
                    <span className="font-medium text-foreground">{item.name}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-muted-foreground">Current: {item.current}{item.unit}</span>
                      <span className={`font-bold ${item.willRunOut ? 'text-destructive flex items-center gap-1' : 'text-orange-500'}`}>
                        - {item.required}{item.unit}
                        {item.willRunOut && <AlertCircle size={14} />}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
                <span className="font-bold text-lg">Total Revenue:</span>
                <span className="font-bold text-lg text-green-600">₹{(selectedProduct.price * quantity).toFixed(2)}</span>
              </div>
            </div>
          )}

          <button 
            type="submit" 
            disabled={isSubmitting || !selectedProduct || cantSell} 
            className="saas-button w-full py-3 text-base"
          >
             {cantSell ? 'Insufficient Raw Materials to Sell' : 'Log Sale & Process Deductions'}
          </button>
        </form>
      </div>
    </div>
  );
}
