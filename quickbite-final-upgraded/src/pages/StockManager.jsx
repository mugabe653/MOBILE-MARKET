import React, { useEffect, useState } from 'react';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebaseClient';

export default function StockManager() {
  const [products, setProducts] = useState([]);

  useEffect(()=>{
    async function load(){ 
      try {
        const snap = await getDocs(collection(db,'products'));
        const arr = []; snap.forEach(d=>arr.push({id:d.id, ...d.data()}));
        setProducts(arr);
      } catch(e){ console.error(e); }
    }
    load();
  },[]);

  async function updateQty(id, qty){
    try {
      const ref = doc(db,'products',id);
      await updateDoc(ref, { stock: Number(qty) });
      setProducts(products.map(p=>p.id===id?{...p, stock: Number(qty)}:p));
    } catch(e){ console.error(e); alert('Error updating'); }
  }

  return (
    <div className="max-w-5xl mx-auto bg-white p-6 rounded">
      <h3 className="text-lg font-semibold mb-4">Stock Manager</h3>
      <div className="space-y-3">
        {products.map(p=> (
          <div key={p.id} className="flex items-center justify-between p-3 border rounded">
            <div>
              <div className="font-semibold">{p.name}</div>
              <div className="text-sm text-gray-600">{p.category}</div>
            </div>
            <div className="flex items-center gap-2">
              <input type="number" value={p.stock||0} onChange={e=>updateQty(p.id, e.target.value)} className="w-24 p-2 border rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
