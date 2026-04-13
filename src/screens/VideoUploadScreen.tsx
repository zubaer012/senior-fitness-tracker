import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Pressable,
  ScrollView,
  Modal,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../types';
import { createThumbnail } from 'react-native-create-thumbnail';
import { pick, isCancel } from '@react-native-documents/picker';
import { Upload } from 'react-native-feather';
import RNFS from 'react-native-fs';
import Video from 'react-native-video';

import {
  fetchPresignedUrls,
  uploadToFirebase,
  uploadToFirebaseWithProgress,
  saveVideoMetadata,
  type NativeFileUpload,
} from '../shared/services/uploadApi';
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

const MAX_SIZE = 10 * 1024 * 1024 * 1024; // 10 GB

interface SelectedVideo {
  uri: string;
  name: string;
  size: number;
  mimeType: string;
}

function UploadProgressModal({ progress }: { progress: number }) {
  return (
    <Modal transparent animationType="fade" visible onRequestClose={() => {}}>
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          <Text style={styles.uploadingTitle}>Uploading…</Text>
          <Text style={styles.uploadingPercent}>{progress}%</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progress}%` as any }]} />
          </View>
          <Text style={styles.uploadingHint}>Please keep this screen open</Text>
        </View>
      </View>
    </Modal>
  );
}

function FeedbackModal({
  message,
  isError,
  onClose,
}: {
  message: string;
  isError: boolean;
  onClose: () => void;
}) {
  return (
    <Modal transparent animationType="none" visible onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          <Text style={styles.modalIcon}>{isError ? '❌' : '✅'}</Text>
          <Text style={styles.modalMessage}>{message}</Text>
          <TouchableOpacity
            onPress={onClose}
            style={[styles.modalButton, isError ? styles.modalButtonError : styles.modalButtonSuccess]}
          >
            <Text style={styles.modalButtonText}>OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export default function VideoUploadScreen() {
  const navigation = useNavigation<NavProp>();
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty | ''>('');
  const [difficultyOpen, setDifficultyOpen] = useState(false);
  const [movementPattern, setMovementPattern] = useState<MovementPattern | ''>('');
  const [movementPatternOpen, setMovementPatternOpen] = useState(false);
  const [targetMusculature, setTargetMusculature] = useState<TargetMusculature[]>([]);
  const [targetMusculatureOpen, setTargetMusculatureOpen] = useState(false);
  const [bodySegment, setBodySegment] = useState<BodySegment | ''>('');
  const [bodySegmentOpen, setBodySegmentOpen] = useState(false);
  const [hasCorrectiveExercise, setHasCorrectiveExercise] = useState(false);
  const [correctiveExercise, setCorrectiveExercise] = useState<CorrectiveExercise | ''>('');
  const [correctiveExerciseOpen, setCorrectiveExerciseOpen] = useState(false);
  const [equipment, setEquipment] = useState<Equipment | ''>('');
  const [equipmentOpen, setEquipmentOpen] = useState(false);
  const [hasWarmupExercise, setHasWarmupExercise] = useState(false);
  const [warmupExercise, setWarmupExercise] = useState<WarmupExercise | ''>('');
  const [warmupExerciseOpen, setWarmupExerciseOpen] = useState(false);
  const [hasCooldownExercise, setHasCooldownExercise] = useState(false);
  const [cooldownExercise, setCooldownExercise] = useState<CooldownExercise | ''>('');
  const [cooldownExerciseOpen, setCooldownExerciseOpen] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<SelectedVideo | null>(null);
  const [thumbnailBlob, setThumbnailBlob] = useState<Blob | null>(null);
  const [durationSeconds, setDurationSeconds] = useState<number | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [modal, setModal] = useState<{ message: string; isError: boolean } | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);


  const videoRef = useRef<any>(null);
  const videoPositionMsRef = useRef(0);

  const selectedVideoRef = useRef(selectedVideo);
  selectedVideoRef.current = selectedVideo;

  useEffect(() => {
    return () => {
      const v = selectedVideoRef.current;
      if (!v) return;
      if (!v.uri.startsWith('content://')) RNFS.unlink(v.uri).catch(() => {});
    };
  }, []);

  const handlePickVideo = () => {
    setFieldError(null);
    pick({ type: ['video/mp4'] })
      .then(([asset]: any) => {
        if (asset.type !== 'video/mp4') {
          setFieldError('Only MP4 videos are supported.');
          return;
        }
        if (asset.size && asset.size > MAX_SIZE) {
          setFieldError('File exceeds the 10 GB limit.');
          return;
        }
        if (selectedVideo && !selectedVideo.uri.startsWith('content://')) {
          RNFS.unlink(selectedVideo.uri).catch(() => {});
        }
        setSelectedVideo({
          uri: asset.uri,
          name: asset.name ?? 'video.mp4',
          size: asset.size ?? 0,
          mimeType: asset.type!,
        });
        setThumbnailBlob(null);
        setDurationSeconds(null);
      })
      .catch((err: any) => {
        if (!isCancel(err)) {
          setFieldError('Failed to pick video. Please try again.');
        }
      });
  };

  const handleCaptureThumbnail = async () => {
    if (!selectedVideo) return;
    try {
      const { path } = await createThumbnail({
        url: selectedVideo.uri,
        timeStamp: videoPositionMsRef.current,
      });
      const response = await fetch(path);
      setThumbnailBlob(await response.blob());
    } catch {
      setFieldError('Failed to capture thumbnail. Try again.');
    }
  };

  const handleSubmit = async () => {
    if (!selectedVideo || !thumbnailBlob || !durationSeconds) return;

    setIsUploading(true);
    setUploadProgress(0);

    try {
      setUploadProgress(10);

      const { videoUploadUrl, videoKey, thumbnailUploadUrl, thumbnailKey } = await fetchPresignedUrls();
      setUploadProgress(20);

      const videoUploadSource = { uri: selectedVideo.uri, type: selectedVideo.mimeType, name: selectedVideo.name };

      await uploadToFirebaseWithProgress(
        videoUploadUrl,
        videoUploadSource as NativeFileUpload,
        selectedVideo.mimeType,
        (p) => setUploadProgress(20 + Math.round(p * 0.6)),
      );

      await uploadToFirebase(thumbnailUploadUrl, thumbnailBlob, 'image/jpeg');
      setUploadProgress(90);

      await saveVideoMetadata({
        title: title.trim(),
        difficulty: difficulty as Difficulty,
        movementPattern: movementPattern as MovementPattern,
        targetMusculature,
        bodySegment: bodySegment as BodySegment,
        equipment: equipment as Equipment,
        correctiveExercise: correctiveExercise || undefined,
        warmupExercise: warmupExercise || undefined,
        cooldownExercise: cooldownExercise || undefined,
        videoKey,
        thumbnailKey,
        durationSeconds,
      });
      setUploadProgress(100);

      if (!selectedVideo.uri.startsWith('content://')) RNFS.unlink(selectedVideo.uri).catch(() => {});

      setTitle('');
      setDifficulty('');
      setDifficultyOpen(false);
      setMovementPattern('');
      setMovementPatternOpen(false);
      setTargetMusculature([]);
      setTargetMusculatureOpen(false);
      setBodySegment('');
      setBodySegmentOpen(false);
      setEquipment('');
      setEquipmentOpen(false);
      setHasCorrectiveExercise(false);
      setCorrectiveExercise('');
      setCorrectiveExerciseOpen(false);
      setHasWarmupExercise(false);
      setWarmupExercise('');
      setWarmupExerciseOpen(false);
      setHasCooldownExercise(false);
      setCooldownExercise('');
      setCooldownExerciseOpen(false);
      setSelectedVideo(null);
      setThumbnailBlob(null);
      setDurationSeconds(null);
      setUploadProgress(0);

      setModal({ message: 'Video uploaded successfully!', isError: false });
    } catch {
      setModal({ message: 'Upload failed. Please try again.', isError: true });
    } finally {
      setIsUploading(false);
    }
  };

  const isSubmitEnabled =
    !!title.trim() && !!difficulty && !!movementPattern && targetMusculature.length > 0 &&
    !!bodySegment && !!equipment && !!selectedVideo && !!thumbnailBlob && !!durationSeconds && !isUploading;

  return (
    <ScrollView contentContainerStyle={styles.container}>

      {isUploading && <UploadProgressModal progress={uploadProgress} />}

      {modal && (
        <FeedbackModal
          message={modal.message}
          isError={modal.isError}
          onClose={() => setModal(null)}
        />
      )}

      <View style={styles.card}>
        <View style={styles.headingRow}>
          <Text style={styles.heading}>Video Upload</Text>
          <TouchableOpacity style={styles.screenToggleButton} onPress={() => navigation.goBack()}>
            <Text style={styles.screenToggleText}>User</Text>
          </TouchableOpacity>
        </View>

        {/* Title */}
        <View style={styles.field}>
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter video title"
            placeholderTextColor="#9ca3af"
            value={title}
            maxLength={50}
            onChangeText={setTitle}
          />
        </View>

        {/* Difficulty */}
        <View style={styles.field}>
          <Text style={styles.label}>Difficulty</Text>
          <TouchableOpacity
            style={[styles.selectTrigger, difficultyOpen && styles.inputFocused]}
            onPress={() => setDifficultyOpen((o) => !o)}
          >
            <Text style={difficulty ? styles.selectValue : styles.selectPlaceholder}>
              {difficulty
                ? DIFFICULTIES.find((c) => c.value === difficulty)?.label
                : 'Select difficulty'}
            </Text>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>
          {difficultyOpen && (
            <View style={styles.selectList}>
              {DIFFICULTIES.map((cat) => (
                <Pressable
                  key={cat.value}
                  style={({ pressed, hovered }: any) => [
                    styles.selectItem,
                    difficulty === cat.value && styles.selectItemActive,
                    (pressed || hovered) && difficulty !== cat.value && styles.selectItemHovered,
                  ]}
                  onPress={() => { setDifficulty(cat.value); setDifficultyOpen(false); }}
                >
                  <Text style={[styles.selectItemText, difficulty === cat.value && styles.selectItemTextActive]}>
                    {cat.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Movement Pattern */}
        <View style={styles.field}>
          <Text style={styles.label}>Movement Pattern</Text>
          <TouchableOpacity
            style={[styles.selectTrigger, movementPatternOpen && styles.inputFocused]}
            onPress={() => setMovementPatternOpen((o) => !o)}
          >
            <Text style={movementPattern ? styles.selectValue : styles.selectPlaceholder}>
              {movementPattern
                ? MOVEMENT_PATTERNS.find((m) => m.value === movementPattern)?.label
                : 'Select movement pattern'}
            </Text>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>
          {movementPatternOpen && (
            <View style={styles.selectList}>
              {MOVEMENT_PATTERNS.map((pattern) => (
                <Pressable
                  key={pattern.value}
                  style={({ pressed, hovered }: any) => [
                    styles.selectItem,
                    movementPattern === pattern.value && styles.selectItemActive,
                    (pressed || hovered) && movementPattern !== pattern.value && styles.selectItemHovered,
                  ]}
                  onPress={() => { setMovementPattern(pattern.value); setMovementPatternOpen(false); }}
                >
                  <Text style={[styles.selectItemText, movementPattern === pattern.value && styles.selectItemTextActive]}>
                    {pattern.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Target Musculature */}
        <View style={styles.field}>
          <Text style={styles.label}>Target Musculature</Text>
          <TouchableOpacity
            style={[styles.selectTrigger, styles.multiSelectTrigger, targetMusculatureOpen && styles.inputFocused]}
            onPress={() => setTargetMusculatureOpen(o => !o)}
          >
            <View style={styles.multiSelectInner}>
              {targetMusculature.length === 0
                ? <Text style={styles.selectPlaceholder}>Select target musculature</Text>
                : targetMusculature.map(v => (
                    <View key={v} style={styles.chip}>
                      <Text style={styles.chipText}>
                        {TARGET_MUSCULATURES.find(m => m.value === v)?.label ?? v}
                      </Text>
                      <Pressable onPress={() => setTargetMusculature(prev => prev.filter(x => x !== v))}>
                        <Text style={styles.chipRemove}> ×</Text>
                      </Pressable>
                    </View>
                  ))
              }
            </View>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>
          {targetMusculatureOpen && (
            <>
              <Pressable
                style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                onPress={() => setTargetMusculatureOpen(false)}
              />
              <View style={styles.selectList}>
                {TARGET_MUSCULATURES.map((muscle) => {
                  const selected = targetMusculature.includes(muscle.value);
                  return (
                    <Pressable
                      key={muscle.value}
                      style={({ pressed, hovered }: any) => [
                        styles.selectItem,
                        (pressed || hovered) && styles.selectItemHovered,
                      ]}
                      onPress={() => {
                        if (!selected) setTargetMusculature(prev => [...prev, muscle.value]);
                      }}
                    >
                      <Text style={styles.selectItemText}>
                        {muscle.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}
        </View>

        {/* Body Segment */}
        <View style={styles.field}>
          <Text style={styles.label}>Body Segment</Text>
          <TouchableOpacity
            style={[styles.selectTrigger, bodySegmentOpen && styles.inputFocused]}
            onPress={() => setBodySegmentOpen((o) => !o)}
          >
            <Text style={bodySegment ? styles.selectValue : styles.selectPlaceholder}>
              {bodySegment
                ? BODY_SEGMENTS.find((s) => s.value === bodySegment)?.label
                : 'Select body segment'}
            </Text>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>
          {bodySegmentOpen && (
            <View style={styles.selectList}>
              {BODY_SEGMENTS.map((seg) => (
                <Pressable
                  key={seg.value}
                  style={({ pressed, hovered }: any) => [
                    styles.selectItem,
                    bodySegment === seg.value && styles.selectItemActive,
                    (pressed || hovered) && bodySegment !== seg.value && styles.selectItemHovered,
                  ]}
                  onPress={() => { setBodySegment(seg.value); setBodySegmentOpen(false); }}
                >
                  <Text style={[styles.selectItemText, bodySegment === seg.value && styles.selectItemTextActive]}>
                    {seg.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Equipment */}
        <View style={styles.field}>
          <Text style={styles.label}>Equipment</Text>
          <TouchableOpacity
            style={[styles.selectTrigger, equipmentOpen && styles.inputFocused]}
            onPress={() => setEquipmentOpen((o) => !o)}
          >
            <Text style={equipment ? styles.selectValue : styles.selectPlaceholder}>
              {equipment
                ? EQUIPMENT_OPTIONS.find((e) => e.value === equipment)?.label
                : 'Select equipment'}
            </Text>
            <Text style={styles.chevron}>▾</Text>
          </TouchableOpacity>
          {equipmentOpen && (
            <View style={styles.selectList}>
              {EQUIPMENT_OPTIONS.map((eq) => (
                <Pressable
                  key={eq.value}
                  style={({ pressed, hovered }: any) => [
                    styles.selectItem,
                    equipment === eq.value && styles.selectItemActive,
                    (pressed || hovered) && equipment !== eq.value && styles.selectItemHovered,
                  ]}
                  onPress={() => { setEquipment(eq.value); setEquipmentOpen(false); }}
                >
                  <Text style={[styles.selectItemText, equipment === eq.value && styles.selectItemTextActive]}>
                    {eq.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Corrective Exercises / Rehabilitation */}
        <View style={styles.field}>
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => {
              if (hasCorrectiveExercise) {
                setCorrectiveExercise('');
                setCorrectiveExerciseOpen(false);
              }
              setHasCorrectiveExercise(o => !o);
            }}
          >
            <View style={[styles.checkbox, hasCorrectiveExercise && styles.checkboxChecked]}>
              {hasCorrectiveExercise && <Text style={styles.checkboxTick}>✓</Text>}
            </View>
            <Text style={styles.label}>Corrective Exercises / Rehabilitation</Text>
          </TouchableOpacity>
          {hasCorrectiveExercise && (
            <>
              <TouchableOpacity
                style={[styles.selectTrigger, correctiveExerciseOpen && styles.inputFocused]}
                onPress={() => setCorrectiveExerciseOpen((o) => !o)}
              >
                <Text style={correctiveExercise ? styles.selectValue : styles.selectPlaceholder}>
                  {correctiveExercise
                    ? CORRECTIVE_EXERCISES.find((e) => e.value === correctiveExercise)?.label
                    : 'Select corrective exercise'}
                </Text>
                <Text style={styles.chevron}>▾</Text>
              </TouchableOpacity>
              {correctiveExerciseOpen && (
                <View style={styles.selectList}>
                  {CORRECTIVE_EXERCISES.map((ex) => (
                    <Pressable
                      key={ex.value}
                      style={({ pressed, hovered }: any) => [
                        styles.selectItem,
                        correctiveExercise === ex.value && styles.selectItemActive,
                        (pressed || hovered) && correctiveExercise !== ex.value && styles.selectItemHovered,
                      ]}
                      onPress={() => { setCorrectiveExercise(ex.value); setCorrectiveExerciseOpen(false); }}
                    >
                      <Text style={[styles.selectItemText, correctiveExercise === ex.value && styles.selectItemTextActive]}>
                        {ex.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </>
          )}
        </View>

        {/* Warmup Exercises */}
        <View style={styles.field}>
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => {
              if (hasWarmupExercise) {
                setWarmupExercise('');
                setWarmupExerciseOpen(false);
              }
              setHasWarmupExercise(o => !o);
            }}
          >
            <View style={[styles.checkbox, hasWarmupExercise && styles.checkboxChecked]}>
              {hasWarmupExercise && <Text style={styles.checkboxTick}>✓</Text>}
            </View>
            <Text style={styles.label}>Warmup Exercises</Text>
          </TouchableOpacity>
          {hasWarmupExercise && (
            <>
              <TouchableOpacity
                style={[styles.selectTrigger, warmupExerciseOpen && styles.inputFocused]}
                onPress={() => setWarmupExerciseOpen((o) => !o)}
              >
                <Text style={warmupExercise ? styles.selectValue : styles.selectPlaceholder}>
                  {warmupExercise
                    ? WARMUP_EXERCISES.find((w) => w.value === warmupExercise)?.label
                    : 'Select warmup exercise'}
                </Text>
                <Text style={styles.chevron}>▾</Text>
              </TouchableOpacity>
              {warmupExerciseOpen && (
                <View style={styles.selectList}>
                  {WARMUP_EXERCISES.map((w) => (
                    <Pressable
                      key={w.value}
                      style={({ pressed, hovered }: any) => [
                        styles.selectItem,
                        warmupExercise === w.value && styles.selectItemActive,
                        (pressed || hovered) && warmupExercise !== w.value && styles.selectItemHovered,
                      ]}
                      onPress={() => { setWarmupExercise(w.value); setWarmupExerciseOpen(false); }}
                    >
                      <Text style={[styles.selectItemText, warmupExercise === w.value && styles.selectItemTextActive]}>
                        {w.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </>
          )}
        </View>

        {/* Cooldown Exercises and Stretches */}
        <View style={styles.field}>
          <TouchableOpacity
            style={styles.checkboxRow}
            onPress={() => {
              if (hasCooldownExercise) {
                setCooldownExercise('');
                setCooldownExerciseOpen(false);
              }
              setHasCooldownExercise(o => !o);
            }}
          >
            <View style={[styles.checkbox, hasCooldownExercise && styles.checkboxChecked]}>
              {hasCooldownExercise && <Text style={styles.checkboxTick}>✓</Text>}
            </View>
            <Text style={styles.label}>Cooldown Exercises and Stretches</Text>
          </TouchableOpacity>
          {hasCooldownExercise && (
            <>
              <TouchableOpacity
                style={[styles.selectTrigger, cooldownExerciseOpen && styles.inputFocused]}
                onPress={() => setCooldownExerciseOpen((o) => !o)}
              >
                <Text style={cooldownExercise ? styles.selectValue : styles.selectPlaceholder}>
                  {cooldownExercise
                    ? COOLDOWN_EXERCISES.find((c) => c.value === cooldownExercise)?.label
                    : 'Select cooldown exercise'}
                </Text>
                <Text style={styles.chevron}>▾</Text>
              </TouchableOpacity>
              {cooldownExerciseOpen && (
                <View style={styles.selectList}>
                  {COOLDOWN_EXERCISES.map((c) => (
                    <Pressable
                      key={c.value}
                      style={({ pressed, hovered }: any) => [
                        styles.selectItem,
                        cooldownExercise === c.value && styles.selectItemActive,
                        (pressed || hovered) && cooldownExercise !== c.value && styles.selectItemHovered,
                      ]}
                      onPress={() => { setCooldownExercise(c.value); setCooldownExerciseOpen(false); }}
                    >
                      <Text style={[styles.selectItemText, cooldownExercise === c.value && styles.selectItemTextActive]}>
                        {c.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              )}
            </>
          )}
        </View>

        {/* Video */}
        <View style={styles.field}>
          <Text style={styles.label}>Video Upload</Text>
          {!selectedVideo ? (
            <>
              <TouchableOpacity style={styles.dropzone} onPress={handlePickVideo}>
                <Upload width={64} height={64} color="#9ca3af" />
                <Text style={styles.dropzoneText}>Click to upload video</Text>
              </TouchableOpacity>
              {fieldError && <Text style={styles.errorText}>{fieldError}</Text>}
            </>
          ) : (
            <View style={styles.videoSection}>
              <Video
                ref={videoRef}
                source={{ uri: selectedVideo.uri }}
                style={styles.videoPreview}
                controls
                fullscreen={false}
                resizeMode="contain"
                onLoad={({ duration }) => {
                  if (durationSeconds === null) setDurationSeconds(Math.floor(duration));
                }}
                onProgress={({ currentTime }) => {
                  videoPositionMsRef.current = currentTime * 1000;
                }}
              />
              {thumbnailBlob ? (
                <View style={styles.buttonStack}>
                  <View style={[styles.button, styles.buttonDefault]}>
                    <Text style={styles.buttonText}>Thumbnail Captured ✓</Text>
                  </View>
                  <View style={styles.buttonRow}>
                    <TouchableOpacity
                      style={[styles.button, styles.buttonOutline]}
                      onPress={() => setThumbnailBlob(null)}
                    >
                      <Text style={styles.buttonTextOutline}>Change Thumbnail</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.button, styles.buttonOutline]}
                      onPress={handlePickVideo}
                    >
                      <Text style={styles.buttonTextOutline}>Change Video</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.button, styles.buttonDefault]}
                    onPress={handleCaptureThumbnail}
                  >
                    <Text style={styles.buttonText}>Capture Thumbnail</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.button, styles.buttonOutline]}
                    onPress={handlePickVideo}
                  >
                    <Text style={styles.buttonTextOutline}>Change Video</Text>
                  </TouchableOpacity>
                </View>
              )}
              {fieldError && <Text style={styles.errorText}>{fieldError}</Text>}
            </View>
          )}
        </View>

        {/* Submit */}
        <TouchableOpacity
          style={[styles.submitButton, !isSubmitEnabled && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={!isSubmitEnabled}
        >
          <Text style={styles.submitButtonText}>Submit</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  field: {
    gap: 8,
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
  inputFocused: {
    borderColor: '#000',
  },
  selectTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  selectValue: { fontSize: 14, color: '#111827' },
  selectPlaceholder: { fontSize: 14, color: '#9ca3af' },
  chevron: { color: '#6b7280' },
  selectList: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    overflow: 'hidden',
    marginTop: 2,
    zIndex: 100,
  },
  selectItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  selectItemActive: { backgroundColor: '#f3f4f6' },
  selectItemHovered: { backgroundColor: '#f3f4f6' },
  selectItemText: { fontSize: 14, color: '#111827' },
  selectItemTextActive: { color: '#111827' },
  dropzone: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropzoneText: { fontSize: 14, color: '#6b7280' },
  videoSection: { gap: 16 },
  videoPreview: { width: '100%' as any, height: 180, borderRadius: 8, backgroundColor: '#000' },
  buttonRow: { flexDirection: 'row', gap: 16 },
  button: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDefault: { backgroundColor: '#16a34a' },
  buttonStack: { gap: 8 },
  buttonOutline: { borderWidth: 1, borderColor: '#d1d5db', backgroundColor: '#fff' },
  buttonText: { color: '#fff', fontSize: 14, fontWeight: '500' },
  buttonTextOutline: { color: '#111', fontSize: 14, fontWeight: '500' },
  submitButton: {
    backgroundColor: '#16a34a',
    paddingVertical: 14,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: { opacity: 0.5 },
  submitButtonText: { color: '#fff', fontSize: 18, fontWeight: '500' },
  errorText: { fontSize: 13, color: '#dc2626' },
  multiSelectTrigger: { alignItems: 'flex-start', height: 'auto' as any },
  multiSelectInner: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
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
  checkboxTick: { color: '#fff', fontSize: 11, fontWeight: '700' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 32,
    paddingHorizontal: 40,
    alignItems: 'center',
    minWidth: 280,
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
  },
  uploadingTitle: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 4 },
  uploadingPercent: { fontSize: 28, fontWeight: '700', color: '#16a34a', marginBottom: 8 },
  progressTrack: { width: '100%' as any, height: 8, borderRadius: 4, backgroundColor: '#e5e7eb', overflow: 'hidden', marginTop: 12 },
  progressFill: { height: '100%' as any, backgroundColor: '#16a34a', borderRadius: 4 },
  uploadingHint: { fontSize: 12, color: '#9ca3af', marginTop: 12 },
  modalIcon: { fontSize: 36, marginBottom: 12 },
  modalMessage: { fontSize: 15, color: '#111827', textAlign: 'center', marginBottom: 20 },
  modalButton: {
    borderRadius: 6,
    paddingVertical: 10,
    paddingHorizontal: 28,
    minWidth: 80,
    alignItems: 'center',
  },
  modalButtonSuccess: { backgroundColor: '#16a34a' },
  modalButtonError: { backgroundColor: '#dc2626' },
  modalButtonText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});
