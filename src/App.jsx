import React, { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc } from 'firebase/firestore';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { RefreshCcw, ChevronRight, CheckCircle2, ArrowLeft, Plus, Trash2, Store, Menu, X, History } from 'lucide-react';

// ก๊อปปี้ Config จาก Firebase Console ของคุณมาวางที่นี่
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

export default function App() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState(1);
  const [salesRepInfo, setSalesRepInfo] = useState({ name: '', zone: '' });
  const [storeName, setStoreName] = useState('');
  const [returnItems, setReturnItems] = useState([{ id: Date.now(), productName: '', lotNumber: '', quantity: '', reason: '', note: '' }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState(null);

  useEffect(() => {
    signInAnonymously(auth).catch(console.error);
    return onAuthStateChanged(auth, setUser);
  }, []);

  const addItem = () => setReturnItems([...returnItems, { id: Date.now(), productName: '', lotNumber: '', quantity: '', reason: '', note: '' }]);
  const removeItem = (id) => returnItems.length > 1 && setReturnItems(returnItems.filter(i => i.id !== id));
  const updateItem = (id, f, v) => setReturnItems(returnItems.map(i => i.id === id ? {...i, [f]: v} : i));

  const handleSubmit = async () => {
    if (!user) return;
    setIsSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, 'returns'), {
        salesRepName: salesRepInfo.name,
        storeName,
        items: returnItems,
        createdAt: new Date().toISOString(),
        userId: user.uid
      });
      setSubmittedId(docRef.id.substring(0, 8).toUpperCase());
      setStep(3);
    } catch (e) { console.error(e); }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <header className="bg-indigo-700 text-white p-4 shadow-md sticky top-0 z-50 flex justify-between items-center">
        <div className="flex items-center gap-2 font-bold"><RefreshCcw size={20}/> SalesReturn Pro</div>
      </header>

      <main className="p-4 max-w-md mx-auto">
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in">
            <h2 className="text-xl font-bold">ข้อมูลการรับคืน</h2>
            <div className="bg-white p-4 rounded-xl shadow-sm border">
              <label className="text-xs font-bold text-slate-400">ชื่อผู้แทนขาย</label>
              <input className="w-full p-2 bg-slate-50 border rounded-lg mt-1" value={salesRepInfo.name} onChange={e => setSalesRepInfo({...salesRepInfo, name: e.target.value})} />
              <label className="text-xs font-bold text-slate-400 mt-4 block">ชื่อร้านค้า</label>
              <input className="w-full p-2 bg-slate-50 border rounded-lg mt-1" value={storeName} onChange={e => setStoreName(e.target.value)} />
            </div>
            <button onClick={() => setStep(2)} disabled={!salesRepInfo.name || !storeName} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold disabled:bg-slate-300">เริ่มเพิ่มรายการสินค้า</button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 animate-in slide-in-from-right">
            <div className="flex justify-between items-center">
              <button onClick={() => setStep(1)} className="text-indigo-600 font-bold">ย้อนกลับ</button>
              <button onClick={addItem} className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-sm font-bold">+ เพิ่มแถว</button>
            </div>
            {returnItems.map((item, idx) => (
              <div key={item.id} className="bg-white p-4 rounded-xl border shadow-sm relative">
                <button onClick={() => removeItem(item.id)} className="absolute right-2 top-2 text-red-300"><Trash2 size={16}/></button>
                <div className="text-xs font-bold text-indigo-600 mb-2">รายการที่ {idx+1}</div>
                <input placeholder="ชื่อสินค้า" className="w-full p-2 bg-slate-50 border rounded-lg text-sm mb-2" value={item.productName} onChange={e => updateItem(item.id, 'productName', e.target.value)} />
                <div className="grid grid-cols-2 gap-2">
                  <input placeholder="LOT" className="p-2 bg-slate-50 border rounded-lg text-sm" value={item.lotNumber} onChange={e => updateItem(item.id, 'lotNumber', e.target.value)} />
                  <input type="number" placeholder="จำนวน" className="p-2 bg-slate-50 border rounded-lg text-sm" value={item.quantity} onChange={e => updateItem(item.id, 'quantity', e.target.value)} />
                </div>
                <select className="w-full p-2 bg-slate-50 border rounded-lg text-sm mt-2" value={item.reason} onChange={e => updateItem(item.id, 'reason', e.target.value)}>
                  <option value="">เลือกสาเหตุ</option>
                  <option value="หมดอายุ">หมดอายุ</option>
                  <option value="ชำรุด">ชำรุด</option>
                </select>
              </div>
            ))}
            <button onClick={handleSubmit} disabled={isSubmitting} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold fixed bottom-4 left-4 right-4 max-w-md mx-auto shadow-2xl">
              {isSubmitting ? "กำลังบันทึก..." : "ยืนยันส่งข้อมูล"}
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="text-center py-10 animate-in zoom-in">
            <CheckCircle2 size={64} className="text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold">บันทึกสำเร็จ</h2>
            <p className="text-slate-500">รหัสอ้างอิง: {submittedId}</p>
            <button onClick={() => {setStep(1); setReturnItems([{id:Date.now(), productName:'', lotNumber:'', quantity:'', reason:'', note:''}])}} className="mt-8 bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold">ทำรายการใหม่</button>
          </div>
        )}
      </main>
    </div>
  );
}