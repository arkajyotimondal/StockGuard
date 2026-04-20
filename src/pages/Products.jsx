import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';
import { Package, Plus, Trash2, Link as LinkIcon } from 'lucide-react';

export default function Products() {
  const { materials, products, addProduct, deleteProduct, loading } = useInventory();
  
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [recipe, setRecipe] = useState([{ materialId: '', quantityRequired: '' }]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRecipeChange = (index, field, value) => {
    const updated = [...recipe];
    updated[index][field] = value;
    setRecipe(updated);
  };

  const addRecipeRow = () => {
    setRecipe([...recipe, { materialId: '', quantityRequired: '' }]);
  };

  const removeRecipeRow = (index) => {
    const updated = recipe.filter((_, idx) => idx !== index);
    setRecipe(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    const validRecipe = recipe.filter(r => r.materialId && r.quantityRequired > 0);
    if (validRecipe.length === 0) {
      return alert("You must add at least one valid material to the product recipe.");
    }
    
    setIsSubmitting(true);
    try {
      await addProduct({
        name,
        price: Number(price),
        recipe: validRecipe
      });
      // Reset
      setName(''); setPrice(''); setRecipe([{ materialId: '', quantityRequired: '' }]);
    } catch (err) {
      console.error(err);
      alert("Failed to add product");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Products & Bill of Materials</h1>
          <p className="text-sm text-muted-foreground mt-1">Define items you sell and the exact raw materials required to produce them.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* ADD PRODUCT FORM */}
        <div className="lg:col-span-1">
          <div className="saas-card">
            <h2 className="text-lg font-semibold mb-4 border-b border-border pb-2 flex items-center gap-2"><Package size={18}/> Product Builder</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="saas-label">Product Name</label>
                  <input required type="text" value={name} onChange={e => setName(e.target.value)} className="saas-input" placeholder="e.g. Vanilla Cake" />
                </div>
                <div>
                  <label className="saas-label">Selling Price (₹)</label>
                  <input required type="number" min="0" step="0.01" value={price} onChange={e => setPrice(e.target.value)} className="saas-input" placeholder="25.00" />
                </div>
              </div>

              {/* RECIPE BUILDER */}
              <div className="bg-muted/30 p-4 rounded-lg border border-border border-dashed">
                <div className="flex justify-between items-center mb-4">
                  <label className="saas-label mb-0 flex items-center gap-1.5"><LinkIcon size={14}/> Required Materials (Recipe)</label>
                  <button type="button" onClick={addRecipeRow} className="text-xs font-semibold text-primary hover:text-primary-hover p-1 bg-primary/10 rounded">
                    + Add Ingredient
                  </button>
                </div>
                
                {materials.length === 0 ? (
                   <p className="text-xs text-destructive italic">You must add Materials first before building a Product.</p>
                ) : (
                  <div className="space-y-3">
                    {recipe.map((row, index) => (
                      <div key={index} className="flex gap-2 items-center">
                        <select 
                          className="saas-input flex-1" 
                          value={row.materialId}
                          onChange={(e) => handleRecipeChange(index, 'materialId', e.target.value)}
                        >
                          <option value="">Select material...</option>
                          {materials.map(m => (
                            <option key={m.id} value={m.id}>{m.name} ({m.unit})</option>
                          ))}
                        </select>
                        <input 
                          type="number" 
                          min="0" 
                          step="any"
                          className="saas-input w-24 text-center" 
                          placeholder="Qty"
                          value={row.quantityRequired}
                          onChange={(e) => handleRecipeChange(index, 'quantityRequired', e.target.value)}
                        />
                        <button 
                          type="button" 
                          onClick={() => removeRecipeRow(index)}
                          className="text-muted-foreground hover:text-destructive p-2"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button type="submit" disabled={isSubmitting || materials.length === 0} className="saas-button w-full">
                Publish Product
              </button>
            </form>
          </div>
        </div>

        {/* PRODUCTS LIST */}
        <div className="lg:col-span-1 border-border bg-card shadow-soft rounded-xl  overflow-hidden">
             <div className="p-4 border-b border-border bg-muted/30">
               <h2 className="text-lg font-semibold">Active Catalog</h2>
             </div>
             
             {loading ? (
               <div className="p-8 text-center text-muted-foreground">Loading products...</div>
             ) : products.length === 0 ? (
               <div className="p-8 text-center text-muted-foreground">
                 <p className="font-medium">No products defined.</p>
               </div>
             ) : (
               <div className="divide-y divide-border">
                 {products.map(prod => (
                    <div key={prod.id} className="p-4 hover:bg-muted/30 transition-colors group">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                           <h3 className="font-semibold text-base">{prod.name}</h3>
                           <p className="text-sm text-green-600 font-medium">₹{prod.price}</p>
                        </div>
                        <button 
                          onClick={() => {
                            if(window.confirm('Delete this product? Past sales records will remain, but you won\'t be able to sell it again.')) {
                              deleteProduct(prod.id);
                            }
                          }} 
                          className="text-muted-foreground hover:text-destructive hidden group-hover:block transition-all"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      
                      <div className="mt-3 bg-muted/50 p-2 rounded text-xs">
                        <span className="font-semibold text-muted-foreground uppercase mb-1 block">Recipe Formula:</span>
                        <ul className="space-y-1">
                          {prod.recipe.map((r, i) => {
                            const mat = materials.find(m => m.id === r.materialId);
                            return (
                              <li key={i} className="flex justify-between border-b border-border/50 pb-1 last:border-0 last:pb-0">
                                <span>{mat ? mat.name : 'Deleted Material'}</span>
                                <span className="font-medium">{r.quantityRequired} {mat?.unit}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                 ))}
               </div>
             )}
        </div>

      </div>
    </div>
  );
}
