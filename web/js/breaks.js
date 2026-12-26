// Small moves for a break at work. They need no space and no equipment, and nobody looks at you while you do them.
// `secs` is about how long one takes, `many` is how often, `not` are the health answers it does not suit.
const M = (id, name, anim, secs, many, how, not = []) => ({ id, name, anim, secs, many, how, not });
export const BREAKS = Object.fromEntries([
  M('look', 'Look left and right', 'seatlook', 45, '5 times each side', 'Turn your head slowly. Hold for a breath.'),
  M('shoulders', 'Shoulder rolls', 'seatshrug', 30, '10 times', 'Shoulders up to your ears, then back and down.'),
  M('squeeze', 'Back squeeze', 'seatsqueeze', 45, '8 times', 'Sit tall. Bring your shoulder blades together.'),
  M('wrists', 'Wrist stretch', 'seatwrist', 35, '15 seconds each hand', 'One arm ahead. Pull the fingers back softly.'),
  M('heels', 'Heel raises on the chair', 'seatcalf', 45, '20 times', 'Feet under the desk. Lift both heels high.'),
  M('leg', 'Straight leg on the chair', 'seatleg', 50, '8 times each leg', 'Stretch one leg under the desk. Hold for a breath.'),
  M('twist', 'Small twist on the chair', 'seattwist', 45, '4 times each side', 'Turn your chest to one side. Hips stay.', ['pregnant', 'joints']),
  M('walk', 'Walk to fill your bottle', 'walk', 120, '2 minutes', 'Take the longer way, or the stairs.'),
  M('toes', 'Up on your toes', 'calf', 40, '15 times', 'Hold a table or a wall. Go up, then slowly down.'),
  M('lean', 'Lean back a little', 'leanback', 40, '6 times', 'Hands on your hips. Look up a little.', ['pregnant', 'joints']),
  M('chest', 'Open your chest', 'chestopen', 40, '4 times, 10 seconds', 'Hands together behind you. Shoulders back.'),
].map((m) => [m.id, m]));
