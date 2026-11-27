import { useEffect, useState } from 'react';
import { Cpu, CheckCircle, AlertCircle, BarChart3 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { AdminSidebar } from './AdminDashboard';
import { adminApi } from '@/services/api';
import { Skeleton, InfoRow } from '@/components/ui';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function AdminModel() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    adminApi.getMlMetrics()
      .then(setMetrics)
      .catch(() => setError('ML service metrics unavailable. Ensure the Python ML microservice is running.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-dark-900">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="flex gap-6">
          <AdminSidebar />
          <main className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2 mb-6">
              <Cpu size={20} className="text-purple-400" /> ML Analytics & Model Metrics
            </h1>

            {loading && (
              <div className="space-y-4">
                <Skeleton className="h-40" />
                <Skeleton className="h-32" />
              </div>
            )}

            {error && (
              <div className="notice-text glass-card p-6 border-black/20 bg-black/5">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="text-slate-900 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-200 mb-1">ML Service Unavailable</p>
                    <p className="text-slate-400 text-sm">{error}</p>
                    <p className="text-slate-500 text-xs mt-2">
                      Start the Python ML service: <code className="bg-white/5 px-1.5 py-0.5 rounded font-mono">uvicorn app.main:app --port 8000</code>
                    </p>
                  </div>
                </div>
              </div>
            )}

            {metrics?.status && !loading && (
              <div className="notice-text glass-card p-6 border-black/20 bg-black/5">
                <div className="flex items-start gap-3">
                  <AlertCircle size={18} className="text-slate-900 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-200 mb-1">Verified ML Model Unavailable</p>
                    <p className="text-slate-400 text-sm">{metrics.status}</p>
                    <p className="text-slate-500 text-xs mt-2">
                      Train the service with a sourced CSV containing URL and Label columns before enabling predictions.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {metrics && !metrics.status && !loading && (
              <div className="space-y-5 animate-fadeIn">
                {/* Model Status */}
                <div className="glass-card p-5">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle size={18} className="text-emerald-400" />
                    <p className="font-semibold text-slate-100">Model Status: Active</p>
                  </div>
                  <InfoRow label="Model Name" value={metrics.model_name ?? metrics.modelName ?? '—'} mono />
                  <InfoRow label="Model Version" value={metrics.model_version ?? metrics.modelVersion ?? '—'} mono />
                  <InfoRow label="Algorithm" value={metrics.algorithm ?? '—'} />
                  <InfoRow label="Training Data" value={metrics.training_data_source ?? '—'} />
                  <InfoRow label="Training URLs" value={metrics.dataset_size ?? '—'} />
                  <InfoRow label="Feature Count" value={metrics.features_used?.length ?? '—'} />
                </div>

                {/* Performance Metrics */}
                <div className="glass-card p-5">
                  <p className="font-semibold text-slate-100 mb-4 flex items-center gap-2">
                    <BarChart3 size={16} className="text-cyan-400" />
                    Held-Out Performance Metrics
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {[
                      { label: 'Accuracy', key: 'accuracy' },
                      { label: 'Precision', key: 'precision' },
                      { label: 'Recall', key: 'recall' },
                      { label: 'F1 Score', key: 'f1_score' },
                      { label: 'ROC-AUC', key: 'roc_auc' },
                    ].map(({ label, key }) => {
                      const val = metrics[key] ?? metrics[key.replace('_', '')] ?? null;
                      return (
                        <div key={key} className="bg-white/5 rounded-xl p-4">
                          <p className="text-xs text-slate-500 mb-1">{label}</p>
                          <p className={`text-2xl font-bold ${val === null ? 'text-slate-600' : val >= 0.9 ? 'text-emerald-400' : val >= 0.7 ? 'text-cyan-400' : 'text-slate-900'}`}>
                            {val !== null ? `${(val * 100).toFixed(1)}%` : '—'}
                          </p>
                        </div>
                      );
                    })}
                    <div className="bg-white/5 rounded-xl p-4">
                      <p className="text-xs text-slate-500 mb-1">Test Set Size</p>
                      <p className="text-2xl font-bold text-blue-400">
                        {metrics.test_size ?? metrics.test_samples ?? metrics.testSamples ?? '—'}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 h-[220px]" aria-label="Measured model performance chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={[
                          { metric: 'Accuracy', score: metrics.accuracy },
                          { metric: 'Precision', score: metrics.precision },
                          { metric: 'Recall', score: metrics.recall },
                          { metric: 'F1', score: metrics.f1_score },
                          { metric: 'ROC-AUC', score: metrics.roc_auc },
                        ].filter(entry => typeof entry.score === 'number')}
                        margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                      >
                        <CartesianGrid stroke="#E4EBD2" strokeOpacity={0.12} vertical={false} />
                        <XAxis dataKey="metric" tick={{ fill: '#E4EBD2', fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 1]} tickFormatter={value => `${Math.round(value * 100)}%`} tick={{ fill: '#E4EBD2', fontSize: 10 }} axisLine={false} tickLine={false} />
                        <Tooltip
                          formatter={(value: number) => [`${(value * 100).toFixed(2)}%`, 'Score']}
                          contentStyle={{ background: '#171C1C', border: '1px solid #E4EBD2', borderRadius: 10, color: '#E4EBD2' }}
                        />
                        <Bar dataKey="score" name="Metric score" fill="#E4EBD2" radius={[5, 5, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {metrics.model_comparison && (
                  <div className="glass-card overflow-hidden">
                    <div className="border-b border-white/8 p-5">
                      <p className="font-semibold text-slate-100">Algorithm Comparison</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Evaluated on the same held-out, hostname-separated test set. Scores are estimates, not guarantees.
                      </p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[600px] text-left text-sm">
                        <thead className="bg-white/5 text-xs uppercase text-slate-500">
                          <tr>
                            <th className="px-5 py-3">Algorithm</th>
                            <th className="px-4 py-3">Accuracy</th>
                            <th className="px-4 py-3">Precision</th>
                            <th className="px-4 py-3">Recall</th>
                            <th className="px-4 py-3">F1</th>
                            <th className="px-4 py-3">ROC-AUC</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {Object.entries(metrics.model_comparison).map(([name, scores]: [string, any]) => (
                            <tr key={name}>
                              <td className="px-5 py-3 font-medium text-slate-200">{name}</td>
                              {['accuracy', 'precision', 'recall', 'f1_score', 'roc_auc'].map(metric => (
                                <td key={metric} className="px-4 py-3 text-slate-400">
                                  {typeof scores[metric] === 'number' ? `${(scores[metric] * 100).toFixed(1)}%` : '—'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
                {Array.isArray(metrics.confusion_matrix) && metrics.confusion_matrix.length === 2 && (
                  <div className="glass-card overflow-hidden">
                    <div className="border-b border-white/8 p-5">
                      <p className="font-semibold text-slate-100">Held-Out Confusion Matrix</p>
                      <p className="mt-1 text-xs text-slate-500">Rows are actual labels; columns are predicted labels. 0 = legitimate, 1 = phishing.</p>
                    </div>
                    <div className="overflow-x-auto p-5">
                      <table className="mx-auto min-w-[360px] text-center text-sm">
                        <thead>
                          <tr className="text-xs text-slate-500">
                            <th className="px-4 py-3">Actual / Predicted</th>
                            <th className="px-4 py-3">Legitimate (0)</th>
                            <th className="px-4 py-3">Phishing (1)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {metrics.confusion_matrix.map((row: number[], index: number) => (
                            <tr key={index}>
                              <th className="px-4 py-3 text-left font-medium text-slate-300">
                                {index === 0 ? 'Legitimate (0)' : 'Phishing (1)'}
                              </th>
                              {row.map((count, column) => (
                                <td key={column} className="px-4 py-3 font-mono text-lg font-semibold text-slate-100">
                                  {count.toLocaleString()}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="border-t border-white/8 px-5 py-4">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {[
                          { label: 'True Positives', key: 'true_positives', value: metrics.true_positives, unit: '' },
                          { label: 'True Negatives', key: 'true_negatives', value: metrics.true_negatives, unit: '' },
                          { label: 'False Positives', key: 'false_positives', value: metrics.false_positives, unit: '' },
                          { label: 'False Negatives', key: 'false_negatives', value: metrics.false_negatives, unit: '' },
                          { label: 'Specificity', key: 'specificity', value: metrics.specificity, unit: '%' },
                          { label: 'Balanced Accuracy', key: 'balanced_accuracy', value: metrics.balanced_accuracy, unit: '%' },
                          { label: 'False Positive Rate', key: 'false_positive_rate', value: metrics.false_positive_rate, unit: '%' },
                          { label: 'False Negative Rate', key: 'false_negative_rate', value: metrics.false_negative_rate, unit: '%' },
                          { label: 'Negative Predictive Value', key: 'negative_predictive_value', value: metrics.negative_predictive_value, unit: '%' },
                          { label: 'Error Rate', key: 'error_rate', value: metrics.error_rate, unit: '%' },
                          { label: 'Matthews Correlation Coefficient', key: 'matthews_correlation_coefficient', value: metrics.matthews_correlation_coefficient, unit: '' },
                        ].map(({ label, key, value, unit }) => (
                          <div key={key} className="rounded-lg border border-white/8 bg-white/5 p-3">
                            <p className="text-[11px] text-slate-500">{label}</p>
                            <p className="mt-1 text-base font-semibold text-slate-100">
                              {typeof value === 'number'
                                ? unit === '%' ? `${(value * 100).toFixed(2)}%` : value.toFixed(4)
                                : '—'}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {!metrics.model_comparison && (
                  <div className="notice-text glass-card p-4 border-black/20 bg-black/5">
                    <p className="text-sm text-slate-900">
                      Algorithm comparison metrics are not available for this saved model. Retrain it with the current training script to evaluate Random Forest, Decision Tree, and XGBoost on the same held-out split.
                    </p>
                  </div>
                )}

                {/* Disclaimer */}
                <div className="notice-text glass-card p-4 border-black/20 bg-black/5">
                  <p className="text-xs text-slate-900/80">
                    These metrics are estimates from a held-out, hostname-separated dataset. URL-only features cannot guarantee website safety or detect every phishing technique; independently verify important links.
                  </p>
                </div>

                {/* Features */}
                {metrics.features_used && (
                  <div className="glass-card p-5">
                    <p className="font-semibold text-slate-100 mb-4 text-sm">Input Features</p>
                    <div className="flex flex-wrap gap-2">
                      {metrics.features_used.map((f: string) => (
                        <span key={f} className="px-2 py-1 bg-white/5 border border-white/10 rounded text-xs font-mono text-slate-400">{f}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
