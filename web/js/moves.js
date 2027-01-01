// More exercises, so every body part has a choice with every equipment.
// One line each: id | name | equipment | body parts, main one first | pattern | picture | level | MET | repeats (s = seconds) | steps | not for
// Not for: P pregnant, J joint pain, H heart problem.
// MET: bodyweight exercise 2.8 to 3.8, weight training with many exercises 3.5, squats and deadlifts 5.
const TABLE = `
kneepushup | Knee push-up | none | chest,triceps | push | kneepush | 1 | 3 | 10 | Knees and hands on the floor. ; Lower your chest between your hands. ; Push up in one line. | P
inclinepushup | Push-up on a table | none | chest,triceps | push | incline | 1 | 3 | 10 | Hands on a strong table or bed edge. ; Lower your chest to the edge. ; Push away. |
widepushup | Wide push-up | none | chest,shoulders | push | widepushup | 2 | 3.8 | 10 | Hands wider than your shoulders. ; Body in one line. ; Lower your chest, then push up. | P
declinepushup | Feet-up push-up | none | chest,shoulders | push | decline | 3 | 3.8 | 8 | Feet on a low, strong step. ; Hands under your shoulders. ; Lower your chest, then push up. | PH
snowangel | Floor arm sweep | none | back,shoulders | pull | armsweep | 1 | 2.8 | 10 | Lie on your stomach. ; Lift your chest and arms a little. ; Sweep your arms from your hips to your head and back. | P
towelrow | Towel pull | none | back,forearms | pull | towelpull | 1 | 3 | 12 | Hold a towel tight in front of you. ; Pull it apart and draw it to your chest. ; Keep it tight and go back. |
towelpulldown | Towel pull-down | none | back,shoulders | pull | towellat | 1 | 3 | 12 | Hold a towel tight over your head. ; Pull it down to your chest. ; Squeeze your back, then go up. | H
bagrow | Bag row | none | back,biceps | pull | rowbag | 1 | 3.5 | 12 | Fill a bag with books. Lean forward, back straight. ; Pull the bag to your waist. ; Lower slowly. |
armcircles | Arm circles | none | shoulders | push | armcircle | 1 | 2.8 | 30s | Arms out to the sides. ; Make small circles. ; Change direction halfway. |
wallslide | Wall slide | none | shoulders,back | push | wallangel | 1 | 2.8 | 12 | Stand with your back on a wall. ; Arms on the wall, elbows bent. ; Slide them up and down. |
shouldertap | Shoulder taps | none | shoulders,abs | push | taps | 2 | 3.8 | 30s | Start in a push-up position. ; Touch one shoulder with the other hand. ; Change hands, hips still. | PH
pikepushup | Pike push-up | none | shoulders,triceps | push | pike | 2 | 3.8 | 8 | Hips high, body like an upside down V. ; Bend your elbows, head towards the floor. ; Push back up. | PH
bagcurl | Bag curl | none | biceps | arms | curlbag | 1 | 3.5 | 12 | Fill a bag with books and hold the handle. ; Curl it up. ; Lower slowly. |
bottlehammer | Bottle hammer curl | none | biceps,forearms | arms | curlbottle | 1 | 3 | 15 | Hold a full bottle in each hand, thumbs up. ; Curl up. ; Lower slowly. |
towelcurl | Towel curl with your leg | none | biceps | arms | towelleg | 1 | 3 | 10 | Stand by a wall, towel under one foot. ; Pull the towel up while your leg pushes down. ; Change sides. |
bagholdcurl | Bag half-way hold | none | biceps,forearms | arms | curlholdbag | 2 | 3 | 20s | Curl the bag half way. ; Hold it still. ; Breathe all the time. | H
chairdip | Chair dip | none | triceps,chest | arms | chairdip | 2 | 3.8 | 10 | Hands on the edge of a strong chair. ; Bend your elbows and lower your hips. ; Push up. | JP
diamondpushup | Diamond push-up | none | triceps,chest | arms | diamondpushup | 3 | 3.8 | 8 | Hands together under your chest. ; Lower with elbows close. ; Push up. | P
closekneepushup | Close knee push-up | none | triceps,chest | arms | closekneepush | 1 | 3 | 10 | Knees on the floor, hands close together. ; Lower with elbows close to your body. ; Push up. | P
bottletriceps | Bottle overhead triceps | none | triceps | arms | tricepsbottle | 1 | 3 | 15 | Hold a full bottle over your head. ; Bend your elbows, lower it behind you. ; Straighten your arms. |
fists | Open and close fists | none | forearms | arms | fists | 1 | 2.8 | 40s | Arms out in front. ; Make a tight fist. ; Open your fingers wide, quickly. |
towelwring | Towel twist | none | forearms | arms | towelwring | 1 | 2.8 | 30s | Hold a rolled towel. ; Twist it like you are drying it. ; Change direction. |
bottlewrist | Bottle wrist curl | none | forearms | arms | wristbottle | 1 | 2.8 | 15 | Hold full bottles, palms up. ; Bend only your wrists up. ; Lower slowly. |
bagcarry | Bag carry walk | none | forearms,abs | arms | marchbag | 1 | 3.5 | 40s | A heavy bag in each hand. ; Stand tall and walk slowly. ; Hold tight. |
bicycle | Bicycle crunch | none | abs | core | bicycle | 2 | 3.8 | 30s | Lie down, hands by your head. ; Bring one elbow to the other knee. ; Change sides slowly. | PH
deadbug | Dead bug | none | abs,lowback | core | deadbug | 1 | 2.8 | 10 | Lie down, arms and knees up. ; Lower one arm and the other leg. ; Come back, change sides. | P
heeltouch | Heel touches | none | abs | core | heeltouch | 1 | 2.8 | 30s | Lie down, knees bent. ; Lift your shoulders a little. ; Touch your heels one by one. | P
russiantwist | Seated twist | none | abs | core | twist | 2 | 3.8 | 30s | Sit and lean back a little. ; Turn your body to one side. ; Turn to the other side. | P
sideplank | Side plank | none | abs,shoulders | core | sideplank | 2 | 2.8 | 20s | Lie on your side, on one forearm. ; Lift your hips. ; Hold, then change sides. | PH
donkeykick | Donkey kick | none | glutes | hinge | donkey | 1 | 3 | 12 | Start on hands and knees. ; Push one heel up to the ceiling. ; Lower. Do both sides. |
firehydrant | Side knee lift | none | glutes | hinge | hydrant | 1 | 3 | 12 | Start on hands and knees. ; Lift one bent knee to the side. ; Lower. Do both sides. |
sideleg | Standing side leg lift | none | glutes,legs | hinge | sideleg | 1 | 3 | 12 | Stand tall near a wall. ; Lift one leg out to the side. ; Lower slowly. Do both sides. |
onelegbridge | One leg bridge | none | glutes,lowback | hinge | onebridge | 2 | 3.8 | 10 | Lie down, one knee bent, one leg straight. ; Lift your hips. ; Lower. Do both sides. | P
wallsit | Wall sit | none | legs,glutes | squat | wallsit | 1 | 3 | 25s | Back flat on a wall. ; Slide down like on a chair. ; Hold and breathe. | JH
reverselunge | Step back lunge | none | legs,glutes | squat | reverselunge | 2 | 3.8 | 10 | Stand tall. ; Step back and bend both knees. ; Push back up. Change legs. | J
sidelunge | Side lunge | none | legs,glutes | squat | sidelunge | 2 | 3.8 | 10 | Feet wide apart. ; Bend one knee, hips back. ; Push up. Change sides. | J
stepup | Step up | none | legs,glutes | squat | stepup | 1 | 3.8 | 10 | One foot on a low, strong step. ; Push up and stand on it. ; Step down slowly. Change legs. |
onelegcalf | One leg calf raise | none | calves | squat | onecalf | 2 | 3 | 12 | Stand on one foot, hand on a wall. ; Rise up on your toes. ; Lower slowly. Do both sides. |
seatedcalf | Seated calf raise | none | calves | squat | seatcalf | 1 | 2.8 | 20 | Sit on a chair, feet flat. ; Lift both heels high. ; Lower slowly. |
bentcalf | Bent knee calf raise | none | calves | squat | bentcalf | 1 | 3 | 15 | Stand with knees a little bent. ; Rise up on your toes. ; Lower slowly. |
hops | Small hops | none | calves | jump | hop | 2 | 7.5 | 20s | Feet together, knees soft. ; Hop low on your toes. ; Land softly. | JPH
cobra | Cobra lift | none | lowback,back | pull | cobra | 1 | 2.8 | 10 | Lie on your stomach, hands by your chest. ; Lift your chest slowly. ; Lower slowly. | P
catcow | Cat and cow | none | lowback | pull | catcow | 1 | 2.8 | 10 | Start on hands and knees. ; Round your back up. ; Let it sink and look up. |
palmpress | Palm press | none | chest,shoulders | push | palmpress | 1 | 2.8 | 12 | Press your palms together in front of your chest. ; Push your arms out, palms still pressed. ; Come back slowly. |
bagfloorpress | Bag floor press | none | chest,triceps | push | floorpressbag | 1 | 3.5 | 12 | Lie on your back, a bag of books on your chest. ; Press the bag up. ; Lower slowly. | P
bottlefly | Bottle floor fly | none | chest | push | flybottle | 1 | 3 | 12 | Lie on your back, a full bottle in each hand. ; Open your arms wide to the floor. ; Bring them together. | P
slowpushup | Slow push-up | none | chest,triceps | push | slowpushup | 2 | 3.8 | 6 | Start in a push-up position. ; Count to 4 on the way down. ; Push up in one go. | P
staggerpushup | One hand forward push-up | none | chest,shoulders | push | staggerpushup | 3 | 3.8 | 8 | One hand a little in front of the other. ; Lower your chest, then push up. ; Change hands after half. | P
pushuphold | Low push-up hold | none | chest,triceps | push | pushuphold | 3 | 3.8 | 15s | Start in a push-up position. ; Stop halfway down. ; Hold and breathe. | PH
bottlerow | Bottle row | none | back,biceps | pull | rowbottle | 1 | 3 | 15 | A full bottle in each hand, lean forward. ; Pull your elbows back. ; Lower slowly. |
bagonerow | One arm bag row | none | back,forearms | pull | onerowbag | 1 | 3.5 | 10 | One hand on a chair, back straight. ; Pull the bag to your waist. ; Lower. Do both sides. |
bottlereversefly | Bottle reverse fly | none | back,shoulders | pull | reverseflybottle | 1 | 3 | 12 | Lean forward, a full bottle in each hand. ; Open your arms to the sides. ; Lower slowly. |
elbowsback | Elbows back squeeze | none | back,biceps | pull | elbowsback | 1 | 2.8 | 15 | Arms straight in front of you. ; Pull your elbows far back. ; Squeeze your back, then go forward. |
floorpull | Floor arm pull | none | back,shoulders | pull | floorpull | 1 | 2.8 | 10 | Lie on your stomach, arms long. ; Lift your chest and pull your elbows down. ; Reach forward again. | P
bagpullover | Bag pullover | none | back,chest | pull | pulloverbag | 2 | 3.5 | 10 | Lie down, a bag over your chest. ; Lower it behind your head. ; Pull it back up. | PH
bagshrug | Bag shrug | none | back,shoulders | pull | shrugbag | 1 | 3 | 15 | Hold a heavy bag in front of you. ; Lift your shoulders to your ears. ; Lower slowly. |
bottleraise | Bottle side raise | none | shoulders | push | lateralbottle | 1 | 3 | 12 | A full bottle in each hand. ; Lift your arms out to shoulder height. ; Lower slowly. |
bottlepress | Bottle shoulder press | none | shoulders,triceps | push | pressbottle | 1 | 3 | 12 | Full bottles at your shoulders. ; Press straight up. ; Lower slowly. | H
bottlefront | Bottle front raise | none | shoulders | push | frontbottle | 1 | 3 | 12 | Full bottles in front of your thighs. ; Lift to shoulder height. ; Lower slowly. |
bottlecurl | Bottle curl | none | biceps | arms | curlbottles | 1 | 3 | 15 | A full bottle in each hand, palms up. ; Curl up, elbows still. ; Lower slowly. |
bottlealternate | One by one bottle curl | none | biceps | arms | curlonebottle | 1 | 3 | 12 | Stand tall, a full bottle in each hand. ; Curl one arm, then the other. ; Do not swing. |
bottleseatcurl | Seated bottle curl | none | biceps | arms | seatcurlbottle | 1 | 3 | 12 | Sit, elbow on the inside of your thigh. ; Curl the bottle up. ; Lower. Do both sides. |
bottleslowcurl | Slow bottle curl | none | biceps | arms | slowcurl | 1 | 3 | 8 | A full bottle in each hand. ; Count to 4 on the way up. ; Count to 4 on the way down. |
bottlepartcurl | Curl in three parts | none | biceps | arms | curlbottles | 2 | 3.5 | 21 | 7 times from the bottom to the middle. ; 7 times from the middle to the top. ; 7 times all the way. |
bottlewidecurl | Wide bottle curl | none | biceps | arms | widecurl | 1 | 3 | 12 | Turn your arms a little out. ; Curl the bottles up. ; Lower slowly. |
bagonecurl | One arm bag curl | none | biceps,forearms | arms | curlbagone | 2 | 3.5 | 10 | Hold the bag by its handle in one hand. ; Curl it up, elbow still. ; Do both sides. |
baghugcurl | Bag hug curl | none | biceps,forearms | arms | hugcurl | 2 | 3.5 | 10 | Hold the bag from below with both arms. ; Lift it to your chest. ; Lower slowly. |
bottlecrosscurl | Cross body curl | none | biceps,forearms | arms | crosscurl | 1 | 3 | 12 | A full bottle in each hand. ; Curl one to the other shoulder. ; Change arms. |
towelcurlhold | Towel curl hold | none | biceps,forearms | arms | towelleg | 1 | 3 | 20s | Towel under one foot, both ends in your hands. ; Pull up, but keep your leg strong. ; Hold and breathe, change legs. | H
bottlekickback | Bottle kickback | none | triceps | arms | kickbackbottle | 1 | 3 | 15 | Lean forward, elbows by your body. ; Straighten your arms behind you. ; Bend them slowly. |
bottlefloortriceps | Lying bottle triceps | none | triceps | arms | lyingtricepsbottle | 1 | 3 | 12 | Lie down, a full bottle in each hand, arms up. ; Bend only your elbows. ; Straighten your arms. | P
bagtriceps | Bag overhead triceps | none | triceps | arms | tricepsbag | 2 | 3.5 | 10 | Hold a small bag over your head. ; Bend your elbows, lower it behind you. ; Straighten your arms. | H
closetable | Close push-up on a table | none | triceps,chest | arms | closeincline | 1 | 3 | 10 | Hands close together on a strong table. ; Bend with your elbows by your body. ; Push away. |
bottlereversewrist | Bottle reverse wrist curl | none | forearms | arms | reversewristbottle | 1 | 2.8 | 15 | Hold full bottles, palms down. ; Lift the back of your hands. ; Lower slowly. |
bagwrist | Bag wrist curl | none | forearms | arms | wristbag | 1 | 3 | 12 | Hold the bag in front, elbows bent. ; Bend only your wrists up. ; Lower slowly. |
bottlereversecurl | Palms-down bottle curl | none | forearms,biceps | arms | reversecurlbottle | 1 | 3 | 12 | Full bottles, palms down. ; Curl up, elbows still. ; Lower slowly. |
towelsqueeze | Towel squeeze | none | forearms | arms | towelsqueeze | 1 | 2.8 | 20s | Roll a towel. ; Squeeze it as hard as you can for 5 seconds. ; Relax and squeeze again. |
towelpullhold | Towel pull and hold | none | forearms,back | arms | towelhold | 1 | 2.8 | 20s | Hold a towel in front of your chest. ; Pull both ends apart. ; Hold the pull and breathe. | H
onebagcarry | One side bag carry | none | forearms,abs | arms | onebagwalk | 1 | 3.5 | 40s | A heavy bag in one hand. ; Walk slowly and stay straight. ; Change hands halfway. |
reversecrunch | Reverse crunch | none | abs | core | reversecrunch | 2 | 3.8 | 12 | Lie down, knees bent. ; Bring your knees to your chest. ; Lower your feet slowly. | P
flutter | Flutter kicks | none | abs,legs | core | flutter | 2 | 3.8 | 25s | Lie down, legs straight. ; Lift your feet a little from the floor. ; Kick up and down, small and quick. | PH
bagdeadlift | Bag deadlift | none | lowback,glutes | hinge | hingebag | 1 | 5 | 12 | A heavy bag between your feet. ; Hips back, back straight, take it. ; Stand up tall. |
baggoodmorning | Bag good morning | none | lowback,glutes | hinge | hingechestbag | 1 | 3.5 | 10 | Hug a bag to your chest. ; Hips back, back straight. ; Stand tall again. |
bagsuitcase | One side bag deadlift | none | lowback,abs | hinge | suitcasebag | 2 | 5 | 10 | A bag next to one foot. ; Hips back, back straight, pick it up. ; Stand tall. Do both sides. |
supermanhold | Superman hold | none | lowback,back | pull | supermanhold | 2 | 2.8 | 20s | Lie on your stomach, arms forward. ; Lift chest, arms and legs a little. ; Hold and breathe. | PH
birddoghold | Bird dog hold | none | lowback,abs | pull | birddoghold | 1 | 2.8 | 20s | Start on hands and knees. ; Reach one arm and the other leg out. ; Hold, then change sides. |
lyingleglift | Lying back leg lift | none | lowback,glutes | hinge | pronelegs | 1 | 2.8 | 12 | Lie on your stomach, head on your hands. ; Lift both legs a little. ; Lower slowly. | P
bridgehold | Glute bridge hold | none | glutes,lowback | hinge | bridgehold | 1 | 3 | 25s | Lie on your back, knees bent. ; Lift your hips and squeeze. ; Hold and breathe. | P
bagbridge | Bag hip lift | none | glutes,lowback | hinge | bridgebag | 1 | 3.5 | 12 | Lie down, a bag on your hips. ; Lift your hips and squeeze. ; Lower slowly. | P
bagsumo | Wide bag squat | none | glutes,legs | squat | sumobag | 1 | 5 | 12 | Feet wide, toes out, a bag in the middle. ; Sit down. ; Stand up and squeeze. |
bagsquat | Bag hug squat | none | legs,glutes | squat | gobletbag | 1 | 5 | 12 | Hug a bag to your chest. ; Sit back and down. ; Push up tall. |
pulsesquat | Small squat pulses | none | legs,glutes | squat | pulsesquat | 2 | 3.8 | 25s | Sit down halfway. ; Move a little up and down. ; Stay low till the time is over. | J
toesoutcalf | Toes-out calf raise | none | calves | squat | calfout | 1 | 3 | 15 | Heels together, toes out. ; Rise up on your toes. ; Lower slowly. |
toesincalf | Toes-in calf raise | none | calves | squat | calfin | 1 | 3 | 15 | Toes together, heels apart. ; Rise up on your toes. ; Lower slowly. |
slowcalf | Slow calf raise | none | calves | squat | slowcalf | 1 | 3 | 10 | Rise up on your toes. ; Count to 4 on the way down. ; Keep your knees straight. |
calfhold | Calf raise hold | none | calves | squat | toestand | 1 | 3 | 20s | Stand tall near a wall. ; Rise up on your toes. ; Hold and breathe. |
stepcalf | Calf raise on a step | none | calves | squat | calfstep | 2 | 3 | 12 | Toes on a low, strong step, hold a wall. ; Let your heels sink. ; Rise up on your toes. |
bagcalf | Bag calf raise | none | calves | squat | calfbag | 1 | 3.5 | 15 | Hold a bag in front of you. ; Rise up on your toes. ; Lower slowly. |
bagseatcalf | Seated bag calf raise | none | calves | squat | seatcalfbag | 1 | 3 | 20 | Sit on a chair, a bag on your knees. ; Lift both heels high. ; Lower slowly. |
oneseatcalf | Seated one leg calf raise | none | calves | squat | seatonecalf | 1 | 2.8 | 15 | Sit on a chair, feet flat. ; Lift one heel high. ; Lower. Do both sides. |
toewalk | Walk on your toes | none | calves | squat | toewalk | 1 | 3.5 | 30s | Rise up on your toes. ; Walk with small steps. ; Stay tall, knees soft. |
skaters | Side skater steps | none | legs,glutes | jump | skater | 2 | 7.5 | 30s | Step wide to one side. ; Bring the other foot behind you. ; Go to the other side, quickly. | JPH
fastfeet | Fast feet | none | legs,calves | jump | fastfeet | 2 | 7.5 | 25s | Stand with soft knees. ; Run on the spot with small steps. ; As fast as you can. | JPH
heelkicks | Fast heel kicks | none | legs,calves | jump | fastheels | 2 | 7.5 | 30s | Run on the spot. ; Bring your heels to your bottom. ; Land softly. | JPH
fastpunches | Fast punches | none | shoulders,abs | jump | fastpunch | 2 | 5 | 30s | Fists at your chin, knees soft. ; Punch forward, one arm after the other. ; Turn your body with it. | PH

dbfly | Dumbbell floor fly | dumbbell | chest | push | flydb | 1 | 3.5 | 12 | Lie on your back, arms up, elbows soft. ; Open your arms wide to the floor. ; Bring them together. | P
dbsqueeze | Dumbbell squeeze press | dumbbell | chest,triceps | push | squeezepress | 1 | 3.5 | 12 | Lie down, dumbbells touching over your chest. ; Press them into each other. ; Push up and lower slowly. | P
dbpullover | Dumbbell pullover | dumbbell | chest,back | push | pulloverdb | 2 | 3.5 | 10 | Lie down, one dumbbell over your chest. ; Lower it behind your head. ; Pull it back up. | PH
dbstandpress | Dumbbell front push | dumbbell | chest,shoulders | push | pushoutdb | 1 | 3.5 | 12 | Hold one dumbbell at your chest with both hands. ; Push it straight out. ; Bring it back slowly. |
dbonerow | One arm row | dumbbell | back,biceps | pull | onerowdb | 1 | 3.5 | 10 | One hand on a chair, back straight. ; Pull the dumbbell to your waist. ; Lower. Do both sides. |
dbreversefly | Dumbbell reverse fly | dumbbell | back,shoulders | pull | reversefly | 1 | 3.5 | 12 | Lean forward, back straight. ; Open your arms to the sides. ; Lower slowly. |
dbwiderow | Wide elbow row | dumbbell | back,shoulders | pull | widerow | 2 | 3.5 | 10 | Lean forward, back straight. ; Pull up with your elbows wide. ; Lower slowly. |
dbfront | Dumbbell front raise | dumbbell | shoulders | push | frontdb | 1 | 3.5 | 12 | Dumbbells in front of your thighs. ; Lift to shoulder height. ; Lower slowly. |
dbupright | Dumbbell upright row | dumbbell | shoulders,back | push | uprightdb | 2 | 3.5 | 12 | Dumbbells in front of you. ; Pull up to your chest, elbows wide. ; Lower slowly. | J
dbarnold | Turning shoulder press | dumbbell | shoulders,triceps | push | arnold | 3 | 3.5 | 10 | Dumbbells at your chin, palms to you. ; Turn your hands as you press up. ; Turn back as you lower. | H
dbhammer | Hammer curl | dumbbell | biceps,forearms | arms | hammerdb | 1 | 3.5 | 12 | Hold the dumbbells with thumbs up. ; Curl up. ; Lower slowly. |
dbalternate | One by one curl | dumbbell | biceps | arms | curlone | 1 | 3.5 | 12 | Stand tall, a dumbbell in each hand. ; Curl one arm, then the other. ; Do not swing. |
dbconcentration | Seated one arm curl | dumbbell | biceps | arms | seatcurl | 1 | 3.5 | 10 | Sit, elbow on the inside of your thigh. ; Curl the dumbbell up. ; Lower. Do both sides. |
dbkickback | Triceps kickback | dumbbell | triceps | arms | kickback | 1 | 3.5 | 12 | Lean forward, elbows by your body. ; Straighten your arms behind you. ; Bend them slowly. |
dbfloortriceps | Lying triceps press | dumbbell | triceps | arms | lyingtriceps | 2 | 3.5 | 10 | Lie down, arms straight up. ; Bend only your elbows. ; Straighten your arms. | P
dbclosepress | Close floor press | dumbbell | triceps,chest | arms | closepress | 1 | 3.5 | 12 | Lie down, elbows close to your body. ; Press the dumbbells up. ; Lower slowly. | P
dbwrist | Dumbbell wrist curl | dumbbell | forearms | arms | wristdb | 1 | 3 | 15 | Forearms on your thighs, palms up. ; Bend only your wrists up. ; Lower slowly. |
dbreversewrist | Reverse wrist curl | dumbbell | forearms | arms | reversewristdb | 1 | 3 | 15 | Forearms on your thighs, palms down. ; Lift the back of your hands. ; Lower slowly. |
dbreversecurl | Palms-down curl | dumbbell | forearms,biceps | arms | reversecurldb | 1 | 3.5 | 12 | Hold the dumbbells with palms down. ; Curl up, elbows still. ; Lower slowly. |
dbfarmer | Dumbbell carry walk | dumbbell | forearms,abs | arms | carrydb | 1 | 3.5 | 40s | A dumbbell in each hand. ; Stand tall and walk slowly. ; Hold tight. |
dbtwist | Dumbbell twist | dumbbell | abs | core | twistdb | 2 | 3.8 | 30s | Sit and lean back, hold one dumbbell. ; Turn to one side. ; Turn to the other side. | P
dbsidebend | Dumbbell side bend | dumbbell | abs | core | sidebenddb | 1 | 3.5 | 12 | One dumbbell by your side. ; Bend slowly to that side. ; Stand tall. Do both sides. |
dbcrunch | Dumbbell crunch | dumbbell | abs | core | crunchdb | 2 | 3.5 | 12 | Lie down, one dumbbell on your chest. ; Lift your shoulders. ; Lower slowly. | P
dbwoodchop | Dumbbell chop | dumbbell | abs,shoulders | core | chopdb | 2 | 3.8 | 10 | Hold one dumbbell high on one side. ; Bring it down across your body. ; Go back up. Do both sides. | P
dbbridge | Dumbbell hip lift | dumbbell | glutes,lowback | hinge | bridgedb | 1 | 3.5 | 12 | Lie down, a dumbbell on your hips. ; Lift your hips and squeeze. ; Lower slowly. | P
dbsumo | Wide dumbbell squat | dumbbell | glutes,legs | squat | sumodb | 1 | 5 | 12 | Feet wide, toes out, one dumbbell in the middle. ; Sit down. ; Stand up and squeeze. |
dbonelegdeadlift | One leg deadlift | dumbbell | glutes,lowback | hinge | oneleghinge | 3 | 5 | 8 | Stand on one leg, dumbbells in front. ; Lean forward, other leg goes back. ; Stand tall. Do both sides. | J
dbstepup | Dumbbell step up | dumbbell | legs,glutes | squat | stepupdb | 2 | 5 | 10 | Dumbbells by your sides, one foot on a step. ; Push up and stand on it. ; Step down slowly. Change legs. | J
dbreverselunge | Dumbbell step back lunge | dumbbell | legs,glutes | squat | reverselungedb | 2 | 5 | 10 | A dumbbell in each hand. ; Step back and bend both knees. ; Push up. Change legs. | J
dbcalf | Dumbbell calf raise | dumbbell | calves | squat | calfdb | 1 | 3.5 | 15 | Dumbbells by your sides. ; Rise up on your toes. ; Lower slowly. |
dbseatedcalf | Seated dumbbell calf raise | dumbbell | calves | squat | seatcalfdb | 1 | 3 | 20 | Sit, dumbbells on your knees. ; Lift both heels high. ; Lower slowly. |
dbonelegcalf | One leg dumbbell calf raise | dumbbell | calves | squat | onecalfdb | 2 | 3.5 | 12 | Stand on one foot, hand on a wall. ; Rise up on your toes. ; Lower slowly. Do both sides. |
dbtoewalk | Dumbbell toe walk | dumbbell | calves,forearms | squat | toewalkdb | 2 | 3.5 | 30s | Dumbbells by your sides, heels up. ; Walk slowly on your toes. ; Stay tall. |
dbgoodmorning | Dumbbell good morning | dumbbell | lowback,glutes | hinge | hingechestdb | 2 | 3.5 | 10 | One dumbbell on your chest. ; Hips back, back straight. ; Stand tall again. |
dbsuitcase | One side deadlift | dumbbell | lowback,abs | hinge | suitcasedb | 2 | 5 | 10 | One dumbbell on one side. ; Hips back, lower it by your leg. ; Stand tall. Do both sides. |

bandfly | Band chest fly | band | chest | push | flyband | 1 | 3.5 | 12 | Fix the band behind you, arms open. ; Bring your hands together in front. ; Open slowly. |
bandupfly | Band upward press | band | chest,shoulders | push | upband | 1 | 3.5 | 12 | Stand on the band, hands at your chest. ; Push up and forward. ; Lower slowly. |
bandpushup | Band push-up | band | chest,triceps | push | pushupband | 3 | 3.8 | 8 | Band across your back, ends under your hands. ; Lower your chest. ; Push up against the band. | P
bandonepress | One arm band press | band | chest,abs | push | chestbandone | 1 | 3.5 | 10 | Fix the band behind you, one hand holds it. ; Push forward, body still. ; Do both sides. |
bandpulldown | Band pull-down | band | back,biceps | pull | pulldownband | 1 | 3.5 | 12 | Fix the band high above you. ; Pull your hands down to your chest. ; Go up slowly. |
bandbentrow | Band bent row | band | back,biceps | pull | rowbandfoot | 1 | 3.5 | 12 | Stand on the band, lean forward. ; Pull your hands to your waist. ; Lower slowly. |
bandfacepull | Band face pull | band | back,shoulders | pull | faceband | 1 | 3.5 | 12 | Fix the band at face height. ; Pull towards your face, elbows wide. ; Go back slowly. |
bandlateral | Band side raise | band | shoulders | push | lateralband | 1 | 3.5 | 12 | Stand on the band. ; Lift your arms to the sides. ; Lower slowly. |
bandfront | Band front raise | band | shoulders | push | frontband | 1 | 3.5 | 12 | Stand on the band. ; Lift your arms in front to shoulder height. ; Lower slowly. |
bandupright | Band upright row | band | shoulders,back | push | uprightband | 2 | 3.5 | 12 | Stand on the band. ; Pull up to your chest, elbows wide. ; Lower slowly. | J
bandhammer | Band hammer curl | band | biceps,forearms | arms | hammerband | 1 | 3.5 | 12 | Stand on the band, thumbs up. ; Curl your hands up. ; Lower slowly. |
bandonecurl | One arm band curl | band | biceps | arms | curlbandone | 1 | 3.5 | 10 | One foot on the band, one hand holds it. ; Curl up. ; Do both sides. |
bandfrontcurl | Band curl from the front | band | biceps | arms | highcurlband | 2 | 3.5 | 12 | Fix the band in front of you, arms straight out. ; Bend only your elbows. ; Go back slowly. |
bandpushdown | Band triceps push-down | band | triceps | arms | pushdownband | 1 | 3.5 | 12 | Fix the band high. Elbows by your body. ; Push your hands down. ; Come up slowly. |
bandoverhead | Band overhead triceps | band | triceps | arms | tricepsband | 1 | 3.5 | 12 | Stand on the band, hands behind your head. ; Straighten your arms up. ; Bend slowly. |
bandkickback | Band triceps kickback | band | triceps | arms | kickbackband | 1 | 3.5 | 12 | Stand on the band and lean forward. ; Straighten your arms behind you. ; Bend slowly. |
bandclosepress | Close band press | band | triceps,chest | arms | chestbandclose | 1 | 3.5 | 12 | Fix the band behind you, elbows close. ; Push your hands forward. ; Come back slowly. |
bandwrist | Band wrist curl | band | forearms | arms | wristband | 1 | 3 | 15 | Stand on the band, palms up, elbows bent. ; Bend only your wrists up. ; Lower slowly. |
bandreversewrist | Band reverse wrist curl | band | forearms | arms | reversewristband | 1 | 3 | 15 | Stand on the band, palms down, elbows bent. ; Lift the back of your hands. ; Lower slowly. |
bandreversecurl | Band palms-down curl | band | forearms,biceps | arms | reversecurlband | 1 | 3.5 | 12 | Stand on the band, palms down. ; Curl up, elbows still. ; Lower slowly. |
bandtwist | Band body turn | band | abs | core | twistband | 1 | 3.5 | 12 | Fix the band at your side, arms straight. ; Turn your body away from it. ; Come back. Do both sides. |
bandhold | Band press and hold | band | abs | core | pressout | 1 | 3 | 20s | Fix the band at your side. ; Push it out in front and hold. ; Do not let it turn you. |
bandchop | Band chop | band | abs,shoulders | core | chopband | 2 | 3.8 | 10 | Fix the band high at one side. ; Pull it down across your body. ; Go back. Do both sides. |
bandcrunch | Band crunch | band | abs | core | crunchband | 2 | 3.5 | 12 | Fix the band behind your head on the floor. ; Hold it and lift your shoulders. ; Lower slowly. | P
bandbridge | Band hip lift | band | glutes,lowback | hinge | bridgeband | 1 | 3.5 | 12 | Lie down, band around your knees. ; Lift your hips, knees apart. ; Lower slowly. | P
bandkick | Band kick back | band | glutes | hinge | kickbandleg | 1 | 3.5 | 12 | Band around your ankles, hand on a wall. ; Push one leg back. ; Return slowly. Do both sides. |
bandsidestep | Band side steps | band | glutes,legs | hinge | sidestepband | 1 | 3.8 | 30s | Band around your legs, knees soft. ; Take small steps to one side. ; Go back the other way. |
bandlunge | Band split squat | band | legs,glutes | squat | lungeband | 2 | 5 | 10 | Front foot on the band, hands at your shoulders. ; Bend both knees. ; Push up. Do both sides. | J
bandlegpress | Band leg press | band | legs,glutes | squat | legpress | 1 | 3.5 | 12 | Lie down, band around your feet. ; Push your legs out straight. ; Bend slowly. | P
bandlegout | Seated knee straighten | band | legs | squat | legout | 1 | 3 | 12 | Sit on a chair, band around one ankle and the chair leg. ; Straighten your knee. ; Lower. Do both sides. |
bandcalf | Band calf raise | band | calves | squat | calfband | 1 | 3.5 | 15 | Stand on the band, hands at your sides. ; Rise up on your toes. ; Lower slowly. |
bandtoepush | Band toe push | band | calves | squat | toepush | 1 | 2.8 | 15 | Sit with legs straight, band around one foot. ; Push your toes away. ; Come back. Do both sides. |
bandonelegcalf | One leg band calf raise | band | calves | squat | onecalfband | 2 | 3.5 | 12 | Stand on one foot on the band. ; Rise up on your toes. ; Lower slowly. Do both sides. |
bandgoodmorning | Band good morning | band | lowback,glutes | hinge | hingechestband | 1 | 3.5 | 12 | Stand on the band, the other end over your shoulders. ; Hips back, back straight. ; Stand tall. |
bandpullthrough | Band pull-through | band | lowback,glutes | hinge | hingethrough | 2 | 3.8 | 12 | Fix the band low behind you, hold it between your legs. ; Hips back. ; Push your hips forward. |
bandbirddog | Band bird dog | band | lowback,abs | pull | birddogband | 2 | 3 | 10 | On hands and knees, band around hand and foot. ; Reach the arm and the other leg out. ; Do both sides. |

kbsqueeze | Kettlebell squeeze press | kettlebell | chest,triceps | push | floorpresskb | 1 | 3.5 | 10 | Lie down, hold the kettlebell with both hands. ; Press your hands together. ; Push up and lower slowly. | P
kbpushout | Kettlebell front push | kettlebell | chest,shoulders | push | pushoutkb | 1 | 3.5 | 12 | Hold the kettlebell at your chest. ; Push it straight out. ; Bring it back slowly. |
kbpullover | Kettlebell pullover | kettlebell | chest,back | push | pulloverkb | 2 | 3.5 | 10 | Lie down, kettlebell over your chest. ; Lower it behind your head. ; Pull it back up. | PH
kbonerow | One arm kettlebell row | kettlebell | back,biceps | pull | onerowkb | 1 | 3.5 | 10 | One hand on a chair, back straight. ; Pull the kettlebell to your waist. ; Lower. Do both sides. |
kbhighpull | Kettlebell high pull | kettlebell | back,shoulders | pull | highpull | 2 | 5 | 10 | Kettlebell between your feet. ; Stand up and pull it to your chest. ; Lower slowly. | JH
kbdeadstop | Kettlebell floor row | kettlebell | back,lowback | pull | rowkb | 2 | 3.5 | 10 | Lean forward, kettlebell on the floor. ; Pull it up from a full stop. ; Put it down each time. |
kbhalo | Kettlebell halo | kettlebell | shoulders,abs | push | halokb | 1 | 3.5 | 10 | Hold the kettlebell upside down at your chest. ; Move it around your head. ; Change direction. |
kbfront | Kettlebell front raise | kettlebell | shoulders | push | frontkb | 1 | 3.5 | 10 | Hold it with both hands in front. ; Lift to shoulder height. ; Lower slowly. |
kbpushpress | Kettlebell push press | kettlebell | shoulders,legs | push | pushpress | 3 | 6 | 8 | Kettlebell at one shoulder. ; Bend your knees a little. ; Drive up and press. Do both sides. | JHP
kbhammer | Kettlebell hammer curl | kettlebell | biceps,forearms | arms | curlkb | 1 | 3.5 | 10 | Hold the sides of the handle. ; Curl it to your chest. ; Lower slowly. |
kbonecurl | One arm kettlebell curl | kettlebell | biceps | arms | curlkbone | 1 | 3.5 | 10 | One hand on the handle. ; Curl up, elbow still. ; Do both sides. |
kbcurlhold | Kettlebell curl hold | kettlebell | biceps,forearms | arms | curlholdkb | 2 | 3 | 20s | Curl the kettlebell half way. ; Hold it still. ; Breathe all the time. | H
kbtriceps | Kettlebell overhead triceps | kettlebell | triceps | arms | tricepskb | 1 | 3.5 | 12 | Hold it over your head with both hands. ; Bend your elbows, lower it behind you. ; Straighten your arms. |
kbfloortriceps | Lying kettlebell triceps | kettlebell | triceps | arms | lyingtricepskb | 2 | 3.5 | 10 | Lie down, kettlebell over your chest. ; Bend only your elbows. ; Straighten your arms. | P
kbkickback | Kettlebell kickback | kettlebell | triceps | arms | kickbackkb | 1 | 3.5 | 10 | Lean forward, elbow by your body. ; Straighten your arm behind you. ; Do both sides. |
kbclosepress | Close kettlebell press | kettlebell | triceps,chest | arms | closepresskb | 1 | 3.5 | 12 | Lie down, elbows close to your body. ; Press the kettlebell up. ; Lower slowly. | P
kbfarmer | Kettlebell carry walk | kettlebell | forearms,abs | arms | carrykb | 1 | 3.5 | 40s | Kettlebell in one hand. ; Walk slowly and stay tall. ; Change hands halfway. |
kbwrist | Kettlebell wrist curl | kettlebell | forearms | arms | wristkb | 1 | 3 | 12 | Forearm on your thigh, palm up. ; Bend only your wrist up. ; Lower. Do both sides. |
kbreversecurl | Kettlebell palms-down curl | kettlebell | forearms,biceps | arms | reversecurlkb | 1 | 3.5 | 10 | Hold the handle with palms down. ; Curl up, elbows still. ; Lower slowly. |
kbbottomhold | Upside down hold | kettlebell | forearms,shoulders | arms | bottomhold | 3 | 3.5 | 15s | Hold the kettlebell upside down by the handle. ; Keep it straight. ; Do both sides. |
kbtwist | Kettlebell twist | kettlebell | abs | core | twistkb | 2 | 3.8 | 30s | Sit and lean back, hold the kettlebell. ; Turn to one side. ; Turn to the other side. | P
kbsidebend | Kettlebell side bend | kettlebell | abs | core | sidebendkb | 1 | 3.5 | 12 | Kettlebell by one side. ; Bend slowly to that side. ; Stand tall. Do both sides. |
kbaround | Around the body pass | kettlebell | abs,forearms | core | aroundkb | 1 | 3.5 | 30s | Hold the kettlebell in front. ; Pass it around your waist. ; Change direction halfway. |
kbbridge | Kettlebell hip lift | kettlebell | glutes,lowback | hinge | bridgekb | 1 | 3.5 | 12 | Lie down, kettlebell on your hips. ; Lift your hips and squeeze. ; Lower slowly. | P
kbsumo | Wide kettlebell squat | kettlebell | glutes,legs | squat | sumokb | 1 | 5 | 12 | Feet wide, toes out, kettlebell in the middle. ; Sit down. ; Stand up and squeeze. |
kblunge | Kettlebell split squat | kettlebell | legs,glutes | squat | lungekb | 2 | 5 | 10 | Kettlebell by your side. ; One foot in front, drop straight down. ; Push up. Do both sides. | J
kbstepup | Kettlebell step up | kettlebell | legs,glutes | squat | stepupkb | 2 | 5 | 10 | Kettlebell in one hand, one foot on a step. ; Push up and stand on it. ; Step down slowly. Change legs. | J
kbcalf | Kettlebell calf raise | kettlebell | calves | squat | calfkb | 1 | 3.5 | 15 | Kettlebell in front of you. ; Rise up on your toes. ; Lower slowly. |
kbseatedcalf | Seated kettlebell calf raise | kettlebell | calves | squat | seatcalfkb | 1 | 3 | 20 | Sit, kettlebell on your knees. ; Lift both heels high. ; Lower slowly. |
kbonelegcalf | One leg kettlebell calf raise | kettlebell | calves | squat | onecalfkb | 2 | 3.5 | 12 | Stand on one foot, hand on a wall. ; Rise up on your toes. ; Lower slowly. Do both sides. |
kbgoodmorning | Kettlebell good morning | kettlebell | lowback,glutes | hinge | hingechestkb | 2 | 3.5 | 10 | Kettlebell on your chest. ; Hips back, back straight. ; Stand tall again. |
kbsuitcase | One side kettlebell deadlift | kettlebell | lowback,abs | hinge | suitcasekb | 2 | 5 | 10 | Kettlebell by one foot. ; Hips back, back straight, pick it up. ; Stand tall. Do both sides. |
highkneesfast | High knees, fast | none | legs,abs | jump | highknees | 2 | 7.5 | 30s | Stand tall. ; Run on the spot and bring your knees to hip height. ; Land softly on the front of your feet. | JPH
sprintspot | Sprint on the spot | none | legs,calves | jump | sprintspot | 2 | 7.5 | 20s | Run on the spot as fast as you can. ; Pump your arms. ; Stay light on your feet. | JPH
sealjacks | Seal jacks | none | legs,chest | jump | sealjacks | 2 | 7.5 | 30s | Jump your feet wide and open your arms to the sides. ; Jump back and bring your hands together in front. ; Keep a steady speed. | JPH
stepjacks | Step jacks, no jump | none | legs,shoulders | jump | stepjacks | 1 | 4.5 | 40s | Step one foot to the side and lift both arms. ; Step back and bring your arms down. ; Change sides. No jump. | H
crossjacks | Cross jacks | none | legs,chest | jump | crossjacks | 2 | 7.5 | 30s | Jump your feet wide, arms open. ; Jump and cross your feet and your arms. ; Change the one in front each time. | JPH
squatjacks | Squat jacks | none | legs,glutes | jump | squatjacks | 2 | 7.5 | 30s | Start in a small squat, feet together. ; Jump your feet wide and go lower. ; Jump back. Stay low all the time. | JPH
starjump | Star jump | none | legs,shoulders | jump | starjump | 3 | 7.5 | 10 | Squat a little. ; Jump and open your arms and legs like a star. ; Land softly with bent knees. | JPH
tuckjump | Tuck jump | none | legs,abs | jump | tuckjump | 3 | 7.5 | 8 | Bend your knees a little. ; Jump and pull both knees to your chest. ; Land softly, then jump again. | JPH
lungejump | Jumping lunge | none | legs,glutes | jump | lungejump | 3 | 7.5 | 10 | Start in a lunge. ; Jump and change your legs in the air. ; Land softly in the next lunge. | JPH
lateralhop | Side to side hops | none | legs,calves | jump | lateralhop | 2 | 7.5 | 30s | Feet together, beside a line on the floor. ; Hop over the line to the other side. ; Land with soft knees. | JPH
fronthop | Front and back hops | none | legs,calves | jump | fronthop | 2 | 7.5 | 30s | Feet together, behind a line. ; Hop over it to the front, then back. ; Small, quick hops. | JPH
oneleghop | One leg hops | none | calves,legs | jump | oneleghop | 3 | 7.5 | 15s | Stand on one leg. ; Small hops, land softly. ; Change legs halfway. | JPH
popsquat | Pop squat | none | legs,glutes | jump | popsquat | 2 | 7.5 | 30s | Feet together. ; Jump wide into a squat and touch the floor with one hand. ; Jump back and change the hand. | JPH
steptap | Fast toe taps on a step | none | legs,calves | jump | steptap | 1 | 6 | 30s | Stand in front of a low step. ; Tap it with one foot, then the other. ; Go as fast as you can with good control. | JPH
stepjump | Jump on a step | none | legs,glutes | jump | stepjump | 3 | 7.5 | 8 | Stand in front of a low, strong step. ; Swing your arms and jump on it with both feet. ; Stand tall, then step down. Never jump down. | JPH
frogjump | Frog jump | none | legs,glutes | jump | frogjump | 3 | 7.5 | 10 | Feet wide, go low and touch the floor. ; Jump up tall. ; Land softly and go low again. | JPH
shuffle | Side shuffle with floor touch | none | legs,glutes | jump | shuffle | 2 | 7.5 | 30s | Stay low and take quick steps to one side. ; Touch the floor. ; Go back to the other side. | JPH
squatkick | Squat and front kick | none | legs,glutes | jump | squatkick | 2 | 6 | 12 | Squat down, hands at your chin. ; Stand up and kick one leg to the front. ; Squat again, then the other leg. | JP
squatpunch | Squat and punch | none | legs,shoulders | jump | squatpunch | 2 | 6 | 30s | Squat down, fists at your chin. ; Stand up, turn and punch. ; Squat again, then the other arm. | J
uppercut | Fast uppercuts | none | shoulders,abs | jump | uppercut | 1 | 5 | 30s | One foot in front, fists at your chin. ; Turn your hips and punch up. ; Change arms quickly. |
frontkick | Front kicks | none | legs,abs | jump | frontkick | 2 | 6 | 12 | Fists at your chin. ; Lift one knee, then push the foot to the front. ; Bring it back and change legs. | P
sidekick | Side kicks | none | glutes,legs | jump | sidekick | 2 | 6 | 12 | Fists at your chin. ; Lift one knee and push the foot to the side. ; Bring it back and change legs. | P
crossknee | Elbow to knee, standing | none | abs,legs | jump | crossknee | 1 | 5 | 30s | Hands by your head. ; Bring one knee up and the other elbow to it. ; Change sides quickly. | P
sidecrunch | Side knee to elbow, standing | none | abs,glutes | jump | sidecrunch | 1 | 5 | 30s | Hands by your head. ; Lift one knee to the side, elbow down to it. ; Change sides. | P
crossclimber | Cross mountain climber | none | abs,shoulders | jump | crossclimber | 2 | 7.5 | 30s | Start in a push-up position. ; Bring one knee to the other elbow. ; Change legs quickly, hips low. | PH
plankjacks | Plank jacks | none | abs,shoulders | jump | plankjacks | 2 | 7.5 | 30s | Start in a push-up position. ; Jump your feet wide, then together. ; Keep your hips still. | JPH
plankupdown | Plank up and down | none | abs,triceps | core | plankupdown | 2 | 5 | 30s | Start in a push-up position. ; Go down to one elbow, then the other. ; Push back up, hand by hand. | PH
squatthrust | Squat thrust | none | legs,abs | jump | squatthrust | 2 | 7.5 | 12 | Hands on the floor, knees bent. ; Jump your feet back to a push-up position. ; Jump them in again. | JPH
halfburpee | Step-back burpee, no jump | none | legs,abs | jump | halfburpee | 1 | 5 | 8 | Bend down, hands on the floor. ; Step one foot back, then the other. ; Step in again and stand up. | PH
burpeepush | Burpee with push-up | none | legs,chest | jump | burpeepush | 3 | 8 | 8 | Hands down and jump your feet back. ; Do one push-up. ; Jump your feet in and jump up tall. | JPH
bearcrawl | Bear crawl | none | abs,shoulders | jump | bearcrawl | 2 | 7.5 | 30s | Hands and feet on the floor, knees just above it. ; Move the other hand and foot together. ; Small steps, back flat. | PH
inchworm | Walk out to a plank | none | abs,shoulders | core | inchworm | 2 | 5 | 8 | Bend down and put your hands on the floor. ; Walk your hands out to a push-up position. ; Walk them back and stand up. | PH
crabtouch | Crab toe touch | none | abs,triceps | jump | crabtouch | 2 | 6 | 12 | Sit, lift your hips, hands behind you. ; Kick one leg up and touch it with the other hand. ; Change sides. | P
dbsnatch | Dumbbell snatch | dumbbell | shoulders,legs | jump | dbsnatch | 3 | 6 | 8 | One dumbbell between your feet, back straight. ; Stand up fast and pull it close to your body. ; Finish with a straight arm over your head. | JPH
dbcleanpress | Dumbbell clean and press | dumbbell | shoulders,legs | jump | dbcleanpress | 2 | 6 | 10 | Lean forward, dumbbells low. ; Stand up and bring them to your shoulders. ; Press them over your head. | PH
dbswing | Dumbbell swing | dumbbell | glutes,lowback | jump | dbswing | 2 | 7.5 | 15 | Hold one dumbbell with both hands. ; Push your hips back, back straight. ; Push your hips forward so it swings to chest height. | PH
renegade | Plank row | dumbbell | back,abs | core | renegade | 3 | 5 | 8 | Push-up position, feet wide, a dumbbell in one hand. ; Pull it to your waist, elbow up. ; Lower slowly, hips still. Do both sides. | PH
kbclean | Kettlebell clean | kettlebell | glutes,shoulders | jump | kbclean | 3 | 7.5 | 10 | Hips back, the kettlebell in one hand. ; Stand up and pull it close to your body. ; It lands softly on your forearm. | PH
frontlunge | Front lunge | none | legs,glutes | squat | frontlunge | 2 | 3.8 | 10 | Stand tall. ; Take a big step to the front and bend both knees. ; Push back and change legs. | J
lungeturn | Lunge with a turn | none | legs,abs | squat | lungeturn | 2 | 3.8 | 10 | Take a big step to the front. ; Turn your chest over the front leg. ; Turn back, push back and change. | JP
curtsy | Cross-behind lunge | none | glutes,legs | squat | curtsy | 2 | 3.8 | 10 | Stand tall. ; Put one foot behind and across, and bend both knees. ; Come back and change legs. | J
bulgarian | Split squat, back foot on a chair | none | legs,glutes | squat | bulgarian | 3 | 3.8 | 8 | Put the top of your back foot on a low chair. ; Bend the front knee and go straight down. ; Push up. Do both sides. | JP
narrowsquat | Narrow squat | none | legs,glutes | squat | narrowsquat | 2 | 3.8 | 12 | Feet close together. ; Sit back, arms to the front. ; Stand up tall. | J
cossack | Deep side squat | none | legs,glutes | squat | cossack | 3 | 3.8 | 8 | Feet very wide. ; Sit down over one leg, the other leg stays straight. ; Come up and change sides. | JP
onelegsit | One leg chair squat | none | legs,glutes | squat | onelegsit | 3 | 3.8 | 6 | Stand in front of a chair, one leg lifted. ; Sit down slowly on the chair. ; Stand up with the same leg. | JP
standup | Kneel and stand up | none | legs,glutes | squat | standup | 2 | 3.8 | 10 | From standing, put one knee down, then the other. ; Put one foot in front. ; Stand up and change the first leg. | JP
onewallsit | One leg wall sit | none | legs | squat | onewallsit | 3 | 3.8 | 15s | Back on the wall, knees bent like on a chair. ; Lift one foot and hold. ; Change legs halfway. | JPH
hamslide | Heel slides with a towel | none | legs,glutes | hinge | hamslide | 2 | 3 | 10 | Lie on your back, heels on a towel, hips up. ; Slide your heels away slowly. ; Pull them back. | P
dbfrontsquat | Dumbbells on shoulders squat | dumbbell | legs,glutes | squat | dbfrontsquat | 2 | 5 | 10 | Hold the dumbbells on your shoulders. ; Sit back, chest up. ; Push the floor to stand up. | JP
sidelungedb | Dumbbell side lunge | dumbbell | legs,glutes | squat | sidelungedb | 2 | 3.5 | 10 | Hold one dumbbell at your chest, feet wide. ; Bend one knee and push your hips back. ; Come up and change sides. | JP
bulgariandb | Dumbbell split squat, foot on a chair | dumbbell | legs,glutes | squat | bulgariandb | 3 | 3.5 | 8 | A dumbbell in each hand, back foot on a low chair. ; Go straight down. ; Push up. Do both sides. | JP
frogpump | Frog hip lift | none | glutes | hinge | frogpump | 1 | 3 | 20 | Lie on your back, soles of your feet together, knees open. ; Lift your hips and squeeze. ; Lower slowly. | P
sofathrust | Hip lift on a sofa | none | glutes,legs | hinge | sofathrust | 2 | 3 | 12 | Upper back on the edge of a sofa, feet on the floor. ; Lift your hips till your body is flat. ; Squeeze, then lower. | P
kickstand | Standing kick back | none | glutes,lowback | hinge | kickstand | 1 | 2.8 | 12 | Hands on a wall. ; Push one straight leg back. ; Squeeze, lower it slowly. Do both sides. |
freelegdead | One leg deadlift, no weight | none | glutes,lowback | hinge | freelegdead | 2 | 3 | 8 | Stand on one leg, knee soft. ; Lean forward, the other leg goes back. ; Come up slowly. Do both sides. |
clam | Clam | none | glutes | hinge | clam | 1 | 2.8 | 15 | Lie on your side, knees bent, feet together. ; Open the top knee like a clam. ; Close it slowly. Do both sides. |
donkeypulse | Small kick-up pulses | none | glutes | hinge | donkeypulse | 2 | 2.8 | 20 | On hands and knees, one foot up to the ceiling. ; Push it up a little again and again. ; Do both sides. |
rainbow | Rainbow leg | none | glutes,lowback | hinge | rainbow | 2 | 2.8 | 10 | On hands and knees, one leg long behind you. ; Move it in a half circle from side to side. ; Do both sides. |
clamband | Band clam | band | glutes | hinge | clamband | 1 | 3 | 15 | Band above your knees, lie on your side. ; Open the top knee against the band. ; Close it slowly. Do both sides. |
leancalf | Leaning calf raise | none | calves | squat | leancalf | 1 | 3 | 15 | Lean on a wall, body in one line. ; Rise up on your toes. ; Lower your heels slowly. |
toeraise | Toe raise | none | calves | squat | toeraise | 1 | 2.8 | 15 | Stand tall, a wall close to you. ; Lift your toes, heels stay down. ; Lower slowly. |
squatcalf | Squat hold calf raise | none | calves,legs | squat | squatcalf | 3 | 3.8 | 12 | Sit down in a squat and stay. ; Lift both heels. ; Lower them, stay low. | JP
archerpush | Archer push-up | none | chest,triceps | push | archerpush | 3 | 3.8 | 6 | Hands very wide. ; Lower to one hand, the other arm stays straight. ; Push up and change sides. | JP
tpush | Push-up with a turn | none | chest,shoulders | push | tpush | 3 | 3.8 | 8 | Start in a push-up position. ; Turn and lift one arm to the ceiling. ; Come back, then the other side. | PH
spiderpush | Spider push-up | none | chest,abs | push | spiderpush | 3 | 3.8 | 8 | Lower into a push-up. ; Bring one knee to your elbow at the same time. ; Push up and change legs. | PH
hindupush | Dive push-up | none | chest,shoulders | push | hindupush | 3 | 3.8 | 8 | Start with your hips high. ; Dive down and forward, chest near the floor. ; Look up, arms straight, then go back. | PH
scappush | Shoulder blade push-up | none | chest,back | push | scappush | 1 | 3 | 12 | Push-up position, arms stay straight. ; Let your chest sink between your shoulders. ; Push the floor away. | P
pushbackpush | Push-up and push back | none | chest,shoulders | push | pushbackpush | 2 | 3.8 | 8 | Do one push-up. ; Push your hips back to your heels. ; Come forward and repeat. | PH
floorpressone | One arm dumbbell press | dumbbell | chest,triceps | push | floorpressone | 2 | 3.5 | 10 | Lie on your back, one dumbbell in one hand. ; Press it up. ; Lower slowly. Do both sides. |
proney | Y lift on the floor | none | back,shoulders | pull | prone_y | 1 | 2.8 | 12 | Lie on your stomach, arms up like a Y. ; Lift arms and chest a little. ; Lower slowly. | P
pronet | T lift on the floor | none | back,shoulders | pull | prone_t | 1 | 2.8 | 12 | Lie on your stomach, arms to the sides. ; Lift them and squeeze your back. ; Lower slowly. | P
pronew | W lift on the floor | none | back,shoulders | pull | prone_w | 1 | 2.8 | 12 | Lie on your stomach, elbows bent like a W. ; Lift arms and chest. ; Squeeze, then lower. | P
backwidow | Elbow push from the floor | none | back,shoulders | pull | backwidow | 1 | 2.8 | 12 | Lie on your back, elbows bent beside you. ; Push your elbows into the floor and lift your chest. ; Lower slowly. |
rowdb2 | One by one dumbbell row | dumbbell | back,biceps | pull | rowdb2 | 2 | 3.5 | 12 | Lean forward, back straight. ; Pull one dumbbell to your waist. ; Change arms. | P
bentraise | Bent over Y raise | none | back,shoulders | pull | bentraise | 2 | 3 | 12 | A full bottle in each hand, lean forward. ; Lift your arms up like a Y. ; Lower slowly. |
straightpull | Straight arm band pull | band | back,abs | pull | straightpull | 2 | 3.5 | 12 | Fix the band high in front of you. ; Pull it down to your legs, arms straight. ; Go back slowly. |
yraise | Bottle Y raise | none | shoulders,back | push | yraise | 1 | 3 | 12 | A full bottle in each hand. ; Lift your arms up and out like a Y. ; Lower slowly. | H
yraisedb | Dumbbell Y raise | dumbbell | shoulders,back | push | yraisedb | 2 | 3.5 | 10 | Light dumbbells in your hands. ; Lift your arms up and out like a Y. ; Lower slowly. | H
wraise | W squeeze | none | shoulders,back | pull | wraise | 1 | 2.8 | 15 | Elbows bent, hands in front. ; Open your arms and squeeze your shoulder blades. ; Go back slowly. |
wband | Band turn-out | band | shoulders,back | pull | wband | 1 | 3 | 15 | Hold the band, elbows at your sides. ; Turn your hands out. ; Come back slowly. |
worlddb | Around the world | dumbbell | shoulders,chest | push | worlddb | 2 | 3.5 | 10 | Light dumbbells at your sides, palms to the front. ; Make a big half circle up over your head. ; Come down the same way. | H
plankdog | Plank to high hips | none | shoulders,abs | push | plankdog | 2 | 3.8 | 10 | Start in a push-up position. ; Push your hips up and back. ; Come forward again. | PH
beartaps | Bear shoulder taps | none | shoulders,abs | core | beartaps | 2 | 3.8 | 30s | Hands and feet on the floor, knees just above it. ; Touch one shoulder with the other hand. ; Change hands, hips still. | PH
zottman | Curl up, turn, lower | dumbbell | biceps,forearms | arms | zottman | 2 | 3.5 | 10 | Curl up with your palms up. ; Turn your palms down at the top. ; Lower slowly. |
dragcurl | Close to body curl | dumbbell | biceps | arms | dragcurl | 2 | 3.5 | 10 | Dumbbells close to your body. ; Pull your elbows back and lift along your body. ; Lower slowly. |
dragcurlbottle | Bottle close to body curl | none | biceps | arms | dragcurlbottle | 1 | 3 | 15 | Full bottles close to your body. ; Pull your elbows back and lift along your body. ; Lower slowly. |
bentcurl | Bent over curl | dumbbell | biceps | arms | bentcurl | 2 | 3.5 | 10 | Lean forward, one hand on your leg. ; Curl the dumbbell to your shoulder. ; Lower slowly. Do both sides. |
curlhold | Half-way curl hold | dumbbell | biceps,forearms | arms | curlhold | 2 | 3 | 20s | Curl up half way. ; Hold still, elbows at your sides. ; Breathe all the time. | H
curlpress | Curl and press | dumbbell | biceps,shoulders | arms | curlpress | 2 | 3.5 | 10 | Curl the dumbbells to your shoulders. ; Press them over your head. ; Lower in two steps. | H
floordip | Floor dip | none | triceps | arms | floordip | 1 | 3 | 12 | Sit, hands behind you, hips up. ; Bend your elbows, hips come down a little. ; Push up. | J
sphinxpush | Elbow to hand push-up | none | triceps,chest | arms | sphinxpush | 3 | 3.8 | 8 | Start on your elbows in a plank. ; Push both hands down till your arms are straight. ; Lower slowly. | JPH
onetriceps | One arm overhead triceps | dumbbell | triceps | arms | onetriceps | 2 | 3.5 | 10 | One dumbbell over your head. ; Bend your elbow, lower it behind you. ; Straighten your arm. Do both sides. |
onetricepsbottle | One arm bottle triceps | none | triceps | arms | onetricepsbottle | 1 | 3 | 15 | One full bottle over your head. ; Bend your elbow, lower it behind you. ; Straighten your arm. Do both sides. |
sidepushup | Side lying push-up | none | triceps | arms | sidepushup | 2 | 3 | 10 | Lie on your side, one hand on the floor in front of your chest. ; Push your upper body up. ; Lower slowly. Do both sides. | P
bookpinch | Book pinch | none | forearms | hold | bookpinch | 1 | 2.8 | 20s | Hold two books together in each hand, only with your fingertips. ; Stand tall, arms down. ; Hold, then rest. |
wristcircle | Fist circles | none | forearms | arms | wristcircle | 1 | 2.8 | 30s | Arms to the front, hands closed. ; Make slow circles with your fists. ; Change direction halfway. |
situp | Sit-up | none | abs | core | situp | 2 | 3.8 | 10 | Lie on your back, knees bent, arms crossed. ; Come all the way up. ; Go down slowly. | P
toecrunch | Toe touch crunch | none | abs | core | toecrunch | 2 | 3.8 | 12 | Lie on your back, legs up. ; Reach your hands to your toes. ; Lower slowly. | P
vup | V-up | none | abs | core | vup | 3 | 3.8 | 8 | Lie long on your back. ; Lift arms and legs together and touch your toes. ; Lower slowly. | PJ
hollow | Hollow hold | none | abs | core | hollow | 3 | 3.8 | 20s | Lie on your back, lower back pressed down. ; Lift shoulders and legs a little. ; Hold and breathe. | PH
kneetuck | Seated knee tucks | none | abs | core | kneetuck | 2 | 3.8 | 12 | Sit, lean back, hands behind you. ; Pull your knees to your chest. ; Push your legs out again. | P
hipdips | Plank hip dips | none | abs,shoulders | core | hipdips | 2 | 3.8 | 12 | Start on your elbows in a plank. ; Turn your hips to one side, near the floor. ; Then to the other side. | PH
plankreach | Plank reach | none | abs,shoulders | core | plankreach | 2 | 3.8 | 10 | Push-up position, feet wide. ; Reach one arm to the front. ; Change arms, hips still. | PH
sidedip | Side plank dips | none | abs,glutes | core | sidedip | 3 | 3.8 | 10 | Side plank on one elbow. ; Lower your hips a little. ; Lift them high. Do both sides. | PH
cornercrunch | Cross crunch | none | abs | core | cornercrunch | 1 | 3.8 | 12 | Lie on your back, knees bent, hands by your head. ; Lift and turn one shoulder to the other knee. ; Change sides. | P
wipers | Bent leg side drops | none | abs,lowback | core | wipers | 2 | 3 | 10 | Lie on your back, arms to the sides, legs up and bent. ; Lower both knees a little to one side. ; Bring them back and change sides. | P
starcrunch | Star crunch | none | abs | core | starcrunch | 2 | 3.8 | 10 | Lie like a star. ; Touch one foot with the other hand. ; Lie down again and change sides. | P
bearhold | Bear hold | none | abs,shoulders | core | bearhold | 2 | 3.8 | 20s | On hands and knees, toes down. ; Lift your knees just above the floor. ; Hold, back flat, and breathe. | PH
altsuperman | One arm one leg superman | none | lowback,back | hinge | altsuperman | 1 | 2.8 | 12 | Lie on your stomach, arms forward. ; Lift one arm and the other leg. ; Lower and change. | P
reverseplank | Reverse plank | none | lowback,glutes | hinge | reverseplank | 2 | 3 | 20s | Sit with long legs, hands behind you. ; Lift your hips till your body is in one line. ; Hold and breathe. | JPH
bridgemarch | Hip lift march | none | lowback,glutes | hinge | bridgemarch | 2 | 3 | 12 | Lie on your back and lift your hips. ; Lift one foot, hips stay high. ; Change legs. | P
onelegmorning | One leg good morning | none | lowback,glutes | hinge | onelegmorning | 2 | 3 | 8 | Hands on your hips, stand on one leg. ; Lean forward, back straight. ; Come up slowly. Do both sides. |
pelvictilt | Small back press | none | lowback,abs | hinge | pelvictilt | 1 | 2.8 | 15 | Lie on your back, knees bent. ; Press your lower back into the floor. ; Let go slowly. |
`;

const NOT_FOR = { P: 'pregnant', J: 'joints', H: 'heart' };
export const MORE = TABLE.trim().split('\n').filter(Boolean).map((line) => {
  const [id, name, equip, parts, pattern, anim, level, met, amount, steps, avoid = ''] = line.split('|').map((x) => x.trim());
  return { id, name, equip, parts: parts.split(','), pattern, anim, level: Number(level), met: Number(met), mode: amount.endsWith('s') ? 'time' : 'reps', amount: parseInt(amount, 10), steps: steps.split(' ; '), avoid: [...avoid].map((c) => NOT_FOR[c]) };
});

// Yoga poses, stretches, Pilates and balance, one by one, and the moves of a warm-up and a cool-down. Nothing of this needs equipment.
// One line each: id | name | group | picture | level | MET | repeats (s = seconds) | 2 when it is done on each side | parts of a workout it goes well with | steps | not for
// MET, 2024 Compendium: Hatha yoga 2.3 (02150), stretching 2.3 (02101), Pilates on a mat 1.8 (02103), light exercise 2.8 (02024) and marching 3.5 (02030).
// Balance has no number of its own, so it gets the one of yoga, which has the same standing poses.
const CALM_TABLE = `
ytree | Tree pose | poses | ytree | 1 | 2.3 | 30s | 2 | | Stand on one leg, near a wall. ; Put the other foot on your leg, never on the knee. ; Arms up. Look at one point and breathe. |
ywarrior1 | Warrior 1 | poses | ywarrior1 | 1 | 2.3 | 30s | 2 | | One foot in front, the other far behind. ; Bend the front knee, back leg straight. ; Lift both arms and look ahead. | JH
ywarrior2 | Warrior 2 | poses | ywarrior2 | 1 | 2.3 | 30s | 2 | | Feet wide, front toes to the side. ; Bend the front knee over the foot. ; Arms wide, look over your front hand. | J
ytriangle | Triangle pose | poses | ytriangle | 1 | 2.3 | 30s | 2 | | Feet wide, legs straight, arms wide. ; Lean to one side, hand on your lower leg. ; The other arm goes up. |
ymountain | Mountain pose | poses | ymountain | 1 | 2.3 | 30s | | | Stand tall, feet together. ; Lift your arms over your head. ; Grow long and breathe. |
ychair | Chair pose | poses | ychair | 1 | 2.3 | 20s | | | Stand with your feet together. ; Sit back like on a chair, arms up. ; Hold and breathe. | J
ygoddess | Goddess pose | poses | ygoddess | 1 | 2.3 | 30s | | | Feet wide, toes out. ; Bend your knees, arms wide with bent elbows. ; Stay tall and breathe. | J
ydog | Downward dog | poses | ydog | 1 | 2.3 | 30s | | | Start on hands and feet. ; Push your hips up and back. ; Press your heels down, neck soft. | PH
ycatcow | Cat and cow pose | poses | ycatcow | 1 | 2.3 | 60s | | | Start on hands and knees. ; Breathe out and round your back. ; Breathe in, let it sink and look up. |
ychild | Child pose | poses | ychild | 1 | 2.3 | 60s | | | Kneel and sit on your heels, knees apart. ; Bend forward, arms long. ; Rest your head and breathe. | J
ycobra | Cobra pose | poses | ycobra | 1 | 2.3 | 30s | | | Lie on your stomach, hands by your chest. ; Lift your chest, elbows soft. ; Shoulders away from your ears. | P
ybridge | Bridge pose | poses | ybridge | 1 | 2.3 | 30s | | | Lie on your back, knees bent. ; Lift your hips and hold. ; Come down slowly. | P
yboat | Boat pose | poses | yboat | 2 | 2.3 | 20s | | | Sit and lean back a little. ; Lift your legs, back straight. ; Reach your arms to your knees. | PJH
yforward | Sitting forward bend | poses | yforward | 1 | 2.3 | 45s | | | Sit with straight legs, arms up. ; Bend forward from your hips. ; Hold your legs where you can reach. | PJ
ybutterfly | Butterfly pose | poses | ybutterfly | 1 | 2.3 | 60s | | | Sit tall, the soles of your feet together. ; Hold your feet. ; Let your knees sink, do not push. |
ylegsup | Legs up | poses | legsup | 1 | 2.3 | 120s | | | Lie on your back, lower legs on a chair. ; Arms loose at your sides. ; Breathe slowly. | P
ycorpse | Shavasana | poses | ycorpse | 1 | 2.3 | 180s | | | Lie on your back, arms and legs loose. ; Close your eyes. ; Breathe slowly and rest. | P

sneckturn | Look left and right | stretches | neckturn | 1 | 2.3 | 60s | | shoulders,back,chest,triceps,biceps,calm | Stand or sit tall. ; Turn your head slowly to one side, stay for 2 breaths. ; Then the other side. |
sneckside | Ear to shoulder | stretches | neckside | 1 | 2.3 | 30s | 2 | shoulders,back,triceps,biceps,forearms,calm | Stand or sit tall. ; Bring one ear to your shoulder. ; Rest your hand on your head, do not pull. |
sarm | Arm across your chest | stretches | armcross | 1 | 2.3 | 30s | 2 | shoulders,back,triceps,chest,hiit | Bring one arm across your chest. ; Hold it with the other arm. ; Keep your shoulder down. |
schest | Open your chest | stretches | chesthold | 1 | 2.3 | 60s | | chest,biceps,shoulders,forearms,hiit,calm | Join your hands behind you. ; Bring your shoulders back. ; Lift your chest and breathe. |
sside | Side stretch | stretches | sidehold | 1 | 2.3 | 30s | 2 | abs,back,chest,cardio,calm | Stand with your feet apart. ; Lift one arm over your head. ; Lean to the other side. |
stwist | Sitting twist | stretches | sittwist | 1 | 2.3 | 30s | 2 | abs,lowback,back | Sit tall with crossed legs. ; Put one hand on the other knee. ; Turn slowly and look behind you. | PJ
sknees | Knees to your chest | stretches | kneehug | 1 | 2.3 | 60s | | lowback,glutes,abs,back,calm | Lie on your back. ; Pull both knees to your chest. ; Breathe and let your back sink. | P
slunge | Low lunge | stretches | lowlunge | 1 | 2.3 | 30s | 2 | legs,glutes,lowback,cardio,hiit | One knee on the floor, one foot in front. ; Push your hips forward. ; You feel it in front of your hip. | J
shamstring | Back of your legs | stretches | legback | 1 | 2.3 | 30s | 2 | legs,glutes,lowback,calves,cardio,hiit,calm | One foot in front, that leg straight. ; Push your hips back, back straight. ; Hands on your leg, not on the knee. |
sthigh | Front of your legs | stretches | thighhold | 1 | 2.3 | 30s | 2 | legs,glutes,cardio,hiit | Hold a wall with one hand. ; Pull one heel to your bottom. ; Keep your knees together. | J
scalf | Calf stretch at the wall | stretches | calfwall | 1 | 2.3 | 30s | 2 | calves,legs,cardio,hiit,forearms | Hands on a wall, one leg far behind. ; Press the back heel down. ; Lean to the wall. |
swrist | Wrist stretch | stretches | wristhold | 1 | 2.3 | 30s | 2 | forearms,biceps,triceps | One arm straight ahead. ; Pull the fingers back softly. ; Change hands. |
sreach | Reach for the sky | stretches | ymountain | 1 | 2.3 | 30s | | shoulders,back,abs,calm | Join your fingers over your head. ; Turn your palms up. ; Grow long and breathe. |
striceps | Back of your arm | stretches | armback | 1 | 2.3 | 30s | 2 | triceps,shoulders | One hand behind your head, elbow up. ; Hold the elbow with the other hand. ; Pull it softly to your head. |
shang | Hang down | stretches | fold | 1 | 2.3 | 30s | | legs,lowback,back | Stand with soft knees. ; Bend forward and let your arms hang. ; Come up slowly, bone by bone. | PH
ssitside | Sitting side stretch | stretches | seatside | 1 | 2.3 | 30s | 2 | abs,back | Sit tall with crossed legs. ; One hand on the floor, the other arm over your head. ; Lean and breathe. |

ptoetap | Lying toe taps | pilates | toetap | 1 | 1.8 | 10 | | | Lie on your back, knees up. ; Touch the floor with one foot. ; Come back, change legs. | P
psideleg | Lying side leg lift | pilates | sidelift | 1 | 1.8 | 10 | 2 | | Lie on your side, legs long. ; Lift the top leg. ; Lower it slowly. |
pswim | Swimming on the floor | pilates | swimming | 1 | 1.8 | 20s | | | Lie on your stomach, arms forward. ; Lift one arm and the other leg. ; Change quickly, like swimming. | P
pspine | Sitting reach | pilates | spinereach | 1 | 1.8 | 8 | | | Sit tall, legs a little apart. ; Breathe out and reach forward. ; Come back up, bone by bone. | J
phundred | The hundred | pilates | hundred | 2 | 1.8 | 30s | | | Lie down, lift your legs and shoulders. ; Move your arms up and down, small and fast. ; Breathe in for 5, out for 5. | PH
psingle | One leg pull | pilates | legpullin | 2 | 1.8 | 12 | | | Lie down and lift your shoulders. ; Pull one knee in, the other leg long. ; Change legs slowly. | P
prollup | Roll up | pilates | rollup | 2 | 1.8 | 6 | | | Lie flat, arms behind your head. ; Roll up slowly and reach for your feet. ; Roll down bone by bone. | PJ
pplank | Plank with leg lift | pilates | plankleg | 3 | 1.8 | 8 | | | Start in a push-up position. ; Lift one straight leg. ; Lower it, change legs. | PJH
pbridge | Shoulder bridge | pilates | ybridge | 1 | 1.8 | 8 | | | Lie on your back, knees bent. ; Lift your hips, bone by bone. ; Come down the same way. | P
pscissor | Scissors | pilates | scissor | 2 | 1.8 | 12 | | | Lie on your back, both legs up. ; Lower one leg, keep the other one up. ; Change legs slowly. | P
pswan | Swan | pilates | ycobra | 1 | 1.8 | 8 | | | Lie on your stomach, hands by your chest. ; Lift your chest, neck long. ; Lower slowly. | P
pmermaid | Mermaid | pilates | seatside | 1 | 1.8 | 6 | 2 | | Sit tall with folded legs. ; Reach one arm over your head. ; Lean to the side and come back. |
pcircle | One leg circles | pilates | legcircle | 1 | 1.8 | 8 | 2 | | Lie on your back, one leg up. ; Draw small circles in the air. ; Keep your hips still. | P
pteaser | Teaser | pilates | teaser | 3 | 1.8 | 6 | | | Lie flat, arms behind your head. ; Lift your legs and chest to a V. ; Roll down slowly. | PJH
pkneel | Kneeling reach | pilates | birddog | 1 | 1.8 | 10 | | | Start on hands and knees. ; Reach one arm and the other leg out. ; Keep your belly in, change sides. |

bone | Stand on one leg | balance | oneleg | 1 | 2.3 | 30s | 2 | | Stand near a wall. ; Lift one knee. ; Look at one point and hold. |
btoes | Stand on your toes | balance | toestand | 1 | 2.3 | 20s | | | Stand tall near a wall. ; Lift both heels, arms wide. ; Hold, then come down slowly. |
bline | Heel to toe walk | balance | linewalk | 1 | 2.3 | 40s | | | Walk on a straight line. ; Put your heel in front of your toes. ; Look ahead, not down. |
bside | One leg to the side | balance | sideleghold | 1 | 2.3 | 20s | 2 | | Stand tall near a wall. ; Lift one leg to the side. ; Hold it still. |
baround | Toe taps around you | balance | taparound | 2 | 2.3 | 30s | 2 | | Stand on one leg. ; Touch the floor in front, to the side and behind. ; Keep your hips still. | P
breach | One leg reach | balance | onelegreach | 2 | 2.3 | 15s | 2 | | Stand on one leg. ; Lean forward, the other leg goes back. ; Make one long line and hold. | PJ
bkneehug | Hold your knee | balance | kneehold | 1 | 2.3 | 20s | 2 | | Stand near a wall. ; Pull one knee up with both hands. ; Stand tall and hold. |
bfront | One leg in front | balance | legfront | 1 | 2.3 | 20s | 2 | | Stand tall near a wall. ; Lift one straight leg to the front. ; Hold it still. |
bbehind | One leg behind | balance | legbehind | 1 | 2.3 | 20s | 2 | | Stand tall near a wall. ; Lift one straight leg behind you. ; Hold it still. |
blook | One leg, look around | balance | oneleglook | 2 | 2.3 | 20s | 2 | | Stand on one leg near a wall. ; Turn your head slowly left. ; Then slowly right. |
btoewalk | Slow toe walk | balance | toewalk | 1 | 2.3 | 40s | | | Rise up on your toes. ; Walk slowly in a line. ; Look ahead, not down. |
bbackwalk | Walk backwards | balance | backwalk | 2 | 2.3 | 40s | | | Clear the floor behind you. ; Step back, toe to heel. ; Slow and tall, a wall beside you. | P
bhighstep | Slow high steps | balance | slowmarch | 1 | 2.8 | 40s | | | Lift one knee high. ; Wait for 2 seconds. ; Put it down softly, change legs. |
bfourhold | Two point hold | balance | birddoghold | 1 | 2.3 | 20s | 2 | | Start on hands and knees. ; Reach one arm and the other leg out. ; Hold still and breathe. |
btree | Tree with moving arms | balance | ytree | 2 | 2.3 | 30s | 2 | | Stand in tree pose near a wall. ; Move your arms up and down slowly. ; Look at one point. |

wmarch | March on the spot | warmup | march | 1 | 3.5 | 60s | | all | Stand tall. ; Lift your knees one by one. ; Swing your arms. |
wshoulders | Shoulder rolls | warmup | shoulderroll | 1 | 2.8 | 60s | | shoulders,back,chest,biceps,triceps,forearms,abs,calm | Lift your shoulders to your ears. ; Roll them back and down. ; Go slowly, breathe. |
warms | Big arm circles | warmup | armcircle | 1 | 2.8 | 60s | | shoulders,back,chest,biceps,triceps,forearms,cardio,hiit,calm | Arms out to the sides. ; Make circles, small and then big. ; Change direction halfway. |
wturn | Turn left and right | warmup | bodyturn | 1 | 2.8 | 60s | | abs,back,chest,lowback,shoulders,calm | Stand with your feet apart. ; Turn your chest to one side. ; Then the other side, hips still. | J
wwall | Wall push | warmup | wallpush | 1 | 2.8 | 60s | | chest,triceps,shoulders,biceps,forearms | Hands on a wall. ; Bend your elbows a little. ; Push away, slowly. |
whips | Hip circles | warmup | hipcircle | 1 | 2.8 | 60s | | legs,glutes,lowback,abs,cardio,hiit,calm | Hands on your hips. ; Make big circles with your hips. ; Change direction halfway. |
wlegs | Leg swings | warmup | legswing | 1 | 2.8 | 30s | 2 | legs,glutes,calves,lowback,cardio,hiit,calm | Hold a wall if you need it. ; Swing one leg to the front and back. ; Keep your body tall. |
wsquat | Small squats | warmup | halfsquat | 1 | 2.8 | 60s | | legs,glutes,calves,hiit | Feet as wide as your shoulders. ; Go down only half way. ; Stand tall again. | J
wheels | Heel to your bottom | warmup | heelkick | 1 | 2.8 | 60s | | legs,calves,cardio,hiit | Stand tall. ; Bring one heel to your bottom. ; Change legs, no jumps. | J
wside | Side steps | warmup | sidesteps | 1 | 2.8 | 60s | | legs,glutes,cardio,hiit | Step to one side. ; Bring the other foot to it. ; Go back the other way. |
wpunch | Easy punches | warmup | softpunch | 1 | 2.8 | 60s | | shoulders,chest,abs,cardio,hiit | Fists at your chin. ; Punch forward, slow and loose. ; Change arms. |
wreach | Reach up | warmup | sidestretch | 1 | 2.8 | 60s | | back,abs,shoulders,calm | Feet apart, arms up. ; Lean softly to one side. ; Then to the other side. |
wtoes | Up on your toes | warmup | calf | 1 | 2.8 | 60s | | calves,legs,cardio | Stand tall near a wall. ; Rise up on your toes. ; Come down slowly. |
whug | Open and hug | warmup | openhug | 1 | 2.8 | 60s | | chest,back,shoulders,biceps,triceps | Open your arms wide. ; Hug yourself. ; Change the arm on top. |
wbend | Soft bends | warmup | hinge | 1 | 2.8 | 60s | | lowback,glutes,legs | Stand with soft knees. ; Push your hips back, back straight. ; Stand tall again. |
cslow | Slow march | cooldown | slowmarch | 1 | 2.8 | 60s | | all | March slowly on the spot. ; Let your arms hang. ; Breathe deeply till your heart is calm. |
`;
export const CALM_MOVES = CALM_TABLE.trim().split('\n').filter(Boolean).map((line) => {
  const [id, name, group, anim, level, met, amount, both, suits, steps, avoid = ''] = line.split('|').map((x) => x.trim());
  return { id, name, equip: 'none', group, parts: [group], pattern: group, anim, level: Number(level), met: Number(met), mode: amount.endsWith('s') ? 'time' : 'reps', amount: parseInt(amount, 10), both: both === '2', suits: suits.split(','), steps: steps.split(' ; '), avoid: [...avoid].map((c) => NOT_FOR[c]) };
});

// Body parts of the first exercises.
export const PARTS_OF = {
  squat: 'legs,glutes', chairsquat: 'legs,glutes', splitsquat: 'legs,glutes', jumpsquat: 'legs,calves', calfraise: 'calves', bridge: 'glutes,lowback', goodmorning: 'lowback,glutes', wallpushup: 'chest,triceps', pushup: 'chest,triceps', superman: 'lowback,back', birddog: 'lowback,abs', standinghug: 'back,shoulders', plank: 'abs,shoulders', crunch: 'abs', legraise: 'abs', standingknee: 'abs,legs', dips: 'triceps,chest', highknees: 'legs,abs', jacks: 'legs,shoulders', climbers: 'abs,shoulders', burpee: 'legs,chest',
  dbgoblet: 'legs,glutes', dblunge: 'legs,glutes', dbdeadlift: 'glutes,lowback', dbfloorpress: 'chest,triceps', dbpress: 'shoulders,triceps', dbraise: 'shoulders', dbrow: 'back,biceps', dbcurl: 'biceps', dbtriceps: 'triceps', dbmarch: 'abs,legs', dbthruster: 'legs,shoulders',
  bandsquat: 'legs,glutes', banddeadlift: 'glutes,lowback', bandpress: 'chest,triceps', bandshoulder: 'shoulders,triceps', bandrow: 'back,biceps', bandapart: 'back,shoulders', bandcurl: 'biceps', bandmarch: 'abs,legs',
  kbgoblet: 'legs,glutes', kbdeadlift: 'glutes,lowback', kbswing: 'glutes,lowback', kbpress: 'shoulders,triceps', kbfloorpress: 'chest,triceps', kbrow: 'back,biceps', kbcurl: 'biceps', kbmarch: 'abs,forearms',
};
