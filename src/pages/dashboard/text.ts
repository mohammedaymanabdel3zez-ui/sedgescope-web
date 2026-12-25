import type { EventState, Reason } from '../../api/types'
import type { PatchStatus, VisitKind } from '../../api/rules'

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
const word = (n: number) => WORDS[n] ?? String(n)
const pad = (n: number) => String(n).padStart(2, '0')
const dateFormat = (locale: string) => new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' })
const timeFormat = (locale: string) => new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' })
const enDate = dateFormat('en-GB'), enTime = timeFormat('en-GB'), arDate = dateFormat('ar-EG'), arTime = timeFormat('ar-EG')

const enStates: Record<EventState, string> = { completed: 'Cycle finished', skipped: 'Skipped', unresolved: 'Not confirmed', failed: 'Failed', pending: 'Waiting for the result' }
const enReasons: Record<Reason, string> = {
  cropClose: 'The crop is too close', baseHidden: 'The base is hidden', declined: 'Skipped by the operator', timeout: 'Nobody confirmed in time', paused: 'The session was paused',
  linkLost: 'The link was lost', stopped: 'The cart stopped', noFeedback: 'The tool sent no answer', toolFault: 'Tool fault',
}
const enStatus: Record<PatchStatus, string> = { regrown: 'shoots visible again', unmatched: 'marker missing at the visit', unsure: 'visit result unclear', clear: 'no shoots at the last visit', waiting: 'waiting for a visit' }
const enVisits: Record<VisitKind, string> = { unmatched: 'Marker missing, not scored', visible: 'Shoots visible again', clear: 'No shoots visible', unsure: 'Could not tell' }

export type Totals = { completed: number; skipped: number; unresolved: number; failed: number }

export const en = {
  lang: 'en', dir: 'ltr' as 'ltr' | 'rtl',
  num: (n: number) => String(n),
  pad,
  date: (t: string) => enDate.format(new Date(t)),
  time: (t: string) => enTime.format(new Date(t)),
  list: (parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(', '),
  /** Labels such as "Patch 01" and "Cart 01" come from the server in English. */
  name: (label: string) => label,
  crop: (crop: string) => crop,
  feddan: (n: number) => `${n} feddan`,
  day: (n: number) => `Day ${n}`,
  state: (s: EventState) => enStates[s] ?? s,
  reason: (r: Reason) => enReasons[r] ?? r,
  status: enStatus,
  visit: enVisits,
  visitTitle: (label: string, kind: VisitKind) => `${label}, ${enVisits[kind].toLowerCase()}`,

  home: 'SedgeScope home', dashboard: 'Dashboard', sample: 'Sample data',
  field: 'Field', sessions: 'Sessions', visits: 'Return visits', export: 'Export',
  retry: 'Try again', loadHint: 'Check that the server is running and that you are online, then try again.',
  fieldError: 'The field did not load', sessionsError: 'The sessions did not load', sessionError: 'The session did not load', visitsError: 'The visits did not load',
  loading: 'Loading',
  chooseField: 'Choose a field', fieldsError: 'The fields did not load', noFields: 'No fields yet', noFieldsText: 'Fields appear here after they are added in the app and synced.',
  noField: 'No field with this number', noFieldText: 'The address may be mistyped, or the field was removed.', firstField: 'Open the first field',
  newer: 'Newer', older: 'Older', pages: 'Pages',

  mapOf: (field: string) => `Row map of ${field}`, mapLabel: 'Row map, sketch only',
  onMap: (label: string, row: number, status: PatchStatus) => `${label}, row ${row}, ${enStatus[status]}`,
  heading: (patches: number, scored: number, regrown: number) =>
    !patches ? 'No patches marked yet' : !scored ? 'No return visits scored yet' : !regrown ? 'No regrowth seen so far' : `${word(regrown)} ${regrown === 1 ? 'patch' : 'patches'} grew back`,
  scoredSoFar: (n: number) => `${word(n)} matched ${n === 1 ? 'visit' : 'visits'} so far.${n < 10 ? ' Too few to call it a trend.' : ''}`,
  noPatches: 'Patches appear here after the first session is synced from the app.',
  scoredPatches: 'Patches with a scored return', none: 'None', days: 'Days since treatment', daysAtVisit: 'Days since treatment, at the visit',
  regrownRow: (label: string) => `${label}, shoots visible again`,
  regrownText: (row: number, marker: string, day: number) => `Row ${pad(row)}, marker ${marker}, day ${day}`,
  unmatchedRow: (label: string) => `${label}, unmatched visit`, unmatchedText: 'Marker missing, kept out of the totals',
  session: (id: string) => `Session ${id}`,
  decisionsFrom: (n: number, cart: string) => `${word(n)} ${n === 1 ? 'decision' : 'decisions'} saved from ${cart}`,
  conflictRow: (id: string) => `Event ${id} has two versions`, disagree: 'Cart and phone disagree',
  openPatch: (label: string) => `Open ${label.toLowerCase()}`,

  backToField: 'Back to the field', noPatch: 'No patch with this number', noPatchText: 'It may belong to another field.',
  rowMarker: (row: number, marker: string) => `Row ${pad(row)}, marker ${marker}`,
  history: 'History', treated: 'Tool cycle finished', noVisit: 'No return visit recorded yet.',
  disclaimer: 'A finished cycle means the tool moved. It does not prove the tubers are gone.',

  sessionsSub: 'Newest first. Open one to see its decisions.',
  noSessions: 'No sessions yet', noSessionsText: 'Sessions appear here after the first one is synced from the app.',
  noSessionsPage: 'No sessions on this page', newestSessions: 'Go to the newest sessions',
  decisionCount: (n: number) => `${word(n).toLowerCase()} ${n === 1 ? 'decision' : 'decisions'}`,
  backToSessions: 'Back to the sessions', noSession: 'No session with this number', noSessionText: 'It may not be synced from the app yet.',
  decisions: 'Decisions', noDecisions: 'No decisions were saved in this session.',
  totals: (t: Totals) => ([[t.completed, 'finished'], [t.skipped, 'skipped'], [t.unresolved, 'not confirmed'], [t.failed, 'failed']] as const).filter(([n]) => n).map(([n, s]) => `${n} ${s}`).join(', '),
  held: (n: number) => `${word(n)} ${n === 1 ? 'event has' : 'events have'} two versions, kept out of these counts.`,
  eventTitle: (id: string, s: EventState) => `${id}, ${(enStates[s] ?? s).toLowerCase()}`,
  twoVersions: (id: string) => `${id}, two versions`, phone: 'Phone', cart: 'Cart',

  visitsSub: 'Newest first. A visit with a missing marker or an unclear result is listed but never scored.',
  patch: 'Patch', allPatches: 'All patches',
  noVisits: 'No return visits yet', noVisitsText: 'Visits appear here after someone checks a marked patch and the app is synced.',
  noVisitsPage: 'No visits on this page.', newestVisits: 'Go to the newest visits',
  noVisitsFor: (label: string) => `No return visit recorded for ${label} yet.`,

  exportText: 'Download the patches and return visits as a CSV file. It opens in Excel.',
  exportNote: 'Every visit has its own line. Visits with a missing marker are included and marked as not scored.',
  exportSample: 'These are sample records, not field results. Every line in the file says so.',
  nothingToExport: 'Nothing to export yet', patches: 'Patches', unmatchedVisits: 'Marker missing', download: 'Download the CSV file', yes: 'Yes', no: 'No',
  columns: { field: 'Field', patchId: 'Patch ID', patch: 'Patch', row: 'Row', marker: 'Marker', treated: 'Tool cycle finished', visitId: 'Visit ID', visited: 'Visit time', day: 'Days since treatment', found: 'Marker found', result: 'Result', scored: 'Scored in the totals', note: 'Note' },
}
export type Text = typeof en

const num = (n: number) => n.toLocaleString('ar-EG', { useGrouping: false })
/** Arabic counts: one, two, 3 to 10 with the plural, then the singular again. */
const count = (n: number, one: string, two: string, few: string, many: string) =>
  n === 1 ? one : n === 2 ? two : `${num(n)} ${Number.isInteger(n) && n % 100 >= 3 && n % 100 <= 10 ? few : many}`
const decisions = (n: number) => n ? count(n, 'قرار واحد', 'قرارين', 'قرارات', 'قرار') : 'مفيش قرارات'

const arStates: Record<EventState, string> = { completed: 'العربية اشتغلت هنا', skipped: 'اتسابت', unresolved: 'مش متأكدين', failed: 'ما كملتش', pending: 'مستنيين النتيجة' }
const arReasons: Record<Reason, string> = {
  cropClose: 'المحصول قريب زيادة', baseHidden: 'أصل النبات مش باين', declined: 'المشغّل سابها', timeout: 'محدش وافق في الوقت', paused: 'الشغل كان واقف',
  linkLost: 'الاتصال فصل', stopped: 'العربية وقفت', noFeedback: 'السن ما ردش', toolFault: 'عطل في السن',
}
const arStatus: Record<PatchStatus, string> = { regrown: 'طلع ورق تاني', unmatched: 'ما اتلقتش في الزيارة', unsure: 'نتيجة الزيارة مش باينة', clear: 'مفيش ورق في آخر زيارة', waiting: 'مستنية زيارة' }
const arVisits: Record<VisitKind, string> = { unmatched: 'العلامة مش موجودة، مش محسوبة', visible: 'طلع ورق تاني', clear: 'مفيش ورق باين', unsure: 'مش باين' }
const arCrops: Record<string, string> = { maize: 'درة', tomato: 'طماطم', cotton: 'قطن', other: 'حاجة تانية' }

// Egyptian dialect. The wording follows docs/reference/i18n.ts, where a patch is "العلامة" and the marker is on "الوتد".
export const ar: Text = {
  lang: 'ar', dir: 'rtl',
  num, pad: num,
  date: t => arDate.format(new Date(t)),
  time: t => arTime.format(new Date(t)),
  list: parts => parts.filter(Boolean).join('، '),
  name: label => label.replace(/^(Patch|Cart) (\d+)$/, (_, kind, n) => `${kind === 'Cart' ? 'العربية' : 'العلامة'} ${num(Number(n))}`),
  crop: crop => arCrops[crop] ?? crop,
  feddan: n => count(n, 'فدان واحد', 'فدانين', 'فدادين', 'فدان'),
  day: n => n ? `بعد ${count(n, 'يوم واحد', 'يومين', 'أيام', 'يوم')}` : 'في نفس اليوم',
  state: s => arStates[s] ?? s,
  reason: r => arReasons[r] ?? r,
  status: arStatus,
  visit: arVisits,
  visitTitle: (label, kind) => `${label}، ${kind === 'unmatched' ? 'مش موجودة ومش محسوبة' : arVisits[kind]}`,

  home: 'الصفحة الرئيسية', dashboard: 'لوحة المتابعة', sample: 'بيانات تجريبية',
  field: 'الأرض', sessions: 'مرات الشغل', visits: 'زيارات العلامات', export: 'تنزيل',
  retry: 'جرّب تاني', loadHint: 'اتأكد إن السيرفر شغال وإن فيه نت، وجرّب تاني.',
  fieldError: 'الأرض ما فتحتش', sessionsError: 'مرات الشغل ما فتحتش', sessionError: 'مرة الشغل دي ما فتحتش', visitsError: 'الزيارات ما فتحتش',
  loading: 'بنحمّل',
  chooseField: 'اختار الأرض', fieldsError: 'الأراضي ما فتحتش', noFields: 'لسه مفيش أراضي', noFieldsText: 'الأراضي هتظهر هنا بعد ما تتضاف في التطبيق وتوصل.',
  noField: 'مفيش أرض بالرقم ده', noFieldText: 'ممكن اللينك مكتوب غلط أو الأرض اتشالت.', firstField: 'افتح أول أرض',
  newer: 'الأحدث', older: 'الأقدم', pages: 'الصفحات',

  mapOf: field => `خريطة خطوط ${field}`, mapLabel: 'خريطة الخطوط، رسم تقريبي',
  onMap: (label, row, status) => `${label}، الخط ${num(row)}، ${arStatus[status]}`,
  heading: (patches, scored, regrown) =>
    !patches ? 'لسه مفيش علامات' : !scored ? 'لسه مفيش زيارات محسوبة' : !regrown ? 'مفيش حاجة طلعت تاني لحد دلوقتي' : `السعد طلع تاني عند ${count(regrown, 'علامة واحدة', 'علامتين', 'علامات', 'علامة')}`,
  scoredSoFar: n => n
    ? `${count(n, 'زيارة واحدة محسوبة', 'زيارتين محسوبين', 'زيارات محسوبة', 'زيارة محسوبة')} لحد دلوقتي.${n < 10 ? ' الزيارات قليلة، منقدرش نحكم لسه.' : ''}`
    : 'الزيارات قليلة، منقدرش نحكم لسه.',
  noPatches: 'العلامات هتظهر هنا بعد ما أول مرة شغل توصل من التطبيق.',
  scoredPatches: 'علامات زيارتها محسوبة', none: 'مفيش', days: 'أيام من ساعة ما العربية اشتغلت', daysAtVisit: 'عدد الأيام من شغل العربية لحد الزيارة',
  regrownRow: label => `${label}، طلع ورق تاني`,
  regrownText: (row, marker, day) => `الخط ${num(row)}، الوتد ${marker}، ${ar.day(day)}`,
  unmatchedRow: label => `${label}، ما اتلقتش`, unmatchedText: 'العلامة مش موجودة، فالزيارة مش محسوبة',
  session: id => `مرة الشغل ${id}`,
  decisionsFrom: (n, cart) => `${decisions(n)} من ${cart}`,
  conflictRow: id => `${id} ليها نسختين مش زي بعض`, disagree: 'العربية والتليفون مختلفين',
  openPatch: label => `افتح ${label}`,

  backToField: 'ارجع للأرض', noPatch: 'مفيش علامة بالرقم ده', noPatchText: 'ممكن تكون في أرض تانية.',
  rowMarker: (row, marker) => `الخط ${num(row)}، الوتد ${marker}`,
  history: 'الحكاية', treated: 'العربية اشتغلت هنا', noVisit: 'لسه محدش زار العلامة دي.',
  disclaimer: 'إن العربية خلصت مش معناه إن السعد خلص.',

  sessionsSub: 'الأحدث فوق. افتح أي مرة تشوف قراراتها.',
  noSessions: 'لسه مفيش شغل', noSessionsText: 'مرات الشغل هتظهر هنا بعد ما أول واحدة توصل من التطبيق.',
  noSessionsPage: 'مفيش حاجة في الصفحة دي', newestSessions: 'روح لأحدث مرات الشغل',
  decisionCount: decisions,
  backToSessions: 'ارجع لمرات الشغل', noSession: 'مفيش مرة شغل بالرقم ده', noSessionText: 'ممكن لسه ما وصلتش من التطبيق.',
  decisions: 'القرارات', noDecisions: 'مفيش قرارات اتسجلت في المرة دي.',
  totals: t => ([['خلصت', t.completed], ['اتسابت', t.skipped], ['مش متأكدين', t.unresolved], ['ما كملتش', t.failed]] as const).filter(([, n]) => n).map(([s, n]) => `${s}: ${num(n)}`).join('، '),
  held: n => `${count(n, 'تسجيل واحد ليه', 'تسجيلين ليهم', 'تسجيلات ليها', 'تسجيل ليهم')} نسختين مش زي بعض، وبرّه الأرقام دي.`,
  eventTitle: (id, s) => `${id}، ${arStates[s] ?? s}`,
  twoVersions: id => `${id}، نسختين مش زي بعض`, phone: 'التليفون', cart: 'العربية',

  visitsSub: 'الأحدث فوق. لو العلامة مش موجودة أو النتيجة مش باينة، الزيارة بتظهر هنا بس مش بتتحسب.',
  patch: 'العلامة', allPatches: 'كل العلامات',
  noVisits: 'لسه مفيش زيارات', noVisitsText: 'الزيارات هتظهر هنا بعد ما حد يبص على علامة والتسجيل يوصل من التطبيق.',
  noVisitsPage: 'مفيش زيارات في الصفحة دي.', newestVisits: 'روح لأحدث الزيارات',
  noVisitsFor: label => `${label} لسه محدش زارها.`,

  exportText: 'نزّل العلامات وزياراتها في ملف CSV بيفتح في Excel.',
  exportNote: 'كل زيارة ليها سطر لوحدها. الزيارات اللي علامتها مش موجودة بتنزل معاهم ومكتوب إنها مش محسوبة.',
  exportSample: 'دي بيانات تجريبية مش نتايج من الأرض، ومكتوب كده في كل سطر في الملف.',
  nothingToExport: 'لسه مفيش حاجة تنزّلها', patches: 'العلامات', unmatchedVisits: 'علامتها مش موجودة', download: 'نزّل ملف CSV', yes: 'أيوه', no: 'لأ',
  columns: { field: 'الأرض', patchId: 'رقم العلامة', patch: 'العلامة', row: 'الخط', marker: 'الوتد', treated: 'العربية اشتغلت', visitId: 'رقم الزيارة', visited: 'وقت الزيارة', day: 'بعد كام يوم', found: 'لقينا العلامة', result: 'النتيجة', scored: 'محسوبة', note: 'ملحوظة' },
}
