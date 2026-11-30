import React, { useEffect, useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import Card from '../../components/common/Card';
import Spinner from '../../components/common/Spinner';
import {
  AcademicCapIcon,
  BookOpenIcon,
  UserGroupIcon,
  CalendarIcon,
  ChartBarIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/solid';
import api from '../../services/api';

// ============================================================================
//  GET /parents/me/children/progress/all  (sans /api)
//  { children: [{ id, student:{id, fullName, gradeName},
//                 generalAverage (null si aucune note), totalGrades,
//                 totalSubjects, totalTeachers, totalLessons }], total }
// ============================================================================

interface ChildProgress {
  id: number;
  student: { id: number; fullName: string; gradeName: string | null };
  generalAverage: number | null;
  totalGrades: number;
  totalSubjects: number;
  totalTeachers: number;
  totalLessons: number;
}

const ParentGrades: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [children, setChildren] = useState<ChildProgress[]>([]);

  useEffect(() => {
    loadProgress();
  }, []);

  const loadProgress = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get('/parents/me/children/progress/all');
      setChildren(res.data?.children ?? []);
    } catch (err) {
      console.error('Erreur chargement progression:', err);
      setError('Impossible de charger la progression.');
      setChildren([]);
    } finally {
      setLoading(false);
    }
  };

  const initials = (name: string) =>
    name
      .split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || '?';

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
                <h1 className="text-5xl font-black text-gray-900">Progression 📊</h1>
                <p className="text-xl text-gray-600 mt-2 font-medium">
                  Le suivi scolaire de vos enfants
                </p>
              </div>
              <button
                onClick={loadProgress}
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
                    onClick={loadProgress}
                    className="mt-2 rounded-xl bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700"
                  >
                    Réessayer
                  </button>
                </div>
              </div>
            )}

            {/* Liste des enfants */}
            {children.length === 0 ? (
              <Card>
                <div className="py-16 text-center">
                  <ChartBarIcon className="mx-auto mb-4 h-16 w-16 text-gray-200" />
                  <p className="font-bold text-gray-500">Aucun enfant à suivre</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Ajoutez un enfant pour suivre sa progression.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {children.map((c) => (
                  <Card key={c.id}>
                    {/* En-tête enfant */}
                    <div className="flex items-center gap-4 mb-6">
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-pink-500 to-rose-500 text-xl font-black text-white">
                        {initials(c.student.fullName)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-xl font-black text-gray-900 truncate">
                          {c.student.fullName}
                        </h3>
                        {c.student.gradeName && (
                          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                            <AcademicCapIcon className="h-3 w-3" />
                            {c.student.gradeName}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Moyenne — seulement si des notes existent */}
                    <div className="mb-6 rounded-2xl bg-linear-to-r from-pink-50 to-rose-50 p-5 text-center">
                      <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
                        Moyenne générale
                      </p>
                      {c.generalAverage !== null ? (
                        <>
                          <p className="text-4xl font-black text-gray-900">
                            {c.generalAverage.toFixed(2)}
                            <span className="text-xl text-gray-400">/20</span>
                          </p>
                          <p className="text-xs text-gray-500 font-bold mt-1">
                            sur {c.totalGrades} note{c.totalGrades > 1 ? 's' : ''}
                          </p>
                        </>
                      ) : (
                        <p className="text-sm font-bold text-gray-400 py-2">
                          Pas encore de notes enregistrées
                        </p>
                      )}
                    </div>

                    {/* Indicateurs réels */}
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-xl bg-gray-50 p-3 text-center">
                        <BookOpenIcon className="mx-auto h-5 w-5 text-purple-500 mb-1" />
                        <p className="text-2xl font-black text-gray-900">{c.totalSubjects}</p>
                        <p className="text-xs font-bold text-gray-500">Matières</p>
                      </div>
                      <div className="rounded-xl bg-gray-50 p-3 text-center">
                        <UserGroupIcon className="mx-auto h-5 w-5 text-blue-500 mb-1" />
                        <p className="text-2xl font-black text-gray-900">{c.totalTeachers}</p>
                        <p className="text-xs font-bold text-gray-500">Profs</p>
                      </div>
                      <div className="rounded-xl bg-gray-50 p-3 text-center">
                        <CalendarIcon className="mx-auto h-5 w-5 text-emerald-500 mb-1" />
                        <p className="text-2xl font-black text-gray-900">{c.totalLessons}</p>
                        <p className="text-xs font-bold text-gray-500">Cours</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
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

export default ParentGrades;