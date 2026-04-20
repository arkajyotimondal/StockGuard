import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { dbService } from '../services/dbServices';

const InventoryContext = createContext();

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};

export const InventoryProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [materials, setMaterials] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch initial data
  useEffect(() => {
    if (!currentUser) {
      setMaterials([]);
      setProducts([]);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const mats = await dbService.getMaterials(currentUser.uid);
        const prods = await dbService.getProducts(currentUser.uid);
        setMaterials(mats);
        setProducts(prods);
      } catch (err) {
        console.error("Error fetching inventory data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentUser]);

  // MATERIAL ACTIONS
  const addMaterial = async (data) => {
    const newMat = await dbService.addMaterial(currentUser.uid, data);
    setMaterials([...materials, newMat]);
  };

  const updateMaterial = async (id, data) => {
    await dbService.updateMaterial(currentUser.uid, id, data);
    setMaterials(materials.map(m => m.id === id ? { ...m, ...data } : m));
  };

  const deleteMaterial = async (id) => {
    await dbService.deleteMaterial(currentUser.uid, id);
    setMaterials(materials.filter(m => m.id !== id));
  };

  // PRODUCT ACTIONS
  const addProduct = async (data) => {
    const newProd = await dbService.addProduct(currentUser.uid, data);
    setProducts([...products, newProd]);
  };

  const deleteProduct = async (id) => {
    await dbService.deleteProduct(currentUser.uid, id);
    setProducts(products.filter(p => p.id !== id));
  };

  // SALE LOGGING & INVENTORY DEDUCTION ENGINE
  const logSale = async (product, quantity) => {
    const result = await dbService.logSale(currentUser.uid, product, quantity);
    
    // Calculate new stock values locally
    const newMaterials = materials.map(mat => {
      const update = result.pendingUpdates.find(u => u.id === mat.id);
      if (update) {
        return { ...mat, currentStock: mat.currentStock - update.deductionAmount };
      }
      return mat;
    });

    // Extract the updates to commit back to DB
    const updatesToCommit = newMaterials
      .filter(m => result.pendingUpdates.some(u => u.id === m.id))
      .map(m => ({ id: m.id, newStock: m.currentStock }));

    // Commit to DB
    await dbService.commitDeductions(currentUser.uid, updatesToCommit);
    
    // Update local state instantly
    setMaterials(newMaterials);
  };

  const value = {
    materials,
    products,
    loading,
    addMaterial,
    updateMaterial,
    deleteMaterial,
    addProduct,
    deleteProduct,
    logSale
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};
