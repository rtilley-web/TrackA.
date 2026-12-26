// Pre-made workouts and multi-week programs.
// Items reference exercise ids from exercises.js. For timed/cardio exercises: reps = minutes, weight = km.
const TRAINING_LIBRARY = (function () {
  const set = (id, sets, reps, weight) => ({
    exId: id,
    sets: Array.from({ length: sets }, () => ({ reps: reps, weight: weight == null ? '' : weight }))
  });
  const timed = (id, minutes, km) => ({ exId: id, sets: [{ reps: Math.round(minutes), weight: km == null ? '' : km }] });
  const r1 = (n) => Math.round(n * 10) / 10;
  const run = (km, minPerKm) => timed('running', km * (minPerKm || 6.5), r1(km));
  const S = (name, note, items) => ({ name: name, note: note || '', items: items });

  /* ---------- Single pre-made workouts ---------- */
  const workouts = [
    { id: 'push', name: 'Push Day', category: 'Strength', minutes: 60, level: 'Intermediate',
      description: 'Chest, shoulders and triceps.',
      session: S('Push Day', 'Rest 2–3 min on the big lifts, 60–90 s on accessories.', [
        set('barbell-bench-press', 4, 8), set('incline-dumbbell-press', 3, 10), set('overhead-press', 3, 8),
        set('lateral-raise', 3, 15), set('triceps-pushdown', 3, 12), set('overhead-dumbbell-extension', 3, 12)]) },
    { id: 'pull', name: 'Pull Day', category: 'Strength', minutes: 60, level: 'Intermediate',
      description: 'Back and biceps with a heavy hinge.',
      session: S('Pull Day', 'Keep your back flat on deadlifts. Control every rep down.', [
        set('deadlift', 3, 5), set('pull-up', 4, 8), set('barbell-row', 3, 10),
        set('face-pull', 3, 15), set('hammer-curl', 3, 12), set('barbell-curl', 3, 10)]) },
    { id: 'legs', name: 'Leg Day', category: 'Strength', minutes: 65, level: 'Intermediate',
      description: 'Quads, hamstrings, glutes and calves.',
      session: S('Leg Day', 'Squat to depth you can control. Push hard on the leg press.', [
        set('back-squat', 4, 6), set('romanian-deadlift', 3, 10), set('leg-press', 3, 12),
        set('walking-lunge', 3, 12), set('lying-leg-curl', 3, 12), set('standing-calf-raise', 4, 15)]) },
    { id: 'upper', name: 'Upper Body', category: 'Strength', minutes: 55, level: 'All levels',
      description: 'Balanced push/pull upper session.',
      session: S('Upper Body', '', [
        set('barbell-bench-press', 4, 6), set('barbell-row', 4, 8), set('seated-dumbbell-shoulder-press', 3, 10),
        set('lat-pulldown', 3, 10), set('dumbbell-curl', 2, 12), set('triceps-pushdown', 2, 12)]) },
    { id: 'lower', name: 'Lower Body', category: 'Strength', minutes: 55, level: 'All levels',
      description: 'Squat, hinge and single-leg work plus core.',
      session: S('Lower Body', '', [
        set('front-squat', 4, 6), set('romanian-deadlift', 3, 8), set('bulgarian-split-squat', 3, 10),
        set('hip-thrust', 3, 10), set('hanging-leg-raise', 3, 12)]) },
    { id: 'full-body', name: 'Full Body Dumbbell', category: 'Strength', minutes: 45, level: 'Beginner',
      description: 'Only needs a pair of dumbbells and a bench.',
      session: S('Full Body Dumbbell', 'Plank: log seconds as reps.', [
        set('goblet-squat', 3, 10), set('dumbbell-bench-press', 3, 10), set('one-arm-dumbbell-row', 3, 10),
        set('romanian-deadlift', 3, 10), set('plank', 3, 45)]) },
    { id: 'hiit-20', name: '20-Minute HIIT', category: 'Conditioning', minutes: 20, level: 'All levels',
      description: 'Quick sweaty session, no long rests.',
      session: S('20-Minute HIIT', '40 s work / 20 s rest. Cycle through all moves, 4 rounds.', [
        set('burpee', 4, 10), set('mountain-climber', 4, 30), set('kettlebell-swing', 4, 15),
        set('bodyweight-squat', 4, 20), timed('jump-rope', 4)]) },
    { id: 'engine', name: 'Engine Builder WOD', category: 'CrossFit', minutes: 30, level: 'Intermediate',
      description: 'Classic CrossFit-style AMRAP.',
      session: S('Engine Builder WOD', 'AMRAP 20 min: 10 thrusters, 10 pull-ups, 10 box jumps, 250 m row. Log rounds as sets.', [
        set('thruster', 5, 10), set('pull-up', 5, 10), set('box-jump', 5, 10), timed('rowing-machine', 6)]) },
    { id: 'chipper', name: 'The Chipper', category: 'CrossFit', minutes: 35, level: 'Advanced',
      description: 'One long for-time workout — chip away at it.',
      session: S('The Chipper', 'For time: 50 wall balls, 40 KB swings, 30 box jumps, 20 power cleans, 10 burpees. Cap 30 min.', [
        set('wall-ball', 1, 50), set('kettlebell-swing', 1, 40), set('box-jump', 1, 30),
        set('power-clean', 1, 20), set('burpee', 1, 10)]) },
    { id: 'core', name: 'Core Blast', category: 'Conditioning', minutes: 15, level: 'All levels',
      description: 'Short core finisher.',
      session: S('Core Blast', 'Planks in seconds. Minimal rest.', [
        set('plank', 3, 45), set('dead-bug', 3, 12), set('russian-twist', 3, 20),
        set('hanging-leg-raise', 3, 10), set('pallof-press', 3, 12)]) },
    { id: 'easy-run', name: 'Easy 5K Run', category: 'Running', minutes: 35, level: 'All levels',
      description: 'Conversational-pace aerobic run.',
      session: S('Easy 5K Run', 'Zone 2: you should be able to hold a conversation.', [run(5, 7)]) },
    { id: 'intervals', name: 'Run Intervals', category: 'Running', minutes: 45, level: 'Intermediate',
      description: 'Speed work to get faster.',
      session: S('Run Intervals', '10 min warm-up, 6 × 3 min hard / 2 min easy, 5 min cool-down.', [run(7, 6)]) },
    { id: 'mobility', name: 'Recovery Mobility', category: 'Recovery', minutes: 30, level: 'All levels',
      description: 'Loosen up on a rest day.',
      session: S('Recovery Mobility', 'Hips, hamstrings, thoracic spine and shoulders. Breathe slowly.', [timed('yoga-mobility', 30)]) }
  ];

  /* ---------- Multi-week programs ---------- */
  // build(week) returns 7 entries (Mon..Sun); null = rest day.
  const ultraLong = [12, 14, 16, 12, 18, 20, 22, 16, 24, 27, 30, 32, 22, 18, 12, 50];

  /* ---------- Endurance-sport helpers ---------- */
  const ride = (km, kmh) => timed('cycling', (km / (kmh || 27)) * 60, r1(km));
  const swim = (m, secPer100) => timed('swimming', (m / 100) * (secPer100 || 115) / 60, r1(m / 1000));
  const r100 = (m) => Math.round(m / 100) * 100;
  const triStrength = (s) => [set('goblet-squat', s, 12), set('romanian-deadlift', s, 10), set('step-up', s, 10), set('straight-arm-pulldown', s, 12), set('plank', s, 45)];
  const swimDryland = (s) => [set('pull-up', s, 6), set('straight-arm-pulldown', s, 12), set('face-pull', s, 15), set('dead-bug', s, 12), set('side-plank', s, 30)];
  const bikeStrength = (s) => [set('back-squat', s, 6), set('bulgarian-split-squat', s, 8), set('romanian-deadlift', s, 8), set('hip-thrust', s, 10), set('plank', s, 45)];
  const CSS_TEST = 'TEST — Critical Swim Speed: 400 warm-up, then 400 m all-out, 10 min easy, 200 m all-out. CSS pace per 100 m = (400 time − 200 time) ÷ 2. Use it for every CSS set in the next block.';
  const FTP_TEST = 'TEST — FTP: 15 min warm-up incl. 3 × 1 min hard, 5 min easy, then 20 min all-out at an even effort. FTP ≈ 95% of the 20-min average power (or note average HR as threshold HR). Update your zones.';
  const RUN5K_TEST = 'BENCHMARK — 5K time trial: 15 min easy with 4 strides, then 5 km as fast as you can hold evenly on a flat route. Record the time: it sets your training paces and is repeated later to measure progress.';

  const TRI_TEXT = {
    test: { swim: CSS_TEST, bike: FTP_TEST,
      run: 'TEST — 5K time trial on a flat route after a 15 min warm-up. Your 5K pace sets the interval and threshold paces for the next block.' },
    base: {
      swimQ: '300 warm-up · 8 × 50 drills (catch-up, fingertip drag, 6-kick switch) · 8 × 100 at CSS +5 s/100 on 15 s rest · 200 easy. Focus: long, relaxed stroke and bilateral breathing.',
      bikeQ: 'Tempo: 3 × 10 min Zone 3 (76–90% FTP), 5 min easy between, cadence 85–95 rpm. Builds aerobic power.',
      runQ: '10 min easy, 8 × 1 min at 5K effort / 90 s jog, 10 min easy. Short, quick, relaxed — economy over speed.',
      swimE: 'Aerobic: 4 × 300 steady, 30 s rest, last 300 with pull buoy. Count strokes per length and try to hold them.',
      brick: 'Ride Zone 2, then run straight off the bike (aim for a sub-2 min transition). Run easy — this teaches your legs to run after cycling.',
      longRun: 'Zone 2, conversational pace. Builds the aerobic engine and durability.' },
    build: {
      swimQ: '400 warm-up · 4 × 50 build · 3 × (4 × 100 at CSS on 10 s rest, then 100 easy) · 200 easy. Raises threshold swim speed.',
      bikeQ: 'Threshold: 4 × 8 min at 95–100% FTP, 4 min easy. The key session for race-day power.',
      runQ: '15 min easy, 3 × 8 min at threshold (comfortably hard, ~10K pace), 2 min jog, 10 min easy.',
      swimE: 'Endurance: 3 × 500 at CSS +8 s/100, 30 s rest. Sight every 6–8 strokes on the last 500.',
      brick: 'Ride with the last 20 min at race effort, then run the first km at goal race pace and settle. Practise race-day fuelling.',
      longRun: 'Zone 2 with the last 10 min at race effort. Hold good form when tired.' },
    peak: {
      swimQ: '300 warm-up · 12 × 50 at race pace on 15 s rest · 4 × 200 at CSS · 200 easy. Sight every 6 strokes on the 200s.',
      bikeQ: 'VO₂ + race pace: 5 × 4 min at 110–115% FTP (4 min easy), then 15 min at race power. Sharpens top-end and race rhythm.',
      runQ: '15 min easy, 5 × 1 km at goal race pace, 90 s jog, 10 min easy.',
      swimE: 'Race simulation: continuous swim at race distance +10% at race effort. Fast first 100 m, then settle. Wear your wetsuit if racing open water.',
      brick: 'Race-specific brick: ride at goal race power, quick transition, run at goal race pace. Rehearse nutrition and kit exactly as on race day.',
      longRun: 'Steady long run; middle third at goal race pace.' },
    taper: {
      swimQ: 'Short and sharp: 400 easy, 8 × 50 at race pace with full rest, 200 easy.',
      bikeQ: 'Openers: 3 × 5 min at race effort, 5 min easy. Volume drops, intensity stays — fresh but sharp.',
      runQ: '15 min easy + 4 × 3 min at race pace, 2 min jog.',
      swimE: 'Easy aerobic swim with 4 × 100 at race pace. Practise sighting.',
      brick: 'Short brick at race effort to keep the bike-to-run switch familiar.',
      longRun: 'Reduced long run, relaxed. Trust the training.' }
  };

  // Shared week builder for triathlon programs: Mon swim quality, Tue bike quality, Wed run quality + strength,
  // Thu swim endurance, Fri rest, Sat brick, Sun long run. Final week is race week.
  function makeTri(cfg) {
    return function (w) {
      const ph = cfg.phase[w - 1];
      if (ph === 'race') {
        const R = cfg.race;
        return [
          S('Swim: race-week sharpener', '400 easy, 6 × 50 at race pace with full rest, 4 × 25 fast, 200 easy. Practise sighting.', [swim(1200, cfg.swimPace)]),
          S('Bike: openers', '45 min easy with 3 × 3 min at race effort and 3 × 30 s fast spin-ups. Check bike, tyres and brakes.', [ride(25, cfg.bikeKmh)]),
          S('Run: openers', '20 min easy + 4 × 20 s strides. No strength this week.', [run(4, cfg.runPace + 0.5)]),
          S('Swim + transition rehearsal', '20 min easy swim. At home, rehearse T1/T2: kit laid out in order, wetsuit off fast, helmet on before touching the bike.', [swim(1000, cfg.swimPace + 5)]),
          null,
          S('Pre-race shakeout', '15 min easy spin + 10 min jog with 3 strides. Rack the bike, check the course and your nutrition plan. Carb-load lightly (7–8 g/kg) and get an early night.', [ride(8, 24), run(2, cfg.runPace + 0.7)]),
          S(R.name, R.note, [swim(R.swim, cfg.swimPace - 5), ride(R.ride, cfg.bikeKmh + 3), run(R.run, cfg.runPace - 0.3)])
        ];
      }
      const T = TRI_TEXT[ph];
      const dl = cfg.deloads.includes(w);
      const test = cfg.tests.includes(w);
      const pre = dl ? 'Recovery week: volume down ~30%, keep it crisp. ' : '';
      const sw = cfg.swim[w - 1], bk = cfg.ride[w - 1], rn = cfg.run[w - 1];
      const strengthSets = ph === 'taper' ? 0 : dl ? 2 : 3;
      const brickRun = Math.min(cfg.brickMax, r1(rn * 0.4));
      return [
        S(test ? 'Swim: CSS test' : 'Swim: technique & CSS', pre + (test ? TRI_TEXT.test.swim : T.swimQ), [swim(r100(sw * 0.85), cfg.swimPace)]),
        S(test ? 'Bike: FTP test' : 'Bike: intervals', pre + (test ? TRI_TEXT.test.bike : T.bikeQ), [ride(r1(bk * 0.6), cfg.bikeKmh)]),
        S(test ? 'Run: 5K test + strength' : 'Run: quality + strength', pre + (test ? TRI_TEXT.test.run : T.runQ) + (strengthSets ? ` Then strength, ${strengthSets} rounds: injury-proofing for high training volume.` : ''),
          [run(r1(rn * 0.7), cfg.runPace - 0.3)].concat(strengthSets ? triStrength(strengthSets) : [])),
        S('Swim: endurance', pre + T.swimE, [swim(sw, cfg.swimPace + 5)]),
        null,
        S(`Brick: ${bk} km ride + ${brickRun} km run`, pre + T.brick, [ride(bk, cfg.bikeKmh), run(brickRun, cfg.runPace)]),
        S(`Long run ${rn} km`, pre + T.longRun, [run(rn, cfg.runPace + 0.6)])
      ];
    };
  }

  const programs = [
    {
      id: 'crossfit-50k', name: 'CrossFit + 50K Ultra', weeks: 16, level: 'Advanced', daysPerWeek: 6,
      tags: ['CrossFit', 'Ultra running', 'Hybrid'],
      summary: 'Keep your CrossFit strength and engine while building to a 50 km ultra. Lifting moves from volume to heavy strength to low-fatigue maintenance, metcons rotate every week, run quality progresses from tempo to intervals to hills, and the long run builds to 32 km before a 3-week taper. Squat and 5K benchmarks in weeks 1 and 9.',
      phases: [
        { weeks: '1–4', name: 'Base', focus: 'Squat & deadlift volume (4 × 6–8), tempo runs, aerobic EMOMs. Benchmarks in week 1, recovery in week 4' },
        { weeks: '5–8', name: 'Build', focus: 'Heavy lifting (5 × 5, 5 × 3), run intervals, harder metcons. Recovery in week 8' },
        { weeks: '9–13', name: 'Peak', focus: 'Retest, strength maintenance (front squat 4 × 3), hill repeats, back-to-back long weekends up to 32 km' },
        { weeks: '14–16', name: 'Taper & race', focus: 'Volume falls, sharpness stays. Race 50 km on the final Saturday' }
      ],
      build: function (w) {
        const L = ultraLong[w - 1];
        if (w === 16) {
          return [
            S('Light WOD', '3 easy rounds: 15 KB swings, 8 box step-ups, 10 push-ups. Nothing heavy this week.', [set('kettlebell-swing', 3, 15), set('step-up', 3, 8), set('push-up', 3, 10)]),
            S('Easy run', 'Conversational pace with 4 × 20 s strides.', [run(6, 7)]),
            S('Mobility', 'Hips, calves and feet. Lay out race kit and nutrition.', [timed('yoga-mobility', 30)]),
            null,
            S('Shakeout run', '15–20 min very easy with 4 short strides. Carb-load: 8–10 g/kg today.', [run(3, 7)]),
            S('50K RACE DAY', 'Start slower than you think (first 10 km feel "too easy"). Eat 60–90 g carbs per hour from the first 30 min, drink to thirst with electrolytes, power-hike every climb. You trained for this!', [run(50, 8.5)]),
            null
          ];
        }
        const ph = w <= 4 ? 'base' : w <= 8 ? 'build' : w <= 13 ? 'peak' : 'taper';
        const dl = [4, 8, 13, 14, 15].includes(w);
        const test = w === 1 || w === 9;
        const rot = (w - 1) % 3;
        const cut = (s) => (dl ? Math.max(2, s - 1) : s);
        const pre = dl ? 'Lighter week: one set fewer on lifts and keep metcons sub-maximal. ' : '';
        const SQ = {
          base: ['back-squat', 4, 8, 'Back squat 4 × 8 at ~70% 1RM, 2 s down.'],
          build: ['back-squat', 5, w <= 6 ? 5 : 3, `Back squat 5 × ${w <= 6 ? 5 : 3} at ${w <= 6 ? '78–82' : '85–88'}% 1RM.`],
          peak: ['front-squat', 4, 3, 'Front squat 4 × 3 at ~85% — keeps strength with minimal leg fatigue while mileage peaks.'],
          taper: ['front-squat', 3, 3, 'Front squat 3 × 3, crisp and fast.']
        }[ph];
        const PULL = {
          base: [['deadlift', 4, 6], ['overhead-press', 4, 8], ['bulgarian-split-squat', 3, 10], ['back-extension', 3, 12]],
          build: [['deadlift', 5, 3], ['overhead-press', 5, 5], ['power-clean', 6, 2], ['step-up', 3, 10]],
          peak: [['deadlift', 3, 3], ['overhead-press', 3, 5], ['step-up', 3, 12], ['side-plank', 3, 40]],
          taper: [['deadlift', 2, 3], ['overhead-press', 3, 5], ['dead-bug', 3, 10]]
        }[ph];
        const PULL_NOTE = {
          base: 'Deadlift 4 × 6, strict press 4 × 8, then single-leg and posterior-chain work to bulletproof your legs for the long runs.',
          build: 'Heavy: deadlift 5 × 3, strict press 5 × 5, then power clean EMOM 6 × 2 for speed-strength. Step-ups for climbing legs.',
          peak: 'Maintenance: deadlift 3 × 3, press 3 × 5 — just enough to hold strength while mileage peaks. Weighted step-ups for climbing.',
          taper: 'Light touch: deadlift 2 × 3, press 3 × 5. Stay sharp, not sore.'
        }[ph];
        const METCON = [
          { t: '21-15-9', n: '21-15-9 for time: thrusters (40/30 kg) and pull-ups. Target under 8 min.', i: [set('thruster', 3, 15), set('pull-up', 3, 15)] },
          { t: 'Box & bell AMRAP', n: '14-min AMRAP: 10 box jumps, 15 KB swings, 20 wall balls. Steady pace, no long rests.', i: [set('box-jump', 5, 10), set('kettlebell-swing', 5, 15), set('wall-ball', 5, 20)] },
          { t: 'Clean & burpee ladder', n: 'Ascending EMOM: minute 1 = 3 power cleans + 3 burpees, add 1 rep of each every minute until you can\'t finish inside the minute.', i: [set('power-clean', 8, 6), set('burpee', 8, 6)] }
        ][rot];
        const ENGINE = {
          base: ['Aerobic EMOM', '24-min EMOM: 12 cal row / 12 cal ski / 12 KB swings / rest. Conversational effort — builds aerobic base without impact.', [timed('rowing-machine', 6), timed('ski-erg', 6), set('kettlebell-swing', 6, 12)]],
          build: ['Engine 5 rounds', '5 rounds for time: 500 m row, 15 wall balls, 12 KB swings, 10 burpees. Hard but sustainable — hold your round times.', [timed('rowing-machine', 10), set('wall-ball', 5, 15), set('kettlebell-swing', 5, 12), set('burpee', 5, 10)]],
          peak: ['Long aerobic erg', '40 min continuous, rotating row / bike / ski every 10 min at ~75% effort. Aerobic volume without extra leg pounding.', [timed('rowing-machine', 14), timed('assault-bike', 13), timed('ski-erg', 13)]],
          taper: ['Easy erg flush', '25 min easy, rotating ergs.', [timed('rowing-machine', 12), timed('ski-erg', 13)]]
        }[ph];
        const RUNQ = test ? ['Benchmark: 5K time trial', RUN5K_TEST + (w === 9 ? ' Compare with week 1.' : ''), [run(7, 5.5)]] : {
          base: ['Tempo run', `15 min easy, ${15 + w * 2} min at comfortably-hard tempo, 10 min easy. Raises lactate threshold.`, [run(r1(Math.max(7, L * 0.45)), 6)]],
          build: ['Interval run', `Warm up, then ${5 + (w - 5)} × 4 min at 10K effort / 2 min easy. Cool down. Builds VO₂ max.`, [run(r1(Math.max(8, L * 0.4)), 6)]],
          peak: ['Hill repeats', `Warm up, then ${6 + Math.min(4, w - 9)} × 90 s hard uphill, jog down. Power-hike the last 2 reps as you will on race day.`, [run(r1(Math.max(8, L * 0.35)), 6.5)]],
          taper: ['Short tempo', '10 min easy, 3 × 5 min at marathon effort, 10 min easy.', [run(8, 6)]]
        }[ph];
        return [
          S(test ? 'Benchmark: squat 3RM + metcon' : `CrossFit: squat + ${METCON.t}`,
            pre + (test ? 'Work up to a heavy 3-rep-max back squat and record it. Then: ' : SQ[3] + ' Then: ') + METCON.n,
            [set(test ? 'back-squat' : SQ[0], test ? 5 : cut(SQ[1]), test ? 3 : SQ[2])].concat(METCON.i)),
          S('Easy run + mobility', 'Zone 2 — you should be able to chat the whole way. Then 15 min hips, calves and thoracic spine.', [run(r1(Math.max(6, L * 0.4)), 7), timed('yoga-mobility', 15)]),
          S(`CrossFit: ${ENGINE[0]}`, pre + ENGINE[1], ENGINE[2]),
          S(RUNQ[0], pre + RUNQ[1], RUNQ[2]),
          S('CrossFit: pull + press', pre + PULL_NOTE, PULL.map((x) => set(x[0], cut(x[1]), x[2]))),
          S(`Long run ${L} km`, w >= 9 ? 'Trails if possible. Practise race fuel (60–90 g carbs/hour), kit and power-hiking the climbs.' : 'Easy pace. Practise eating and drinking on the move from 60 min onwards.', [run(L, 7.5)]),
          w >= 9 && !dl ? S('Back-to-back: recovery hike', 'Easy time on feet the day after the long run — builds ultra durability on tired legs.', [timed('hiking', 75 + (w - 9) * 10)]) : null
        ];
      }
    },
    {
      id: 'hypertrophy-run', name: 'Hypertrophy + Run', weeks: 12, level: 'Intermediate', daysPerWeek: 6,
      tags: ['Muscle', 'Running', 'Hybrid'],
      summary: 'Build muscle with a 4-day upper/lower split while improving your running. Three blocks each use different exercise variations so muscles keep adapting: volume (3 × 12), accumulation (4 × 10) and intensification (4 × 6 with drop sets). Running moves from easy miles to strides to tempo. Deload and optional 5RM test in week 12.',
      phases: [
        { weeks: '1–4', name: 'Block 1: Volume', focus: 'Main lifts 3 × 12, learn the movements, find working weights. Easy runs' },
        { weeks: '5–8', name: 'Block 2: Accumulation', focus: 'New variations (incline, pendlay, front squat), 4 × 10. Runs add strides' },
        { weeks: '9–11', name: 'Block 3: Intensification', focus: 'Heavier 4 × 6 main lifts, drop sets on accessories, tempo runs' },
        { weeks: '12', name: 'Deload & test', focus: 'Half volume to recover and grow. Optional 5RM test on bench and squat' }
      ],
      build: function (w) {
        const b = w <= 4 ? 0 : w <= 8 ? 1 : 2;
        const deload = w === 12;
        const wib = b === 2 ? w - 8 : w - b * 4;
        const main = deload ? [2, 8] : [[3, 12], [4, 10], [4, 6]][b];
        const accReps = [12, 10, 10][b];
        const accSets = deload ? 2 : 3 + (wib >= 3 ? 1 : 0);
        const D = {
          upperA: [['barbell-bench-press', 'barbell-row', 'seated-dumbbell-shoulder-press', 'lat-pulldown', 'lateral-raise', 'barbell-curl', 'triceps-pushdown'],
            ['incline-barbell-bench-press', 'pendlay-row', 'arnold-press', 'chin-up', 'cable-lateral-raise', 'incline-dumbbell-curl', 'skull-crusher'],
            ['barbell-bench-press', 't-bar-row', 'overhead-press', 'pull-up', 'lateral-raise', 'ez-bar-curl', 'close-grip-bench-press']],
          lowerA: [['back-squat', 'romanian-deadlift', 'leg-press', 'lying-leg-curl', 'standing-calf-raise'],
            ['front-squat', 'hip-thrust', 'hack-squat', 'seated-leg-curl', 'seated-calf-raise'],
            ['back-squat', 'romanian-deadlift', 'bulgarian-split-squat', 'lying-leg-curl', 'standing-calf-raise']],
          upperB: [['incline-dumbbell-press', 'pull-up', 'chest-supported-row', 'cable-lateral-raise', 'dumbbell-fly', 'hammer-curl', 'overhead-dumbbell-extension'],
            ['dumbbell-bench-press', 'one-arm-dumbbell-row', 'seated-cable-row', 'rear-delt-fly', 'cable-crossover', 'preacher-curl', 'overhead-cable-extension'],
            ['incline-dumbbell-press', 'lat-pulldown', 'seated-cable-row', 'face-pull', 'pec-deck', 'cable-curl', 'triceps-pushdown']],
          lowerB: [['bulgarian-split-squat', 'hip-thrust', 'leg-extension', 'seated-leg-curl', 'seated-calf-raise'],
            ['walking-lunge', 'romanian-deadlift', 'leg-press', 'leg-extension', 'standing-calf-raise'],
            ['hack-squat', 'hip-thrust', 'walking-lunge', 'leg-extension', 'seated-calf-raise']]
        };
        const highRep = (id) => /lateral|calf|fly|crossover|pec-deck|face-pull|rear-delt|leg-extension/.test(id);
        const mk = (list) => list.map((id, i) => (i < 2 ? set(id, main[0], main[1]) : set(id, accSets, highRep(id) ? 15 : accReps)));
        const label = ['Block 1 — volume', 'Block 2 — accumulation', 'Block 3 — intensification'][b];
        const short = deload ? 'deload' : label.split(' — ')[1];
        const note = deload
          ? 'Deload: 2 easy sets per exercise at ~60% of normal weight. Optional: at the end of the week, work up to a 5-rep max on bench and squat to measure 12 weeks of progress.'
          : (w === 1 ? 'Week 1: find working weights at RPE 7 (3 reps left in the tank). ' : '') +
            `${label}: main lifts ${main[0]} × ${main[1]}, accessories ${accSets} × ${accReps} (15 on isolation moves). Leave 1–2 reps in the tank; add weight when you hit the top of the range on every set.` +
            (b === 2 ? ' Drop set on the last set of each accessory: reduce the weight 25% and rep out.' : '') +
            (wib >= 3 ? ' Extra accessory set this week.' : '');
        const easyKm = deload ? 4 : 5 + Math.floor((w - 1) / 3);
        const longKm = deload ? 6 : r1(6 + (w - 1) * 0.75);
        const CORE = [[set('plank', 3, 45), set('dead-bug', 3, 12)], [set('hanging-leg-raise', 3, 10), set('side-plank', 3, 30)], [set('ab-wheel-rollout', 3, 10), set('pallof-press', 3, 12)]][b];
        const midRun = deload ? ['Easy run + core', 'Easy, short and relaxed.']
          : [['Easy run + core', 'Easy, conversational pace. Running stays easy so it doesn\'t eat into recovery.'],
            ['Easy run + strides + core', 'Easy run finishing with 6 × 20 s strides (fast but relaxed) to improve running economy.'],
            ['Tempo run + core', `10 min easy, ${10 + wib * 5} min at comfortably-hard tempo, 5 min easy. Builds threshold without heavy leg fatigue.`]][b];
        return [
          S(`Upper A (${short})`, note, mk(D.upperA[b])),
          S(`Lower A (${short})`, note, mk(D.lowerA[b])),
          S(`${midRun[0]} — ${easyKm} km`, midRun[1], [run(easyKm, b === 2 && !deload ? 6 : 6.5)].concat(CORE)),
          S(`Upper B (${short})`, note, mk(D.upperB[b])),
          S(`Lower B (${short})`, note, mk(D.lowerB[b])),
          S(`Long run ${longKm} km`, b === 0 ? 'Steady and relaxed.' : b === 1 ? 'Steady, with the final 2 km a little quicker.' : 'Steady, with the middle third at a comfortably-hard pace.', [run(longKm, 6.5)]),
          null
        ];
      }
    },
    {
      id: 'half-marathon-strength', name: 'Half Marathon + Strength', weeks: 12, level: 'Intermediate', daysPerWeek: 5,
      tags: ['Running', 'Strength'],
      summary: 'Three runs and two runner-specific strength sessions a week, building to a half marathon (21.1 km) on the final Saturday. Every quality run is different — fartlek, hills, 1 km reps, tempo and race-pace blocks — and strength moves from foundation to heavy to power. 5K benchmarks in weeks 1 and 7.',
      phases: [
        { weeks: '1–4', name: 'Base', focus: 'Fartlek and hill sprints, foundation strength (goblet squat, RDL, step-ups). 5K benchmark in week 1' },
        { weeks: '5–9', name: 'Build', focus: 'Heavy strength (squat 4 × 5), 1 km reps and tempo, long runs with fast finishes. Retest in week 7, recovery in weeks 5 and 9' },
        { weeks: '10–11', name: 'Peak', focus: 'Race-pace blocks, power work (box jumps), 16 km dress rehearsal' },
        { weeks: '12', name: 'Race week', focus: 'Sharpen and race 21.1 km on Saturday' }
      ],
      build: function (w) {
        if (w === 12) {
          return [
            S('Light strength', 'Activation only: 2 × 10 goblet squats, 2 × 10 glute bridges, 2 × 30 s plank.', [set('goblet-squat', 2, 10), set('glute-bridge', 2, 10), set('plank', 2, 30)]),
            S('Race-pace sharpener', '15 min easy, 3 × 1 km at goal half-marathon pace (2 min jog), 10 min easy.', [run(7, 6)]),
            S('Easy run', '25 min easy + 4 strides.', [run(4, 6.5)]),
            S('Mobility', 'Calves, hips and hamstrings. Plan race fuelling: a gel every 30–40 min.', [timed('yoga-mobility', 20)]),
            null,
            S('HALF MARATHON RACE DAY', 'First 5 km at goal pace (not faster), settle through 15 km, then push. Take a gel at ~40 and ~75 min.', [run(21.1, 5.8)]),
            null
          ];
        }
        const ph = w <= 4 ? 'base' : w <= 9 ? 'build' : 'peak';
        const dl = w === 5 || w === 9;
        const cut = (s) => (dl ? Math.max(2, s - 1) : s);
        const L = [8, 9, 10, 11, 9, 12, 14, 15, 12, 16, 14][w - 1];
        const Q = [
          ['Benchmark: 5K time trial', RUN5K_TEST, 7],
          ['Fartlek', '10 min easy, 8 × 1 min fast / 1 min easy, 10 min easy. Introduces speed playfully.', 7],
          ['Hill sprints', '15 min easy, 8 × 30 s hard uphill, walk down, 10 min easy. Builds power and form.', 6],
          ['10K-effort reps', '15 min easy, 6 × 2 min at 10K effort / 90 s jog, 10 min easy.', 7],
          ['Easy + strides', 'Recovery week: 30 min easy + 6 × 20 s strides.', 6],
          ['1 km reps', '15 min easy, 5 × 1 km at 10K pace / 90 s jog, 10 min easy. Builds VO₂ max.', 9],
          ['Benchmark: 5K time trial', RUN5K_TEST + ' Compare with week 1 and update your paces.', 7],
          ['Threshold tempo', '15 min easy, 2 × 15 min at threshold (comfortably hard) / 3 min jog, 10 min easy.', 10],
          ['Cruise intervals', 'Recovery week: 15 min easy, 4 × 5 min at half-marathon pace / 2 min jog.', 8],
          ['Race-pace blocks', '15 min easy, 3 × 3 km at goal half-marathon pace / 2 min jog, 10 min easy.', 13],
          ['Speed + race pace', '15 min easy, 5 × 1 km at 10K pace, then 10 min at half-marathon pace, 10 min easy.', 12]
        ][w - 1];
        const LONG = { base: 'Easy and conversational. Time on feet matters more than pace.',
          build: w % 2 === 0 ? 'Easy, with the final 3 km at goal half-marathon pace.' : 'Fast finish: easy for most of it, then the final 20 min progressively quicker.',
          peak: w === 10 ? 'Dress rehearsal: middle 8 km at goal half-marathon pace, practise race-day gels.' : 'Easy, relaxed — absorb the training.' }[ph];
        const SA = { base: [['goblet-squat', 3, 10], ['romanian-deadlift', 3, 10], ['step-up', 3, 10], ['standing-calf-raise', 3, 15], ['plank', 3, 40]],
          build: [['back-squat', 4, 5], ['romanian-deadlift', 4, 6], ['bulgarian-split-squat', 3, 8], ['standing-calf-raise', 4, 12], ['hanging-leg-raise', 3, 10]],
          peak: [['back-squat', 3, 3], ['box-jump', 4, 4], ['standing-calf-raise', 3, 12], ['plank', 3, 45]] }[ph];
        const SB = { base: [['reverse-lunge', 3, 10], ['glute-bridge', 3, 15], ['inverted-row', 3, 10], ['dead-bug', 3, 12], ['side-plank', 3, 30]],
          build: [['deadlift', 3, 5], ['step-up', 3, 8], ['box-jump', 4, 5], ['pallof-press', 3, 12], ['seated-calf-raise', 3, 15]],
          peak: [['deadlift', 2, 3], ['step-up', 2, 8], ['dead-bug', 3, 10]] }[ph];
        const SNOTE = { base: 'Foundation strength: controlled reps, focus on single-leg stability and calves — the most common running injury sites.',
          build: 'Heavy strength: 3–6 reps with good form. Stronger legs improve running economy without adding bulk.',
          peak: 'Power & maintenance: low reps, explosive intent. Keep it short so you stay fresh for running.' }[ph];
        const pre = dl ? 'Recovery week: one set fewer. ' : '';
        return [
          S(`Strength A (${ph})`, pre + SNOTE, SA.map((x) => set(x[0], cut(x[1]), x[2]))),
          S(Q[0], Q[1], [run(Q[2], 6)]),
          S('Easy run', 'Zone 2, conversational. Easy days make hard days possible.', [run(5 + Math.min(2, Math.floor(w / 5)), 6.5)]),
          S(`Strength B (${ph})`, pre + SNOTE, SB.map((x) => set(x[0], cut(x[1]), x[2]))),
          null,
          S(`Long run ${L} km`, LONG, [run(L, 6.5)]),
          null
        ];
      }
    },
    {
      id: 'race-prep', name: 'Fitness Race Prep', weeks: 10, level: 'Intermediate', daysPerWeek: 5,
      tags: ['Hybrid', 'Running', 'Functional'],
      summary: 'For indoor fitness races of 8 × 1 km runs with functional stations (ski, sled, burpee broad jumps, row, carries, lunges, wall balls). Strength moves from foundation to heavy to power, stations rotate weekly so you practise them all, and compromised-running rounds grow until a full simulation. Benchmark in weeks 1 and 8.',
      phases: [
        { weeks: '1–3', name: 'Foundation', focus: 'Station technique, base strength (squat 4 × 8, carries), benchmark in week 1' },
        { weeks: '4–7', name: 'Compromised running', focus: 'Run + station rounds that grow every week, heavy sled and lunges. Recovery in week 6' },
        { weeks: '8–9', name: 'Sharpen', focus: 'Retest, half-race simulations, power work' },
        { weeks: '10', name: 'Race week', focus: 'Openers and race on Saturday' }
      ],
      build: function (w) {
        if (w === 10) {
          return [
            S('Light strength', 'Activation: 2 × 8 goblet squats, 2 × 20 m sled push, 2 × 40 m farmers carry.', [set('goblet-squat', 2, 8), set('sled-push', 2, 20), set('farmer-s-carry', 2, 40)]),
            S('Openers', '3 × (1 km at race pace + 20 wall balls), full recovery.', [run(3, 5.5), set('wall-ball', 3, 20)]),
            S('Easy run', '25 min easy + 4 strides.', [run(4, 6.5)]),
            S('Mobility', 'Hips, quads and shoulders. Check shoes, gloves and race nutrition.', [timed('yoga-mobility', 20)]),
            null,
            S('RACE DAY', '8 × 1 km + 8 stations. Run the first 4 km at a controlled pace, don\'t sprint into stations, breathe through the sled, then empty the tank from the lunges onward.', [run(8, 5.5), timed('ski-erg', 4), set('sled-push', 1, 50), set('burpee', 1, 80), timed('rowing-machine', 4), set('farmer-s-carry', 1, 200), set('walking-lunge', 1, 100), set('wall-ball', 1, 100)]),
            null
          ];
        }
        const ph = w <= 3 ? 'foundation' : w <= 7 ? 'compromised' : 'sharpen';
        const dl = w === 6;
        const test = w === 1 || w === 8;
        const rounds = dl ? 3 : Math.min(8, 2 + w);
        const PAIRS = [
          ['ski 500 m + sled push 25 m', [timed('ski-erg', 2), set('sled-push', 1, 25)]],
          ['row 500 m + 20 burpee broad jumps', [timed('rowing-machine', 2), set('burpee', 1, 20)]],
          ['20 wall balls + 20 walking lunges', [set('wall-ball', 1, 20), set('walking-lunge', 1, 20)]],
          ['farmers carry 100 m + sled push 25 m', [set('farmer-s-carry', 1, 100), set('sled-push', 1, 25)]]
        ];
        const pair = PAIRS[(w - 1) % 4];
        const repeat = (it, n) => ({ exId: it.exId, sets: Array.from({ length: n }, () => Object.assign({}, it.sets[0])) });
        const STR = { foundation: [['back-squat', 4, 8], ['deadlift', 3, 8], ['walking-lunge', 3, 12], ['farmer-s-carry', 4, 40], ['plank', 3, 45]],
          compromised: [['back-squat', 5, 5], ['sled-push', 6, 20], ['walking-lunge', 4, 16], ['farmer-s-carry', 4, 60], ['hanging-leg-raise', 3, 10]],
          sharpen: [['power-clean', 5, 3], ['box-jump', 4, 5], ['sled-push', 5, 25], ['farmer-s-carry', 3, 80]] }[ph];
        const STR_NOTE = { foundation: 'Foundation: squat 4 × 8 and deadlift 3 × 8 build the base for sled and lunges; carries build grip.',
          compromised: 'Heavy: squat 5 × 5, heavy sled pushes (race weight +10%), weighted lunges. Strength makes the stations cheaper.',
          sharpen: 'Power: explosive cleans and box jumps, fast sled pushes at race weight. Low fatigue, high intent.' }[ph];
        let TUE;
        if (test) TUE = ['Benchmark: mini race', 'BENCHMARK — for time: 1 km run, 50 wall balls, 1 km run, 1000 m row, 1 km run. Record it' + (w === 8 ? ' and compare with week 1.' : ' and repeat in week 8.'), [run(3, 5.5), set('wall-ball', 1, 50), timed('rowing-machine', 4)]];
        else if (ph === 'foundation') TUE = ['Run + station technique', `4 × (800 m run, then ${pair[0]} at moderate effort). Focus on technique and smooth transitions, not speed.`, [run(3.2, 6)].concat(pair[1].map((it) => repeat(it, 4)))];
        else if (ph === 'compromised') TUE = [`Compromised running × ${rounds}`, `${rounds} rounds: 1 km at race pace, then ${pair[0]}. Hold the same 1 km split every round — that's the skill.`, [run(rounds, 5.5)].concat(pair[1].map((it) => repeat(it, rounds)))];
        else TUE = ['Half-race simulation', 'Race order, race effort: 4 × 1 km run with ski 1000 m, sled push 50 m, burpee broad jumps 80 m, row 1000 m. Practise pacing and fuelling.', [run(4, 5.5), timed('ski-erg', 4), set('sled-push', 1, 50), set('burpee', 1, 40), timed('rowing-machine', 4)]];
        const THU = [
          ['Station EMOM', '24-min EMOM: ski 15 cal / 10 burpees / row 15 cal / 20 wall balls.', [timed('ski-erg', 6), set('burpee', 6, 10), timed('rowing-machine', 6), set('wall-ball', 6, 20)]],
          ['Run-carry intervals', '6 rounds: 400 m run, 15 KB swings, 50 m farmers carry. Steady, controlled breathing.', [run(2.4, 5.5), set('kettlebell-swing', 6, 15), set('farmer-s-carry', 6, 50)]],
          ['Threshold ergs', '5 × 5 min hard, alternating ski and row, 1 min rest. Builds the engine for the erg stations.', [timed('ski-erg', 15), timed('rowing-machine', 10)]]
        ][(w - 1) % 3];
        return [
          S(`Strength (${ph})`, (dl ? 'Recovery week: one set fewer. ' : '') + STR_NOTE, STR.map((x) => set(x[0], dl ? Math.max(2, x[1] - 1) : x[1], x[2]))),
          S(TUE[0], TUE[1], TUE[2]),
          S('Easy run', 'Zone 2. Aerobic base means faster recovery between stations.', [run(dl ? 5 : 6 + Math.min(2, Math.floor(w / 4)), 6.5)]),
          S(THU[0], (dl ? 'Recovery week: shorten by a third. ' : '') + THU[1], THU[2]),
          null,
          S(`Long run ${8 + Math.min(4, w)} km`, w >= 7 ? 'Easy, with the final 2 km at race pace.' : 'Easy aerobic run.', [run(8 + Math.min(4, w), 6.5)]),
          null
        ];
      }
    },
    /* ---------- Triathlon ---------- */
    {
      id: 'tri-sprint', name: 'Sprint Triathlon Race Plan', weeks: 10, level: 'Beginner–Intermediate', daysPerWeek: 6,
      tags: ['Triathlon', 'Swim', 'Bike', 'Run'],
      summary: 'Race a sprint triathlon (750 m swim · 20 km bike · 5 km run) faster. Two swims, one quality bike and run, a weekly brick and a long run. Benchmark tests in weeks 1 and 5 set your training paces, with a race-week taper.',
      phases: [
        { weeks: '1–4', name: 'Base', focus: 'Swim technique, aerobic volume, first brick sessions. Tests in week 1, recovery in week 4' },
        { weeks: '5–6', name: 'Build', focus: 'Threshold work in all three sports. Retest in week 5' },
        { weeks: '7–8', name: 'Peak', focus: 'Race-pace intervals and race-specific bricks. Recovery in week 8' },
        { weeks: '9–10', name: 'Taper & race', focus: 'Volume drops 40–50%, intensity stays. Race on the final Sunday' }
      ],
      build: makeTri({
        phase: ['base', 'base', 'base', 'base', 'build', 'build', 'peak', 'peak', 'taper', 'race'],
        deloads: [4, 8], tests: [1, 5], brickMax: 3, swimPace: 125, bikeKmh: 27, runPace: 6,
        swim: [1200, 1400, 1600, 1200, 1700, 1900, 2000, 1500, 1500, 0],
        ride: [25, 30, 35, 25, 40, 45, 50, 35, 30, 0],
        run: [5, 6, 7, 5, 7, 8, 9, 6, 6, 0],
        race: { name: 'RACE DAY: Sprint Triathlon', swim: 750, ride: 20, run: 5,
          note: '750 m swim · 20 km bike · 5 km run. Swim the first 100 m hard to find space, then settle. Ride at 85–90% FTP and take 30–40 g carbs on the bike. Run the first km controlled, then build to the finish.' }
      })
    },
    {
      id: 'tri-olympic', name: 'Olympic Triathlon Performance', weeks: 16, level: 'Intermediate–Advanced', daysPerWeek: 6,
      tags: ['Triathlon', 'Swim', 'Bike', 'Run'],
      summary: 'A 16-week periodised plan for the standard distance (1.5 km swim · 40 km bike · 10 km run). Three 4-week blocks, each ending in a recovery week, then a 2-week peak and a 2-week taper. CSS, FTP and 5K tests in weeks 1 and 9 track your progress.',
      phases: [
        { weeks: '1–4', name: 'Base', focus: 'Aerobic volume and swim technique. Tests in week 1' },
        { weeks: '5–8', name: 'Build 1', focus: 'Threshold in all three sports, longer bricks' },
        { weeks: '9–12', name: 'Build 2', focus: 'Retest, then more threshold volume and race-pace work' },
        { weeks: '13–14', name: 'Peak', focus: 'VO₂ work, race-distance swims and full race-rehearsal bricks' },
        { weeks: '15–16', name: 'Taper & race', focus: 'Arrive fresh. Race on the final Sunday' }
      ],
      build: makeTri({
        phase: ['base', 'base', 'base', 'base', 'build', 'build', 'build', 'build', 'build', 'build', 'build', 'build', 'peak', 'peak', 'taper', 'race'],
        deloads: [4, 8, 12], tests: [1, 9], brickMax: 5, swimPace: 115, bikeKmh: 29, runPace: 5.5,
        swim: [1800, 2000, 2200, 1700, 2300, 2500, 2700, 2000, 2800, 3000, 3200, 2400, 3200, 3000, 2200, 0],
        ride: [40, 45, 50, 40, 55, 60, 70, 50, 75, 80, 90, 60, 90, 80, 50, 0],
        run: [7, 8, 9, 7, 10, 11, 12, 9, 13, 14, 15, 11, 15, 13, 9, 0],
        race: { name: 'RACE DAY: Olympic Triathlon', swim: 1500, ride: 40, run: 10,
          note: '1.5 km swim · 40 km bike · 10 km run. Hold CSS pace in the swim, sighting every 6–8 strokes. Ride at 85–92% FTP and take 60 g carbs per hour. Run the first 2 km at goal pace (not faster), then push from 7 km.' }
      })
    },
    /* ---------- Cycling ---------- */
    {
      id: 'cycle-sportive', name: 'Cycling: FTP Builder + 160 km Sportive', weeks: 12, level: 'Intermediate', daysPerWeek: 5,
      tags: ['Cycling', 'Endurance'],
      summary: 'Raise your FTP and build the endurance to ride a 100-mile sportive strongly. Sweet spot, threshold and VO₂ blocks, weekly long rides up to 140 km, FTP tests every 4 weeks and a structured fuelling practice.',
      phases: [
        { weeks: '1–4', name: 'Base', focus: 'Sweet spot, cadence work and gym strength. FTP test in week 1, recovery in week 4' },
        { weeks: '5–8', name: 'Build', focus: 'Threshold and over-under intervals, long rides with tempo finishes' },
        { weeks: '9–10', name: 'Peak', focus: 'VO₂ max and climbing repeats, longest rides (125–140 km)' },
        { weeks: '11–12', name: 'Taper & event', focus: 'Openers, then the 160 km sportive on the final Saturday' }
      ],
      build: function (w) {
        const ph = w <= 4 ? 'base' : w <= 8 ? 'build' : w <= 10 ? 'peak' : 'taper';
        const dl = w === 4 || w === 8;
        const test = [1, 5, 9].includes(w);
        const L = [60, 70, 80, 60, 90, 100, 115, 80, 125, 140, 90, 160][w - 1];
        const pre = dl ? 'Recovery week: shorter rides, keep a few intensity touches. ' : '';
        if (w === 12) {
          return [null,
            S('Openers', '60 min Zone 2 with 3 × 3 min at threshold and 3 × 30 s sprints.', [ride(30, 28)]),
            S('Easy spin', '45 min Zone 1–2. Check bike, tyres, lights and kit.', [ride(20, 25)]),
            S('Short openers', '45 min easy with 4 × 1 min at sportive effort.', [ride(22, 27)]),
            null,
            S('SPORTIVE DAY: 160 km', 'Ride the first 2 hours in Zone 2 even if you feel great. Eat 60–90 g carbs per hour from the start and drink 500–750 ml per hour. Climb seated at or below threshold and save your efforts for the last 40 km.', [ride(160, 26)]),
            S('Recovery spin', 'Optional 30 min very easy.', [ride(12, 22)])];
        }
        const Q = {
          base: [`Sweet spot: 3 × ${10 + (w - 1) * 2} min at 88–93% FTP, 5 min easy. The most time-efficient way to raise FTP.`,
            'Tempo + cadence: 3 × 15 min Zone 3 with 6 × 30 s spin-ups at 110+ rpm. Improves pedalling efficiency.'],
          build: [`Threshold: 3 × ${12 + (w - 5)} min at 95–100% FTP, 5 min easy. Directly raises FTP.`,
            'Over-unders: 4 × 9 min alternating 2 min at 95% / 1 min at 105% FTP. Teaches you to clear lactate while riding hard — ideal for surges and climbs.'],
          peak: ['VO₂ max: 6 × 3 min at 115–120% FTP, 3 min easy. Lifts your aerobic ceiling.',
            'Climbing: 5 × 6 min seated hill repeats at threshold, 60–70 rpm, recover on the descent. Builds sportive-specific muscular endurance.'],
          taper: ['Threshold touch: 2 × 10 min at 95% FTP.', 'Openers: 4 × 2 min at 105% FTP, full recovery.']
        }[ph];
        const strength = ph === 'base' || ph === 'build' ? bikeStrength(dl ? 2 : 3) : [];
        return [
          null,
          S(test ? 'FTP test' : 'Intervals 1', pre + (test ? FTP_TEST : Q[0]), [ride(30, 28)]),
          S('Endurance' + (strength.length ? ' + strength' : ''), pre + 'Zone 2 for 60–90 min.' + (strength.length ? ' Then heavy, low-rep strength: stronger legs mean more power per pedal stroke.' : ''), [ride(dl ? 25 : 35, 26)].concat(strength)),
          S('Intervals 2', pre + Q[1], [ride(30, 27)]),
          null,
          S(`Long ride ${L} km`, pre + 'Zone 2' + (w >= 5 ? ', with the final hour at tempo (Zone 3)' : '') + '. Practise fuelling: 60–80 g carbs per hour, starting in the first 30 min.', [ride(L, 26)]),
          S('Recovery spin', 'Zone 1, 45–60 min at high cadence to flush the legs after the long ride.', [ride(20, 23)])
        ];
      }
    },
    {
      id: 'cycle-tt', name: 'Cycling: 40 km Time Trial', weeks: 8, level: 'Intermediate–Advanced', daysPerWeek: 5,
      tags: ['Cycling', 'Race'],
      summary: 'Ride a faster 40 km time trial. Long threshold blocks in the aero position, VO₂ intervals to lift your ceiling, weekly TT simulations to practise pacing, and core work to hold a lower, faster position.',
      phases: [
        { weeks: '1–3', name: 'Threshold build', focus: 'FTP test, then longer threshold blocks' },
        { weeks: '4', name: 'Recovery', focus: 'Absorb the work' },
        { weeks: '5–7', name: 'Race-specific', focus: 'Retest, 2 × 25 min up to 1 × 40 min at TT power, pacing practice' },
        { weeks: '8', name: 'Taper & race', focus: 'Openers, then race the 40 km TT on Sunday' }
      ],
      build: function (w) {
        const dl = w === 4;
        if (w === 8) {
          return [null,
            S('Openers', '45 min with 3 × 3 min at TT power.', [ride(25, 30)]),
            S('Easy spin + position check', '40 min easy in the aero position. Check tyre pressures, skinsuit and helmet.', [ride(20, 27)]),
            S('Short openers', '30 min with 3 × 1 min at 105% FTP.', [ride(15, 30)]),
            null,
            S('Pre-race spin', '30 min easy + 2 × 2 min at race power. Ride the course if you can.', [ride(15, 28)]),
            S('RACE DAY: 40 km Time Trial', 'Warm up 25 min incl. 2 × 3 min at threshold. Start at no more than 100% FTP for the first 5 min, settle at 95–98% FTP, stay aero on the flats and empty the tank in the final 5 km.', [ride(40, 38)])];
        }
        const isTest = w === 1 || w === 5;
        const blocks = ['2 × 15', '2 × 18', '2 × 20', '2 × 12', '2 × 25', '3 × 15', '1 × 40'][w - 1];
        const pre = dl ? 'Recovery week. ' : '';
        return [
          null,
          S(isTest ? 'FTP test' : 'Threshold blocks', pre + (isTest ? FTP_TEST + ' This sets your TT target power.' : `Threshold: ${blocks} min at 95–100% FTP in the aero position, 5 min easy. Builds exactly the fitness a 40 km TT needs.`), [ride(35, 30)]),
          S('Recovery spin + core', 'Zone 1 for 45 min, then core work: a stable trunk holds a lower, faster aero position.', [ride(18, 24), set('plank', 3, 60), set('side-plank', 3, 40), set('dead-bug', 3, 12), set('glute-bridge', 3, 15)]),
          S('VO₂ intervals', pre + `${dl ? 4 : 5 + Math.floor(w / 3)} × 4 min at 110–120% FTP, 4 min easy. Raises your ceiling so race pace feels easier.`, [ride(30, 29)]),
          null,
          S('TT simulation', pre + `${dl ? 10 : 15 + w * 2} km at target TT power in the aero position. Practise even pacing, or a slight negative split.`, [ride(dl ? 25 : 30 + w * 2, 32)]),
          S('Endurance ride', 'Zone 2, 2–3 hours. A big aerobic base helps you hold threshold for 55–65 min.', [ride(dl ? 50 : 60 + w * 5, 27)])
        ];
      }
    },
    /* ---------- Swimming ---------- */
    {
      id: 'swim-1500', name: 'Swimming: 1500 m Race', weeks: 10, level: 'Intermediate', daysPerWeek: 5,
      tags: ['Swimming', 'Pool', 'Race'],
      summary: 'Swim a faster 1500 m freestyle. CSS threshold sets, speed and kick work, technique sessions and a long aerobic swim each week, plus swim-specific dryland strength. CSS tests in weeks 1, 5 and 9 track your progress.',
      phases: [
        { weeks: '1–3', name: 'Aerobic & technique', focus: 'Stroke efficiency, CSS test, kick strength' },
        { weeks: '4', name: 'Recovery', focus: 'Lower volume, technique focus' },
        { weeks: '5–7', name: 'Threshold', focus: 'Retest, then long CSS repeats (4 × 400)' },
        { weeks: '8–9', name: 'Race pace', focus: 'Broken 1500s and descending sets. Recovery in week 8' },
        { weeks: '10', name: 'Taper & race', focus: 'Short and sharp. Race on Saturday' }
      ],
      build: function (w) {
        const P = 105;
        if (w === 10) {
          return [
            S('Race-pace sharpener', '300 easy · 6 × 100 at race pace with full rest · 200 easy.', [swim(1300, P)]),
            S('Mobility', 'Shoulder and hip mobility, 20 min. No heavy dryland this week.', [timed('yoga-mobility', 20)]),
            S('Speed touch', '400 easy · 8 × 25 fast on 45 s rest · 4 × 50 at race pace · 200 easy.', [swim(1100, P)]),
            S('Easy technique', 'Relaxed 1500 m with drills. Visualise your race splits.', [swim(1500, P + 10)]),
            null,
            S('RACE DAY: 1500 m Freestyle', 'Controlled first 100 m, then lock into even pace (every 100 within 1 s of each other). Negative-split the last 300 m.', [swim(1500, P - 8)]),
            S('Recovery swim', 'Optional 20 min easy.', [swim(1000, P + 15)])
          ];
        }
        const ph = w <= 4 ? 'base' : w <= 7 ? 'build' : 'peak';
        const dl = w === 4 || w === 8;
        const test = [1, 5, 9].includes(w);
        const vol = [2400, 2700, 3000, 2300, 3200, 3400, 3600, 2800, 3300][w - 1];
        const pre = dl ? 'Recovery week: lower volume, technique focus. ' : '';
        const N = {
          base: { css: '400 warm-up (swim/kick/pull) · 10 × 100 at CSS on 15 s rest · 300 pull easy.',
            speed: 'Speed & kick: 16 × 25 sprint on 30 s rest · 8 × 50 kick with fins · 300 easy. Builds neuromuscular speed and a stronger kick.',
            long: 'Aerobic: 3 × 800 steady, 30 s rest. Bilateral breathing throughout.' },
          build: { css: '400 warm-up · 4 × 400 at CSS on 30 s rest · 200 easy. The key threshold set for 1500 m.',
            speed: '8 × 50 at 200 m race pace on 40 s rest · 4 × 200 at threshold on 20 s rest · 200 easy.',
            long: 'Endurance: 2 × 1200 at CSS +5 s/100, 45 s rest.' },
          peak: { css: 'Broken 1500: 15 × 100 at goal race pace on 10 s rest. Then 300 easy.',
            speed: '3 × 500 descending (CSS +3 → CSS → CSS −2 s/100), 60 s rest. Teaches pacing and finishing fast.',
            long: '1500 continuous at goal pace +3 s/100, then 4 × 100 fast.' }
        }[ph];
        return [
          S(test ? 'CSS test' : 'CSS threshold', pre + (test ? CSS_TEST : N.css), [swim(r100(vol * 0.9), P)]),
          S('Dryland strength', 'Swim-specific strength: lats, rotator cuff and core for a stronger pull and stable body position.', swimDryland(dl ? 2 : 3)),
          S('Speed & threshold', pre + N.speed, [swim(r100(vol * 0.8), P)]),
          S('Technique & aerobic', 'Drills: 8 × 50 (catch-up, fingertip drag, single-arm, 6-kick switch) · 6 × 100 pull with paddles, focusing on an early vertical forearm · 400 steady bilateral breathing · 200 easy.', [swim(r100(vol * 0.75), P + 10)]),
          null,
          S('Long aerobic swim', pre + N.long, [swim(vol, P + 5)]),
          null
        ];
      }
    },
    {
      id: 'swim-open-water', name: 'Swimming: Open Water 3.8 km', weeks: 12, level: 'Intermediate–Advanced', daysPerWeek: 5,
      tags: ['Swimming', 'Open water', 'Triathlon'],
      summary: 'Prepare for a 3.8 km open-water race (or an Ironman swim). Threshold sets build speed, long swims build endurance up to 4.2 km, and weekly skills sessions cover sighting, drafting, mass starts and buoy turns. Includes wetsuit and feeding practice.',
      phases: [
        { weeks: '1–4', name: 'Base', focus: 'Technique, CSS test, aerobic volume. Recovery in week 4' },
        { weeks: '5–8', name: 'Build', focus: 'Threshold sets, open-water skills, longer swims. Recovery in week 8' },
        { weeks: '9–10', name: 'Peak', focus: 'Retest, then the longest swims (4–4.2 km) at race pace' },
        { weeks: '11–12', name: 'Taper & race', focus: 'Freshen up. Race on the final Sunday' }
      ],
      build: function (w) {
        const P = 110;
        if (w === 12) {
          return [
            S('Race-pace sharpener', '400 easy · 8 × 100 at race pace on 20 s rest · 200 easy.', [swim(1400, P)]),
            S('Mobility', 'Shoulder mobility, 20 min.', [timed('yoga-mobility', 20)]),
            S('Skills touch', '1200 m incl. 6 × 50 fast starts and sighting practice. Check goggles (tinted + clear) and wetsuit.', [swim(1200, P)]),
            null,
            S('Open-water shakeout', '15–20 min easy in the race venue if allowed. Find your sighting landmarks.', [swim(800, P + 10)]),
            null,
            S('RACE DAY: 3.8 km Open Water', 'Seed yourself honestly. Swim the first 200 m hard to find clear water or good feet, then settle at long-swim pace. Sight every 6–8 strokes, draft when you can and stay relaxed at the buoys. Take a gel 15 min before the start.', [swim(3800, P - 3)])
          ];
        }
        const ph = w <= 4 ? 'base' : w <= 8 ? 'build' : w <= 10 ? 'peak' : 'taper';
        const dl = w === 4 || w === 8;
        const test = [1, 5, 9].includes(w);
        const L = [2000, 2400, 2800, 2200, 3000, 3400, 3800, 2800, 4000, 4200, 3000][w - 1];
        const pre = dl ? 'Recovery week. ' : '';
        const css = { base: '400 warm-up · 10 × 100 at CSS on 15 s rest · 300 pull easy.',
          build: '400 warm-up · 5 × 400 at CSS on 30 s rest · 200 easy.',
          peak: '400 warm-up · 3 × 800 at CSS +2 s/100 on 45 s rest · 200 easy. Race-specific threshold.',
          taper: '400 warm-up · 6 × 200 at race pace on 20 s rest · 200 easy.' }[ph];
        return [
          S(test ? 'CSS test' : 'CSS threshold', pre + (test ? CSS_TEST : css), [swim(r100(L * 0.75), P)]),
          S('Dryland strength', 'Lats, shoulders and core. A strong, stable body keeps your stroke efficient over 60–90 min.', ph === 'taper' ? [timed('yoga-mobility', 20)] : swimDryland(dl ? 2 : 3)),
          S('Open-water skills', pre + 'In the pool: 8 × 100 with head-up sighting every 6 strokes · 4 × 50 drafting on a partner\'s feet or hip · 4 × 25 fast starts from treading water · turns around a lane rope without touching the wall. Swim outdoors whenever you can.', [swim(r100(L * 0.6), P + 5)]),
          S('Technique & aerobic', 'Drills (catch-up, fingertip drag, single-arm) · 6 × 100 pull with paddles · steady bilateral breathing.', [swim(r100(L * 0.6), P + 10)]),
          null,
          S(`Long swim ${r1(L / 1000)} km`, pre + 'Continuous, ideally in open water and in your wetsuit. Over 60 min, practise feeding (gel or drink) mid-swim. Sight every 6–8 strokes and hold an even pace.' + (ph === 'peak' ? ' Swim the final 1 km at race pace.' : ''), [swim(L, P + 5)]),
          null
        ];
      }
    },
    {
      id: 'beginner-strength', name: 'Beginner Strength Foundations', weeks: 8, level: 'Beginner', daysPerWeek: 4,
      tags: ['Strength', 'Beginner'],
      summary: 'Go from never lifting to confident barbell training. Two weeks learning the movement patterns with dumbbells, four weeks of linear progression on squat, bench, press, row and deadlift with rotating accessories, a consolidation week, then a 3-rep-max test. A conditioning session each Saturday progresses from walking to intervals.',
      phases: [
        { weeks: '1–2', name: 'Learn the patterns', focus: 'Dumbbell goblet squat, press, row, hinge and bridge. Technique first' },
        { weeks: '3–6', name: 'Linear progression', focus: 'Barbell A/B workouts. Add 2.5 kg upper / 5 kg lower each session while form stays solid' },
        { weeks: '7', name: 'Consolidate', focus: 'Back off 10%, perfect every rep' },
        { weeks: '8', name: 'Test week', focus: 'Work up to a 3-rep max on squat, bench, press and deadlift' }
      ],
      build: function (w) {
        const odd = w % 2 === 1;
        const COND = [
          ['Brisk walk', '30 min brisk walk. Building the habit is the goal.', [timed('treadmill-incline-walk', 30)]],
          ['Brisk walk', '35 min brisk walk, include a few hills.', [timed('treadmill-incline-walk', 35)]],
          ['Incline walk', '30 min incline walk (8–10%). Heart rate up, low impact.', [timed('treadmill-incline-walk', 30)]],
          ['Incline walk', '35 min incline walk with 5 × 1 min faster.', [timed('treadmill-incline-walk', 35)]],
          ['Bike intervals', '10 min easy, 8 × 30 s hard / 90 s easy, 5 min easy. Builds fitness quickly.', [timed('cycling', 25)]],
          ['Bike intervals', '10 min easy, 10 × 30 s hard / 90 s easy, 5 min easy.', [timed('cycling', 30)]],
          ['Steady row', '20 min steady row at a pace you could talk at. Learn legs-body-arms.', [timed('rowing-machine', 20)]],
          ['Fun finisher', 'Celebrate: 20 min row or bike, or a long walk outdoors.', [timed('rowing-machine', 20)]]
        ][w - 1];
        let A, B, note;
        if (w <= 2) {
          A = S('Workout A (dumbbells)', 'Learn the patterns: light dumbbells, 3 s down, 1 s up. Film one set to check your form. Rest 90 s.',
            [set('goblet-squat', 3, 10), set('dumbbell-bench-press', 3, 10), set('one-arm-dumbbell-row', 3, 10), set('glute-bridge', 3, 12), set('plank', 3, 20 + w * 10)]);
          B = S('Workout B (dumbbells)', 'Learn the patterns: hinge (Romanian deadlift), lunge, push-up and pull. Quality over load.',
            [set('romanian-deadlift', 3, 10), set('reverse-lunge', 3, 8), set('incline-push-up', 3, 10), set('inverted-row', 3, 8), set('dead-bug', 3, 10)]);
        } else if (w === 8) {
          A = S('Test day A: squat & bench', 'Warm up thoroughly, then work up in small jumps to a heavy set of 3 on squat, then bench. Record both — this is your progress since week 3.', [set('back-squat', 5, 3), set('barbell-bench-press', 5, 3)]);
          B = S('Test day B: deadlift & press', 'Work up to a heavy set of 3 on deadlift and overhead press. Stop if form breaks down.', [set('deadlift', 5, 3), set('overhead-press', 5, 3)]);
        } else {
          const consolidate = w === 7;
          const accA = w % 2 === 1 ? [set('dumbbell-curl', 2, 12), set('triceps-pushdown', 2, 12)] : [set('face-pull', 2, 15), set('hanging-leg-raise', 2, 8)];
          const accB = w % 2 === 1 ? [set('lateral-raise', 2, 12), set('plank', 2, 45)] : [set('back-extension', 2, 12), set('side-plank', 2, 30)];
          note = consolidate ? 'Consolidation: use ~90% of last week\'s weights and make every rep perfect. Next week is test week.'
            : `Linear progression (week ${w - 2} of 4): add 2.5 kg to upper-body lifts and 5 kg to squat/deadlift if all reps were clean last time. If you miss reps twice, drop 10% and build again.`;
          A = S('Workout A (barbell)', note, [set('back-squat', 3, 5), set('barbell-bench-press', 3, 5), set('barbell-row', 3, 8)].concat(accA));
          B = S('Workout B (barbell)', note, [set('back-squat', 3, 5), set('overhead-press', 3, 5), set('deadlift', 1, 5), set('chin-up', 3, 5)].concat(accB));
        }
        return [odd ? A : B, null, odd ? B : A, null, w === 8 ? S('Rest or easy walk', 'Recover before Saturday. Plan your next block!', [timed('treadmill-incline-walk', 20)]) : (odd ? A : B),
          S(COND[0], COND[1], COND[2]), null];
      }
    },
    {
      id: 'beginner-5k', name: 'Beginner 5K', weeks: 8, level: 'Beginner', daysPerWeek: 4,
      tags: ['Running', 'Beginner'],
      summary: 'From walking to running 5 km non-stop in 8 weeks. Three different runs a week (intervals, a shorter easy run and a longer weekend run), with a strength session that progresses from bodyweight basics to single-leg work to protect knees, shins and calves. Finishes with your first 5K.',
      phases: [
        { weeks: '1–3', name: 'Run/walk', focus: 'Short run intervals with walk breaks; bodyweight strength basics' },
        { weeks: '4–6', name: 'Longer runs', focus: 'Fewer walk breaks; strength adds step-ups and calf raises' },
        { weeks: '7–8', name: 'Continuous', focus: 'Run 25–30 min non-stop, then your first 5K' }
      ],
      build: function (w) {
        const plan = ['8 × (1 min run / 1.5 min walk)', '6 × (2 min run / 1 min walk)', '5 × (3 min run / 1 min walk)',
          '4 × (5 min run / 1 min walk)', '3 × (8 min run / 1 min walk)', '2 × (12 min run / 1 min walk)', 'Run 25 min non-stop', 'Run 30 min non-stop'];
        const short = ['6 × (1 min run / 2 min walk)', '6 × (90 s run / 90 s walk)', '4 × (3 min run / 90 s walk)', '3 × (5 min run / 90 s walk)',
          '2 × (8 min run / 1 min walk)', 'Run 15 min easy, walk 2, run 5', 'Run 20 min easy', 'Run 15 min easy + 4 × 15 s strides'][w - 1];
        const longer = ['8 × (1 min run / 1 min walk)', '7 × (2 min run / 1 min walk)', '5 × (4 min run / 1 min walk)', '3 × (7 min run / 1 min walk)',
          '2 × (12 min run / 1 min walk)', '2 × (15 min run / 1 min walk)', 'Run 30 min non-stop', null][w - 1];
        const km = [2.5, 3, 3, 3.5, 4, 4, 4.5, 5][w - 1];
        const STR = w <= 3
          ? ['Strength: bodyweight basics', '2–3 rounds, rest 60 s. Learn to squat, bridge and brace — the foundation for injury-free running.', [set('bodyweight-squat', 2 + (w > 1 ? 1 : 0), 12), set('incline-push-up', 2, 8), set('glute-bridge', 3, 12), set('plank', 2, 20 + w * 5)]]
          : w <= 6
            ? ['Strength: legs & calves', 'Running-specific: step-ups and calf raises strengthen what running stresses most. Rest 60 s.', [set('goblet-squat', 3, 10), set('step-up', 3, 8), set('glute-bridge', 3, 15), set('standing-calf-raise', 3, 12 + (w - 4) * 2), set('side-plank', 3, 20)]]
            : ['Strength: single-leg', 'Single-leg balance and power for efficient running. Keep it light this close to your 5K.', [set('reverse-lunge', 3, 8), set('step-up', 2, 10), set('standing-calf-raise', 3, 15), set('dead-bug', 3, 10)]];
        return [
          S(`Run: ${plan[w - 1]}`, 'Warm up with 5 min brisk walking. Easy pace — slow is fine. You should be able to speak in short sentences.', [run(km, 8)]),
          S(STR[0], STR[1], STR[2]),
          null,
          S(`Easy run: ${short}`, 'Shorter, relaxed session. Focus on light, quick steps and upright posture.', [run(r1(km * 0.75), 8)]),
          null,
          w === 8 ? S('5K RUN DAY', 'Your first continuous 5K! Start slower than you want, settle into a rhythm and pick it up for the final km. Go get it!', [run(5, 7.5)])
            : S(`Weekend run: ${longer}`, 'The longest session of the week. Keep it conversational and enjoy it — take a friend or a podcast.', [run(r1(km * 1.1), 8)]),
          null
        ];
      }
    },
    {
      id: 'shred', name: 'Shred: Conditioning & Fat Loss', weeks: 6, level: 'All levels', daysPerWeek: 6,
      tags: ['Fat loss', 'Conditioning'],
      summary: 'High-energy fat-loss block: two HIIT sessions with circuits that change every week and work-to-rest that tightens from 30/30 to 45/15, two full-body strength sessions that move through three exercise blocks to keep muscle while dieting, and progressive walking. Benchmarks in weeks 1 and 6. Pair with a 300–500 kcal daily deficit in Calories.',
      phases: [
        { weeks: '1–2', name: 'Ramp up', focus: '30 s on / 30 s off, dumbbell strength 3 × 12. Benchmark in week 1' },
        { weeks: '3–4', name: 'Push', focus: '40/20 intervals, heavier barbell supersets 4 × 8–10' },
        { weeks: '5–6', name: 'Finish strong', focus: '45/15 intervals, strength + finishers. Retest in week 6' }
      ],
      build: function (w) {
        const blk = w <= 2 ? 0 : w <= 4 ? 1 : 2;
        const wr = ['30 s on / 30 s off', '40 s on / 20 s off', '45 s on / 15 s off'][blk];
        const rounds = [3, 4, 4, 5, 5, 4][w - 1];
        const odd = w % 2 === 1;
        const test = w === 1 || w === 6;
        const H1 = odd
          ? ['HIIT: burpee circuit', [set('burpee', rounds, 10), set('mountain-climber', rounds, 30), set('kettlebell-swing', rounds, 15), timed('jump-rope', rounds)]]
          : ['HIIT: thruster circuit', [set('thruster', rounds, 12), set('jumping-jacks', rounds, 30), set('box-jump', rounds, 10), timed('assault-bike', rounds)]];
        const H2 = odd
          ? ['HIIT: bike & ski sprints', `${rounds + 4} × (20 s all-out / 40 s easy), alternating assault bike and ski erg. Then ${rounds} rounds of 10 wall balls.`, [timed('assault-bike', rounds + 2), timed('ski-erg', rounds + 2), set('wall-ball', rounds, 10)]]
          : ['HIIT: row & burpee pyramid', `Row 250 m then burpees 10-8-6-4-2 between rows. Then ${rounds} rounds of 20 Russian twists.`, [timed('rowing-machine', 8), set('burpee', 5, 6), set('russian-twist', rounds, 20)]];
        const SA = [
          [set('goblet-squat', 3, 12), set('dumbbell-bench-press', 3, 12), set('one-arm-dumbbell-row', 3, 12), set('reverse-lunge', 3, 10)],
          [set('back-squat', 4, 8), set('incline-dumbbell-press', 4, 10), set('seated-cable-row', 4, 10), set('walking-lunge', 3, 12)],
          [set('front-squat', 4, 6), set('barbell-bench-press', 4, 6), set('pull-up', 4, 6), set('bulgarian-split-squat', 3, 10), set('farmer-s-carry', 3, 40)]
        ][blk];
        const SB = [
          [set('romanian-deadlift', 3, 12), set('push-up', 3, 12), set('inverted-row', 3, 10), set('step-up', 3, 10), set('russian-twist', 3, 20)],
          [set('hip-thrust', 4, 10), set('arnold-press', 4, 10), set('lat-pulldown', 4, 10), set('step-up', 3, 12), set('hanging-leg-raise', 3, 10)],
          [set('deadlift', 4, 5), set('overhead-press', 4, 6), set('chin-up', 4, 6), set('walking-lunge', 3, 16), set('ab-wheel-rollout', 3, 10)]
        ][blk];
        const SNOTE = ['Superset pairs (1+2, 3+4), 60 s rest. Lifting keeps muscle while you lose fat.', 'Superset pairs, 75 s rest. Go heavier than block 1 — 2 reps in the tank.', 'Heavy supersets, 90 s rest, then the finisher. Strength holds even in a deficit.'][blk];
        return [
          test ? S('Benchmark + HIIT', `BENCHMARK — max burpees in 5 min, rest 3 min, then 1000 m row for time. Record both${w === 6 ? ' and compare with week 1' : ''}. Then 2 rounds of the circuit.`, [set('burpee', 1, 60), timed('rowing-machine', 4)].concat(H1[1].slice(0, 2)))
            : S(H1[0], `${rounds} rounds, ${wr}. Move with intent, rest only when the clock says.`, H1[1]),
          S('Full-body strength A', SNOTE, SA),
          S('Incline walk', `Brisk incline walk, ${35 + w * 3} min. Steady, low-stress calorie burn that doesn't hurt recovery.`, [timed('treadmill-incline-walk', 35 + w * 3)]),
          S(H2[0], H2[1], H2[2]),
          S('Full-body strength B', SNOTE, SB),
          S('Long walk or hike', `${60 + w * 5} min outdoors at an easy effort. Aim for 10k+ steps today.`, [timed('hiking', 60 + w * 5)]),
          null
        ];
      }
    },
    {
      id: 'off-season', name: 'Off-Season: Stay Active', weeks: 4, level: 'All levels', daysPerWeek: 5,
      tags: ['Off-season', 'Recovery', 'Low intensity'],
      summary: 'Between seasons or blocks? Keep moving without burning out. Every week brings a different strength style (circuit, kettlebell, bodyweight, dumbbell), a different cardio, a different mobility focus and a different outdoor activity, all at around 6/10 effort. Repeat as often as you like.',
      phases: [
        { weeks: '1', name: 'Circuit & cycling', focus: 'Full-body circuit, bike, hips & hamstrings mobility' },
        { weeks: '2', name: 'Kettlebell & swim', focus: 'Kettlebell flow, swimming, thoracic & shoulder mobility' },
        { weeks: '3', name: 'Bodyweight & elliptical', focus: 'Bodyweight + bands, elliptical, ankles & calves' },
        { weeks: '4', name: 'Dumbbells & rowing', focus: 'Dumbbell complex, rowing, full-body flow, plus a fun challenge' }
      ],
      build: function (w) {
        const W = [
          { circuit: ['Full-body circuit', [set('goblet-squat', 3, 12), set('push-up', 3, 12), set('inverted-row', 3, 10), set('glute-bridge', 3, 15), set('farmer-s-carry', 3, 40), set('plank', 3, 40)]],
            light: ['Light upper/lower', [set('dumbbell-bench-press', 3, 12), set('one-arm-dumbbell-row', 3, 12), set('reverse-lunge', 3, 10), set('step-up', 3, 10), set('dead-bug', 3, 12)]],
            cardio: ['cycling', 'Easy bike ride'], mob: 'Hips & hamstrings: pigeon, 90/90, hamstring flossing, hip flexor stretch.', out: ['hiking', 'Hike somewhere new — pick a hill with a view.'] },
          { circuit: ['Kettlebell flow', [set('kettlebell-swing', 4, 15), set('kettlebell-goblet-squat', 3, 10), set('turkish-get-up', 3, 2), set('farmer-s-carry', 3, 40), set('side-plank', 3, 30)]],
            light: ['Light push/pull', [set('incline-dumbbell-press', 3, 12), set('lat-pulldown', 3, 12), set('face-pull', 3, 15), set('hip-thrust', 3, 12), set('pallof-press', 3, 12)]],
            cardio: ['swimming', 'Easy swim'], mob: 'Thoracic spine & shoulders: open books, thread the needle, wall slides, band dislocates.', out: ['cycling', 'Long scenic bike ride, café stop encouraged.'] },
          { circuit: ['Bodyweight + bands', [set('bodyweight-squat', 3, 20), set('pike-push-up', 3, 8), set('band-pull-apart', 3, 20), set('reverse-lunge', 3, 12), set('wall-sit', 3, 40), set('dead-bug', 3, 12)]],
            light: ['Light legs & core', [set('step-up', 3, 12), set('glute-bridge', 3, 15), set('seated-calf-raise', 3, 15), set('back-extension', 3, 12), set('side-plank', 3, 30)]],
            cardio: ['elliptical', 'Easy elliptical'], mob: 'Ankles, calves & feet: calf stretches, ankle circles, toe yoga, foot rolling.', out: ['swimming', 'Open-water or pool swim, or paddleboard.'] },
          { circuit: ['Dumbbell complex', [set('romanian-deadlift', 3, 10), set('seated-dumbbell-shoulder-press', 3, 10), set('one-arm-dumbbell-row', 3, 10), set('goblet-squat', 3, 10), set('farmer-s-carry', 3, 40)]],
            light: ['Fun challenge', [set('burpee', 1, 50), set('push-up', 1, 50), set('bodyweight-squat', 1, 100), set('plank', 1, 120)]],
            cardio: ['rowing-machine', 'Steady row'], mob: 'Full-body flow + breathing: sun salutations, deep squat hold, box breathing.', out: ['hiking', 'Play a sport or a long walk with friends.'] }
        ][w - 1];
        return [
          S(W.circuit[0], '3 relaxed rounds at about 6/10 effort. Move well, finish feeling better than you started.', W.circuit[1]),
          S(`Cardio: ${W.cardio[1]}`, 'Easy, conversational, 35–45 min. A different activity each week keeps it fresh and works your body in new ways.', [timed(W.cardio[0], 40)]),
          S('Mobility & stretch', W.mob + ' Slow and relaxed — great with a podcast.', [timed('yoga-mobility', 30)]),
          S(W.light[0], w === 4 ? 'For fun: complete the reps in as few sets as you like. No pressure, just play.' : 'Moderate weights, crisp reps, 2–3 reps in the tank.', W.light[1]),
          null,
          S('Outdoor fun', W.out[1], [timed(W.out[0], 60 + (w - 1) * 15)]),
          null
        ];
      }
    }
  ];

  return { workouts: workouts, programs: programs };
})();

const WORKOUT_TEMPLATES = TRAINING_LIBRARY.workouts;
const PROGRAMS = TRAINING_LIBRARY.programs;
