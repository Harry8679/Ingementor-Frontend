import React, { useEffect, useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import Card from '../../components/common/Card';
import Spinner from '../../components/common/Spinner';
import {
  CurrencyEuroIcon,
  TicketIcon,
  CalendarIcon,
  ShoppingBagIcon,
  AcademicCapIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/solid';
import api from '../../services/api';

// ============================================================================
//  GET /api/parents/me/purchases
//  { success, data: [{ date ("d/m/Y"),
//                      coupons: [{ id, code, child, subject, grade, price, status }],
//                      total, totalFormatted, count }],
//    totalCoupons, totalSpent }
//  (achats EN LIGNE uniquement — les coupons créés en agence n'y sont pas)
// ============================================================================

interface PurchaseCoupon {
  id: number;
  code: string;
  child: string | null;
  subject: string | null;
  grade: string | null;
  price: number;
  status: string;
}
interface Purchase {
  date: string;
  coupons: PurchaseCoupon[];
  total: number;
  totalFormatted: string;
  count: number;
}

const ParentPayments: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [totalCoupons, setTotalCoupons] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);

  useEffect(() => {
    loadPurchases();
  }, []);

  const loadPurchases = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/api/parents/me/purchases');
      setPurchases(res.data?.data ?? []);
      setTotalCoupons(res.data?.totalCoupons ?? 0);
      setTotalSpent(Number(res.data?.totalSpent) || 0);
    } catch (err) {
      console.error('Erreur chargement paiements:', err);
      setError('Impossible de charger votre historique.');
      setPurchases([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-slate-50 via-pink-50 to-rose-50 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 via-pink-50 to-rose-50">
      <div className="absolute top-0 left-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-rose-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>

      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-8 relative z-10">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
              <div>
                <h1 className="text-5xl font-black text-gray-900">Mes Achats 💰</h1>
                <p className="text-xl text-gray-600 mt-2 font-medium">
                  Historique de vos achats de coupons en ligne
                </p>
              </div>
              <button
                onClick={loadPurchases}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-gray-200 bg-white px-4 py-2.5 font-bold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <ArrowPathIcon className="h-5 w-5" />
                Actualiser
              </button>
            </div>

            {/* Erreur */}
            {error && (
              <div className="flex items-start gap-3 rounded-2xl border-2 border-red-200 bg-red-50 p-4">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-600 shrink-0" />
                <div>
                  <p className="font-bold text-red-700">{error}</p>
                  <button
                    onClick={loadPurchases}
                    className="mt-2 rounded-xl bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700"
                  >
                    Réessayer
                  </button>
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <div className="flex items-center gap-4">
                  <div className="bg-linear-to-br from-green-500 to-emerald-500 p-4 rounded-2xl">
                    <CurrencyEuroIcon className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-600">Total dépensé</p>
                    <p className="text-3xl font-black text-gray-900">{totalSpent.toFixed(2)}€</p>
                  </div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center gap-4">
                  <div className="bg-linear-to-br from-pink-500 to-rose-500 p-4 rounded-2xl">
                    <TicketIcon className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-600">Coupons achetés</p>
                    <p className="text-3xl font-black text-gray-900">{totalCoupons}</p>
                  </div>
                </div>
              </Card>
              <Card>
                <div className="flex items-center gap-4">
                  <div className="bg-linear-to-br from-blue-500 to-indigo-500 p-4 rounded-2xl">
                    <ShoppingBagIcon className="h-8 w-8 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-600">Commandes</p>
                    <p className="text-3xl font-black text-gray-900">{purchases.length}</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Historique */}
            <Card>
              <h2 className="text-2xl font-black text-gray-900 mb-6">Historique des achats</h2>

              {purchases.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBagIcon className="mx-auto mb-4 h-16 w-16 text-gray-200" />
                  <p className="font-bold text-gray-500">Aucun achat en ligne</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Vos achats de coupons effectués en ligne apparaîtront ici.
                    <br />
                    Les coupons remis en agence sont visibles dans « Mes Coupons ».
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {purchases.map((purchase, idx) => (
                    <div
                      key={`${purchase.date}-${idx}`}
                      className="rounded-2xl border-2 border-gray-100 overflow-hidden"
                    >
                      {/* En-tête de commande */}
                      <div className="flex items-center justify-between bg-linear-to-r from-pink-50 to-rose-50 px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="bg-linear-to-br from-pink-500 to-rose-500 p-2.5 rounded-xl">
                            <CalendarIcon className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="font-black text-gray-900">{purchase.date}</p>
                            <p className="text-xs text-gray-500 font-bold">
                              {purchase.count} coupon{purchase.count > 1 ? 's' : ''}
                            </p>
                          </div>
                        </div>
                        <p className="text-2xl font-black text-emerald-600">
                          {purchase.totalFormatted}
                        </p>
                      </div>

                      {/* Détail des coupons */}
                      <div className="divide-y divide-gray-100">
                        {purchase.coupons.map((c) => (
                          <div key={c.id} className="flex items-center justify-between px-5 py-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="bg-linear-to-br from-blue-500 to-indigo-500 p-2 rounded-lg shrink-0">
                                <TicketIcon className="h-4 w-4 text-white" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-mono font-bold text-gray-900 text-sm">{c.code}</p>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                  {c.child && (
                                    <span className="flex items-center gap-1">
                                      <AcademicCapIcon className="h-3 w-3" />
                                      {c.child}
                                    </span>
                                  )}
                                  {c.subject && <span>· {c.subject}</span>}
                                </div>
                              </div>
                            </div>
                            <div className="text-right shrink-0 ml-3">
                              <p className="font-black text-gray-900">{c.price.toFixed(2)}€</p>
                              <p className="text-xs font-bold text-gray-400">{c.status}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </main>
      </div>

      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob { animation: blob 7s infinite; }
        .animation-delay-2000 { animation-delay: 2s; }
      `}</style>
    </div>
  );
};

export default ParentPayments;