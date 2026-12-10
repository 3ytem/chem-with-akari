/* History review content, written only from the class notes (Units 1–3).
   Same format as data.js. Markup: **bold** *italic* {name} = player's name.
   Question types: mc (o = options, a = index), free (accept = typed answers, for years),
   blank (___ in q, fuzzy word match), open (keys = keyword groups; else self-grade against model). */
window.HISTORY_TOPICS = [
/* ================= UNIT 1 ================= */
{
  id: 'medtrade', emoji: '🌶️', hue: 28, unit: 'Unit 1 · Trade networks',
  title: 'Medieval Trade Networks',
  blurb: 'The Indian Ocean network, the spice trade, Malacca, Ming China and the Trans-Saharan trade.',
  lesson: [
    { title: 'Unit 1 themes', mood: 'neutral',
      say: "Unit one is all about trade. Keep three themes in your head the whole time: regional and global trade networks, cross-cultural interactions, and the social, economic and political impacts of trade. Almost every answer connects back to one of those.",
      board: `<p class="big">Three themes to keep in mind</p>
        <ul class="rules"><li><b>Regional and global trade networks</b></li>
        <li><b>Cross-cultural interactions</b></li>
        <li><b>Social, economic and political impacts</b> of trade</li></ul>
        <p class="note">Two eras: the <b>Medieval Era</b> (Indian Ocean network) and the <b>First Global Era</b> (BEIC, Columbian exchange, Trans-Atlantic slave trade).</p>` },
    { title: 'The spice trade', mood: 'thinking',
      say: "In the Medieval Era the Indian Ocean trade network was huge, and spices like pepper were highly valued. Indians had a monopoly on pepper. Places like Venice and England wanted that monopoly for themselves, and ended up going to India to get it. Merchants were even inspected to make sure nobody mixed in fake peppercorns.",
      board: `<ul class="rules"><li>Spices like <b>pepper</b> were highly valued.</li>
        <li><b>Indians had a monopoly</b> on it.</li>
        <li><b>Venice</b> and <b>England</b> wanted the monopoly and ended up going to India to get it.</li>
        <li>Merchants were <b>inspected</b> so nobody mixed in fake peppercorn.</li></ul>` },
    { title: 'Malacca', mood: 'neutral',
      say: "Malacca was a crossroads for many people, mainly controlled by Muslim merchants. Officials called shabandars greeted traders and showed them where to stay, putting them in communities with people of the same culture. Taxes were low, which let Malacca thrive as a trading center.",
      board: `<ul class="rules"><li>Mainly controlled by <b>Muslim merchants</b>.</li>
        <li>A <b>crossroads</b> for many people.</li>
        <li><b>Shabandars</b> greeted people and showed them where they were staying.</li>
        <li>Visitors were put in <b>communities with the same people and culture</b>.</li>
        <li><b>Low taxes</b> let it thrive as a trading center.</li></ul>` },
    { title: 'Ming China', mood: 'proud',
      say: "Ming China thrived in the medieval era. They made nautical inventions like the rudder and the compass, which helped their ships. They sent out treasure voyages under Zhang He to project power and influence. And they traded tea and porcelain to Britain in exchange for silver.",
      board: `<ul class="rules"><li><b>Ming dynasty</b> sent out <b>treasure voyages</b> under <b>Zhang He</b> to project power and influence.</li>
        <li>Nautical inventions: the <b>rudder</b> and the <b>compass</b>.</li>
        <li>Traded <b>tea and porcelain</b> to Britain in exchange for <b>silver</b>.</li></ul>
        <p class="note">Your notes spell him Zhang He. You'll often see it written <b>Zheng He</b>.</p>` },
    { title: 'The Trans-Saharan network', mood: 'happy',
      say: "The Trans-Saharan trade network ran through the Sahara in West Africa. It was rich in natural resources like gold and salt, and it was part of the larger Indian Ocean network. Mansa Musa made a pilgrimage to Mecca with thousands of camels carrying gold bars. He destabilized economies, but his pilgrimage proved the scale of the network.",
      board: `<ul class="rules"><li>Trade network in <b>West Africa</b>, across the <b>Sahara</b>.</li>
        <li>Rich in <b>gold and salt</b>.</li>
        <li>Part of the larger <b>Indian Ocean trade network</b>.</li></ul>
        <div class="two-col"><div><h4>Mansa Musa</h4><p>Pilgrimage to <b>Mecca</b> with thousands of camels carrying <b>gold bars</b>, showing his wealth.</p></div>
        <div><h4>The impact</h4><p>He <b>destabilized economies</b>, but the pilgrimage <b>proved the scale</b> of the network.</p></div></div>` },
  ],
  qs: [
    { t: 'mc', q: 'Which of these is one of the three themes of Unit 1?',
      o: ['Centralization of power', 'Cross-cultural interactions', 'Freedom of thought', 'The Mandate of Heaven'], a: 1,
      hint: "Unit 1 is about trade. Which option is about different cultures meeting?",
      exp: "Unit 1's themes are **regional and global trade networks**, **cross-cultural interactions**, and the **social, economic and political impacts** of trade. Centralization of power is a Unit 2 theme." },
    { t: 'mc', q: 'In the medieval spice trade, who had a monopoly on pepper?',
      o: ['Venice', 'England', 'Indians', 'The Ming dynasty'], a: 2,
      hint: "Venice and England wanted the monopoly. Who already had it?",
      exp: "**Indians** had the monopoly on pepper. Venice and England wanted it, and ended up going to India to get it." },
    { t: 'mc', q: 'Why were merchants in the spice trade inspected?',
      o: ['To collect taxes for Malacca', 'To make sure they weren\'t mixing in fake peppercorn', 'To check for diseases', 'To count their silver'], a: 1,
      hint: "Pepper was valuable. What kind of cheating would buyers worry about?",
      exp: "They were inspected to make sure they **weren't mixing in fake peppercorn**. Pepper was that valuable." },
    { t: 'mc', q: 'Who mainly controlled Malacca?',
      o: ['Portuguese sailors', 'Muslim merchants', 'The British East India Company', 'Venetian bankers'], a: 1,
      hint: "Think of the merchants who ran trade at this Indian Ocean crossroads.",
      exp: "Malacca was **mainly controlled by Muslim merchants**, and it was a crossroads for many people." },
    { t: 'blank', q: 'In Malacca, officials called ___ greeted traders and showed them where they were staying.',
      blanks: [{ accept: ['shabandar', 'shahbandar'], show: 'shabandars' }],
      hint: "It starts with \"sha…\".",
      exp: "**Shabandars** greeted people and put them in communities with people of the same culture." },
    { t: 'mc', q: 'What allowed Malacca to thrive as a trading center?',
      o: ['A huge army', 'Low taxes', 'A monopoly on silver', 'Its gunpowder weapons'], a: 1,
      hint: "Traders like to keep more of their money.",
      exp: "**Taxes were low**, which allowed Malacca to thrive as a trading center." },
    { t: 'mc', q: 'Why did the Ming dynasty send out treasure voyages under Zhang He?',
      o: ['To find a new route to the Americas', 'To project power and influence', 'To escape the Mongols', 'To buy pepper from Venice'], a: 1,
      hint: "The voyages were a show, more than a shopping trip.",
      exp: "The treasure voyages were sent out **to project power and influence**." },
    { t: 'mc', q: 'Which nautical inventions helped Ming China\'s ships?',
      o: ['The cannon and the musket', 'The rudder and the compass', 'The printing press and the telescope', 'The steam engine and the anchor'], a: 1,
      hint: "One helps you steer, the other tells you which way is north.",
      exp: "Ming China made inventions like the **rudder** and the **compass**, which helped their ships." },
    { t: 'mc', q: 'What did China trade to Britain, and what did it get back?',
      o: ['Silk for gold', 'Tea and porcelain for silver', 'Pepper for textiles', 'Silver for tea'], a: 1,
      hint: "China wanted a metal in return.",
      exp: "China traded **tea and porcelain** to Britain in exchange for **silver**." },
    { t: 'mc', q: 'The Trans-Saharan trade network was rich in which natural resources?',
      o: ['Pepper and cinnamon', 'Gold and salt', 'Silver and tea', 'Sugar and tobacco'], a: 1,
      hint: "Mansa Musa carried one of them on his pilgrimage.",
      exp: "The Trans-Saharan network was rich in **gold and salt**." },
    { t: 'blank', q: '___ made a pilgrimage to Mecca with thousands of camels carrying gold bars.',
      blanks: [{ accept: ['mansa musa', 'musa', 'mansa'], show: 'Mansa Musa' }],
      hint: "His title was Mansa.",
      exp: "**Mansa Musa**. His pilgrimage showed his wealth and proved the scale of the Trans-Saharan network." },
    { t: 'open', q: 'What were the effects of Mansa Musa\'s pilgrimage to Mecca?',
      keys: [['destabiliz', 'econom', 'inflation', 'value'], ['scale', 'size', 'power', 'wealth', 'rich', 'proved', 'showed']],
      model: "Mansa Musa traveled to Mecca with thousands of camels carrying gold bars, which showed his wealth. He destabilized economies along the way, but the pilgrimage proved the scale of the Trans-Saharan trade network.",
      hint: "One effect was bad for economies. The other showed something about the trade network.",
      exp: "He **destabilized economies**, but his pilgrimage **proved the scale** of the Trans-Saharan network and showed his wealth." },
  ]
},
{
  id: 'globalera', emoji: '🌍', hue: 205, unit: 'Unit 1 · Trade networks',
  title: 'The First Global Era',
  blurb: 'The BEIC, the Columbian exchange, the Trans-Atlantic slave trade and the triangle trade.',
  lesson: [
    { title: 'The British East India Company', mood: 'thinking',
      say: "The BEIC started in 1600. It was a collection of merchants who bought and shared stock in the company. They bought textiles and resold them to Europe for profit. They built factories in existing trade cities and ports, and set up the presidencies of Madras, Bombay and Calcutta, each with its own military. That's how they conquered a lot of India.",
      board: `<div class="tl"><span><b>1600</b>The BEIC starts</span></div>
        <ul class="rules"><li>A collection of <b>merchants who bought and shared stock</b> in the company.</li>
        <li>Bought <b>textiles</b> and resold them to Europe for profit.</li>
        <li>Built <b>factories</b> in pre-existing trade cities or ports.</li>
        <li>Built the presidencies of <b>Madras, Bombay and Calcutta</b>, each with <b>its own military</b>.</li>
        <li>That let them <b>conquer a lot of India</b>.</li></ul>` },
    { title: 'The Columbian exchange', mood: 'neutral',
      say: "The Columbian exchange was the meeting of Europe with the Americas. They exchanged goods, diseases and people. Europe's population rose from the new food, while the Americas' population declined from disease.",
      board: `<p class="big">Europe ⇄ the Americas</p>
        <div class="ex"><span>goods</span><span>diseases</span><span>people</span></div>
        <div class="two-col"><div><h4>Europe</h4><p>Population <b>rose</b> from the new food.</p></div>
        <div><h4>The Americas</h4><p>Population <b>declined</b> from disease.</p></div></div>` },
    { title: 'Why the Trans-Atlantic slave trade began', mood: 'sigh',
      say: "Europeans didn't have much power in the medieval era but wanted it. They reached the Americas trying to get around the middlemen they had to go through for goods. Most Native Americans died, and Europeans needed a new labor force for their crops. They chose Africans because a slave trade already existed and Africans were resistant to European diseases.",
      board: `<ol class="rules"><li>Europeans had little power in the medieval era, but <b>wanted it</b>.</li>
        <li>They "discovered" the Americas trying to <b>get around the middlemen</b>.</li>
        <li><b>Most Native Americans died</b>, so they needed a <b>new labor force</b>.</li>
        <li>They chose <b>Africans</b>: a slave trade <b>already existed</b>, and Africans were <b>resistant to European diseases</b>.</li></ol>` },
    { title: 'The triangle trade', mood: 'thinking',
      say: "The triangle trade linked Europe, Africa and the New World. Europeans sold goods to Africans in exchange for enslaved people, who were shipped to the Americas to work on cash crops. The raw goods went to Europe to be processed into finished goods, which were sent to Africa. The crops, like sugar, tobacco, molasses, cacao and coffee, needed hard labor and grew in tropical climates.",
      board: `<div class="road"><span>Europe</span><em>finished goods →</em><span>Africa</span><em>enslaved people →</em><span>Americas</span><em>raw goods →</em><span>Europe</span></div>
        <p>Cash crops: <b>molasses, tobacco, sugar, wood, cacao, coffee</b> and <b>silver</b>. They needed <b>hard labor</b> and grew in <b>tropical climates</b>.</p>
        <p class="note">Europeans controlled the New World and sold these crops for <b>huge profit</b>, because they had nothing else to sell at the time.</p>` },
    { title: 'Old slavery vs the new system', mood: 'sigh',
      say: "In the old system, people were enslaved because of war, religion or to repay a debt, and they could move up and become valued members of society. In the new Atlantic system they were treated as property, taken purely for labor, and couldn't really move up. The scale and brutality were bigger. Many died on the voyage across the Atlantic, and the New World wasn't any better.",
      board: `<div class="two-col"><div><h4>Old system</h4><ul class="rules"><li>Taken because of <b>war, religion or to repay a debt</b>.</li><li>Could <b>move up</b> and become valued members of society.</li></ul></div>
        <div><h4>Trans-Atlantic system</h4><ul class="rules"><li>Treated as <b>property</b>, not members of society.</li><li>Taken <b>purely for labor</b>; couldn't really move up.</li><li><b>Bigger scale and brutality</b>.</li><li>Many died on the <b>voyage across the Atlantic</b>.</li></ul></div></div>` },
    { title: 'Impact on the Americas', mood: 'neutral',
      say: "For Indigenous people, the first global era was devastating. Their population declined, Europeans took their land, and they were forced to work in silver mines and on plantations.",
      board: `<h4>Indigenous populations</h4>
        <ul class="rules"><li>Their <b>population declined</b> during the first global era.</li>
        <li>Their <b>land was taken</b> by Europeans.</li>
        <li>Forced to work in <b>silver mines</b> and on <b>plantations</b>.</li></ul>` },
  ],
  qs: [
    { t: 'free', q: 'In what year did the British East India Company (BEIC) start?', ph: 'Year',
      accept: ['1600'], show: '1600',
      hint: "A nice round year at the start of a century.",
      exp: "The BEIC started in **1600**." },
    { t: 'mc', q: 'What was the BEIC?',
      o: ['A navy owned by the king', 'A collection of merchants who bought and shared stock in the company', 'A group of Muslim merchants in Malacca', 'A Spanish trading guild'], a: 1,
      hint: "Think stock and shareholders.",
      exp: "The BEIC was a **collection of merchants who bought and shared stock** in the company." },
    { t: 'mc', q: 'How did the BEIC make its profit?',
      o: ['Selling pepper to China', 'Buying textiles and reselling them to Europe', 'Mining silver in India', 'Taxing Malacca'], a: 1,
      hint: "Cloth was the product.",
      exp: "They **bought textiles** and **resold them to Europe** for profit." },
    { t: 'mc', q: 'Which were the three BEIC presidencies?',
      o: ['Delhi, Goa and Malacca', 'Madras, Bombay and Calcutta', 'Venice, Florence and Genoa', 'Bursa, Rhodes and Hungary'], a: 1,
      hint: "All three are cities in India.",
      exp: "The BEIC built the presidencies of **Madras, Bombay and Calcutta**. Each had its own military, which let them conquer a lot of India." },
    { t: 'mc', q: 'What let the BEIC conquer a lot of India?',
      o: ['Each presidency had its own military', 'The Mughal emperor gave them India', 'They had a monopoly on pepper', 'The Columbian exchange'], a: 0,
      hint: "What did each presidency have?",
      exp: "Each presidency **had its own military**, which allowed them to conquer a lot of India." },
    { t: 'mc', q: 'What happened to populations during the Columbian exchange?',
      o: ['Both rose', 'Europe\'s rose from new food, the Americas\' declined from disease', 'Europe\'s declined from disease, the Americas\' rose', 'Both declined'], a: 1,
      hint: "One side gained new foods. The other side was hit by new diseases.",
      exp: "**Europe's population rose** from the new food, while **the Americas' population declined** from disease." },
    { t: 'mc', q: 'Why did Europeans first sail to the Americas, according to the notes?',
      o: ['To spread the Renaissance', 'To get around the middlemen they had to go through to get goods', 'To escape the Black Death', 'To find enslaved workers'], a: 1,
      hint: "They were tired of paying someone in between.",
      exp: "They \"discovered\" the Americas in an effort to **circumvent the middlemen** they had to go through to get goods." },
    { t: 'open', q: 'Why did Europeans choose Africans as a labor force for the Americas?',
      keys: [['already', 'existing', 'existed', 'slave trade'], ['resist', 'immun', 'disease']],
      model: "Most Native Americans had died, so Europeans needed a new labor force. They chose Africans because there was already a slave trade, and Africans were resistant to European diseases.",
      hint: "There are two reasons: one about a trade that was already there, one about sickness.",
      exp: "There was **already a slave trade**, and Africans were **resistant to European diseases**. Most Native Americans had died, so Europeans needed new labor." },
    { t: 'mc', q: 'In the triangle trade, what went from the Americas to Europe?',
      o: ['Enslaved people', 'Finished goods', 'Raw goods from cash crops', 'Textiles from India'], a: 2,
      hint: "Europe processed them into something else.",
      exp: "**Raw goods** from the cash crops went to Europe, where they were processed into **finished goods** to be sent to Africa." },
    { t: 'mc', q: 'Which of these was NOT one of the cash crops in the notes?',
      o: ['Sugar', 'Tobacco', 'Pepper', 'Cacao'], a: 2,
      hint: "One of these came from the Indian Ocean spice trade instead.",
      exp: "The cash crops were **molasses, tobacco, sugar, wood, cacao, coffee** and **silver**. **Pepper** belongs to the Indian Ocean spice trade." },
    { t: 'mc', q: 'Why did the cash crops require enslaved labor?',
      o: ['They required hard labor and grew in tropical climates', 'Europeans didn\'t know how to farm', 'The Church required it', 'They had to be shipped to India'], a: 0,
      hint: "Think about the work and the climate.",
      exp: "The crops **required hard labor** and **grew in tropical climates**." },
    { t: 'mc', q: 'How was the Trans-Atlantic slave trade different from the older system of slavery?',
      o: ['People could move up and become valued members of society', 'People were taken because of war, religion or debt', 'Enslaved people were treated as property and couldn\'t really move up', 'It was smaller and less brutal'], a: 2,
      hint: "Two of the options describe the OLD system.",
      exp: "In the new system enslaved people were **treated as property**, taken purely for labor, and **couldn't really move up**. The scale and brutality were bigger. In the old system, people were taken because of war, religion or debt and could become valued members of society." },
    { t: 'open', q: 'How were Indigenous populations affected by the global trade networks?',
      keys: [['declin', 'died', 'death', 'disease', 'population'], ['land', 'mine', 'silver', 'plantation', 'forced', 'labor', 'work']],
      model: "Their population declined during the first global era, their land was taken by Europeans, and they were forced to work in silver mines and on plantations.",
      hint: "Think population, land, and work.",
      exp: "Their **population declined**, their **land was taken** by Europeans, and they were **forced to work in silver mines and on plantations**." },
  ]
},
{
  id: 'palmares', emoji: '⚔️', hue: 140, unit: 'Unit 1 · Trade networks',
  title: 'Palmares',
  blurb: 'A community of escaped enslaved people in Brazil, its leaders, and its fight against the Portuguese.',
  lesson: [
    { title: 'What Palmares was', mood: 'proud',
      say: "Palmares was a community made up mostly of escaped enslaved people from western and central Africa, in Brazil. They were recreating an African community. Their religion mixed Catholicism with Indigenous and African religions. Smaller communities called quilombos worked together.",
      board: `<ul class="rules"><li>A <b>community</b>, predominantly <b>escaped enslaved peoples</b> from <b>western and central Africa</b>.</li>
        <li>They were <b>recreating an African community in Brazil</b>.</li>
        <li><b>Quilombos</b> worked together.</li>
        <li>Religion: a mix of <b>Catholicism, Indigenous and African religions</b>.</li></ul>` },
    { title: 'Trade and the military', mood: 'thinking',
      say: "Palmares traded palm oil, butter, sugar cane and cassava for guns and textiles, and it traded with the colonial Portuguese. That trade was clandestine, meaning secret. It also had a military organization, raided surrounding villages, and used guerrilla warfare against the Portuguese.",
      board: `<div class="two-col"><div><h4>Trade</h4><p>Traded <b>palm oil, butter, sugar cane and cassava</b> for <b>guns and textiles</b>.</p><p>Traded with the <b>colonial Portuguese</b>: <b>clandestine</b> (secret) mercantile trade.</p></div>
        <div><h4>Military</h4><p>A <b>military organization</b>.</p><p><b>Raids</b> into surrounding villages.</p><p><b>Guerrilla warfare</b> tactics against the Portuguese.</p></div></div>` },
    { title: 'Leaders and the fall', mood: 'sigh',
      say: "The leaders were Ganga Zumba, Zumbi and Camoanga. In 1678 the Portuguese made peace with Ganga Zumba, but then he was killed. Zumbi became leader and rejected the treaty. In 1694 the Portuguese captured the capital after a long siege. Zumbi was killed on November 20th, 1695, but rebels kept fighting into the 1700s. In 1703 Camoanga was killed. The people scattered into new quilombos and were never united again.",
      board: `<div class="tl">
        <span><b>1678</b>Peace made with <b>Ganga Zumba</b>, then he is killed</span>
        <span><b>after</b><b>Zumbi</b> becomes leader and <b>rejects the treaty</b></span>
        <span><b>1694</b>Portuguese capture the capital after a <b>long siege</b></span>
        <span><b>Nov 20, 1695</b>Zumbi is killed; rebels fight on into the 1700s</span>
        <span><b>1703</b>New leader <b>Camoanga</b> is killed; Portuguese forces stay</span></div>
        <p class="note">Resistance continued, but people <b>scattered into new quilombos</b>, so they were <b>never united again</b>.</p>` },
  ],
  qs: [
    { t: 'mc', q: 'Who made up most of the community of Palmares?',
      o: ['Portuguese settlers', 'Escaped enslaved peoples from western and central Africa', 'Native Americans from the Caribbean', 'Muslim merchants'], a: 1,
      hint: "They had escaped from somewhere.",
      exp: "Palmares was predominantly **escaped enslaved peoples from western and central Africa**." },
    { t: 'mc', q: 'What did Palmares trade for guns and textiles?',
      o: ['Gold and salt', 'Palm oil, butter, sugar cane and cassava', 'Tea and porcelain', 'Pepper'], a: 1,
      hint: "The name Palmares is a clue for one of them.",
      exp: "They traded **palm oil, butter, sugar cane and cassava** for **guns and textiles**." },
    { t: 'blank', q: 'Palmares traded with the colonial ___, even though they later fought them.',
      blanks: [{ accept: ['portuguese', 'portugal'], show: 'Portuguese' }],
      hint: "The colonial power in Brazil.",
      exp: "They traded with the **colonial Portuguese**. It was a clandestine (secret) trade." },
    { t: 'mc', q: 'What does "clandestine" mercantile trade mean?',
      o: ['Trade done in secret', 'Trade controlled by the Church', 'Trade with no taxes', 'Trade only in gold'], a: 0,
      hint: "Clandestine means hidden.",
      exp: "Clandestine means **secret**: Palmares traded secretly with the colonial Portuguese." },
    { t: 'mc', q: 'What tactics did Palmares use against the Portuguese?',
      o: ['Naval blockades', 'Guerrilla warfare', 'Gunpowder sieges', 'Treaties only'], a: 1,
      hint: "Small groups, surprise attacks.",
      exp: "Palmares used **guerrilla warfare** tactics against the Portuguese, and raided surrounding villages." },
    { t: 'mc', q: 'Palmares\' religion was a mix of which traditions?',
      o: ['Islam and Buddhism', 'Catholicism, Indigenous and African religions', 'Protestantism and Judaism', 'Confucianism and Catholicism'], a: 1,
      hint: "Three groups met in Brazil: Europeans, Indigenous people and Africans.",
      exp: "A mix of **Catholicism, Indigenous and African religions**, as they recreated an African community in Brazil." },
    { t: 'blank', q: 'Smaller communities of escaped people, called ___, worked together.',
      blanks: [{ accept: ['quilombo'], show: 'quilombos' }],
      hint: "It starts with \"qui…\".",
      exp: "**Quilombos** worked together. After 1703 the people scattered into new quilombos." },
    { t: 'free', q: 'In what year did the Portuguese make peace with Ganga Zumba?', ph: 'Year',
      accept: ['1678'], show: '1678',
      hint: "The late 1670s.",
      exp: "**1678**: the Portuguese made peace with Ganga Zumba, but then he was killed." },
    { t: 'mc', q: 'What did Zumbi do when he became leader?',
      o: ['Signed a new treaty', 'Rejected the treaty', 'Moved Palmares to Africa', 'Converted to Catholicism'], a: 1,
      hint: "He didn't accept Ganga Zumba's peace.",
      exp: "Zumbi became the new leader and **rejected the treaty**." },
    { t: 'free', q: 'In what year did the Portuguese capture the capital of Palmares after a long siege?', ph: 'Year',
      accept: ['1694'], show: '1694',
      hint: "One year before Zumbi was killed.",
      exp: "**1694**: the Portuguese captured the capital after a long siege." },
    { t: 'mc', q: 'What happened on November 20, 1695?',
      o: ['Ganga Zumba made peace', 'Zumbi was killed', 'Camoanga was killed', 'Palmares was founded'], a: 1,
      hint: "The rebels kept fighting into the 1700s after this.",
      exp: "On **November 20, 1695**, **Zumbi was killed**, but the rebels continued to fight into the 1700s." },
    { t: 'open', q: 'What happened to the people of Palmares after Camoanga was killed in 1703?',
      keys: [['scatter', 'spread', 'split', 'new quilombo', 'quilombos'], ['never united', 'not united', 'never again', 'divided', 'apart', 'continued', 'resist']],
      model: "Portuguese forces stayed in the area. Resistance continued, but the people scattered into new quilombos, so they were never united again.",
      hint: "Did they stay together?",
      exp: "Resistance continued, but the people **scattered into new quilombos**, so they were **never united again**." },
  ]
},
/* ================= UNIT 2 ================= */
{
  id: 'ottoman', emoji: '🕌', hue: 350, unit: 'Unit 2 · Gunpowder empires',
  title: 'The Ottoman Empire',
  blurb: 'Osman, Mehmet and 1453, Suleiman the Magnificent, the millet system and the devshirme.',
  lesson: [
    { title: 'Unit 2 themes', mood: 'neutral',
      say: "Unit two is the gunpowder empires. The themes are centralization of power, and the demonstration and maintenance of power. For every ruler, ask: how did they take power, how did they show it off, and how did they keep it?",
      board: `<p class="big">Gunpowder empires</p>
        <ul class="rules"><li><b>Centralization of power</b></li><li><b>Demonstration and maintenance of power</b></li></ul>
        <p class="note">For each ruler ask: how did they <b>get</b> power, <b>show</b> it, and <b>keep</b> it?</p>` },
    { title: 'Osman and Mehmet', mood: 'proud',
      say: "Osman started the Ottoman Empire. Its economy ran on timber, textiles, barley, wheat, olives and cotton. The Ottomans conquered many states with gunpowder, and worried that rival tribes might rebel. On May 29th, 1453, Mehmet conquered Constantinople using gunpowder. He built a citadel to control the Bosphorus strait, and converted the Hagia Sophia into a mosque.",
      board: `<ul class="rules"><li><b>Osman</b> started the Ottoman Empire.</li>
        <li>Goods: <b>timber, textiles, barley, wheat, olives and cotton</b>.</li>
        <li>Conquered many states with <b>gunpowder</b>; worried that <b>rival tribes</b> would rebel.</li></ul>
        <div class="tl"><span><b>May 29, 1453</b><b>Mehmet</b> conquers <b>Constantinople</b></span></div>
        <ul class="rules"><li>Used <b>gunpowder</b> and cannons in the siege.</li>
        <li>Built a <b>citadel</b> to control the <b>Bosphorus strait</b>.</li>
        <li>Converted the <b>Hagia Sophia</b> into a <b>mosque</b>.</li></ul>` },
    { title: 'Suleiman the Magnificent', mood: 'happy',
      say: "Suleiman conquered Rhodes and Hungary and commissioned the Suleimaniye Mosque, whose grand, intricate design showed his power. He made laws called Kanuns to adapt to the empire's needs without violating Islamic law. He limited death penalties and blood libels against Jews, provided higher education, libraries, baths and hospitals, and kept local laws in place to appease newly conquered territories.",
      board: `<ul class="rules"><li>Conquered <b>Rhodes</b> and <b>Hungary</b>.</li>
        <li>Commissioned the <b>Suleimaniye Mosque</b>: grand, intricate designs that <b>showed his power and influence</b>.</li>
        <li>Made laws called <b>Kanuns</b> to adapt to the empire's needs <b>without violating Islamic law</b>.</li>
        <li>Protected Jews: <b>fewer death penalties</b> and limits on <b>blood libels</b>.</li>
        <li>Provided <b>higher education</b> and public places: <b>libraries, baths, hospitals</b>.</li>
        <li>Kept <b>local laws</b> in place to appease newly conquered territories.</li>
        <li>Developed government in <b>Bursa</b>.</li></ul>` },
    { title: 'Meritocracy and the millet system', mood: 'thinking',
      say: "The Ottomans had a meritocracy: some members of the upper class had been enslaved. They brought different cultures, like Jews and Christians, into government. Under the millet system, Christians and Jews could follow their own religion as long as they paid taxes and stayed loyal. They could have their own laws, government, hospitals and schools.",
      board: `<div class="two-col"><div><h4>Meritocracy</h4><p>Some members of the <b>upper class were formerly enslaved</b>. Different cultures like <b>Jews and Christians</b> were integrated into government.</p></div>
        <div><h4>Millet system</h4><p>Christians and Jews could <b>follow their own religion</b> as long as they <b>paid taxes</b> and <b>stayed loyal</b>. They had their <b>own laws, government, hospitals and schools</b>.</p></div></div>` },
    { title: 'The devshirme and the janissaries', mood: 'sigh',
      say: "In the devshirme, Christian boys from the Balkans were forcibly taken from their homes, converted to Islam and forced into servitude. It created loyal soldiers called janissaries. They were given higher education. Some became viziers and other government officials, and others became infantry.",
      board: `<ul class="rules"><li>Christian boys from the <b>Balkans</b> were <b>forcibly taken</b> from their homes and forced into servitude.</li>
        <li>They were <b>converted to Islam</b> to fight in the military.</li>
        <li>Created <b>loyal soldiers</b>: the <b>janissaries</b>.</li>
        <li>Given <b>higher education</b>. Some became <b>viziers</b> and other officials; others became <b>infantry</b>.</li></ul>` },
  ],
  qs: [
    { t: 'mc', q: 'Which two themes go with Unit 2 (gunpowder empires)?',
      o: ['Trade networks and cross-cultural interactions', 'Centralization of power, and demonstration and maintenance of power', 'Humanism and the Reformation', 'The Columbian exchange and disease'], a: 1,
      hint: "It's all about power.",
      exp: "Unit 2's themes are **centralization of power** and the **demonstration and maintenance of power**." },
    { t: 'blank', q: '___ started the Ottoman Empire.',
      blanks: [{ accept: ['osman'], show: 'Osman' }],
      hint: "The empire is named after him.",
      exp: "**Osman** started the Ottoman Empire. (Ottoman comes from Osman.)" },
    { t: 'free', q: 'In what year did Mehmet conquer Constantinople?', ph: 'Year',
      accept: ['1453'], show: 'May 29, 1453',
      hint: "The mid-1400s. Same decade as Gutenberg's printing press.",
      exp: "On **May 29, 1453**, Mehmet conquered Constantinople, using gunpowder during the siege." },
    { t: 'mc', q: 'What did Mehmet build to control the Bosphorus strait?',
      o: ['A canal', 'A citadel', 'A mosque', 'A lighthouse'], a: 1,
      hint: "A fortress.",
      exp: "Mehmet built a **citadel** to control the Bosphorus strait." },
    { t: 'mc', q: 'What did Mehmet do with the Hagia Sophia?',
      o: ['Tore it down', 'Converted it into a mosque', 'Turned it into a palace', 'Gave it to the Pope'], a: 1,
      hint: "The Ottomans were Muslim.",
      exp: "He went to the Hagia Sophia and **converted it into a mosque**." },
    { t: 'mc', q: 'What were the Kanuns?',
      o: ['Ottoman cannons', 'Laws Suleiman made to adapt to the empire\'s needs without violating Islamic law', 'Elite Ottoman soldiers', 'Religious communities of Jews and Christians'], a: 1,
      hint: "Sounds like \"cannons\", but it's about the law.",
      exp: "The **Kanuns** were laws Suleiman made to **adapt with the needs of the empire** without **violating Islamic law**." },
    { t: 'mc', q: 'Which places did Suleiman the Magnificent conquer?',
      o: ['Rhodes and Hungary', 'Granada and Castile', 'Mongolia and Tibet', 'Madras and Bombay'], a: 0,
      hint: "An island and a European kingdom.",
      exp: "Suleiman conquered **Rhodes** and **Hungary**." },
    { t: 'mc', q: 'How did the Suleimaniye Mosque help Suleiman?',
      o: ['It was a fortress against invaders', 'Its grand, intricate design showed his power and influence', 'It held the empire\'s treasury', 'It was where janissaries trained'], a: 1,
      hint: "Demonstration of power.",
      exp: "Its grand, intricate designs **showed his power and influence**: demonstration of power." },
    { t: 'mc', q: 'Why did Suleiman keep local laws in place?',
      o: ['To appease newly conquered territories', 'Because he had no laws of his own', 'Because the Pope required it', 'To punish rebels'], a: 0,
      hint: "Keeping new subjects happy.",
      exp: "He **kept the local laws in place to appease the newly conquered territories**: a way to maintain power." },
    { t: 'open', q: 'What was the millet system?',
      keys: [['christian', 'jew', 'religio'], ['tax', 'loyal']],
      model: "Under the millet system, different groups like Christians and Jews could follow their own religion as long as they paid taxes and stayed loyal to the empire. They could have their own laws, government, hospitals and schools.",
      hint: "Who did it apply to, and what did they have to do in return?",
      exp: "**Christians and Jews** could follow their own religion as long as they **paid taxes** and **stayed loyal**, and they could have their own laws, government, hospitals and schools." },
    { t: 'mc', q: 'What does it mean that the Ottomans had a meritocracy?',
      o: ['Only Muslims born in Constantinople could rule', 'People could rise by ability: some upper-class members were formerly enslaved', 'Power was inherited by the oldest son', 'Merchants ran the government'], a: 1,
      hint: "Merit means ability.",
      exp: "In the Ottoman meritocracy, **some members of the upper class were formerly enslaved**, and different cultures were integrated into government." },
    { t: 'mc', q: 'What was the devshirme?',
      o: ['A tax on Jews and Christians', 'Taking Christian boys from the Balkans, converting them to Islam and training them to serve', 'A mosque built by Suleiman', 'A law code'], a: 1,
      hint: "It created the janissaries.",
      exp: "In the **devshirme**, Christian boys from the Balkans were **forcibly taken**, **converted to Islam**, and forced into servitude as loyal soldiers and officials." },
    { t: 'blank', q: 'The devshirme created loyal soldiers called ___.',
      blanks: [{ accept: ['janissar', 'janisar', 'janissaries'], show: 'janissaries' }],
      hint: "It starts with \"jan…\".",
      exp: "**Janissaries**. Some got higher education and became viziers; others became infantry." },
  ]
},
{
  id: 'qing', emoji: '🐉', hue: 45, unit: 'Unit 2 · Gunpowder empires',
  title: 'Qing China',
  blurb: 'The Qing economy, Kangxi and Qianlong, tools for centralizing power, and the land-based mindset.',
  lesson: [
    { title: 'The Qing economy', mood: 'thinking',
      say: "China grew rice, medicinal herbs, cotton, salt and grain, and used the Grand Canal to ship goods from south to north. It was mostly a farming economy, so farmers needed markets: big regional markets, smaller regional markets and local markets. Merchants had a hierarchy too: local, urban, and long-distance traders.",
      board: `<ul class="rules"><li>Goods: <b>rice, medicinal herbs, cotton, salt and grain</b>.</li>
        <li>The <b>Grand Canal</b> shipped goods from the <b>south to the north</b>.</li></ul>
        <div class="two-col"><div><h4>Market hierarchy</h4><p>Big regional markets → smaller regional markets → local markets.</p></div>
        <div><h4>Merchant hierarchy</h4><p>Local merchants → urban merchants → long-distance trade.</p></div></div>` },
    { title: 'Money and remittance banks', mood: 'neutral',
      say: "The currency was bimetallic: copper coins for everyday use, silver for taxes or big trades. Remittance banks let you swap coins for a remittance slip, basically a check, and swap it back for coins in another town. Farmers sold grain, but needed silver for taxes, which forced them to go into towns.",
      board: `<div class="two-col"><div><h4>Bimetallic currency</h4><p><b>Copper</b> coins: everyday use.<br><b>Silver</b> coins: taxes and big trades.</p></div>
        <div><h4>Remittance banks</h4><p>Exchange coins for a <b>remittance slip</b> (basically a check), then exchange it back into coins in a different city or town.</p></div></div>
        <p class="note">Farmers sell grain, but need <b>silver to pay taxes</b>, so they have to go into towns.</p>` },
    { title: 'The Kangxi emperor', mood: 'proud',
      say: "The Kangxi emperor was from Manchuria and fought a rebellion for eight years. It made him stronger and he reunited China. He revived Chinese culture, recruited scholars, used the Mandate of Heaven to claim legitimacy, made Confucianism the state philosophy, and toured the empire.",
      board: `<ul class="rules"><li>From <b>Manchuria</b>; fought a rebellion for <b>8 years</b>.</li>
        <li>It made him stronger and he <b>reunited China</b>.</li>
        <li><b>Revived Chinese culture</b> and <b>recruited scholars</b> to his side.</li>
        <li>Used the <b>Mandate of Heaven</b> to claim legitimacy.</li>
        <li><b>Confucianism</b> as the state philosophy; went on <b>tours</b> throughout the empire.</li></ul>` },
    { title: 'The Qianlong emperor', mood: 'happy',
      say: "The Qianlong emperor expanded the empire, conquering places like Mongolia and Tibet. He marketed himself as a universal ruler and showed a different side to each group: a steppe prince to the Mongols, a scholar and patron of the arts to the Han Chinese, a bodhisattva to Tibetan Buddhists. He even brought Jesuit missionaries into his court. Under him China became a multi-ethnic state.",
      board: `<ul class="rules"><li>Conquered states like <b>Mongolia</b> and <b>Tibet</b>; expanded the empire.</li>
        <li>Marketed himself as the <b>"Universal ruler"</b>.</li>
        <li>Created a <b>multi-ethnic</b> Chinese state.</li>
        <li>Followed Kangxi's example and <b>toured all of China</b>.</li>
        <li>Incorporated <b>Jesuit missionaries</b> into his court.</li>
        <li>A <b>collector</b> and <b>patron of the arts</b>: old poems, artwork and artifacts from older dynasties.</li></ul>
        <table class="tbl"><tr><th>To…</th><th>He was a…</th></tr>
        <tr><td>Mongols</td><td>steppe prince / Mongol horseman</td></tr>
        <tr><td>Han Chinese</td><td>scholar and patron of the arts</td></tr>
        <tr><td>Tibetan Buddhists</td><td>bodhisattva (Buddhist god)</td></tr></table>` },
    { title: 'Qing tools for centralizing power', mood: 'thinking',
      say: "The Qing claimed the Ming had lost the Mandate of Heaven and they were the rightful successors. They ran a meritocracy with Confucian exams. You couldn't serve in your home province or the one next to it, so your loyalty went to the state. The secret palace memorial system let local governors write directly to the emperor. And both Kangxi and Qianlong went on the Southern Inspection Tours, shown in six scrolls.",
      board: `<ul class="rules"><li><b>Mandate of Heaven</b>: the Ming had lost it; the Qing were the rightful successors.</li>
        <li>Showed respect and that they <b>accepted Chinese ways</b>.</li>
        <li><b>Meritocracy</b>: pass <b>Confucian tests</b> to move up in government.</li>
        <li>Couldn't serve in your <b>own or an adjacent province</b>, so loyalty went to the <b>state</b>.</li>
        <li><b>Secret palace memorial system</b>: local governors talked <b>directly to the emperor</b> about local issues.</li>
        <li>Confucianism is a philosophy, so the Qing <b>accepted other religions</b>. Everyone felt part of China.</li>
        <li><b>Southern Inspection Tours</b> from Beijing to the south, shown in <b>6 scrolls</b>.</li></ul>` },
    { title: 'The land-based mindset', mood: 'neutral',
      say: "China shifted its focus and resources to land. Maritime trade was expensive, but China never fully abandoned trade with Europe. It increased its trade inland instead.",
      board: `<ul class="rules"><li>China wanted to <b>shift focus and resources to land</b>.</li>
        <li><b>Maritime trade was expensive</b> ($).</li>
        <li>China <b>never "abandoned"</b> Europe.</li>
        <li>China <b>increased its trade inland</b>.</li></ul>` },
  ],
  qs: [
    { t: 'mc', q: 'What was the Grand Canal used for?',
      o: ['Defending against the Mongols', 'Shipping goods from the south to the north', 'Treasure voyages to Africa', 'Trading with Britain'], a: 1,
      hint: "It moved goods inside China.",
      exp: "The **Grand Canal** shipped goods **from the south to the north**." },
    { t: 'mc', q: 'In the Qing bimetallic currency, what were silver coins mostly used for?',
      o: ['Everyday purchases', 'Taxes and big trades', 'Paying soldiers only', 'Trading with Malacca'], a: 1,
      hint: "Copper was for everyday use.",
      exp: "**Copper** coins were for everyday use; **silver** coins were mostly for **taxes or big trades**." },
    { t: 'mc', q: 'What did a remittance bank do?',
      o: ['Lent money to the emperor', 'Exchanged coins for a slip (like a check) you could exchange back into coins in another town', 'Minted copper coins', 'Collected taxes'], a: 1,
      hint: "Think of carrying a check instead of heavy coins.",
      exp: "You exchanged coins for a **remittance slip** (basically a check), then exchanged it **back into coins in a different city or town**." },
    { t: 'mc', q: 'Why did farmers have to go into towns?',
      o: ['To take the Confucian exams', 'They needed silver to pay their taxes', 'They were forced to work in mines', 'To join the army'], a: 1,
      hint: "Taxes were paid in a specific metal.",
      exp: "Farmers sold grain but **needed silver to pay their taxes**, which forced them into towns." },
    { t: 'mc', q: 'Where was the Kangxi emperor from?',
      o: ['Tibet', 'Manchuria', 'Mongolia', 'Beijing'], a: 1,
      hint: "The Qing were Manchu.",
      exp: "The Kangxi emperor was from **Manchuria**. He fought a rebellion for 8 years, which made him stronger, and he reunited China." },
    { t: 'free', q: 'For how many years did the Kangxi emperor fight a rebellion?', ph: 'Number of years',
      accept: ['8', 'eight'], show: '8 years',
      hint: "Less than ten.",
      exp: "He fought a rebellion for **8 years**. It made him stronger and he reunited China." },
    { t: 'blank', q: 'The Qing used the Mandate of ___ to claim legitimacy, saying the Ming had lost it.',
      blanks: [{ accept: ['heaven'], show: 'Heaven' }],
      hint: "Where does a ruler's right to rule come from?",
      exp: "The **Mandate of Heaven**. The Qing said the Ming had lost it and they were the rightful successors." },
    { t: 'mc', q: 'How did the Qianlong emperor present himself to different groups?',
      o: ['As a Confucian scholar to everyone', 'As a steppe prince to Mongols, a scholar to the Han Chinese and a bodhisattva to Tibetan Buddhists', 'As a Jesuit missionary', 'As a pharaoh'], a: 1,
      hint: "He was a \"universal ruler\" who changed his image for each group.",
      exp: "He was a **steppe prince** to the Mongols, a **scholar and patron of the arts** to the Han Chinese, and a **bodhisattva** to Tibetan Buddhists." },
    { t: 'mc', q: 'Which places did the Qianlong emperor conquer?',
      o: ['Rhodes and Hungary', 'Mongolia and Tibet', 'Malacca and India', 'Granada and Aragon'], a: 1,
      hint: "Remember who he acted like a Mongol horseman and a bodhisattva for.",
      exp: "He conquered states like **Mongolia** and **Tibet**, expanding the empire into a multi-ethnic state." },
    { t: 'mc', q: 'Why couldn\'t Qing officials serve in their own province or an adjacent one?',
      o: ['So they would be loyal to the state, not their local province', 'Because they didn\'t speak the language', 'To stop them collecting silver', 'Because the emperor didn\'t trust Confucians'], a: 0,
      hint: "It's about where their loyalty would go.",
      exp: "It kept them **loyal to the state instead of their local province**: centralization of power." },
    { t: 'mc', q: 'What was the secret palace memorial system?',
      o: ['A hidden treasury', 'A way for local governors to talk directly to the emperor', 'A list of the emperor\'s enemies', 'A tomb for former emperors'], a: 1,
      hint: "Communication from the provinces.",
      exp: "It let **local governors talk directly to the emperor**, so they could advocate for their people and the emperor understood local issues." },
    { t: 'blank', q: 'The Kangxi and Qianlong emperors went on the Southern ___ Tours, shown in six scrolls.',
      blanks: [{ accept: ['inspection'], show: 'Inspection' }],
      hint: "They went to check on (inspect) the south.",
      exp: "The **Southern Inspection Tours**, from Beijing to the south of China, shown in **6 scrolls**." },
    { t: 'open', q: 'What was China\'s "land-based mindset"?',
      keys: [['land', 'inland'], ['maritime', 'sea', 'ocean', 'expens', 'cost', '$', 'money', 'abandon', 'trade']],
      model: "China wanted to shift its focus and resources to land, because maritime trade was expensive. China never fully abandoned trade with Europe; it increased its trade inland.",
      hint: "Land versus sea, and why.",
      exp: "China **shifted focus and resources to land** because **maritime trade was expensive**. It never \"abandoned\" Europe and **increased trade inland**." },
  ]
},
{
  id: 'spain', emoji: '⛵', hue: 10, unit: 'Unit 2 · Gunpowder empires',
  title: 'Spain',
  blurb: 'Isabella and Ferdinand, the Reconquista and Inquisition, Philip II, the Dutch revolts and the Armada.',
  lesson: [
    { title: 'Isabella and Ferdinand', mood: 'thinking',
      say: "In 1469 Isabella the first of Castile and Ferdinand the second of Aragon created a religiously unified Spain. In 1482 they began a war with Granada. In 1492 Granada fell, the Reconquista ended, and the Spanish Inquisition started. It continued even after Isabella's death.",
      board: `<div class="tl">
        <span><b>1469</b><b>Isabella I of Castile</b> + <b>Ferdinand II of Aragon</b>: a religiously unified Spain</span>
        <span><b>1482</b>War with <b>Granada</b> begins</span>
        <span><b>1492</b>Granada falls, the <b>Reconquista ends</b></span>
        <span><b>1492</b>The <b>Spanish Inquisition</b> starts (it continues after Isabella's death)</span></div>` },
    { title: 'Philip and the Dutch revolts', mood: 'annoyed',
      say: "Isabella and Philip were both devout Catholics who believed what they were doing was right. In 1558 Philip became emperor of Spain. In 1566 Dutch Protestant revolts started. Philip sent in a repressive leader, Ferdinand Alvarez de Toledo, who executed the leaders and twelve thousand other rebels and forced William of Orange into exile.",
      board: `<p>Both <b>Isabella</b> and <b>Philip</b> were <b>devout Catholics</b> who believed what they were doing was right.</p>
        <div class="tl">
        <span><b>1558</b><b>Philip</b> becomes Emperor of Spain</span>
        <span><b>1566</b><b>Dutch Protestant revolts</b> start</span></div>
        <ul class="rules"><li>Philip sends in repressive leader <b>Ferdinand Alvarez de Toledo</b>.</li>
        <li>He executes the leaders and <b>12,000</b> other rebels.</li>
        <li>He forces <b>William of Orange</b> into exile.</li></ul>` },
    { title: 'The Spanish Armada', mood: 'sigh',
      say: "In 1585 Philip organized the so-called Invincible Spanish Armada. Various events and factors led to the destruction of the fleet, and in 1588 the Armada was defeated by the English.",
      board: `<div class="tl">
        <span><b>1585</b>Philip organizes the <b>"Invincible" Spanish Armada</b></span>
        <span><b>1588</b>The Armada is <b>defeated by the English</b></span></div>
        <p class="note">Various events and factors led to the destruction of the fleet.</p>` },
  ],
  qs: [
    { t: 'free', q: 'In what year did Isabella I of Castile and Ferdinand II of Aragon unite to create a religiously unified Spain?', ph: 'Year',
      accept: ['1469'], show: '1469',
      hint: "The late 1460s.",
      exp: "**1469**: Isabella I of Castile and Ferdinand II of Aragon created a religiously unified Spain." },
    { t: 'mc', q: 'Isabella was from ___ and Ferdinand was from ___.',
      o: ['Aragon; Castile', 'Castile; Aragon', 'Granada; Castile', 'Spain; the Netherlands'], a: 1,
      hint: "Isabella I of C…, Ferdinand II of A…",
      exp: "**Isabella I of Castile** and **Ferdinand II of Aragon**." },
    { t: 'free', q: 'In what year did Granada fall, ending the Reconquista?', ph: 'Year',
      accept: ['1492'], show: '1492',
      hint: "The same year the Spanish Inquisition started.",
      exp: "**1492**: Granada fell and the Reconquista ended. The Spanish Inquisition also started in 1492." },
    { t: 'mc', q: 'Which event also started in 1492?',
      o: ['The Dutch Protestant revolts', 'The Spanish Inquisition', 'The war with Granada', 'The Spanish Armada'], a: 1,
      hint: "It continued after Isabella's death.",
      exp: "The **Spanish Inquisition** started in **1492** and continued after Isabella's death." },
    { t: 'mc', q: 'Why did Isabella and Philip act the way they did, according to the notes?',
      o: ['They wanted the spice monopoly', 'They were devout Catholics who believed what they were doing was right', 'They were Protestants', 'The Ottomans forced them to'], a: 1,
      hint: "Religion.",
      exp: "Both were **devout Catholics** and **believed what they were doing was right**." },
    { t: 'free', q: 'In what year did the Dutch Protestant revolts start?', ph: 'Year',
      accept: ['1566'], show: '1566',
      hint: "Eight years after Philip became emperor in 1558.",
      exp: "The Dutch Protestant revolts started in **1566**." },
    { t: 'blank', q: 'Philip sent in the repressive leader Ferdinand Alvarez de ___ to crush the Dutch revolts.',
      blanks: [{ accept: ['toledo'], show: 'Toledo' }],
      hint: "Also the name of a Spanish city.",
      exp: "**Ferdinand Alvarez de Toledo** executed the leaders and 12,000 other rebels." },
    { t: 'mc', q: 'How many other rebels did Ferdinand Alvarez de Toledo execute?',
      o: ['1,200', '12,000', '120,000', '500'], a: 1,
      hint: "Twelve thousand.",
      exp: "He executed the leaders and **12,000** other rebels." },
    { t: 'blank', q: 'Alvarez de Toledo forced William of ___ into exile.',
      blanks: [{ accept: ['orange'], show: 'Orange' }],
      hint: "It's also a color.",
      exp: "He forced **William of Orange** to exile." },
    { t: 'free', q: 'In what year was the Spanish Armada defeated by the English?', ph: 'Year',
      accept: ['1588'], show: '1588',
      hint: "Three years after it was organized in 1585.",
      exp: "The \"Invincible\" Spanish Armada was organized in 1585 and **defeated by the English in 1588**." },
    { t: 'mc', q: 'Put these Spanish events in order: (1) Philip becomes emperor, (2) Granada falls, (3) Armada defeated, (4) Dutch revolts start.',
      o: ['2, 1, 4, 3', '1, 2, 3, 4', '2, 4, 1, 3', '4, 2, 1, 3'], a: 0,
      hint: "1492, 1558, 1566, 1588.",
      exp: "Granada falls (**1492**), Philip becomes emperor (**1558**), Dutch revolts (**1566**), Armada defeated (**1588**)." },
  ]
},
/* ================= UNIT 3 ================= */
{
  id: 'renaissance', emoji: '🎨', hue: 265, unit: 'Unit 3 · Changes in thought',
  title: 'The Renaissance',
  blurb: 'Causes, Florence and the Medici, humanism, Renaissance art and Brunelleschi\'s dome.',
  lesson: [
    { title: 'Unit 3 themes', mood: 'neutral',
      say: "Unit three is about changes in thought: big, revolutionary shifts away from earlier ideas and beliefs, and their social, cultural and intellectual impacts.",
      board: `<ul class="rules"><li>Changes in thought are <b>significant, revolutionary shifts</b> from previous ideas and beliefs.</li>
        <li>Their <b>social, cultural and intellectual impacts</b>.</li></ul>` },
    { title: 'Why the Renaissance happened', mood: 'thinking',
      say: "The Renaissance came after the medieval ages, in the fourteenth to sixteenth centuries. Europeans rediscovered ancient Greek and Roman writings, which the Islamic world had already translated. Trade grew between Europe and the rest of the world, banking families gained power and funded artists, and after big upheavals like the Black Death there was new wealth. The Ottoman conquest of Constantinople also increased trade.",
      board: `<p class="big">14th–16th centuries <small>after the medieval ages</small></p>
        <ul class="rules"><li>Europeans <b>rediscovered ancient Greek and Roman writings</b>, already translated by the <b>Islamic world</b>.</li>
        <li><b>Trade increased</b> between Europe and the rest of the world, leading to global trade.</li>
        <li><b>Banking families</b> gained power and <b>funded artists</b>.</li>
        <li>After big upheavals like the <b>Black Death</b>, there was <b>new wealth</b>.</li>
        <li>The <b>Ottoman conquest of Constantinople</b> increased trade.</li>
        <li>Advances in <b>art, science</b> and technology, like the <b>printing press</b>.</li></ul>` },
    { title: 'Florence', mood: 'happy',
      say: "Florence was the place to be. Cosimo de Medici was born here, and the Medici bank was here. It was home to artists and thinkers like Michelangelo, Leonardo and Brunelleschi. Families fought for power, and the cathedral dome was unfinished because it was too big. People drank wine instead of water because the water was dirty.",
      board: `<ul class="rules"><li><b>Cosimo de Medici</b> was born here; home of the <b>Medici bank</b>.</li>
        <li>Home of artists and thinkers: <b>Michelangelo, Leonardo, Brunelleschi</b>.</li>
        <li>The <b>cathedral dome was unfinished</b>, because it was too big.</li>
        <li><b>Families fought for power</b>.</li>
        <li>People drank <b>wine instead of water</b> because the water was dirty.</li></ul>` },
    { title: 'Humanism', mood: 'proud',
      say: "Humanism shifted the focus from God being most important to humans being important. Humans have freedom of choice and freedom of thought, unrestricted by laws or boundaries. It focused on individual personality traits instead of the larger mass.",
      board: `<div class="road"><span>God at the center</span><em>→</em><span>Humans matter</span></div>
        <ul class="rules"><li>Humans have <b>freedom of choice</b>.</li>
        <li><b>Unrestricted</b> by laws or boundaries.</li>
        <li>Focus on <b>individual personality traits</b> instead of the larger mass.</li>
        <li><b>Freedom of thought</b>.</li></ul>` },
    { title: 'Renaissance art', mood: 'happy',
      say: "Brunelleschi discovered perspective in art and built the dome of Florence's cathedral. Donatello's statue of David stood up on its own. Leonardo da Vinci was a true Renaissance man: painter, sculptor, scientist, architect and military engineer, with notebooks of inventions like a tank, a flying machine and a parachute. Michelangelo carved the Pietà, and Raphael painted the School of Athens.",
      board: `<table class="tbl"><tr><th>Artist</th><th>Known for</th></tr>
        <tr><td><b>Brunelleschi</b></td><td>Discovered <b>perspective</b>; built the <b>dome</b> of Florence cathedral</td></tr>
        <tr><td><b>Donatello</b></td><td>Statue of <b>David</b> that stood up on its own</td></tr>
        <tr><td><b>Leonardo da Vinci</b></td><td>"Renaissance man": painter, sculptor, scientist, architect, military engineer. Notebook of inventions: <b>tank, flying machine, parachute</b></td></tr>
        <tr><td><b>Michelangelo</b></td><td>Carved the <b>Pietà</b> (pity): Jesus's body in Mary's arms</td></tr>
        <tr><td><b>Raphael</b></td><td>Painted the <b>School of Athens</b> with Plato, Aristotle and other Greek philosophers</td></tr></table>` },
    { title: 'Society and patronage', mood: 'thinking',
      say: "The Renaissance was only for the wealthy upper class. The lower class didn't see any changes, and it was very male-focused, though there were some wealthy Renaissance women. The patronage system meant rich people financially backed artists. It created loyalty, was great for producing art, and increased power and influence, but it wasn't successful financially.",
      board: `<div class="two-col"><div><h4>Renaissance society</h4><ul class="rules"><li>Only for the <b>wealthy upper class</b>.</li><li><b>Lower class saw no changes</b>.</li><li>Very <b>male-focused</b>, with some wealthy Renaissance women.</li></ul></div>
        <div><h4>Patronage system</h4><ul class="rules"><li><b>Financial backing</b> of artists.</li><li>Creates <b>loyalty</b>; great for <b>producing art</b>.</li><li>A way to increase <b>power and influence</b>.</li><li><b>Not successful financially</b>.</li></ul></div></div>` },
    { title: 'The Medici', mood: 'smug',
      say: "Giovanni de Medici, Cosimo's father, rose from poverty. He was originally a wool merchant and managed the bank. He backed Cosa Cuisser, a pirate who became a churchman, and with Giovanni's help he became pope and used the Medici bank. Giovanni died in 1429. Cosimo, in a rivalry with the Albizi family, was imprisoned in the tower of the palace of government and banished from Florence. He came back after a year and basically ruled Florence like a king.",
      board: `<ul class="rules"><li><b>Giovanni de Medici</b> (Cosimo's father): rose from poverty, originally a <b>wool merchant</b>, managed the bank.</li>
        <li>Backed <b>Cosa Cuisser</b>, a pirate who became a churchman. With Giovanni's help he became <b>pope</b> and used the Medici bank.</li></ul>
        <div class="tl"><span><b>1429</b>Giovanni dies</span></div>
        <ul class="rules"><li><b>Cosimo</b> was in a rivalry with the <b>Albizi</b> family.</li>
        <li>Imprisoned in the <b>tower of the palace of government</b>, then <b>banished</b> from Florence.</li>
        <li>Returned <b>after a year</b> and basically became a <b>king</b> with control over Florence.</li>
        <li>Looking for someone to finish the dome, he found <b>Brunelleschi</b> and became his <b>patron</b>.</li></ul>` },
    { title: 'Brunelleschi and the dome', mood: 'proud',
      say: "Brunelleschi was a self-taught genius, a mathematician and engineer obsessed with ancient architecture. His unorthodox style started an architectural revolution across Europe. For the dome he looked to the Roman Pantheon for inspiration, built a circular inner dome inside the octagonal dome, and used bricks for support.",
      board: `<ul class="rules"><li><b>Self-taught genius</b>; also a <b>mathematician and engineer</b>.</li>
        <li>Obsessed with <b>ancient architecture</b>; <b>unorthodox style</b>.</li>
        <li>Started an <b>architectural revolution</b> across Europe.</li>
        <li>Looked to the <b>Roman Pantheon</b> for inspiration.</li>
        <li>Built a <b>circular inner dome</b> inside the <b>octagonal dome</b>.</li>
        <li>Used <b>bricks</b> for support.</li></ul>` },
  ],
  qs: [
    { t: 'mc', q: 'When did the Renaissance happen?',
      o: ['9th–11th centuries', '14th–16th centuries', '17th–18th centuries', 'Before the medieval ages'], a: 1,
      hint: "It came right after the medieval ages.",
      exp: "The Renaissance came after the medieval ages, in the **14th–16th centuries**." },
    { t: 'mc', q: 'Who had already translated the ancient Greek and Roman writings that Europeans rediscovered?',
      o: ['The Ming dynasty', 'The Islamic world', 'The Medici bank', 'Martin Luther'], a: 1,
      hint: "Europe was trading more with them.",
      exp: "The ancient writings were **already translated by the Islamic world**." },
    { t: 'mc', q: 'Which of these is NOT a cause of the Renaissance from the notes?',
      o: ['Rediscovery of ancient Greek and Roman writings', 'Banking families funding artists', 'New wealth after the Black Death', 'The Peace of Westphalia'], a: 3,
      hint: "One of these ended a religious war much later.",
      exp: "The **Peace of Westphalia** ended the Thirty Years' War in the 17th century. The others all helped cause the Renaissance." },
    { t: 'mc', q: 'Why did people in Florence drink wine instead of water?',
      o: ['Wine was cheaper', 'The water was dirty', 'The Church required it', 'The Medici sold wine'], a: 1,
      hint: "Something was wrong with the water.",
      exp: "They drank wine because **the water was dirty**." },
    { t: 'mc', q: 'What is the main idea of humanism?',
      o: ['God is the only thing that matters', 'A shift from God being most important to humans being important', 'The Pope has total authority', 'Only the group matters, not the individual'], a: 1,
      hint: "The name has \"human\" in it.",
      exp: "Humanism shifted the focus **from God being important to humans being important**: freedom of choice, freedom of thought, and individual personality." },
    { t: 'mc', q: 'Who discovered the perspective technique in art?',
      o: ['Raphael', 'Brunelleschi', 'Donatello', 'Michelangelo'], a: 1,
      hint: "He also built the dome.",
      exp: "**Brunelleschi** discovered the perspective technique, and built the dome of Florence's cathedral." },
    { t: 'blank', q: 'Michelangelo carved the ___, showing Jesus\'s body in Mary\'s arms.',
      blanks: [{ accept: ['pieta', 'pietà'], show: 'Pietà' }],
      hint: "It means \"pity\".",
      exp: "Michelangelo carved the **Pietà** (pity)." },
    { t: 'mc', q: 'Who painted the School of Athens?',
      o: ['Leonardo da Vinci', 'Raphael', 'Michelangelo', 'Donatello'], a: 1,
      hint: "It shows Plato and Aristotle.",
      exp: "**Raphael** painted the **School of Athens**, with Plato, Aristotle and other Greek philosophers." },
    { t: 'mc', q: 'Why is Leonardo da Vinci called a "Renaissance man"?',
      o: ['He was born in the Renaissance', 'He was a painter, sculptor, scientist, architect and military engineer', 'He was a Medici', 'He started the Reformation'], a: 1,
      hint: "He was good at many different things.",
      exp: "He was a **painter, sculptor, scientist, architect and military engineer**, with a notebook of inventions like a tank, a flying machine and a parachute." },
    { t: 'mc', q: 'Who benefited from the Renaissance, according to the notes?',
      o: ['Everyone equally', 'Mainly the wealthy upper class; the lower class saw no changes', 'Mainly peasants', 'Only women'], a: 1,
      hint: "Who could afford art and patronage?",
      exp: "It was **only for the wealthy upper class**. The **lower class did not see any changes**, and it was very male-focused." },
    { t: 'open', q: 'What was the patronage system, and what were its pros and cons?',
      keys: [['financ', 'fund', 'money', 'pay', 'back', 'support'], ['loyal', 'power', 'influence', 'art', 'not success', 'lost money', 'lose money']],
      model: "The patronage system was the financial backing of artists by wealthy people like Cosimo de Medici. It created loyalty, was great for producing art, and was a way to increase power and influence, but it was not successful from a financial standpoint.",
      hint: "Who paid whom, and what did the patron get (or lose)?",
      exp: "Patronage was the **financial backing of artists**. It created **loyalty**, produced great art, and increased **power and influence**, but it was **not successful financially**." },
    { t: 'mc', q: 'What was Giovanni de Medici originally?',
      o: ['A pirate', 'A wool merchant', 'A pope', 'An architect'], a: 1,
      hint: "Something to do with sheep.",
      exp: "Giovanni de Medici was originally a **wool merchant** who rose from poverty and managed the bank." },
    { t: 'mc', q: 'Which family was Cosimo de Medici in a rivalry with?',
      o: ['The Albizi', 'The Borgia', 'The Habsburgs', 'The Tudors'], a: 0,
      hint: "It starts with A.",
      exp: "Cosimo was in a rivalry with the **Albizi** family. He was imprisoned, banished, then came back a year later and basically ruled Florence." },
    { t: 'mc', q: 'Where did Brunelleschi look for inspiration for the dome?',
      o: ['The Hagia Sophia', 'The Roman Pantheon', 'The Suleimaniye Mosque', 'Gothic cathedrals in France'], a: 1,
      hint: "He was obsessed with ancient architecture.",
      exp: "He looked to the **Roman Pantheon**, then built a **circular inner dome inside the octagonal dome**, using bricks for support." },
  ]
},
{
  id: 'reformation', emoji: '📜', hue: 300, unit: 'Unit 3 · Changes in thought',
  title: 'The Protestant Reformation',
  blurb: 'The printing press, Martin Luther, the 95 Theses, the Diet of Worms and the religious wars.',
  lesson: [
    { title: 'The printing press', mood: 'happy',
      say: "Johannes Gutenberg invented the printing press in 1454. It used metal blocks dipped in ink. He printed a Bible, and the printing press spread quickly. It allowed the Protestant Reformation to happen.",
      board: `<div class="tl"><span><b>1454</b><b>Johannes Gutenberg</b> invents the printing press</span></div>
        <ul class="rules"><li>Used <b>metal blocks dipped in ink</b>.</li>
        <li>Printed a <b>Bible</b>; the press <b>spread quickly</b>.</li>
        <li>It <b>allowed the Protestant Reformation to happen</b>.</li></ul>` },
    { title: 'Martin Luther', mood: 'thinking',
      say: "Martin Luther originally studied law but had a religious conversion and became a German monk. Germany was part of the Holy Roman Empire, made of principalities like Saxony, with Catholic leaders. Luther traveled to Rome, saw the sale of indulgences and corruption in the church, and became dissatisfied. On October 31st, 1517, he posted his 95 Theses and started the Protestant Reformation.",
      board: `<ul class="rules"><li>Originally studied <b>law</b>, then had a <b>religious conversion</b>; a <b>German monk</b>.</li>
        <li>Germany was part of the <b>Holy Roman Empire (HRE)</b>, made of principalities like <b>Saxony</b>; its leaders were <b>Catholic</b>.</li>
        <li>Traveled to <b>Rome</b>, saw the <b>sale of indulgences</b> and <b>corruption</b>, and became dissatisfied.</li></ul>
        <div class="tl"><span><b>Oct 31, 1517</b>Luther posts his <b>95 Theses</b>: the Reformation begins</span></div>` },
    { title: 'The 95 Theses', mood: 'proud',
      say: "The 95 Theses argued for salvation through faith alone. Luther wanted the Bible translated into all vernacular languages so everyone, including women, could read it. And he protested against the sale of indulgences.",
      board: `<ul class="rules"><li><b>Salvation through faith alone</b>.</li>
        <li>The Bible translated into all <b>vernacular</b> (everyday) <b>languages</b>.</li>
        <li><b>Everyone</b> should read the Bible, <b>including women</b>.</li>
        <li>Protested against the <b>sale of indulgences</b>.</li></ul>
        <p class="note">Connection with humanism: the focus was on an <b>individual's relationship with God</b>, not the Pope or another religious authority.</p>` },
    { title: 'The Diet of Worms', mood: 'annoyed',
      say: "The Diet of Worms was a gathering of German princes from the Holy Roman Empire plus the Pope's side. Luther arrived at Worms on April 16th, 1521, worried he might die, while crowds shouted long live Luther. They wanted him to recant his writings. He refused. He was excommunicated and exiled, and Frederick of Saxony protected him. It's an example of an ordinary person standing up to authority, and the beginning of personal and intellectual freedom.",
      board: `<div class="tl"><span><b>Apr 16, 1521</b>Luther arrives at <b>Worms</b></span></div>
        <ul class="rules"><li>The Diet: a collection of <b>German princes from the HRE</b> plus the <b>Pope</b>.</li>
        <li>Luther was <b>very popular</b>; people shouted "long live Luther". He was worried he might die.</li>
        <li>The Pope wanted him to <b>recant</b>. Luther <b>refused</b>.</li>
        <li>He was <b>exiled and excommunicated</b>; <b>Frederick of Saxony</b> offered him protection.</li></ul>
        <p class="note">An ordinary person <b>standing up against authority</b>: the beginning of <b>personal and intellectual freedom</b>.</p>` },
    { title: 'The religious wars', mood: 'sigh',
      say: "The Reformation led to many religious wars where millions of people died: the German Peasants' Revolt and the French Wars of Religion in the sixteenth century, and the Thirty Years' War in the seventeenth century, which ended with the Peace of Westphalia.",
      board: `<table class="tbl"><tr><th>War</th><th>Century</th></tr>
        <tr><td>German Peasant revolt</td><td>16th</td></tr>
        <tr><td>French Wars of Religion</td><td>16th</td></tr>
        <tr><td>Thirty Years' War, ended by the <b>Peace of Westphalia</b></td><td>17th</td></tr></table>
        <p class="note">Millions of people died in these religious wars.</p>` },
  ],
  qs: [
    { t: 'blank', q: 'The printing press was invented by Johannes ___.',
      blanks: [{ accept: ['gutenberg', 'guttenberg'], show: 'Gutenberg' }],
      hint: "Gutenberg Bible.",
      exp: "**Johannes Gutenberg** invented the printing press in 1454." },
    { t: 'free', q: 'In what year was the printing press invented, according to the notes?', ph: 'Year',
      accept: ['1454'], show: '1454',
      hint: "One year after Constantinople fell (1453).",
      exp: "Gutenberg's printing press: **1454**, one year after Mehmet took Constantinople." },
    { t: 'mc', q: 'How did the printing press work?',
      o: ['It carved words into wood by hand', 'It used metal blocks dipped in ink', 'It used steam power', 'It copied pages with light'], a: 1,
      hint: "Metal and ink.",
      exp: "It used **metal blocks dipped in ink**." },
    { t: 'mc', q: 'How did the printing press connect to the Reformation?',
      o: ['It had nothing to do with it', 'It spread quickly and allowed the Reformation to happen', 'The Pope used it to stop Luther', 'It was invented after the Reformation'], a: 1,
      hint: "Luther's ideas needed to travel fast.",
      exp: "The printing press **spread quickly** and **allowed the Protestant Reformation to happen**." },
    { t: 'mc', q: 'What did Martin Luther originally study?',
      o: ['Medicine', 'Law', 'Architecture', 'Banking'], a: 1,
      hint: "Then he had a religious conversion.",
      exp: "Luther **originally studied law**, but had a religious conversion and became a German monk." },
    { t: 'mc', q: 'What did Luther see in Rome that made him dissatisfied with the church?',
      o: ['The sale of indulgences and corruption', 'The Hagia Sophia becoming a mosque', 'The Spanish Inquisition', 'Brunelleschi\'s dome'], a: 0,
      hint: "Paying money for forgiveness.",
      exp: "He saw the **sale of indulgences** and the **corruption within the church**." },
    { t: 'free', q: 'In what year did Martin Luther post his 95 Theses?', ph: 'Year',
      accept: ['1517'], show: 'October 31, 1517',
      hint: "October 31 of the year 15__.",
      exp: "Luther posted his 95 Theses on **October 31, 1517**, starting the Protestant Reformation." },
    { t: 'mc', q: 'Which of these was NOT one of the ideas of the 95 Theses?',
      o: ['Salvation through faith alone', 'The Bible translated into vernacular languages', 'Everyone, including women, should read the Bible', 'Indulgences should be sold to fund the church'], a: 3,
      hint: "Luther protested against one of these.",
      exp: "Luther **protested against the sale of indulgences**. The others were all ideas from the 95 Theses." },
    { t: 'open', q: 'How was the Protestant Reformation connected to humanism?',
      keys: [['individual', 'person', 'own', 'personal'], ['god', 'pope', 'authority', 'church']],
      model: "Like humanism's focus on the individual, the Protestant Reformation focused on an individual's relationship with God, not on the Pope or some other religious authority.",
      hint: "Humanism is about the individual. Who is the individual's relationship with?",
      exp: "The Reformation focused on an **individual's relationship with God**, not the **Pope** or another religious authority, just like humanism focused on the individual." },
    { t: 'mc', q: 'What was the Diet of Worms?',
      o: ['A meal served to monks', 'A gathering of German princes from the HRE plus the Pope', 'A war in France', 'Luther\'s first book'], a: 1,
      hint: "Diet here means an assembly, and Worms is a town.",
      exp: "The Diet was a **collection of German princes from the Holy Roman Empire plus the Pope**." },
    { t: 'free', q: 'In what year did Luther arrive at the Diet of Worms?', ph: 'Year',
      accept: ['1521'], show: 'April 16, 1521',
      hint: "Four years after the 95 Theses.",
      exp: "Luther arrived at Worms on **April 16, 1521**." },
    { t: 'mc', q: 'What happened when the Pope wanted Luther to recant at the Diet of Worms?',
      o: ['Luther recanted', 'Luther refused, and was exiled and excommunicated', 'Luther became Pope', 'Luther was executed'], a: 1,
      hint: "He stood up against authority.",
      exp: "Luther **refused to recant**. He was **exiled and excommunicated**, and **Frederick of Saxony** offered him protection." },
    { t: 'blank', q: '___ of Saxony offered Luther protection after he was excommunicated.',
      blanks: [{ accept: ['frederick', 'fredrick', 'frederic'], show: 'Frederick' }],
      hint: "Fr…",
      exp: "**Frederick of Saxony** protected Luther." },
    { t: 'mc', q: 'Which war ended with the Peace of Westphalia?',
      o: ['The German Peasant revolt', 'The French Wars of Religion', 'The Thirty Years\' War', 'The war with Granada'], a: 2,
      hint: "The 17th-century one.",
      exp: "The **Thirty Years' War** (17th century) ended with the **Peace of Westphalia**." },
  ]
},
];
