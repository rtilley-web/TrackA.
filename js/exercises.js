// Built-in exercise repository: [name, muscle group, equipment, coaching tip]
const EXERCISE_DATA = [
  // Chest
  ['Barbell Bench Press', 'Chest', 'Barbell', 'Lie flat, feet planted, lower the bar to mid-chest and press up while keeping shoulder blades squeezed together.'],
  ['Incline Barbell Bench Press', 'Chest', 'Barbell', 'Set the bench to 30-45°, lower to the upper chest and press in a slight arc.'],
  ['Decline Bench Press', 'Chest', 'Barbell', 'Hook your feet, lower to the lower chest and press with control.'],
  ['Dumbbell Bench Press', 'Chest', 'Dumbbell', 'Lower the dumbbells to chest level with elbows about 45° from the body, then press together.'],
  ['Incline Dumbbell Press', 'Chest', 'Dumbbell', 'On an incline bench, press the dumbbells up over the upper chest.'],
  ['Dumbbell Fly', 'Chest', 'Dumbbell', 'Keep a soft bend in the elbows and open wide until you feel a stretch, then hug back up.'],
  ['Cable Crossover', 'Chest', 'Cable', 'Step forward, bring the handles together in front of the chest and squeeze.'],
  ['Chest Press Machine', 'Chest', 'Machine', 'Adjust the seat so handles line up with mid-chest; press without locking elbows hard.'],
  ['Pec Deck', 'Chest', 'Machine', 'Bring the pads together in a smooth arc and control the return.'],
  ['Push-Up', 'Chest', 'Bodyweight', 'Body in a straight line, lower chest to just above the floor and push back up.'],
  ['Incline Push-Up', 'Chest', 'Bodyweight', 'Hands on a bench or step to make push-ups easier while keeping a straight body.'],
  ['Chest Dip', 'Chest', 'Bodyweight', 'Lean forward slightly and lower until shoulders are just below elbows.'],

  // Back
  ['Deadlift', 'Back', 'Barbell', 'Bar over mid-foot, flat back, push the floor away and stand tall. Lower with control.'],
  ['Barbell Row', 'Back', 'Barbell', 'Hinge to about 45°, pull the bar to your lower ribs and squeeze the shoulder blades.'],
  ['Pendlay Row', 'Back', 'Barbell', 'Start each rep from the floor with a flat back and row explosively to the chest.'],
  ['T-Bar Row', 'Back', 'Barbell', 'Chest proud, pull the handle to your chest and lower slowly.'],
  ['Pull-Up', 'Back', 'Bodyweight', 'Overhand grip, pull until chin clears the bar, lower to a full hang.'],
  ['Chin-Up', 'Back', 'Bodyweight', 'Underhand grip, drive elbows down to pull your chin over the bar.'],
  ['Inverted Row', 'Back', 'Bodyweight', 'Under a low bar, keep a straight body and pull your chest to the bar.'],
  ['Lat Pulldown', 'Back', 'Cable', 'Pull the bar to the upper chest, leading with the elbows; avoid leaning far back.'],
  ['Seated Cable Row', 'Back', 'Cable', 'Sit tall, pull the handle to your stomach and squeeze your back.'],
  ['Straight-Arm Pulldown', 'Back', 'Cable', 'Arms nearly straight, sweep the bar down to your thighs using the lats.'],
  ['One-Arm Dumbbell Row', 'Back', 'Dumbbell', 'Support on a bench, row the dumbbell to your hip and lower fully.'],
  ['Chest-Supported Row', 'Back', 'Machine', 'Chest on the pad, row without swinging and pause at the top.'],
  ['Back Extension', 'Back', 'Bodyweight', 'Hinge at the hips over the pad and raise until your body is in line.'],

  // Shoulders
  ['Overhead Press', 'Shoulders', 'Barbell', 'Brace your core, press the bar overhead and move your head through at the top.'],
  ['Seated Dumbbell Shoulder Press', 'Shoulders', 'Dumbbell', 'Press the dumbbells from shoulder height to overhead without arching.'],
  ['Arnold Press', 'Shoulders', 'Dumbbell', 'Start palms facing you and rotate them outward as you press up.'],
  ['Lateral Raise', 'Shoulders', 'Dumbbell', 'Raise the dumbbells out to the side to shoulder height with a slight elbow bend.'],
  ['Cable Lateral Raise', 'Shoulders', 'Cable', 'Pull the low cable across and up to shoulder height, one arm at a time.'],
  ['Front Raise', 'Shoulders', 'Dumbbell', 'Lift the weight in front to eye level with control.'],
  ['Rear Delt Fly', 'Shoulders', 'Dumbbell', 'Hinge forward and raise the dumbbells out wide, squeezing the rear shoulders.'],
  ['Face Pull', 'Shoulders', 'Cable', 'Rope at face height, pull toward your forehead with elbows high and rotate out.'],
  ['Upright Row', 'Shoulders', 'Barbell', 'Pull the bar up along the body to chest height, elbows leading.'],
  ['Shoulder Press Machine', 'Shoulders', 'Machine', 'Press the handles overhead and control the descent.'],
  ['Pike Push-Up', 'Shoulders', 'Bodyweight', 'Hips high in an upside-down V, lower your head toward the floor and press back.'],
  ['Barbell Shrug', 'Shoulders', 'Barbell', 'Lift your shoulders straight up toward your ears and pause.'],

  // Biceps
  ['Barbell Curl', 'Biceps', 'Barbell', 'Elbows pinned to your sides, curl the bar up and lower slowly.'],
  ['EZ-Bar Curl', 'Biceps', 'Barbell', 'Use the angled grip of the EZ bar and curl without swinging.'],
  ['Dumbbell Curl', 'Biceps', 'Dumbbell', 'Curl the dumbbells, turning palms up as they rise.'],
  ['Hammer Curl', 'Biceps', 'Dumbbell', 'Palms facing each other, curl up while keeping elbows still.'],
  ['Incline Dumbbell Curl', 'Biceps', 'Dumbbell', 'On an incline bench, let arms hang back and curl for a big stretch.'],
  ['Concentration Curl', 'Biceps', 'Dumbbell', 'Seated, elbow braced against the inner thigh, curl and squeeze.'],
  ['Preacher Curl', 'Biceps', 'Machine', 'Upper arms on the pad, curl up and lower to almost straight.'],
  ['Cable Curl', 'Biceps', 'Cable', 'Face the low pulley and curl the bar while keeping elbows fixed.'],

  // Triceps
  ['Close-Grip Bench Press', 'Triceps', 'Barbell', 'Hands about shoulder-width apart, elbows tucked, press to lockout.'],
  ['Skull Crusher', 'Triceps', 'Barbell', 'Lower the bar toward your forehead by bending only at the elbows.'],
  ['Triceps Pushdown', 'Triceps', 'Cable', 'Elbows at your sides, push the bar or rope down until arms are straight.'],
  ['Overhead Cable Extension', 'Triceps', 'Cable', 'Facing away from the pulley, extend the rope overhead.'],
  ['Overhead Dumbbell Extension', 'Triceps', 'Dumbbell', 'Hold one dumbbell overhead with both hands and lower behind your head.'],
  ['Dumbbell Kickback', 'Triceps', 'Dumbbell', 'Hinge forward, upper arm still, extend the dumbbell back.'],
  ['Bench Dip', 'Triceps', 'Bodyweight', 'Hands on a bench behind you, lower your hips and press back up.'],
  ['Diamond Push-Up', 'Triceps', 'Bodyweight', 'Hands together under the chest forming a diamond, then push up.'],

  // Legs
  ['Back Squat', 'Legs', 'Barbell', 'Bar on upper back, brace, sit down between your hips to at least parallel and drive up.'],
  ['Front Squat', 'Legs', 'Barbell', 'Bar resting on the front of the shoulders, elbows high, squat upright.'],
  ['Goblet Squat', 'Legs', 'Dumbbell', 'Hold a dumbbell at your chest and squat deep with an upright torso.'],
  ['Leg Press', 'Legs', 'Machine', 'Feet shoulder-width on the platform, lower until knees are near 90° and press.'],
  ['Hack Squat', 'Legs', 'Machine', 'Shoulders under the pads, squat down and drive through the whole foot.'],
  ['Walking Lunge', 'Legs', 'Dumbbell', 'Step forward, lower the back knee toward the floor, and step through.'],
  ['Reverse Lunge', 'Legs', 'Dumbbell', 'Step back into a lunge and drive through the front foot to stand.'],
  ['Bulgarian Split Squat', 'Legs', 'Dumbbell', 'Rear foot on a bench, lower straight down on the front leg.'],
  ['Step-Up', 'Legs', 'Dumbbell', 'Step onto a box, push through the top leg and control the step down.'],
  ['Romanian Deadlift', 'Legs', 'Barbell', 'Soft knees, push your hips back and lower the bar along your legs until you feel the hamstrings.'],
  ['Leg Extension', 'Legs', 'Machine', 'Extend your knees fully and squeeze the quads at the top.'],
  ['Lying Leg Curl', 'Legs', 'Machine', 'Curl your heels toward your glutes without lifting the hips.'],
  ['Seated Leg Curl', 'Legs', 'Machine', 'Pull the pad down and back, pausing when your knees are fully bent.'],
  ['Standing Calf Raise', 'Legs', 'Machine', 'Rise up onto the balls of your feet, pause, then lower into a stretch.'],
  ['Seated Calf Raise', 'Legs', 'Machine', 'Knees under the pad, raise heels as high as possible.'],
  ['Bodyweight Squat', 'Legs', 'Bodyweight', 'Arms forward, sit down and back, then stand tall.'],
  ['Wall Sit', 'Legs', 'Bodyweight', 'Back against a wall, thighs parallel to the floor, hold the position.'],

  // Glutes
  ['Hip Thrust', 'Glutes', 'Barbell', 'Upper back on a bench, drive hips up until your body is flat and squeeze.'],
  ['Glute Bridge', 'Glutes', 'Bodyweight', 'Lying on your back, push through your heels to raise the hips.'],
  ['Cable Kickback', 'Glutes', 'Cable', 'Ankle strap on, kick the leg back while keeping your torso still.'],
  ['Hip Abduction Machine', 'Glutes', 'Machine', 'Push the pads outward and control them back in.'],
  ['Sumo Deadlift', 'Glutes', 'Barbell', 'Wide stance, toes out, grip inside the knees and stand up tall.'],
  ['Kettlebell Swing', 'Glutes', 'Kettlebell', 'Hinge and snap the hips forward to swing the bell to chest height.'],

  // Core
  ['Plank', 'Core', 'Bodyweight', 'On forearms and toes, keep a straight line from head to heels and brace.'],
  ['Side Plank', 'Core', 'Bodyweight', 'On one forearm, lift the hips so the body forms a straight line.'],
  ['Crunch', 'Core', 'Bodyweight', 'Curl your shoulders off the floor by contracting the abs.'],
  ['Bicycle Crunch', 'Core', 'Bodyweight', 'Alternate elbow to opposite knee while extending the other leg.'],
  ['Hanging Leg Raise', 'Core', 'Bodyweight', 'Hang from a bar and lift your legs without swinging.'],
  ['Russian Twist', 'Core', 'Bodyweight', 'Lean back slightly and rotate side to side, optionally holding a weight.'],
  ['Cable Crunch', 'Core', 'Cable', 'Kneel facing the pulley, crunch down by curling your spine.'],
  ['Ab Wheel Rollout', 'Core', 'Bodyweight', 'Roll forward keeping a braced core, then pull back with the abs.'],
  ['Dead Bug', 'Core', 'Bodyweight', 'On your back, extend opposite arm and leg while keeping the lower back down.'],
  ['Mountain Climber', 'Core', 'Bodyweight', 'In a plank, drive your knees toward your chest quickly.'],
  ['Pallof Press', 'Core', 'Cable', 'Stand side-on to the cable and press the handle straight out, resisting rotation.'],

  // Full body
  ['Burpee', 'Full Body', 'Bodyweight', 'Squat, kick back to a plank, return and jump up.'],
  ['Clean and Press', 'Full Body', 'Barbell', 'Pull the bar from the floor to the shoulders, then press overhead.'],
  ['Thruster', 'Full Body', 'Dumbbell', 'Front squat into an overhead press in one movement.'],
  ["Farmer's Carry", 'Full Body', 'Dumbbell', 'Hold heavy weights at your sides and walk tall.'],
  ['Kettlebell Goblet Squat', 'Full Body', 'Kettlebell', 'Hold the bell by the horns at your chest and squat deep.'],
  ['Turkish Get-Up', 'Full Body', 'Kettlebell', 'With the bell locked out overhead, move from lying to standing and back.'],
  ['Band Pull-Apart', 'Full Body', 'Band', 'Hold a band at chest height and pull it apart by squeezing your shoulder blades.'],
  ['Box Jump', 'Legs', 'Bodyweight', 'Swing your arms, jump onto the box landing softly with both feet, then step down.'],
  ['Wall Ball', 'Full Body', 'Medicine Ball', 'Squat with the ball at your chest, then drive up and throw it to a target on the wall.'],
  ['Power Clean', 'Full Body', 'Barbell', 'Pull the bar explosively from the floor and catch it on the front of your shoulders in a quarter squat.'],
  ['Sled Push', 'Full Body', 'Sled', 'Arms locked, body low at 45°, drive the sled with short powerful steps. Log metres as reps.'],
  ['Yoga / Mobility', 'Full Body', 'Bodyweight', 'Easy flowing stretches for hips, hamstrings, back and shoulders. Log minutes.', 'timed'],

  // Cardio
  ['Assault Bike', 'Cardio', 'Cardio Machine', 'Push and pull the handles while pedalling. Great for hard intervals.'],
  ['Ski Erg', 'Cardio', 'Cardio Machine', 'Pull the handles down using your lats and core, hinging at the hips.'],
  ['Hiking', 'Cardio', 'Bodyweight', 'Time on your feet outdoors. Log minutes and distance.'],
  ['Running', 'Cardio', 'Cardio Machine', 'Log minutes and distance. Keep an easy, conversational pace on most runs.'],
  ['Treadmill Incline Walk', 'Cardio', 'Cardio Machine', 'Set an incline and walk briskly without holding the rails.'],
  ['Cycling', 'Cardio', 'Cardio Machine', 'Log minutes and distance. Adjust the seat so your knee is slightly bent at the bottom.'],
  ['Rowing Machine', 'Cardio', 'Cardio Machine', 'Legs, then body, then arms on the drive; reverse on the return.'],
  ['Elliptical', 'Cardio', 'Cardio Machine', 'Stand tall and push through the whole foot.'],
  ['Stair Climber', 'Cardio', 'Cardio Machine', 'Steady steps, light grip on the rails.'],
  ['Jump Rope', 'Cardio', 'Bodyweight', 'Small hops on the balls of your feet, turning the rope with your wrists.'],
  ['Swimming', 'Cardio', 'Bodyweight', 'Log minutes and distance swum.'],
  ['Jumping Jacks', 'Cardio', 'Bodyweight', 'Jump feet wide while raising arms overhead, then back together.'],
  ['HIIT Intervals', 'Cardio', 'Bodyweight', 'Alternate short hard efforts with recovery periods.']
];

const EXERCISES = EXERCISE_DATA.map(function (row) {
  return {
    id: row[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    name: row[0],
    muscle: row[1],
    equipment: row[2],
    tip: row[3],
    type: row[1] === 'Cardio' || row[4] === 'timed' ? 'cardio' : 'strength',
    custom: false
  };
});

const MUSCLE_GROUPS = ['Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps', 'Legs', 'Glutes', 'Core', 'Full Body', 'Cardio'];
const EQUIPMENT_TYPES = ['Barbell', 'Dumbbell', 'Machine', 'Cable', 'Bodyweight', 'Kettlebell', 'Band', 'Medicine Ball', 'Sled', 'Cardio Machine'];
