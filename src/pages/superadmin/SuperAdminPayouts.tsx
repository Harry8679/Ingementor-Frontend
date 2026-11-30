import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Banknote,
  Send,
  ChevronDown,
  ChevronRight,
  Clock,
  History,
  X,
} from 'lucide-react';
import api from '../../services/api';

// ============================================================================
//  GET  /api/super-admin/payouts/pending  → { data:[{ teacher, couponsCount, totalAmount, coupons:[...] }], teachersCount, grandTotal }
//  GET  /api/super-admin/payouts           → { data:[{ id, reference, teacher, period, amount, lessonCount, status, ... }], total }
//  POST /api/super-admin/payouts/{id}/pay  → 422 si le prof n'a pas de RIB (garde-fou serveur)
// ============================================================================

interface PendingCoupon {
  id: number;
  code: string;
  subject: string | null;
  student: string | null;
  price: number;
  usedAt: string | null;
}
interface PendingTeacher {
  teacher: {
    id: number;
    fullName: string;
    email: string;
    iban: string | null;
    bic: string | null;
    bankName: string | null;
    hasBankInfo: boolean;
  };
  couponsCount: number;
  totalAmount: number;
  coupons: PendingCoupon[];
}
interface PayoutHistory {
  id: number;
  reference: string;
  teacher: { id: number; fullName: string; email: string } | null;
  period: string;
  amount: number;
  lessonCount: number;
  status: string;
  bankName: string | null;
  paidAt: string | null;
  createdAt: string | null;
}

type Tab = 'pending' | 'history';

export default function SuperAdminPayouts() {
  const [tab, setTab] = useState<Tab>('pending');
  const [loading, setLoading] = useState(true);

  const [pending, setPending] = useState<PendingTeacher[]>([]);
  const [grandTotal, setGrandTotal] = useState(0);
  const [history, setHistory] = useState<PayoutHistory[]>([]);

  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<number | null>(null);

  const [confirmTeacher, setConfirmTeacher] = useState<PendingTeacher | null>(null);
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [p, h] = await Promise.all([
        api.get('/api/super-admin/payouts/pending'),
        api.get('/api/super-admin/payouts'),
      ]);
      setPending(p.data?.data ?? []);
      setGrandTotal(Number(p.data?.grandTotal) || 0);
      setHistory(h.data?.data ?? []);
    } catch (err) {
      console.error('Erreur chargement paiements:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async () => {
    if (!confirmTeacher) return;
    // Sécurité front : on ne tente même pas l'appel sans RIB (le back refuse aussi en 422).
    if (!confirmTeacher.teacher.hasBankInfo) return;
    setPaying(true);
    try {
      await api.post(`/api/super-admin/payouts/${confirmTeacher.teacher.id}/pay`);
      setConfirmTeacher(null);
      loadAll();
    } catch (err) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        'Erreur lors du paiement';
      alert(msg);
    } finally {
      setPaying(false);
    }
  };

  const filteredPending = useMemo(
    () =>
      pending.filter(
        (p) =>
          p.teacher.fullName.toLowerCase().includes(search.toLowerCase()) ||
          p.teacher.email.toLowerCase().includes(search.toLowerCase()),
      ),
    [pending, search],
  );

  const totalPaidThisList = useMemo(
    () => history.reduce((sum, h) => sum + (h.amount || 0), 0),
    [history],
  );

  const initials = (name: string) =>
    name
      .split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
            <Banknote className="h-7 w-7 text-red-500" />
            Paiements Professeurs
            <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full">
              SUPER ADMIN
            </span>
          </h1>
          <p className="text-gray-500 mt-1">
            Payez les professeurs pour leurs coupons validés
          </p>
        </div>
        <button
          onClick={loadAll}
          className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50"
        >
          <RefreshCw className="h-4 w-4" />
          Actualiser
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Profs à payer</p>
          <p className="text-2xl font-bold text-gray-900">{pending.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Montant en attente</p>
          <p className="text-2xl font-bold text-orange-600">{grandTotal.toFixed(2)} €</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Paiements effectués</p>
          <p className="text-2xl font-bold text-green-600">{history.length}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total versé</p>
          <p className="text-2xl font-bold text-gray-900">{totalPaidThisList.toFixed(2)} €</p>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setTab('pending')}
          className={`px-4 py-2.5 font-medium text-sm border-b-2 transition-colors ${
            tab === 'pending'
              ? 'border-red-500 text-red-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Clock className="h-4 w-4 inline mr-1.5" />
          À payer ({pending.length})
        </button>
        <button
          onClick={() => setTab('history')}
          className={`px-4 py-2.5 font-medium text-sm border-b-2 transition-colors ${
            tab === 'history'
              ? 'border-red-500 text-red-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <History className="h-4 w-4 inline mr-1.5" />
          Historique ({history.length})
        </button>
      </div>

      {/* ===== À PAYER ===== */}
      {tab === 'pending' && (
        <>
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher un professeur..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>

          {filteredPending.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-sm text-center py-16">
              <CheckCircle className="h-12 w-12 text-green-300 mx-auto mb-4" />
              <p className="font-bold text-gray-500">Aucun professeur à payer</p>
              <p className="text-sm text-gray-400 mt-1">
                Tous les coupons validés ont été payés.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredPending.map((p) => {
                const isOpen = expanded === p.teacher.id;
                return (
                  <div key={p.teacher.id} className="bg-white rounded-2xl shadow-sm overflow-hidden">
                    <div className="flex items-center justify-between p-5">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-purple-500 to-indigo-500 text-white font-bold">
                          {initials(p.teacher.fullName)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 truncate">{p.teacher.fullName}</p>
                          <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>
                              {p.couponsCount} coupon{p.couponsCount > 1 ? 's' : ''}
                            </span>
                            {p.teacher.hasBankInfo ? (
                              <span className="flex items-center gap-1 text-gray-500">
                                · {p.teacher.bankName ?? 'RIB OK'}
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 text-red-500 font-bold">
                                <AlertCircle className="h-3 w-3" />
                                RIB manquant
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        <p className="text-2xl font-black text-emerald-600">
                          {p.totalAmount.toFixed(2)} €
                        </p>
                        <button
                          onClick={() =>
                            setExpanded(isOpen ? null : p.teacher.id)
                          }
                          className="p-2 text-gray-400 hover:bg-gray-50 rounded-lg"
                          title="Détail des coupons"
                        >
                          {isOpen ? (
                            <ChevronDown className="h-5 w-5" />
                          ) : (
                            <ChevronRight className="h-5 w-5" />
                          )}
                        </button>
                        <button
                          onClick={() => setConfirmTeacher(p)}
                          className="inline-flex items-center gap-2 px-4 py-2.5 bg-linear-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium shadow-lg shadow-green-500/30 hover:shadow-xl transition-all"
                        >
                          <Send className="h-4 w-4" />
                          Payer
                        </button>
                      </div>
                    </div>

                    {/* Détail des coupons */}
                    {isOpen && (
                      <div className="border-t border-gray-100 divide-y divide-gray-50 bg-gray-50/50">
                        {p.coupons.map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center justify-between px-5 py-2.5 text-sm"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="font-mono font-bold text-gray-700">{c.code}</span>
                              <span className="text-gray-500 truncate">
                                {c.student ?? '—'}
                                {c.subject ? ` · ${c.subject}` : ''}
                              </span>
                            </div>
                            <div className="flex items-center gap-4 shrink-0">
                              {c.usedAt && <span className="text-xs text-gray-400">{c.usedAt}</span>}
                              <span className="font-bold text-gray-900">{c.price.toFixed(2)} €</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* ===== HISTORIQUE ===== */}
      {tab === 'history' && (
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          {history.length === 0 ? (
            <div className="text-center py-16">
              <History className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="font-bold text-gray-500">Aucun paiement effectué</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Référence</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Professeur</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Période</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Coupons</th>
                    <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase">Montant</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">Payé le</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {history.map((h) => (
                    <tr key={h.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-mono text-sm text-gray-600">{h.reference}</td>
                      <td className="px-6 py-4">
                        <p className="font-medium text-gray-900">{h.teacher?.fullName ?? '—'}</p>
                        <p className="text-xs text-gray-500">{h.teacher?.email}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{h.period}</td>
                      <td className="px-6 py-4 text-gray-700">{h.lessonCount}</td>
                      <td className="px-6 py-4 text-right font-bold text-emerald-600">
                        {h.amount.toFixed(2)} €
                      </td>
                      <td className="px-6 py-4 text-gray-700">{h.paidAt ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ===== MODALE CONFIRMATION ===== */}
      {confirmTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">Confirmer le paiement</h2>
              <button
                onClick={() => setConfirmTeacher(null)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 text-center">
              <div className="mx-auto w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <Send className="h-6 w-6 text-green-600" />
              </div>
              <p className="text-gray-600 mb-1">
                Payer <strong>{confirmTeacher.teacher.fullName}</strong>
              </p>
              <p className="text-sm text-gray-500 mb-3">
                {confirmTeacher.couponsCount} coupon{confirmTeacher.couponsCount > 1 ? 's' : ''} validé
                {confirmTeacher.couponsCount > 1 ? 's' : ''}
              </p>
              <p className="text-3xl font-black text-green-600 mb-2">
                {confirmTeacher.totalAmount.toFixed(2)} €
              </p>

              {/* Garde-fou RIB : bloque le paiement si pas de coordonnées bancaires */}
              {!confirmTeacher.teacher.hasBankInfo && (
                <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 p-3 text-left">
                  <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                  <p className="text-sm text-red-700 font-bold">
                    Paiement bloqué : ce professeur n'a pas de RIB (IBAN).
                    Enregistrez ses coordonnées bancaires avant de pouvoir le payer.
                  </p>
                </div>
              )}
            </div>
            <div className="flex gap-3 p-6 border-t border-gray-100">
              <button
                onClick={() => setConfirmTeacher(null)}
                disabled={paying}
                className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                onClick={handlePay}
                disabled={paying || !confirmTeacher.teacher.hasBankInfo}
                className="flex-1 px-4 py-2.5 bg-linear-to-r from-green-500 to-emerald-500 text-white rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {paying ? 'Paiement...' : 'Confirmer le paiement'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}