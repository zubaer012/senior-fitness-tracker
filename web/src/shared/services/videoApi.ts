import { API_BASE_URL } from '../constants/api';
import type { BodySegment, CooldownExercise, CorrectiveExercise, Equipment, MovementPattern, TargetMusculature, Difficulty, WarmupExercise } from '../constants/categories';

export interface VideoListResponse {
  id: number;
  title: string;
  difficulty?: Difficulty;
  movementPattern?: MovementPattern;
  targetMusculature?: TargetMusculature[];
  bodySegment?: BodySegment;
  equipment?: Equipment;
  correctiveExercise?: CorrectiveExercise;
  warmupExercise?: WarmupExercise;
  cooldownExercise?: CooldownExercise;
  durationSeconds: number;
  thumbnailUrl: string;
  thumbnailExpiresAt: string;
}

export interface VideoUrlResponse {
  videoUrl: string;
  expiresAt: string;
}

export async function fetchVideos(): Promise<VideoListResponse[]> {
  const res = await fetch(`${API_BASE_URL}/api/videos`);
  if (!res.ok) throw new Error(`Failed to fetch videos: ${res.status}`);
  return res.json();
}

export async function fetchVideoUrl(videoId: number): Promise<VideoUrlResponse> {
  const res = await fetch(`${API_BASE_URL}/api/videos/${videoId}/video-url`);
  if (!res.ok) throw new Error(`Failed to fetch video URL: ${res.status}`);
  return res.json();
}
