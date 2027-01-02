// Exercise library, calories, and the exercises for one part of a workout.
// MET values come from the 2024 Adult Compendium of Physical Activities.

import { MORE, PARTS_OF, CALM_MOVES } from './moves.js';

// What a person can have at home, with a picture.
export const GEAR = { none: 'No equipment', dumbbell: 'Dumbbell', band: 'Band', kettlebell: 'Kettlebell' };
export const GEAR_LOOK = { none: 'pushup', dumbbell: 'curl', band: 'pullapartband', kettlebell: 'swing' };

// A workout is made of parts of 30 minutes. These are the times a person can pick.
export const PART_MINUTES = 30;
export const TIMES = [30, 60, 90, 120];
// What a part can be. Weight training then asks for a body part.
export const KINDS = {
  cardio: { name: 'Cardio', anim: 'run' },
  weights: { name: 'Weight training', anim: 'curl' },
  hiit: { name: 'HIIT', anim: 'jacks', avoid: ['joints', 'pregnant', 'heart'] },
  yoga: { name: 'Yoga', tile: 'Yoga, Pilates, stretching', anim: 'warrior' },
};
// The slow kinds that are done one by one. They all stand behind the tile for yoga.
export const CALM = {
  poses: { name: 'Yoga', tile: 'Yoga poses', anim: 'ytree' },
  stretches: { name: 'Stretching', tile: 'Stretching', anim: 'sidehold' },
  pilates: { name: 'Pilates', tile: 'Pilates', anim: 'legpullin' },
  balance: { name: 'Balance', tile: 'Balance', anim: 'oneleg' },
};
// Before and after every workout, 5 minutes each. They come on top of the minutes a person picks.
export const AROUND = { warmup: { name: 'Warm-up', block: -1 }, cooldown: { name: 'Cool-down', block: 99 } };
export const AROUND_MINUTES = 5;
export const isAround = (item) => !!AROUND[item.part];
// A workout without its warm-up and cool-down
export const mainOf = (list) => list.filter((i) => !isAround(i));

// mode: reps (sets of repeats) or time (sets of seconds)
const E = (id, name, equip, pattern, anim, level, met, mode, amount, steps, avoid = []) =>
  ({ id, name, equip, parts: (PARTS_OF[id] || '').split(','), pattern, anim, level, met, mode, amount, steps, avoid });

// Body parts a person can pick, with a picture.
export const PARTS = {
  chest: { name: 'Chest', anim: 'pushup' },
  back: { name: 'Back', anim: 'row' },
  shoulders: { name: 'Shoulders', anim: 'press' },
  biceps: { name: 'Biceps', anim: 'curl' },
  triceps: { name: 'Triceps', anim: 'triceps' },
  forearms: { name: 'Forearms', anim: 'wristdb' },
  abs: { name: 'Abs', anim: 'crunch' },
  lowback: { name: 'Lower back', anim: 'cobra' },
  glutes: { name: 'Glutes', anim: 'bridge' },
  legs: { name: 'Legs', anim: 'squat' },
  calves: { name: 'Calves', anim: 'calf' },
};

export const EXERCISES = [
  // No equipment
  E('squat', 'Squat', 'none', 'squat', 'squat', 1, 3.8, 'reps', 12, ['Feet as wide as your shoulders.', 'Sit back like on a chair.', 'Push the floor to stand up.']),
  E('chairsquat', 'Chair squat', 'none', 'squat', 'chairsquat', 1, 3.8, 'reps', 10, ['Stand in front of a chair.', 'Sit down slowly.', 'Stand up without using your hands.']),
  E('splitsquat', 'Split squat', 'none', 'squat', 'lunge', 2, 3.8, 'reps', 10, ['One foot in front, one behind.', 'Drop the back knee towards the floor.', 'Push up. Do both sides.'], ['joints']),
  E('jumpsquat', 'Jump squat', 'none', 'squat', 'jumpsquat', 3, 7.5, 'reps', 10, ['Squat down.', 'Jump up tall.', 'Land softly with bent knees.'], ['joints', 'pregnant', 'heart']),
  E('calfraise', 'Calf raise', 'none', 'squat', 'calf', 1, 3, 'reps', 15, ['Stand tall near a wall.', 'Rise up on your toes.', 'Come down slowly.']),
  E('bridge', 'Glute bridge', 'none', 'hinge', 'bridge', 1, 3, 'reps', 12, ['Lie on your back, knees bent.', 'Lift your hips and squeeze.', 'Lower slowly.'], ['pregnant']),
  E('goodmorning', 'Good morning', 'none', 'hinge', 'hinge', 1, 3, 'reps', 12, ['Stand with soft knees.', 'Push your hips back, back straight.', 'Stand tall again.']),
  E('wallpushup', 'Wall push-up', 'none', 'push', 'wallpush', 1, 3, 'reps', 12, ['Hands on a wall at chest height.', 'Bend your elbows towards the wall.', 'Push away.']),
  E('pushup', 'Push-up', 'none', 'push', 'pushup', 2, 3.8, 'reps', 10, ['Hands under your shoulders.', 'Keep your body in one line.', 'Lower your chest, then push up.'], ['pregnant']),
  E('superman', 'Superman', 'none', 'pull', 'superman', 1, 2.8, 'reps', 10, ['Lie on your stomach, arms forward.', 'Lift chest, arms and legs a little.', 'Hold one breath, then lower.'], ['pregnant']),
  E('birddog', 'Bird dog', 'none', 'pull', 'birddog', 1, 2.8, 'reps', 10, ['Start on hands and knees.', 'Reach one arm and the other leg out.', 'Change sides.']),
  E('standinghug', 'Standing back squeeze', 'none', 'pull', 'pullapart', 1, 2.8, 'reps', 15, ['Arms out in front.', 'Open them wide.', 'Squeeze your shoulder blades.']),
  E('plank', 'Plank', 'none', 'core', 'plank', 1, 2.8, 'time', 25, ['Forearms and toes on the floor.', 'Body in one straight line.', 'Breathe and hold.'], ['pregnant', 'heart']),
  E('crunch', 'Crunch', 'none', 'core', 'crunch', 1, 2.8, 'reps', 12, ['Lie down, knees bent.', 'Lift only your shoulders.', 'Lower slowly.'], ['pregnant']),
  E('legraise', 'Leg raise', 'none', 'core', 'legraise', 2, 2.8, 'reps', 10, ['Lie flat, hands by your sides.', 'Lift straight legs up.', 'Lower without touching the floor.'], ['pregnant', 'joints']),
  E('standingknee', 'Standing knee lift', 'none', 'core', 'kneelift', 1, 3.5, 'time', 30, ['Stand tall.', 'Lift one knee to hip height.', 'Change legs, slow and steady.']),
  E('dips', 'Close wall push-up', 'none', 'arms', 'closewall', 1, 3, 'reps', 12, ['Hands close together on a wall.', 'Keep elbows near your body.', 'Push away.']),
  E('highknees', 'March on the spot', 'none', 'jump', 'march', 1, 3.5, 'time', 40, ['Stand tall.', 'Lift your knees one by one.', 'Swing your arms.']),
  E('jacks', 'Jumping jacks', 'none', 'jump', 'jacks', 2, 7.5, 'time', 30, ['Start with feet together.', 'Jump feet wide, arms up.', 'Jump back.'], ['joints', 'pregnant', 'heart']),
  E('climbers', 'Mountain climbers', 'none', 'jump', 'climber', 2, 7.5, 'time', 30, ['Start in a push-up position.', 'Pull one knee to your chest.', 'Change legs quickly.'], ['pregnant', 'heart']),
  E('burpee', 'Burpee', 'none', 'jump', 'burpee', 3, 7.5, 'reps', 8, ['Squat, hands on the floor.', 'Step or jump your feet back.', 'Come back in and stand up.'], ['joints', 'pregnant', 'heart']),
  // Dumbbell
  E('dbgoblet', 'Dumbbell squat', 'dumbbell', 'squat', 'goblet', 1, 5, 'reps', 12, ['Hold one dumbbell at your chest.', 'Sit back and down.', 'Push up tall.']),
  E('dblunge', 'Dumbbell split squat', 'dumbbell', 'squat', 'lungedb', 2, 5, 'reps', 10, ['A dumbbell in each hand.', 'One foot in front, drop straight down.', 'Push up. Do both sides.'], ['joints']),
  E('dbdeadlift', 'Dumbbell deadlift', 'dumbbell', 'hinge', 'hingedb', 1, 5, 'reps', 10, ['Dumbbells in front of your thighs.', 'Hips back, back straight.', 'Stand up and squeeze your hips.']),
  E('dbfloorpress', 'Dumbbell floor press', 'dumbbell', 'push', 'floorpress', 1, 3.5, 'reps', 12, ['Lie on your back, knees bent.', 'Press the dumbbells up.', 'Lower till your elbows touch the floor.'], ['pregnant']),
  E('dbpress', 'Dumbbell shoulder press', 'dumbbell', 'push', 'press', 2, 3.5, 'reps', 10, ['Dumbbells at your shoulders.', 'Press straight up.', 'Lower slowly.'], ['heart']),
  E('dbraise', 'Dumbbell side raise', 'dumbbell', 'push', 'lateral', 1, 3.5, 'reps', 12, ['Arms by your sides.', 'Lift out to shoulder height.', 'Lower slowly.']),
  E('dbrow', 'Dumbbell row', 'dumbbell', 'pull', 'row', 1, 3.5, 'reps', 12, ['Lean forward, back straight.', 'Pull the dumbbells to your waist.', 'Lower slowly.']),
  E('dbcurl', 'Dumbbell curl', 'dumbbell', 'arms', 'curl', 1, 3.5, 'reps', 12, ['Elbows close to your body.', 'Curl the dumbbells up.', 'Lower slowly.']),
  E('dbtriceps', 'Overhead triceps', 'dumbbell', 'arms', 'triceps', 1, 3.5, 'reps', 12, ['Hold one dumbbell over your head.', 'Bend elbows, lower it behind you.', 'Straighten your arms.']),
  E('dbmarch', 'Dumbbell march', 'dumbbell', 'core', 'marchdb', 1, 3.5, 'time', 40, ['Hold dumbbells by your sides.', 'Lift one knee, stay tall.', 'Change legs slowly.']),
  E('dbthruster', 'Squat and press', 'dumbbell', 'jump', 'thruster', 3, 6, 'reps', 10, ['Dumbbells at your shoulders.', 'Squat down.', 'Stand up and press in one move.'], ['joints', 'heart', 'pregnant']),
  // Band
  E('bandsquat', 'Band squat', 'band', 'squat', 'squatband', 1, 5, 'reps', 12, ['Stand on the band, hands at shoulders.', 'Squat down.', 'Stand up against the band.']),
  E('banddeadlift', 'Band deadlift', 'band', 'hinge', 'hingeband', 1, 5, 'reps', 12, ['Stand on the band and hold it.', 'Hips back, back straight.', 'Stand up tall.']),
  E('bandpress', 'Band chest press', 'band', 'push', 'chestband', 1, 3.5, 'reps', 12, ['Fix the band behind you.', 'Push your hands forward.', 'Come back slowly.']),
  E('bandshoulder', 'Band shoulder press', 'band', 'push', 'pressband', 2, 3.5, 'reps', 10, ['Stand on the band.', 'Press your hands up.', 'Lower slowly.'], ['heart']),
  E('bandrow', 'Band row', 'band', 'pull', 'rowband', 1, 3.5, 'reps', 12, ['Fix the band in front of you.', 'Pull your hands to your waist.', 'Go back slowly.']),
  E('bandapart', 'Band pull-apart', 'band', 'pull', 'pullapartband', 1, 3.5, 'reps', 15, ['Hold the band in front of you.', 'Pull it wide.', 'Squeeze your shoulder blades.']),
  E('bandcurl', 'Band curl', 'band', 'arms', 'curlband', 1, 3.5, 'reps', 12, ['Stand on the band.', 'Curl your hands up.', 'Lower slowly.']),
  E('bandmarch', 'Band standing march', 'band', 'core', 'marchband', 1, 3.5, 'time', 40, ['Loop the band around your feet.', 'Lift one knee against the band.', 'Change legs slowly.']),
  // Kettlebell
  E('kbgoblet', 'Kettlebell squat', 'kettlebell', 'squat', 'gobletkb', 1, 5, 'reps', 12, ['Hold the kettlebell at your chest.', 'Sit back and down.', 'Push up tall.']),
  E('kbdeadlift', 'Kettlebell deadlift', 'kettlebell', 'hinge', 'hingekb', 1, 5, 'reps', 12, ['Kettlebell between your feet.', 'Hips back, hold the handle.', 'Stand up and squeeze your hips.']),
  E('kbswing', 'Kettlebell swing', 'kettlebell', 'hinge', 'swing', 2, 9.8, 'time', 25, ['Hips back, swing it between your legs.', 'Push your hips forward fast.', 'Let it float to chest height.'], ['joints', 'pregnant', 'heart']),
  E('kbpress', 'Kettlebell press', 'kettlebell', 'push', 'presskb', 2, 3.5, 'reps', 8, ['Kettlebell at one shoulder.', 'Press straight up.', 'Lower slowly. Do both sides.'], ['heart']),
  E('kbfloorpress', 'Kettlebell floor press', 'kettlebell', 'push', 'onefloorpresskb', 1, 3.5, 'reps', 10, ['Lie on your back, knees bent.', 'Press the kettlebell up.', 'Lower slowly. Do both sides.'], ['pregnant']),
  E('kbrow', 'Kettlebell row', 'kettlebell', 'pull', 'rowkb', 1, 3.5, 'reps', 10, ['Lean forward, back straight.', 'Pull the kettlebell to your waist.', 'Lower slowly. Do both sides.']),
  E('kbcurl', 'Kettlebell curl', 'kettlebell', 'arms', 'curlkb', 1, 3.5, 'reps', 10, ['Hold the handle with both hands.', 'Curl it to your chest.', 'Lower slowly.']),
  E('kbmarch', 'Kettlebell carry march', 'kettlebell', 'core', 'marchkb', 1, 3.5, 'time', 40, ['Hold the kettlebell by your side.', 'March slowly, stay tall.', 'Change hands halfway.']),
  ...MORE,
];
export { CALM_MOVES };
export const EXERCISE = Object.fromEntries([...EXERCISES, ...CALM_MOVES].map((e) => [e.id, e]));

// How hard: easy, medium, hard. Each cardio has its own MET and speed for them.
export const PACES = { easy: 'Easy', mid: 'Medium', hard: 'Hard' };
// place: home, out, or machine (only shown to people who have one). anim: how the 3D person moves. The others have a picture.
export const CARDIO = [
  { id: 'homewalk', name: 'Walking at home', place: 'home', icon: '🚶‍♂️', anim: 'march', met: 3.5, hint: 'March on the spot or walk from room to room, swing your arms' },
  { id: 'spot', name: 'Jogging on the spot', place: 'home', icon: '🏠', anim: 'jog', met: 4.8, avoid: ['joints', 'pregnant', 'heart'], hint: 'Good at home, no space needed' },
  { id: 'skip', name: 'Skipping rope', place: 'home', icon: '🪢', anim: 'skip', met: 8.3, avoid: ['joints', 'pregnant', 'heart'], hint: 'Counts the minutes you really skip. Long rests burn less.', paces: { easy: [8.3, 'Less than 100 skips a minute'], mid: [11.8, '100 to 120 skips a minute'], hard: [12.3, '120 to 160 skips a minute'] } },
  { id: 'dance', name: 'Dance', place: 'home', icon: '💃', anim: 'dance', met: 5.5, hint: 'Your favourite songs', paces: { easy: [4.8, 'Low steps, no jumps'], mid: [6.5, 'Like a Zumba class'], hard: [8, 'Fast, with jumps'] } },
  { id: 'zumba', name: 'Zumba', place: 'home', icon: '🎶', anim: 'zumba', met: 5.5, hint: 'Follow a video at home', paces: { easy: [5.5, 'With a video at home'], mid: [6.5, 'Like a Zumba class'] } },
  { id: 'aerobics', name: 'Aerobics', place: 'home', icon: '🤸', anim: 'aerobics', met: 4.8, hint: 'Follow a video, one foot always on the floor', paces: { easy: [4.8, 'Low steps, no jumps'], mid: [7.3, 'Like a normal class'], hard: [8, 'Fast, with jumps'] } },
  { id: 'step', name: 'Step-ups', place: 'home', icon: '🔼', anim: 'stepup', met: 5.5, avoid: ['joints', 'pregnant', 'heart'], hint: 'Up and down one low, strong step', paces: { easy: [5.5, 'Step of 10 cm'], mid: [7.3, 'Step of 15 to 20 cm'], hard: [9, 'Step of 25 to 30 cm'] } },
  { id: 'circuit', name: 'Home cardio circuit', place: 'home', icon: '🔥', anim: 'jacks', met: 5, avoid: ['joints', 'pregnant', 'heart'], hint: 'Jumping jacks, high knees and squats, one after another', paces: { easy: [3.5, 'Slow, no jumps'], mid: [5, 'Steady, short rests'], hard: [7.5, 'Fast, almost no rest'] } },
  { id: 'kickbox', name: 'Kickboxing', place: 'home', icon: '🥊', anim: 'punch', met: 7.3, avoid: ['joints', 'pregnant', 'heart'], hint: 'Punches and kicks in the air, no bag needed' },
  { id: 'hoop', name: 'Hula hoop', place: 'home', icon: '⭕', anim: 'hoop', met: 5.8, avoid: ['pregnant'], hint: 'Keep it turning around your waist' },
  { id: 'stairs', name: 'Climbing stairs', place: 'home', icon: '🪜', anim: 'stepup', met: 4.5, avoid: ['joints', 'heart'], hint: 'Hold the rail when you are tired', paces: { easy: [4.5, 'Slow'], mid: [6.8, 'Normal speed'], hard: [9.3, 'Fast, one step at a time'] } },
  { id: 'yoga', name: 'Yoga', place: 'home', icon: '🧘', anim: 'warrior', met: 2.3, calm: true, hint: 'Slow, with your breath', paces: { easy: [2.3, 'Slow poses'], mid: [2.7, 'Flowing from pose to pose'], hard: [4, 'Power yoga'] } },
  { id: 'surya', name: 'Surya Namaskar', place: 'home', icon: '🌅', anim: 'surya', met: 3.5, calm: true, avoid: ['pregnant'], hint: 'Start with 4 to 6 rounds' },
  { id: 'stretch', name: 'Stretching', place: 'home', icon: '🙆', anim: 'sidestretch', met: 2.3, calm: true, hint: 'Hold each stretch for 20 to 30 seconds' },
  { id: 'walk', name: 'Walking', place: 'out', icon: '🚶', anim: 'walk', met: 3.8, hint: 'You can talk but not sing', paces: { easy: [2.8, 'Slow, about 3.5 km an hour'], mid: [3.8, 'Normal, about 5 km an hour'], hard: [4.8, 'Fast, about 6 km an hour'] } },
  { id: 'brisk', name: 'Brisk walking', place: 'out', icon: '🚶‍♀️', anim: 'walk', met: 4.8, hint: 'Fast steps, a little out of breath', paces: { easy: [3.8, 'About 5 km an hour'], mid: [4.8, 'About 6 km an hour'], hard: [5.5, 'About 6.8 km an hour'] } },
  { id: 'jog', name: 'Jogging', place: 'out', icon: '🏃', anim: 'jog', met: 7.5, avoid: ['joints', 'pregnant', 'heart'], hint: 'Slow and steady', paces: { easy: [6.5, 'About 6.5 km an hour'], mid: [7.5, 'Your own steady speed'], hard: [7.8, 'About 7.5 km an hour'] } },
  { id: 'run', name: 'Running', place: 'out', icon: '🏃‍♂️', anim: 'run', met: 8.5, avoid: ['joints', 'pregnant', 'heart'], hint: 'Walk for a minute when you need it', paces: { easy: [8.5, 'About 8 km an hour'], mid: [9.3, 'About 10 km an hour'], hard: [11, 'About 11 km an hour'] } },
  { id: 'cycle', name: 'Cycling', place: 'out', icon: '🚴', met: 6.8, avoid: ['pregnant'], hint: 'Easy, steady speed', paces: { easy: [6.8, '16 to 19 km an hour'], mid: [8, '19 to 22 km an hour'], hard: [10, '22 to 26 km an hour'] } },
  { id: 'swim', name: 'Swimming', place: 'out', icon: '🏊', met: 5.8, hint: 'Laps in the pool', paces: { easy: [5.8, 'Slow laps'], mid: [8, 'Steady laps'], hard: [9.8, 'Fast laps'] } },
  { id: 'badminton', name: 'Badminton', place: 'out', icon: '🏸', met: 5.5, avoid: ['joints', 'pregnant', 'heart'], hint: 'With a friend', paces: { mid: [5.5, 'Friendly game'], hard: [7, 'Playing to win'] } },
  { id: 'tabletennis', name: 'Table tennis', place: 'out', icon: '🏓', met: 4, hint: 'With a friend' },
  { id: 'cricket', name: 'Cricket', place: 'out', icon: '🏏', met: 4.8, avoid: ['pregnant'], hint: 'Batting, bowling, fielding' },
  { id: 'tramp', name: 'Mini trampoline', place: 'machine', icon: '🦘', anim: 'hop', met: 4.5, avoid: ['joints', 'pregnant', 'heart'], hint: 'Small, soft jumps' },
  { id: 'treadmill', name: 'Treadmill walking', place: 'machine', icon: '👟', anim: 'walk', met: 4.8, hint: 'Flat, with steady steps', paces: { easy: [3.5, '4 to 4.7 km an hour'], mid: [4.8, '5.6 to 6.3 km an hour'], hard: [5.8, '6.4 to 7.1 km an hour'] } },
  { id: 'bike', name: 'Exercise bike', place: 'machine', icon: '🚲', met: 6, hint: 'Sits in one place, easy on the knees', paces: { easy: [4, 'Light, about 50 watts'], mid: [6, '90 to 100 watts'], hard: [8, '125 to 150 watts'] } },
  { id: 'cross', name: 'Cross trainer', place: 'machine', icon: '🎿', met: 5, avoid: ['pregnant'], hint: 'The gym machine with two handles', paces: { mid: [5, 'You can still talk'], hard: [9, 'Hard to talk'] } },
  { id: 'rowing', name: 'Rowing machine', place: 'machine', icon: '🚣', met: 5, avoid: ['pregnant', 'heart'], hint: 'Push with your legs, then pull', paces: { easy: [5, 'Light, under 100 watts'], mid: [7.5, '100 to 150 watts'], hard: [11, '150 to 200 watts'] } },
];
// The pace that counts for this cardio: the asked one, or the nearest it has.
export const paceOf = (id, pace) => { const has = CARDIO_BY_ID[id]?.paces; return !has || !pace ? null : has[pace] ? pace : has.mid ? 'mid' : Object.keys(has)[0]; };
const metOf = (item) => { const pace = paceOf(item.id, item.pace); return pace ? CARDIO_BY_ID[item.id].paces[pace][0] : CARDIO_BY_ID[item.id].met; };
export const CARDIO_BY_ID = Object.fromEntries(CARDIO.map((c) => [c.id, c]));
// The cardio a person can pick. Machines are off until they turn them on, or when they picked one before.
export const hasMachines = (move) => move.machines ?? move.cardio.some((id) => CARDIO_BY_ID[id]?.place === 'machine');
export const cardioFor = (move) => CARDIO.filter((c) => c.place !== 'machine' || hasMachines(move));
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const REST = 45; // seconds between sets
const LEVEL_SETS = { 1: 2, 2: 3, 3: 4 };
// The sets of one exercise in a made workout, by how strong the person is: the least and the most.
export const SETS_BY_LEVEL = { 1: [2, 3], 2: [3, 4], 3: [4, 5] };
// Seconds of rest: the usual ones, the least and the most, and the most sets of one exercise.
const RESTS = { usual: [45, 30, 75, 6], short: [40, 30, 60, 6], long: [70, 60, 90, 6], hiit: [25, 15, 40, 8], calm: [10, 5, 20, 8] };
// Muscles that should grow need more rest. For losing weight and for stamina the rest is short.
export const restFor = (goal) => ({ gain: 'long', muscle: 'long', lose: 'short', fit: 'short', tone: 'short' })[goal] || 'usual';
const rests = (kind) => RESTS[kind === true ? 'hiit' : kind || 'usual'];
// Seconds of rest between two sets
export const restOf = (item) => { const e = EXERCISE[item.id]; return !e ? 0 : item.rest ?? (AROUND[e.group] ? 0 : e.group ? RESTS.calm[0] : REST); };
const secondsOf = (e, amount) => (e.mode === 'time' ? amount : amount * 3.5) * (e.both ? 2 : 1);

export const canDo = (item, conditions = []) => {
  const blocks = conditions.map((c) => (c === 'breastfeeding' ? '' : c));
  return !(item.avoid || []).some((a) => blocks.includes(a));
};

// Minutes one exercise takes with its rests.
export function minutesFor(item) {
  if (item.mins) return item.mins;
  return (item.sets * (secondsOf(EXERCISE[item.id], item.amount) + restOf(item))) / 60;
}

// Calories above rest. Swings are counted for the working time only, as their MET is for non-stop swinging.
export function kcalFor(item, weight) {
  if (CARDIO_BY_ID[item.id]) return Math.round(((metOf(item) - 1) * weight * item.mins) / 60);
  const e = EXERCISE[item.id];
  const minutes = e.met > 9 ? (item.sets * item.amount) / 60 : minutesFor(item);
  return Math.round(((e.met - 1) * weight * minutes) / 60);
}

// Calories for a number of minutes, with the usual rests between sets.
export function kcalIn(id, minutes, weight, pace) {
  if (CARDIO_BY_ID[id]) return kcalFor({ id, mins: minutes, pace }, weight);
  const item = planItem(id);
  const one = { ...item, sets: 100 };
  return Math.round((kcalFor(one, weight) / minutesFor(one)) * minutes);
}

export const planItem = (id, level = 1) => {
  if (CARDIO_BY_ID[id]) return { id, mins: 20 };
  const e = EXERCISE[id];
  return { id, sets: LEVEL_SETS[level], amount: e.amount };
};

function shuffled(list, random) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// HIIT uses fast moves and strong leg or core moves, not small slow ones.
const forHiit = (e) => e.pattern === 'jump' || e.met > 9 || e.id === 'bandsidestep' || (['core', 'squat'].includes(e.pattern) && e.met >= 3.8 && !e.parts.includes('calves'));

// The best ones for a part. Marching and jumping are cardio, so they come last when a body part is trained.
const isMain = (part) => (part === 'hiit' ? (e) => e.pattern === 'jump' || e.met > 9 : (e) => e.parts[0] === part && e.pattern !== 'jump');

// All exercises for one body part (or HIIT) with the picked equipment. The main ones for that part come first.
export function choicesFor(part, gear, conditions = []) {
  const fits = part === 'hiit' ? forHiit : (e) => e.parts.includes(part);
  const main = isMain(part);
  return EXERCISES.filter((e) => fits(e) && gear.includes(e.equip) && canDo(e, conditions)).sort((a, b) => main(b) - main(a) || a.level - b.level);
}

// The same, and after them the ones without equipment, because everyone can do those. So there are always enough to pick from.
export const allFor = (part, gear, conditions = []) => [...choicesFor(part, gear, conditions), ...(gear.includes('none') ? [] : choicesFor(part, ['none'], conditions))];

// Picks exercises for a part: main ones first, every picked equipment gets a turn, none twice.
export function suggestFor(part, gear, minutes, prefs, conditions = [], used = [], random = Math.random) {
  const level = part === 'hiit' ? Math.max(2, prefs.level) : prefs.level;
  const all = choicesFor(part, gear, conditions).filter((e) => !used.includes(e.id) && !(prefs.skip || []).includes(e.id));
  const easy = all.filter((e) => e.level <= level);
  const set = part === 'hiit' ? 55 : 45 + (prefs.rests ? rests(prefs.rests)[0] : 42); // seconds of one set with its rest
  const many = part === 'hiit' ? 4 : (SETS_BY_LEVEL[level][0] + SETS_BY_LEVEL[level][1]) / 2; // fewer sets, so more exercises for the same time
  const want = Math.min(part === 'hiit' ? 8 : 9, Math.max(2, Math.round((minutes * 60) / set / many)));
  // Too few easy ones with this equipment: easy ones without equipment come in too, instead of six sets of the same exercise.
  const plain = part === 'hiit' || easy.length >= want || gear.includes('none') ? [] : choicesFor(part, ['none'], conditions).filter((e) => e.level <= level && isMain(part)(e) && !used.includes(e.id) && !(prefs.skip || []).includes(e.id));
  const pool = easy.length + plain.length >= Math.min(want, 3) ? [...easy, ...plain] : all;
  const main = isMain(part);
  const list = [];
  const left = shuffled(pool, random).sort((a, b) => main(b) - main(a));
  while (left.length && list.length < want) {
    const turn = gear[list.length % gear.length];
    const i = part === 'hiit' && list.length % 2 ? left.findIndex((e) => !main(e)) : left.findIndex((e) => e.equip === turn && main(e));
    list.push(left.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return list.map((e) => e.id);
}

// Yoga poses, stretches, Pilates or balance for the minutes. They stay in their order: standing, sitting, lying, and the rest at the end.
export const calmChoices = (group, conditions = []) => CALM_MOVES.filter((e) => e.group === group && canDo(e, conditions));
export function suggestCalm(group, minutes, prefs, conditions = [], used = [], random = Math.random) {
  const all = calmChoices(group, conditions).filter((e) => !used.includes(e.id) && !(prefs.skip || []).includes(e.id));
  const easy = all.filter((e) => e.level <= prefs.level);
  const pool = easy.length >= Math.min(4, all.length) ? easy : all;
  const want = Math.max(2, Math.round(minutes / 3.4));
  const out = shuffled(pool.filter((e) => e.id !== 'ycorpse'), random).slice(want - (pool.some((e) => e.id === 'ycorpse') ? 1 : 0)).map((e) => e.id);
  return pool.filter((e) => !out.includes(e.id)).map((e) => e.id);
}

// The moves for a warm-up or a cool-down. All take one minute.
const RESTFUL = ['ycatcow', 'ychild', 'ybutterfly']; // come last, for a day that has the stretches already
export const aroundChoices = (kind, conditions = [], skip = []) => [...CALM_MOVES.filter((e) => e.group === kind || (kind === 'cooldown' && e.group === 'stretches')), ...(kind === 'cooldown' ? RESTFUL.map((id) => EXERCISE[id]) : [])]
  .filter((e) => canDo(e, conditions) && !skip.includes(e.id));

// A warm-up and a cool-down that fit the parts of this workout. The same workout always gets the same ones.
export function aroundFor(kind, list, conditions = [], skip = []) {
  const main = mainOf(list);
  const trained = [...new Set(main.map((i) => i.part || (i.mins ? 'cardio' : EXERCISE[i.id].parts[0])).map((p) => (CALM[p] || p === 'yoga' ? 'calm' : p)))];
  const used = list.map((i) => i.id);
  const fits = (e) => (e.suits[0] === 'all' ? 99 : trained.filter((p) => e.suits.includes(p)).length);
  const pool = aroundChoices(kind, conditions, skip);
  const again = (e) => used.includes(e.id); // a move of the workout itself only when nothing else is left
  const picked = [...pool].sort((a, b) => again(a) - again(b) || fits(b) - fits(a)).slice(0, AROUND_MINUTES);
  // Slow march first, then the others in their order. Every move takes one minute.
  return pool.filter((e) => picked.includes(e)).sort((a, b) => (fits(b) === 99) - (fits(a) === 99)).map((e) => ({ id: e.id, sets: 1, amount: e.amount, rest: 0, part: kind, block: AROUND[kind].block }));
}
export function withAround(list, { conditions = [], move = {} } = {}, kinds = Object.keys(AROUND)) {
  const main = list.filter((i) => !kinds.includes(i.part));
  const add = (kind) => (kinds.includes(kind) ? aroundFor(kind, main, conditions, move.skip) : []);
  return [...add('warmup'), ...main, ...add('cooldown')];
}

const workOf = (id) => secondsOf(EXERCISE[id], EXERCISE[id].amount);

// Gives the picked exercises sets and rests so that together they take the time of the part.
// With a `level` strength exercises stay within the sets of that level, and the rests take the time that is left. HIIT and yoga go by the time.
export function fillPart(ids, minutes, kind, level) {
  if (!ids.length) return [];
  const [rest, least, most, all] = rests(kind);
  const byLevel = level && !['hiit', 'calm'].includes(kind) && kind !== true;
  const round = ids.reduce((sum, id) => sum + workOf(id) + most, 0); // one set of each with the longest rest
  const top = byLevel && SETS_BY_LEVEL[level][1];
  const many = !byLevel ? all : top * round > minutes * 60 - 240 ? top : Math.min(all, Math.ceil((minutes * 60) / round)); // more only when a big gap would stay
  const items = ids.map((id) => ({ id, sets: 1, amount: EXERCISE[id].amount, rest }));
  const time = () => items.reduce((sum, i) => sum + i.sets * (workOf(i.id) + rest), 0);
  for (;;) {
    const next = items.filter((i) => i.sets < many && i.amount < 120).sort((a, b) => a.sets - b.sets)[0];
    if (!next || time() + (workOf(next.id) + rest) / 2 > minutes * 60) break;
    next.sets++;
  }
  // The rest closes the last gap, within what is good for resting.
  const sets = items.reduce((sum, i) => sum + i.sets, 0);
  const busy = items.reduce((sum, i) => sum + i.sets * workOf(i.id), 0);
  const fitted = Math.min(most, Math.max(least, Math.round((minutes * 60 - busy) / sets)));
  return items.map((i) => ({ ...i, rest: fitted }));
}

// One exercise with the sets and rest that take these minutes. Used for a swap, so the others stay as they are.
export function fitItem(id, minutes, kind) {
  const work = workOf(id);
  const [usual, least, most, many] = rests(kind);
  const sets = Math.min(many, Math.max(1, Math.round((minutes * 60) / (work + usual))));
  const rest = Math.min(most, Math.max(least, Math.round((minutes * 60) / sets - work)));
  return { id, sets, amount: EXERCISE[id].amount, rest };
}

// Whole minutes for each exercise that add up to the time of all of them.
export function wholeMinutes(items) {
  const real = items.map(minutesFor);
  const out = real.map((m) => Math.max(1, Math.floor(m)));
  let left = Math.round(real.reduce((a, b) => a + b, 0)) - out.reduce((a, b) => a + b, 0);
  real.map((m, i) => [m - Math.floor(m), i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
  return out;
}

// Cardio (or yoga) a person can pick, the ones they did before first.
export const cardioList = (kind, move, conditions = []) => cardioFor(move).filter((c) => (kind === 'yoga') === !!c.calm && canDo(c, conditions) && !(move.skip || []).includes(c.id)).sort((a, b) => move.cardio.includes(b.id) - move.cardio.includes(a.id));
