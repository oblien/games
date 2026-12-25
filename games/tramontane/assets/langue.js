// Languages: French (the original), English and Arabic.
//
// The French text is the key. trad('Départ dans {0} s.', 3) returns the text in the current language,
// or the French one when a translation is missing. An entry can be a function when a language needs its
// own plural or word order. To add a language, add a column to TEXTES and a line to LANGUES.

export const LANGUES = { en: 'English', ar: 'العربية', fr: 'Français' };
const CLE = 'tramontane-langue';

function choisir() {
  const voulue = new URLSearchParams(location.search).get('langue');
  if (LANGUES[voulue]) return voulue;
  try {
    const l = JSON.parse(localStorage.getItem(CLE));
    if (LANGUES[l]) return l;
  } catch {}
  for (const l of navigator.languages ?? [navigator.language ?? 'en']) {
    const c = String(l).slice(0, 2).toLowerCase();
    if (LANGUES[c]) return c;
  }
  return 'en';
}
export const langue = choisir();
export const arabe = langue === 'ar';

export function changer(l) {
  if (!LANGUES[l] || l === langue) return;
  try {
    localStorage.setItem(CLE, JSON.stringify(l));
  } catch {}
  const u = new URL(location.href);
  u.searchParams.delete('langue');
  history.replaceState(null, '', u);
  location.reload();
}

// Numbers. Arabic keeps the digits 0-9 used by the clock and the speedometer.
// A signed number is isolated, or its sign would jump to the other side in right-to-left text.
export const isole = (t) => (arabe ? `\u2066${t}\u2069` : String(t));
export const virgule = (t) => (langue === 'fr' ? String(t).replace('.', ',') : String(t));
export const nombre = (n) => n.toLocaleString(langue === 'fr' ? 'fr-FR' : 'en-US');
export const rang = (n) =>
  langue === 'fr'
    ? n === 1
      ? '1er'
      : `${nombre(n)}e`
    : arabe
      ? `المركز ${n}`
      : `${nombre(n)}${{ one: 'st', two: 'nd', few: 'rd', other: 'th' }[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)]}`;

// Arabic counts: one, two, 3 to 10, then the singular again
const compte = (n, un, deux, peu, plus) => {
  const k = +String(n).replace(/\D/g, ''),
    r = k % 100;
  return k === 1 ? un : k === 2 ? deux : `${n} ${r >= 3 && r <= 10 ? peu : plus}`;
};
/** A list of names. */
export const suite = (l) => l.join(arabe ? '، ' : ', ');
const pts = (n) => compte(n, 'نقطة واحدة', 'نقطتان', 'نقاط', 'نقطة');

// French: [English, Arabic, French when it needs a function too]
const TEXTES = {
  // home
  'Le vent descend de la montagne. Toi aussi.': ['The wind comes down the mountain. So do you.', 'الريح تنزل من الجبل، وأنت أيضًا.'],
  'Vue depuis le vélo': ['View from the bike', 'المشهد من فوق الدراجة'],
  'Façon de jouer': ['Game mode', 'طريقة اللعب'],
  Seul: ['Solo', 'فردي'],
  Course: ['Race', 'سباق'],
  'En ligne': ['Online', 'أونلاين'],
  'Entre amis': ['With friends', 'مع الأصدقاء'],
  Classement: ['Leaderboard', 'الترتيب'],
  Carnet: ['Logbook', 'السجل'],
  Son: ['Sound', 'الصوت'],
  Langue: ['Language', 'اللغة'],
  'Code reçu': ['Your code', 'أدخل الرمز'],
  'Code d’une course': ['Race code', 'رمز السباق'],
  Rejoindre: ['Join', 'انضمام'],
  'Choisis un lieu pour partir': ['Pick a course to start', 'اختر مسارًا للانطلاق'],
  tourner: ['steer', 'توجيه'],
  pédaler: ['pedal', 'تسريع'],
  freiner: ['brake', 'فرملة'],
  sprinter: ['sprint', 'سرعة قصوى'],
  'tenir, puis lâcher pour sauter': ['hold, then release to jump', 'اضغط مطولًا ثم اترك للقفز'],
  Maj: ['Shift', 'Shift'],
  Espace: ['Space', 'المسافة'],
  'À gauche, tourne. À droite, sprinte, freine, ou tiens le saut puis lâche.': [
    'Steer on the left. On the right: sprint, brake, or hold jump and release.',
    'التوجيه من اليسار. ومن اليمين: السرعة القصوى والفرملة، أو اضغط مطولًا على القفز ثم اترك.',
  ],
  'Créé par': ['Made by', 'من إنتاج'],
  'Choisis un lieu : trois adversaires t’attendent au départ.': [
    'Pick a course: three opponents are waiting at the start.',
    'اختر مسارًا: ثلاثة خصوم ينتظرونك عند خط البداية.',
  ],
  'Choisis un lieu, puis envoie le lien à tes amis.': ['Pick a course, then send the link to your friends.', 'اختر مسارًا ثم أرسل الرابط إلى أصدقائك.'],
  '{0} pilotes en ligne. Rejoins leur course, ou ouvre la tienne.': [
    '{0} riders online. Join their race, or open your own.',
    (n) => `${compte(n, 'متسابق واحد', 'متسابقان', 'متسابقين', 'متسابقًا')} على الإنترنت. انضم إلى سباقهم أو افتح سباقك.`,
  ],
  '1 pilote en ligne. Rejoins sa course, ou ouvre la tienne.': [
    '1 rider online. Join their race, or open your own.',
    'متسابق واحد على الإنترنت. انضم إلى سباقه أو افتح سباقك.',
  ],
  'Ouvre une course : le premier qui passe te rejoint.': ['Open a race: the first rider to come by will join you.', 'افتح سباقًا، وأول من يمر سينضم إليك.'],
  '{0} pilotes': [(n) => `${n} rider${n === 1 ? '' : 's'}`, (n) => compte(n, 'متسابق', 'متسابقان', 'متسابقين', 'متسابقًا'), (n) => `${n} pilote${n > 1 ? 's' : ''}`],
  'Ton record {0}': ['Your best {0}', 'أفضل وقت لك {0}'],
  'À battre {0}': ['To beat {0}', 'الوقت المطلوب كسره {0}'],

  // courses
  Morzine: ['Morzine', 'مورزين'],
  France: ['France', 'فرنسا'],
  'Alpages, pins et lumière du soir.': ['Alpine meadows, pines and evening light.', 'مروج جبلية وأشجار صنوبر وضوء المساء.'],
  Whistler: ['Whistler', 'ويسلر'],
  Canada: ['Canada', 'كندا'],
  'Terre brune, grands sauts, forêt haute.': ['Brown dirt, big jumps, tall forest.', 'تربة بنية وقفزات كبيرة وغابة شاهقة.'],
  'Fort William': ['Fort William', 'فورت ويليام'],
  Écosse: ['Scotland', 'اسكتلندا'],
  'Lande, granit et vent d’ouest.': ['Moorland, granite and west wind.', 'براري وغرانيت ورياح غربية.'],
  Andorre: ['Andorra', 'أندورا'],
  'La Massana': ['La Massana', 'لا ماسانا'],
  'Crépuscule rouge sous la lune de sang.': ['Red dusk under a blood moon.', 'غروب أحمر تحت قمر دموي.'],
  'Val di Sole': ['Val di Sole', 'فال دي سولي'],
  Italie: ['Italy', 'إيطاليا'],
  'Raide, sombre, couvert de racines.': ['Steep, dark, covered in roots.', 'منحدر حاد ومظلم تغطيه الجذور.'],
  Moab: ['Moab', 'موآب'],
  'États-Unis': ['United States', 'الولايات المتحدة'],
  'Grès rouge, falaises et grands vols.': ['Red sandstone, cliffs and big air.', 'حجر رملي أحمر ومنحدرات وقفزات عالية.'],
  Verte: ['Green', 'أخضر'],
  Bleue: ['Blue', 'أزرق'],
  Rouge: ['Red', 'أحمر'],
  Noire: ['Black', 'أسود'],

  // loading
  'Le vent se lève': ['The wind is rising', 'بدأت الريح تهب'],
  'La piste se dessine': ['The trail takes shape', 'المسار يتشكّل'],
  'Les arbres prennent place': ['The trees take their places', 'الأشجار تأخذ أماكنها'],
  'La montagne sort de la brume': ['The mountain comes out of the mist', 'الجبل يخرج من الضباب'],
  'Dernier coup d’œil au vélo': ['One last look at the bike', 'نظرة أخيرة على الدراجة'],

  // riding
  Départ: ['Start', 'البداية'],
  Arrivée: ['Finish', 'النهاية'],
  Hop: ['Go!', 'انطلق!'],
  'km/h': ['km/h', 'كم/س'],
  Tourner: ['Steer', 'توجيه'],
  Frein: ['Brake', 'فرملة'],
  Saut: ['Jump', 'قفزة'],
  Sprint: ['Sprint', 'سرعة'],
  Pause: ['Pause', 'إيقاف مؤقت'],
  'Premier tiers': ['First split', 'الثلث الأول'],
  'Deuxième tiers': ['Second split', 'الثلث الثاني'],
  'Tu as perdu la tramontane': ['You lost your bearings', 'فقدت توازنك'],
  'Quel coup de vent': ['Gone with the wind', 'يا لها من هبّة ريح'],
  'La montagne gagne': ['The mountain wins', 'الجبل ينتصر'],
  Envol: ['Lift-off', 'تحليق'],
  'Grand saut': ['Huge jump', 'قفزة هائلة'],
  'Beau saut': ['Nice jump', 'قفزة جميلة'],
  'Grand whip': ['Huge whip', 'التفاف هائل'],
  Whip: ['Whip', 'التفاف في الهواء'],
  'détente parfaite': ['perfect pop', 'انطلاقة مثالية'],
  'réception de velours': ['silky landing', 'هبوط ناعم'],
  'le public adore': ['the crowd loves it', 'الجمهور متحمس'],
  'Virage avalé': ['Corner crushed', 'منعطف مذهل'],
  'Beau virage': ['Nice corner', 'منعطف جميل'],
  'Pierrier avalé': ['Rock garden cleared', 'تجاوزت الصخور'],
  'Au ras du tronc': ['Close to the trunk', 'بمحاذاة الجذع'],
  'Au ras du rocher': ['Close to the rock', 'بمحاذاة الصخرة'],
  '{0} km/h': ['{0} km/h', '{0} كم/س'],
  '{0} s': ['{0} s', '{0} ث'],
  '{0} m': ['{0} m', '{0} م'],

  // pause
  Reprendre: ['Resume', 'متابعة'],
  Recommencer: ['Restart', 'إعادة'],
  'Autre lieu': ['Other course', 'مسار آخر'],
  'La course continue': ['The race goes on', 'السباق مستمر'],
  'Quitter la course': ['Leave the race', 'مغادرة السباق'],
  'Retour au salon': ['Back to the lobby', 'العودة إلى غرفة السباق'],
  'Secousses de la caméra': ['Camera shake', 'اهتزاز الكاميرا'],
  'Effets de vitesse': ['Speed effects', 'مؤثرات السرعة'],
  'Sang à l’écran': ['Blood on screen', 'الدم على الشاشة'],
  'Image allégée, si ça saccade': ['Lighter graphics, if it stutters', 'رسوميات أخف إذا كانت اللعبة تتقطع'],

  // finish, solo
  'Record battu': ['New record', 'رقم قياسي جديد'],
  'Belle descente': ['Nice run', 'نزول رائع'],
  'Première descente': ['First run', 'أول نزول'],
  '{0} s de mieux.': ['{0} s faster.', 'أسرع بـ {0} ث.'],
  'À {0} s de ton record.': ['{0} s off your best.', 'بفارق {0} ث عن أفضل وقت لك.'],
  'Sous {0}, tu gagnes une edelweiss.': ['Under {0}, you win an edelweiss.', 'بأقل من {0} تفوز بزهرة إديلفايس.'],
  'Sous {0}, tu gagnes une deuxième edelweiss.': ['Under {0}, you win a second edelweiss.', 'بأقل من {0} تفوز بزهرة إديلفايس ثانية.'],
  'Sous {0}, tu gagnes une troisième edelweiss.': ['Under {0}, you win a third edelweiss.', 'بأقل من {0} تفوز بزهرة إديلفايس ثالثة.'],
  'Les trois edelweiss sont à toi.': ['All three edelweiss are yours.', 'زهرات الإديلفايس الثلاث لك.'],
  nouveau: ['new', 'جديد'],
  Pointe: ['Top speed', 'أقصى سرعة'],
  'En l’air': ['Air time', 'في الهواء'],
  Chute: ['Crashes', 'السقطات'],
  Chutes: ['Crashes', 'السقطات'],
  aucune: ['none', 'لا شيء'],
  Style: ['Style', 'الأسلوب'],
  'Sans chute': ['No crash', 'دون سقوط'],
  Edelweiss: ['Edelweiss', 'إديلفايس'],
  'Tu deviens {0}': ['You are now {0}', 'أصبحت {0}'],
  '{0} points': ['{0} points', (n) => pts(n)],
  '+{0} points': ['+{0} points', (n) => `${isole('+' + n)} ${pts(n).replace(/^[\d,]+ /, '')}`],
  'Nouvelle tenue, déjà sur toi. +{0} points.': ['New kit, already on you. +{0} points.', (n) => `زي جديد ترتديه الآن. ${isole('+' + n)} نقطة.`],
  '{1}. Encore {0} points pour devenir {2}.': ['{1}. {0} more points to become {2}.', (n, a, b) => `${a}. تبقّى ${pts(n)} لتصبح «${b}».`],
  '{0}, le plus haut des vents.': ['{0}, the highest of the winds.', '{0}، أعلى الرياح.'],
  'Ton nom, pour entrer au classement': ['Your name, for the leaderboard', 'اسمك لدخول الترتيب'],
  'Inscrire mon temps': ['Submit my time', 'سجّل وقتي'],
  Repartir: ['Ride again', 'انطلق من جديد'],

  // leaderboard
  'Fermer le classement': ['Close the leaderboard', 'إغلاق الترتيب'],
  Lieu: ['Course', 'المسار'],
  'Personne n’a encore laissé son temps ici. La première place est à prendre.': ['No one has set a time here yet. First place is up for grabs.', 'لم يسجّل أحد وقته هنا بعد. المركز الأول بانتظارك.'],
  'Ton nom, pour y entrer': ['Your name, to enter', 'اسمك للدخول'],
  Valider: ['Confirm', 'تأكيد'],
  'Tu cours sous le nom de': ['You race as', 'تتسابق باسم'],
  Changer: ['Change', 'تغيير'],
  '{0} pilotes classés': ['{0} ranked riders', (n) => compte(n, 'متسابق واحد في الترتيب', 'متسابقان في الترتيب', 'متسابقين في الترتيب', 'متسابقًا في الترتيب')],
  '{0} pilote classé': ['{0} ranked rider', 'متسابق واحد في الترتيب'],
  'Lecture du classement…': ['Loading the leaderboard…', 'جارٍ تحميل الترتيب…'],
  'Ton temps part au classement…': ['Sending your time to the leaderboard…', 'جارٍ إرسال وقتك إلى الترتيب…'],
  'Tu es {0} à {1}, sur {2}.': ['You are {0} at {1}, out of {2}.', 'أنت في {0} في {1} من أصل {2}.'],
  'Ce nom n’est pas accepté : 2 à 16 lettres, chiffres, espaces ou tirets.': ['That name can’t be used: 2 to 16 letters, digits, spaces or dashes.', 'هذا الاسم غير مقبول: من 2 إلى 16 حرفًا أو رقمًا أو مسافة أو شرطة.'],
  'Ce nom est déjà pris, essaie une variante.': ['That name is taken, try a variation.', 'هذا الاسم مستخدم، جرّب اسمًا قريبًا منه.'],
  'Le classement n’a pas pu compter cette descente.': ['The leaderboard could not count this run.', 'تعذّر احتساب هذا النزول في الترتيب.'],
  'Classement injoignable pour l’instant.': ['Leaderboard unavailable right now.', 'الترتيب غير متاح حاليًا.'],
  'Classement injoignable. Ton temps est gardé, il partira plus tard.': ['Leaderboard unavailable. Your time is saved and will be sent later.', 'الترتيب غير متاح. وقتك محفوظ وسيُرسل لاحقًا.'],

  // logbook
  'Fermer le carnet': ['Close the logbook', 'إغلاق السجل'],
  Zéphyr: ['Zephyr', 'زيفير'],
  'Un souffle tiède. Tout commence là.': ['A warm breath. It all starts here.', 'نسمة دافئة. كل شيء يبدأ من هنا.'],
  Brise: ['Breeze', 'نسيم'],
  'Le drapeau commence à claquer.': ['The flag begins to flap.', 'بدأت الراية ترفرف.'],
  Alizé: ['Trade Wind', 'أليزيه'],
  'Régulier, il ne s’arrête plus.': ['Steady, it never stops.', 'ثابت لا يتوقف.'],
  Foehn: ['Foehn', 'فون'],
  'Il descend de la montagne, brûlant.': ['It comes down the mountain, burning hot.', 'ينزل من الجبل حارقًا.'],
  Sirocco: ['Sirocco', 'سيروكو'],
  'Il porte le sable et la braise.': ['It carries sand and embers.', 'يحمل الرمل والجمر.'],
  Bora: ['Bora', 'بورا'],
  'Glacée, par rafales, sans prévenir.': ['Icy, in gusts, without warning.', 'جليدية تهب فجأة دون إنذار.'],
  Mistral: ['Mistral', 'ميسترال'],
  'Il lave le ciel et rend fou.': ['It clears the sky and drives you mad.', 'يصفّي السماء ويثير الجنون.'],
  Tramontane: ['Tramontane', 'ترامونتان'],
  'Le vent des sommets. Plus rien ne t’arrête.': ['The wind of the summits. Nothing can stop you now.', 'ريح القمم. لا شيء يوقفك بعد الآن.'],
  'Encore {0} points pour devenir {1}.': ['{0} more points to become {1}.', (n, a) => `تبقّى ${pts(n)} لتصبح «${a}».`],
  'Tu as tout gagné. Le vent, c’est toi.': ['You have won it all. You are the wind.', 'لقد فزت بكل شيء. أنت الريح.'],
  portée: ['wearing', 'ترتديه'],
  'à toi': ['yours', 'لك'],
  Descentes: ['Runs', 'مرات النزول'],
  'Plus long saut': ['Longest jump', 'أطول قفزة'],
  'Plus bel enchaînement': ['Best combo', 'أفضل سلسلة'],
  'Les points viennent du style : sauts, whips en l’air, virages avalés, troncs frôlés. Enchaîne-les sans tomber pour les multiplier.': [
    'Points come from style: jumps, whips in the air, crushed corners, trunks you brush past. Chain them without crashing to multiply them.',
    'النقاط تأتي من الأسلوب: القفزات والالتفاف في الهواء والمنعطفات السريعة والمرور بمحاذاة الجذوع. اجمعها في سلسلة دون سقوط لمضاعفتها.',
  ],

  // race: jerseys and bots
  Bleu: ['Blue', 'أزرق'],
  Jaune: ['Yellow', 'أصفر'],
  Vert: ['Green', 'أخضر'],
  Noir: ['Black', 'أسود'],
  Os: ['Bone', 'عاجي'],
  Acier: ['Steel', 'فولاذي'],
  Léo: ['Leo', 'ليو'],
  Maya: ['Maya', 'مايا'],
  Sam: ['Sam', 'سام'],
  Facile: ['Easy', 'سهل'],
  Moyen: ['Medium', 'متوسط'],
  Difficile: ['Hard', 'صعب'],
  '{0} adversaires': [(n) => `${n} opponent${n === 1 ? '' : 's'}`, (n) => compte(n, 'خصم واحد', 'خصمان', 'خصوم', 'خصمًا'), (n) => `${n} adversaire${n > 1 ? 's' : ''}`],
  'Bot, {0}': [(f) => `Bot, ${f.toLowerCase()}`, 'روبوت، {0}'],
  'Nombre d’adversaires': ['Number of opponents', 'عدد الخصوم'],
  'Niveau des adversaires': ['Opponents’ level', 'مستوى الخصوم'],

  // race lobby
  'Lieu de la course': ['Race course', 'مسار السباق'],
  'Code de la course': ['Race code', 'رمز السباق'],
  'Copier le lien': ['Copy the link', 'نسخ الرابط'],
  'Lien copié': ['Link copied', 'تم نسخ الرابط'],
  Inviter: ['Invite', 'دعوة'],
  'Ton nom sur le maillot': ['Your name on the jersey', 'اسمك على القميص'],
  Broder: ['Save', 'حفظ'],
  'Rouler en attendant': ['Ride while waiting', 'تدرّب أثناء الانتظار'],
  'Partir sans attendre': ['Start without waiting', 'ابدأ دون انتظار'],
  Réessayer: ['Try again', 'إعادة المحاولة'],
  Quitter: ['Leave', 'مغادرة'],
  Toi: ['You', 'أنت'],
  '{0} (toi)': ['{0} (you)', '{0} (أنت)'],
  'Place libre': ['Empty', 'مكان شاغر'],
  'charge {0} %': ['loading {0}%', 'تحميل {0}%'],
  prêt: ['ready', 'جاهز'],
  's’échauffe': ['warming up', 'يستعد'],
  'reconnexion…': ['reconnecting…', 'إعادة الاتصال…'],
  'en course': ['racing', 'في السباق'],
  abandon: ['out', 'خارج السباق'],
  'Lancer la course': ['Start the race', 'ابدأ السباق'],
  'Je suis prêt': ['I’m ready', 'أنا جاهز'],
  'Attends, pas encore': ['Wait, not yet', 'انتظر، ليس بعد'],
  Revanche: ['Rematch', 'إعادة السباق'],
  'Tu gagnes la course': ['You win the race', 'فزت بالسباق'],
  '{0} gagne la course': ['{0} wins the race', 'الفائز بالسباق: {0}'],
  'Personne à l’arrivée': ['Nobody finished', 'لم يصل أحد'],
  '{0} pts, prix du style': ['{0} pts, style prize', '{0} نقطة، جائزة الأسلوب'],
  '{0} pts': ['{0} pts', '{0} نقطة'],
  'Tu deviens {0} : nouvelle tenue dans ton carnet.': ['You are now {0}: new kit in your logbook.', 'أصبحت {0}: زي جديد في سجلك.'],
  '+{0} points. Encore {1} pour devenir {2}.': ['+{0} points. {1} more to become {2}.', (n, r, g) => `${isole('+' + n)} نقطة. تبقّى ${pts(r)} لتصبح «${g}».`],
  '+{0} points.': ['+{0} points.', (n) => `${isole('+' + n)} نقطة.`],
  'Rejoindre {0} à {1}': ['Join {0} at {1}', 'انضم إلى {0} في {1}'],
  'un pilote': ['a rider', 'متسابق'],
  'Dépassement': ['Overtake', 'تجاوز'],
  'Tu passes {0}': ['You’re {0}', 'صعدت إلى {0}'],
  '{0} place': ['{0} place', 'تراجعت إلى {0}'],
  'C’est parti.': ['Here we go.', 'انطلقنا.'],
  'Départ dans {0} s.': ['Starting in {0} s.', 'الانطلاق بعد {0} ث.'],
  'On attend {0}.': ['Waiting for {0}.', 'ننتظر {0}.'],
  'On attend {0}, qui charge encore.': ['Waiting for {0}, still loading.', 'ننتظر {0}، ما زال التحميل جاريًا.'],
  'On attend les autres.': ['Waiting for the others.', 'ننتظر الآخرين.'],
  'Quand tout le monde est prêt, la course part.': ['The race starts when everyone is ready.', 'يبدأ السباق عندما يصبح الجميع جاهزين.'],
  'C’est noté. La montagne finit de se charger.': ['Got it. The mountain is still loading.', 'تم. الجبل ما زال قيد التحميل.'],
  'Une course est en route. Tu pars à la prochaine.': ['A race is under way. You’ll join the next one.', 'هناك سباق جارٍ. ستشارك في السباق القادم.'],
  'Tu roules en attendant un adversaire.': ['Riding while you wait for an opponent.', 'أنت تتدرّب في انتظار خصم.'],
  'Ta course est ouverte : elle se voit sur l’accueil des autres. En attendant, roule !': ['Your race is open: other players can see it on their home screen. Ride while you wait!', 'سباقك مفتوح ويظهر للاعبين الآخرين في شاشتهم الرئيسية. تدرّب أثناء الانتظار!'],
  'Envoie le lien à tes amis : ils arrivent directement ici.': ['Send the link to your friends: it brings them straight here.', 'أرسل الرابط إلى أصدقائك ليصلوا إلى هنا مباشرة.'],
  '{0} arrive': ['{0} is here', 'وصل {0}'],
  'Rejoins-moi à {0}': ['Join me at {0}', 'انضم إليّ في {0}'],
  'Connexion à la course…': ['Connecting to the race…', 'جارٍ الاتصال بالسباق…'],
  'Connexion perdue, on réessaie…': ['Connection lost, trying again…', 'انقطع الاتصال، نعيد المحاولة…'],
  'Cette course n’existe plus. Demande un nouveau lien, ou crée la tienne.': ['This race no longer exists. Ask for a new link, or create your own.', 'هذا السباق لم يعد موجودًا. اطلب رابطًا جديدًا أو أنشئ سباقك.'],
  'Cette course est complète : quatre pilotes au plus.': ['This race is full: four riders at most.', 'السباق مكتمل: أربعة متسابقين كحد أقصى.'],
  'Impossible de joindre la course. Vérifie ta connexion, puis réessaie.': ['Can’t reach the race. Check your connection, then try again.', 'تعذّر الوصول إلى السباق. تحقق من اتصالك ثم أعد المحاولة.'],
  'La course s’est refermée, plus personne n’y jouait.': ['The race closed because nobody was playing.', 'أُغلق السباق لأنه لم يعد فيه أي لاعب.'],
  'Tu as rejoint cette course dans une autre page.': ['You joined this race in another tab.', 'لقد انضممت إلى هذا السباق في صفحة أخرى.'],
  'Trop de courses aujourd’hui : le jeu à plusieurs revient demain. Seul, tu peux rouler autant que tu veux.': ['Too many races today: multiplayer is back tomorrow. You can ride solo as much as you like.', 'سباقات كثيرة اليوم: اللعب الجماعي يعود غدًا. يمكنك اللعب فرديًا كما تشاء.'],
  'Trop de courses demandées d’un coup. Réessaie dans une minute.': ['Too many race requests at once. Try again in a minute.', 'طلبات كثيرة دفعة واحدة. أعد المحاولة بعد دقيقة.'],
  'Ce lieu n’a pas pu être chargé. Vérifie ta connexion, puis réessaie.': ['This course could not be loaded. Check your connection, then try again.', 'تعذّر تحميل هذا المسار. تحقق من اتصالك ثم أعد المحاولة.'],

  // failures
  'Le jeu ne peut pas démarrer': ['The game can’t start', 'تعذّر تشغيل اللعبة'],
  'Ce lieu n’a pas pu être chargé. Vérifie ta connexion, puis recharge la page.': ['This course could not be loaded. Check your connection, then reload the page.', 'تعذّر تحميل هذا المسار. تحقق من اتصالك ثم أعد تحميل الصفحة.'],
  'Le jeu à plusieurs n’a pas pu être chargé. Vérifie ta connexion, puis recharge la page.': ['Multiplayer could not be loaded. Check your connection, then reload the page.', 'تعذّر تحميل اللعب الجماعي. تحقق من اتصالك ثم أعد تحميل الصفحة.'],
  'Ton navigateur n’affiche pas la 3D (WebGL 2). Mets-le à jour, ou active l’accélération matérielle dans ses réglages.': ['Your browser can’t show 3D (WebGL 2). Update it, or turn on hardware acceleration in its settings.', 'متصفحك لا يعرض الرسوم ثلاثية الأبعاد (WebGL 2). حدّثه أو فعّل تسريع الأجهزة من إعداداته.'],
  'Un fichier du jeu n’a pas pu être chargé. Vérifie ta connexion, puis recharge la page.': ['A game file could not be loaded. Check your connection, then reload the page.', 'تعذّر تحميل أحد ملفات اللعبة. تحقق من اتصالك ثم أعد تحميل الصفحة.'],
};

const COLONNE = { en: 0, ar: 1, fr: 2 }[langue];
export const manquants = new Set(); // French texts without a translation, for tests
export function trad(fr, ...v) {
  const t = TEXTES[fr]?.[COLONNE] ?? fr;
  if (!TEXTES[fr]) manquants.add(fr);
  return typeof t === 'function' ? t(...v) : t.replace(/\{(\d)\}/g, (_, i) => v[i] ?? '');
}

/** Translates the fixed text of a part of the page: what is written in the HTML, not what players type. */
export function traduire(racine) {
  if (langue === 'fr') return;
  const marche = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  for (let n; (n = marche.nextNode());) {
    const t = n.data.trim();
    if (t && TEXTES[t] && !n.parentElement.closest('.titre, script, style')) n.data = n.data.replace(t, trad(t));
  }
  for (const a of ['aria-label', 'placeholder', 'title'])
    for (const e of racine.querySelectorAll(`[${a}]`)) TEXTES[e.getAttribute(a)] && e.setAttribute(a, trad(e.getAttribute(a)));
}

// ------------------------------------------------------------------ page setup, before anything is drawn
document.documentElement.lang = langue;
document.documentElement.dir = arabe ? 'rtl' : 'ltr';
if (arabe) {
  // the game's two typefaces have no Arabic: add letters to them, for the page and for text painted on banners
  const lettres = 'U+0600-06FF, U+0750-077F, U+FB50-FDFF, U+FE70-FEFF';
  const polices = [
    ['Limelight', 'arabe-titre.woff2', '400'],
    ['Josefin Sans', 'arabe-texte.woff2', '400'],
    // one entry per weight of the original: a range would hide its Latin letters and digits
    ['Josefin Sans', 'arabe-gras.woff2', '600'],
    ['Josefin Sans', 'arabe-gras.woff2', '700'],
  ].map(([nom, fichier, weight]) => {
    const f = new FontFace(nom, `url(${new URL(`./${fichier}`, import.meta.url)}) format('woff2')`, { weight, unicodeRange: lettres, display: 'block' });
    document.fonts.add(f);
    return f.load().catch(() => {});
  });
  await Promise.race([Promise.all(polices), new Promise((r) => setTimeout(r, 2500))]);
}
traduire(document.body);

const bouton = document.querySelector('#langue'),
  liste = document.querySelector('#langues');
if (bouton && liste) {
  bouton.firstElementChild.textContent = { en: 'EN', ar: 'ع', fr: 'FR' }[langue];
  liste.replaceChildren(
    ...Object.entries(LANGUES).map(([l, nom]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.lang = l;
      b.textContent = nom;
      b.setAttribute('aria-pressed', l === langue);
      b.addEventListener('click', () => (l === langue ? fermer() : changer(l)));
      return b;
    }),
  );
  const fermer = () => {
    liste.hidden = true;
    bouton.setAttribute('aria-expanded', 'false');
  };
  bouton.addEventListener('click', () => {
    liste.hidden = !liste.hidden;
    bouton.setAttribute('aria-expanded', String(!liste.hidden));
  });
  document.addEventListener('click', (e) => e.target.closest('#langue, #langues') || fermer());
  addEventListener('keydown', (e) => e.code === 'Escape' && fermer());
}
