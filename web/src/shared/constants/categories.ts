export const DIFFICULTIES = [
  { value: 'BEGINNER',     label: 'Beginner' },
  { value: 'INTERMEDIATE', label: 'Intermediate' },
  { value: 'ADVANCED',     label: 'Advanced' },
] as const;

export type Difficulty = typeof DIFFICULTIES[number]['value'];

export const MOVEMENT_PATTERNS = [
  { value: 'UPPER_PUSH', label: 'Upper Push' },
  { value: 'UPPER_PULL', label: 'Upper Pull' },
  { value: 'LOWER_PUSH', label: 'Lower Push' },
  { value: 'LOWER_PULL', label: 'Lower Pull' },
  { value: 'SQUAT',      label: 'Squat' },
  { value: 'HINGE',      label: 'Hinge' },
  { value: 'LUNGE',      label: 'Lunge' },
  { value: 'CORE',       label: 'Core' },
] as const;

export type MovementPattern = typeof MOVEMENT_PATTERNS[number]['value'];

export const COOLDOWN_EXERCISES = [
  { value: 'GENERAL_COOLDOWN',              label: 'General Cooldown' },
  { value: 'SPECIFIC_UPPER_BODY_STRETCHES', label: 'Specific Upper Body Stretches' },
  { value: 'SPECIFIC_LOWER_BODY_STRETCHES', label: 'Specific Lower Body Stretches' },
] as const;

export type CooldownExercise = typeof COOLDOWN_EXERCISES[number]['value'];

export const WARMUP_EXERCISES = [
  { value: 'GENERAL_WARMUP',              label: 'General Warmup' },
  { value: 'SPECIFIC_UPPER_BODY_WARMUP',  label: 'Specific Upper Body Warmup' },
  { value: 'SPECIFIC_LOWER_BODY_WARMUP',  label: 'Specific Lower Body Warmup' },
] as const;

export type WarmupExercise = typeof WARMUP_EXERCISES[number]['value'];

export const EQUIPMENT_OPTIONS = [
  { value: 'NO_EQUIPMENT_NEEDED',    label: 'No Equipment Needed' },
  { value: 'MINIMAL_HOME_EQUIPMENT', label: 'Minimal Home Equipment' },
  { value: 'FULL_GYM_SETUP',         label: 'Full Gym Setup' },
] as const;

export type Equipment = typeof EQUIPMENT_OPTIONS[number]['value'];

export const CORRECTIVE_EXERCISES = [
  { value: 'KNEE',     label: 'Knee' },
  { value: 'HIP',      label: 'Hip' },
  { value: 'SHOULDER', label: 'Shoulder' },
  { value: 'BACK',     label: 'Back' },
  { value: 'BALANCE',  label: 'Balance' },
  { value: 'POSTURE',  label: 'Posture' },
] as const;

export type CorrectiveExercise = typeof CORRECTIVE_EXERCISES[number]['value'];

export const BODY_SEGMENTS = [
  { value: 'UPPER_BODY', label: 'Upper Body' },
  { value: 'LOWER_BODY', label: 'Lower Body' },
  { value: 'FULL_BODY',  label: 'Full Body' },
] as const;

export type BodySegment = typeof BODY_SEGMENTS[number]['value'];

export const TARGET_MUSCULATURES = [
  { value: 'CHEST',         label: 'Chest' },
  { value: 'ARMS',          label: 'Arms' },
  { value: 'SHOULDERS',     label: 'Shoulders' },
  { value: 'UPPER_BACK',    label: 'Upper Back' },
  { value: 'LOWER_BACK',    label: 'Lower Back' },
  { value: 'ANTERIOR_LEG',  label: 'Anterior Leg' },
  { value: 'POSTERIOR_LEG', label: 'Posterior Leg' },
  { value: 'GLUTES',        label: 'Glutes' },
  { value: 'ABS',           label: 'Abs' },
] as const;

export type TargetMusculature = typeof TARGET_MUSCULATURES[number]['value'];
