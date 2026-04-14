import { useState, useRef, useEffect } from 'react';
import { Upload } from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  fetchPresignedUrls,
  uploadToFirebase,
  uploadToFirebaseWithProgress,
  saveVideoMetadata,
} from '../../shared/services/uploadApi';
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

const MAX_SIZE = 10 * 1024 * 1024 * 1024;

interface SelectedVideo {
  uri: string;
  name: string;
  size: number;
  mimeType: string;
  file: File;
}

function UploadProgressModal({ progress }: { progress: number }) {
  return (
    <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl py-8 px-10 flex flex-col items-center min-w-[280px] max-w-[360px] shadow-xl">
        <p className="text-base font-semibold text-gray-900 mb-1">Uploading…</p>
        <p className="text-3xl font-bold text-green-600 mb-2">{progress}%</p>
        <div className="w-full h-2 rounded-full bg-gray-200 overflow-hidden mt-3">
          <div className="h-full bg-green-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-xs text-gray-400 mt-3">Please keep this screen open</p>
      </div>
    </div>
  );
}

function FeedbackModal({ message, isError, onClose }: { message: string; isError: boolean; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/55 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl py-8 px-10 flex flex-col items-center min-w-[280px] max-w-[360px] shadow-xl">
        <span className="text-4xl mb-3">{isError ? '❌' : '✅'}</span>
        <p className="text-base text-gray-900 text-center mb-5">{message}</p>
        <button onClick={onClose} className={`rounded-md py-2.5 px-7 min-w-[80px] text-white font-semibold text-base cursor-pointer ${isError ? 'bg-red-600' : 'bg-green-600'}`}>
          OK
        </button>
      </div>
    </div>
  );
}

function Select({
  value, placeholder, open, setOpen, options, onChange,
}: {
  value: string; placeholder: string; open: boolean; setOpen: (v: boolean) => void;
  options: readonly { value: string; label: string }[]; onChange: (v: string) => void;
}) {
  return (
    <div className="relative">
      <button
        type="button"
        className={`w-full flex justify-between items-center py-2 px-3 border rounded-md bg-white text-sm cursor-pointer ${open ? 'border-gray-900' : 'border-gray-300'}`}
        onClick={() => setOpen(!open)}
      >
        <span className={value ? 'text-gray-900' : 'text-gray-400'}>{value ? options.find(o => o.value === value)?.label : placeholder}</span>
        <span className="text-gray-500 ml-2">▾</span>
      </button>
      {open && (
        <div className="border border-gray-300 rounded-md overflow-hidden mt-0.5 z-10 relative bg-white">
          {options.map(opt => (
            <button
              key={opt.value}
              type="button"
              className={`w-full text-left py-2 px-3 text-sm cursor-pointer hover:bg-gray-100 ${value === opt.value ? 'bg-gray-100' : ''} text-gray-900`}
              onClick={() => { onChange(opt.value); setOpen(false); }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CheckboxField({ checked, onToggle, label }: { checked: boolean; onToggle: () => void; label: string }) {
  return (
    <button type="button" className="flex items-center gap-2.5 cursor-pointer" onClick={onToggle}>
      <div className={`w-[18px] h-[18px] rounded-sm border-[1.5px] flex items-center justify-center flex-shrink-0 ${checked ? 'bg-green-600 border-green-600' : 'border-gray-300'}`}>
        {checked && <span className="text-white text-xs font-bold leading-none">✓</span>}
      </div>
      <span className="text-sm font-medium text-gray-900">{label}</span>
    </button>
  );
}

export function VideoUpload() {
  const navigate = useNavigate();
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

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedVideoRef = useRef(selectedVideo);
  selectedVideoRef.current = selectedVideo;

  useEffect(() => {
    return () => { if (selectedVideoRef.current?.uri) URL.revokeObjectURL(selectedVideoRef.current.uri); };
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFieldError(null);
    if (file.type !== 'video/mp4') { setFieldError('Only MP4 videos are supported.'); return; }
    if (file.size > MAX_SIZE) { setFieldError('File exceeds the 10 GB limit.'); return; }
    if (selectedVideo?.uri) URL.revokeObjectURL(selectedVideo.uri);
    setSelectedVideo({ uri: URL.createObjectURL(file), name: file.name, size: file.size, mimeType: file.type, file });
    setThumbnailBlob(null);
    setDurationSeconds(null);
    e.target.value = '';
  };

  const handleCaptureThumbnail = async () => {
    if (!selectedVideo || !videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    if (blob) setThumbnailBlob(blob);
    else setFieldError('Failed to capture thumbnail. Try again.');
  };

  const handleSubmit = async () => {
    if (!selectedVideo || !thumbnailBlob || !durationSeconds) return;
    setIsUploading(true);
    setUploadProgress(0);
    try {
      setUploadProgress(10);
      const { videoUploadUrl, videoKey, thumbnailUploadUrl, thumbnailKey } = await fetchPresignedUrls();
      setUploadProgress(20);
      const videoSource = selectedVideo.file;
      await uploadToFirebaseWithProgress(videoUploadUrl, videoSource, selectedVideo.mimeType, p => setUploadProgress(20 + Math.round(p * 0.6)));
      await uploadToFirebase(thumbnailUploadUrl, thumbnailBlob, 'image/jpeg');
      setUploadProgress(90);
      await saveVideoMetadata({
        title: title.trim(), difficulty: difficulty as Difficulty, movementPattern: movementPattern as MovementPattern,
        targetMusculature, bodySegment: bodySegment as BodySegment, equipment: equipment as Equipment,
        correctiveExercise: correctiveExercise || undefined, warmupExercise: warmupExercise || undefined,
        cooldownExercise: cooldownExercise || undefined, videoKey, thumbnailKey, durationSeconds,
      });
      setUploadProgress(100);
      URL.revokeObjectURL(selectedVideo.uri);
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
    <>
      {isUploading && <UploadProgressModal progress={uploadProgress} />}
      {modal && <FeedbackModal message={modal.message} isError={modal.isError} onClose={() => setModal(null)} />}
      <input ref={fileInputRef} type="file" accept="video/mp4" className="hidden" onChange={handleFileChange} />

      <div className="min-h-full bg-gray-50 flex flex-col py-10 px-4">
        <div className="w-full bg-white rounded-lg shadow-sm p-6 flex flex-col gap-6">

          {/* Heading row */}
          <div className="flex items-center">
            <h2 className="text-xl font-semibold text-gray-900">Video Upload</h2>
            <button className="ml-auto bg-gray-900 text-white text-sm font-semibold py-1.5 rounded-md cursor-pointer" style={{ width: 70 }} onClick={() => navigate('/video-library')}>
              User
            </button>
          </div>

          {/* Title */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-900">Title</label>
            <input className="w-full py-2 px-3 text-sm border border-gray-300 rounded-md outline-none focus:border-gray-900"
              placeholder="Enter video title" value={title} maxLength={50} onChange={e => setTitle(e.target.value)} />
          </div>

          {/* Difficulty */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-900">Difficulty</label>
            <Select value={difficulty} placeholder="Select difficulty" open={difficultyOpen} setOpen={setDifficultyOpen}
              options={DIFFICULTIES} onChange={v => setDifficulty(v as Difficulty)} />
          </div>

          {/* Movement Pattern */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-900">Movement Pattern</label>
            <Select value={movementPattern} placeholder="Select movement pattern" open={movementPatternOpen} setOpen={setMovementPatternOpen}
              options={MOVEMENT_PATTERNS} onChange={v => setMovementPattern(v as MovementPattern)} />
          </div>

          {/* Target Musculature (multi-select) */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-900">Target Musculature</label>
            <div className="relative">
              <button type="button"
                className={`w-full flex justify-between items-start py-2 px-3 border rounded-md bg-white text-sm cursor-pointer ${targetMusculatureOpen ? 'border-gray-900' : 'border-gray-300'}`}
                onClick={() => setTargetMusculatureOpen(o => !o)}>
                <div className="flex flex-wrap gap-1.5 flex-1">
                  {targetMusculature.length === 0
                    ? <span className="text-gray-400">Select target musculature</span>
                    : targetMusculature.map(v => (
                        <span key={v} className="flex items-center bg-gray-100 rounded-xl py-0.5 px-2.5 text-xs text-gray-900">
                          {TARGET_MUSCULATURES.find(m => m.value === v)?.label ?? v}
                          <span role="button" aria-label="Remove" className="ml-1 text-gray-500 cursor-pointer" onClick={e => { e.stopPropagation(); setTargetMusculature(prev => prev.filter(x => x !== v)); }}>×</span>
                        </span>
                      ))
                  }
                </div>
                <span className="text-gray-500 ml-2 flex-shrink-0">▾</span>
              </button>
              {targetMusculatureOpen && (
                <>
                  <div className="fixed inset-0 z-[99]" onClick={() => setTargetMusculatureOpen(false)} />
                  <div className="border border-gray-300 rounded-md overflow-hidden mt-0.5 z-[100] relative bg-white">
                    {TARGET_MUSCULATURES.map(muscle => (
                      <button key={muscle.value} type="button"
                        className="w-full text-left py-2 px-3 text-sm cursor-pointer hover:bg-gray-100 text-gray-900"
                        onClick={() => { if (!targetMusculature.includes(muscle.value)) setTargetMusculature(prev => [...prev, muscle.value]); }}>
                        {muscle.label}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Body Segment */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-900">Body Segment</label>
            <Select value={bodySegment} placeholder="Select body segment" open={bodySegmentOpen} setOpen={setBodySegmentOpen}
              options={BODY_SEGMENTS} onChange={v => setBodySegment(v as BodySegment)} />
          </div>

          {/* Equipment */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-900">Equipment</label>
            <Select value={equipment} placeholder="Select equipment" open={equipmentOpen} setOpen={setEquipmentOpen}
              options={EQUIPMENT_OPTIONS} onChange={v => setEquipment(v as Equipment)} />
          </div>

          {/* Corrective Exercises */}
          <div className="flex flex-col gap-2">
            <CheckboxField checked={hasCorrectiveExercise} label="Corrective Exercises / Rehabilitation"
              onToggle={() => { if (hasCorrectiveExercise) { setCorrectiveExercise(''); setCorrectiveExerciseOpen(false); } setHasCorrectiveExercise(o => !o); }} />
            {hasCorrectiveExercise && (
              <Select value={correctiveExercise} placeholder="Select corrective exercise" open={correctiveExerciseOpen} setOpen={setCorrectiveExerciseOpen}
                options={CORRECTIVE_EXERCISES} onChange={v => setCorrectiveExercise(v as CorrectiveExercise)} />
            )}
          </div>

          {/* Warmup Exercises */}
          <div className="flex flex-col gap-2">
            <CheckboxField checked={hasWarmupExercise} label="Warmup Exercises"
              onToggle={() => { if (hasWarmupExercise) { setWarmupExercise(''); setWarmupExerciseOpen(false); } setHasWarmupExercise(o => !o); }} />
            {hasWarmupExercise && (
              <Select value={warmupExercise} placeholder="Select warmup exercise" open={warmupExerciseOpen} setOpen={setWarmupExerciseOpen}
                options={WARMUP_EXERCISES} onChange={v => setWarmupExercise(v as WarmupExercise)} />
            )}
          </div>

          {/* Cooldown Exercises */}
          <div className="flex flex-col gap-2">
            <CheckboxField checked={hasCooldownExercise} label="Cooldown Exercises and Stretches"
              onToggle={() => { if (hasCooldownExercise) { setCooldownExercise(''); setCooldownExerciseOpen(false); } setHasCooldownExercise(o => !o); }} />
            {hasCooldownExercise && (
              <Select value={cooldownExercise} placeholder="Select cooldown exercise" open={cooldownExerciseOpen} setOpen={setCooldownExerciseOpen}
                options={COOLDOWN_EXERCISES} onChange={v => setCooldownExercise(v as CooldownExercise)} />
            )}
          </div>

          {/* Video Upload */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-900">Video Upload</label>
            {!selectedVideo ? (
              <>
                <button type="button"
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-gray-400 transition-colors"
                  onClick={() => fileInputRef.current?.click()}>
                  <Upload className="w-16 h-16 text-gray-400" />
                  <span className="text-sm text-gray-500">Click to upload video</span>
                </button>
                {fieldError && <p className="text-xs text-red-600">{fieldError}</p>}
              </>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="w-full max-w-2xl aspect-video bg-black rounded-lg overflow-hidden mx-auto">
                <video ref={videoRef} src={selectedVideo.uri} controls controlsList="nodownload nofullscreen"
                  disablePictureInPicture className="w-full h-full object-contain"
                  onLoadedMetadata={() => setDurationSeconds(Math.floor(videoRef.current?.duration ?? 0))} />
                </div>
                <canvas ref={canvasRef} className="hidden" />
                {thumbnailBlob ? (
                  <div className="flex flex-col gap-2">
                    <div className="py-2 px-4 rounded-md bg-green-600 text-white text-sm font-medium text-center">Thumbnail Captured ✓</div>
                    <div className="flex gap-4">
                      <button type="button" className="flex-1 py-2 px-4 rounded-md border border-gray-300 text-sm font-medium text-gray-900 cursor-pointer hover:bg-gray-50" onClick={() => setThumbnailBlob(null)}>Change Thumbnail</button>
                      <button type="button" className="flex-1 py-2 px-4 rounded-md border border-gray-300 text-sm font-medium text-gray-900 cursor-pointer hover:bg-gray-50" onClick={() => fileInputRef.current?.click()}>Change Video</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-4">
                    <button type="button" className="flex-1 py-2 px-4 rounded-md bg-green-600 text-white text-sm font-medium cursor-pointer hover:bg-green-700" onClick={handleCaptureThumbnail}>Capture Thumbnail</button>
                    <button type="button" className="flex-1 py-2 px-4 rounded-md border border-gray-300 text-sm font-medium text-gray-900 cursor-pointer hover:bg-gray-50" onClick={() => fileInputRef.current?.click()}>Change Video</button>
                  </div>
                )}
                {fieldError && <p className="text-xs text-red-600">{fieldError}</p>}
              </div>
            )}
          </div>

          {/* Submit */}
          <button type="button"
            className={`py-3.5 rounded-md text-white text-lg font-medium transition-opacity ${isSubmitEnabled ? 'bg-green-600 cursor-pointer hover:bg-green-700' : 'bg-green-600 opacity-50 cursor-not-allowed'}`}
            onClick={handleSubmit} disabled={!isSubmitEnabled}>
            Submit
          </button>
        </div>
      </div>
    </>
  );
}
