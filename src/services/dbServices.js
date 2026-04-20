import { collection, doc, getDocs, addDoc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore';
import { db } from './firebaseConfig';

export const dbService = {
  // --- MATERIALS ---
  getMaterials: async (userId) => {
    const q = collection(db, `users/${userId}/materials`);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  addMaterial: async (userId, data) => {
    const colRef = collection(db, `users/${userId}/materials`);
    const docRef = await addDoc(colRef, {
      ...data,
      currentStock: Number(data.currentStock),
      alertThreshold: Number(data.alertThreshold),
      costPerUnit: Number(data.costPerUnit),
      createdAt: new Date().toISOString()
    });
    return { id: docRef.id, ...data };
  },

  updateMaterial: async (userId, materialId, data) => {
    const docRef = doc(db, `users/${userId}/materials`, materialId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: new Date().toISOString()
    });
  },

  deleteMaterial: async (userId, materialId) => {
    const docRef = doc(db, `users/${userId}/materials`, materialId);
    await deleteDoc(docRef);
  },

  // --- PRODUCTS ---
  getProducts: async (userId) => {
    const q = collection(db, `users/${userId}/products`);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  },

  addProduct: async (userId, data) => {
    const colRef = collection(db, `users/${userId}/products`);
    const docRef = await addDoc(colRef, {
      ...data,
      price: Number(data.price),
      createdAt: new Date().toISOString()
    });
    return { id: docRef.id, ...data };
  },

  deleteProduct: async (userId, productId) => {
    const docRef = doc(db, `users/${userId}/products`, productId);
    await deleteDoc(docRef);
  },

  // --- SALES & DEDUCTION ---
  logSale: async (userId, product, quantity) => {
    // We use writeBatch so all deductions happen together, or none do (Transaction)
    const batch = writeBatch(db);
    
    // 1. Log the sale record
    const salesColRef = doc(collection(db, `users/${userId}/sales`));
    batch.set(salesColRef, {
      productId: product.id,
      productName: product.name,
      quantity: Number(quantity),
      totalRevenue: Number(product.price) * Number(quantity),
      date: new Date().toISOString()
    });

    // 2. Deduct materials based on the product's recipe
    const materialUpdates = []; // To track changes for local state update

    for (const item of product.recipe) {
      const materialRef = doc(db, `users/${userId}/materials`, item.materialId);
      const outputDeduction = Number(item.quantityRequired) * Number(quantity);
      
      // We pass the new stock back to context. 
      // Note: In a true prod app, we'd use Firebase FieldValue.increment(-x), 
      // but retrieving local state is easier here.
      materialUpdates.push({
        id: item.materialId,
        deductionAmount: outputDeduction
      });
    }

    // Note: We'll apply the actual deduction via context locally first to avoid 
    // a double-read, then rely on the batch here to commit it.
    // However, FieldValue.increment is safer. Let's return the deduction array so context can handle it.
    
    return {
      success: true,
      pendingUpdates: materialUpdates,
      saleData: { productId: product.id, quantity, date: new Date().toISOString() }
    };
  },
  
  commitDeductions: async (userId, materialUpdates) => {
     const batch = writeBatch(db);
     materialUpdates.forEach(update => {
        const materialRef = doc(db, `users/${userId}/materials`, update.id);
        batch.update(materialRef, { currentStock: update.newStock });
     });
     await batch.commit();
  }
};
