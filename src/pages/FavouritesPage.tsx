import React from 'react';
import { CalendarDays, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, Skeleton } from '../components/ui/Primitives';
import { useDeleteFavourite, useFavourites } from '../hooks/useRailwayQueries';
import { todayPlusDays } from '../utils/formatters';

export const FavouritesPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: favourites, isLoading } = useFavourites();
  const deleteFav = useDeleteFavourite();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Favourite Trains</h2>
        <p className="text-sm text-slate-600">
          Quickly check live availability or compare dates for your saved train routes.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : !favourites || favourites.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-base font-semibold text-slate-800">No favourite trains yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Search for trains and click the heart icon to save them here.
          </p>
          <Button className="mt-4" onClick={() => navigate('/search')}>
            Search Trains
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {favourites.map((fav) => (
            <Card key={fav.id} className="p-4 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded bg-navy-800 px-2 py-0.5 text-xs font-bold text-white">
                    {fav.train_number}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove favourite"
                    onClick={() => deleteFav.mutate(fav.id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">{fav.train_name}</h3>
                <p className="text-sm text-slate-600">
                  {fav.from_station} → {fav.to_station} · Preferred:{' '}
                  <strong>{fav.preferred_class || '3A'}</strong> ({fav.preferred_quota})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  onClick={() =>
                    navigate(
                      `/availability?train=${fav.train_number}&from=${fav.from_station}&to=${fav.to_station}&date=${todayPlusDays(3)}&class=${fav.preferred_class || '3A'}&quota=${fav.preferred_quota}`
                    )
                  }
                >
                  Check Availability
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    navigate(
                      `/calendar?train=${fav.train_number}&from=${fav.from_station}&to=${fav.to_station}&date=${todayPlusDays(3)}&class=${fav.preferred_class || '3A'}&quota=${fav.preferred_quota}`
                    )
                  }
                >
                  <CalendarDays className="h-3.5 w-3.5" />
                  Compare Dates
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
