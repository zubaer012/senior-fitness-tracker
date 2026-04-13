import { useState, useRef, useEffect, useCallback } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { useNavigate } from 'react-router';
import { fetchVideos, fetchVideoUrl, type VideoListResponse } from '../../shared/services/videoApi';
import {
  BODY_SEGMENTS, type BodySegment,
  COOLDOWN_EXERCISES, type CooldownExercise,
  CORRECTIVE_EXERCISES, type CorrectiveExercise,
  EQUIPMENT_OPTIONS, type Equipment,
  MOVEMENT_PATTERNS, type MovementPattern,
  TARGET_MUSCULATURES, type TargetMusculature,
  DIFFICULTIES, type Difficulty,
  WARMUP_EXERCISES, type WarmupExercise,
} from '../../shared/constants/categories';

const THUMBNAIL_EXPIRY_BUFFER_MS = 2 * 60 * 1000;
const VIDEO_EXPIRY_BUFFER_MS = 2 * 60 * 1000;

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

type CachedVideo = VideoListResponse & { thumbnailExpiresMs: number };
type VideoUrlCacheEntry = { url: string; expiresMs: number };

type FilterState = {
  difficulty: Difficulty | '';
  movementPattern: MovementPattern | '';
  targetMusculature: TargetMusculature | '';
  bodySegment: BodySegment | '';
  correctiveExercise: CorrectiveExercise | '';
  equipment: Equipment | '';
  warmupExercise: WarmupExercise | '';
  cooldownExercise: CooldownExercise | '';
};

const EMPTY_FILTERS: FilterState = {
  difficulty: '', movementPattern: '', targetMusculature: '', bodySegment: '',
  correctiveExercise: '', equipment: '', warmupExercise: '', cooldownExercise: '',
};

const FILTER_CONFIGS = [
  { key: 'difficulty' as const,         label: 'Difficulty',                             options: DIFFICULTIES },
  { key: 'movementPattern' as const,    label: 'Movement Pattern',                       options: MOVEMENT_PATTERNS },
  { key: 'targetMusculature' as const,  label: 'Target Musculature',                     options: TARGET_MUSCULATURES },
  { key: 'bodySegment' as const,        label: 'Body Segment',                           options: BODY_SEGMENTS },
  { key: 'equipment' as const,          label: 'Equipment',                              options: EQUIPMENT_OPTIONS },
  { key: 'correctiveExercise' as const, label: 'Corrective Exercises / Rehabilitation',  options: CORRECTIVE_EXERCISES },
  { key: 'warmupExercise' as const,     label: 'Warmup Exercises',                       options: WARMUP_EXERCISES },
  { key: 'cooldownExercise' as const,   label: 'Cooldown Exercises and Stretches',       options: COOLDOWN_EXERCISES },
];

const CHECKBOX_GATED_FILTERS = new Set<keyof FilterState>(['correctiveExercise', 'warmupExercise', 'cooldownExercise']);

export function VideoLibrary() {
  const navigate = useNavigate();
  const [videos, setVideos] = useState<CachedVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedThumbnailIds, setFailedThumbnailIds] = useState<Set<number>>(new Set());
  const [loadingVideoId, setLoadingVideoId] = useState<number | null>(null);
  const [playingVideo, setPlayingVideo] = useState<{ id: number; url: string } | null>(null);
  const [playerError, setPlayerError] = useState(false);
  const [retryingPlayer, setRetryingPlayer] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [pendingFilters, setPendingFilters] = useState<FilterState>(EMPTY_FILTERS);
  const [pendingExpanded, setPendingExpanded] = useState<Set<keyof FilterState>>(new Set());
  const videoUrlCache = useRef<Map<number, VideoUrlCacheEntry>>(new Map());

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await fetchVideos();
      setFailedThumbnailIds(new Set());
      setVideos(data.map(v => ({
        ...v,
        thumbnailExpiresMs: new Date(v.thumbnailExpiresAt).getTime() - THUMBNAIL_EXPIRY_BUFFER_MS,
      })));
    } catch {
      setError('Failed to load videos. Click to retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && videos.some(v => Date.now() >= v.thumbnailExpiresMs)) load();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [videos, load]);

  const handleRowPress = useCallback(async (videoId: number) => {
    if (loadingVideoId !== null) return;
    const cached = videoUrlCache.current.get(videoId);
    if (cached && Date.now() < cached.expiresMs) {
      setPlayingVideo({ id: videoId, url: cached.url });
      return;
    }
    setLoadingVideoId(videoId);
    try {
      const { videoUrl, expiresAt } = await fetchVideoUrl(videoId);
      videoUrlCache.current.set(videoId, { url: videoUrl, expiresMs: new Date(expiresAt).getTime() - VIDEO_EXPIRY_BUFFER_MS });
      setPlayingVideo({ id: videoId, url: videoUrl });
    } catch {
      // spinner clears, user can click again
    } finally {
      setLoadingVideoId(null);
    }
  }, [loadingVideoId]);

  const handlePlayerRetry = useCallback(async () => {
    if (!playingVideo) return;
    setRetryingPlayer(true);
    videoUrlCache.current.delete(playingVideo.id);
    try {
      const { videoUrl, expiresAt } = await fetchVideoUrl(playingVideo.id);
      videoUrlCache.current.set(playingVideo.id, { url: videoUrl, expiresMs: new Date(expiresAt).getTime() - VIDEO_EXPIRY_BUFFER_MS });
      setPlayerError(false);
      setPlayingVideo({ id: playingVideo.id, url: videoUrl });
      load();
    } catch {
      // stay on error overlay
    } finally {
      setRetryingPlayer(false);
    }
  }, [playingVideo, load]);

  const activeFilterCount = Object.values(filters).filter(v => v !== '').length;
  const activeFilterChips = FILTER_CONFIGS
    .filter(cfg => filters[cfg.key] !== '')
    .map(cfg => ({
      key: cfg.key,
      label: (cfg.options as readonly { value: string; label: string }[]).find(o => o.value === filters[cfg.key])?.label ?? '',
    }));

  const filteredVideos = videos.filter(v =>
    v.title.toLowerCase().includes(searchText.toLowerCase()) &&
    (filters.difficulty === '' || v.difficulty === filters.difficulty) &&
    (filters.movementPattern === '' || v.movementPattern === filters.movementPattern) &&
    (filters.targetMusculature === '' || (v.targetMusculature ?? []).includes(filters.targetMusculature as TargetMusculature)) &&
    (filters.bodySegment === '' || v.bodySegment === filters.bodySegment) &&
    (filters.correctiveExercise === '' || v.correctiveExercise === filters.correctiveExercise) &&
    (filters.equipment === '' || v.equipment === filters.equipment) &&
    (filters.warmupExercise === '' || v.warmupExercise === filters.warmupExercise) &&
    (filters.cooldownExercise === '' || v.cooldownExercise === filters.cooldownExercise)
  );

  return (
    <>
      <div className="min-h-full bg-gray-50 flex flex-col py-10 px-4">
        <div className="w-full bg-white rounded-lg shadow-sm p-6 flex flex-col gap-6">

          {/* Heading row */}
          <div className="flex items-center">
            <h2 className="text-xl font-semibold text-gray-900">Video Library</h2>
            <button
              className="ml-auto bg-gray-900 text-white text-sm font-semibold py-1.5 rounded-md cursor-pointer"
              style={{ width: 70 }}
              onClick={() => navigate('/video-upload')}
            >
              Admin
            </button>
          </div>

          {/* Search + Filters row */}
          {!loading && !error && videos.length > 0 && (
            <div className="flex items-center gap-2">
              <input
                className="flex-1 py-2 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-gray-900"
                placeholder="Search by title"
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
              />
              <button
                className={`flex items-center gap-1.5 py-2 px-3 text-sm border rounded-md bg-white cursor-pointer ${filterPanelOpen ? 'border-green-600' : 'border-gray-300'}`}
                onClick={() => {
                  if (!filterPanelOpen) {
                    setPendingFilters(filters);
                    setPendingExpanded(new Set([...CHECKBOX_GATED_FILTERS].filter(k => filters[k] !== '') as (keyof FilterState)[]));
                  }
                  setFilterPanelOpen(o => !o);
                }}
              >
                <span className="text-gray-900">Filters</span>
                {activeFilterCount > 0 && (
                  <span className="bg-green-600 text-white text-xs font-semibold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Active filter chips */}
          {activeFilterChips.length > 0 && (
            <div className="flex flex-wrap gap-2 items-center">
              {activeFilterChips.map(chip => (
                <div key={chip.key} className="flex items-center bg-gray-100 rounded-xl py-1 px-2.5">
                  <span className="text-xs text-gray-900">{chip.label}</span>
                  <button className="text-sm text-gray-500 ml-1 cursor-pointer" onClick={() => setFilters(f => ({ ...f, [chip.key]: '' }))}>×</button>
                </div>
              ))}
              <button className="text-xs text-gray-500 underline cursor-pointer" onClick={() => setFilters(EMPTY_FILTERS)}>Clear all</button>
            </div>
          )}

          {/* Filter panel */}
          {filterPanelOpen && (
            <div className="border-t border-gray-100 pt-4 flex flex-col gap-4">
              {FILTER_CONFIGS.map(cfg => {
                const gated = CHECKBOX_GATED_FILTERS.has(cfg.key);
                const expanded = !gated || pendingExpanded.has(cfg.key);
                return (
                  <div key={cfg.key} className="flex flex-col gap-2">
                    {gated ? (
                      <button className="flex items-center gap-2.5 cursor-pointer" onClick={() => {
                        if (pendingExpanded.has(cfg.key)) {
                          setPendingFilters(f => ({ ...f, [cfg.key]: '' }));
                          setPendingExpanded(s => { const n = new Set(s); n.delete(cfg.key); return n; });
                        } else {
                          setPendingExpanded(s => new Set(s).add(cfg.key));
                        }
                      }}>
                        <div className={`w-[18px] h-[18px] rounded-sm border-[1.5px] flex items-center justify-center flex-shrink-0 ${expanded ? 'bg-green-600 border-green-600' : 'border-gray-300'}`}>
                          {expanded && <span className="text-white text-xs font-bold leading-none">✓</span>}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{cfg.label}</span>
                      </button>
                    ) : (
                      <span className="text-sm font-medium text-gray-900">{cfg.label}</span>
                    )}
                    {expanded && (
                      <div className="flex flex-wrap gap-2">
                        {(cfg.options as readonly { value: string; label: string }[]).map(opt => {
                          const selected = pendingFilters[cfg.key] === opt.value;
                          return (
                            <button
                              key={opt.value}
                              className={`py-1.5 px-3 rounded-full border text-sm cursor-pointer ${selected ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-gray-300 text-gray-900 hover:bg-gray-50'}`}
                              onClick={() => setPendingFilters(f => ({ ...f, [cfg.key]: selected ? '' : opt.value }))}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
              <div className="flex justify-between border-t border-gray-100 pt-3">
                <button className="py-2 px-4 rounded-md border border-gray-300 text-sm text-gray-900 min-w-[110px] cursor-pointer"
                  onClick={() => { setPendingFilters(EMPTY_FILTERS); setPendingExpanded(new Set()); }}>
                  Clear All
                </button>
                <button className="py-2 px-4 rounded-md bg-green-600 text-white text-sm font-semibold min-w-[110px] cursor-pointer"
                  onClick={() => { setFilters(pendingFilters); setFilterPanelOpen(false); }}>
                  Show Results
                </button>
              </div>
            </div>
          )}

          {loading && <p className="text-sm text-gray-500 text-center py-4">Loading…</p>}
          {error && <button className="text-sm text-red-600 text-center py-4 w-full cursor-pointer" onClick={load}>{error}</button>}
          {!loading && !error && videos.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No videos uploaded yet.</p>}
          {!loading && !error && videos.length > 0 && filteredVideos.length === 0 && <p className="text-sm text-gray-500 text-center py-4">No results found.</p>}
          {!loading && !error && filteredVideos.length > 0 && (searchText || activeFilterCount > 0) && (
            <p className="text-sm text-gray-500">{filteredVideos.length} {filteredVideos.length === 1 ? 'result' : 'results'}</p>
          )}

          {/* Video list */}
          <div>
            {filteredVideos.map((video, index) => (
              <div key={video.id}>
                {index > 0 && <div className="h-px bg-gray-100" />}
                <button
                  className="flex items-start gap-3 py-2.5 w-full text-left cursor-pointer disabled:opacity-60"
                  onClick={() => handleRowPress(video.id)}
                  disabled={loadingVideoId !== null}
                >
                  <div className="relative flex-shrink-0">
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-40 h-[90px] rounded-md bg-gray-200 object-cover"
                      onError={() => setFailedThumbnailIds(prev => new Set(prev).add(video.id))}
                    />
                    {failedThumbnailIds.has(video.id) && (
                      <div className="absolute inset-0 bg-gray-100 rounded-md flex items-center justify-center">
                        <ImageIcon width={20} height={20} color="#9ca3af" />
                      </div>
                    )}
                    {loadingVideoId === video.id && (
                      <div className="absolute inset-0 bg-black/45 rounded-md flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col gap-1 pl-2 pt-1">
                    <span className="text-sm font-medium text-gray-900 line-clamp-2">{video.title}</span>
                    <span className="text-xs text-gray-500">{formatDuration(video.durationSeconds)}</span>
                    <span className="self-start bg-gray-100 text-gray-700 text-[11px] rounded-xl py-0.5 px-2 mt-0.5">
                      {EQUIPMENT_OPTIONS.find(e => e.value === video.equipment)?.label ?? video.equipment}
                    </span>
                  </div>
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Video player modal */}
      {playingVideo && (
        <div className="fixed inset-0 bg-black z-50">
          <video
            key={playingVideo.url}
            src={playingVideo.url}
            controls
            autoPlay
            controlsList="nodownload"
            disablePictureInPicture
            disableRemotePlayback
            className="w-full h-full"
            onError={() => setPlayerError(true)}
          />
          {playerError && (
            <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center gap-4">
              <p className="text-white text-base text-center px-4 leading-6">Couldn't load video. Check your connection.</p>
              <button
                className="bg-white text-gray-900 font-semibold py-2.5 px-7 rounded-md min-w-[100px] flex items-center justify-center cursor-pointer"
                onClick={handlePlayerRetry}
                disabled={retryingPlayer}
              >
                {retryingPlayer
                  ? <span className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin inline-block" />
                  : 'Retry'}
              </button>
            </div>
          )}
          <button
            className="absolute top-12 right-4 w-9 h-9 rounded-full bg-black/60 flex items-center justify-center text-white text-base font-semibold cursor-pointer"
            onClick={() => { setPlayingVideo(null); setPlayerError(false); }}
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}
