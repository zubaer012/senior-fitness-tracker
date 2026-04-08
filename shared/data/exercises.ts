// Local exercise database — structured to mirror Firestore documents in an
// `exercises` collection.  Each record maps 1-to-1 with a Firestore doc:
//   /exercises/{id}
// To migrate: replace `exercisesDB` with Firestore collection queries and
// `getExerciseById` with `getDoc(doc(db, 'exercises', id))`.

export type Difficulty = 'Easy' | 'Moderate' | 'Hard';
export type CategoryId = 'chair' | 'balance' | 'flexibility' | 'strength';

export interface ExerciseRecord {
  id: string;
  categoryId: CategoryId;
  name: string;
  duration: string;
  difficulty: Difficulty;
  bodyPart: string;
  tags: string[];
  description: string;
  steps: string[];
  benefits: string[];
  tips: string[];
  // completion state lives in user progress, not here
}

export interface CategoryRecord {
  id: CategoryId;
  name: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

export const categories: CategoryRecord[] = [
  {id: 'chair', name: 'Chair Exercises', color: 'blue'},
  {id: 'balance', name: 'Balance', color: 'green'},
  {id: 'flexibility', name: 'Flexibility', color: 'purple'},
  {id: 'strength', name: 'Strength', color: 'orange'},
];

export const exercisesDB: ExerciseRecord[] = [
  // ── Chair Exercises ────────────────────────────────────────────────────────
  {
    id: 'ce-1',
    categoryId: 'chair',
    name: 'Seated Marching',
    duration: '5 minutes',
    difficulty: 'Easy',
    bodyPart: 'Legs',
    tags: ['Legs', 'Hips', 'Seated', 'Chair', 'Cardio'],
    description:
      'A gentle exercise to improve leg strength and circulation while seated safely in a chair.',
    steps: [
      'Sit up straight in a sturdy chair',
      'Keep your feet flat on the floor',
      'Lift your right knee up as high as comfortable',
      'Lower it back down slowly',
      'Repeat with your left knee',
      'Continue alternating for 5 minutes',
    ],
    benefits: [
      'Improves leg strength',
      'Increases circulation',
      'Maintains mobility',
      'Low impact and safe',
    ],
    tips: [
      'Keep breathing normally throughout',
      'Stop if you feel dizzy or uncomfortable',
      'Hold onto the chair sides for balance if needed',
    ],
  },
  {
    id: 'ce-2',
    categoryId: 'chair',
    name: 'Arm Circles',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Arms',
    tags: ['Arms', 'Shoulders', 'Seated', 'Chair', 'Warm-up'],
    description:
      'Gentle circular arm movements to warm up shoulder joints and improve upper body mobility.',
    steps: [
      'Sit tall with feet flat on the floor',
      'Extend both arms out to your sides at shoulder height',
      'Make small circles forward for 30 seconds',
      'Gradually make the circles larger',
      'Reverse direction and circle backward for 30 seconds',
      'Rest and repeat 2 more times',
    ],
    benefits: [
      'Loosens shoulder joints',
      'Improves upper body flexibility',
      'Increases blood flow to arms',
      'Reduces stiffness',
    ],
    tips: [
      'Keep your shoulders relaxed, not raised',
      'Move at a comfortable pace',
      'Stop if you feel shoulder pain',
    ],
  },
  {
    id: 'ce-3',
    categoryId: 'chair',
    name: 'Ankle Rotations',
    duration: '4 minutes',
    difficulty: 'Easy',
    bodyPart: 'Ankles',
    tags: ['Legs', 'Ankles', 'Seated', 'Chair', 'Flexibility'],
    description:
      'Gentle ankle circles to improve flexibility and reduce swelling in the lower legs.',
    steps: [
      'Sit with your back straight',
      'Lift your right foot slightly off the floor',
      'Rotate your ankle clockwise 10 times',
      'Rotate counterclockwise 10 times',
      'Lower and repeat with the left foot',
      'Complete 3 sets on each side',
    ],
    benefits: [
      'Improves ankle flexibility',
      'Reduces swelling',
      'Boosts lower leg circulation',
      'Helps prevent ankle stiffness',
    ],
    tips: [
      'Keep movements slow and controlled',
      'Stop if you feel any pain',
      'Rest your foot gently on the floor between sets',
    ],
  },
  {
    id: 'ce-4',
    categoryId: 'chair',
    name: 'Seated Torso Twist',
    duration: '4 minutes',
    difficulty: 'Easy',
    bodyPart: 'Core',
    tags: ['Core', 'Back', 'Seated', 'Chair', 'Flexibility'],
    description:
      'A gentle rotational movement to improve spinal mobility and core flexibility.',
    steps: [
      'Sit upright with feet flat on the floor',
      'Cross your arms over your chest',
      'Slowly rotate your upper body to the right',
      'Hold for 2–3 seconds',
      'Return to center and rotate to the left',
      'Repeat 10 times on each side',
    ],
    benefits: [
      'Improves spinal rotation',
      'Strengthens core muscles',
      'Enhances posture',
      'Reduces back stiffness',
    ],
    tips: [
      'Keep hips facing forward throughout',
      'Do not twist further than comfortable',
      'Breathe out as you rotate',
    ],
  },
  {
    id: 'ce-5',
    categoryId: 'chair',
    name: 'Seated Leg Lifts',
    duration: '5 minutes',
    difficulty: 'Easy',
    bodyPart: 'Legs',
    tags: ['Legs', 'Quadriceps', 'Seated', 'Chair', 'Strength'],
    description:
      'Strengthens the quadriceps and hip flexors while keeping you safely seated.',
    steps: [
      'Sit near the edge of a sturdy chair',
      'Hold the sides of the chair for stability',
      'Straighten your right leg and lift it to hip height',
      'Hold for 3 seconds',
      'Lower slowly and repeat with the left leg',
      'Complete 10 repetitions on each side',
    ],
    benefits: [
      'Strengthens quadriceps',
      'Improves hip flexibility',
      'Supports knee joint health',
      'Low impact on joints',
    ],
    tips: [
      'Move slowly — no jerking motions',
      'Keep your core engaged',
      'Stop if knee pain occurs',
    ],
  },
  {
    id: 'ce-6',
    categoryId: 'chair',
    name: 'Wrist Circles',
    duration: '2 minutes',
    difficulty: 'Easy',
    bodyPart: 'Wrists',
    tags: ['Arms', 'Wrists', 'Seated', 'Chair', 'Flexibility'],
    description:
      'Small wrist rotations to maintain joint health and reduce stiffness in the hands and wrists.',
    steps: [
      'Sit comfortably with elbows bent at your sides',
      'Make loose fists with both hands',
      'Rotate both wrists clockwise 10 times',
      'Rotate counterclockwise 10 times',
      'Open hands wide and spread fingers',
      'Repeat the sequence twice',
    ],
    benefits: [
      'Maintains wrist flexibility',
      'Reduces joint stiffness',
      'Improves grip strength over time',
      'Helps with daily hand activities',
    ],
    tips: [
      'Keep movements gentle and pain-free',
      'Do not force the range of motion',
      'Warm up hands first by rubbing palms together',
    ],
  },
  {
    id: 'ce-7',
    categoryId: 'chair',
    name: 'Neck Tilts',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Neck',
    tags: ['Neck', 'Shoulders', 'Seated', 'Chair', 'Flexibility'],
    description:
      'Slow side-to-side neck tilts to relieve tension and improve cervical mobility.',
    steps: [
      'Sit tall with shoulders relaxed',
      'Slowly tilt your right ear toward your right shoulder',
      'Hold for 5 seconds — feel the gentle stretch on the left side',
      'Return head to center',
      'Tilt left ear toward left shoulder',
      'Hold for 5 seconds, then return to center',
      'Repeat 5 times on each side',
    ],
    benefits: [
      'Relieves neck tension',
      'Improves cervical flexibility',
      'Reduces headache risk',
      'Calming and relaxing',
    ],
    tips: [
      'Never roll your head in full circles',
      'Keep shoulders down and relaxed',
      'Move only as far as comfortable',
    ],
  },
  {
    id: 'ce-8',
    categoryId: 'chair',
    name: 'Seated Hip March',
    duration: '5 minutes',
    difficulty: 'Easy',
    bodyPart: 'Hips',
    tags: ['Hips', 'Legs', 'Seated', 'Chair', 'Cardio'],
    description:
      'An exaggerated marching motion that targets hip flexors and promotes pelvic stability while seated.',
    steps: [
      'Sit with a straight back, feet hip-width apart',
      'Place hands on your thighs for light support',
      'Lift your right knee high toward your chest',
      'Lower back to the floor',
      'Lift your left knee high toward your chest',
      'Alternate at a steady marching pace for 5 minutes',
    ],
    benefits: [
      'Strengthens hip flexors',
      'Improves pelvic stability',
      'Boosts cardiovascular activity',
      'Maintains hip mobility',
    ],
    tips: [
      'Sit on the edge of the chair for fuller range',
      'Pump opposite arms if comfortable',
      'Slow down if you feel out of breath',
    ],
  },
  {
    id: 'ce-9',
    categoryId: 'chair',
    name: 'Seated Side Bends',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Core',
    tags: ['Core', 'Obliques', 'Seated', 'Chair', 'Flexibility'],
    description:
      'Lateral bends that stretch the obliques and improve side-to-side spinal flexibility.',
    steps: [
      'Sit tall with feet flat on the floor',
      'Raise your right arm overhead',
      'Gently lean to the left, reaching your arm over',
      'Hold for 3 seconds and feel the stretch along your right side',
      'Return to upright, switch arms and lean to the right',
      'Repeat 8 times on each side',
    ],
    benefits: [
      'Stretches oblique muscles',
      'Improves lateral spinal mobility',
      'Reduces side stiffness',
      'Enhances posture awareness',
    ],
    tips: [
      'Do not bend forward or backward — only sideways',
      'Keep both hips on the seat',
      'Exhale as you lean',
    ],
  },
  {
    id: 'ce-10',
    categoryId: 'chair',
    name: 'Seated Calf Raises',
    duration: '4 minutes',
    difficulty: 'Easy',
    bodyPart: 'Calves',
    tags: ['Legs', 'Calves', 'Seated', 'Chair', 'Strength'],
    description:
      'Rise onto the balls of your feet while seated to strengthen calves and promote circulation.',
    steps: [
      'Sit with feet flat on the floor, hip-width apart',
      'Press through the balls of both feet and raise your heels',
      'Hold at the top for 2 seconds',
      'Lower heels back to the floor slowly',
      'Repeat 15 times',
      'Rest 30 seconds and complete 2 more sets',
    ],
    benefits: [
      'Strengthens calf muscles',
      'Promotes lower leg circulation',
      'Reduces risk of blood clots',
      'Supports ankle stability',
    ],
    tips: [
      'Move through the full range of motion',
      'Keep toes pointing forward',
      'Can also be done one foot at a time',
    ],
  },
  {
    id: 'ce-11',
    categoryId: 'chair',
    name: 'Chair Yoga Breathing',
    duration: '5 minutes',
    difficulty: 'Easy',
    bodyPart: 'Full Body',
    tags: ['Full Body', 'Seated', 'Chair', 'Relaxation', 'Warm-up'],
    description:
      'Deep diaphragmatic breathing combined with gentle arm movements to relax the body and mind.',
    steps: [
      'Sit comfortably with hands resting on your lap',
      'Close your eyes or soften your gaze',
      'Inhale slowly through your nose for 4 counts',
      'Raise both arms overhead as you inhale',
      'Exhale slowly through your mouth for 6 counts',
      'Lower arms to your lap as you exhale',
      'Repeat for 5 minutes',
    ],
    benefits: [
      'Reduces stress and anxiety',
      'Improves lung capacity',
      'Promotes relaxation',
      'Improves oxygen circulation',
    ],
    tips: [
      'Focus on slow, full breaths',
      'Do not hold your breath',
      'Ideal as a warm-up or cool-down',
    ],
  },
  {
    id: 'ce-12',
    categoryId: 'chair',
    name: 'Seated Overhead Reach',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Shoulders',
    tags: ['Shoulders', 'Arms', 'Seated', 'Chair', 'Flexibility'],
    description:
      'Alternate overhead arm reaches to improve shoulder mobility and upper body strength.',
    steps: [
      'Sit tall with arms at your sides',
      'Raise your right arm straight overhead',
      'Reach as high as comfortable, elongating your spine',
      'Lower slowly to your side',
      'Raise your left arm overhead',
      'Alternate 12 times on each side',
    ],
    benefits: [
      'Improves shoulder range of motion',
      'Lengthens the spine',
      'Strengthens upper arms',
      'Improves posture',
    ],
    tips: [
      'Keep your core engaged as you reach',
      'Do not arch your lower back',
      'Stop if you feel shoulder discomfort',
    ],
  },

  // ── Balance ────────────────────────────────────────────────────────────────
  {
    id: 'ba-1',
    categoryId: 'balance',
    name: 'Standing Balance',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Full Body',
    tags: ['Full Body', 'Legs', 'Standing', 'Balance', 'Fall Prevention'],
    description:
      'Stand on one foot at a time to challenge and improve overall balance and stability.',
    steps: [
      'Stand behind a sturdy chair and hold the back lightly',
      'Shift your weight to your right foot',
      'Slowly lift your left foot off the floor',
      'Hold for 10–30 seconds',
      'Lower your foot and shift to the left side',
      'Repeat 5 times on each side',
    ],
    benefits: [
      'Improves single-leg balance',
      'Reduces fall risk',
      'Strengthens ankle and hip stabilizers',
      'Builds body awareness',
    ],
    tips: [
      'Keep a chair or wall within reach at all times',
      'Focus on a fixed point to help balance',
      'Start with shorter holds and build up',
    ],
  },
  {
    id: 'ba-2',
    categoryId: 'balance',
    name: 'Heel-Toe Walk',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Legs',
    tags: ['Legs', 'Feet', 'Standing', 'Balance', 'Coordination'],
    description:
      'Walk in a straight line placing heel directly in front of toe to challenge dynamic balance.',
    steps: [
      'Stand near a wall or hallway for safety',
      'Place your right heel directly in front of your left toe',
      'Shift your weight forward onto the right foot',
      'Bring the left heel in front of the right toe',
      'Continue for 10 steps forward',
      'Turn carefully and walk back',
    ],
    benefits: [
      'Improves dynamic balance',
      'Strengthens stabilizing muscles',
      'Reduces fall risk while walking',
      'Builds coordination',
    ],
    tips: [
      'Keep arms out to your sides for balance',
      'Walk slowly — speed is not the goal',
      'Use a wall for support if needed',
    ],
  },
  {
    id: 'ba-3',
    categoryId: 'balance',
    name: 'Single Leg Stand',
    duration: '4 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Legs',
    tags: ['Legs', 'Hips', 'Standing', 'Balance', 'Fall Prevention'],
    description:
      'A classic balance exercise to strengthen stabilizing muscles and improve proprioception.',
    steps: [
      'Stand with feet together, holding a chair back',
      'Slowly lift your right foot, bending knee slightly',
      'Hold for 10–20 seconds',
      'Lower foot gently',
      'Repeat on the left side',
      'Complete 3 repetitions on each side',
    ],
    benefits: [
      'Builds single-leg strength',
      'Improves proprioception',
      'Supports hip stability',
      'Reduces fall risk',
    ],
    tips: [
      'Do not lock the standing knee',
      'Keep your core gently engaged',
      'Progress by using fingertips only on the chair',
    ],
  },
  {
    id: 'ba-4',
    categoryId: 'balance',
    name: 'Weight Shifts',
    duration: '4 minutes',
    difficulty: 'Easy',
    bodyPart: 'Legs',
    tags: ['Legs', 'Hips', 'Standing', 'Balance', 'Fall Prevention'],
    description:
      'Slow side-to-side weight shifts to practice controlled balance transitions.',
    steps: [
      'Stand with feet shoulder-width apart, hands on a chair back',
      'Slowly shift your weight to the right foot',
      'Lift your left heel slightly off the floor',
      'Hold for 5 seconds',
      'Slowly shift back to center',
      'Repeat to the left side — 10 repetitions each side',
    ],
    benefits: [
      'Builds lateral stability',
      'Improves weight transfer ability',
      'Prepares for more challenging balance exercises',
      'Reduces sideways fall risk',
    ],
    tips: [
      'Move slowly and with control',
      'Do not lean — keep your torso upright',
      'Breathe steadily throughout',
    ],
  },
  {
    id: 'ba-5',
    categoryId: 'balance',
    name: 'Tightrope Walk',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Legs',
    tags: ['Legs', 'Feet', 'Standing', 'Balance', 'Coordination'],
    description:
      'Walk forward along a straight line with feet together to challenge coordination and focus.',
    steps: [
      'Place a strip of tape on the floor or use a hallway edge',
      'Stand at one end with hands out to the sides',
      'Step forward placing one foot directly in front of the other',
      'Focus on a fixed point in the distance',
      'Walk 10 steps forward, pause, and walk back',
      'Complete 3 rounds',
    ],
    benefits: [
      'Improves walking balance',
      'Challenges coordination',
      'Builds concentration',
      'Strengthens foot and ankle muscles',
    ],
    tips: [
      'Walk near a wall for safety',
      'Do not look down at your feet',
      'Take your time — there is no rush',
    ],
  },
  {
    id: 'ba-6',
    categoryId: 'balance',
    name: 'Side Steps',
    duration: '5 minutes',
    difficulty: 'Easy',
    bodyPart: 'Hips',
    tags: ['Hips', 'Legs', 'Standing', 'Balance', 'Coordination'],
    description:
      'Lateral stepping to strengthen the hip abductors and improve side-to-side balance.',
    steps: [
      'Stand with feet together, hands on a chair for support',
      'Step to the right with your right foot',
      'Bring your left foot to meet the right',
      'Take 5 steps to the right',
      'Reverse and take 5 steps to the left',
      'Repeat for 5 minutes',
    ],
    benefits: [
      'Strengthens hip abductors',
      'Improves lateral balance',
      'Reduces side-fall risk',
      'Safe, low-impact movement',
    ],
    tips: [
      'Keep feet pointed forward',
      'Do not cross feet during the exercise',
      'Increase step width for more challenge',
    ],
  },
  {
    id: 'ba-7',
    categoryId: 'balance',
    name: 'Backward Walking',
    duration: '4 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Legs',
    tags: ['Legs', 'Quadriceps', 'Standing', 'Balance', 'Coordination'],
    description:
      'Walking backward in a safe space to activate different balance pathways and build stability.',
    steps: [
      'Clear the area and walk near a wall or have a spotter',
      'Stand tall with hands slightly out at your sides',
      'Step backward with your right foot, placing toe then heel',
      'Bring the left foot back to meet it',
      'Continue walking backward for 10 steps',
      'Pause, turn safely, and repeat',
    ],
    benefits: [
      'Activates different balance muscles',
      'Improves proprioception',
      'Strengthens quadriceps eccentrically',
      'Challenges the brain-balance connection',
    ],
    tips: [
      'Ensure the path is clear before starting',
      'Have a helper nearby if unsure',
      'Stop immediately if you feel dizzy',
    ],
  },
  {
    id: 'ba-8',
    categoryId: 'balance',
    name: 'Tandem Stance',
    duration: '3 minutes',
    difficulty: 'Moderate',
    tags: ['Full Body', 'Legs', 'Standing', 'Balance', 'Fall Prevention'],
    bodyPart: 'Full Body',
    description:
      'Stand with one foot directly in front of the other to challenge the narrow base of support.',
    steps: [
      'Hold a chair back with one hand',
      'Place your right foot directly in front of your left, heel to toe',
      'Stand tall and hold for 10–20 seconds',
      'Switch — place left foot in front of right',
      'Hold for 10–20 seconds',
      'Repeat 3 times on each side',
    ],
    benefits: [
      'Challenges narrow-base balance',
      'Improves foot placement awareness',
      'Reduces stair-fall risk',
      'Builds ankle strength',
    ],
    tips: [
      'Use fingertip contact on the chair, not a tight grip',
      'Gaze at a fixed point straight ahead',
      'Progress to no hand support as balance improves',
    ],
  },

  // ── Flexibility ────────────────────────────────────────────────────────────
  {
    id: 'fl-1',
    categoryId: 'flexibility',
    name: 'Neck Stretches',
    duration: '4 minutes',
    difficulty: 'Easy',
    bodyPart: 'Neck',
    tags: ['Neck', 'Upper Back', 'Flexibility', 'Stretching', 'Posture'],
    description:
      'Gentle forward, backward, and side neck stretches to release tension and improve range of motion.',
    steps: [
      'Sit tall or stand with shoulders relaxed',
      'Slowly drop your chin to your chest — hold 10 seconds',
      'Return to center',
      'Gently tilt your head back, looking up — hold 5 seconds',
      'Return to center',
      'Tilt right ear to right shoulder — hold 10 seconds, then left',
    ],
    benefits: [
      'Releases neck and upper back tension',
      'Improves cervical range of motion',
      'Reduces stiffness from poor posture',
      'Calming effect',
    ],
    tips: [
      'Never roll the head in full circles',
      'Move slowly and gently',
      'If you feel pain or tingling, stop immediately',
    ],
  },
  {
    id: 'fl-2',
    categoryId: 'flexibility',
    name: 'Shoulder Rolls',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Shoulders',
    tags: ['Shoulders', 'Upper Back', 'Flexibility', 'Stretching', 'Warm-up'],
    description:
      'Circular shoulder movements to loosen the shoulder girdle and relieve upper body tension.',
    steps: [
      'Sit or stand comfortably with arms relaxed at your sides',
      'Slowly roll both shoulders forward in a large circle',
      'Complete 8 forward rolls',
      'Reverse and roll backward 8 times',
      'Finish by squeezing shoulders up to ears and releasing',
      'Repeat the sequence twice',
    ],
    benefits: [
      'Loosens tight shoulder muscles',
      'Relieves upper back tension',
      'Improves shoulder mobility',
      'Great warm-up exercise',
    ],
    tips: [
      'Make the circles as large as comfortable',
      'Keep your neck long — do not scrunch',
      'Breathe deeply throughout',
    ],
  },
  {
    id: 'fl-3',
    categoryId: 'flexibility',
    name: 'Gentle Back Stretch',
    duration: '5 minutes',
    difficulty: 'Easy',
    bodyPart: 'Back',
    tags: ['Back', 'Hamstrings', 'Seated', 'Flexibility', 'Stretching'],
    description:
      'A seated forward bend to gently stretch the lower back and hamstrings.',
    steps: [
      'Sit at the edge of a sturdy chair, feet hip-width apart',
      'Take a deep breath in and sit tall',
      'Exhale and slowly lean your upper body forward over your thighs',
      'Let your arms hang toward the floor',
      'Hold for 15–20 seconds, breathing deeply',
      'Slowly roll back up to sitting — repeat 3 times',
    ],
    benefits: [
      'Stretches lower back muscles',
      'Relieves compression in the spine',
      'Gently stretches hamstrings',
      'Promotes relaxation',
    ],
    tips: [
      'Do not bounce — hold the stretch steady',
      'Bend from the hips, not the waist',
      'Avoid if you have uncontrolled high blood pressure',
    ],
  },
  {
    id: 'fl-4',
    categoryId: 'flexibility',
    name: 'Hip Flexor Stretch',
    duration: '4 minutes',
    difficulty: 'Easy',
    bodyPart: 'Hips',
    tags: ['Hips', 'Legs', 'Flexibility', 'Stretching', 'Posture'],
    description:
      'A seated stretch targeting the front of the hips, which often becomes tight from prolonged sitting.',
    steps: [
      'Sit sideways on the edge of a chair',
      'Slide the outside leg back so the knee approaches the floor',
      'Keep your front foot flat on the floor',
      'Sit tall and gently press your hips forward until you feel a stretch',
      'Hold for 20–30 seconds',
      'Carefully switch sides and repeat',
    ],
    benefits: [
      'Stretches tight hip flexors',
      'Improves posture',
      'Reduces lower back discomfort',
      'Improves walking stride',
    ],
    tips: [
      'Hold a chair or wall for balance',
      'Do not arch your lower back excessively',
      'Stretch should be felt in the front of the hip — not the knee',
    ],
  },
  {
    id: 'fl-5',
    categoryId: 'flexibility',
    name: 'Hamstring Stretch',
    duration: '4 minutes',
    difficulty: 'Easy',
    bodyPart: 'Legs',
    tags: ['Legs', 'Hamstrings', 'Seated', 'Flexibility', 'Stretching'],
    description:
      'A seated stretch for the back of the thigh to improve leg flexibility and reduce knee discomfort.',
    steps: [
      'Sit toward the front of a chair',
      'Extend your right leg straight in front, heel on the floor',
      'Flex your foot — toes pointing up',
      'Sit tall and gently lean forward at the hips',
      'Feel the stretch behind your right thigh — hold 20 seconds',
      'Return to sit and repeat with the left leg',
    ],
    benefits: [
      'Improves hamstring flexibility',
      'Reduces lower back tension',
      'Supports knee joint health',
      'Helps with walking and stair climbing',
    ],
    tips: [
      'Keep your back straight — do not round the spine',
      'Never bounce the stretch',
      'A mild pull is fine — sharp pain is not',
    ],
  },
  {
    id: 'fl-6',
    categoryId: 'flexibility',
    name: 'Calf Stretch',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Calves',
    tags: ['Legs', 'Calves', 'Standing', 'Flexibility', 'Stretching'],
    description:
      'A standing wall stretch for the calf muscles to prevent tightness and support ankle mobility.',
    steps: [
      'Stand facing a wall, hands pressed flat against it',
      'Step your right foot back about 2 feet',
      'Keep your right heel flat on the floor',
      'Gently bend your left knee and lean toward the wall',
      'Feel the stretch in your right calf — hold 20 seconds',
      'Switch legs and repeat 3 times on each side',
    ],
    benefits: [
      'Stretches calf muscles',
      'Improves ankle flexibility',
      'Reduces risk of calf cramps',
      'Supports healthy walking gait',
    ],
    tips: [
      'Keep the back heel firmly on the floor',
      'Keep both feet pointing forward',
      'Use a chair for balance if a wall is not available',
    ],
  },
  {
    id: 'fl-7',
    categoryId: 'flexibility',
    name: 'Chest Opener',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Chest',
    tags: ['Chest', 'Shoulders', 'Seated', 'Flexibility', 'Posture'],
    description:
      'A seated stretch that opens the chest and counteracts the forward slump of daily activities.',
    steps: [
      'Sit at the front of a chair, spine tall',
      'Interlace fingers behind your back',
      'Squeeze shoulder blades together',
      'Gently lift your hands away from your back',
      'Open your chest and look slightly upward',
      'Hold 10–15 seconds, release, repeat 5 times',
    ],
    benefits: [
      'Stretches chest and front shoulders',
      'Counteracts poor posture',
      'Improves breathing capacity',
      'Relieves upper back tightness',
    ],
    tips: [
      'Do not strain your neck backward',
      'If hands cannot clasp, use a towel between them',
      'Breathe deeply into the chest during the stretch',
    ],
  },
  {
    id: 'fl-8',
    categoryId: 'flexibility',
    name: 'Quadriceps Stretch',
    duration: '4 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Legs',
    tags: ['Legs', 'Quadriceps', 'Standing', 'Flexibility', 'Stretching'],
    description:
      'Standing stretch for the front of the thigh to maintain knee health and walking ease.',
    steps: [
      'Stand behind a chair and hold the back with your left hand',
      'Bend your right knee and hold your ankle with your right hand',
      'Stand tall, bringing the right heel toward your buttock',
      'Feel the stretch in the front of your right thigh',
      'Hold 20–30 seconds, lower the foot gently',
      'Repeat on the left side — 3 sets each',
    ],
    benefits: [
      'Stretches quadriceps muscles',
      'Reduces knee discomfort',
      'Supports walking stability',
      'Improves stair climbing ease',
    ],
    tips: [
      'Keep your standing knee slightly soft',
      'Stand tall — do not lean forward',
      'If unable to reach ankle, use a towel looped around the ankle',
    ],
  },
  {
    id: 'fl-9',
    categoryId: 'flexibility',
    name: 'Side Neck Stretch',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Neck',
    tags: ['Neck', 'Shoulders', 'Flexibility', 'Stretching', 'Posture'],
    description:
      'A deeper lateral neck stretch using gentle hand pressure to release tight upper trapezius muscles.',
    steps: [
      'Sit tall with right hand resting in your lap',
      'Place left hand gently on top of your head',
      'Slowly tilt your left ear toward your left shoulder',
      'Apply very light downward pressure with your left hand',
      'Hold 20 seconds — feel the stretch on the right side of your neck',
      'Release and switch sides — repeat twice each',
    ],
    benefits: [
      'Releases upper trapezius tightness',
      'Reduces tension headaches',
      'Improves lateral neck flexibility',
      'Relieves shoulder tension',
    ],
    tips: [
      'Use only the lightest hand pressure',
      'Do not force the stretch — let gravity help',
      'Stop immediately if tingling or pain occurs',
    ],
  },
  {
    id: 'fl-10',
    categoryId: 'flexibility',
    name: 'Upper Back Stretch',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Back',
    tags: ['Back', 'Upper Back', 'Seated', 'Flexibility', 'Posture'],
    description:
      'A seated thoracic stretch to relieve upper back stiffness and improve spinal extension.',
    steps: [
      'Sit toward the back of a chair with lumbar support',
      'Cross your arms over your chest',
      'Allow your upper back to gently arch over the top of the chair back',
      'Hold for 5–10 seconds as you breathe deeply',
      'Return to upright and repeat 5 times',
      'Move up or down the chair to target different thoracic levels',
    ],
    benefits: [
      'Stretches thoracic spine',
      'Relieves upper back stiffness',
      'Counters forward posture',
      'Improves breathing mechanics',
    ],
    tips: [
      'Support your head with your hands if needed',
      'Arch over the chair back, not the lower back',
      'Stop if you feel sharp pain',
    ],
  },

  // ── Strength ───────────────────────────────────────────────────────────────
  {
    id: 'st-1',
    categoryId: 'strength',
    name: 'Seated Knee Extensions',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Legs',
    tags: ['Legs', 'Quadriceps', 'Seated', 'Strength', 'Chair'],
    description:
      'Strengthens the quadriceps by straightening the leg against gravity while safely seated.',
    steps: [
      'Sit near the edge of a sturdy chair',
      'Place hands on your thighs or grip the seat sides',
      'Slowly straighten your right leg until it is parallel to the floor',
      'Flex your foot — toes toward the ceiling',
      'Hold for 3 seconds, then lower slowly',
      'Complete 12 repetitions on each side for 3 sets',
    ],
    benefits: [
      'Strengthens quadriceps',
      'Supports knee joint health',
      'Improves ability to rise from a chair',
      'Low impact on joints',
    ],
    tips: [
      'Do not swing the leg — use muscle control',
      'Flex the foot to also engage the shin muscles',
      'Rest 60 seconds between sets',
    ],
  },
  {
    id: 'st-2',
    categoryId: 'strength',
    name: 'Wall Push-ups',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Arms',
    tags: ['Arms', 'Chest', 'Triceps', 'Standing', 'Strength'],
    description:
      'An upright version of the push-up using the wall to build chest, shoulder, and arm strength safely.',
    steps: [
      'Stand facing a wall, arms length away',
      'Place palms flat on the wall at shoulder height and width',
      'Step back until arms are almost straight',
      'Bend your elbows and lean your chest toward the wall',
      'Push back to the start position',
      'Complete 10–15 repetitions for 3 sets',
    ],
    benefits: [
      'Strengthens chest and triceps',
      'Improves pushing strength',
      'Builds functional upper body strength',
      'Prepares for more challenging push-ups',
    ],
    tips: [
      'Keep your body in a straight line — do not let hips sag',
      'Engage your core throughout',
      'Move closer to the wall to make it easier',
    ],
  },
  {
    id: 'st-3',
    categoryId: 'strength',
    name: 'Bicep Curls',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Arms',
    tags: ['Arms', 'Biceps', 'Strength', 'Weights', 'Seated'],
    description:
      'Classic bicep curls with light hand weights or a resistance band to build arm strength.',
    steps: [
      'Sit or stand with a light weight (1–3 lb) in each hand',
      'Keep elbows at your sides, palms facing up',
      'Slowly bend both elbows and curl the weights up to your shoulders',
      'Squeeze the biceps at the top',
      'Slowly lower back to the start',
      'Complete 12 repetitions for 3 sets',
    ],
    benefits: [
      'Strengthens bicep muscles',
      'Improves ability to carry grocery bags',
      'Maintains arm muscle mass',
      'Easy to adjust resistance',
    ],
    tips: [
      'Keep your elbows still — do not swing them forward',
      'Use a weight that feels challenging but controlled',
      'Breathe out on the curl, in on the lower',
    ],
  },
  {
    id: 'st-4',
    categoryId: 'strength',
    name: 'Resistance Band Rows',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Back',
    tags: ['Back', 'Shoulders', 'Seated', 'Strength', 'Resistance Band'],
    description:
      'Pulling a resistance band to strengthen the upper and mid-back muscles from a seated position.',
    steps: [
      'Sit tall with legs extended, loop a resistance band around your feet',
      'Hold one end of the band in each hand',
      'Start with arms extended forward',
      'Pull both hands toward your sides, squeezing shoulder blades together',
      'Hold 2 seconds, then slowly return forward',
      'Complete 12 repetitions for 3 sets',
    ],
    benefits: [
      'Strengthens mid and upper back',
      'Improves posture',
      'Counters forward shoulder rounding',
      'Functional pulling strength',
    ],
    tips: [
      'Sit tall — do not round your lower back',
      'Drive elbows back, not up',
      'If no band, use a folded towel and pull isometrically',
    ],
  },
  {
    id: 'st-5',
    categoryId: 'strength',
    name: 'Sit to Stand',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Legs',
    tags: ['Legs', 'Quadriceps', 'Glutes', 'Strength', 'Functional'],
    description:
      'The most functional lower body exercise — strengthens the legs and builds the ability to rise from a chair safely.',
    steps: [
      'Sit at the front of a sturdy chair, feet hip-width apart',
      'Cross your arms over your chest or hold them forward',
      'Lean slightly forward from the hips',
      'Press through your heels and stand up fully',
      'Pause standing for 1 second',
      'Slowly lower back to sit — take 3 seconds going down',
      'Complete 10–15 repetitions for 2–3 sets',
    ],
    benefits: [
      'Strengthens quadriceps and glutes',
      'Improves ability to rise from chairs and toilets',
      'Reduces fall risk',
      'Builds functional independence',
    ],
    tips: [
      'Keep chair against a wall for safety',
      'Do not use your hands to push up (unless necessary)',
      'Lower slowly — the descent builds strength too',
    ],
  },
  {
    id: 'st-6',
    categoryId: 'strength',
    name: 'Tricep Dips',
    duration: '4 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Arms',
    tags: ['Arms', 'Triceps', 'Strength', 'Chair', 'Functional'],
    description:
      'Use the edge of a chair to strengthen the triceps (back of the arms) for better pushing ability.',
    steps: [
      'Sit at the front edge of a sturdy chair',
      'Place palms on the seat edge, fingers forward',
      'Slide your hips off the chair',
      'Lower your body by bending your elbows to about 90 degrees',
      'Straighten your arms to push back up',
      'Complete 8–12 repetitions for 2–3 sets',
    ],
    benefits: [
      'Strengthens triceps',
      'Improves pushing strength',
      'Helps with rising from chairs',
      'Builds functional arm strength',
    ],
    tips: [
      'Keep your back close to the chair',
      'Do not lower too far — just to 90 degrees',
      'Ensure the chair is stable and will not slide',
    ],
  },
  {
    id: 'st-7',
    categoryId: 'strength',
    name: 'Shoulder Press',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Shoulders',
    tags: ['Shoulders', 'Arms', 'Strength', 'Weights', 'Seated'],
    description:
      'Overhead pressing with light weights to strengthen shoulders and improve ability to reach high shelves.',
    steps: [
      'Sit tall with a light weight in each hand (1–3 lb)',
      'Raise hands to shoulder height, elbows bent at 90 degrees, palms forward',
      'Press both hands overhead until arms are nearly straight',
      'Hold 1 second at the top',
      'Slowly lower back to shoulder height',
      'Complete 12 repetitions for 3 sets',
    ],
    benefits: [
      'Strengthens deltoid shoulders',
      'Improves overhead reach',
      'Maintains ability to put items on shelves',
      'Builds upper body strength',
    ],
    tips: [
      'Do not lock elbows at the top',
      'Keep your core engaged so you do not arch back',
      'Use lighter weights if you feel shoulder discomfort',
    ],
  },
  {
    id: 'st-8',
    categoryId: 'strength',
    name: 'Lateral Raises',
    duration: '4 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Shoulders',
    tags: ['Shoulders', 'Arms', 'Strength', 'Weights', 'Seated'],
    description:
      'Raising light weights to the sides to strengthen the outer shoulder muscles.',
    steps: [
      'Sit or stand with a light weight in each hand, arms at your sides',
      'Palms face inward (toward your hips)',
      'Slowly raise both arms out to the sides to shoulder height',
      'Lead with the elbows, keep a slight bend in the arms',
      'Hold 1 second, then lower slowly over 3 seconds',
      'Complete 12 repetitions for 3 sets',
    ],
    benefits: [
      'Strengthens lateral deltoids',
      'Improves shoulder width and stability',
      'Supports daily reaching movements',
      'Protects the shoulder joint',
    ],
    tips: [
      'Use very light weights — 1–2 lb is enough to start',
      'Do not shrug shoulders as you raise',
      'Lower slowly for greater benefit',
    ],
  },
  {
    id: 'st-9',
    categoryId: 'strength',
    name: 'Glute Squeezes',
    duration: '3 minutes',
    difficulty: 'Easy',
    bodyPart: 'Hips',
    tags: ['Hips', 'Glutes', 'Strength', 'Isometric', 'Seated'],
    description:
      'Isometric glute contractions that can be done seated or standing to activate and strengthen hip muscles.',
    steps: [
      'Sit or stand comfortably',
      'Squeeze your glute (buttock) muscles together tightly',
      'Hold the squeeze for 5 seconds',
      'Release and rest for 3 seconds',
      'Repeat 15 times',
      'Complete 3 sets with 30-second rest between sets',
    ],
    benefits: [
      'Activates and strengthens glutes',
      'Improves hip stability',
      'Reduces lower back discomfort',
      'Can be done anywhere, anytime',
    ],
    tips: [
      'Focus on squeezing only the glutes, not the thighs',
      'Breathe normally throughout',
      'Excellent exercise to do while sitting for long periods',
    ],
  },
  {
    id: 'st-10',
    categoryId: 'strength',
    name: 'Standing Calf Raises',
    duration: '4 minutes',
    difficulty: 'Easy',
    bodyPart: 'Calves',
    tags: ['Legs', 'Calves', 'Standing', 'Strength', 'Balance'],
    description:
      'Stand and rise onto the balls of the feet to strengthen calf muscles and improve balance.',
    steps: [
      'Stand behind a chair, holding the back lightly for balance',
      'Feet hip-width apart, toes pointing forward',
      'Slowly rise onto the balls of both feet',
      'Hold at the top for 2 seconds',
      'Lower heels back to the floor slowly over 3 seconds',
      'Complete 15 repetitions for 3 sets',
    ],
    benefits: [
      'Strengthens gastrocnemius and soleus muscles',
      'Improves push-off strength for walking',
      'Reduces risk of calf cramps',
      'Challenges balance simultaneously',
    ],
    tips: [
      'Use only fingertips on the chair — not a tight grip',
      'Rise as high as possible on the balls of the feet',
      'Lower slowly — the descent builds strength',
    ],
  },
  {
    id: 'st-11',
    categoryId: 'strength',
    name: 'Chest Press',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Chest',
    tags: ['Chest', 'Arms', 'Shoulders', 'Strength', 'Weights'],
    description:
      'A seated chest press with light weights to build pushing strength and upper body endurance.',
    steps: [
      'Sit tall holding a light weight in each hand',
      'Bring hands to chest level, elbows flared out',
      'Press both arms forward until nearly straight',
      'Hold 1 second at the front',
      'Slowly pull elbows back to chest level',
      'Complete 12 repetitions for 3 sets',
    ],
    benefits: [
      'Strengthens chest and front shoulders',
      'Improves pushing and door-opening ability',
      'Builds upper body endurance',
      'Supports posture',
    ],
    tips: [
      'Keep shoulders down throughout the movement',
      'Do not fully lock elbows at the front',
      'Breathe out on the press, in on the return',
    ],
  },
  {
    id: 'st-12',
    categoryId: 'strength',
    name: 'Back Extensions',
    duration: '4 minutes',
    difficulty: 'Easy',
    bodyPart: 'Back',
    tags: ['Back', 'Core', 'Seated', 'Strength', 'Posture'],
    description:
      'Gentle seated back extensions to strengthen the lower back extensors and improve spinal stability.',
    steps: [
      'Sit at the front of a chair, feet hip-width apart',
      'Cross arms over chest or place hands behind your head',
      'Sit tall and then gently lean your upper body slightly backward',
      'Hold 2 seconds — feel your back muscles engage',
      'Return to upright slowly',
      'Complete 12 repetitions for 2 sets',
    ],
    benefits: [
      'Strengthens lower back extensors',
      'Reduces low back fatigue',
      'Improves spinal stability',
      'Supports upright posture',
    ],
    tips: [
      'Do not lean back too far — just a gentle tilt',
      'Avoid if you have acute lower back pain',
      'Keep your core engaged throughout',
    ],
  },
  {
    id: 'st-13',
    categoryId: 'strength',
    name: 'Hip Abduction',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Hips',
    tags: ['Hips', 'Legs', 'Standing', 'Strength', 'Balance'],
    description:
      'Standing leg lifts to the side to strengthen the hip abductors and improve lateral stability.',
    steps: [
      'Stand behind a chair, holding the back with both hands',
      'Shift weight to your left foot',
      'Slowly lift your right leg out to the side, keeping toes forward',
      'Raise to about 45 degrees — do not lean to the side',
      'Hold 2 seconds, lower slowly',
      'Complete 12 repetitions on each side for 3 sets',
    ],
    benefits: [
      'Strengthens hip abductors (outer hips)',
      'Improves lateral stability',
      'Reduces hip pain over time',
      'Supports walking and stair climbing',
    ],
    tips: [
      'Keep your standing leg slightly soft, not locked',
      'Move the leg — not your torso',
      'Use a resistance band above the knees for more challenge',
    ],
  },
  {
    id: 'st-14',
    categoryId: 'strength',
    name: 'Front Raises',
    duration: '4 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Shoulders',
    tags: ['Shoulders', 'Arms', 'Strength', 'Weights', 'Seated'],
    description:
      'Raise light weights forward to shoulder height to strengthen the front of the shoulders.',
    steps: [
      'Sit or stand with a light weight in each hand, arms at your sides',
      'Palms facing downward',
      'Slowly raise both arms straight in front to shoulder height',
      'Hold 1 second at the top',
      'Lower slowly over 3 seconds',
      'Complete 12 repetitions for 3 sets',
    ],
    benefits: [
      'Strengthens anterior deltoids',
      'Improves forward reach ability',
      'Supports cooking and daily tasks',
      'Builds shoulder endurance',
    ],
    tips: [
      'Keep arms slightly soft — do not lock elbows',
      'Do not use momentum — lift with muscle control',
      'Use 1–2 lb weights to start',
    ],
  },
  {
    id: 'st-15',
    categoryId: 'strength',
    name: 'Seated Row',
    duration: '5 minutes',
    difficulty: 'Moderate',
    bodyPart: 'Back',
    tags: ['Back', 'Shoulders', 'Seated', 'Strength', 'Resistance Band'],
    description:
      'A resistance band rowing exercise that strengthens the entire back and improves posture from a seated position.',
    steps: [
      'Sit on a chair with legs extended, band looped around both feet',
      'Hold the band ends with both hands, arms extended',
      'Sit tall and pull both hands toward your torso, bending elbows',
      'Squeeze shoulder blades together at the end of the pull',
      'Hold 2 seconds, then slowly release arms forward',
      'Complete 12 repetitions for 3 sets',
    ],
    benefits: [
      'Strengthens upper and lower back',
      'Improves posture significantly',
      'Builds pulling strength for daily tasks',
      'Low impact on joints',
    ],
    tips: [
      'Keep your back straight — no rounding',
      'Focus on squeezing the shoulder blades — not just bending the elbows',
      'Loop band around a table leg if it slips off feet',
    ],
  },
];

// ── Query helpers (mirrors Firestore API shape) ────────────────────────────

/** Get a single exercise by ID. Returns undefined if not found. */
export function getExerciseById(id: string): ExerciseRecord | undefined {
  return exercisesDB.find(ex => ex.id === id);
}

/** Get all exercises belonging to a category. */
export function getExercisesByCategory(categoryId: CategoryId): ExerciseRecord[] {
  return exercisesDB.filter(ex => ex.categoryId === categoryId);
}

/** Get all exercises whose IDs are in the provided list (preserves order). */
export function getExercisesByIds(ids: string[]): ExerciseRecord[] {
  return ids
    .map(id => exercisesDB.find(ex => ex.id === id))
    .filter((ex): ex is ExerciseRecord => ex !== undefined);
}

/** Get all exercises that include the given tag (case-insensitive). */
export function getExercisesByTag(tag: string): ExerciseRecord[] {
  const lower = tag.toLowerCase();
  return exercisesDB.filter(ex =>
    ex.tags.some(t => t.toLowerCase() === lower),
  );
}
