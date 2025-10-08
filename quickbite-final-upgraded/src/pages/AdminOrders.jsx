import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebaseClient';
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const snap = await getDocs(collection(db, 'orders'));
        const arr = [];
        snap.forEach(d => arr.push({ id: d.id, ...d.data() }));
        setOrders(arr);
      } catch (e) {
        console.error(e);
      } finally { setLoading(false); }
    }
    load();
  }, []);

  async function markFulfilled(id) {
    try {
      const ref = doc(db, 'orders', id);
      await updateDoc(ref, { status: 'fulfilled', fulfilledAt: new Date().toISOString() });
      setOrders(orders.map(o => o.id===id ? {...o, status:'fulfilled'} : o));
    } catch (e) { console.error(e); alert('Error'); }
  }

  return (
    <div className="max-w-5xl mx-auto bg-white p-6 rounded">
      <h3 className="text-lg font-semibold mb-4">Orders</h3>
      {loading ? <div>Loading...</div> : (
        <div className="space-y-3">
          {orders.map(o => (
            <div key={o.id} className="p-3 border rounded flex items-start justify-between">
              <div>
                <div className="font-semibold">Order: {o.id}</div>
                <div className="text-sm">Status: {o.status || 'pending'}</div>
                <div className="text-sm">Customer: {o.customer && o.customer.email}</div>
                <div className="text-sm">Items: {o.items && o.items.length}</div>
              </div>
              <div className="flex flex-col gap-2">
                <button onClick={() => markFulfilled(o.id)} className="px-3 py-1 rounded bg-green-600 text-white">Mark Fulfilled</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
