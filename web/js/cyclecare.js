// Food for the period, for cravings and for moods. Every text follows the sources at the bottom of the Period page.
// `foods` are [food id, why]. Foods that break the person's diet, allergies or wishes are never shown.

const IRON = 'Iron, which you lose with blood';

// What fits the time of the month.
export const PHASE_CARE = {
  Period: {
    title: 'Good food for these days',
    foods: [['palaksabzi', `${IRON}. Add lemon.`], ['masoordal', 'Iron and protein'], ['kalachanachaat', 'Iron, with lemon in it'], ['orange', 'Vitamin C helps your body take in iron'], ['khichdi', 'Soft and easy to eat'], ['muttoncurry', 'The body takes iron from meat easily']],
    tip: 'Drink water through the day. Have tea or coffee 1 hour away from meals, because it blocks iron.',
  },
  'After ovulation': {
    title: 'Good food before your period',
    foods: [['curd', 'Calcium'], ['daliyaveg', 'Slow energy that stays longer'], ['roastedchana', 'A small snack when you feel hungry'], ['ragimilk', 'Slow energy and calcium'], ['bajraroti', 'Whole grain']],
    tip: 'More hunger in these days is normal. Small meals more often, and less salt and sugar, can help.',
  },
  'Before ovulation': {
    title: 'Good food after your period',
    foods: [['palaksabzi', 'Iron, to fill up what you lost. Add lemon.'], ['rajmacurry', 'Iron and protein'], ['guava', 'Vitamin C helps your body take in iron'], ['soyabhurji', 'A lot of protein'], ['curd', 'Calcium and protein']],
    tip: 'You need no special food in these days. Normal healthy meals are enough.',
  },
};
PHASE_CARE['Around ovulation'] = { ...PHASE_CARE['Before ovulation'], title: 'Good food for these days' };
PHASE_CARE.Late = { ...PHASE_CARE['After ovulation'], tip: 'Food cannot bring a late period. Stress, travel, illness and eating too little can all delay it.' };

// `ease` are the buttons for it: comfort (calm.js) or a game (play.js).
export const BODY_CARE = {
  Cramps: { icon: '😣', title: 'Let us ease the cramps', ease: ['warm', 'yoga', 'breathe'], foods: [['haldimilk', 'Warm and gentle'], ['gingerwater', 'Small studies say ginger may ease cramps'], ['khichdi', 'Warm and easy to eat']],
    tip: 'Paracetamol or ibuprofen can help too. No ibuprofen with asthma, or with stomach, kidney or liver problems.', doctor: 'See a doctor if the pain stops your normal day, or gets worse than before.' },
  'Back pain': { icon: '🧎‍♀️', title: 'Care for your back', ease: ['warm', 'yoga'], foods: [['haldimilk', 'Warm and gentle'], ['gingerwater', 'Small studies say ginger may ease period pain']],
    tip: 'A soft back massage and a warm bath help more than food.' },
  Tired: { icon: '🥱', title: 'Slow is fine today', ease: ['rain', 'jump'], foods: [['masoordal', 'Iron and protein'], ['kalachanachaat', 'Iron, with lemon in it'], ['banana', 'Quick energy'], ['boiledegg', 'Protein']],
    tip: 'Do not skip meals, and sleep a little earlier.', doctor: 'Tired every month, or pale and out of breath? Ask a doctor for a blood test for iron.' },
  Bloated: { icon: '🎈', title: 'Let us make your belly light', ease: ['yoga', 'warm'], foods: [['moongdalbowl', 'A light dal'], ['curd', 'Light, with calcium'], ['papaya', 'A lot of water and some fibre']],
    tip: 'Less salt, namkeen and papad today. Salt holds water in the body.' },
  Headache: { icon: '🤕', title: 'Water and quiet for your head', ease: ['breathe', 'rain'], foods: [['coconutwater', 'Water for your body'], ['banana', 'Easy when you missed a meal'], ['khichdi', 'A light, full meal']],
    tip: 'Drink a glass of water now, and make the room a little darker.', doctor: 'See a doctor if a strong headache comes with every period.' },
  Acne: { icon: '🧴', title: 'Pimples come and go', foods: [['guava', 'Fruit with a lot of fibre'], ['salad', 'Fills you without sugar'], ['moongdalbowl', 'Raises sugar slowly']],
    tip: 'Fewer sweet drinks and less maida may help. Do not press them.' },
  'Heavy bleeding': { icon: '🩸', title: 'Take extra care today', ease: ['warm', 'rain'], foods: [['palaksabzi', `${IRON}. Add lemon.`], ['rajmacurry', 'Iron and protein'], ['amla', 'Vitamin C helps your body take in iron'], ['muttoncurry', 'The body takes iron from meat easily']],
    tip: 'Drink enough water and rest.', doctor: 'See a doctor if a pad is full in 1 to 2 hours, if you pass big clots, or if it lasts more than 8 days. Food cannot fix this.' },
};

export const MOOD_CARE = {
  Happy: { icon: '😊', title: 'So good to see that', foods: [['soyabhurji', 'A lot of protein'], ['sproutschaat', 'Fresh, with protein']], tip: 'Enjoy it. A good day for a workout you like.' },
  'Mood swings': { icon: '🎭', title: 'Every mood is okay here', ease: ['breathe', 'feed'], foods: [['daliyaveg', 'Slow energy that stays longer'], ['curd', 'Calcium'], ['roastedchana', 'A small snack between meals']],
    tip: 'Small meals more often keep your energy steady. Less tea, coffee and sugar can also help.' },
  Sad: { icon: '😔', title: 'A soft day for you', ease: ['jump', 'rain'], foods: [['khichdi', 'Warm, simple comfort food'], ['hotcocoa', 'A warm hug in a cup'], ['banana', 'Easy when you do not feel like cooking'], ['milkwalnut', 'Warm and filling']],
    tip: 'Talk to someone you like, or walk outside for 10 minutes.', doctor: 'Very sad before every period? Tell a doctor, there is treatment. To talk to someone now, call Tele-MANAS on 14416. It is free, day and night.' },
  Angry: { icon: '😤', title: 'Let it out', ease: ['breathe', 'feed'], foods: [['popcorn', 'Something to crunch'], ['coconutwater', 'Cool and light'], ['guava', 'Something to bite']],
    tip: 'Hunger makes it worse, so eat on time.' },
  Worried: { icon: '😟', title: 'One slow breath first', ease: ['breathe', 'rain'], foods: [['oatsmasala', 'Slow energy that stays longer'], ['haldimilk', 'Warm, without caffeine']],
    tip: 'Drink less tea and coffee today.' },
  'Cannot sleep': { icon: '🌙', title: 'Get cosy for the night', ease: ['rain', 'breathe'], foods: [['haldimilk', 'Warm, without caffeine'], ['banana', 'Light, if you are hungry at night']],
    tip: 'No tea or coffee in the evening. Go to bed at the same time every day.' },
};

// Yummy things for a craving. The small ones come first, and each can take the place of the snack.
const ENJOY = 'Put it on a nice plate, sit down and enjoy it slowly.';
export const CRAVE_CARE = {
  Sweet: { icon: '🍬', title: 'Something sweet? Yes!', foods: [['warmapple', 'Warm, like apple pie'], ['tilladdu', 'Sweet and nutty'], ['makhanakheer', 'Creamy and light'], ['almonddates', 'Sweet in two bites'], ['banana', 'Sweet and filling']], tip: ENJOY },
  Chocolate: { icon: '🍫', title: 'Chocolate is allowed', foods: [['hotcocoa', 'A warm hug in a cup'], ['chocbanana', 'Dipped in dark chocolate'], ['darkchocolate', 'Let it melt slowly']], tip: 'Keep the packet in another room, and take only what is on your plate.' },
  Chatpata: { icon: '🌶️', title: 'Chatpata, the way you like it', foods: [['corncup', 'Hot, sour and a little sweet'], ['tawachaat', 'Crispy, with lemon and masala'], ['kalachanachaat', 'Chatpata, with iron'], ['bhelpuri', 'Make it at home with more onion and tomato']], tip: 'If spicy food upsets your belly today, use more lemon and less chilli.' },
  Salty: { icon: '🥨', title: 'Something to crunch', foods: [['popcorn', 'A big bowl, few calories'], ['makhana', 'Crunchy and light'], ['roastedchana', 'Crunchy, with protein']], tip: 'Use jeera, pepper and lemon for taste, and only a little salt.' },
  'Junk food': { icon: '🍕', title: 'Junk food, made lighter', foods: [['rotipizza', 'A real pizza, on a roti'], ['tawafries', 'Crispy, with little oil'], ['momos', 'Steamed, not fried'], ['vegnoodles', 'A full bowl, half of the noodles'], ['besanchilla', 'Crisp, with protein']], tip: ENJOY },
  Cold: { icon: '🧊', title: 'Cool and fresh', foods: [['icecup', 'Small cup, big smile'], ['jaljeera', 'Cool and chatpata'], ['watermelon', 'Sweet and full of water'], ['coconutwater', 'Cool and light'], ['nimbupani', 'Fresh, make it with less sugar']], tip: 'Have these in place of cold drinks from the shop. They have a lot of sugar.' },
  Chai: { icon: '☕', title: 'A warm cup for you', foods: [['adrakchai', 'Adrak, with a little gud'], ['haldimilk', 'Warm, without caffeine'], ['gingerwater', 'Warm, with the taste of adrak']], tip: 'One or two cups are fine. More can make sleep and mood worse before a period.' },
  'Hungry all day': { icon: '🍽️', title: 'Hungry? Then eat', foods: [['boiledegg', 'Protein keeps you full'], ['corncup', 'Warm and filling'], ['daliyaveg', 'Slow energy that stays longer'], ['peanuts', 'Filling, with protein'], ['curd', 'Light, with protein']], tip: 'More hunger just before a period is normal. Eat a small meal every 3 to 4 hours.' },
};

export const CYCLE_SOURCES = [
  ['Normal gap, heavy bleeding and when to see a doctor', "US Office on Women's Health", 'https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle'],
  ['What to eat in your period', 'Cleveland Clinic', 'https://health.clevelandclinic.org/what-should-you-eat-when-youre-on-your-period'],
  ['Food, sleep and exercise before a period', 'American College of Obstetricians and Gynecologists', 'https://www.med.upenn.edu/womenswellness/assets/user-content/documents/faq057.pdf'],
  ['Period pain', 'NHS', 'https://www.nhs.uk/symptoms/period-pain/'],
  ['Heat for period pain: small studies (PubMed)', 'Jo and Lee, Sci Rep, 2018', 'https://doi.org/10.1038/s41598-018-34303-z'],
  ['Yoga, stretching and other exercise for period pain: may help, more studies are needed (PubMed)', 'Armour et al., Cochrane, 2019', 'https://doi.org/10.1002/14651858.CD004142.pub4'],
  ['Slow breathing for stress and mood (PubMed)', 'Fincham et al., Sci Rep, 2023', 'https://doi.org/10.1038/s41598-022-27247-y'],
  ['Ginger for period pain: small studies, not strong proof yet (PubMed)', 'Moshfeghinia et al., J Integr Complement Med, 2024', 'https://doi.org/10.1089/jicm.2023.0799'],
  ['Food supplements for period pain: no strong proof (PubMed)', 'Pattanittum et al., Cochrane, 2016', 'https://doi.org/10.1002/14651858.CD002124.pub2'],
  ['Hunger and cravings before a period', 'The Conversation', 'https://theconversation.com/ack-i-need-chocolate-the-science-of-pms-food-cravings-116341'],
  ['Iron, and what helps the body take it in', 'US National Institutes of Health', 'https://ods.od.nih.gov/factsheets/Iron-HealthProfessional/'],
  ['Tele-MANAS, free help for the mind, 14416', 'Government of India', 'https://pib.gov.in/PressReleasePage.aspx?PRID=1866498'],
];
