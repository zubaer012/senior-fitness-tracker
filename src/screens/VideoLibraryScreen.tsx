import { useState, useRef, useEffect, useCallback } from 'react';
import { Image as ImageIcon } from 'react-native-feather';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Modal,
  StyleSheet,
  Image,
  AppState,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { fetchVideos, fetchVideoUrl, type VideoListResponse } from '../shared/services/videoApi';
import Video from 'react-native-video';
import {
  BODY_SEGMENTS, type BodySegment,
  COOLDOWN_EXERCISES, type CooldownExercise,
  CORRECTIVE_EXERCISES, type CorrectiveExercise,
  EQUIPMENT_OPTIONS, type Equipment,
  MOVEMENT_PATTERNS, type MovementPattern,
  TARGET_MUSCULATURES, type TargetMusculature,
  DIFFICULTIES, type Difficulty,
  WARMUP_EXERCISES, type WarmupExercise,
} from '../shared/constants/categories';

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

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function VideoLibraryScreen() {
  const navigation = useNavigation<NavProp>();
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
      setError('Failed to load videos. Tap to retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && videos.some(v => Date.now() >= v.thumbnailExpiresMs)) {
        load();
      }
    });
    return () => sub.remove();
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
      videoUrlCache.current.set(videoId, {
        url: videoUrl,
        expiresMs: new Date(expiresAt).getTime() - VIDEO_EXPIRY_BUFFER_MS,
      });
      setPlayingVideo({ id: videoId, url: videoUrl });
    } catch {
      // backend unreachable — spinner clears, user can tap again
    } finally {
      setLoadingVideoId(null);
    }
  }, [loadingVideoId]);

  const handleVideoError = useCallback(() => {
    setPlayerError(true);
  }, []);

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

  const handlePlayerRetry = useCallback(async () => {
    if (!playingVideo) return;
    setRetryingPlayer(true);
    videoUrlCache.current.delete(playingVideo.id);
    try {
      const { videoUrl, expiresAt } = await fetchVideoUrl(playingVideo.id);
      videoUrlCache.current.set(playingVideo.id, {
        url: videoUrl,
        expiresMs: new Date(expiresAt).getTime() - VIDEO_EXPIRY_BUFFER_MS,
      });
      setPlayerError(false);
      setPlayingVideo({ id: playingVideo.id, url: videoUrl });
      load(); // network is back — refresh thumbnails
    } catch {
      // stay on error overlay — user can retry again
    } finally {
      setRetryingPlayer(false);
    }
  }, [playingVideo, load]);

  return (
    <>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <View style={styles.headingRow}>
            <Text style={styles.heading}>Video Library</Text>
            <TouchableOpacity style={styles.screenToggleButton} onPress={() => navigation.navigate('VideoUpload')}>
              <Text style={styles.screenToggleText}>Admin</Text>
            </TouchableOpacity>
          </View>

          {/* Search + Filters row */}
          {!loading && !error && videos.length > 0 && (
            <View style={styles.searchRow}>
              <TextInput
                style={[styles.input, styles.searchInput]}
                placeholder="Search by title"
                placeholderTextColor="#9ca3af"
                value={searchText}
                onChangeText={setSearchText}
              />
              <TouchableOpacity
                style={[styles.filtersButton, filterPanelOpen && styles.filtersButtonActive]}
                onPress={() => {
                  if (!filterPanelOpen) {
                    setPendingFilters(filters);
                    setPendingExpanded(new Set(
                      [...CHECKBOX_GATED_FILTERS].filter(k => filters[k] !== '') as (keyof FilterState)[]
                    ));
                  }
                  setFilterPanelOpen(o => !o);
                }}
              >
                <Text style={styles.filtersButtonText}>Filters</Text>
                {activeFilterCount > 0 && (
                  <View style={styles.filtersBadge}>
                    <Text style={styles.filtersBadgeText}>{activeFilterCount}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Active filter chips */}
          {activeFilterChips.length > 0 && (
            <View style={styles.chipsRow}>
              {activeFilterChips.map(chip => (
                <View key={chip.key} style={styles.chip}>
                  <Text style={styles.chipText}>{chip.label}</Text>
                  <Pressable onPress={() => setFilters(f => ({ ...f, [chip.key]: '' }))}>
                    <Text style={styles.chipRemove}> ×</Text>
                  </Pressable>
                </View>
              ))}
              <Pressable onPress={() => setFilters(EMPTY_FILTERS)}>
                <Text style={styles.clearAllText}>Clear all</Text>
              </Pressable>
            </View>
          )}

          {/* Filter panel */}
          {filterPanelOpen && (
            <View style={styles.filterPanel}>
              {FILTER_CONFIGS.map(cfg => {
                const gated = CHECKBOX_GATED_FILTERS.has(cfg.key);
                const expanded = !gated || pendingExpanded.has(cfg.key);
                return (
                  <View key={cfg.key} style={styles.filterRow}>
                    {gated ? (
                      <TouchableOpacity
                        style={styles.checkboxRow}
                        onPress={() => {
                          if (pendingExpanded.has(cfg.key)) {
                            setPendingFilters(f => ({ ...f, [cfg.key]: '' }));
                            setPendingExpanded(s => { const n = new Set(s); n.delete(cfg.key); return n; });
                          } else {
                            setPendingExpanded(s => new Set(s).add(cfg.key));
                          }
                        }}
                      >
                        <View style={[styles.checkbox, expanded && styles.checkboxChecked]}>
                          {expanded && <Text style={styles.checkboxTick}>✓</Text>}
                        </View>
                        <Text style={styles.label}>{cfg.label}</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.label}>{cfg.label}</Text>
                    )}
                    {expanded && (
                      <View style={styles.filterOptionsRow}>
                        {(cfg.options as readonly { value: string; label: string }[]).map(opt => {
                          const selected = pendingFilters[cfg.key] === opt.value;
                          return (
                            <Pressable
                              key={opt.value}
                              style={[styles.filterOption, selected && styles.filterOptionSelected]}
                              onPress={() => setPendingFilters(f => ({
                                ...f,
                                [cfg.key]: selected ? '' : opt.value,
                              }))}
                            >
                              <Text style={[styles.filterOptionText, selected && styles.filterOptionTextSelected]}>
                                {opt.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    )}
                  </View>
                );
              })}
              <View style={styles.filterPanelActions}>
                <TouchableOpacity
                  style={styles.filterClearButton}
                  onPress={() => { setPendingFilters(EMPTY_FILTERS); setPendingExpanded(new Set()); }}
                >
                  <Text style={styles.filterClearText}>Clear All</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.filterShowButton}
                  onPress={() => { setFilters(pendingFilters); setFilterPanelOpen(false); }}
                >
                  <Text style={styles.filterShowText}>Show Results</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {loading && <Text style={styles.adminStatusText}>Loading…</Text>}

          {error && (
            <TouchableOpacity onPress={load}>
              <Text style={styles.adminErrorText}>{error}</Text>
            </TouchableOpacity>
          )}

          {!loading && !error && videos.length === 0 && (
            <Text style={styles.adminStatusText}>No videos uploaded yet.</Text>
          )}

          {!loading && !error && videos.length > 0 && filteredVideos.length === 0 && (
            <Text style={styles.adminStatusText}>No results found.</Text>
          )}

          {!loading && !error && filteredVideos.length > 0 && (searchText || activeFilterCount > 0) && (
            <Text style={styles.resultCountText}>
              {filteredVideos.length} {filteredVideos.length === 1 ? 'result' : 'results'}
            </Text>
          )}

          <View>
          {filteredVideos.map((video, index) => (
            <View key={video.id}>
              {index > 0 && <View style={styles.videoRowSeparator} />}
            <TouchableOpacity
              style={styles.videoRow}
              onPress={() => handleRowPress(video.id)}
              disabled={loadingVideoId !== null}
            >
              <View style={styles.videoThumbnailContainer}>
                <Image
                  source={{ uri: video.thumbnailUrl }}
                  style={styles.videoThumbnail}
                  onError={() => setFailedThumbnailIds(prev => new Set(prev).add(video.id))}
                />
                {failedThumbnailIds.has(video.id) && (
                  <View style={styles.thumbnailErrorOverlay}>
                    <ImageIcon width={20} height={20} color="#9ca3af" />
                  </View>
                )}
                {loadingVideoId === video.id && (
                  <View style={styles.thumbnailSpinner}>
                    <ActivityIndicator color="#fff" />
                  </View>
                )}
              </View>
              <View style={styles.videoInfo}>
                <Text style={styles.videoTitle} numberOfLines={2}>{video.title}</Text>
                <Text style={styles.videoDuration}>{formatDuration(video.durationSeconds)}</Text>
                <View style={styles.equipmentPill}>
                  <Text style={styles.equipmentPillText}>
                    {EQUIPMENT_OPTIONS.find(e => e.value === video.equipment)?.label ?? video.equipment}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
            </View>
          ))}
          </View>
        </View>
      </ScrollView>

      {playingVideo && (
        <Modal
          visible
          transparent={false}
          animationType="fade"
          onRequestClose={() => { setPlayingVideo(null); setPlayerError(false); }}
          statusBarTranslucent
        >
          <View style={styles.playerContainer}>
            <Video
              key={playingVideo.url}
              source={{ uri: playingVideo.url }}
              style={{ flex: 1 }}
              controls
              resizeMode="contain"
              onError={handleVideoError}
            />
            {playerError && (
              <View style={styles.playerErrorOverlay}>
                <Text style={styles.playerErrorText}>Couldn't load video. Check your connection.</Text>
                <TouchableOpacity
                  style={styles.playerRetryButton}
                  onPress={handlePlayerRetry}
                  disabled={retryingPlayer}
                >
                  {retryingPlayer
                    ? <ActivityIndicator color="#fff" />
                    : <Text style={styles.playerRetryText}>Retry</Text>}
                </TouchableOpacity>
              </View>
            )}
            <TouchableOpacity
              style={styles.playerCloseButton}
              onPress={() => { setPlayingVideo(null); setPlayerError(false); }}
            >
              <Text style={styles.playerCloseText}>✕</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: '100%' as any,
    backgroundColor: '#f9fafb',
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 16,
  },
  card: {
    width: '100%' as any,
    maxWidth: 560,
    backgroundColor: '#fff',
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    padding: 24,
    gap: 24,
  },
  headingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  screenToggleButton: {
    backgroundColor: '#111827',
    paddingVertical: 6,
    width: 70,
    borderRadius: 6,
    alignItems: 'center',
  },
  screenToggleText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  input: {
    width: '100%' as any,
    paddingVertical: 8,
    paddingHorizontal: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    outlineStyle: 'none' as any,
  },
  adminStatusText: { fontSize: 14, color: '#6b7280', textAlign: 'center', paddingVertical: 16 },
  adminErrorText: { fontSize: 14, color: '#dc2626', textAlign: 'center', paddingVertical: 16 },
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1 },
  filtersButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  filtersButtonActive: { borderColor: '#16a34a' },
  filtersButtonText: { fontSize: 14, color: '#111827' },
  filtersBadge: {
    backgroundColor: '#16a34a',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filtersBadgeText: { color: '#fff', fontSize: 11, fontWeight: '600' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  chipText: { fontSize: 12, color: '#111827' },
  chipRemove: { fontSize: 14, color: '#6b7280' },
  clearAllText: { fontSize: 12, color: '#6b7280', textDecorationLine: 'underline' },
  resultCountText: { fontSize: 13, color: '#6b7280' },
  filterPanel: {
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 16,
    gap: 16,
  },
  filterRow: { gap: 8 },
  filterOptionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterOption: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
  },
  filterOptionSelected: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  filterOptionText: { fontSize: 13, color: '#111827' },
  filterOptionTextSelected: { color: '#fff' },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 3,
    borderWidth: 1.5,
    borderColor: '#d1d5db',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: '#16a34a', borderColor: '#16a34a' },
  checkboxTick: { color: '#fff', fontSize: 11, fontWeight: '700' as const },
  filterPanelActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    paddingTop: 12,
  },
  filterClearButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#d1d5db',
    minWidth: 110,
    alignItems: 'center',
  },
  filterClearText: { fontSize: 14, color: '#111827' },
  filterShowButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    backgroundColor: '#16a34a',
    minWidth: 110,
    alignItems: 'center',
  },
  filterShowText: { fontSize: 14, color: '#fff', fontWeight: '600' },
  videoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
  },
  videoRowSeparator: {
    height: 1,
    backgroundColor: '#f3f4f6',
  },
  videoThumbnailContainer: { position: 'relative' },
  videoThumbnail: {
    width: 160,
    height: 90,
    borderRadius: 6,
    backgroundColor: '#e5e7eb',
  },
  thumbnailErrorOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: '#f3f4f6',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailSpinner: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoInfo: { flex: 1, gap: 4, paddingLeft: 8, paddingTop: 4 },
  videoTitle: { fontSize: 14, fontWeight: '500', color: '#111827' },
  videoDuration: { fontSize: 12, color: '#6b7280' },
  equipmentPill: {
    alignSelf: 'flex-start',
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingVertical: 2,
    paddingHorizontal: 8,
    marginTop: 2,
  },
  equipmentPillText: { fontSize: 11, color: '#374151' },
  playerContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  playerErrorOverlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  playerErrorText: { color: '#fff', fontSize: 16, textAlign: 'center', lineHeight: 24 },
  playerRetryButton: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 6,
    minWidth: 100,
    alignItems: 'center',
  },
  playerRetryText: { color: '#111827', fontWeight: '600', fontSize: 15 },
  playerCloseButton: {
    position: 'absolute',
    top: 48,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playerCloseText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
