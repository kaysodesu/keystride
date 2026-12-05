/* Static content: practice passages, word lists and the step-by-step course. */
window.KS_DATA = (function () {
  // Reading levels, roughly matching US school grades.
  const LEVELS = [
    { id: 'k2', name: 'Early reader', grades: 'Grades K–2' },
    { id: 'g35', name: 'Elementary', grades: 'Grades 3–5' },
    { id: 'g68', name: 'Middle school', grades: 'Grades 6–8' },
    { id: 'g912', name: 'High school', grades: 'Grades 9–12' },
    { id: 'adult', name: 'College & adult', grades: 'College+' },
  ];

  const PASSAGES = [
    // Early reader: short sentences, one- and two-syllable words
    { id: 'k2a', level: 'k2', title: 'The red kite',
      text: 'Tom has a red kite. He runs up the hill. The wind is strong. Up, up goes the kite! It flies over the trees. Tom holds the string tight. His dog barks at the kite. What a fun day!' },
    { id: 'k2b', level: 'k2', title: 'My cat Pip',
      text: 'I have a cat named Pip. Pip is small and gray. She likes to nap in the sun. She plays with a ball of yarn. At night, Pip sleeps on my bed. I love my cat.' },
    { id: 'k2c', level: 'k2', title: 'A rainy day',
      text: 'It is a rainy day. We put on our boots. We jump in a big puddle. Splash! Mom gets wet too. She laughs with us. Then we go in and drink warm milk.' },

    // Elementary
    { id: 'g35a', level: 'g35', title: 'The lost map',
      text: 'Maya found an old map tucked inside a library book. It showed a path from the school garden to a crooked oak tree near the creek. After class, she and her best friend followed the trail. Under the tree, they found a tin box filled with marbles, a note, and a photo of students from fifty years ago.' },
    { id: 'g35b', level: 'g35', title: 'How bees help',
      text: 'Bees do more than make honey. When a bee visits a flower, tiny grains of pollen stick to its fuzzy body. As it flies to the next flower, some of that pollen rubs off. This helps plants grow fruit and seeds. Without bees, we would have far fewer apples, berries, and pumpkins.' },
    { id: 'g35c', level: 'g35', title: 'The science fair',
      text: 'Leo wanted to know which paper airplane would fly the farthest. He folded five different planes and tested each one ten times in the gym. He measured every flight and wrote the results in a chart. The winner surprised him. The simplest plane flew the longest distance.' },

    // Middle school
    { id: 'g68a', level: 'g68', title: 'The water cycle',
      text: 'Water is constantly moving between the ground and the sky. Heat from the sun causes water in oceans and lakes to evaporate, turning into vapor that rises into the atmosphere. As the vapor cools, it condenses into clouds. Eventually the droplets become heavy enough to fall as rain or snow, returning water to the earth to begin the cycle again.' },
    { id: 'g68b', level: 'g68', title: 'Building a robot',
      text: "Our robotics team had six weeks to design a machine that could sort colored blocks automatically. The first prototype kept dropping pieces, so we redesigned the gripper with rubber bands for extra friction. By competition day, the robot could sort twenty blocks in under a minute. We learned that mistakes are often the best teachers in engineering." },
    { id: 'g68c', level: 'g68', title: 'Ancient messages',
      text: "Long before phones and email, people found clever ways to send messages over long distances. Some groups used drums whose beats could carry news for miles. Others relied on smoke signals or mirrors that flashed sunlight. Each system needed careful planning and a shared code that everyone understood." },

    // High school
    { id: 'g912a', level: 'g912', title: 'The printing press',
      text: "When Johannes Gutenberg introduced movable type in the fifteenth century, he changed the way knowledge spread across Europe. Books that once took months to copy by hand could suddenly be printed in large numbers. Literacy increased, and scientific ideas circulated more rapidly. Ordinary citizens gained access to arguments that had once been reserved for scholars." },
    { id: 'g912b', level: 'g912', title: 'Photosynthesis',
      text: "Photosynthesis is the process plants use to turn light into chemical energy. Inside their leaves, a green pigment called chlorophyll absorbs sunlight. That energy splits water molecules and releases oxygen into the air. The plant then combines carbon dioxide and water to build glucose, a sugar that fuels its growth and, indirectly, nearly every food chain on Earth." },
    { id: 'g912c', level: 'g912', title: 'Persuasive writing',
      text: "Effective persuasive writing balances logic, credibility, and emotion. A strong argument presents clear evidence and anticipates the other side's objections. Instead of dismissing those objections, a careful writer responds to them respectfully. Readers tend to trust writers who admit that an issue is complicated more than those who insist that only one view is reasonable." },

    // College & adult
    { id: 'adulta', level: 'adult', title: 'Cognitive load',
      text: 'Cognitive load theory suggests that working memory has a limited capacity, and that instructional materials should be designed to minimize unnecessary mental effort. When learners must simultaneously decipher confusing layouts, irrelevant information, and complex content, comprehension deteriorates. Consequently, effective instruction sequences material deliberately, introducing foundational concepts before integrating them into sophisticated, interdependent systems.' },
    { id: 'adultb', level: 'adult', title: 'Market equilibrium',
      text: 'In a competitive market, equilibrium occurs where the quantity consumers are willing to purchase equals the quantity producers are willing to supply. Disruptions, such as technological innovation or regulatory intervention, shift these curves and establish a new equilibrium price. Economists analyze such adjustments to anticipate how consumers, manufacturers, and governments will respond to changing conditions.' },
    { id: 'adultc', level: 'adult', title: 'Quarterly report',
      text: "Revenue increased 12.5% to $48,300 during the third quarter, while operating expenses declined from $21,950 to $19,400. The engineering department shipped seven releases, resolved 236 support tickets, and reduced average response time to 2.4 hours. Management's priority for the upcoming quarter: sustaining 99.9% availability while expanding into two additional regions." },
  ];

  /** Estimated US school grade (Flesch–Kincaid). Returns a number, or null for very short text. */
  function gradeLevel(text) {
    const words = String(text).match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
    if (words.length < 12) return null;
    const sentences = Math.max(1, (String(text).match(/[.!?]+(\s|$)/g) || []).length);
    const syllables = words.reduce((n, w) => n + countSyllables(w), 0);
    return 0.39 * (words.length / sentences) + 11.8 * (syllables / words.length) - 15.59;
  }
  function countSyllables(word) {
    let w = word.toLowerCase().replace(/'s$/, '');
    if (w.length <= 3) return 1;
    w = w.replace(/(?:[^laeiouy]es|[^laeiouy]ed|[^laeiouy]e)$/, '').replace(/^y/, '');
    const groups = w.match(/[aeiouy]{1,2}/g);
    return Math.max(1, groups ? groups.length : 1);
  }
  /** Maps a grade estimate to one of LEVELS. */
  function levelForGrade(g) {
    if (g == null) return null;
    if (g < 3) return LEVELS[0];
    if (g < 6) return LEVELS[1];
    if (g < 9) return LEVELS[2];
    if (g < 13) return LEVELS[3];
    return LEVELS[4];
  }

  const COMMON_WORDS = ('the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is was are been has had were said each tell does set three air play small end put home read hand port large spell add land here must big high such follow act why ask men change went light kind off need house picture try again animal point mother world near build self earth father head stand own page should country found answer school grow study still learn plant cover food sun four between state keep eye never last let thought city tree cross farm hard start might story saw far sea draw left late run while press close night real life few north open seem together next white children begin got walk example ease paper group always music those both mark often letter until mile river car feet care second book carry took science eat room friend began idea fish mountain stop once base hear horse cut sure watch color face wood main enough plain girl usual young ready above ever red list though feel talk bird soon body dog family direct pose leave song measure door product black short numeral class wind question happen complete ship area half rock order fire south problem piece told knew pass since top whole king space heard best hour better true during hundred five remember step early hold west ground interest reach fast verb sing listen six table travel less morning ten simple several vowel toward war lay against pattern slow center love person money serve appear road map rain rule govern pull cold notice voice unit power town fine certain fly fall lead cry dark machine note wait plan figure star box noun field rest correct able pound done beauty drive stood contain front teach week final gave green oh quick develop ocean warm free minute strong special mind behind clear tail produce fact street inch multiply nothing course stay wheel full force blue object decide surface deep moon island foot system busy test record boat common gold possible plane stead dry wonder laugh thousand ago ran check game shape equate miss brought heat snow tire bring yes distant fill east paint language among').split(' ');

  // Course: each lesson has illustrated steps, then a drill typed with the guide keyboard.
  // step.keys  = keys highlighted in the diagram
  // step.demo  = characters the transparent hands act out, one after another
  const LESSONS = [
    {
      id: 'l1', title: 'Posture & the home row', blurb: 'Where your hands live.',
      steps: [
        { title: 'Sit up and relax', text: 'Sit with your feet flat, back straight and screen at eye level. Keep your wrists slightly raised so they float above the desk — never rest them on the keyboard while typing. Elbows should be bent at roughly a right angle.', keys: [] },
        { title: 'Find the bumps on F and J', text: 'Feel the small raised bumps on the <kbd>F</kbd> and <kbd>J</kbd> keys. Your left and right index fingers rest here. Whenever you get lost, find the bumps without looking.', keys: ['f', 'j'], demo: ['f', 'j'] },
        { title: 'Rest all eight fingers', text: 'Left hand: pinky on <kbd>A</kbd>, ring on <kbd>S</kbd>, middle on <kbd>D</kbd>, index on <kbd>F</kbd>. Right hand: index on <kbd>J</kbd>, middle on <kbd>K</kbd>, ring on <kbd>L</kbd>, pinky on <kbd>;</kbd>. This is the <b>home row</b>.', keys: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'], demo: ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'] },
        { title: 'Thumbs on the space bar', text: 'Let your thumbs hover over the space bar. Tap it with whichever thumb feels natural — most people use the right one. Each finger presses its key and then returns home.', keys: ['Space'], demo: [' ', ' '] },
        { title: 'Colors show which finger', text: 'Throughout the course, each key is tinted with the color of the finger that presses it. When you practice, the next key lights up and the transparent hand shows the finger reaching for it.', keys: [], zonesLegend: true },
      ],
      drill: 'asdf jkl; asdf jkl; fdsa ;lkj ff jj dd kk ss ll aa ;; fj dk sl a; fj dk sl a;',
    },
    {
      id: 'l2', title: 'Home row words', blurb: 'Real words without leaving home.',
      steps: [
        { title: 'Words from eight keys', text: 'You can already type real words! Keep every finger on its home key and only move the one finger that is needed.', keys: ['a', 's', 'd', 'f', 'j', 'k', 'l'], demo: ['f', 'a', 'l', 'l'] },
        { title: 'Press, then return', text: 'Tap each key lightly with the pad of your finger, then let it spring back to its home position. Try typing <b>dad</b>, <b>sad</b> and <b>ask</b> — watch which fingers move.', keys: ['d', 'a', 's', 'k'], demo: ['a', 's', 'k'] },
      ],
      drill: 'sad dad lad fad all fall add ask asks flask salad lass alas dads falls a sad lad asks dad',
    },
    {
      id: 'l3', title: 'G and H', blurb: 'Index fingers stretch inward.',
      steps: [
        { title: 'Left index reaches to G', text: 'Slide your left index finger one key to the right, from <kbd>F</kbd> to <kbd>G</kbd>. The other fingers stay anchored.', keys: ['g'], demo: ['f', 'g', 'f', 'g'] },
        { title: 'Right index reaches to H', text: 'Slide your right index finger one key to the left, from <kbd>J</kbd> to <kbd>H</kbd>. Then return to J.', keys: ['h'], demo: ['j', 'h', 'j', 'h'] },
      ],
      drill: 'fgf jhj gag had has gash half hall glad flash shall dash hash lag gal flag a glad dad has a flag',
    },
    {
      id: 'l4', title: 'Top row — left hand', blurb: 'Q W E R T',
      steps: [
        { title: 'Middle finger up to E', text: 'Reach your left middle finger up and slightly left from <kbd>D</kbd> to <kbd>E</kbd>. E is the most common letter in English, so this reach matters!', keys: ['e'], demo: ['d', 'e', 'd', 'e'] },
        { title: 'Index finger covers R and T', text: 'Your left index finger reaches up from <kbd>F</kbd> to <kbd>R</kbd>, and up-and-right to <kbd>T</kbd>.', keys: ['r', 't'], demo: ['r', 'f', 't', 'f'] },
        { title: 'Ring to W, pinky to Q', text: 'The ring finger reaches from <kbd>S</kbd> to <kbd>W</kbd> and the pinky from <kbd>A</kbd> to <kbd>Q</kbd>.', keys: ['w', 'q'], demo: ['w', 's', 'q', 'a'] },
      ],
      drill: 'ded frf ftf sws aqa tree were dart free tear stew wade great fresh steer request water a great tree was there',
    },
    {
      id: 'l5', title: 'Top row — right hand', blurb: 'Y U I O P',
      steps: [
        { title: 'Index finger covers U and Y', text: 'Your right index finger reaches up from <kbd>J</kbd> to <kbd>U</kbd>, and up-and-left to <kbd>Y</kbd>.', keys: ['u', 'y'], demo: ['u', 'j', 'y', 'j'] },
        { title: 'Middle to I, ring to O', text: 'The middle finger reaches from <kbd>K</kbd> to <kbd>I</kbd> and the ring finger from <kbd>L</kbd> to <kbd>O</kbd>.', keys: ['i', 'o'], demo: ['i', 'k', 'o', 'l'] },
        { title: 'Pinky to P', text: 'The right pinky reaches from <kbd>;</kbd> up to <kbd>P</kbd>.', keys: ['p'], demo: ['p', ';', 'p'] },
      ],
      drill: 'juj jyj kik lol ;p; you your pour hoop july quilt joy pipe youth equip yes it is your turn to type',
    },
    {
      id: 'l6', title: 'Bottom row', blurb: 'Z X C V B N M , . /',
      steps: [
        { title: 'Curl down to the bottom row', text: 'Bottom-row keys are reached by curling your fingers down and slightly right. Left hand: pinky <kbd>Z</kbd>, ring <kbd>X</kbd>, middle <kbd>C</kbd>, index <kbd>V</kbd> and <kbd>B</kbd>.', keys: ['z', 'x', 'c', 'v', 'b'], demo: ['z', 'x', 'c', 'v', 'b'] },
        { title: 'Right hand bottom row', text: 'Right hand: index <kbd>N</kbd> and <kbd>M</kbd>, middle <kbd>,</kbd>, ring <kbd>.</kbd>, pinky <kbd>/</kbd>.', keys: ['n', 'm', ',', '.', '/'], demo: ['n', 'm', ',', '.', '/'] },
      ],
      drill: 'aza sxs dcd fvf fbf jnj jmj k,k l.l ;/; vex buzz calm zinc mix next bomb, van. cab, box, can. zebras move north.',
    },
    {
      id: 'l7', title: 'Shift & capitals', blurb: 'Use the opposite hand.',
      steps: [
        { title: 'Opposite hand holds Shift', text: 'To type a capital letter, hold <kbd>Shift</kbd> with the pinky of the <b>other</b> hand. For a capital <b>A</b> (left hand), hold the right Shift.', keys: ['ShiftR', 'a'], demo: ['A'] },
        { title: 'Right-hand capitals', text: 'For a capital <b>J</b> (right hand), hold the left Shift with your left pinky, then press J.', keys: ['ShiftL', 'j'], demo: ['J'] },
        { title: 'Punctuation uses Shift too', text: 'Symbols on the top half of a key — like <kbd>:</kbd> <kbd>"</kbd> <kbd>?</kbd> — need Shift as well. A question mark is Shift + <kbd>/</kbd>.', keys: ['ShiftL', '/'], demo: ['?', '"'] },
      ],
      drill: 'Alice and Bob met Dana. Jake asked Kate, "Is it Lima or Oslo?" Hello, World. Yes! Go Team.',
    },
    {
      id: 'l8', title: 'Numbers & symbols', blurb: 'The top of the keyboard.',
      steps: [
        { title: 'Numbers are reached from the top row', text: 'Each finger reaches two rows up from home. Left: pinky <kbd>1</kbd>, ring <kbd>2</kbd>, middle <kbd>3</kbd>, index <kbd>4</kbd> <kbd>5</kbd>.', keys: ['1', '2', '3', '4', '5'], demo: ['1', '2', '3', '4', '5'] },
        { title: 'Right-hand numbers', text: 'Right: index <kbd>6</kbd> <kbd>7</kbd>, middle <kbd>8</kbd>, ring <kbd>9</kbd>, pinky <kbd>0</kbd>.', keys: ['6', '7', '8', '9', '0'], demo: ['6', '7', '8', '9', '0'] },
        { title: 'Common symbols', text: '<kbd>$</kbd> is Shift + 4, <kbd>%</kbd> is Shift + 5 and <kbd>:</kbd> is Shift + ;. Take it slowly — accuracy first.', keys: ['4', '5'], demo: ['$', '%', ':'] },
      ],
      drill: '12 34 56 78 90 10 20 30 2026 10:45 $19.99 50% 3 cats and 7 dogs; call 555 0142 at 9:30.',
    },
    {
      id: 'l9', title: 'Putting it together', blurb: 'Full sentences with rhythm.',
      steps: [
        { title: 'Eyes on the screen', text: 'Try not to look at your hands. Glance at the guide keyboard on screen instead — it shows you exactly which finger to use.', keys: [] },
        { title: 'Steady rhythm beats bursts', text: 'Type at an even pace, like a metronome. Slow down on tricky words rather than rushing and making mistakes. Speed grows naturally once your accuracy is above 95%.', keys: [], demo: ['t', 'h', 'e', ' '] },
      ],
      drill: 'Practice a little every day. Keep your eyes on the screen, trust your fingers, and the speed will come.',
    },
  ];

  return { LEVELS, PASSAGES, COMMON_WORDS, LESSONS, gradeLevel, levelForGrade };
})();
