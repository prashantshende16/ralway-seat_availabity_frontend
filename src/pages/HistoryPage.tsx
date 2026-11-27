import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Skeleton } from '../components/ui/Primitives';
import { useHistory } from '../hooks/useRailwayQueries';
import { formatTimestamp } from '../utils/formatters';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: history, isLoading } = useHistory();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Search History</h2>
        <p className="text-sm text-slate-600">
          Your recent train searches with recorded time filters and result counts.
        </p>
      </div>

      {isLoading ? (
        <Skeleton className="h-48 w-full" />
      ) : !history || history.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-base font-semibold text-slate-800">No search history recorded</p>
          <Button className="mt-4" onClick={() => navigate('/search')}>
            Start a Search
          </Button>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Journey Date</th>
                  <th className="px-4 py-3">Time Filter</th>
                  <th className="px-4 py-3">Matches</th>
                  <th className="px-4 py-3">Searched At</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((h) => (
                  <tr key={h.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {h.from_station} → {h.to_station}
                    </td>
                    <td className="px-4 py-3">{h.journey_date}</td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {h.departure_from || h.departure_to
                        ? `${h.departure_from || '00:00'} - ${h.departure_to || '23:59'}`
                        : 'Any time'}
                    </td>
                    <td className="px-4 py-3">{h.results_count}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {formatTimestamp(h.searched_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          navigate(
                            `/search?from=${h.from_station}&to=${h.to_station}&date=${h.journey_date}${
                              h.departure_from ? `&dep_from=${h.departure_from}` : ''
                            }${h.departure_to ? `&dep_to=${h.departure_to}` : ''}`
                          )
                        }
                      >
                        Re-run
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
};
