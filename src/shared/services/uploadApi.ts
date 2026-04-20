import { API_BASE_URL } from '../constants/api';
import type { BodySegment, CooldownExercise, CorrectiveExercise, Equipment, MovementPattern, TargetMusculature, Difficulty, WarmupExercise } from '../constants/categories';

export interface PresignedUrlResponse {
  videoUploadUrl: string;
  videoKey: string;
  thumbnailUploadUrl: string;
  thumbnailKey: string;
}

export interface VideoCreateRequest {
  title: string;
  difficulty?: Difficulty;
  movementPattern?: MovementPattern;
  targetMusculature?: TargetMusculature[];
  bodySegment?: BodySegment;
  equipment?: Equipment;
  correctiveExercise?: CorrectiveExercise;
  warmupExercise?: WarmupExercise;
  cooldownExercise?: CooldownExercise;
  videoKey: string;
  thumbnailKey: string;
  durationSeconds: number;
}

export interface VideoCreateResponse {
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
  videoKey: string;
  thumbnailKey: string;
  durationSeconds: number;
  createdAt: string;
}

export interface NativeFileUpload {
  uri: string;
  type: string;
  name: string;
}

export async function fetchPresignedUrls(): Promise<PresignedUrlResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/upload/presigned-urls`
  );
  if (!response.ok) {
    throw new Error('Failed to fetch upload URLs. Please try again.');
  }
  return response.json();
}

export async function uploadToFirebase(
  url: string,
  file: File | Blob | NativeFileUpload,
  contentType: string
): Promise<void> {
  const response = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': contentType },
    body: file as BodyInit_,
  });
  if (!response.ok) {
    throw new Error('File upload failed. Please try again.');
  }
}

export function uploadToFirebaseWithProgress(
  url: string,
  file: File | Blob | NativeFileUpload,
  contentType: string,
  onProgress: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url);
    xhr.setRequestHeader('Content-Type', contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error('File upload failed. Please try again.')));
    xhr.onerror = () => reject(new Error('Network error during upload'));
    xhr.timeout = 7_200_000; // 2 hours
    xhr.ontimeout = () => reject(new Error('Upload timed out. Please try again.'));
    xhr.send(file as any);
  });
}

export async function saveVideoMetadata(payload: VideoCreateRequest): Promise<VideoCreateResponse> {
  const response = await fetch(`${API_BASE_URL}/api/videos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error('Failed to save video details. Please try again.');
  }
  return response.json();
}
