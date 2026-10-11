/**
 * timeline.js
 * ------------------------------------------------------------------
 * The single source of truth for the whole film.
 *
 * Every line of the original transcript is represented EXACTLY as
 * provided (no text added, no text removed, no information invented).
 * For every line we attach the full production metadata requested by
 * the creative team brief: start/end time, scene, character motion,
 * camera motion, graphics, icons, on-screen text and effects.
 *
 * Time values are stored in seconds (float) so the Scene Manager can
 * do fast numeric lookups against the audio/virtual clock.
 */

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Converts "mm:ss" or "m:ss" transcript labels to seconds. */
export function toSeconds(label) {
  const parts = String(label).trim().split(':').map(Number);
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return parts[0] * 3600 + parts[1] * 60 + parts[2];
}

// ---------------------------------------------------------------------------
// Whiteboard opening (Stage 1) — 0s to WHITEBOARD_DURATION
// ---------------------------------------------------------------------------
export const WHITEBOARD_DURATION = 13; // 10–15s as requested

// ---------------------------------------------------------------------------
// Color coding for the timeline editor (purely a UI aid, not content)
// ---------------------------------------------------------------------------
export const CATEGORY_COLORS = {
  intro: '#9aa7b0',
  consent: '#4fb0c6',
  identity: '#4fb0c6',
  mood: '#6fcf97',
  pain: '#ff8a3d',
  history: '#4fb0c6',
  vitals: '#2ea7e0',
  wound: '#e05a5a',
  drain: '#e05a5a',
  nutrition: '#6fcf97',
  elimination: '#6fcf97',
  sleep: '#9b8cf0',
  allergy: '#f2c94c',
  medication: '#2ea7e0',
  breathing: '#2ea7e0',
  ambulation: '#6fcf97',
  warning: '#e05a5a',
  summary: '#2ea7e0',
  closing: '#9aa7b0',
};

/**
 * Each entry:
 *  id          unique id
 *  start/end   seconds (matches transcript timestamps exactly)
 *  speaker     'nurse' (Speaker 0 / Karim) or 'patient' (Speaker 1 / Mona)
 *  text        exact Arabic line from the transcript (verbatim)
 *  category    used for timeline color-coding only
 *  scene       background/environment state id
 *  camera      { shot, move } — cinematography for this beat
 *  nurse       character directive (gesture/position)
 *  patient     character directive (expression/position)
 *  graphic     optional HUD/medical-motion-graphic id + params
 *  transition  how we enter this beat from the previous one
 */
export const TIMELINE = [
  {
    id: 1, start: 0.0, end: 5.0, speaker: 'nurse',
    text: 'انا. انا كريم الممرض المسؤول عن رعايه حضرتك النهارده. تسمحي لي اغسل ايدي الاول؟',
    category: 'intro', scene: 'room-wide',
    camera: { shot: 'wide', move: 'static-drift' },
    nurse: { gesture: 'introduce', position: 'sink' },
    patient: { expression: 'neutral', position: 'bed-resting' },
    graphic: { id: 'handwash', params: {} },
    transition: 'whiteboard-to-motion',
  },
  {
    id: 2, start: 6.0, end: 8.0, speaker: 'patient',
    text: 'صباح النور يا ابني اتفضل.',
    category: 'consent', scene: 'room-wide',
    camera: { shot: 'medium', move: 'pan-right' },
    nurse: { gesture: 'listen', position: 'sink' },
    patient: { expression: 'warm-smile', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 3, start: 9.0, end: 14.0, speaker: 'nurse',
    text: 'متشكر. لو سمحتي قولي لي اسم حضرتك بالكامل وانا هطابقه على السوار اللي في ايدك.',
    category: 'identity', scene: 'bedside',
    camera: { shot: 'medium', move: 'dolly-in' },
    nurse: { gesture: 'point-wristband', position: 'bedside' },
    patient: { expression: 'neutral', position: 'bed-resting' },
    graphic: { id: 'patientFile', params: { field: 'wristband' } },
    transition: 'draw-on',
  },
  {
    id: 4, start: 14.0, end: 16.0, speaker: 'patient',
    text: 'اسمي منى احمد حسن.',
    category: 'identity', scene: 'bedside',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'neutral-speak', position: 'bed-resting' },
    graphic: { id: 'patientFile', params: { field: 'name', value: 'منى أحمد حسن' } },
    transition: 'zoom-match-cut',
  },
  {
    id: 5, start: 17.0, end: 28.0, speaker: 'nurse',
    text: 'تمام مطابق. النهارده ثالث يوم بعد عمليه الزائده الدوديه هسالك شويه اسئله عن حالتك وهقيس العلامات الحيويه وافحص الجرح وبعدين اشرح لك الخطه بتاعت النهارده موافقه؟',
    category: 'consent', scene: 'bedside',
    camera: { shot: 'medium', move: 'push-in' },
    nurse: { gesture: 'explain-checklist', position: 'bedside' },
    patient: { expression: 'attentive', position: 'bed-resting' },
    graphic: { id: 'checklist', params: { items: ['أسئلة عن الحالة', 'قياس العلامات الحيوية', 'فحص الجرح', 'شرح خطة اليوم'] } },
    transition: 'mask-reveal',
  },
  {
    id: 6, start: 29.0, end: 30.0, speaker: 'patient',
    text: 'اه موافقه.',
    category: 'consent', scene: 'bedside',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'nod', position: 'bedside' },
    patient: { expression: 'nod-agree', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 7, start: 30.0, end: 36.0, speaker: 'nurse',
    text: 'واثناء فحص الجرح تحبي زميلتي الممرضه تكون موجوده معانا وهقفل الستاره عشان خصوصيه حضرتك.',
    category: 'consent', scene: 'bedside',
    camera: { shot: 'wide', move: 'tracking' },
    nurse: { gesture: 'point-curtain', position: 'curtain' },
    patient: { expression: 'reassured', position: 'bed-resting' },
    graphic: { id: 'curtain', params: { action: 'close' } },
    transition: 'camera-move',
  },
  {
    id: 8, start: 36.0, end: 39.0, speaker: 'patient',
    text: 'ايوه يا ريت ربنا يخليك شكرا على ذوقك.',
    category: 'consent', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'smile', position: 'bedside' },
    patient: { expression: 'grateful', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 9, start: 40.0, end: 42.0, speaker: 'nurse',
    text: 'عامله ايه الصبح؟ شكلك تعبانه شويه.',
    category: 'mood', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'push-in' },
    nurse: { gesture: 'concerned-lean', position: 'bedside' },
    patient: { expression: 'tired', position: 'bed-resting' },
    graphic: null,
    transition: 'zoom-match-cut',
  },
  {
    id: 10, start: 42.0, end: 46.0, speaker: 'patient',
    text: 'انا تعبانه شويه ولسه حاسه بوجع حوالين مكان الجرح.',
    category: 'mood', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'mild-pain', position: 'bed-resting' },
    graphic: { id: 'painPulseHint', params: { area: 'abdomen-right' } },
    transition: 'slide',
  },
  {
    id: 11, start: 47.0, end: 49.0, speaker: 'nurse',
    text: 'سلامتك يا مدام منى. اوصفي لي الوجع ده.',
    category: 'pain', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'reassure', position: 'bedside' },
    patient: { expression: 'mild-pain', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 12, start: 50.0, end: 56.0, speaker: 'patient',
    text: 'وجع مستمر زي ثقل كده حوالين الجرح. بدا بعد العمليه على طول وزاد شويه بشويه.',
    category: 'pain', scene: 'bedside-curtained',
    camera: { shot: 'extreme-close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'describe-pain', position: 'bed-resting' },
    graphic: { id: 'woundCrossSection', params: { mode: 'hint-throb' } },
    transition: 'mask-reveal',
  },
  {
    id: 13, start: 57.0, end: 58.0, speaker: 'nurse',
    text: 'امتى بيزيد الوجع؟',
    category: 'pain', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'ask', position: 'bedside' },
    patient: { expression: 'mild-pain', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 14, start: 58.0, end: 62.0, speaker: 'patient',
    text: 'لما بقوم من السرير او لما اكح او لما اغير وضعيتي.',
    category: 'pain', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'tracking' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'wince-move', position: 'shift-position' },
    graphic: { id: 'motionTriggers', params: { triggers: ['قيام', 'كحة', 'تغيير وضعية'] } },
    transition: 'slide',
  },
  {
    id: 15, start: 63.0, end: 69.0, speaker: 'nurse',
    text: 'ولو قسنا الوجع من صفر ل 10 صفر يعني ما فيش وجع و10 اشد وجع تقدريه بكم دلوقت؟',
    category: 'pain', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'push-in' },
    nurse: { gesture: 'present-scale', position: 'bedside' },
    patient: { expression: 'thinking', position: 'bed-resting' },
    graphic: { id: 'painScale', params: { reveal: true, value: null } },
    transition: 'draw-on',
  },
  {
    id: 16, start: 70.0, end: 71.0, speaker: 'patient',
    text: '6 من 10.',
    category: 'pain', scene: 'bedside-curtained',
    camera: { shot: 'extreme-close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'moderate-pain', position: 'bed-resting' },
    graphic: { id: 'painScale', params: { reveal: true, value: 6 } },
    transition: 'zoom-match-cut',
  },
  {
    id: 17, start: 71.0, end: 72.0, speaker: 'nurse',
    text: 'وايه اللي بيخففه؟',
    category: 'pain', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'ask', position: 'bedside' },
    patient: { expression: 'moderate-pain', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 18, start: 73.0, end: 77.0, speaker: 'patient',
    text: 'لما اسند بطني بمخده واخذ المسكن الوجع بينزل لثلاثه تقريبا.',
    category: 'pain', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'relief', position: 'hug-pillow' },
    graphic: { id: 'painScale', params: { reveal: true, value: 3 } },
    transition: 'slide',
  },
  {
    id: 19, start: 78.0, end: 86.0, speaker: 'nurse',
    text: 'كويس جدا دي معلومه مهمه وهسجلها ممكن اسال حضرتك الاعراض بدات ازاي قبل ما تدخلي المستشفى? عايزه اتاكد ان الملف مطابق لكلامك.',
    category: 'history', scene: 'bedside-curtained',
    camera: { shot: 'over-the-shoulder', move: 'static' },
    nurse: { gesture: 'write-note', position: 'bedside' },
    patient: { expression: 'attentive', position: 'bed-resting' },
    graphic: { id: 'patientFile', params: { field: 'note', value: 'تسجيل أوصاف الألم' } },
    transition: 'mask-reveal',
  },
  {
    id: 20, start: 88.0, end: 98.0, speaker: 'patient',
    text: 'الوجع بدا من ثلاث ايام حوالين السره وبعدين نزل لتحت في الناحيه اليمين وبقى اشد. كنت فاقده الشهيه ورجعت مرتين. وجات لي حراره.',
    category: 'history', scene: 'flashback-timeline',
    camera: { shot: 'wide', move: 'pan-left' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'recall', position: 'bed-resting' },
    graphic: { id: 'symptomTimeline', params: { steps: ['ألم حول السرة', 'انتقال لليمين واشتداد', 'فقدان شهية', 'قيء مرتين', 'حرارة'] } },
    transition: 'camera-move',
  },
  {
    id: 21, start: 99.0, end: 108.0, speaker: 'nurse',
    text: 'متشكر على التوضيح ده مطابق تماما للي مكتوب في الملف. دلوقت هقيس الحراره والنبض والضغط والتنفس لو سمحتي ارتاحي.',
    category: 'vitals', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'dolly-in' },
    nurse: { gesture: 'prepare-equipment', position: 'bedside' },
    patient: { expression: 'relax', position: 'settle-back' },
    graphic: { id: 'checklist', params: { items: ['الحرارة', 'النبض', 'الضغط', 'التنفس'], confirm: true } },
    transition: 'mask-reveal',
  },
  {
    id: 22, start: 108.0, end: 109.0, speaker: 'patient',
    text: 'حاضر.',
    category: 'vitals', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'nod', position: 'bedside' },
    patient: { expression: 'calm', position: 'settle-back' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 23, start: 109.0, end: 121.0, speaker: 'nurse',
    text: 'الحراره 37.8 يعني عاليه شويه النبض 92 في الدقيقه منتظم ومتوسط القوه. التنفس 20 في الدقيقه والضغط 118 على 76.',
    category: 'vitals', scene: 'bedside-curtained',
    camera: { shot: 'top-view', move: 'push-in' },
    nurse: { gesture: 'measure-vitals', position: 'bedside' },
    patient: { expression: 'calm', position: 'settle-back' },
    graphic: {
      id: 'vitalsSequence',
      params: {
        steps: [
          { tool: 'thermometer', reading: '37.8°C', status: 'slightly-high' },
          { tool: 'pulse', reading: '92 bpm', status: 'normal', note: 'منتظم ومتوسط القوة' },
          { tool: 'respiration', reading: '20/min', status: 'normal' },
          { tool: 'bloodPressure', reading: '118/76', status: 'normal' },
        ],
      },
    },
    transition: 'draw-on',
  },
  {
    id: 24, start: 122.0, end: 123.0, speaker: 'patient',
    text: 'الارقام دي كويسه يا كريم?',
    category: 'vitals', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'curious', position: 'settle-back' },
    graphic: { id: 'vitalsMonitor', params: { summary: true } },
    transition: 'slide',
  },
  {
    id: 25, start: 124.0, end: 137.0, speaker: 'nurse',
    text: 'العلامات مستقره بشكل عام بس الحراره عاليه شويه وده ممكن يحصل بعد جراحه التهاب مسكوب عشان كده هنراقبها كويس وهقيسها ثاني كمان كم ساعه. هفحص الجرح دلوقت لو حسيتي باي انزعاج قولي لي فورا.',
    category: 'vitals', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'reassure-explain', position: 'bedside' },
    patient: { expression: 'attentive', position: 'settle-back' },
    graphic: { id: 'warningIcon', params: { icon: 'temperature', level: 'watch', label: 'سيُعاد القياس بعد ساعات' } },
    transition: 'mask-reveal',
  },
  {
    id: 26, start: 138.0, end: 138.0, speaker: 'patient',
    text: 'ماشي.',
    category: 'vitals', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'nod', position: 'bedside' },
    patient: { expression: 'calm', position: 'settle-back' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 27, start: 139.0, end: 153.0, speaker: 'nurse',
    text: 'الجرح في اسفل البطن الناحيه اليمين ومايل ناحيه النصف ومقفول بالغرز ونظيف. ارضيه الجرح لونها وردي والجلد حواليه احمر شويه بس سليم. على الشاش كميه صغيره من سائل مخلوط بدم خفيف من غير ريحه وحشه.',
    category: 'wound', scene: 'wound-exam',
    camera: { shot: 'extreme-close-up', move: 'zoom-cinematic' },
    nurse: { gesture: 'examine-wound', position: 'bedside' },
    patient: { expression: 'calm', position: 'reveal-wound' },
    graphic: {
      id: 'woundCrossSection',
      params: {
        layers: ['جلد', 'غرز', 'احمرار خفيف', 'إفراز خفيف على الشاش'],
        location: 'أسفل البطن - الناحية اليمنى، مائل نحو المنتصف',
        floorColor: 'pink-healthy',
      },
    },
    transition: 'zoom-match-cut',
  },
  {
    id: 28, start: 153.0, end: 154.0, speaker: 'patient',
    text: 'ده طبيعي?',
    category: 'wound', scene: 'wound-exam',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'curious', position: 'reveal-wound' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 29, start: 154.0, end: 182.0, speaker: 'nurse',
    text: 'ايوه ده شائع في المرحله دي بس هفضل اتابع الاحمرار لو الاحمرار زاد او الجلد سخن او طلع صديد او ريحه وحشه. دي علامات التهاب لازم نبلغ عنها فورا. وده المصرف المقفول جنب الجرح جمع حوالي 40 مللي من سائل خفيف فيه دم بسيط في اخر 24 ساعه من غير ريحه. هسجل الكميه واللون والريحه وهتاكد ان الخرطوم مش مسدود ومش مشدود.',
    category: 'drain', scene: 'wound-exam',
    camera: { shot: 'close-up', move: 'tracking' },
    nurse: { gesture: 'inspect-drain', position: 'bedside' },
    patient: { expression: 'calm', position: 'reveal-wound' },
    graphic: {
      id: 'infectionWarning',
      params: { icons: ['حرارة', 'احمرار', 'صديد', 'رائحة'], severity: 'watch' },
      secondary: { id: 'closedDrain', params: { volume: '40 مل', color: 'serosanguinous', hours: 24, tubeStatus: 'سالك وغير مشدود' } },
    },
    transition: 'mask-reveal',
  },
  {
    id: 30, start: 183.0, end: 184.0, speaker: 'patient',
    text: 'وهي يتشال امتى?',
    category: 'drain', scene: 'wound-exam',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'curious', position: 'reveal-wound' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 31, start: 184.0, end: 193.0, speaker: 'nurse',
    text: 'ده قرار الدكتور الجراح حسب كميه التصريف وحاله حضرتك. وانا هبلغه بالقياسات. شهيتك واكلك عاملين ايه?',
    category: 'nutrition', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'pull-out' },
    nurse: { gesture: 'reassure-explain', position: 'bedside' },
    patient: { expression: 'calm', position: 'bed-resting' },
    graphic: { id: 'patientFile', params: { field: 'surgeonDecision', value: 'قرار الطبيب الجراح' } },
    transition: 'camera-move',
  },
  {
    id: 32, start: 193.0, end: 200.0, speaker: 'patient',
    text: 'شهيتي اقل من العاده باكل ثلاث وجبات صغيرين اكله خفيف وبشرب حوالي لتر سوائل في اليوم.',
    category: 'nutrition', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'neutral-speak', position: 'bed-resting' },
    graphic: { id: 'nutritionCard', params: { meals: 3, portion: 'خفيفة', fluids: '1 لتر/يوم' } },
    transition: 'slide',
  },
  {
    id: 33, start: 200.0, end: 209.0, speaker: 'nurse',
    text: 'كويس انك بتاكلي بس محتاجين نزود السوائل شويه بشويه لحد اللتر ونصف زي عادتك الا لو الدكتور قال غير كده. والاخراج عامل ايه?',
    category: 'nutrition', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'present-goal', position: 'bedside' },
    patient: { expression: 'attentive', position: 'bed-resting' },
    graphic: { id: 'nutritionCard', params: { fluids: '1 لتر/يوم', targetFluids: '1.5 لتر/يوم', animateTarget: true } },
    transition: 'mask-reveal',
  },
  {
    id: 34, start: 209.0, end: 214.0, speaker: 'patient',
    text: 'دخلت الحمام مره واحده بس بعد العمليه والبول حوالي اربع مرات في اليوم.',
    category: 'elimination', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'neutral-speak', position: 'bed-resting' },
    graphic: { id: 'eliminationCard', params: { bowel: '1 مرة بعد العملية', urine: '4 مرات/يوم' } },
    transition: 'slide',
  },
  {
    id: 35, start: 214.0, end: 225.0, speaker: 'nurse',
    text: 'متشكر ده اقل شويه من عادتك قبل المرض مره في اليوم للبراز وخمس لست مرات للبول. هنتابع ده وشرب السوائل هيساعد. ونومك عامل ايه?',
    category: 'elimination', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'compare-baseline', position: 'bedside' },
    patient: { expression: 'attentive', position: 'bed-resting' },
    graphic: { id: 'eliminationCard', params: { baselineBowel: '1 مرة/يوم', baselineUrine: '5-6 مرات/يوم', compare: true } },
    transition: 'mask-reveal',
  },
  {
    id: 36, start: 226.0, end: 230.0, speaker: 'patient',
    text: 'بنام حوالي خمس ساعات بس عشان الوجع وحركه المستشفى كنت بنام سبع ساعات.',
    category: 'sleep', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'tired', position: 'bed-resting' },
    graphic: { id: 'sleepCard', params: { current: '5 ساعات', baseline: '7 ساعات', cause: 'الوجع وحركة المستشفى' } },
    transition: 'slide',
  },
  {
    id: 37, start: 231.0, end: 244.0, speaker: 'nurse',
    text: 'هحاول انظم مواعيد الادويه والزيارات عشان اقلل مقاطعه نومك. وهنديك المسكن قبل النوم عشان ترتاحي اكثر. وللاستضاح بس ما فيش عندك حساسيه من اي دواء او اكل وما اخذتيش نقل دم قبل كده صح?',
    category: 'allergy', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'push-in' },
    nurse: { gesture: 'ask-safety', position: 'bedside' },
    patient: { expression: 'attentive', position: 'bed-resting' },
    graphic: { id: 'checklist', params: { items: ['تنظيم مواعيد الأدوية والزيارات', 'مسكن قبل النوم', 'حساسية دواء/طعام؟', 'نقل دم سابق؟'] } },
    transition: 'mask-reveal',
  },
  {
    id: 38, start: 245.0, end: 249.0, speaker: 'patient',
    text: 'وكمان ما فيش عندي سكر ولا ضغط ولا امراض قلب او كلا.',
    category: 'allergy', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'neutral-speak', position: 'bed-resting' },
    graphic: { id: 'patientFile', params: { field: 'history', value: 'لا سكر / لا ضغط / لا أمراض قلب أو كلى' } },
    transition: 'slide',
  },
  {
    id: 39, start: 250.0, end: 268.0, speaker: 'nurse',
    text: 'ممتاز. ووالده حضرتك عندها ضغط وسكر مضبوط? ده هيبقى مهم لمتابعتك بعدين مع الدكتور. خليني اشرح لك ادويتك. السيف ترايكسون جرام كل 12 ساعه. والميترانيدازول 500 مللي كل ثمان ساعات. دول مضادين حيويين بيعالجوا العدوى ويمنعوها تنتشر بعد ما الزائده اتخرمت.',
    category: 'medication', scene: 'medication-panel',
    camera: { shot: 'medium', move: 'dolly-in' },
    nurse: { gesture: 'present-medicine-card', position: 'bedside' },
    patient: { expression: 'attentive', position: 'bed-resting' },
    graphic: {
      id: 'medicineCard',
      params: {
        cards: [
          { name: 'سيفترياكسون', dose: '1 جم كل 12 ساعة', type: 'antibiotic' },
          { name: 'ميترونيدازول', dose: '500 مجم كل 8 ساعات', type: 'antibiotic' },
        ],
        animation: 'reduce-bacteria',
        note: 'تعالج العدوى بعد التهاب/انثقاب الزائدة وتمنع انتشارها',
      },
    },
    transition: 'draw-on',
  },
  {
    id: 40, start: 269.0, end: 270.0, speaker: 'patient',
    text: 'وباقي الادويه?',
    category: 'medication', scene: 'medication-panel',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'curious', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 41, start: 270.0, end: 282.0, speaker: 'nurse',
    text: 'الباراسيتامول جرام في الوريد كل ثمان ساعات عشان يخفف الوجع والحرارة. والبانطوبرازول 40 مللي مره في اليوم عشان يحمي المعده. وحضرتك بتاخذي اي ادويه او اعشاب من بره المستشفى?',
    category: 'medication', scene: 'medication-panel',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'present-medicine-card', position: 'bedside' },
    patient: { expression: 'attentive', position: 'bed-resting' },
    graphic: {
      id: 'medicineCard',
      params: {
        cards: [
          { name: 'باراسيتامول', dose: '1 جم وريدي كل 8 ساعات', type: 'analgesic', note: 'لتخفيف الألم والحرارة' },
          { name: 'بانتوبرازول', dose: '40 مجم مرة يوميًا', type: 'gastro-protective', note: 'لحماية المعدة' },
        ],
      },
    },
    transition: 'mask-reveal',
  },
  {
    id: 42, start: 282.0, end: 284.0, speaker: 'patient',
    text: 'لا ما باخذش حاجه.',
    category: 'medication', scene: 'medication-panel',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'calm', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 43, start: 284.0, end: 295.0, speaker: 'nurse',
    text: 'كويس ويا ريت ما تاخذيش اي حاجه من غير ما تقولي لي. دلوقت هعلمك طريقه تقلل وجع الحركه حطي المخده دي على بطنك وامسكيها بايديك لما تكحي او تقومي جربي معايا.',
    category: 'breathing', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'teach-splinting', position: 'bedside' },
    patient: { expression: 'curious', position: 'hold-pillow' },
    graphic: { id: 'splintingDemo', params: { object: 'pillow', action: 'hug-on-cough' } },
    transition: 'mask-reveal',
  },
  {
    id: 44, start: 296.0, end: 296.0, speaker: 'patient',
    text: 'كده?',
    category: 'breathing', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'confirm', position: 'bedside' },
    patient: { expression: 'trying', position: 'hold-pillow' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 45, start: 297.0, end: 307.0, speaker: 'nurse',
    text: 'ممتاز دي اسمها اسناد الجرح. دلوقت خذي نفس عميق من مناخيرك احبسيه ثلاث ثواني وبعدين طلعيه بالراحه. كرريه 10 مرات كل ساعه وانت صاحيه.',
    category: 'breathing', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'push-in' },
    nurse: { gesture: 'demonstrate-breathing', position: 'bedside' },
    patient: { expression: 'focused-breathing', position: 'hold-pillow' },
    graphic: { id: 'breathingLungs', params: { phases: ['شهيق عميق', 'حبس 3 ثوان', 'زفير بالراحة'], repeat: 10, frequency: 'كل ساعة' } },
    transition: 'draw-on',
  },
  {
    id: 46, start: 307.0, end: 308.0, speaker: 'patient',
    text: 'وده ليه مهم?',
    category: 'breathing', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside' },
    patient: { expression: 'curious', position: 'hold-pillow' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 47, start: 309.0, end: 326.0, speaker: 'nurse',
    text: 'عشان يمنع التهاب الرئه وانكماش الحويصلات بعد الجراح ويساعد على تنظيف الصدر. كمان هنبدا نمشي. هساعدك تقعدي على طرف السرير الاول وبعدين نمشي كم خطوه. الحركه بدري بتحسن الدوره الدموية وبتنشط الامعاء وبتقلل خطر الجلطات.',
    category: 'ambulation', scene: 'ambulation',
    camera: { shot: 'wide', move: 'tracking' },
    nurse: { gesture: 'assist-mobilize', position: 'bedside-to-floor' },
    patient: { expression: 'determined', position: 'sit-stand-walk' },
    graphic: {
      id: 'ambulationSequence',
      params: { steps: ['جلوس على طرف السرير', 'وقوف', 'مشي خطوات قليلة'], benefits: ['تحسين الدورة الدموية', 'تنشيط الأمعاء', 'تقليل خطر الجلطات'] },
      secondary: { id: 'alveoliExpansion', params: {} },
    },
    transition: 'camera-move',
  },
  {
    id: 48, start: 326.0, end: 327.0, speaker: 'patient',
    text: 'فالجرح يوجعني.',
    category: 'ambulation', scene: 'ambulation',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'listen', position: 'bedside-to-floor' },
    patient: { expression: 'worried', position: 'sit-stand-walk' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 49, start: 328.0, end: 345.0, speaker: 'nurse',
    text: 'ده طبيعي هاديك المسكن قبل المشي بوقت كافي وهابقى جنبك. والاهم تقولي لي فورا لو ظهر اي علامه من دول. وجع شديد جدا ومفاجئ انتفاخ جديد في البطن رجوع متكرر ارتفاع في الحراره نزيف او صديد من الجرح ضيق في النفس او وجع وتورم في الرجل.',
    category: 'warning', scene: 'ambulation',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'warn-list', position: 'bedside-to-floor' },
    patient: { expression: 'attentive', position: 'sit-stand-walk' },
    graphic: {
      id: 'warningIcon',
      params: {
        level: 'alert',
        items: [
          'ألم شديد ومفاجئ', 'انتفاخ جديد في البطن', 'قيء متكرر',
          'ارتفاع الحرارة', 'نزيف أو صديد من الجرح', 'ضيق تنفس', 'ألم وتورم بالرجل',
        ],
      },
    },
    transition: 'mask-reveal',
  },
  {
    id: 50, start: 346.0, end: 347.0, speaker: 'patient',
    text: 'حاضر هقول لك على طول.',
    category: 'warning', scene: 'ambulation',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'nod', position: 'bedside-to-floor' },
    patient: { expression: 'reassured', position: 'sit-stand-walk' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 51, start: 348.0, end: 365.0, speaker: 'nurse',
    text: 'خلينا نلخص خطتنا. هنقيس العلامات الحيويه بانتظام وندي المضادات الحيويه والمسكنات في مواعيدها ونراقب الجرح والمصرف ونزود السوائل ونمشي ونعمل التنفس العميق واسناد البطن. وانا هبلغ الدكتور بالحراره واحمرار الجرح وكميه التصريف.',
    category: 'summary', scene: 'summary-panel',
    camera: { shot: 'wide', move: 'pull-out' },
    nurse: { gesture: 'present-summary', position: 'bedside' },
    patient: { expression: 'calm', position: 'bed-resting' },
    graphic: {
      id: 'summaryTimeline',
      params: {
        items: [
          'قياس العلامات الحيوية بانتظام', 'المضادات الحيوية والمسكنات في مواعيدها',
          'متابعة الجرح والمصرف', 'زيادة السوائل تدريجيًا', 'المشي', 'التنفس العميق واسناد الجرح',
          'إبلاغ الطبيب بالحرارة واحمرار الجرح وكمية التصريف',
        ],
      },
    },
    transition: 'draw-on',
  },
  {
    id: 52, start: 366.0, end: 368.0, speaker: 'patient',
    text: 'متشكر قوي يا كريم حسيت بطمانينه.',
    category: 'closing', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'static' },
    nurse: { gesture: 'smile', position: 'bedside' },
    patient: { expression: 'grateful-relieved', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 53, start: 369.0, end: 376.0, speaker: 'nurse',
    text: 'العفو يا مدام منى ده الجرس جنبك دوسي عليه في اي وقت وهرجع اتابعك قريب. عندك اي سؤال قبل ما امشي?',
    category: 'closing', scene: 'bedside-curtained',
    camera: { shot: 'medium', move: 'pull-out' },
    nurse: { gesture: 'point-call-bell', position: 'bedside' },
    patient: { expression: 'content', position: 'bed-resting' },
    graphic: { id: 'callBell', params: {} },
    transition: 'mask-reveal',
  },
  {
    id: 54, start: 377.0, end: 378.0, speaker: 'patient',
    text: 'لا متشكر جدا.',
    category: 'closing', scene: 'bedside-curtained',
    camera: { shot: 'close-up', move: 'static' },
    nurse: { gesture: 'nod', position: 'bedside' },
    patient: { expression: 'grateful', position: 'bed-resting' },
    graphic: null,
    transition: 'slide',
  },
  {
    id: 55, start: 379.0, end: 381.0, speaker: 'nurse',
    text: 'سلامتك الف سلامه عليك ان شاء الله.',
    category: 'closing', scene: 'room-wide',
    camera: { shot: 'wide', move: 'pull-out' },
    nurse: { gesture: 'wave-goodbye', position: 'door' },
    patient: { expression: 'warm-smile', position: 'bed-resting' },
    graphic: null,
    transition: 'camera-move',
  },
];

export const FILM_DURATION = TIMELINE[TIMELINE.length - 1].end + 2; // tail padding

/**
 * Finds the active (or most recently active) segment for time `t`.
 * TIMELINE is sorted and non-overlapping, so a binary search on `start`
 * followed by a small adjustment is enough. Falls back to the previous
 * segment during the small silent gaps between lines (so the last
 * camera/graphic state holds rather than flashing to blank).
 */
export function findSegmentAt(t) {
  if (t < TIMELINE[0].start) return null;
  let lo = 0, hi = TIMELINE.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (TIMELINE[mid].start <= t) lo = mid; else hi = mid - 1;
  }
  return TIMELINE[lo];
}
