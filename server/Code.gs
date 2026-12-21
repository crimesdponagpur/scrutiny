// ===== Config.gs =====
/**
 * Scrutani – सेटिंग्ज, Drive फोल्डर आणि रजिस्टर Sheet ची पहिली तयारी.
 *
 * पहिल्यांदा ॲप उघडल्यावर ensureSetup_() आपोआप:
 *   - My Drive मध्ये "Scrutani" फोल्डर (आत "पत्रे" व "मूळ PDF") बनवते
 *   - "Scrutani रजिस्टर" नावाची Google Sheet बनवते (नोंदवही + सेटिंग्ज)
 * त्यांचे ID Script Properties मध्ये ठेवले जातात.
 */

const APP_VERSION = '5.4';

/** पत्राचे प्रकार */
const KINDS = {
  AD_MANJURI: 'AD मंजुरी',
  AD_TRUTI: 'AD पूर्तता (त्रुटी)',
  DP_MANJURI: 'गुन्हे मंजुरी',
  DP_TRUTI: 'गुन्हे पूर्तता (त्रुटी)',
  DP_ADDLSP: 'गुन्हे – अपर पो. अधीक्षक पडताळणी अहवाल'
};

/** सेटिंग्ज Sheet मध्ये बदलता येणाऱ्या मूळ (default) किमती */
const DEFAULT_SETTINGS = [
  ['OFFICER_NAME', '(मयंक माधव)(भा.पो.से.)', 'सही खालील अधिकाऱ्याचे नाव'],
  ['OFFICER_DESIG', 'उपविभागीय पोलीस अधिकारी, उमरेड विभाग', 'पदनाम'],
  ['OFFICER_ADDL', 'अति. कार्य. नागपुर विभाग (ग्रामीण) नागपुर', 'अतिरिक्त कार्यभार ओळ (नसेल तर रिकामे ठेवा)'],
  ['OFFICE_LINE1', 'कार्यालय उपविभागीय पोलीस अधिकारी', 'पत्राच्या वरच्या उजव्या बाजूची ओळ 1'],
  ['OFFICE_LINE2', 'नागपुर विभाग (ग्रामीण) नागपुर', 'ओळ 2'],
  ['JAVAK_AD', 'जा.क्र. एन.डी./वाचक - समरी/        /{YY} -', 'AD पत्रांचा जावक क्र. नमुना ({YY}=वर्षाचे 2 अंक, {YYYY}=पूर्ण वर्ष)'],
  ['JAVAK_AD_TRUTI', 'जा.क्र. एन.डी./मर्गसमरी/        /{YY}', 'AD पूर्तता (त्रुटी) पत्रांचा जावक क्र.'],
  ['JAVAK_FINAL', 'जा.क्र. एन.डी./फायनल/        /{YYYY}', 'अ / ब / क फायनल पत्रांचा जावक क्र.'],
  ['COURT_1', 'मा. न्यायदंडाधिकारी सा.,', 'फायनल मंजुरी पत्र कोणाला – ओळ 1'],
  ['COURT_2', 'कोर्ट नं.     नागपुर', 'फायनल मंजुरी पत्र – ओळ 2 (पत्र बनवताना बदलता येते)'],
  ['ADDL_SP', 'मा. अपर पोलीस अधीक्षक, नागपूर जिल्हा ग्रा., नागपूर', 'गंभीर गुन्ह्यात पडताळणी करणारे अधिकारी'],
  ['JAVAK_DP', 'जा.क्र. एन.डी./दो.प./        /{YYYY}', 'गुन्हे पत्रांचा जावक क्र. नमुना'],
  ['DATE_FORMAT', 'दि.      /{MM}/{YYYY}', 'पत्रावरील दिनांक ({DD},{MM},{YYYY}); दिवस हाताने लिहायचा असेल तर {DD} काढा'],
  ['AD_TO_1', 'उपविभागीय दंडाधिकारी,', 'AD मंजुरी पत्र कोणाला – ओळ 1'],
  ['AD_TO_2', 'कार्यालय नागपुर.', 'AD मंजुरी पत्र कोणाला – ओळ 2'],
  ['STATIONS', 'बुटीबोरी, एमआयडीसी बोरी, बोरी, बेला, हिंगणा', 'विभागातील पोलीस ठाणी (स्वल्पविरामाने); PDF मधून ठाणे ओळखण्यासाठी'],
  ['JAVAK_ADDLSP', 'जा.क्र. एन.डी./दो.प./पडताळणी/{YY}-', 'अपर पोलीस अधीक्षक पडताळणी अहवालाचा जावक क्र.'],
  ['ADDL_SP_TO_1', 'मा. अपर पोलीस अधीक्षक,', 'सत्र न्यायालय केस: पत्र कोणाला – ओळ 1'],
  ['ADDL_SP_TO_2', 'नागपूर जिल्हा (ग्रामीण), नागपूर', 'ओळ 2'],
  ['REC_PHRASE', 'आम्ही शिफारस करित आहोत.', 'AD मंजुरी पत्राच्या शेवटी ठळक / अधोरेखित होणारे शिफारस वाक्य'],
  ['AUTO_NO', 'होय', 'जावक क्रमांक आपोआप भरावा? (होय / नाही)'],
  ['AUTO_DAY', 'होय', 'पत्रावर आजच्या तारखेचा दिवस आपोआप भरावा? (होय / नाही)'],
  ['JNO_AD', '1', 'पुढील जावक क्र. – AD मंजुरी (वापरल्यावर आपोआप वाढतो)'],
  ['JNO_AD_TRUTI', '1', 'पुढील जावक क्र. – AD पूर्तता'],
  ['JNO_DP', '1', 'पुढील जावक क्र. – गुन्हे मंजुरी / पूर्तता'],
  ['JNO_FINAL', '1', 'पुढील जावक क्र. – फायनल पत्रे'],
  ['JNO_ADDLSP', '1', 'पुढील जावक क्र. – अपर पो.अ. पडताळणी'],
  ['FONT', 'Noto Sans Devanagari', 'पत्राचा फॉन्ट (Unicode मराठी)'],
  ['FONT_SIZE', '12', 'अक्षरांचा आकार'],
  ['CLAUDE_MODEL', 'claude-opus-5-5', 'Claude मॉडेल (स्वस्त हवे असल्यास claude-sonnet-5-5)'],
  ['SHERA_OPTIONS', 'तपास पूर्ण आहे; दोषारोपपत्र दाखल करण्यास शिफारस.\nवरील त्रुटींची पूर्तता करून दोषारोपपत्र दाखल करण्यास शिफारस.\nवरील त्रुटींची पूर्तता करून मर्ग समरी दाखल होण्यास शिफारस.\nतपास पूर्ण; फायनल समरी दाखल करण्यास शिफारस.', 'शेरा पर्याय (प्रत्येक ओळीत एक) – विधी अधिकारी यातून निवडू शकतात'],
  ['AI_PROVIDER', 'claude', 'फोटो वाचन: claude किंवा gemini'],
  ['GEMINI_MODEL', 'gemini-3.6-flash', 'Gemini मॉडेल (उदा. gemini-3.6-flash; स्वस्त: gemini-3.5-flash-lite)'],
  ['CLAUDE_EFFORT', 'low', 'Claude effort: low / medium / high (जास्त = अधिक वेळ व खर्च). फोटो वाचनासाठी अचूकतेकरिता नेहमी किमान high वापरले जाते.']
];

/** नोंदवही (register) चे कॉलम */
const REG_HEADERS = [
  'नोंद क्र.', 'नोंद दिनांक', 'पत्र प्रकार', 'पोलीस ठाणे', 'प्रकरण प्रकार', 'प्रकरण क्र.', 'वर्ष',
  'कलम', 'प्रस्ताव प्रकार', 'ठाणे जावक क्र.', 'ठाणे जावक दि.', 'मृतक / आरोपी', 'निकाल',
  'त्रुटी संख्या', 'त्रुटी तपशील', 'पत्र (Word)', 'पत्र (PDF)', 'पत्र (Google Doc)', 'मूळ PDF', 'शेरा',
  'तपास अधिकारी', 'डायरी प्राप्त दि.', 'तपासणी ID', 'तपासणी टिपणी'
];

const SHEET_REG = 'नोंदवही';
const SHEET_SETTINGS = 'सेटिंग्ज';

function props_() { return PropertiesService.getScriptProperties(); }

/** फोल्डर व Sheet नसतील तर बनवते; ID परत देते. */

/* ---- वेग: एकाच विनंतीत आणि विनंत्यांमध्ये कॅश ---- */
var _MEMO = {};
function cget_(k) {
  if (_MEMO[k] !== undefined) return _MEMO[k];
  try { const v = CacheService.getScriptCache().get(k); if (v) { _MEMO[k] = JSON.parse(v); return _MEMO[k]; } } catch (e) { }
  return null;
}
function cput_(k, v, sec) {
  _MEMO[k] = v;
  try { const t = JSON.stringify(v); if (t.length < 90000) CacheService.getScriptCache().put(k, t, sec || 300); } catch (e) { }
}
function cdel_(k) { delete _MEMO[k]; try { CacheService.getScriptCache().remove(k); } catch (e) { } }
function cclear_() { ['cfg', 'chk'].forEach(cdel_); }

function ensureSetup_() {
  const p = props_();
  if (p.getProperty('SCHEMA_VERSION') === APP_VERSION) { const f = cget_('setup_ok'); if (f && f.sheetId) return f; }
  let rootId = p.getProperty('ROOT_FOLDER_ID');
  if (!rootId || !exists_(rootId)) {
    const root = DriveApp.createFolder('Scrutani');
    rootId = root.getId();
    p.setProperty('ROOT_FOLDER_ID', rootId);
    p.setProperty('LETTERS_FOLDER_ID', root.createFolder('पत्रे').getId());
    p.setProperty('SOURCE_FOLDER_ID', root.createFolder('मूळ PDF').getId());
    p.deleteProperty('SHEET_ID');
  }
  let sheetId = p.getProperty('SHEET_ID');
  if (!sheetId || !exists_(sheetId)) {
    const ss = SpreadsheetApp.create('Scrutani रजिस्टर');
    DriveApp.getFileById(ss.getId()).moveTo(DriveApp.getFolderById(rootId));
    const reg = ss.getSheets()[0].setName(SHEET_REG);
    reg.getRange(1, 1, 1, REG_HEADERS.length).setValues([REG_HEADERS])
      .setFontWeight('bold').setBackground('#fde9c9');
    reg.setFrozenRows(1);
    const st = ss.insertSheet(SHEET_SETTINGS);
    st.getRange(1, 1, 1, 3).setValues([['नाव (बदलू नका)', 'किंमत (बदलू शकता)', 'माहिती']]).setFontWeight('bold');
    st.getRange(2, 1, DEFAULT_SETTINGS.length, 3).setValues(DEFAULT_SETTINGS);
    st.setColumnWidth(1, 160); st.setColumnWidth(2, 380); st.setColumnWidth(3, 420);
    sheetId = ss.getId();
    p.setProperty('SHEET_ID', sheetId);
  }
  // नवीन आवृत्तीतील पाने / कॉलम (एकदाच)
  if (p.getProperty('SCHEMA_VERSION') !== APP_VERSION) {
    const ss = SpreadsheetApp.openById(sheetId);
    ss.getSheetByName(SHEET_REG).getRange(1, 1, 1, REG_HEADERS.length).setValues([REG_HEADERS])
      .setFontWeight('bold').setBackground('#fde9c9');
    ensureChecklistSheets_(ss);
    ensureUsersSheet_(ss);
    ensureCasesSheet_(ss);
    removeHeads_(ss, ['दारूबंदी', 'जुगार']);
    addExtraItems_(ss);
    const st = ss.getSheetByName(SHEET_SETTINGS);
    const have = st.getLastRow() > 1 ? st.getRange(2, 1, st.getLastRow() - 1, 1).getValues().map(r => String(r[0])) : [];
    const missing = DEFAULT_SETTINGS.filter(r => have.indexOf(r[0]) < 0);
    if (missing.length) st.getRange(st.getLastRow() + 1, 1, missing.length, 3).setValues(missing);
    p.setProperty('SCHEMA_VERSION', APP_VERSION);
  }
  const res = { rootId: rootId, sheetId: sheetId };
  cput_('setup_ok', res, 21600);
  return res;
}

function exists_(id) {
  try { return !DriveApp.getFileById(id).isTrashed(); } catch (e) {
    try { return !DriveApp.getFolderById(id).isTrashed(); } catch (e2) { return false; }
  }
}

var _SSOBJ = null;
function getSpreadsheet_() { if (!_SSOBJ) _SSOBJ = SpreadsheetApp.openById(ensureSetup_().sheetId); return _SSOBJ; }

/** सेटिंग्ज Sheet मधून {KEY: value} वाचते (नवीन key असल्यास default वापरते). */
function getSettings_() {
  const hit = cget_('cfg'); if (hit) return Object.assign({}, hit);
  const out = {};
  DEFAULT_SETTINGS.forEach(r => out[r[0]] = r[1]);
  const st = getSpreadsheet_().getSheetByName(SHEET_SETTINGS);
  if (st && st.getLastRow() > 1) {
    st.getRange(2, 1, st.getLastRow() - 1, 2).getValues().forEach(r => {
      if (r[0]) out[String(r[0]).trim()] = String(r[1]);
    });
  }
  cput_('cfg', out, 300);
  return out;
}

/** ॲपमधील सेटिंग्ज पानासाठी: [{key, value, info}] */
function getSettingsList_() {
  const cur = getSettings_();
  return DEFAULT_SETTINGS.map(r => ({ key: r[0], value: cur[r[0]], info: r[2] }));
}

/** सेटिंग्ज जतन: {KEY: value} */
function saveSettingsList_(map) {
  const st = getSpreadsheet_().getSheetByName(SHEET_SETTINGS);
  const vals = st.getRange(2, 1, Math.max(st.getLastRow() - 1, 1), 2).getValues();
  Object.keys(map || {}).forEach(k => {
    if (!DEFAULT_SETTINGS.some(r => r[0] === k)) return;
    const i = vals.findIndex(r => String(r[0]).trim() === k);
    if (i >= 0) st.getRange(i + 2, 2).setValue(String(map[k]));
    else st.appendRow([k, String(map[k]), (DEFAULT_SETTINGS.find(r => r[0] === k) || [])[2] || '']);
  });
  return 'सेटिंग्ज जतन झाल्या.';
}

/** Claude API key – फक्त तुमच्या खात्याच्या User Properties मध्ये ठेवली जाते, Sheet मध्ये नाही. */
function saveApiKey_(key) {
  key = String(key || '').trim();
  if (!key) { PropertiesService.getUserProperties().deleteProperty('CLAUDE_API_KEY'); return 'API key काढली.'; }
  if (key.indexOf('sk-ant-') !== 0) throw new Error('ही Claude API key दिसत नाही (ती sk-ant- ने सुरू होते).');
  PropertiesService.getUserProperties().setProperty('CLAUDE_API_KEY', key);
  return 'API key जतन केली.';
}

function getGeminiKey_() { return PropertiesService.getUserProperties().getProperty('GEMINI_API_KEY'); }
function saveGeminiKey_(key) {
  key = String(key || '').trim();
  if (!key) { PropertiesService.getUserProperties().deleteProperty('GEMINI_API_KEY'); return 'Gemini key काढली.'; }
  if (key.length < 20 || /\s/.test(key)) throw new Error('ही Gemini API key दिसत नाही.');
  PropertiesService.getUserProperties().setProperty('GEMINI_API_KEY', key);
  return 'Gemini key जतन झाली.';
}
/** कोणते AI वापरायचे: 'claude' | 'gemini' | '' (दोन्ही key नसल्यास OCR) */
function aiEngine_() {
  const pref = String(getSettings_().AI_PROVIDER || 'claude').trim();
  const hc = !!getApiKey_(), hg = !!getGeminiKey_();
  if (pref === 'gemini' && hg) return 'gemini';
  if (hc) return 'claude';
  return hg ? 'gemini' : '';
}
function getApiKey_() { return PropertiesService.getUserProperties().getProperty('CLAUDE_API_KEY'); }

/** Web app ला लागणारी माहिती */
function getAppInfo_() {
  const ids = ensureSetup_();
  return {
    version: APP_VERSION,
    appUrl: ScriptApp.getService().getUrl(),
    hasKey: !!getApiKey_(),
    sheetUrl: 'https://docs.google.com/spreadsheets/d/' + ids.sheetId,
    folderUrl: 'https://drive.google.com/drive/folders/' + ids.rootId,
    stations: (function () {
      const set = {};
      String(getSettings_().STATIONS || '').split(/[,،\n]+/).map(x => x.trim()).filter(Boolean).forEach(x => set[x] = 1);
      listStations_().forEach(x => set[x] = 1);
      return Object.keys(set);
    })(),
    ios: listIOs_()
  };
}

// ===== Auth.gs =====
/**
 * Scrutani – लॉगिन (ID + पासवर्ड) व सत्र.
 *
 * ॲप "सर्वांसाठी खुले" (Anyone) असल्याने फक्त लिंक असणारा कोणीही आत जाऊ शकत नाही:
 * प्रत्येक विनंती सत्र-टोकनशिवाय नाकारली जाते (पहा Api.gs → rpc).
 *
 * Sheet पान "वापरकर्ते": ID | नाव | भूमिका | पदनाम | SALT | HASH | शेवटचा बदल
 * भूमिका: PP (तपासणी) / RD (वाचक – सर्व अधिकार)
 * पासवर्ड कधीही साधा साठवला जात नाही (SHA-256 + SALT).
 */

const SHEET_USERS = 'वापरकर्ते';
const USER_HEADERS = ['ID', 'नाव', 'भूमिका', 'पदनाम', 'SALT', 'HASH', 'शेवटचा बदल'];
const SESSION_SECONDS = 6 * 60 * 60;       // 6 तास (CacheService कमाल)
const MAX_FAILS = 5, LOCK_SECONDS = 10 * 60;

function hex_(bytes) {
  return bytes.map(b => ('0' + (b < 0 ? b + 256 : b).toString(16)).slice(-2)).join('');
}
function hash_(salt, pw) {
  return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, salt + '|' + pw + '|scrutani', Utilities.Charset.UTF_8));
}
function newSalt_() {
  return hex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Date.now(), Utilities.Charset.UTF_8)).slice(0, 24);
}

function usersSheet_() { return getSpreadsheet_().getSheetByName(SHEET_USERS); }

/** पहिल्यांदा: दोन वापरकर्ते (pp, reader) तात्पुरत्या पासवर्डसह; पहिल्या लॉगिननंतर बदलण्याची सूचना */
function ensureUsersSheet_(ss) {
  let sh = ss.getSheetByName(SHEET_USERS);
  if (sh) return sh;
  sh = ss.insertSheet(SHEET_USERS);
  sh.getRange(1, 1, 1, USER_HEADERS.length).setValues([USER_HEADERS]).setFontWeight('bold').setBackground('#dbe8d4');
  sh.setFrozenRows(1);
  const mk = (id, name, role, title, pw) => {
    const salt = newSalt_();
    return [id, name, role, title, salt, hash_(salt, pw), new Date()];
  };
  sh.getRange(2, 1, 2, USER_HEADERS.length).setValues([
    mk('pp', 'विधी अधिकारी', 'PP', 'विधी अधिकारी', 'CHANGE_ME'),
    mk('reader', 'वाचक', 'RD', 'वाचक', 'CHANGE_ME')
  ]);
  sh.setColumnWidth(5, 60); sh.setColumnWidth(6, 60);
  PropertiesService.getScriptProperties().setProperty('DEFAULT_PW_ACTIVE', '1');
  return sh;
}

function readUsers_() {
  const sh = usersSheet_();
  if (!sh || sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, USER_HEADERS.length).getValues().map((r, i) => ({
    row: i + 2, id: String(r[0]).trim(), name: String(r[1]), role: String(r[2]).trim(), title: String(r[3]), salt: String(r[4]), hash: String(r[5])
  })).filter(u => u.id);
}

function cache_() { return CacheService.getScriptCache(); }

/** लॉगिन: यशस्वी झाल्यास {token, user}; चुकीचा पासवर्ड वारंवार दिल्यास 10 मिनिटे बंद */
function login_(id, pw) {
  id = String(id || '').trim().toLowerCase();
  pw = String(pw || '');
  if (!id || !pw) throw new Error('ID व पासवर्ड टाका.');
  const fk = 'fail_' + id;
  const fails = parseInt(cache_().get(fk) || '0', 10);
  if (fails >= MAX_FAILS) throw new Error('खूप वेळा चुकीचा पासवर्ड. 10 मिनिटांनी पुन्हा प्रयत्न करा.');
  const u = readUsers_().find(x => x.id.toLowerCase() === id);
  if (!u || u.hash !== hash_(u.salt, pw)) {
    cache_().put(fk, String(fails + 1), LOCK_SECONDS);
    throw new Error('ID किंवा पासवर्ड चुकीचा आहे.');
  }
  cache_().remove(fk);
  const token = Utilities.getUuid() + Utilities.getUuid().replace(/-/g, '');
  const sess = { id: u.id, name: u.name, role: u.role, title: u.title };
  cache_().put('tok_' + token, JSON.stringify(sess), SESSION_SECONDS);
  return { token: token, user: publicUser_(u), mustChange: isDefaultPw_(u) };
}

function publicUser_(u) { return { id: u.id, name: u.name, role: u.role, title: u.title }; }

function isDefaultPw_(u) {
  const dflt = { pp: 'CHANGE_ME', reader: 'CHANGE_ME' }[u.id.toLowerCase()];
  return !!dflt && u.hash === hash_(u.salt, dflt);
}

/** टोकन तपासणी. roles रिकामे = कोणतीही भूमिका. अयशस्वी → त्रुटी */
function session_(token, roles) {
  const raw = token ? cache_().get('tok_' + token) : null;
  if (!raw) throw new Error('SESSION_EXPIRED');
  const s = JSON.parse(raw);
  if (roles && roles.length && roles.indexOf(s.role) < 0) throw new Error('हे काम करण्याची परवानगी तुमच्या लॉगिनला नाही.');
  return s;
}

function logout_(token) { if (token) cache_().remove('tok_' + token); return true; }

/** सध्या लॉगिन असलेल्याचा पासवर्ड बदलणे */
function changeOwnPassword_(s, oldPw, newPw) {
  newPw = String(newPw || '');
  if (newPw.length < 6) throw new Error('नवीन पासवर्ड किमान 6 अक्षरांचा हवा.');
  const u = readUsers_().find(x => x.id === s.id);
  if (!u || u.hash !== hash_(u.salt, String(oldPw || ''))) throw new Error('जुना पासवर्ड चुकीचा आहे.');
  setPassword_(u.row, newPw);
  return 'पासवर्ड बदलला.';
}

function setPassword_(row, pw) {
  const sh = usersSheet_();
  const salt = newSalt_();
  sh.getRange(row, 5, 1, 3).setValues([[salt, hash_(salt, pw), new Date()]]);
}

/** फक्त वाचक: सर्व वापरकर्ते (पासवर्डशिवाय) */
function listUsers_() {
  return readUsers_().map(publicUser_);
}

/** फक्त वाचक: वापरकर्ता जोडणे/बदलणे. u = {id, name, role, title, password?} */
function saveUser_(u) {
  u = u || {};
  const id = String(u.id || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{2,20}$/.test(id)) throw new Error('ID फक्त इंग्रजी अक्षरे/अंक (2–20) असावा.');
  if (['PP', 'RD'].indexOf(u.role) < 0) throw new Error('भूमिका PP किंवा RD हवी.');
  const sh = usersSheet_();
  const cur = readUsers_().find(x => x.id.toLowerCase() === id);
  if (cur) {
    sh.getRange(cur.row, 2, 1, 3).setValues([[u.name || cur.name, u.role, u.title || cur.title]]);
    if (u.password) {
      if (String(u.password).length < 6) throw new Error('पासवर्ड किमान 6 अक्षरांचा हवा.');
      setPassword_(cur.row, u.password);
    }
    return 'वापरकर्ता अद्ययावत केला.';
  }
  if (String(u.password || '').length < 6) throw new Error('नवीन वापरकर्त्यासाठी पासवर्ड (किमान 6 अक्षरे) द्या.');
  const salt = newSalt_();
  sh.appendRow([id, u.name || id, u.role, u.title || '', salt, hash_(salt, u.password), new Date()]);
  return 'वापरकर्ता जोडला.';
}

function deleteUser_(s, id) {
  id = String(id || '').trim().toLowerCase();
  if (id === String(s.id).toLowerCase()) throw new Error('स्वतःचा लॉगिन काढता येत नाही.');
  const users = readUsers_();
  const u = users.find(x => x.id.toLowerCase() === id);
  if (!u) throw new Error('वापरकर्ता सापडला नाही.');
  if (u.role === 'RD' && users.filter(x => x.role === 'RD').length < 2) throw new Error('किमान एक वाचक लॉगिन असणे आवश्यक आहे.');
  usersSheet_().deleteRow(u.row);
  return 'वापरकर्ता काढला.';
}

// ===== Store.gs =====
/**
 * Scrutani – प्रकरणांचा डेटा (Google Sheet "प्रकरणे").
 *
 * प्रत्येक प्रकरण = एक ओळ. वाचण्यासाठी मुख्य कॉलम + पूर्ण माहिती JSON कॉलममध्ये.
 * स्थिती (status): draft = तपासणी चालू, sub = विधी अधिकाऱ्याने सबमिट केले, letter = पत्र झाले
 */

const SHEET_CASES = 'प्रकरणे';
const CASE_HEADERS = ['ID', 'स्थिती', 'प्रकार', 'पोलीस ठाणे', 'क्र.', 'वर्ष', 'कलम', 'प्रस्ताव', 'फायनल प्रकार',
  'फिर्यादी / खबर', 'आरोपी / मृतक', 'तपास अधिकारी', 'डायरी दि.', 'तयार दि.', 'सबमिट दि.', 'तपासणी (झाले/बाकी)', 'पत्र', 'पत्र दि.', 'तयार करणारा', 'JSON'];
const CASE_COL_JSON = CASE_HEADERS.length;

function ensureCasesSheet_(ss) {
  let sh = ss.getSheetByName(SHEET_CASES);
  if (sh) return sh;
  sh = ss.insertSheet(SHEET_CASES);
  sh.getRange(1, 1, 1, CASE_HEADERS.length).setValues([CASE_HEADERS]).setFontWeight('bold').setBackground('#dbe8d4');
  sh.setFrozenRows(1);
  sh.setColumnWidth(CASE_COL_JSON, 120);
  return sh;
}

function casesSheet_() { return getSpreadsheet_().getSheetByName(SHEET_CASES); }

function todayStr_(d) { return Utilities.formatDate(d || new Date(), 'Asia/Kolkata', 'yyyy-MM-dd'); }

/**
 * पोलीस ठाण्याचे नाव एकसारखे करणे: "बेला जि. नागपूर ग्रामीण", "पो.स्टे. बेला" → "बेला" (सेटिंगमधील यादीप्रमाणे).
 * यादीत न जुळल्यास फक्त जिल्हा / पो.स्टे. असे शब्द काढून परत देतो.
 */
let PS_LIST_ = null;
function psCanon_(v) {
  let t = String(v || '').replace(/[\u200c\u200d]/g, '').replace(/\s+/g, ' ').trim();
  if (!t) return '';
  t = t.replace(/^(पोलीस|पोलिस)\s*(स्टेशन|ठाणे)\s*/, '').replace(/^पो\.?\s*स्टे\.?\s*/, '').replace(/^पो\.?\s*ठा\.?\s*/, '');
  t = t.replace(/\s*[,(-]?\s*(जि(ल्हा)?\.?|ता(लुका)?\.?)\s.*$/, '').replace(/\s*(पोलीस|पोलिस)\s*(स्टेशन|ठाणे).*$/, '').replace(/\s*पो\.?\s*स्टे\.?.*$/, '')
    .replace(/\s*(नागपूर|नागपुर)\s*(ग्रामीण|शहर)?\s*$/, '').replace(/[\s,.\-]+$/, '').trim() || String(v).trim();
  if (!PS_LIST_) {
    try { PS_LIST_ = String(getSettings_().STATIONS || '').split(/[,،\n]+/).map(x => x.trim()).filter(Boolean); } catch (e) { PS_LIST_ = []; }
    PS_LIST_.sort((a, b) => normName_(b).length - normName_(a).length);
  }
  const n = normName_(t);
  for (const st of PS_LIST_) if (normName_(st) === n) return st;
  for (const st of PS_LIST_) if (n.indexOf(normName_(st)) === 0) return st;
  return t;
}

/** सर्व प्रकरणे (JSON वरून). सोपेपणासाठी सर्व परत करतो; वर्षाला काही हजार ओळी पुरेशा वेगात चालतात. */
function allCases_() {
  const sh = casesSheet_();
  if (!sh || sh.getLastRow() < 2) return [];
  const vals = sh.getRange(2, CASE_COL_JSON, sh.getLastRow() - 1, 1).getValues();
  const out = [];
  vals.forEach((r, i) => {
    try { const c = JSON.parse(r[0]); c._row = i + 2; c.ps = psCanon_(c.ps); out.push(c); } catch (e) { }
  });
  return out;
}

function findCaseRow_(id) {
  const sh = casesSheet_();
  if (sh.getLastRow() < 2) return 0;
  const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === String(id)) return i + 2;
  return 0;
}

function sanitizeCase_(c) {
  const s = (v, n) => String(v === undefined || v === null ? '' : v).slice(0, n || 300);
  const o = {
    id: s(c.id, 40), kind: c.kind === 'AD' ? 'AD' : 'G', ps: psCanon_(s(c.ps)), no: s(c.no, 30), year: s(c.year, 6), kalam: s(c.kalam),
    act: s(c.act, 30), heads: (c.heads || []).map(x => s(x)).slice(0, 12), rt: s(c.rt, 40), head: s(c.head),
    complainant: s(c.complainant, 400), accused: s(c.accused, 400), dt: s(c.dt, 60), arrest: s(c.arrest, 60), io: s(c.io, 120),
    diary: s(c.diary, 60), desc: s(c.desc, 3000), court: c.court === 'SESS' ? 'SESS' : 'JMFC',
    psj: s(c.psj, 60), psd: s(c.psd, 30), status: ['draft', 'sub', 'letter'].indexOf(c.status) >= 0 ? c.status : 'draft',
    st: {}, custom: [], shera: s(c.shera, 4000), shd: s(c.shd, 12), sd: s(c.sd, 4000), rdErr: [], inc: {}, tt: {},
    psl: null, letter: null, direct: !!c.direct, fs: s(c.fs, 20)
  };
  Object.keys(c.st || {}).slice(0, 600).forEach(k => { if (c.st[k] === 1 || c.st[k] === 2) o.st[String(k).slice(0, 40)] = c.st[k]; });
  (c.custom || []).slice(0, 60).forEach(x => o.custom.push({ key: s(x.key, 40), item: s(x.item, 400), truti: s(x.truti, 600), head: s(x.head), keep: !!x.keep }));
  (c.rdErr || []).slice(0, 80).forEach(x => o.rdErr.push(s(x, 600)));
  Object.keys(c.inc || {}).slice(0, 600).forEach(k => { if (c.inc[k] === false) o.inc[String(k).slice(0, 40)] = false; });
  Object.keys(c.tt || {}).slice(0, 600).forEach(k => { o.tt[String(k).slice(0, 40)] = s(c.tt[k], 600); });
  if (c.psl && typeof c.psl === 'object') {
    const p = c.psl;
    o.psl = { hak: s(p.hak, 4000), pancha: s(p.pancha, 2000), n: s(p.n, 5), sum: s(p.sum, 2000), pm: s(p.pm, 3000), pend: s(p.pend, 1500), concl: s(p.concl, 1500), sadar: s(p.sadar, 400), name: s(p.name, 200) };
  }
  if (c.letter && typeof c.letter === 'object') {
    const l = c.letter, u = v => s(v, 300);
    o.letter = { type: u(l.type), kind: u(l.kind), no: u(l.no), name: u(l.name), date: u(l.date), recordNo: u(l.recordNo),
      docId: u(l.docId), docxId: u(l.docxId), pdfId: u(l.pdfId), docUrl: u(l.docUrl), docxDownload: u(l.docxDownload), pdfDownload: u(l.pdfDownload), pdfUrl: u(l.pdfUrl), docxUrl: u(l.docxUrl) };
  }
  return o;
}

function counts_(c) {
  let ok = 0, bad = 0;
  Object.keys(c.st || {}).forEach(k => { if (c.st[k] === 1) ok++; else if (c.st[k] === 2) bad++; });
  return { ok: ok, bad: bad };
}

function rowOf_(c) {
  const n = counts_(c);
  return [c.id, c.status, c.kind === 'AD' ? 'AD' : 'गुन्हा', c.ps, c.no, c.year, c.kalam, c.rt, c.fs || '',
    c.complainant, c.accused, c.io, c.diary, c.created || '', c.submitted || '', n.ok + ' / ' + n.bad,
    c.letter ? (c.letter.name || c.letter.kind || '') : '', c.letter ? c.letter.date || '' : '', c.by || '', JSON.stringify(c)];
}

/**
 * प्रकरण जतन (नवीन किंवा बदल). भूमिका नियम:
 *  - PP: स्थिती draft/sub, वाचकाचे फील्ड (sd, rdErr, inc, tt, letter) बदलता येत नाहीत
 *  - RD: सर्व फील्ड
 */
function saveCase_(s, c) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const clean = sanitizeCase_(c || {});
    if (!clean.ps || !clean.no) throw new Error('पोलीस ठाणे व क्रमांक भरणे आवश्यक आहे.');
    const row = clean.id ? findCaseRow_(clean.id) : 0;
    const sh = casesSheet_();
    const now = new Date();
    if (!row) {
      clean.id = 'C' + Utilities.formatDate(now, 'Asia/Kolkata', 'yyMMddHHmmss') + Math.floor(Math.random() * 90 + 10);
      clean.created = todayStr_(now); clean.by = s.id;
      if (clean.status === 'sub') clean.submitted = todayStr_(now);
      sh.appendRow(rowOf_(clean));
      return clean;
    }
    const old = JSON.parse(sh.getRange(row, CASE_COL_JSON).getValue());
    if (s.role === 'PP') {
      ['sd', 'rdErr', 'inc', 'tt', 'letter', 'psj', 'psd', 'court'].forEach(k => { if (old[k] !== undefined) clean[k] = old[k]; });
      if (old.status === 'letter') clean.status = 'letter';
    }
    clean.created = old.created; clean.by = old.by;
    clean.submitted = old.submitted || '';
    if (clean.status === 'sub' && !clean.submitted) clean.submitted = todayStr_(now);
    if (!clean.letter && old.letter && s.role === 'PP') clean.letter = old.letter;
    sh.getRange(row, 1, 1, CASE_HEADERS.length).setValues([rowOf_(clean)]);
    return clean;
  } finally { lock.releaseLock(); }
}

function deleteCase_(id) {
  const row = findCaseRow_(id);
  if (!row) throw new Error('प्रकरण सापडले नाही.');
  casesSheet_().deleteRow(row);
  return true;
}

/** यादी: हलकी (मोठे JSON नाही) – स्थिती व आकडेवारीसाठी पुरेशी */
function listCases_(s) {
  return allCases_().map(c => {
    delete c._row;
    return c;
  });
}

/** पत्र झाल्यावर प्रकरणावर जतन */
function attachLetter_(id, letter, status) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const row = findCaseRow_(id);
    if (!row) throw new Error('प्रकरण सापडले नाही.');
    const sh = casesSheet_();
    const c = JSON.parse(sh.getRange(row, CASE_COL_JSON).getValue());
    const merged = sanitizeCase_(Object.assign({}, c, { letter: Object.assign({}, c.letter || {}, letter), status: status || 'letter' }));
    merged.created = c.created; merged.by = c.by; merged.submitted = c.submitted || '';
    if (!merged.letter.date) merged.letter.date = todayStr_();
    sh.getRange(row, 1, 1, CASE_HEADERS.length).setValues([rowOf_(merged)]);
    return merged;
  } finally { lock.releaseLock(); }
}

// ===== Api.gs =====
/**
 * Scrutani – ब्राउझर ↔ सर्व्हर संवाद (सुरक्षित प्रवेशद्वार).
 *
 * ॲप सर्वांसाठी खुले असल्याने ब्राउझर फक्त खालील दोन फंक्शन्स बोलावू शकतो:
 *   apiLogin(id, pw)           – लॉगिन (टोकन देतो)
 *   rpc(token, fn, args)       – इतर सर्व काम; टोकन व भूमिका तपासूनच
 * बाकी सर्व फंक्शन्सची नावे _ ने संपतात (ब्राउझरमधून बोलावता येत नाहीत).
 */

function apiLogin(id, pw) {
  try { return { ok: true, data: login_(id, pw) }; }
  catch (e) { return { ok: false, error: String(e.message || e) }; }
}

const RPC_PP = ['PP', 'RD'], RPC_RD = ['RD'];
const RPC_READ = ['listLearn', 'pdfData', 'init', 'listCases', 'getSettings', 'getChecklist', 'loadCaseLetter', 'listUsers', 'appLinks', 'checkUpdate'];

/** fn → [भूमिका, हँडलर(sess, args)] */
function routes_() {
  return {
    init: [RPC_PP, (s) => initData_(s)],
    logout: [RPC_PP, (s, a, t) => logout_(t)],
    changePassword: [RPC_PP, (s, a) => changeOwnPassword_(s, a[0], a[1])],
    listCases: [RPC_PP, (s) => listCases_(s)],
    saveCase: [RPC_PP, (s, a) => saveCase_(s, a[0])],
    deleteCase: [RPC_RD, (s, a) => deleteCase_(a[0])],
    extractDiary: [RPC_PP, (s, a) => extractDiary_(a[0])],
    extractAdPs: [RPC_PP, (s, a) => extractAdPs_(a[0])],
    makeLetter: [RPC_RD, (s, a) => makeLetter_(a[0], a[1], a[2])],
    saveEditedLetter: [RPC_RD, (s, a) => saveEdited_(a[0], a[1])],
    loadCaseLetter: [RPC_RD, (s, a) => loadCaseLetter_(a[0])],
    getSettings: [RPC_RD, () => getSettingsList_()],
    saveSettings: [RPC_RD, (s, a) => saveSettingsList_(a[0])],
    saveApiKey: [RPC_RD, (s, a) => saveApiKey_(a[0])],
    pdfData: [RPC_RD, (s, a) => ({ b64: Utilities.base64Encode(DriveApp.getFileById(String(a[0]).replace(/[^\w-]/g, '')).getBlob().getBytes()) })],
    makeTipani: [RPC_PP, (s, a) => buildTipani_(a[0])],
    saveGeminiKey: [RPC_RD, (s, a) => saveGeminiKey_(a[0])],
    saveChecklistItem: [RPC_RD, (s, a) => saveChecklistItem_(a[0])],
    deleteChecklistItem: [RPC_RD, (s, a) => deleteChecklistItem_(a[0])],
    saveHead: [RPC_RD, (s, a) => saveHead_(a[0])],
    deleteHead: [RPC_RD, (s, a) => deleteHead_(a[0], a[1])],
    addItem: [RPC_PP, (s, a) => { const x = a[0] || {}; delete x.id; return saveChecklistItem_(x); }],
    getChecklist: [RPC_PP, () => getChecklistData_()],
    listUsers: [RPC_RD, () => listUsers_()],
    saveUser: [RPC_RD, (s, a) => saveUser_(a[0])],
    deleteUser: [RPC_RD, (s, a) => deleteUser_(s, a[0])],
    checkUpdate: [RPC_RD, () => checkUpdate_()],
    applyUpdate: [RPC_RD, () => applyUpdate_()],
    appLinks: [RPC_RD, () => appLinks_()],
    learnEdit: [RPC_RD, (s, a) => learnEdit_(a[0])],
    listLearn: [RPC_RD, () => learnList_()],
    setLearn: [RPC_RD, (s, a) => learnSet_(a[0], a[1])]
  };
}

function rpc(token, fn, args) {
  try {
    const r = routes_()[fn];
    if (!r) throw new Error('अज्ञात विनंती.');
    const s = session_(token, r[0]);
    const out = r[1](s, args || [], token);
    if (RPC_READ.indexOf(fn) < 0) cclear_();
    return { ok: true, data: out };
  } catch (e) {
    const m = String(e && e.message || e);
    return { ok: false, error: m, expired: m === 'SESSION_EXPIRED' };
  }
}

function appLinks_() {
  const ids = ensureSetup_();
  return {
    version: APP_VERSION, appUrl: ScriptApp.getService().getUrl(),
    sheetUrl: 'https://docs.google.com/spreadsheets/d/' + ids.sheetId, folderUrl: 'https://drive.google.com/drive/folders/' + ids.rootId,
    hasKey: !!getApiKey_(), hasGemini: !!getGeminiKey_(), defaultPw: PropertiesService.getScriptProperties().getProperty('DEFAULT_PW_ACTIVE') === '1'
  };
}

/** लॉगिननंतर लागणारी सर्व सुरुवातीची माहिती */
function initData_(s) {
  const S = getSettings_();
  const stations = {};
  String(S.STATIONS || '').split(/[,،\n]+/).map(x => x.trim()).filter(Boolean).forEach(x => stations[x] = 1);
  const ios = {};
  const cases = listCases_(s);
  cases.forEach(c => { if (c.ps) stations[c.ps] = 1; if (c.io) ios[c.io] = 1; });
  let mustChange = false;
  try { const u = readUsers_().find(x => x.id === s.id); mustChange = !!u && isDefaultPw_(u); } catch (e) { }
  return {
    sheraOpts: String(S.SHERA_OPTIONS || '').split(/\n+/).map(x => x.trim()).filter(Boolean),
    cases: cases, user: s, version: APP_VERSION, mustChange: mustChange, hasKey: !!getApiKey_(), hasGemini: !!getGeminiKey_(),
    stations: Object.keys(stations), ios: Object.keys(ios).sort(),
    checklist: getChecklistData_(),
    learn: learnActive_(),
    rec: S.REC_PHRASE || 'आम्ही शिफारस करित आहोत.',
    office: { name: S.OFFICER_NAME, desig: S.OFFICER_DESIG, line1: S.OFFICE_LINE1, line2: S.OFFICE_LINE2, courts: [S.COURT_1, S.COURT_2] }
  };
}

/* ---------- फोटो → माहिती ---------- */
function checkImages_(imgs) {
  imgs = (imgs || []).filter(x => x && x.b64);
  if (!imgs.length) throw new Error('फोटो निवडा.');
  if (imgs.length > 6) throw new Error('एका वेळी जास्तीत जास्त 6 फोटो.');
  imgs.forEach(x => { if (String(x.b64).length > 9 * 1024 * 1024) throw new Error('एखादा फोटो खूप मोठा आहे.'); });
  return imgs;
}

function extractDiary_(imgs) {
  imgs = checkImages_(imgs);
  const eng = aiEngine_();
  const r = eng ? extractDiaryImages_(imgs) : diaryFromOcr_(imgs);
  r.engine = eng || 'ocr'; if (r.ps) r.ps = psCanon_(r.ps); return r;
}

function extractAdPs_(imgs) {
  imgs = checkImages_(imgs);
  const eng = aiEngine_();
  const r = eng ? extractAdPsImages_(imgs) : adPsFromOcr_(imgs);
  r.engine = eng || 'ocr'; if (r.ps) r.ps = psCanon_(r.ps); return r;
}

/* ---------- पत्र ---------- */
function stripNo_(v) { return String(v || '').split('/')[0].trim(); }

/**
 * पत्र बनवणे. caseId असल्यास प्रकरणावर पत्राची माहिती जतन होते.
 * d: Letters.gs ने सांगितलेले फील्ड (ps, case_no, case_year, errors, ad_paras …)
 */
function makeLetter_(caseId, kind, d) {
  d = d || {};
  d.case_no = stripNo_(d.case_no);
  const links = createLetter_(kind, d, null);
  let c = null;
  if (caseId) {
    c = attachLetter_(caseId, {
      type: kind, kind: kind, name: links.name, recordNo: String(links.recordNo), docId: links.docId, docxId: links.docxId, pdfId: links.pdfId,
      docUrl: links.docUrl, docxUrl: links.docxUrl, pdfUrl: links.pdfUrl, docxDownload: links.docxDownload, pdfDownload: links.pdfDownload,
      no: String(links.javak || ''), date: todayStr_()
    }, 'letter');
  }
  links.case = c;
  return links;
}

function saveEdited_(p, caseId) {
  const r = saveEditedLetter_(p);
  if (caseId) {
    try {
      attachLetter_(caseId, { docxId: r.docxId, pdfId: r.pdfId, docxUrl: r.docxUrl, pdfUrl: r.pdfUrl, docxDownload: r.docxDownload, pdfDownload: r.pdfDownload }, 'letter');
    } catch (e) { }
  }
  return r;
}

function loadCaseLetter_(caseId) {
  const row = findCaseRow_(caseId);
  if (!row) throw new Error('प्रकरण सापडले नाही.');
  const c = JSON.parse(casesSheet_().getRange(row, CASE_COL_JSON).getValue());
  if (!c.letter || !c.letter.docId) throw new Error('या प्रकरणाचे पत्र सापडले नाही.');
  const l = c.letter;
  return loadLetter_(l.docUrl || ('https://docs.google.com/document/d/' + l.docId + '/edit'),
    l.docxUrl || (l.docxId ? 'https://drive.google.com/file/d/' + l.docxId + '/view' : ''),
    l.pdfUrl || (l.pdfId ? 'https://drive.google.com/file/d/' + l.pdfId + '/view' : ''), l.recordNo);
}

/** स्थापित (PWA) ॲपसाठी: बाहेरून JSON विनंती */
function doPost(e) {
  let out;
  try {
    const b = JSON.parse(e.postData.contents);
    out = b.fn === 'apiLogin' ? apiLogin(String((b.args || [])[0] || ''), String((b.args || [])[1] || '')) : rpc(b.token, b.fn, b.args || []);
  } catch (err) { out = { ok: false, error: String(err && err.message || err) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// ===== Code.gs =====
/**
 * Scrutani – Web app चे प्रवेशद्वार व ब्राउझरकडून येणाऱ्या विनंत्या.
 */

function doGet(e) {
  // ?api=ver : deploy नंतर आवृत्ती तपासण्यासाठी (लॉगिनशिवाय, फक्त आवृत्ती क्रमांक)
  if (e && e.parameter && e.parameter.api === 'ver') return ContentService.createTextOutput(JSON.stringify({ ok: true, ver: APP_VERSION })).setMimeType(ContentService.MimeType.JSON);
  ensureSetup_();
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Scrutiny – पडताळणी पत्रे व नोंदवही')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover')
    .addMetaTag('apple-mobile-web-app-capable', 'yes')
    .setFaviconUrl('https://ssl.gstatic.com/docs/script/images/favicon.ico');
}

// KINDS दुसऱ्या फाइलमध्ये आहे; फाइल क्रम काहीही असला तरी चालावे म्हणून इथे वेळेवर वाचतो.
function checkKind_(kind) {
  if (Object.keys(KINDS).indexOf(kind) < 0) throw new Error('अज्ञात पत्र प्रकार: ' + kind);
}

/**
 * ब्राउझरमधून आलेली PDF Drive च्या "मूळ PDF" फोल्डरमध्ये जतन करते.
 * @return {{fileId:string, url:string}}
 */
function uploadSource_(b64, fileName) {
  ensureSetup_();
  const bytes = Utilities.base64Decode(b64);
  const blob = Utilities.newBlob(bytes, 'application/pdf', fileName || ('upload_' + Date.now() + '.pdf'));
  const folder = DriveApp.getFolderById(props_().getProperty('SOURCE_FOLDER_ID'));
  const f = folder.createFile(blob);
  return { fileId: f.getId(), url: f.getUrl() };
}

/** डॅशबोर्डसाठी आकडेवारी */
function getDashboard_() {
  const recs = filterRecords_({});
  const now = new Date();
  const ym = Utilities.formatDate(now, 'Asia/Kolkata', 'MM/yyyy');
  const thisMonth = recs.filter(r => String(r['नोंद दिनांक']).slice(3) === ym);
  const sum = getSummary_({});
  const pending = sum.cases.filter(c => c.status === 'त्रुटी - परत');
  return {
    monthTotal: thisMonth.length,
    monthOk: thisMonth.filter(r => r['निकाल'] !== 'त्रुटी - परत').length,
    monthTruti: thisMonth.filter(r => r['निकाल'] === 'त्रुटी - परत').length,
    pendingCases: pending.length,
    stations: sum.stations,
    pending: pending.slice(0, 15),
    recent: recs.slice(-8).reverse().map(r => ({ date: r['नोंद दिनांक'], ps: r['पोलीस ठाणे'], type: r['प्रकरण प्रकार'],
      no: r['प्रकरण क्र.'] + '/' + r['वर्ष'], kind: r['पत्र प्रकार'], result: r['निकाल'], pdf: r['पत्र (PDF)'] }))
  };
}

/** Claude द्वारे माहिती काढणे (PDF ऐच्छिक, नोट्स ऐच्छिक; किमान एक हवे) */
function extractInfo_(kind, sourceFileId, notes) {
  checkKind_(kind);
  if (!sourceFileId && !String(notes || '').trim()) throw new Error('PDF किंवा रफ नोट्स यांपैकी किमान एक द्या.');
  return callClaude_(kind, sourceFileId || null, notes || '');
}

/** पत्र तयार करणे + नोंदवहीत नोंद */
function createLetter_(kind, d, sourceFileId) {
  checkKind_(kind);
  d = d || {};
  ['ps', 'case_no', 'case_year'].forEach(k => {
    if (!String(d[k] || '').trim()) throw new Error('पोलीस ठाणे, प्रकरण क्र. व वर्ष भरणे आवश्यक आहे.');
  });
  if (kind === 'AD_MANJURI' && !String(d.body_paragraph || '').trim() && !(d.ad_paras || []).some(e => String(e).trim())) {
    throw new Error('AD मंजुरी पत्रासाठी मुख्य परिच्छेद आवश्यक आहे.');
  }
  if (kind === 'DP_ADDLSP' && !(d.done_lines || []).some(e => String(e).trim())) {
    throw new Error('अपर पोलीस अधीक्षक अहवालासाठी केलेल्या तपासाचे किमान एक मुद्दा हवा.');
  }
  if ((kind === 'AD_TRUTI' || kind === 'DP_TRUTI') && !(d.errors || []).some(e => String(e).trim())) {
    throw new Error('त्रुटी पत्रासाठी किमान एक त्रुटी लिहा.');
  }
  d.ps = String(d.ps).trim();
  let links = buildLetter_(kind, d);
  if (kind === 'AD_MANJURI') { // एका पानात बसेपर्यंत मांडणी थोडी दाटवा (क्रमांक तोच राहतो)
    for (let t = 1; t <= 3 && pdfPages_(links.pdfId) > 1; t++) {
      ['docId', 'docxId', 'pdfId'].forEach(k => { try { DriveApp.getFileById(links[k]).setTrashed(true); } catch (e) { } });
      d._jtxt = links._jraw; d._tight = t;
      links = buildLetter_(kind, d);
    }
  }
  let srcUrl = '';
  if (sourceFileId) { try { srcUrl = DriveApp.getFileById(sourceFileId).getUrl(); } catch (e) { } }
  links.recordNo = addRecord_(kind, d, links, srcUrl);
  return links;
}

// ===== Letters.gs =====
/**
 * Google Doc मध्ये पत्र तयार करून Word (.docx) व PDF मध्ये Drive वर जतन करणे.
 *
 * d (फॉर्ममधील माहिती):
 *   ps, case_no, case_year, sections, act, ps_javak_no, ps_javak_date, summary_no, summary_date,
 *   person_name, report_type, body_paragraph, conclusion_phrase, highlight_phrases[], errors[],
 *   attachment (सहपत्र), extra_note
 */

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

function fill_(tpl, now) {
  const yyyy = Utilities.formatDate(now, 'Asia/Kolkata', 'yyyy');
  return String(tpl)
    .replace(/\{YYYY\}/g, yyyy)
    .replace(/\{YY\}/g, yyyy.slice(2))
    .replace(/\{MM\}/g, Utilities.formatDate(now, 'Asia/Kolkata', 'MM'))
    .replace(/\{DD\}/g, Utilities.formatDate(now, 'Asia/Kolkata', 'dd'));
}

function shortYear_(y) { y = String(y || '').trim(); return y.length === 4 ? y.slice(2) : y; }
function blank_(v, w) { v = String(v || '').trim(); return v || ' '.repeat(w || 8); }

/** ॲपमधील पूर्वावलोकनासाठी (preview) परिच्छेदांची यादी */
let PV_ = null;

/** एक परिच्छेद जोडणारा मदतनीस */
function P_(body, text, o) {
  o = o || {};
  const p = body.appendParagraph(text || '');
  if (PV_) PV_.push({ t: text || '', align: !o.align ? 'left' : o.align === DocumentApp.HorizontalAlignment.JUSTIFY ? 'justify' : o.align === DocumentApp.HorizontalAlignment.RIGHT ? 'right' : o.align === DocumentApp.HorizontalAlignment.CENTER ? 'center' : 'left',
    indent: o.indent || 0, first: o.first !== undefined ? o.first : (o.indent || 0), before: o.before || 0, after: o.after || 0, line: o.line || 1.15, size: o.size, bold: !!o.bold, marks: [] });
  p.setAlignment(o.align || DocumentApp.HorizontalAlignment.LEFT);
  p.setIndentStart(o.indent || 0);
  p.setIndentFirstLine(o.first !== undefined ? o.first : (o.indent || 0));
  p.setSpacingBefore(o.before || 0).setSpacingAfter(o.after || 0).setLineSpacing(o.line || 1.15);
  const t = p.editAsText();
  if (text) {
    t.setFontFamily(o.font).setFontSize(o.size).setBold(!!o.bold);
  }
  return p;
}

/** मजकुरातील एखादा भाग ठळक / अधोरेखित करणे */
function mark_(p, phrase, bold, underline) {
  phrase = String(phrase || '').trim();
  if (!phrase) return;
  const t = p.editAsText();
  const s = t.getText();
  let pv = null;
  if (PV_) for (let k = PV_.length - 1; k >= 0; k--) if (PV_[k].t === s) { pv = PV_[k]; break; }
  let i = s.indexOf(phrase);
  while (i >= 0) {
    if (pv) pv.marks.push([i, i + phrase.length, !!bold, !!underline]);
    if (bold) t.setBold(i, i + phrase.length - 1, true);
    if (underline) t.setUnderline(i, i + phrase.length - 1, true);
    i = s.indexOf(phrase, i + phrase.length);
  }
}

function caseLabel_(kind, d) {
  const isAD = kind.indexOf('AD_') === 0;
  return isAD
    ? 'पो.स्टे. ' + d.ps + ' मर्ग क्र. ' + d.case_no + '/' + d.case_year + ' कलम ' + (d.sections || '194') + ' ' + (d.act || 'बिएनएसएस')
    : 'पो.स्टे. ' + d.ps + ' अपराध क्र. ' + d.case_no + '/' + d.case_year + ' कलम ' + d.sections + ' ' + (d.act || 'बिएनएस');
}

function fileBaseName_(kind, d) {
  const typ = { AD_MANJURI: 'AD_मंजुरी', AD_TRUTI: 'AD_पूर्तता', DP_MANJURI: 'गुन्हे_मंजुरी', DP_TRUTI: 'गुन्हे_पूर्तता', DP_ADDLSP: 'गुन्हे_अपर_पोअ_अहवाल' }[kind];
  const c = kind.indexOf('AD_') === 0 ? 'मर्ग' : 'अप';
  const stamp = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyyMMdd-HHmm');
  return [d.ps, c, d.case_no + '-' + shortYear_(d.case_year), typ, stamp].join('_').replace(/[\\/:*?"<>|\s]+/g, '_');
}

/** पूर्तता पत्राचा शेवटचा परिच्छेद (गुन्हे दोषारोपपत्र) */
const CS_CLOSINGS = {
  court: 'सदर गुन्ह्याचे दोषारोप पत्रामधील त्रुटींची पूर्तता करून दोषारोप पत्राची सरकारी अभियोक्ता यांच्याकडुन पडताळणी करूनच मा. न्यायालयात दाखल करावे.',
  return: 'सदर गुन्ह्याचे दोषारोप पत्रामधील त्रुटींची पूर्तता करून दोषारोप पत्र परत फेरपडताळणी करीता आमच्या कार्यालयात सादर करावे.',
  addlsp: 'वरील त्रुटींची पूर्तता करून पूर्तता अहवाल आमच्या कार्यालयात सादर करून परस्पर {ADDL_SP} यांचेकडून पडताळणी करावी.'
};

function isFinal_(rt) { return /फायनल/.test(rt || ''); }

/** मुख्य: पत्र बनवा, Word+PDF जतन करा, URL परत द्या */
function buildLetter_(kind, d) {
  const S = getSettings_();
  const now = new Date();
  const font = S.FONT || 'Noto Sans Devanagari';
  const T = Number(d._tight) || 0; // AD मंजुरी एका पानात बसवण्यासाठी 0..3
  const size = (Number(S.FONT_SIZE) || 12) - [0, 0, 0.5, 1][T];
  const base = { font: font, size: size };
  const o = x => Object.assign({}, base, x || {});
  const J = DocumentApp.HorizontalAlignment.JUSTIFY;
  const RIGHT_BLOCK = 233; // वरचा उजवा ब्लॉक: मजकुराच्या रुंदीच्या 50 %
  const SIGN_BLOCK = 233;

  const name = fileBaseName_(kind, d);
  PV_ = [];
  const doc = DocumentApp.create(name);
  const body = doc.getBody();
  body.setMarginTop(T >= 3 ? 43 : 57).setMarginBottom(T >= 3 ? 40 : 51).setMarginLeft(71).setMarginRight(57); // वर/खाली ~20 मिमी, डावीकडे 25 मिमी, उजवीकडे 20 मिमी
  body.setPageWidth(595.28).setPageHeight(841.89); // A4 निश्चित
  body.clear();

  const isAD = kind.indexOf('AD_') === 0;
  const errors = (d.errors || []).map(e => String(e).trim()).filter(Boolean);
  const rt = d.report_type || (isAD ? 'मर्ग समरी' : 'दोषारोपपत्र');
  const fin = !isAD && isFinal_(rt);
  const toCourt = kind === 'DP_MANJURI' && fin;
  const toAddl = kind === 'DP_ADDLSP';

  // ---- वरचा उजवा ब्लॉक ----
  const javak = isAD ? (kind === 'AD_TRUTI' ? S.JAVAK_AD_TRUTI : S.JAVAK_AD) : toAddl ? S.JAVAK_ADDLSP : (fin ? S.JAVAK_FINAL : S.JAVAK_DP);
  const hs = Math.min(size, 12);
  let jtxt = fill_(javak, now);
  if (S.AUTO_NO !== 'नाही' && /\s{3,}/.test(jtxt)) {
    const jkey = isAD ? (kind === 'AD_TRUTI' ? 'AD_TRUTI' : 'AD') : toAddl ? 'ADDLSP' : (fin ? 'FINAL' : 'DP');
    jtxt = jtxt.replace(/\s{3,}/, nextJavak_(jkey));
  }
  if (d._jtxt) jtxt = d._jtxt;
  P_(body, jtxt.replace(/\s{2,}/g, '     '), o({ indent: RIGHT_BLOCK, bold: true, size: hs }));
  P_(body, S.OFFICE_LINE1, o({ indent: RIGHT_BLOCK, bold: true, size: hs }));
  P_(body, S.OFFICE_LINE2, o({ indent: RIGHT_BLOCK, bold: true, size: hs }));
  let dtxt = fill_(S.DATE_FORMAT, now);
  if (S.AUTO_DAY !== 'नाही') dtxt = dtxt.replace(/\s{3,}/, ' ' + Utilities.formatDate(now, 'Asia/Kolkata', 'dd'));
  P_(body, dtxt, o({ indent: RIGHT_BLOCK, bold: true, size: hs, after: 10 }));

  // ---- प्रति (वर) : AD मंजुरी → SDM, फायनल मंजुरी → मा. न्यायालय ----
  if (kind === 'AD_MANJURI') {
    P_(body, 'प्रति,', o({ bold: true }));
    P_(body, S.AD_TO_1, o({ indent: 24, bold: true }));
    P_(body, S.AD_TO_2, o({ indent: 24, bold: true, after: 14 }));
  } else if (toAddl) {
    P_(body, 'प्रति,', o({ bold: true }));
    P_(body, S.ADDL_SP_TO_1, o({ indent: 24, bold: true }));
    P_(body, S.ADDL_SP_TO_2, o({ indent: 24, bold: true, after: 14 }));
  } else if (toCourt) {
    P_(body, 'प्रति,', o({ bold: true }));
    P_(body, S.COURT_1, o({ indent: 24, bold: true }));
    P_(body, d.court || S.COURT_2, o({ indent: 24, bold: true, after: 14 }));
  }

  // ---- विषय ----
  let subj;
  if (kind === 'AD_MANJURI') {
    subj = 'विषय :- ' + caseLabel_(kind, d);
    subj += ' पो.स्टे. जा. क्रं ' + blank_(d.ps_javak_no, 6) + ' दिनांक ' + blank_(d.ps_javak_date, 10);
  } else if (kind === 'AD_TRUTI') {
    subj = 'विषय :- ' + caseLabel_(kind, d) + ' चे मर्ग समरी पडताळणी बाबत.';
  } else if (toAddl) {
    subj = 'विषय :- ' + caseLabel_(kind, d) + ' चे ' + rt + ' पडताळणी अहवाल.';
  } else if (toCourt) {
    subj = 'विषय :- ' + caseLabel_(kind, d) + ' मध्ये ' + rt + ' समरी मंजुरी बाबत.';
  } else if (fin) {
    subj = 'विषय :- ' + caseLabel_(kind, d) + ' चे ' + rt + ' पडताळणी बाबत.';
  } else {
    subj = 'विषय :- ' + caseLabel_(kind, d) + ' गुन्ह्याचे दोषारोपपत्र पडताळणी बाबत.';
  }
  // विषय: "विषय :-" डावीकडे, मजकूर त्याच्यानंतर; पुढच्या ओळी मजकुराच्या सुरुवातीखाली (hanging)
  P_(body, subj.replace(/^विषय :- /, 'विषय :-  '), o({ bold: true, indent: 50, first: 0, before: 6, after: 16, line: 1.35 }));

  // ---- मुख्य मजकूर ----
  const para = (txt, extra) => P_(body, txt, o(Object.assign({ align: J, first: 40, after: 9, line: 1.45 }, extra || {})));
  const list = (items) => items.forEach((e, i) =>
    P_(body, (i + 1) + ') ' + e, o({ align: J, indent: 80, first: 56, after: 5, line: 1.4 })));
  const sahapatra = t => P_(body, 'सहपत्र :- ' + (d.attachment || t), o({ before: 8, after: 16 }));

  if (kind === 'AD_MANJURI') {
    const adp = (d.ad_paras || []).map(x => String(x || '').trim()).filter(Boolean);
    (adp.length ? adp : [d.body_paragraph || '']).forEach(t => {
      const bp = para(t, { line: [1.6, 1.35, 1.2, 1.1][T], after: [9, 7, 5, 4][T] });
      (d.highlight_phrases || []).forEach(h => mark_(bp, h, true, false));
      mark_(bp, d.conclusion_phrase, true, true);
      mark_(bp, d.recommend_phrase, true, true);
    });
    if (errors.length) {
      para('तसेच खालील बाबींची नोंद घ्यावी :-', { before: 4 });
      list(errors);
    }
    sahapatra('मुळकागदपत्र.');
  } else if (kind === 'AD_TRUTI') {
    para('उपरोक्त विषयांकित मर्गची समरी पडताळणी करीता प्राप्त झाली असुन मर्ग समरीची पडताळणी केली असता खालील त्रुटया आढळुन आल्या आहेत.');
    list(errors.length ? errors : ['    ']);
    para('सदर मर्ग समरी मधील त्रुटींची पूर्तता करून मर्ग समरी परत फेरपडताळणी करीता आमच्या कार्यालयात सादर करावी.', { before: 6 });
    sahapatra('मर्गचे मुळ कागदपत्र इन्डेक्सप्रमाणे.');
  } else if (toAddl) {
    P_(body, 'महोदय,', o({ after: 4 }));
    const hk = String(d.hakikat || '').trim().replace(/[.।\s]+$/, '');
    para('उपरोक्त विषयांकित गुन्ह्याचे मुळकागदपत्र पडताळणी होवून ' + rt + ' मंजूर होवून न्यायालयात सादर करण्याच्या परवानगी करीता प्राप्त झाले असून ' +
      'कागदपत्रांची पडताळणी केली असता प्रस्तुत गुन्ह्याची हकीकत अशाप्रकारे आहे की, ' + (hk || '______________________') +
      '. वरून सदरचा गुन्हा दाखल करून तपास ' + (d.io_name || '__________') + ' यांनी खालीलप्रमाणे तपास केलेला आहे.');
    const done = (d.done_lines || []).map(x => String(x).trim()).filter(Boolean);
    list(done.length ? done : ['    ']);
    if (errors.length) {
      para('सदर गुन्ह्यात खालीलप्रमाणे बाबी / अहवाल प्राप्त होणे बाकी आहे.', { before: 6 });
      list(errors);
    }
    para('करीता ' + rt + ' पडताळणीस्तव सविनय सादर आहे.', { before: 6 });
    sahapatra('गुन्ह्याचे मुळकागदपत्र.');
  } else if (kind === 'DP_MANJURI' && toCourt) {
    P_(body, 'महोदय,', o({ after: 4 }));
    para('उपरोक्त विषयान्वये सादर आहे की, सदर गुन्ह्यातील कागदपत्रांचे अवलोकन केले असता सदर प्रकरणात ' + rt + ' समरी मंजूर होणेस शिफारस करण्यात येत आहे.');
    sahapatra('गुन्ह्याचे मुळ कागदपत्र.');
  } else if (kind === 'DP_MANJURI') {
    para('उपरोक्त विषयांकित गुन्ह्याचे दोषारोप पत्र पडताळणी करीता प्राप्त झाले असता पडताळणी केली असता सदर गुन्ह्यात दोषारोप पत्राची सरकारी अभियोक्ता यांच्याकडुन पडताळणी करूनच मा. न्यायालयात दाखल करावे.');
    if (errors.length) {
      para('तसेच दोषारोपपत्र दाखल करण्यापूर्वी खालील बाबींची पूर्तता करावी :-', { before: 4 });
      list(errors);
    }
    P_(body, '', o({ after: 18 }));
  } else if (kind === 'DP_TRUTI' && fin) {
    para('उपरोक्त विषयांकित गुन्ह्याचे ' + rt + ' पडताळणी मध्ये खालीलप्रमाणे त्रुटी आढळुन आल्या.');
    list(errors.length ? errors : ['    ']);
    para('सदर गुन्ह्यातील ' + rt + ' मधील त्रुटींची पूर्तता करून ' + rt + ' परत फेरपडताळणी करीता आमच्या कार्यालयात सादर करावे.', { before: 6 });
    sahapatra('गुन्ह्याचे मुळ कागदपत्र इन्डेक्सप्रमाणे.');
  } else if (kind === 'DP_TRUTI') {
    para('उपरोक्त विषयांकित गुन्ह्याचे दोषारोप पत्र पडताळणी करीता प्राप्त झाले असता पडताळणी केली असता सदर गुन्ह्यात खालील त्रुटया आढळुन आल्या.');
    list(errors.length ? errors : ['    ']);
    const cl = CS_CLOSINGS[d.closing] || CS_CLOSINGS.court;
    para(cl.replace('{ADDL_SP}', S.ADDL_SP), { before: 6 });
    if (d.closing === 'return' || d.closing === 'addlsp') sahapatra('इन्डेक्स प्रमाणे गुन्ह्याचे मुळकागदपत्र.');
    else P_(body, '', o({ after: 18 }));
  }
  if (d.extra_note && String(d.extra_note).trim()) para(String(d.extra_note).trim());

  // ---- सही ब्लॉक ----
  const CT = DocumentApp.HorizontalAlignment.CENTER;
  P_(body, S.OFFICER_NAME, o({ indent: SIGN_BLOCK, align: CT, bold: true, before: 44 }));
  P_(body, S.OFFICER_DESIG, o({ indent: SIGN_BLOCK, align: CT, bold: true }));
  if (S.OFFICER_ADDL) P_(body, S.OFFICER_ADDL, o({ indent: SIGN_BLOCK, align: CT, bold: true, after: 22 }));

  // ---- प्रति / मार्फत ----
  if (kind === 'AD_MANJURI' || toCourt || toAddl) {
    P_(body, 'मार्फत :- ठाणेदार, पो.स्टे. ' + d.ps, o({ bold: true }));
  } else {
    P_(body, 'प्रति,', o({ bold: true, before: 10 }));
    P_(body, 'ठाणेदार, पो.स्टे. ' + d.ps, o({ indent: 40, bold: true }));
  }

  // रिकामा पहिला परिच्छेद (body.clear नंतर राहतो) काढा
  const first = body.getChild(0);
  if (first.getType() === DocumentApp.ElementType.PARAGRAPH && first.asParagraph().getText() === '' && body.getNumChildren() > 1) {
    first.removeFromParent();
  }
  doc.saveAndClose();

  // ---- Drive मध्ये जतन ----
  const monthFolder = getMonthFolder_(now);
  const docFile = DriveApp.getFileById(doc.getId());
  docFile.moveTo(monthFolder);

  const docx = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + doc.getId() + '/export?mimeType=' + encodeURIComponent(DOCX_MIME), {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }
  }).getBlob().setName(name + '.docx');
  const docxFile = monthFolder.createFile(docx);
  const pdfFile = monthFolder.createFile(docFile.getAs(MimeType.PDF).setName(name + '.pdf'));

  return {
    name: name,
    javak: jtxt.replace(/\s{2,}/g, ' ').trim(), _jraw: jtxt,
    docId: doc.getId(), docxId: docxFile.getId(), pdfId: pdfFile.getId(),
    docUrl: docFile.getUrl(),
    docxUrl: docxFile.getUrl(),
    pdfUrl: pdfFile.getUrl(),
    docxDownload: 'https://drive.google.com/uc?export=download&id=' + docxFile.getId(),
    pdfDownload: 'https://drive.google.com/uc?export=download&id=' + pdfFile.getId(),
    preview: { paras: PV_ || [], font: font, margins: [57, 57, 51, 71] }
  };
}

/**
 * ॲपमध्ये बदललेले पत्र परत Google Doc / Word / PDF मध्ये जतन करणे.
 * p = { docId, docxId, pdfId, name, font, size, recordNo, paras:[{t, align, indent, first, before, after, line, size, bold, marks:[[a,b,bold,ul]]}] }
 */
function saveEditedLetter_(p) {
  if (!p || !p.docId || !(p.paras || []).length) throw new Error('जतन करण्यासाठी पत्र सापडले नाही.');
  const S = getSettings_();
  const font = p.font || S.FONT || 'Noto Sans Devanagari';
  const doc = DocumentApp.openById(p.docId);
  const body = doc.getBody();
  body.clear();
  const AL = { justify: DocumentApp.HorizontalAlignment.JUSTIFY, right: DocumentApp.HorizontalAlignment.RIGHT, center: DocumentApp.HorizontalAlignment.CENTER, left: DocumentApp.HorizontalAlignment.LEFT };
  PV_ = null;
  p.paras.forEach(x => {
    const para = P_(body, String(x.t || ''), { font: font, size: Number(x.size) || Number(S.FONT_SIZE) || 12, bold: !!x.bold, align: AL[x.align] || AL.left,
      indent: Number(x.indent) || 0, first: Number(x.first) || 0, before: Number(x.before) || 0, after: Number(x.after) || 0, line: Number(x.line) || 1.15 });
    const t = para.editAsText();
    (x.marks || []).forEach(m => {
      const a = Number(m[0]), b = Number(m[1]) - 1;
      if (b < a || b >= String(x.t).length) return;
      if (m[2]) t.setBold(a, b, true);
      if (m[3]) t.setUnderline(a, b, true);
    });
  });
  const first = body.getChild(0);
  if (first.getType() === DocumentApp.ElementType.PARAGRAPH && first.asParagraph().getText() === '' && body.getNumChildren() > 1) first.removeFromParent();
  doc.saveAndClose();

  const docFile = DriveApp.getFileById(p.docId);
  const folder = docFile.getParents().hasNext() ? docFile.getParents().next() : getMonthFolder_(new Date());
  const name = p.name || docFile.getName();
  const docx = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + p.docId + '/export?mimeType=' + encodeURIComponent(DOCX_MIME), {
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }
  }).getBlob().setName(name + '.docx');
  const docxFile = folder.createFile(docx);
  const pdfFile = folder.createFile(docFile.getAs(MimeType.PDF).setName(name + '.pdf'));
  [p.docxId, p.pdfId].forEach(id => { if (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e) { } } });

  // नोंदवहीतील दुवे बदलणे
  try {
    const sh = regSheet_();
    if (p.recordNo && sh.getLastRow() > 1) {
      const ids = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(r => String(r[0]));
      const i = ids.indexOf(String(p.recordNo));
      if (i >= 0) sh.getRange(i + 2, 16, 1, 2).setValues([[docxFile.getUrl(), pdfFile.getUrl()]]);
    }
  } catch (e) { }
  return {
    docxId: docxFile.getId(), pdfId: pdfFile.getId(), docxUrl: docxFile.getUrl(), pdfUrl: pdfFile.getUrl(),
    docxDownload: 'https://drive.google.com/uc?export=download&id=' + docxFile.getId(),
    pdfDownload: 'https://drive.google.com/uc?export=download&id=' + pdfFile.getId()
  };
}

/** पुढील जावक क्रमांक (सेटिंग्ज Sheet मध्ये JNO_<गट>); वापरल्यावर 1 ने वाढतो */
function nextJavak_(key) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const st = getSpreadsheet_().getSheetByName(SHEET_SETTINGS);
    const name = 'JNO_' + key;
    const vals = st.getLastRow() > 1 ? st.getRange(2, 1, st.getLastRow() - 1, 2).getValues() : [];
    const i = vals.findIndex(r => String(r[0]).trim() === name);
    if (i < 0) { st.appendRow([name, '2', 'पुढील जावक क्र.']); return '1'; }
    const n = parseInt(vals[i][1], 10) || 1;
    st.getRange(i + 2, 2).setValue(String(n + 1));
    return String(n);
  } finally { lock.releaseLock(); }
}

function idFromUrl_(u) {
  const m = String(u || '').match(/(?:\/d\/|[?&]id=)([-\w]{20,})/);
  return m ? m[1] : '';
}

/** नोंदवहीतील जुने पत्र Google Doc मधून वाचून ॲपमध्ये दाखवण्यासाठी (बदल/प्रिंटसह) */
function loadLetter_(docUrl, docxUrl, pdfUrl, recordNo) {
  const docId = idFromUrl_(docUrl);
  if (!docId) throw new Error('या पत्राचा Google Doc दुवा नोंदवहीत नाही.');
  const doc = DocumentApp.openById(docId);
  const AL = DocumentApp.HorizontalAlignment;
  const S = getSettings_();
  const defSize = Number(S.FONT_SIZE) || 12;
  const paras = doc.getBody().getParagraphs().map(p => {
    const t = p.editAsText(), text = p.getText();
    const al = p.getAlignment();
    let size = defSize, bold = false;
    if (text) {
      size = t.getFontSize(0) || defSize;
      bold = t.isBold() === true;
    }
    const marks = [];
    if (text && !bold) {
      const idx = t.getTextAttributeIndices();
      idx.forEach((st, k) => {
        const en = k + 1 < idx.length ? idx[k + 1] : text.length;
        const b = t.isBold(st) === true, u = t.isUnderline(st) === true;
        if (b || u) marks.push([st, en, b, u]);
      });
    }
    return {
      t: text, align: al === AL.JUSTIFY ? 'justify' : al === AL.RIGHT ? 'right' : al === AL.CENTER ? 'center' : 'left',
      indent: p.getIndentStart() || 0, first: p.getIndentFirstLine() || 0,
      before: p.getSpacingBefore() || 0, after: p.getSpacingAfter() || 0, line: p.getLineSpacing() || 1.15, size: size, bold: bold, marks: marks
    };
  });
  const b = doc.getBody();
  const dxId = idFromUrl_(docxUrl), pdId = idFromUrl_(pdfUrl);
  return {
    name: doc.getName(), recordNo: recordNo, docId: docId, docxId: dxId, pdfId: pdId,
    docUrl: 'https://docs.google.com/document/d/' + docId + '/edit',
    docxDownload: dxId ? 'https://drive.google.com/uc?export=download&id=' + dxId : '',
    pdfDownload: pdId ? 'https://drive.google.com/uc?export=download&id=' + pdId : '',
    preview: { paras: paras, font: S.FONT || 'Noto Sans Devanagari', margins: [b.getMarginTop(), b.getMarginRight(), b.getMarginBottom(), b.getMarginLeft()] }
  };
}

function getMonthFolder_(now) {
  ensureSetup_();
  const parent = DriveApp.getFolderById(props_().getProperty('LETTERS_FOLDER_ID'));
  const label = Utilities.formatDate(now, 'Asia/Kolkata', 'yyyy-MM');
  const it = parent.getFoldersByName(label);
  return it.hasNext() ? it.next() : parent.createFolder(label);
}

/** PDF मधील पानांची संख्या (न कळल्यास 0) */
function pdfPages_(fileId) {
  try {
    const t = DriveApp.getFileById(fileId).getBlob().getDataAsString('ISO-8859-1');
    return (t.match(/\/Type\s*\/Page(?![a-zA-Z])/g) || []).length;
  } catch (e) { return 0; }
}

/* ---------- टिपणी पत्र → Google Doc → PDF / Word (मोबाईल प्रिंटसाठी) ---------- */
function buildTipani_(items) {
  items = (items || []).slice(0, 30);
  if (!items.length) throw new Error('टिपणीसाठी प्रकरण नाही.');
  const S = getSettings_(), font = S.FONT || 'Noto Sans Devanagari', now = new Date();
  const name = 'टिपणी_' + Utilities.formatDate(now, 'Asia/Kolkata', 'yyyyMMdd-HHmm') + (items.length > 1 ? '_' + items.length + 'प्रकरणे' : '');
  PV_ = null;
  const doc = DocumentApp.create(name), body = doc.getBody();
  body.setPageWidth(595.28).setPageHeight(841.89).setMarginTop(42).setMarginBottom(40).setMarginLeft(51).setMarginRight(51);
  body.clear();
  const W = 493; // लिहिण्याची रुंदी (pt)
  const st = (p, o) => {
    o = o || {};
    p.setFontFamily(font).setFontSize(o.size || 11).setBold(!!o.bold).setUnderline(!!o.ul);
    p.setSpacingBefore(o.before || 0).setSpacingAfter(o.after || 0).setLineSpacing(o.line || 1.2);
    p.setIndentStart(o.ind || 0).setIndentFirstLine(o.first !== undefined ? o.first : (o.ind || 0));
    p.setAlignment(o.al || DocumentApp.HorizontalAlignment.LEFT);
    return p;
  };
  const CT = DocumentApp.HorizontalAlignment.CENTER;
  const fillCell = (cell, lines, o) => { // lines: [{t, bold, ul, ind, first, before, after}]
    cell.setPaddingTop(5).setPaddingBottom(5).setPaddingLeft(6).setPaddingRight(6);
    cell.clear();
    lines.forEach((ln, i) => {
      let p; if (i === 0) { p = cell.getChild(0).asParagraph(); p.setText(ln.t); } else { p = cell.appendParagraph(ln.t); }
      st(p, Object.assign({ size: 10.5, line: 1.2, after: 2 }, o || {}, ln));
    });
    if (!lines.length) st(cell.getChild(0).asParagraph(), { size: 10.5 });
  };
  const noBorder = t => { t.setBorderWidth(0); return t; };
  items.forEach((it, idx) => {
    if (idx > 0) body.appendPageBreak();
    st(body.appendParagraph('टिपणी पत्र'), { size: 15, bold: true, ul: true, al: CT, after: 2 });
    st(body.appendParagraph('उपविभागीय पोलीस अधिकारी कार्यालय, नागपूर विभाग'), { size: 12, bold: true, al: CT, after: 10 });
    // पहिल्या तीन मुद्द्यांची एक ओळ
    const t3 = noBorder(body.appendTable([(it.top3 || []).map(x => x[0] + ' : ' + x[1])]));
    [0.34, 0.26, 0.4].forEach((w, i) => t3.getRow(0).getCell(i).setWidth(Math.round(W * w)));
    for (let i = 0; i < 3; i++) { const c = t3.getRow(0).getCell(i); c.setPaddingLeft(0).setPaddingTop(1).setPaddingBottom(3); st(c.getChild(0).asParagraph(), { size: 11, bold: true }); }
    // बाकी मुद्दे: लेबल | मूल्य
    const rows = (it.rows || []).map(x => [x[0], ':  ' + (x[1] || '')]);
    if (rows.length) {
      const tr = noBorder(body.appendTable(rows));
      for (let r = 0; r < rows.length; r++) {
        const a = tr.getRow(r).getCell(0), b = tr.getRow(r).getCell(1);
        a.setWidth(150); b.setWidth(W - 150);
        [a, b].forEach(c => c.setPaddingTop(1).setPaddingBottom(2).setPaddingLeft(0));
        st(a.getChild(0).asParagraph(), { size: 11 });
        st(b.getChild(0).asParagraph(), { size: 11, bold: true });
      }
    }
    st(body.appendParagraph(''), { size: 4 });
    // मुख्य तक्ता
    const tb = body.appendTable([['केलेला तपास', 'त्रुटी व विधी अधिकारी यांचा शेरा', 'उपविभागीय पोलीस अधिकारी यांचा शेरा'], ['', '', '']]);
    tb.setBorderWidth(1);
    [0.46, 0.34, 0.2].forEach((w, i) => { tb.getRow(0).getCell(i).setWidth(Math.round(W * w)); tb.getRow(1).getCell(i).setWidth(Math.round(W * w)); });
    for (let i = 0; i < 3; i++) { const c = tb.getRow(0).getCell(i); c.setPaddingTop(5).setPaddingBottom(5); st(c.getChild(0).asParagraph(), { size: 10.5, bold: true, al: CT }); }
    const done = (it.done || []).map((x, i) => ({ t: (i + 1) + '. ' + x, ind: 16, first: 0 }));
    fillCell(tb.getRow(1).getCell(0), done);
    const err = (it.err || []).map((x, i) => ({ t: (i + 1) + '. ' + x, ind: 16, first: 0 }));
    const mid = [{ t: 'त्रुटी', bold: true, ul: true, after: 3 }].concat(err.length ? err : [{ t: '—' }]);
    mid.push({ t: '- - - - - - - - - - - - - - - - - -', before: 4, after: 2 });
    mid.push({ t: 'शेरा', bold: true, ul: true, after: 2 });
    mid.push({ t: it.shera || '', after: 6 });
    mid.push({ t: it.date || '', after: 0 });
    mid.push({ t: 'विधी अधिकारी' });
    fillCell(tb.getRow(1).getCell(1), mid);
    fillCell(tb.getRow(1).getCell(2), it.sd ? [{ t: 'शेरा', bold: true, ul: true, after: 2 }, { t: it.sd }] : []);
    tb.getRow(1).setMinimumHeight(380);
  });
  // शेवटचा रिकामा परिच्छेद काढा
  const last = body.getChild(body.getNumChildren() - 1);
  if (last.getType() === DocumentApp.ElementType.PARAGRAPH && last.asParagraph().getText() === '' && body.getNumChildren() > 1) { try { last.removeFromParent(); } catch (e) { } }
  const first = body.getChild(0);
  if (first.getType() === DocumentApp.ElementType.PARAGRAPH && first.asParagraph().getText() === '' && body.getNumChildren() > 1) { try { first.removeFromParent(); } catch (e) { } }
  doc.saveAndClose();
  const folder = getMonthFolder_(now);
  const docFile = DriveApp.getFileById(doc.getId());
  docFile.moveTo(folder);
  const docx = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + doc.getId() + '/export?mimeType=' + encodeURIComponent(DOCX_MIME), { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } }).getBlob().setName(name + '.docx');
  const docxFile = folder.createFile(docx);
  const pdfFile = folder.createFile(docFile.getAs(MimeType.PDF).setName(name + '.pdf'));
  return { name: name, pdfB64: Utilities.base64Encode(pdfFile.getBlob().getBytes()), pdfUrl: pdfFile.getUrl(), docxUrl: docxFile.getUrl(), pdfDownload: 'https://drive.google.com/uc?export=download&id=' + pdfFile.getId(), pages: pdfPages_(pdfFile.getId()) };
}

// ===== Claude.gs =====
/**
 * Claude API द्वारे PDF / रफ नोट्स मधून माहिती काढणे.
 * API key नसल्यास हा भाग वापरला जात नाही; फॉर्म हाताने भरता येतो.
 */

const CLAUDE_URL = 'https://api.anthropic.com/v1/messages';

/** Claude ने परत द्यायच्या माहितीचा ढाचा (सर्व मजकूर Unicode मराठीत) */
const EXTRACT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['police_station', 'case_no', 'case_year', 'sections', 'act', 'ps_javak_no', 'ps_javak_date',
    'summary_no', 'summary_date', 'person_name', 'report_type', 'body_paragraph', 'conclusion_phrase',
    'highlight_phrases', 'errors', 'remarks'],
  properties: {
    police_station: { type: 'string', description: 'पोलीस ठाण्याचे नाव, फक्त नाव (उदा. बुट्टीबोरी)' },
    case_no: { type: 'string', description: 'मर्ग / अपराध क्रमांक, फक्त अंक (उदा. 35)' },
    case_year: { type: 'string', description: 'पूर्ण वर्ष (उदा. 2026)' },
    sections: { type: 'string', description: 'कलम (उदा. 194 किंवा 77, 351(2))' },
    act: { type: 'string', description: 'कायदा संक्षेप (उदा. बिएनएसएस, बिएनएस)' },
    ps_javak_no: { type: 'string', description: 'पोलीस ठाण्याचा जावक क्रमांक (उदा. 250/26)' },
    ps_javak_date: { type: 'string', description: 'ठाणे जावक दिनांक dd/mm/yyyy' },
    summary_no: { type: 'string', description: 'मर्ग समरी क्रमांक (असल्यास)' },
    summary_date: { type: 'string', description: 'समरी दिनांक dd/mm/yyyy (असल्यास)' },
    person_name: { type: 'string', description: 'मृतक (AD) किंवा आरोपी (गुन्हा) यांचे नाव' },
    report_type: { type: 'string', enum: ['मर्ग समरी', 'दोषारोपपत्र', 'अ फायनल', 'ब फायनल', 'क फायनल', ''], description: 'प्रस्तावाचा प्रकार' },
    body_paragraph: { type: 'string', description: 'फक्त AD मंजुरी पत्रासाठी: पत्राचा मुख्य परिच्छेद; इतर प्रकारांसाठी रिकामे' },
    conclusion_phrase: { type: 'string', description: 'body_paragraph मधील मृत्यूचे कारण सांगणारा अधोरेखित करायचा नेमका वाक्यांश (body मध्ये जसाच्या तसा)' },
    highlight_phrases: { type: 'array', items: { type: 'string' }, description: 'body मध्ये ठळक करायचे वैद्यकीय अभिप्राय (उदा. Opinion reserved), जसेच्या तसे' },
    errors: { type: 'array', items: { type: 'string' }, description: 'त्रुटी / पूर्तता करायच्या बाबी, एक मुद्दा एक ओळ, औपचारिक मराठीत' },
    remarks: { type: 'string', description: 'माहिती अस्पष्ट / न सापडल्यास वापरकर्त्यासाठी छोटी सूचना' }
  }
};

const AD_SAMPLE_BODY =
  'उपरोक्त विषयान्वये सादर आहे की, पो.स्टे. बुटटीबोरी अकस्मात मृत्यु क्रं. 35/26 कलम 194 बिएनएसएस मधिल समरी क्रं.      /2026 दि.   /   /2026 अन्वये यातील ' +
  'मृतक जयदत्त मधुकर कालकर वय 55 वर्ष रा. डी रामनगर नागपुर ह.मु. गुलमोहर ढाबा, सोनेगाव हा दारू पिण्याच्या सवयीचा असुन दि. 23/05/2026 रोजी बोरखेडी रेल्वे येथे ' +
  'उपचार करून परत जात असतांना त्याची प्रकृती खराब होवुन तो मरण पावल्याचे तोंडी रिपोर्ट वरून सदरचा मर्ग नोंद करण्यात आले. सदर मृतकचे मरणाचे कारण माहित ' +
  'होण्याकरीता पोस्टमार्टम केले असता वैदयकीय अधिकारी यांनी Opinion reserved असा अभिप्राय दिला आहे. सदर मर्गची सि.ए. रिपोर्ट मध्ये विष आढळुन आले नाही. ' +
  'पोस्टमार्टम रिपोर्टची क्वेरी केली असता वैदयकीय अधिकारी यांनी Death is due to undetected poison असा अभिप्राय दिला आहे. सदर मर्ग मध्ये घटणास्थळ व इन्क्वेस्ट ' +
  'पंचनामा करण्यात आला असुन मृतकचे नातेवाईक व साक्षदार यांचे बयान नोंदविले असता त्यांनी मृतकाच्या मरणाबाबत कोणी संशय व्यक्त न केल्याने सदर मर्ग मध्ये ' +
  'अति प्रमाणात दारू सेवन केल्याने प्रकृती खराब होवुन मृत्यु या सदरा खाली मर्ग समरी तयार करून मंजुरीची आम्ही शिफारस करित आहोत.';

const SYSTEM_PROMPT =
  'तुम्ही महाराष्ट्र पोलीस, उपविभागीय पोलीस अधिकारी कार्यालयातील वाचक शाखेचे सहाय्यक आहात. ' +
  'पोलीस ठाण्याकडून आलेल्या मर्ग (अकस्मात मृत्यु / AD) समरी व गुन्ह्यांच्या दोषारोपपत्र / अंतिम अहवाल प्रस्तावांच्या पडताळणीसाठी ' +
  'जोडलेल्या PDF (जुने पत्र, डायरी पेपर, हस्तलिखित रफ नोट्स) मधून माहिती काढून दिलेल्या JSON ढाच्यात भरायची आहे.\n' +
  'नियम:\n' +
  '1. सर्व मराठी मजकूर Unicode देवनागरीत लिहा. PDF मधील मजकूर Kruti Dev सारख्या जुन्या फॉन्टमुळे बिघडलेला दिसला तर पानाची प्रतिमा वाचून योग्य मराठी लिहा.\n' +
  '2. कागदपत्रात नसलेली माहिती स्वतःहून बनवू नका. न सापडलेले क्षेत्र रिकामे ("") ठेवा आणि remarks मध्ये थोडक्यात सांगा.\n' +
  '3. क्रमांक, दिनांक, नावे कागदपत्रात जशी आहेत तशीच ठेवा. दिनांक dd/mm/yyyy स्वरूपात.\n' +
  '4. errors: वापरकर्त्याच्या रफ नोट्स / PDF वरील खुणा यांतील प्रत्येक त्रुटी एका स्वतंत्र, स्पष्ट, औपचारिक मराठी वाक्यात लिहा ' +
  '(उदा. "मृतकाच्या नातेवाईकांचे बयान डायरीत जोडलेले नाही, ते नोंदवून जोडावे."). नोट्स मध्ये नसलेल्या नवीन त्रुटी जोडू नका; ' +
  'फक्त अर्थ स्पष्ट करा. त्रुटी नसतील तर रिकामी यादी.\n' +
  '5. पत्र प्रकार "AD मंजुरी" असेल तरच body_paragraph लिहा: खालील नमुन्याच्या शैलीत एकच परिच्छेद, "उपरोक्त विषयान्वये सादर आहे की," ने सुरू, ' +
  'घटनेचा थोडक्यात तपशील, पोस्टमार्टम / सि.ए. / क्वेरी अभिप्राय, पंचनामा व बयान, आणि शेवटी "... या सदरा खाली मर्ग समरी तयार करून मंजुरीची आम्ही शिफारस करित आहोत." ' +
  'समरी क्रमांक / दिनांक माहीत नसल्यास नमुन्याप्रमाणे रिकाम्या जागा ठेवा. conclusion_phrase मध्ये body मधील मृत्यूचे कारण सांगणारा भाग जसाच्या तसा द्या.\n' +
  'नमुना परिच्छेद:\n' + AD_SAMPLE_BODY;

function buildUserPrompt_(kind, notes) {
  let t = 'पत्र प्रकार: ' + KINDS[kind] + '\n';
  if (kind === 'AD_TRUTI' || kind === 'DP_TRUTI') {
    t += 'हे त्रुटी पत्र आहे: errors यादी सर्वात महत्त्वाची आहे.\n';
  }
  if (kind === 'DP_MANJURI') {
    t += 'हे मंजुरी पत्र आहे; नोट्स मध्ये किरकोळ सूचना / पूर्तता असल्यास त्या errors मध्ये द्या, नसल्यास रिकामी यादी.\n';
  }
  if (notes && String(notes).trim()) {
    t += '\nवापरकर्त्याच्या रफ नोट्स (त्रुटी / सूचना):\n"""\n' + String(notes).trim() + '\n"""\n';
  }
  t += '\nजोडलेल्या कागदपत्रांवरून JSON भरा.';
  return t;
}

/**
 * PDF (Drive file id, ऐच्छिक) व रफ नोट्स Claude ला पाठवून काढलेली माहिती परत देते.
 */
function callClaude_(kind, pdfFileId, notes) {
  const key = getApiKey_();
  if (!key) throw new Error('Claude API key सेट केलेली नाही. "सेटिंग्ज" टॅबमध्ये key टाका, किंवा फॉर्म हाताने भरा.');
  const s = getSettings_();
  const model = (s.CLAUDE_MODEL || 'claude-opus-5-5').trim();

  const content = [];
  if (pdfFileId) {
    const blob = DriveApp.getFileById(pdfFileId).getBlob();
    if (blob.getBytes().length > 24 * 1024 * 1024) throw new Error('PDF 24 MB पेक्षा मोठी आहे. कमी पाने / कमी रिझोल्युशनने स्कॅन करा.');
    content.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: Utilities.base64Encode(blob.getBytes()) } });
  }
  content.push({ type: 'text', text: buildUserPrompt_(kind, notes) });

  const body = {
    model: model,
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    output_config: {
      effort: (s.CLAUDE_EFFORT || 'low').trim(),
      format: { type: 'json_schema', schema: EXTRACT_SCHEMA }
    },
    messages: [{ role: 'user', content: content }]
  };
  const headers = { 'x-api-key': key, 'anthropic-version': '2026-10-21' };
  // सुरक्षा-फिल्टरने विनंती नाकारल्यास दुसऱ्या मॉडेलवर आपोआप पुन्हा प्रयत्न (Opus 5.5 / Sonnet 5.5 साठी)
  if (/^claude-(opus-5|sonnet-5-5|fable-5)/.test(model)) {
    body.fallbacks = 'default';
    headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
  }

  const res = UrlFetchApp.fetch(CLAUDE_URL, {
    method: 'post', contentType: 'application/json', headers: headers,
    payload: JSON.stringify(body), muteHttpExceptions: true
  });
  const code = res.getResponseCode();
  let j;
  try { j = JSON.parse(res.getContentText()); } catch (e) { throw new Error('Claude कडून अनपेक्षित उत्तर (' + code + ').'); }
  if (code !== 200) {
    const msg = (j.error && j.error.message) || res.getContentText().slice(0, 300);
    if (code === 401) throw new Error('API key चुकीची आहे (401). सेटिंग्जमध्ये पुन्हा टाका.');
    if (code === 429 || code === 529) throw new Error('Claude सध्या व्यस्त आहे (' + code + '). एक मिनिटाने पुन्हा प्रयत्न करा.');
    throw new Error('Claude API त्रुटी (' + code + '): ' + msg);
  }
  if (j.stop_reason === 'refusal') throw new Error('Claude ने ही विनंती नाकारली. माहिती हाताने भरा.');
  if (j.stop_reason === 'max_tokens') throw new Error('उत्तर अपूर्ण राहिले. कमी पानांची PDF देऊन पुन्हा प्रयत्न करा.');
  const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const data = JSON.parse(text);
  data._usage = j.usage || {};
  return data;
}

/* ======================================================================
 * v5.0: फोटो (प्रतिमा) वरून माहिती – केस डायरी व PS पत्र
 * ====================================================================== */

const DIARY_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['kind', 'ps', 'no', 'year', 'kalam', 'act', 'rt', 'complainant', 'accused', 'dt', 'arrest', 'io', 'diary', 'desc', 'remarks'],
  properties: {
    kind: { type: 'string', enum: ['G', 'AD', ''], description: 'G = गुन्हा (अपराध क्रमांक), AD = अकस्मात मृत्यू / मर्ग' },
    ps: { type: 'string', description: 'पोलीस ठाण्याचे नाव (फक्त नाव)' },
    no: { type: 'string', description: 'अपराध क्र. / मर्ग क्र. फक्त अंक' },
    year: { type: 'string', description: 'पूर्ण वर्ष, उदा. 2026' },
    kalam: { type: 'string', description: 'कलमे जशी लिहिली तशी (उदा. 281, 125(अ) BNS)' },
    act: { type: 'string', description: 'कायदा संक्षेप (बिएनएस / बिएनएसएस / भादंवि)' },
    rt: { type: 'string', enum: ['दोषारोपपत्र', 'अ फायनल', 'ब फायनल', 'क फायनल', 'मर्ग समरी', ''], description: 'प्रस्ताव प्रकार, माहिती नसेल तर रिकामे' },
    complainant: { type: 'string', description: 'फिर्यादी / खबर देणार: नाव, वय, पत्ता' },
    accused: { type: 'string', description: 'आरोपीचे नाव (गुन्हा) किंवा मृतकाचे नाव, वय, पत्ता (AD)' },
    dt: { type: 'string', description: 'दाखल दिनांक व वेळ' },
    arrest: { type: 'string', description: 'आरोपी अटक दिनांक/वेळ (AD मध्ये मृत्यू दिनांक/वेळ)' },
    io: { type: 'string', description: 'तपासी अधिकारी / अंमलदार' },
    diary: { type: 'string', description: 'केस डायरी क्र. व दिनांक' },
    desc: { type: 'string', description: 'घटनेचे थोडक्यात वर्णन (2-4 वाक्ये, औपचारिक मराठी)' },
    remarks: { type: 'string', description: 'अस्पष्ट / न सापडलेल्या माहितीबद्दल छोटी सूचना' }
  }
};

const AD_PS_SCHEMA = {
  type: 'object', additionalProperties: false,
  required: ['ps', 'no', 'year', 'psj', 'psd', 'name', 'hak', 'pancha', 'n', 'sum', 'pm', 'pend', 'concl', 'sadar', 'remarks'],
  properties: {
    ps: { type: 'string', description: 'पोलीस ठाण्याचे फक्त नाव (उदा. बेला); जिल्हा, "पो.स्टे." असे शब्द नकोत' },
    no: { type: 'string', description: 'मर्ग क्रमांक (अंक)' },
    year: { type: 'string', description: 'पूर्ण वर्ष' },
    psj: { type: 'string', description: 'पो.स्टे. जावक क्रमांक' },
    psd: { type: 'string', description: 'पो.स्टे. पत्राचा दिनांक dd/mm/yyyy' },
    name: { type: 'string', description: 'मृतकाचे पूर्ण नाव' },
    hak: { type: 'string', description: 'परिच्छेद 1: घटनेची हकीकत. "यातील मृतक ..." ने सुरू करा; मर्ग कशावरून दाखल झाला तेही लिहा. मूळ पत्रातील तथ्येच.' },
    pancha: { type: 'string', description: 'परिच्छेद 2 चा भाग: इन्क्वेस्ट व घटनास्थळ पंचनामा कोणी (नाव, पद, बक्कल क्र.) केला, एक-दोन वाक्ये' },
    n: { type: 'string', description: 'नोंदविलेल्या बयाणांची संख्या (अंक)' },
    sum: { type: 'string', description: 'बयाणांचा एका वाक्यातील सारांश (मृतक कसा मरण पावला / संशय आहे का)' },
    pm: { type: 'string', description: 'परिच्छेद 3: डॉक्टर / PM अभिप्राय, सी.ए. (व्हीसेरा) अहवाल व Final Cause of Death – इंग्रजी अभिप्राय जसेच्या तसे “ ” मध्ये' },
    pend: { type: 'string', description: 'अजून प्रलंबित (बाकी) अहवाल असतील तर त्याबद्दल एक वाक्य; नसतील तर रिकामे' },
    concl: { type: 'string', description: 'परिच्छेद 4 (एकंदरीत): थोडक्यात निष्कर्ष एक वाक्य' },
    sadar: { type: 'string', description: 'कोणत्या सदराखाली समरी (उदा. दारूच्या अति सेवनामुळे प्रकृती खराब होऊन मृत्यू)' },
    remarks: { type: 'string', description: 'अस्पष्ट / न सापडलेल्या माहितीबद्दल सूचना' }
  }
};

/** फोटो वाचनात अचूकता महत्त्वाची: सेटिंगमध्ये low/medium असले तरी किमान high वापरतो. */
function visionEffort_(s) {
  const e = String((s && s.CLAUDE_EFFORT) || '').trim();
  return ['xhigh', 'max'].indexOf(e) >= 0 ? e : 'high';
}

/** हस्तलिखित / छापील मराठी कागद अचूक वाचण्यासाठी सामायिक नियम */
const READ_RULES =
  'अचूक वाचनाचे नियम (सर्वात महत्त्वाचे): ' +
  'अ) नावे, गावे / पत्ते, क्रमांक, दिनांक, वेळ, वय, बक्कल क्र., कलमे अक्षरशः फोटोत आहेत तशीच लिहा; स्पेलिंग "सुधारू" नका, अंदाजाने बदलू नका. ' +
  'ब) प्रत्येक शब्द काळजीपूर्वक वाचा; एखादा शब्द / अंक स्पष्ट वाचता येत नसेल तर तो अंदाजाने भरू नका, त्या जागी [?] लिहा व remarks मध्ये कोणते अस्पष्ट आहे ते सांगा. ' +
  'क) दिनांक dd/mm/yyyy; 1/7, 4/9, 3/8, 5/6 असे सारखे दिसणारे अंक दोनदा तपासा; एकाच तारखेचा उल्लेख कागदात अनेक ठिकाणी असल्यास सर्व ठिकाणी जुळतो का ते पाहा. ' +
  'ड) मजकूर मूळ पत्रातील वाक्यांप्रमाणेच ठेवा; फक्त आवश्यक तेवढेच जोडा / छोटे करा, नवे तथ्य किंवा तर्क घालू नका. ' +
  'इ) अनेक फोटो असल्यास ते एकाच पत्राची पाने समजा; सर्व पाने वाचूनच भरा. ' +
  'फ) भरून झाल्यावर प्रत्येक फील्ड पुन्हा फोटोशी तुलना करून तपासा.';

function claudeVision_(system, userText, images, schema, maxTokens) {
  const key = getApiKey_();
  if (!key) throw new Error('NO_KEY');
  const s = getSettings_();
  const model = (s.CLAUDE_MODEL || 'claude-opus-5-5').trim();
  const content = [];
  (images || []).slice(0, 6).forEach(im => {
    const mt = /^image\/(jpeg|png|webp|gif)$/.test(im.mime || '') ? im.mime : 'image/jpeg';
    content.push({ type: 'image', source: { type: 'base64', media_type: mt, data: im.b64 } });
  });
  content.push({ type: 'text', text: userText });
  const body = {
    model: model, max_tokens: maxTokens || 8000, system: system,
    output_config: { effort: visionEffort_(s), format: { type: 'json_schema', schema: schema } },
    messages: [{ role: 'user', content: content }]
  };
  const headers = { 'x-api-key': key, 'anthropic-version': '2026-10-21' };
  if (/^claude-(opus-5|sonnet-5-5|fable-5)/.test(model)) { body.fallbacks = 'default'; headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; }
  const send = () => UrlFetchApp.fetch(CLAUDE_URL, { method: 'post', contentType: 'application/json', headers: headers, payload: JSON.stringify(body), muteHttpExceptions: true });
  let res;
  try { res = send(); } catch (e) {
    // जास्त effort मुळे वेळ संपल्यास (timeout) एकदा medium ने पुन्हा प्रयत्न
    if (!/timeout|timed out|वेळ/i.test(String(e && e.message || e)) || body.output_config.effort === 'medium') throw e;
    body.output_config.effort = 'medium'; res = send();
  }
  const code = res.getResponseCode();
  let j;
  try { j = JSON.parse(res.getContentText()); } catch (e) { throw new Error('Claude कडून अनपेक्षित उत्तर (' + code + ').'); }
  if (code !== 200) {
    if (code === 401) throw new Error('API key चुकीची आहे (401). सेटिंगमध्ये पुन्हा टाका.');
    if (code === 429 || code === 529) throw new Error('Claude सध्या व्यस्त आहे. एक मिनिटाने पुन्हा प्रयत्न करा.');
    throw new Error('Claude API त्रुटी (' + code + '): ' + ((j.error && j.error.message) || '').slice(0, 200));
  }
  if (j.stop_reason === 'refusal') throw new Error('Claude ने ही विनंती नाकारली. माहिती हाताने भरा.');
  if (j.stop_reason === 'max_tokens') throw new Error('उत्तर अपूर्ण राहिले. कमी फोटो देऊन पुन्हा प्रयत्न करा.');
  const text = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  return JSON.parse(text);
}

const DIARY_SYSTEM =
  'तुम्ही महाराष्ट्र पोलीस विधी अधिकारी कार्यालयातील सहाय्यक आहात. दिलेल्या केस डायरीच्या फोटोंमधून (हस्ताक्षर / छापील) ' +
  'माहिती काढून JSON भरा. नियम: 1) मराठी मजकूर Unicode देवनागरीत. 2) फोटोत नसलेली माहिती स्वतः बनवू नका; न सापडलेले रिकामे "" ठेवा व remarks मध्ये सांगा. ' +
  '3) नावे, क्रमांक, दिनांक जशी आहेत तशीच. 4) मर्ग / अकस्मात मृत्यू असेल तर kind = AD, अपराध क्रमांक असेल तर G. ' +
  '5) desc: डायरीतील घटनेचे 2-4 वाक्यांत औपचारिक वर्णन.\n' + READ_RULES;

const AD_PS_SYSTEM =
  'तुम्ही उपविभागीय पोलीस अधिकारी कार्यालयातील वाचक शाखेचे सहाय्यक आहात. पोलीस ठाण्याकडून आलेल्या मर्ग (AD) समरी मंजुरी पत्राच्या फोटोंमधून ' +
  'माहिती काढून JSON भरा. नियम: 1) मराठी Unicode देवनागरी; इंग्रजी वैद्यकीय अभिप्राय जसेच्या तसे. 2) पत्रात नसलेले काहीही बनवू नका; न सापडलेले रिकामे ठेवा. ' +
  '3) बयाणे: प्रत्येकाचे नाव लिहू नका, संख्या n मध्ये व एका वाक्यात सारांश sum मध्ये द्या. 4) pancha मध्ये एक-दोन वाक्ये. 5) pm मध्ये PM, CA व Final Cause अभिप्राय. ' +
  '6) मोबाईल नंबर / वैयक्तिक संपर्क माहिती कुठेही लिहू नका. ' +
  '7) hak, pancha, pm मध्ये पो.स्टे. पत्रातील वाक्ये शक्य तितकी जशीच्या तशी घ्या (फक्त Unicode मध्ये); मृतकाचे नाव, वय, पत्ता, घटनेचे ठिकाण, दिनांक व वेळ अचूक असावेत. ' +
  '8) डॉक्टरांचे इंग्रजी अभिप्राय (PM / Final Cause / CA) एकही शब्द न बदलता, इंग्रजीतच “ ” मध्ये.\n' + READ_RULES;

function extractDiaryImages_(images) {
  return aiVision_(DIARY_SYSTEM, 'या केस डायरीच्या फोटोंवरून JSON भरा. नावे, क्रमांक व दिनांक अक्षरशः अचूक हवेत.', images, DIARY_SCHEMA, 16000);
}
function extractAdPsImages_(images) {
  return aiVision_(AD_PS_SYSTEM + learnExamplesText_(), 'या PS पत्राच्या फोटोंवरून JSON भरा. नावे, क्रमांक, दिनांक व डॉक्टरांचे अभिप्राय अक्षरशः अचूक हवेत.', images, AD_PS_SCHEMA, 16000);
}

/* ---------- Gemini (पर्यायी) ---------- */
function aiVision_(system, userText, images, schema, maxTokens) {
  return aiEngine_() === 'gemini' ? geminiVision_(system, userText, images, schema, maxTokens) : claudeVision_(system, userText, images, schema, maxTokens);
}

function geminiVision_(system, userText, images, schema, maxTokens) {
  const key = getGeminiKey_();
  if (!key) throw new Error('NO_KEY');
  const model = String(getSettings_().GEMINI_MODEL || 'gemini-3.6-flash').trim();
  const parts = [];
  (images || []).slice(0, 6).forEach(im => {
    const mt = /^image\/(jpeg|png|webp)$/.test(im.mime || '') ? im.mime : 'image/jpeg';
    parts.push({ inline_data: { mime_type: mt, data: im.b64 } });
  });
  parts.push({ text: userText + '\n\nफक्त एक वैध JSON द्या. सर्व फील्ड असावीत (न सापडल्यास ""). JSON schema:\n' + JSON.stringify(schema) });
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent';
  // अचूकतेसाठी: जास्त विचार (thinking high) व फोटो उच्च रिझोल्युशनमध्ये. मॉडेलला न चालल्यास हे पर्याय काढून पुन्हा.
  const mk = (withSchema, acc) => {
    const gc = { responseMimeType: 'application/json', maxOutputTokens: Math.max(maxTokens || 8000, 24000) };
    if (withSchema) gc.responseJsonSchema = schema;
    if (acc) { gc.thinkingConfig = /gemini-[3-9]/.test(model) ? { thinkingLevel: 'high' } : { thinkingBudget: -1 }; gc.mediaResolution = 'MEDIA_RESOLUTION_HIGH'; }
    return { systemInstruction: { parts: [{ text: system }] }, contents: [{ role: 'user', parts: parts }], generationConfig: gc };
  };
  const send = body => UrlFetchApp.fetch(url, { method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': key }, payload: JSON.stringify(body), muteHttpExceptions: true });
  let res;
  try { res = send(mk(true, true)); } catch (e) {
    if (!/timeout|timed out/i.test(String(e && e.message || e))) throw e;
    res = send(mk(true, false)); // वेळ संपल्यास साध्या पद्धतीने पुन्हा
  }
  if (res.getResponseCode() === 400 && /thinking|media|resolution|unknown name|invalid/i.test(res.getContentText())) res = send(mk(true, false));
  if (res.getResponseCode() === 400 && /schema|json/i.test(res.getContentText())) res = send(mk(false, false));
  const code = res.getResponseCode();
  let j;
  try { j = JSON.parse(res.getContentText()); } catch (e) { throw new Error('Gemini कडून अनपेक्षित उत्तर (' + code + ').'); }
  if (code !== 200) {
    const m = String((j.error && j.error.message) || '').slice(0, 200);
    if (code === 400 && /API key/i.test(m)) throw new Error('Gemini key चुकीची आहे. सेटिंगमध्ये पुन्हा टाका.');
    if (code === 401 || code === 403) throw new Error('Gemini key चुकीची किंवा परवानगी नाही (' + code + '). ' + m);
    if (code === 404) throw new Error('Gemini मॉडेलचे नाव चुकीचे आहे: ' + model + '. सेटिंगमध्ये बदला.');
    if (code === 429) throw new Error('Gemini ची मर्यादा संपली (429). थोड्या वेळाने प्रयत्न करा.');
    throw new Error('Gemini त्रुटी (' + code + '): ' + m);
  }
  const cand = (j.candidates || [])[0];
  if (cand && cand.finishReason === 'MAX_TOKENS') throw new Error('Gemini चे उत्तर अपूर्ण राहिले. कमी फोटो देऊन पुन्हा प्रयत्न करा.');
  if (!cand) throw new Error('Gemini ने उत्तर दिले नाही' + (j.promptFeedback && j.promptFeedback.blockReason ? ' (' + j.promptFeedback.blockReason + ')' : '') + '. माहिती हाताने भरा.');
  const txt = ((cand.content && cand.content.parts) || []).filter(p => !p.thought).map(p => p.text || '').join('').trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try { return JSON.parse(txt); } catch (e) { throw new Error('Gemini चे उत्तर वाचता आले नाही. पुन्हा प्रयत्न करा.'); }
}

// ===== Ocr.gs =====
/**
 * PS कडून आलेल्या पत्राची PDF / फोटो → Google Drive OCR (मोफत) → मजकूर → मूलभूत माहिती.
 * Drive REST API थेट वापरतो (Services मध्ये Drive जोडण्याची गरज नाही).
 * OCR: एका वेळी 1-3 पानांचे पत्र द्या; मोठ्या PDF चे फक्त सुरुवातीचे पान वाचले जाते.
 */

function ocrUpload_(b64, fileName, mime) {
  ensureSetup_();
  mime = mime || 'application/pdf';
  const blob = Utilities.newBlob(Utilities.base64Decode(b64), mime, fileName || ('upload_' + Date.now()));
  const folder = DriveApp.getFolderById(props_().getProperty('SOURCE_FOLDER_ID'));
  const src = folder.createFile(blob);
  const out = { fileId: src.getId(), url: src.getUrl(), text: '', fields: {} };
  try {
    let text = driveOcr_(blob, folder.getId());
    if (looksKrutiDev_(text)) text = krutiToUnicode_(text);
    out.text = text.slice(0, 12000);
    out.fields = parsePsLetter_(text);
  } catch (e) {
    out.error = 'मजकूर वाचता आला नाही (' + e.message + '). माहिती हाताने भरा.';
  }
  return out;
}

/**
 * Google Drive OCR – थेट Drive REST API ने (Services मध्ये काही जोडायची गरज नाही).
 * फाइल Google Doc मध्ये रूपांतरित (मराठी OCR) → साधा मजकूर → तात्पुरती फाइल काढून टाकली.
 */
function driveOcr_(blob, folderId) {
  const token = ScriptApp.getOAuthToken();
  const boundary = 'scrutani' + Date.now();
  const meta = JSON.stringify({ name: 'ocr_tmp_' + Date.now(), mimeType: 'application/vnd.google-apps.document', parents: [folderId] });
  const head = '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + boundary +
    '\r\nContent-Type: ' + (blob.getContentType() || 'application/pdf') + '\r\n\r\n';
  const tail = '\r\n--' + boundary + '--';
  const payload = Utilities.newBlob(head).getBytes().concat(blob.getBytes()).concat(Utilities.newBlob(tail).getBytes());
  const up = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&ocrLanguage=mr&fields=id', {
    method: 'post', contentType: 'multipart/related; boundary=' + boundary, payload: payload,
    headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true
  });
  if (up.getResponseCode() >= 300) throw new Error('OCR अपलोड अयशस्वी (' + up.getResponseCode() + '): ' + up.getContentText().slice(0, 200));
  const id = JSON.parse(up.getContentText()).id;
  try {
    const ex = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/export?mimeType=text%2Fplain', {
      headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true
    });
    if (ex.getResponseCode() >= 300) throw new Error('OCR मजकूर मिळाला नाही (' + ex.getResponseCode() + ')');
    return ex.getBlob().getDataAsString('UTF-8').replace(/^\uFEFF/, '');
  } finally {
    try { UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id, { method: 'delete', headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true }); } catch (e) { }
  }
}

/** अनेक फोटो / पाने: सर्व मजकूर एकत्र करून पुन्हा माहिती काढणे */
function parseOcrText_(text) { return parsePsLetter_(String(text || '')); }

/* ---------------- मजकुरातून माहिती ---------------- */

function normDigits_(s) { return String(s).replace(/[०-९]/g, d => String('०१२३४५६७८९'.indexOf(d))); }
function fullYear_(y) { y = String(y); return y.length === 2 ? '20' + y : y; }
function normName_(s) { return String(s).replace(/ट्ट|टट/g, 'ट').replace(/[\s.,]/g, '').replace(/ी/g, 'ि').replace(/ू/g, 'ु'); }

function parsePsLetter_(raw) {
  const t = normDigits_(raw).replace(/‍|‌/g, '');
  const f = {};
  const S = getSettings_();

  // पोलीस ठाणे: सेटिंग्जमधील यादीतील सर्वात लांब जुळणारे नाव
  const stations = String(S.STATIONS || '').split(',').map(x => x.trim()).filter(Boolean)
    .sort((a, b) => normName_(b).length - normName_(a).length);
  const nt = normName_(t);
  for (const st of stations) { if (nt.indexOf(normName_(st)) >= 0) { f.ps = st; break; } }
  if (!f.ps) {
    const m = t.match(/पो\.?\s*स्टे\.?\s*([^\s,.\n]+(?:\s+[^\s,.\n]+)?)/);
    if (m) f.ps = m[1].replace(/\s*(अप|मर्ग|गु).*$/, '').trim();
  }

  // मर्ग / अपराध क्रमांक
  let m = t.match(/मर्ग\s*\.?\s*(?:क्रं?|नं)\.?\s*[:\-]?\s*(\d{1,5})\s*\/\s*(\d{2,4})/);
  if (m) { f.caseType = 'मर्ग'; f.case_no = m[1]; f.case_year = fullYear_(m[2]); }
  else {
    m = t.match(/(?:अप(?:राध)?\.?\s*(?:क्रं?|नं)|गु\.?\s*र\.?\s*(?:क्रं?|नं)|गुन्हा\s*(?:क्रं?|नं)|Cr\.?\s*No)\.?\s*[:\-]?\s*(\d{1,5})\s*\/\s*(\d{2,4})/i);
    if (m) { f.caseType = 'गुन्हा'; f.case_no = m[1]; f.case_year = fullYear_(m[2]); }
  }

  // कलम व कायदा
  m = t.match(/कलम\s*([0-9][0-9()\s,.\/\-अबकडइईउएa-zA-Z]*?)\s*(बि\.?\s*एन\.?\s*एस\.?\s*एस|बि\.?\s*एन\.?\s*एस|भा\.?\s*द\.?\s*वि|भादंवि|जा\.?\s*फौ|BNSS|BNS|IPC|सहकलम|$|\n)/);
  if (m) {
    f.sections = m[1].replace(/[\s,]+$/, '').trim();
    const a = (m[2] || '').replace(/[\s.]/g, '');
    f.act = /एसएस|BNSS/.test(a) ? 'बिएनएसएस' : /एनएस|BNS/.test(a) ? 'बिएनएस' : /भा|IPC/.test(a) ? 'भादंवि' : /जाफौ/.test(a) ? 'जा.फौ.' : '';
  }

  // प्रस्ताव प्रकार
  if (f.caseType !== 'मर्ग') {
    const fm = t.match(/(अ|ब|क|सि|ए|बी|A|B|C)\s*[-.]?\s*(?:फायनल|फाइनल|समरी|final)/i);
    if (fm) {
      const k = fm[1].toUpperCase();
      f.report_type = (k === 'अ' || k === 'ए' || k === 'A') ? 'अ फायनल' : (k === 'ब' || k === 'बी' || k === 'B') ? 'ब फायनल' : 'क फायनल';
    } else if (/दोषारोप|दोशारोप|चार्ज\s*शीट|चार्जशिट/.test(t)) f.report_type = 'दोषारोपपत्र';
  }

  // तपास अधिकारी
  const rank = '(पो\\.?\\s*नि\\.?|स\\.?\\s*पो\\.?\\s*नि\\.?|पो\\.?\\s*उप\\.?\\s*नि\\.?|पोउपनि|सपोनि|पोनि|स\\.?\\s*फौ\\.?|सफौ|पो\\.?\\s*हवा\\.?|पोहवा|ना\\.?\\s*पो\\.?\\s*शि\\.?|नापोशि|म\\.?\\s*पो\\.?\\s*उप\\.?\\s*नि\\.?|PSI|API|ASI|PI)';
  m = t.match(new RegExp('(?:तपासी|तपास)\\s*(?:अधिकारी|अंमलदार|अमलदार)\\s*[:\\-–]?\\s*' + rank + '?\\s*([^\\n,;:()]{3,40})'));
  if (m) f.io_name = ((m[1] ? m[1].replace(/\s+/g, '') + ' ' : '') + m[2]).replace(/\s+(यांनी|यांचे|हे|यांच्या).*$/, '').trim();
  else {
    m = t.match(new RegExp(rank + '\\s+([अ-ह][^\\n,;:()]{2,35})'));
    if (m) f.io_name = (m[1].replace(/\s+/g, '') + ' ' + m[2]).replace(/\s+(यांनी|यांचे|हे|यांच्या|बक्कल).*$/, '').trim();
  }

  // जावक क्र. व दिनांक (PS चे पत्र)
  m = t.match(/जा\.?\s*(?:क्रं?|क)\.?\s*[:\-\/\s]*([0-9][0-9\/\s\-]{0,15})/);
  if (m) f.ps_javak_no = m[1].replace(/\s+/g, '').replace(/[\/\-]+$/, '');
  m = t.match(/(?:दि|दिनांक)\.?\s*[:\-]?\s*(\d{1,2})\s*[.\/\-]\s*(\d{1,2})\s*[.\/\-]\s*(\d{2,4})/);
  if (m) f.ps_javak_date = ('0' + m[1]).slice(-2) + '/' + ('0' + m[2]).slice(-2) + '/' + fullYear_(m[3]);

  // मृतक / आरोपी
  m = t.match(/मृतक(?:ाचे नाव|ाचे|)\s*(?:नामे)?\s*[:\-]?\s*([अ-ह][^\n,;:()0-9]{3,40}?)\s+(?:वय|रा\.|राह)/);
  if (m) f.person_name = m[1].trim();
  else {
    m = t.match(/आरोपी(?:चे नाव|)\s*(?:नामे)?\s*[:\-]?\s*([अ-ह][^\n,;:()0-9]{3,40}?)\s+(?:वय|रा\.|राह)/);
    if (m) f.person_name = m[1].trim();
  }
  if (f.caseType === 'मर्ग') Object.assign(f, parseAdLetter_(t));
  return f;
}

/**
 * AD (मर्ग) साठी ठाण्याच्या पत्रातून मंजुरी परिच्छेदाचे भाग:
 * हकीकत, पोस्टमार्टम अभिप्राय, सि.ए., अंतिम कारण, एकंदरीत चौकशी, कोणत्या सदराखाली.
 */
function parseAdLetter_(t) {
  const f = {};
  const one = s => String(s || '').replace(/\s+/g, ' ').replace(/^[\s,.:;\-–]+|[\s,;:\-–]+$/g, '').trim();
  const flat = t.replace(/\r/g, '').replace(/-\n/g, '').replace(/\n+/g, ' ').replace(/\s+/g, ' ');
  let m;
  // मृतक नाव / पत्ता
  m = flat.match(/मृतक(?:ा|ाचे|)\s*(?:नामे|नाव)\s*[:\-]?\s*([अ-ह][^,;:()0-9]{3,45}?)\s+(?:वय\s*(\d{1,3})[^,]*?)?\s*रा\.\s*([^]{3,120}?)(?=\s+(?:ह\.\s*मु|हा\s|ही\s|याने|यांनी|हिने|याचा|याची|यास\s)|\s*,\s*(?:व्यव|ता\.)|$)/);
  if (m) { f.person_name = one(m[1]); if (m[2]) f.ad_age = m[2]; f.ad_addr = one(m[3]); }
  m = flat.match(/ह\.\s*मु\.?\s*([^.]{3,60}?)(?=\s+(?:हा\s|ही\s|याने|हिने|यांना)|\.)/);
  if (m) f.ad_haddr = one(m[1]);
  m = flat.match(/वय\s*(\d{1,3})\s*(?:वर्ष|वर्षे|साल)/);
  if (m && !f.ad_age) f.ad_age = m[1];
  // हकीकत: "हकीकत अशा प्रकारे आहे की, ..." ते "...रिपोर्टवरुन / वरुन पो.स्टे." पर्यंत
  m = flat.match(/हकीकत\s*(?:अशा|अश्या|अशी)\s*(?:प्रकारे|प्रकारची)?\s*आहे\s*की\s*,?\s*([^]{20,900}?)\s*(?:अशा|अश्या)?\s*(?:तक्रारदार|फिर्यादी|खबर\S*)?\s*(?:यांचे|यांच्या)?\s*(?:तोंडी|लेखी)?\s*(?:रिपोर्ट|रिपोर्टवरु?न|रिपोर्ट\s*वरु?न)/);
  if (m) f.ad_event = one(m[1]).replace(/^(?:यातील\s*)?(?:नमुद\s*)?मृतक\s*(?:हा|ही)?\s*/, '');
  if (/तोंडी/.test(flat)) f.ad_report = 'तोंडी रिपोर्ट'; else if (/लेखी/.test(flat)) f.ad_report = 'लेखी रिपोर्ट';
  // पोस्टमार्टम अभिप्राय (पहिला इंग्रजी अभिप्राय)
  m = flat.match(/(?:पी\.?\s*एम\.?|पोस्ट\s*मार्टम|शवविच्छेदन)\s*(?:रिपोर्ट|अहवाल)\S*\s*(?:मध्ये)?\s*(?:डॉ\.?|डॉक्टर|वैद्यकीय अधिकारी)?\s*(?:नी|यांनी)?\s*[“"']?\s*([A-Za-z][A-Za-z0-9 ,.()\-\/]{4,160}?)\s*[”"']?\s*(?:असा|अशा|अस)\s*(?:अहवाल|अभिप्राय)/i);
  if (m) f.ad_pm = one(m[1]);
  // सि.ए. अहवाल
  m = flat.match(/(?:सी\.?|सि\.?)\s*ए\.?\s*[^.]{0,120}?((?:General|No|Negative|Positive|Ethyl|Alcohol|Organo|The)[A-Za-z0-9 ,.()\-\/]{5,200}?)(?=\s*(?:प्राप्त|असा|अशा|[अ-ह]))/i);
  if (m) f.ad_ca = one(m[1]).replace(/[.]$/, '');
  // क्वेरी नंतरचे / अंतिम कारण
  m = flat.match(/(?:Final\s*Cause[^.]{0,60}?|क्यु?वे?री[^.]{0,120}?)(?:डॉ\.?\s*नी|यांनी)?\s*[“"]?\s*((?:Death|Cause)[A-Za-z0-9 ,.()\-\/]{4,160}?)\s*[”"]?\s*(?:असा|अशा)/i);
  if (m && (!f.ad_pm || one(m[1]) !== f.ad_pm)) f.ad_query = one(m[1]);
  // एकंदरीत चौकशी अंती
  m = flat.match(/(?:एकंदरीत|एंकदरीत|एकंदरित)\s*(?:मर्ग)?\s*चौकशी\s*अंती\s*,?\s*([^]{20,600}?(?:आहे|आहेत|झाला|झाली|पावला|पावली|आले)\s*[.।])/);
  if (m) f.ad_overall = one(m[1]);
  // कोणत्या सदराखाली
  m = flat.match(/(?:मर्ग\s*मध्ये|मर्गमध्ये|सदरच्या\s*मर्ग\S*)\s*([^.]{5,200}?)\s*(?:या|ह्या)\s*सदरा\s*खाली/);
  if (!m) m = flat.match(/([^.,]{5,160}?)\s*(?:या|ह्या)\s*सदराखाली/);
  if (m) f.ad_concl = one(m[1]).replace(/^.*(?:असुन|असून)\s*सदरच्या\s*मर्ग\S*\s*/, '');
  return f;
}

/* ---------------- Kruti Dev → Unicode (जुन्या फॉन्टमधील मजकुरासाठी) ---------------- */

function looksKrutiDev_(s) {
  const dev = (s.match(/[ऀ-ॿ]/g) || []).length;
  const kd = (s.match(/(dk;kZy;|iks-LVs|fn-|vkgs|dye|vijk\/|exZ)/g) || []).length;
  return kd >= 2 && dev < s.length / 10;
}

const KD_PAIRS = [
  ["ñ", "॰"],
  ["Q+Z", "QZ+"],
  ["sas", "sa"],
  ["aa", "a"],
  [")Z", "र्द्ध"],
  ["ZZ", "Z"],
  ["‘", "\""],
  ["’", "\""],
  ["“", "'"],
  ["”", "'"],
  ["å", "०"],
  ["ƒ", "१"],
  ["„", "२"],
  ["…", "३"],
  ["†", "४"],
  ["‡", "५"],
  ["ˆ", "६"],
  ["‰", "७"],
  ["Š", "८"],
  ["‹", "९"],
  ["¶+", "फ़्"],
  ["d+", "क़"],
  ["[+k", "ख़"],
  ["[+", "ख़्"],
  ["x+", "ग़"],
  ["T+", "ज़्"],
  ["t+", "ज़"],
  ["M+", "ड़"],
  ["<+", "ढ़"],
  ["Q+", "फ़"],
  [";+", "य़"],
  ["j+", "ऱ"],
  ["u+", "ऩ"],
  ["Ùk", "त्त"],
  ["Ù", "त्त्"],
  ["Dr", "क्त"],
  ["–", "दृ"],
  ["—", "कृ"],
  ["é", "न्न"],
  ["™", "न्न्"],
  ["à", "ह्न"],
  ["á", "ह्य"],
  ["â", "हृ"],
  ["ã", "ह्म"],
  ["ºz", "ह्र"],
  ["º", "ह्"],
  ["í", "द्द"],
  ["{k", "क्ष"],
  ["{", "क्ष्"],
  ["=k", "त्र"],
  ["=", "त्र"],
  ["«", "त्र्"],
  ["Nî", "छ्य"],
  ["Vî", "ट्य"],
  ["Bî", "ठ्य"],
  ["Mî", "ड्य"],
  ["<î", "ढ्य"],
  ["|", "द्य"],
  ["K", "ज्ञ"],
  ["}", "द्व"],
  ["J", "श्र"],
  ["Vª", "ट्र"],
  ["Mª", "ड्र"],
  ["<ª", "ढ्र"],
  ["Nª", "छ्र"],
  ["Ø", "क्र"],
  ["Ý", "फ्र"],
  ["nzZ", "र्द्र"],
  ["æ", "द्र"],
  ["ç", "प्र"],
  ["Á", "प्र"],
  ["xz", "ग्र"],
  ["#", "रु"],
  [":", "रू"],
  ["v‚", "ऑ"],
  ["vks", "ओ"],
  ["vkS", "औ"],
  ["vk", "आ"],
  ["v", "अ"],
  ["b±", "ईं"],
  ["Ã", "ई"],
  ["bZ", "ई"],
  ["b", "इ"],
  ["m", "उ"],
  ["Å", "ऊ"],
  [",s", "ऐ"],
  [",", "ए"],
  ["_", "ऋ"],
  ["ô", "क्क"],
  ["d", "क"],
  ["Dk", "क"],
  ["D", "क्"],
  ["[k", "ख"],
  ["[", "ख्"],
  ["x", "ग"],
  ["Xk", "ग"],
  ["X", "ग्"],
  ["Ä", "घ"],
  ["?k", "घ"],
  ["?", "घ्"],
  ["³", "ङ"],
  ["pkS", "चै"],
  ["p", "च"],
  ["Pk", "च"],
  ["P", "च्"],
  ["N", "छ"],
  ["t", "ज"],
  ["Tk", "ज"],
  ["T", "ज्"],
  [">", "झ"],
  ["÷", "झ्"],
  ["¥", "ञ"],
  ["ê", "ट्ट"],
  ["ë", "ट्ठ"],
  ["V", "ट"],
  ["B", "ठ"],
  ["ì", "ड्ड"],
  ["ï", "ड्ढ"],
  ["M", "ड"],
  ["<", "ढ"],
  [".k", "ण"],
  [".", "ण्"],
  ["r", "त"],
  ["Rk", "त"],
  ["R", "त्"],
  ["Fk", "थ"],
  ["F", "थ्"],
  [")", "द्ध"],
  ["n", "द"],
  ["/k", "ध"],
  ["èk", "ध"],
  ["/", "ध्"],
  ["Ë", "ध्"],
  ["è", "ध्"],
  ["u", "न"],
  ["Uk", "न"],
  ["U", "न्"],
  ["i", "प"],
  ["Ik", "प"],
  ["I", "प्"],
  ["Q", "फ"],
  ["¶", "फ्"],
  ["c", "ब"],
  ["Ck", "ब"],
  ["C", "ब्"],
  ["Hk", "भ"],
  ["H", "भ्"],
  ["e", "म"],
  ["Ek", "म"],
  ["E", "म्"],
  [";", "य"],
  ["¸", "य्"],
  ["j", "र"],
  ["y", "ल"],
  ["Yk", "ल"],
  ["Y", "ल्"],
  ["G", "ळ"],
  ["o", "व"],
  ["Ok", "व"],
  ["O", "व्"],
  ["'k", "श"],
  ["'", "श्"],
  ["\"k", "ष"],
  ["\"", "ष्"],
  ["l", "स"],
  ["Lk", "स"],
  ["L", "स्"],
  ["g", "ह"],
  ["È", "ीं"],
  ["z", "्र"],
  ["Ì", "द्द"],
  ["Í", "ट्ट"],
  ["Î", "ट्ठ"],
  ["Ï", "ड्ड"],
  ["Ñ", "कृ"],
  ["Ò", "भ"],
  ["Ó", "्य"],
  ["Ô", "ड्ढ"],
  ["Ö", "झ्"],
  ["Ük", "श"],
  ["Ü", "श्"],
  ["‚", "ॉ"],
  ["ks", "ो"],
  ["kS", "ौ"],
  ["k", "ा"],
  ["h", "ी"],
  ["q", "ु"],
  ["w", "ू"],
  ["`", "ृ"],
  ["s", "े"],
  ["S", "ै"],
  ["a", "ं"],
  ["¡", "ँ"],
  ["%", "ः"],
  ["W", "ॅ"],
  ["•", "ऽ"],
  ["·", "ऽ"],
  ["~j", "्र"],
  ["~", "्"],
  ["\\", "?"],
  ["+", "़"],
  ["^", "‘"],
  ["*", "’"],
  ["Þ", "“"],
  ["ß", "”"],
  ["¼", "("],
  ["½", ")"],
  ["¿", "{"],
  ["À", "}"],
  ["¾", "="],
  ["A", "।"],
  ["-", "."],
  ["&", "-"],
  ["Œ", "॰"],
  ["]", ","],
  ["@", "/"],
  ["±", "Zं"],
  ["Ê", "ीZ"],
  ["¨", "ो"]
];

function krutiToUnicode_(s) {
  KD_PAIRS.forEach(p => { s = s.split(p[0]).join(p[1]); });
  const C = '[क-हॐ]';
  s = s.replace(new RegExp('f((?:' + C + '़?्)*' + C + '़?)', 'g'), '$1ि').replace(/f/g, 'ि');
  s = s.replace(new RegExp('((?:' + C + '़?्)*' + C + '़?)([ािीुूृेैोौॉॅ]*)Z', 'g'), 'र्$1$2').replace(/Z/g, 'र्');
  return s.replace(/ः-/g, ':-').replace(/्ा/g, '').replace(/ाे/g, 'ो').replace(/ाै/g, 'ौ').replace(/अा/g, 'आ');
}

// ===== Ocrfallback.gs =====
/**
 * Claude key नसल्यास: Google Drive OCR + मजकूर विश्लेषण (कमी अचूक). वापरकर्त्याला सर्व माहिती तपासून घ्यावी लागते.
 */

function ocrImages_(images) {
  ensureSetup_();
  const folder = DriveApp.getFolderById(props_().getProperty('SOURCE_FOLDER_ID'));
  let text = '';
  const errs = [];
  (images || []).slice(0, 6).forEach((im, i) => {
    try {
      const blob = Utilities.newBlob(Utilities.base64Decode(im.b64), im.mime || 'image/jpeg', 'foto_' + Date.now() + '_' + i + '.jpg');
      let t = driveOcr_(blob, folder.getId());
      if (looksKrutiDev_(t)) t = krutiToUnicode_(t);
      text += '\n' + t;
    } catch (e) { errs.push(e.message); }
  });
  return { text: text.slice(0, 20000), errors: errs };
}

/** डायरी फोटो (OCR) → प्रकरणाची फील्ड */
function diaryFromOcr_(images) {
  const o = ocrImages_(images);
  const f = o.text ? parsePsLetter_(o.text) : {};
  const out = {
    kind: f.caseType === 'मर्ग' ? 'AD' : (f.caseType ? 'G' : ''), ps: f.ps || '', no: f.case_no || '', year: f.case_year || '',
    kalam: f.sections || '', act: f.act || '', rt: f.report_type || '', complainant: '', accused: f.person_name || '', dt: '', arrest: '',
    io: f.io_name || '', diary: '', desc: '', remarks: o.errors.length ? 'काही फोटो वाचता आले नाहीत: ' + o.errors[0] : 'Claude key नसल्याने मूलभूत OCR वापरले; सर्व माहिती तपासा.'
  };
  return out;
}

/** AD PS पत्र फोटो (OCR) → मंजुरी पत्राचे भाग */
function adPsFromOcr_(images) {
  const o = ocrImages_(images);
  const base = o.text ? parsePsLetter_(o.text) : {};
  const a = o.text ? parseAdLetter_(String(o.text)) : {};
  const q = s => s ? '“' + s + '”' : '';
  let pm = '';
  if (a.ad_pm) pm = 'पी.एम. रिपोर्टमध्ये डॉ. यांनी ' + q(a.ad_pm) + ' असा अहवाल दिला आहे.';
  if (a.ad_ca) pm += ' सी.ए. नागपूर यांचा व्हीसेरा अहवाल ' + q(a.ad_ca) + ' असा प्राप्त झाला आहे.';
  if (a.ad_query) pm += ' Final Cause of Death मध्ये ' + q(a.ad_query) + ' असे नमूद आहे.';
  return {
    ps: base.ps || '', no: base.case_no || '', year: base.case_year || '', psj: base.ps_javak_no || '', psd: base.ps_javak_date || '',
    name: base.person_name || a.person_name || '', hak: a.ad_event ? 'यातील मृतक ' + a.ad_event : '', pancha: '', n: '', sum: '',
    pm: pm.trim(), pend: '', concl: a.ad_overall || '', sadar: a.ad_concl || '',
    remarks: 'Claude key नसल्याने मूलभूत OCR वापरले; सर्व माहिती तपासा व पूर्ण करा.'
  };
}

// ===== Checklist.gs =====
/**
 * डायरी तपासणी चेकलिस्ट – हेडनिहाय.
 *
 * Sheet पाने:
 *   "चेकलिस्ट हेड"  : प्रकार | हेड | न्यायालय (सत्र / JMFC) | BNS कलम ओळख | IPC कलम ओळख
 *   "चेकलिस्ट मुद्दे": ID | प्रकार | हेड | गट | मुद्दा | अनिवार्य | लागू | त्रुटी वाक्य
 *   "तपासणी नोंद"   : प्रत्येक तपासणीचे मुद्देनिहाय निकाल
 * ॲपच्या "चेकलिस्ट" पानावरून हेड व मुद्दे जोडता / बदलता / काढता येतात.
 *
 * मूळ मुद्दे कार्यालयाच्या जुन्या त्रुटी पत्रांतील (AD सुमारे 330, गुन्हे सुमारे 4,450) वारंवार येणाऱ्या त्रुटींवरून बनवले आहेत.
 */

const SHEET_HEADS = 'चेकलिस्ट हेड';
const SHEET_ITEMS = 'चेकलिस्ट मुद्दे';
const SHEET_SCR = 'तपासणी नोंद';
const HEAD_HEADERS = ['प्रकार', 'हेड', 'न्यायालय', 'BNS कलम ओळख', 'IPC कलम ओळख'];
const ITEM_HEADERS = ['ID', 'प्रकार', 'हेड', 'गट', 'मुद्दा', 'अनिवार्य', 'लागू', 'त्रुटी वाक्य'];
const SCR_HEADERS = ['तपासणी ID', 'तपासणी दिनांक', 'पोलीस ठाणे', 'प्रकरण प्रकार', 'प्रकरण क्र.', 'वर्ष', 'कलम',
  'प्रस्ताव प्रकार', 'तपास अधिकारी', 'डायरी प्राप्त दि.', 'हेड', 'गट', 'मुद्दा', 'अनिवार्य', 'स्थिती', 'शेरा', 'निर्णय', 'पत्रात घेतले'];

const AD_COMMON = "AD - सर्व मर्ग", CR_COMMON = "सर्व गुन्हे";
/* हेड: [प्रकार, हेड, न्यायालय (सत्र / JMFC), BNS कलम ओळख, IPC कलम ओळख] */
const DEFAULT_HEADS = [
  ["AD", "AD - सर्व मर्ग", "", "", ""],
  ["AD", "AD - अनोळखी मृतदेह", "", "", ""],
  ["AD", "AD - आत्महत्या (गळफास / विष)", "", "", ""],
  ["AD", "AD - अपघाती (रस्ता / रेल्वे / बुडणे / पडणे)", "", "", ""],
  ["AD", "AD - कामाच्या ठिकाणी / विद्युत धक्का", "", "", ""],
  ["AD", "AD - आजार / नैसर्गिक", "", "", ""],
  ["गुन्हा", "सर्व गुन्हे", "", "", ""],
  ["गुन्हा", "खून", "सत्र", "103", "302"],
  ["गुन्हा", "खुनाचा प्रयत्न", "सत्र", "109", "307"],
  ["गुन्हा", "सदोष मनुष्यवध / हुंडाबळी / आत्महत्येस प्रवृत्त", "सत्र", "105,80,108", "304,304B,304ब,306"],
  ["गुन्हा", "बलात्कार / POCSO", "सत्र", "64,65,66,70,पोक्सो,POCSO,बा.लै.अ.", "376,पोक्सो,POCSO"],
  ["गुन्हा", "जबरी चोरी / दरोडा", "सत्र", "309,310,311", "392,394,395,397"],
  ["गुन्हा", "अॅट्रॉसिटी", "सत्र", "अॅट्रॉसिटी,अ.जा.ज.,अजाज", "अॅट्रॉसिटी,अ.जा.ज.,अजाज"],
  ["गुन्हा", "NDPS", "सत्र", "NDPS,एनडीपीएस,गुंगीकारक", "NDPS,एनडीपीएस,गुंगीकारक"],
  ["गुन्हा", "दुखापत / मारहाण / धमकी", "JMFC", "115,117,118,351,352", "323,324,325,326,504,506"],
  ["गुन्हा", "विनयभंग / कौटुंबिक छळ", "JMFC", "74,75,76,78,79,85,86", "354,498,498A,498अ"],
  ["गुन्हा", "चोरी", "JMFC", "303,306,317", "379,381,411"],
  ["गुन्हा", "घरफोडी", "JMFC", "305,331", "380,454,457"],
  ["गुन्हा", "फसवणूक / विश्वासघात / सायबर", "JMFC", "316,318,319,336,आयटी,66C,66D", "406,420,467,468,471,आयटी,66C,66D"],
  ["गुन्हा", "रस्ते अपघात", "JMFC", "281,125,106,मो.वा.,184,134", "279,337,338,304A,304अ,मो.वा.,184,134"],
  ["गुन्हा", "अपहरण / अपनयन", "JMFC", "137,140", "363,364,366"],
  ["गुन्हा", "शस्त्र अधिनियम", "JMFC", "शस्त्र,आर्म्स,हत्यार कायदा,4/25,3/25", "शस्त्र,आर्म्स,हत्यार कायदा,4/25,3/25"],
  ["गुन्हा", "प्राणी छळ / पशु संरक्षण", "JMFC", "प्रा.छळ,पशु,प्राणी", "प्रा.छळ,पशु,प्राणी"]
];
/* मुद्दे: [प्रकार, हेड, गट, मुद्दा, अनिवार्य, लागू, त्रुटी वाक्य] */
const DEFAULT_ITEMS = [
  ["AD", "AD - सर्व मर्ग", "खबर व नोंद", "तोंडी / लेखी रिपोर्टवर मर्ग नोंदबाबत ठाणेदार यांचा शेरा", "होय", "सर्व", "तोंडी रिपोर्टवर मर्ग नोंद बाबत ठाणेदार यांचा शेरा घ्यावा."],
  ["AD", "AD - सर्व मर्ग", "खबर व नोंद", "मर्ग खबरेवर दाखल वेळ, दाखल अधिकाऱ्याची स्वाक्षरी, नाव व पदनाम", "होय", "सर्व", "मर्ग खबरेवर दाखल वेळ लिहावी व दाखल अधिकाऱ्याच्या स्वाक्षरीखाली नाव व पदनाम लिहावे."],
  ["AD", "AD - सर्व मर्ग", "खबर व नोंद", "मर्ग खबरेवर तपास करणाऱ्या अधिकाऱ्याचे नाव", "नाही", "सर्व", "मर्ग खबरेवर तपास करणाऱ्या अधिकाऱ्याचे नाव नमूद करावे."],
  ["AD", "AD - सर्व मर्ग", "खबर व नोंद", "तोंडी रिपोर्टवर तपासी अंमलदाराची \"समक्ष\" स्वाक्षरी व तारीख", "नाही", "सर्व", "तोंडी रिपोर्टवर तारीख नमूद करून तपासी अंमलदाराने समक्ष म्हणून स्वाक्षरी करावी."],
  ["AD", "AD - सर्व मर्ग", "खबर व नोंद", "कार्यकारी दंडाधिकारी यांना सूचना (कलम 194 बिएनएसएस)", "नाही", "सर्व", "कलम 194 बिएनएसएस प्रमाणे कार्यकारी दंडाधिकारी यांना दिलेल्या सूचनेची प्रत जोडावी."],
  ["AD", "AD - सर्व मर्ग", "खबर व नोंद", "घटना व मर्ग दाखल दिनांकात अंतर असल्यास विलंबाचे कारण", "नाही", "सर्व", "मर्ग उशिरा दाखल होण्याचे कारण स्पष्ट करावे."],
  ["AD", "AD - सर्व मर्ग", "पंचनामे", "घटनास्थळ पंचनामा परिपूर्ण (दिनांक, वेळ, पंच व तपासी अंमलदार सही)", "होय", "सर्व", "घटनास्थळ पंचनामा परिपूर्ण भरून त्यावर वेळ नमूद करावी व तपासी अंमलदाराची स्वाक्षरी घ्यावी."],
  ["AD", "AD - सर्व मर्ग", "पंचनामे", "घटनास्थळाचा नकाशा", "नाही", "सर्व", "घटनास्थळ पंचनाम्यासोबत घटनास्थळाचा नकाशा काढावा."],
  ["AD", "AD - सर्व मर्ग", "पंचनामे", "घटनास्थळ व मृतकाचे फोटो आणि कलम 63 भारतीय साक्ष अधिनियम प्रमाणपत्र", "होय", "सर्व", "घटनास्थळाचे व मृतकाचे फोटो घेऊन सोबत जोडावे व कलम 63 भारतीय साक्ष अधिनियम अन्वये प्रमाणपत्र जोडावे."],
  ["AD", "AD - सर्व मर्ग", "पंचनामे", "इन्क्वेस्ट पंचनामा (जखमांचे वर्णन, दिनांक, वेळ, पंच व तपासी अंमलदार सही)", "होय", "सर्व", "इन्क्वेस्ट पंचनाम्यावर दिनांक व वेळ नमूद करून पंच व तपासी अंमलदार यांची स्वाक्षरी घ्यावी."],
  ["AD", "AD - सर्व मर्ग", "पंचनामे", "पंचांना सूचनापत्र / समन्स", "नाही", "सर्व", "पंचांना सूचनापत्र देऊन त्याची प्रत जोडावी."],
  ["AD", "AD - सर्व मर्ग", "पंचनामे", "जप्ती असल्यास जप्ती पत्रकावर माल नंबर व पंचांची सही", "नाही", "सर्व", "जप्ती पत्रकावर माल नंबर टाकावा व पंचांची स्वाक्षरी घ्यावी."],
  ["AD", "AD - सर्व मर्ग", "ओळख", "मृतकाची ओळख पटल्याचा पुरावा / ओळख पंचनामा", "होय", "सर्व", "मृतकाची ओळख पटविल्याबाबत ओळख पंचनामा कार्यवाही करावी."],
  ["AD", "AD - अनोळखी मृतदेह", "विशेष", "पो.स्टे., नागपूर शहर / ग्रामीण व लगतच्या जिल्ह्यांचे मिसिंग रजिस्टर तपासणी", "होय", "सर्व", "मृतकाची ओळख पटविण्याकरिता पो.स्टे. व लगतच्या जिल्ह्यांचे मिसिंग रजिस्टर तपासून अहवाल जोडावा."],
  ["AD", "AD - अनोळखी मृतदेह", "विशेष", "तलाश वेबसाईट, बिनतारी संदेश, पोलीस गॅझेट, शोधपत्रिका", "होय", "सर्व", "मृतकाची ओळख पटविण्याकरिता तलाश वेबसाईटवर माहिती अपलोड करावी, बिनतारी संदेश पाठवावा व पोलीस गॅझेटमध्ये प्रसिद्धी करावी."],
  ["AD", "AD - सर्व मर्ग", "वैद्यकीय", "पोस्टमार्टम रिपोर्ट", "होय", "सर्व", "पोस्टमार्टम रिपोर्ट प्राप्त करून जोडावा."],
  ["AD", "AD - सर्व मर्ग", "वैद्यकीय", "पोस्टमार्टम न केल्यास त्याबाबत डॉक्टरांचा अहवाल", "नाही", "सर्व", "डॉक्टरांनी पोस्टमार्टम न केल्याबाबतचा अहवाल जोडावा."],
  ["AD", "AD - सर्व मर्ग", "वैद्यकीय", "व्हिसेरा / रक्त / विषाची बाटली सि.ए. कडे पाठविली व सि.ए. रिपोर्ट प्राप्त", "होय", "सर्व", "सि.ए. रिपोर्ट प्राप्त करावा."],
  ["AD", "AD - सर्व मर्ग", "वैद्यकीय", "पी.एम. व सि.ए. रिपोर्टची वैद्यकीय अधिकाऱ्यांकडून क्वेरी करून मरणाचे अंतिम कारण", "होय", "सर्व", "पी.एम. रिपोर्ट व सि.ए. रिपोर्टची वैद्यकीय अधिकारी यांच्याकडून क्वेरी करून मृतकाच्या मरणाचे अंतिम कारण प्राप्त करावे."],
  ["AD", "AD - सर्व मर्ग", "वैद्यकीय", "हिस्टोपॅथॉलॉजी रिपोर्ट (राखून ठेवला असल्यास)", "नाही", "सर्व", "हिस्टोपॅथॉलॉजी रिपोर्ट हस्तगत करावा."],
  ["AD", "AD - सर्व मर्ग", "वैद्यकीय", "पी.एम. मधील जखमा कशामुळे झाल्या याबाबत स्पष्टता", "नाही", "सर्व", "पी.एम. रिपोर्टमधील जखमा कशामुळे झाल्या याबाबत वैद्यकीय अधिकारी यांच्याकडून क्वेरी करावी."],
  ["AD", "AD - आजार / नैसर्गिक", "विशेष", "आधीच्या उपचाराचे / आजाराचे दवाखान्याचे कागदपत्र", "होय", "सर्व", "मृतकाच्या उपचाराचे दवाखान्याचे कागदपत्र सोबत जोडावे."],
  ["AD", "AD - सर्व मर्ग", "बयान", "फिर्यादी / खबर देणाऱ्याचे सविस्तर बयान", "होय", "सर्व", "फिर्यादीचे सविस्तर बयान नोंदवावे."],
  ["AD", "AD - सर्व मर्ग", "बयान", "मृतकाचे नातेवाईक (आई, वडील, पत्नी इ.) यांचे बयान (संशय आहे / नाही)", "होय", "सर्व", "मृतकाचे नातेवाईकांचे बयान नोंदवावे."],
  ["AD", "AD - सर्व मर्ग", "बयान", "प्रत्यक्षदर्शी / घटनास्थळाजवळील साक्षीदारांचे बयान", "नाही", "सर्व", "प्रत्यक्षदर्शी साक्षीदार यांचे बयान नोंदवावे."],
  ["AD", "AD - आजार / नैसर्गिक", "विशेष", "उपचार करणारे डॉक्टर / दवाखान्यात दाखल करणारी व्यक्ती यांचे बयान", "होय", "सर्व", "मृतकाला उपचाराकरिता नेणाऱ्या व्यक्तीचे व उपचार करणाऱ्या डॉक्टरांचे बयान नोंदवावे."],
  ["AD", "AD - सर्व मर्ग", "बयान", "बयानांवर साक्षीदाराची सही, तारीख व तपासी अंमलदाराचे नाव-पदनाम-समक्ष सही", "होय", "सर्व", "बयानांवर साक्षीदारांची स्वाक्षरी घ्यावी व तपासी अंमलदाराने समक्ष स्वाक्षरीखाली नाव व पदनाम लिहावे."],
  ["AD", "AD - सर्व मर्ग", "बयान", "बयान ठाणेदार / पो.नि. यांनी व्हेरीफाय केले", "होय", "सर्व", "साक्षीदारांचे व नातेवाईकांचे बयान ठाणेदार यांनी व्हेरीफाय करून स्वाक्षरी करावी."],
  ["AD", "AD - सर्व मर्ग", "बयान", "मृत्यू / आत्महत्येचे नेमके कारण (आजार, कर्ज, वाद) स्पष्ट", "नाही", "सर्व", "मृतकाच्या मृत्यूचे नेमके कारण जाणून घेण्याकरिता नातेवाईकांचे पुरवणी बयान नोंदवावे."],
  ["AD", "AD - आत्महत्या (गळफास / विष)", "विशेष", "चिठ्ठी असल्यास हस्ताक्षर मृतकाचेच असल्याची खात्री", "होय", "सर्व", "चिठ्ठीचे हस्ताक्षर मृतकाचे आहे काय याबाबत खात्री करावी."],
  ["AD", "AD - कामाच्या ठिकाणी / विद्युत धक्का", "विशेष", "कामाच्या ठिकाणी मृत्यू: औद्योगिक सुरक्षा / विद्युत निरीक्षक अहवाल", "होय", "सर्व", "औद्योगिक सुरक्षा अधिकारी / विद्युत निरीक्षक यांचा अहवाल प्राप्त करावा."],
  ["AD", "AD - कामाच्या ठिकाणी / विद्युत धक्का", "विशेष", "मालक / ठेकेदार / चालक यांचा निष्काळजीपणा तपासला (गुन्हा दाखल होतो का)", "होय", "सर्व", "मालक / ठेकेदार यांचा निष्काळजीपणा दिसून येत असल्यास कायदेशीर कार्यवाही करावी."],
  ["AD", "AD - अपघाती (रस्ता / रेल्वे / बुडणे / पडणे)", "विशेष", "रेल्वे / वाहन अपघात: लोको पायलट / चालकाचे बयान", "होय", "सर्व", "लोको पायलट / वाहन चालक यांचे बयान नोंदवावे."],
  ["AD", "AD - सर्व मर्ग", "कागदपत्र व समरी", "संपूर्ण केस डायऱ्या सोबत व त्यावर तपासी अधिकारी व ठाणेदार यांची स्वाक्षरी", "होय", "सर्व", "मर्गच्या संपूर्ण केस डायऱ्या सोबत जोडाव्यात व त्यावर ठाणेदार यांची स्वाक्षरी घ्यावी."],
  ["AD", "AD - सर्व मर्ग", "कागदपत्र व समरी", "अनुक्रमणिका (इन्डेक्स), पान क्रमांक व तपासी अधिकाऱ्याची स्वाक्षरी", "होय", "सर्व", "अनुक्रमणिकेवर तपासी अधिकारी यांनी स्वाक्षरी करावी."],
  ["AD", "AD - सर्व मर्ग", "कागदपत्र व समरी", "मर्ग समरीवर समरी क्र., दिनांक व दाखल वेळ", "होय", "सर्व", "मर्ग समरीमध्ये समरी क्रमांक, दिनांक व दाखल वेळ लिहावी."],
  ["AD", "AD - सर्व मर्ग", "कागदपत्र व समरी", "मर्ग समरीवर ठाणेदार यांची स्वाक्षरी व शिक्का", "होय", "सर्व", "मर्ग समरीवर ठाणेदार यांची स्वाक्षरी घ्यावी व शिक्का लावावा."],
  ["AD", "AD - सर्व मर्ग", "कागदपत्र व समरी", "सिसिटीएनएस मध्ये नोंद व सिसिटीएनएस प्रमाणपत्र (ठाणेदार सही, तारीख)", "होय", "सर्व", "सिसिटीएनएस मध्ये नोंदी घेऊन सिसिटीएनएस प्रमाणपत्र पूर्ण भरून जोडावे."],
  ["AD", "AD - सर्व मर्ग", "कागदपत्र व समरी", "मृतदेह नातेवाईकांच्या ताब्यात दिल्याची पावती", "नाही", "सर्व", "मृतदेह नातेवाईकांच्या ताब्यात दिल्याची पावती जोडावी."],
  ["AD", "AD - सर्व मर्ग", "कागदपत्र व समरी", "फेरपडताळणी असल्यास मागील त्रुटीपत्र सोबत", "नाही", "सर्व", "यापूर्वीचे त्रुटीपत्र सोबत जोडून पाठवावे."],
  ["गुन्हा", "सर्व गुन्हे", "प्रथम खबर", "प्रथम खबरेवर फिर्यादीची सही व सर्व कॉलम पूर्ण", "होय", "सर्व", "प्रथम खबरेवर फिर्यादीची सही घ्यावी व सर्व कॉलम पूर्ण भरावे."],
  ["गुन्हा", "सर्व गुन्हे", "प्रथम खबर", "तोंडी / लेखी रिपोर्टवर गुन्हा नोंदबाबत ठाणेदार यांचा शेरा", "होय", "सर्व", "तोंडी रिपोर्टवर गुन्हा नोंद बाबत ठाणेदार यांचा शेरा घ्यावा."],
  ["गुन्हा", "सर्व गुन्हे", "प्रथम खबर", "तोंडी रिपोर्टवर रो.चा. सान्हा नंबर, अप. क्र., कलम व स्वाक्षरीखाली नाव-हुद्दा", "नाही", "सर्व", "तोंडी रिपोर्टवर रो.चा. सान्हा नंबर, अपराध क्रमांक, कलम व स्वाक्षरीखाली नाव व हुद्दा नमूद करावे."],
  ["गुन्हा", "सर्व गुन्हे", "घटनास्थळ", "घटनास्थळ पंचनामा: घटनास्थळ दाखविणाऱ्याची सही, रेखांश-अक्षांश", "होय", "सर्व", "घटनास्थळ पंचनाम्यावर घटनास्थळ दाखविणाऱ्या फिर्यादीची सही घ्यावी व रेखांश-अक्षांश नमूद करावे."],
  ["गुन्हा", "सर्व गुन्हे", "घटनास्थळ", "घटनास्थळाचा नकाशा (मंडळ अधिकारी यांच्याकडून)", "नाही", "सर्व", "घटनास्थळाचा नकाशा मंडळ अधिकारी यांच्याकडून प्राप्त करावा."],
  ["गुन्हा", "सर्व गुन्हे", "घटनास्थळ", "घटनास्थळाचे फोटो (ई-साक्ष्य) व कलम 63 भारतीय साक्ष अधिनियम प्रमाणपत्र", "होय", "सर्व", "घटनास्थळाचे फोटो व कलम 63 भारतीय साक्ष अधिनियम अन्वये प्रमाणपत्र जोडावे."],
  ["गुन्हा", "सर्व गुन्हे", "घटनास्थळ", "घटनास्थळाच्या आजूबाजूचे सिसिटीव्ही फुटेज तपासले", "नाही", "सर्व", "घटनास्थळाच्या आजूबाजूचे सिसिटीव्ही फुटेज चेक करावे."],
  ["गुन्हा", "सर्व गुन्हे", "घटनास्थळ", "पंचांना सूचनापत्र पूर्ण भरून दिले", "नाही", "सर्व", "पंचांना दिलेले सूचनापत्र पूर्ण भरावे."],
  ["गुन्हा", "सर्व गुन्हे", "घटनास्थळ", "7 वर्षे किंवा अधिक शिक्षेच्या गुन्ह्यात फॉरेन्सिक चमूची भेट (कलम 176(3))", "नाही", "सर्व", "घटनास्थळी फॉरेन्सिक चमूला पाचारण करून अहवाल प्राप्त करावा."],
  ["गुन्हा", "सर्व गुन्हे", "साक्षीदार", "फिर्यादी व साक्षीदारांचे बयान, निष्पक्ष साक्षीदार", "होय", "सर्व", "निष्पक्ष साक्षीदाराचे बयान नोंदवावे."],
  ["गुन्हा", "सर्व गुन्हे", "साक्षीदार", "बयान पो.नि. / ठाणेदार यांनी व्हेरीफाय केले", "होय", "सर्व", "बयान पो.नि. यांच्याकडून व्हेरीफाय करावे."],
  ["गुन्हा", "सर्व गुन्हे", "साक्षीदार", "महत्त्वाच्या साक्षीदारांचा कलम 183 बिएनएसएस जबाब (आवश्यक असल्यास)", "नाही", "सर्व", "महत्त्वाच्या साक्षीदारांचा कलम 183 बिएनएसएस अन्वये जबाब नोंदवावा."],
  ["गुन्हा", "सर्व गुन्हे", "आरोपी", "अटक फॉर्मचे सर्व कॉलम (अटक वेळ, साक्षीदार, सान्हा) पूर्ण", "होय", "दोषारोपपत्र", "अटक फॉर्मवर साक्षीदाराचे नाव व अटक तारीख, वेळ व सान्हा नमूद करावा."],
  ["गुन्हा", "सर्व गुन्हे", "आरोपी", "अटक फॉर्म / नोटीसवर आरोपीचा फोटो", "होय", "दोषारोपपत्र", "अटक फॉर्मवर आरोपीचा फोटो लावावा."],
  ["गुन्हा", "सर्व गुन्हे", "आरोपी", "अटक न केल्यास कलम 35(3) बिएनएसएस नोटीस विहित नमुन्यात व न अटकेची कारणे स्टे.डा. / केस डायरीत", "नाही", "दोषारोपपत्र", "आरोपीस अटक न करण्याची योग्य कारणे स्टेशन डायरी व केस डायरीमध्ये नमूद करावी व कलम 35(3) बिएनएसएस ची नोटीस विहित नमुन्यात द्यावी."],
  ["गुन्हा", "सर्व गुन्हे", "आरोपी", "आरोपीचा पूर्व रेकॉर्ड", "होय", "दोषारोपपत्र", "आरोपीचा पूर्व रेकॉर्ड असल्यास जोडावा."],
  ["गुन्हा", "सर्व गुन्हे", "आरोपी", "आरोपीवर प्रतिबंधक कार्यवाही", "होय", "दोषारोपपत्र", "आरोपीवर प्रतिबंधक कार्यवाही करावी."],
  ["गुन्हा", "सर्व गुन्हे", "आरोपी", "एसडीआर / सिडीआर / टॉवर लोकेशन अहवाल (आवश्यक असल्यास)", "नाही", "सर्व", "एसडीआर / सिडीआर / टॉवर लोकेशन अहवाल प्राप्त करावा."],
  ["गुन्हा", "सर्व गुन्हे", "जप्ती व अहवाल", "जप्ती पंचनामा (माल नंबर, सिलचा नमुना, पंच सही)", "नाही", "सर्व", "जप्ती पत्रकावर माल नंबर व सिलचा नमुना मारावा व पंचांची सही घ्यावी."],
  ["गुन्हा", "सर्व गुन्हे", "जप्ती व अहवाल", "मुद्देमाल पावती / मोहरर यांना माल दाखल आदेश", "नाही", "सर्व", "मुद्देमाल पावती जोडावी."],
  ["गुन्हा", "सर्व गुन्हे", "जप्ती व अहवाल", "सि.ए. / FSL रिपोर्ट प्राप्त", "होय", "सर्व", "सि.ए. रिपोर्ट प्राप्त करावा."],
  ["गुन्हा", "सर्व गुन्हे", "जप्ती व अहवाल", "जखमी असल्यास इन्ज्युरी रिपोर्ट", "नाही", "सर्व", "इन्ज्युरी रिपोर्ट प्राप्त करावा."],
  ["गुन्हा", "सर्व गुन्हे", "जप्ती व अहवाल", "मालकी हक्काचा पुरावा (आवश्यक असल्यास)", "नाही", "सर्व", "मालकी हक्काचा पुरावा प्राप्त करावा."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "संपूर्ण केस डायऱ्या मा. उच्च न्यायालयाच्या निर्देशाप्रमाणे, पान क्रमांकासह", "होय", "सर्व", "मा. उच्च न्यायालयाने दिलेल्या निर्देशाप्रमाणे संपूर्ण केस डायऱ्या पान क्रमांकासह अद्ययावत लिहून जोडाव्यात."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "ठाणेदार / पो.नि. यांनी केस डायऱ्या तपासून सही केली, नक्कल केस डायरी सोबत", "होय", "सर्व", "ठाणेदार यांनी केस डायरी तपासावी व नक्कल केस डायरी आमच्या कार्यालयात सादर करावी."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "वेळोवेळी केलेल्या तपासाचे स्टेशन डायरी सान्हे (सत्यप्रत)", "नाही", "सर्व", "वेळोवेळी केलेल्या तपासाचे स्टेशन डायरी सान्हे सत्यप्रत करून सोबत जोडावे."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "सिसिटीएनएस डाटा एंट्री व सिसिटीएनएस प्रमाणपत्र (ठाणेदार सही)", "होय", "सर्व", "सिसिटीएनएस मध्ये डाटा एंट्री करून ठाणेदार यांच्या स्वाक्षरीचे सिसिटीएनएस प्रमाणपत्र जोडावे."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "दोषारोपपत्र / फायनलवर ठाणेदार यांची स्वाक्षरी", "होय", "सर्व", "दोषारोप पत्रावर ठाणेदार यांची स्वाक्षरी घ्यावी."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "गुन्हे तपासाचा अंतिम अहवाल फॉर्म", "होय", "सर्व", "गुन्हे तपासाचा अंतिम अहवाल फॉर्म सोबत जोडावा."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "कलम वाढ / कमी असल्यास मा. न्यायालयास पत्रव्यवहार", "नाही", "सर्व", "कलम वाढ बाबत मा. न्यायालयाला पत्रव्यवहार करावा."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "तपासाची प्रगती फिर्यादी / पीडितास 90 दिवसांत कळविली (कलम 193(3))", "नाही", "सर्व", "तपासाची प्रगती फिर्यादीस कळविल्याची प्रत जोडावी."],
  ["गुन्हा", "सर्व गुन्हे", "फायनल", "अ / ब / क फायनलचे सबळ कारण नमूद", "होय", "फायनल", "फायनल समरीचे सबळ कारण स्पष्टपणे नमूद करावे."],
  ["गुन्हा", "सर्व गुन्हे", "फायनल", "फिर्यादीस फायनलबाबत नोटीस", "होय", "फायनल", "फायनल बाबत फिर्यादीस नोटीस देऊन पोच जोडावी."],
  ["गुन्हा", "सर्व गुन्हे", "फायनल", "लगतच्या पो.स्टे. रेकॉर्डवरील गुन्हेगारांकडे विचारपूस व एल.सी.बी. संपर्क", "नाही", "फायनल", "पो.स्टे. लगत असलेल्या पोलीस स्टेशनमधील रेकॉर्डवरील गुन्हेगार यांना विचारपूस करावी व एल.सी.बी. यांच्याशी संपर्क करावा."],
  ["गुन्हा", "सर्व गुन्हे", "फायनल", "अटक केलेल्या आरोपींबाबत मा. न्यायालयाचा डिस्चार्ज आदेश (असल्यास)", "नाही", "फायनल", "अटक केलेल्या आरोपींबाबत मा. न्यायालयाचा डिस्चार्ज आदेश प्राप्त करावा."],
  ["AD", "AD - अनोळखी मृतदेह", "विशेष", "मृतकाचे फोटो, वर्णन, अंगावरील खुणा व कपडे यांची नोंद", "होय", "सर्व", "मृतकाचे फोटो, अंगावरील खुणा, गोंदलेले व कपडे यांची नोंद करावी."],
  ["AD", "AD - अनोळखी मृतदेह", "विशेष", "मृतकाच्या बोटांचे ठसे (फिंगरप्रिंट) घेतले", "होय", "सर्व", "मृतकाच्या बोटांचे ठसे घेऊन अंगुली मुद्रा केंद्राकडे पाठवावे."],
  ["AD", "AD - अनोळखी मृतदेह", "विशेष", "DNA नमुना राखून ठेवला", "होय", "सर्व", "अनोळखी मृतकाचा DNA नमुना राखून ठेवावा."],
  ["AD", "AD - आत्महत्या (गळफास / विष)", "विशेष", "गळफासाचे साधन (दोर / ओढणी) / विषाची बाटली जप्ती", "होय", "सर्व", "गळफासाकरिता वापरलेले साधन / विषाची बाटली जप्त करून सि.ए. कडे पाठवावी."],
  ["AD", "AD - आत्महत्या (गळफास / विष)", "विशेष", "आत्महत्येस प्रवृत्त केल्याचा (कलम 108 बिएनएस) संशय तपासला", "होय", "सर्व", "मृतकास कोणी आत्महत्येस प्रवृत्त केले काय याबाबत तपास करावा."],
  ["AD", "AD - आत्महत्या (गळफास / विष)", "विशेष", "विवाहित महिला 7 वर्षांत मृत्यू असल्यास दंडाधिकारी इन्क्वेस्ट (कलम 194(3))", "होय", "सर्व", "कलम 194(3) बिएनएसएस प्रमाणे कार्यकारी दंडाधिकारी यांच्याकडून इन्क्वेस्ट करावा."],
  ["AD", "AD - आत्महत्या (गळफास / विष)", "विशेष", "मृतकाचा मोबाईल / सोशल मीडिया तपासणी", "होय", "सर्व", "मृतकाचा मोबाईल तपासून आत्महत्येचे कारण शोधावे."],
  ["AD", "AD - अपघाती (रस्ता / रेल्वे / बुडणे / पडणे)", "विशेष", "वाहन / रेल्वे अपघात असल्यास वाहन चालकावर गुन्हा दाखल होतो काय ते तपासले", "होय", "सर्व", "अपघातास कारणीभूत वाहन चालकावर गुन्हा दाखल होतो काय याबाबत तपास करावा."],
  ["AD", "AD - अपघाती (रस्ता / रेल्वे / बुडणे / पडणे)", "विशेष", "बुडून मृत्यू: पोहणे येत होते का, घटनास्थळ (विहीर / तलाव) फोटो", "होय", "सर्व", "घटनास्थळाचे (विहीर / तलाव) फोटो घेऊन जोडावे."],
  ["AD", "AD - अपघाती (रस्ता / रेल्वे / बुडणे / पडणे)", "विशेष", "उंचीवरून पडणे: किती उंचीवरून पडला याची नोंद", "होय", "सर्व", "घटनास्थळ पंचनाम्यामध्ये मृतक किती उंचीवरून खाली पडला याचा उल्लेख करावा."],
  ["AD", "AD - कामाच्या ठिकाणी / विद्युत धक्का", "विशेष", "सुरक्षा साधने (हेल्मेट, सेफ्टी बेल्ट) वापरली होती का", "होय", "सर्व", "मृतक सुरक्षा साधनांचा वापर करीत होता काय याबाबत तपास करावा."],
  ["AD", "AD - कामाच्या ठिकाणी / विद्युत धक्का", "विशेष", "कंपनी / कामाचे ठिकाण जबाबदार अधिकारी, सुपरवायझर यांचे बयान", "होय", "सर्व", "कंपनीचे जबाबदार अधिकारी व सुपरवायझर यांचे बयान नोंदवावे."],
  ["AD", "AD - आजार / नैसर्गिक", "विशेष", "आजाराबाबत नातेवाईकांचे पुरवणी बयान", "होय", "सर्व", "मृतकाला कोणता आजार होता याबाबत नातेवाईकांचे पुरवणी बयान नोंदवावे."],
  ["गुन्हा", "खून", "वैद्यकीय", "इन्क्वेस्ट पंचनामा व पी.एम. रिपोर्ट", "होय", "सर्व", "इन्क्वेस्ट पंचनामा व पी.एम. रिपोर्ट जोडावा."],
  ["गुन्हा", "खून", "वैद्यकीय", "हत्याराबाबत वैद्यकीय अधिकाऱ्यांकडून क्वेरी", "होय", "दोषारोपपत्र", "जप्त हत्याराची वैद्यकीय अधिकारी यांच्याकडून क्वेरी करावी."],
  ["गुन्हा", "खून", "जप्ती", "आरोपीचे निवेदन (मेमोरंडम) व हत्यार जप्ती पंचनामा", "होय", "दोषारोपपत्र", "आरोपीच्या निवेदनावरून हत्यार जप्तीचा पंचनामा जोडावा."],
  ["गुन्हा", "खून", "जप्ती", "रक्त मिश्रित माती, कपडे, नमुने सि.ए. कडे योग्य प्रश्नावलीसह", "होय", "दोषारोपपत्र", "जप्त माल योग्य प्रश्नावलीसह सि.ए. कार्यालयात परीक्षणाकरिता दाखल करावा."],
  ["गुन्हा", "खून", "पुरावा", "शेवटचे एकत्र पाहिलेले (last seen) साक्षीदार", "नाही", "सर्व", "शेवटचे एकत्र पाहिलेले साक्षीदार यांचे बयान नोंदवावे."],
  ["गुन्हा", "खून", "पुरावा", "सिसिटीव्ही फुटेज पाहणी पंचनामा व हॅश व्हॅल्यू प्रमाणपत्र", "नाही", "दोषारोपपत्र", "सिसिटीव्ही फुटेज पाहणी पंचनामा करून हॅश व्हॅल्यू काढून प्रमाणपत्र जोडावे."],
  ["गुन्हा", "खून", "पुरावा", "आरोपीचे कपडे / रक्त नमुने व DNA अहवाल", "नाही", "दोषारोपपत्र", "आरोपीचे कपडे व रक्त नमुने सि.ए. कडे पाठवून DNA अहवाल प्राप्त करावा."],
  ["गुन्हा", "खुनाचा प्रयत्न", "वैद्यकीय", "जखमीचे इन्ज्युरी सर्टिफिकेट व जखमेचे स्वरूप (जीवघेणी)", "होय", "सर्व", "जखमीचे इन्ज्युरी सर्टिफिकेट व जखमेचे स्वरूप याबाबत वैद्यकीय अभिप्राय प्राप्त करावा."],
  ["गुन्हा", "खुनाचा प्रयत्न", "वैद्यकीय", "जखमीचा जबाब (आवश्यक असल्यास कलम 183)", "होय", "सर्व", "जखमीचा जबाब नोंदवावा."],
  ["गुन्हा", "खुनाचा प्रयत्न", "जप्ती", "हत्यार जप्ती व हत्याराबाबत वैद्यकीय क्वेरी", "होय", "दोषारोपपत्र", "जप्त हत्याराची वैद्यकीय अधिकारी यांच्याकडून क्वेरी करावी."],
  ["गुन्हा", "खुनाचा प्रयत्न", "जप्ती", "रक्ताचे डाग / कपडे सि.ए. कडे", "नाही", "दोषारोपपत्र", "रक्ताचे डाग असलेले कपडे सि.ए. कडे पाठवून अहवाल प्राप्त करावा."],
  ["गुन्हा", "सदोष मनुष्यवध / हुंडाबळी / आत्महत्येस प्रवृत्त", "वैद्यकीय", "इन्क्वेस्ट पंचनामा व पी.एम. रिपोर्ट", "होय", "सर्व", "इन्क्वेस्ट पंचनामा व पी.एम. रिपोर्ट जोडावा."],
  ["गुन्हा", "सदोष मनुष्यवध / हुंडाबळी / आत्महत्येस प्रवृत्त", "पुरावा", "छळाबाबत नातेवाईक / शेजारी यांचे बयान", "होय", "सर्व", "छळाबाबत मृतकाचे नातेवाईक व शेजारी यांचे बयान नोंदवावे."],
  ["गुन्हा", "सदोष मनुष्यवध / हुंडाबळी / आत्महत्येस प्रवृत्त", "पुरावा", "लग्नाचा पुरावा व लग्नाचा दिनांक (हुंडाबळी)", "नाही", "सर्व", "लग्नाचा पुरावा व लग्नाचा दिनांक दर्शविणारे कागदपत्र जोडावे."],
  ["गुन्हा", "सदोष मनुष्यवध / हुंडाबळी / आत्महत्येस प्रवृत्त", "पुरावा", "चिठ्ठी / मेसेज / मोबाईल पुरावा व हस्ताक्षर तज्ञ अभिप्राय", "नाही", "सर्व", "चिठ्ठीचे हस्ताक्षर तज्ञांकडून तपासून अभिप्राय प्राप्त करावा."],
  ["गुन्हा", "सदोष मनुष्यवध / हुंडाबळी / आत्महत्येस प्रवृत्त", "पुरावा", "दंडाधिकारी इन्क्वेस्ट (विवाहानंतर 7 वर्षांत मृत्यू)", "नाही", "सर्व", "कार्यकारी दंडाधिकारी यांच्याकडून इन्क्वेस्ट करावा."],
  ["गुन्हा", "दुखापत / मारहाण / धमकी", "वैद्यकीय", "जखमीचे MLC / इन्ज्युरी सर्टिफिकेट (साधी / गंभीर)", "होय", "सर्व", "जखमीचे इन्ज्युरी सर्टिफिकेट प्राप्त करावे."],
  ["गुन्हा", "दुखापत / मारहाण / धमकी", "जप्ती", "वापरलेले हत्यार जप्ती", "नाही", "दोषारोपपत्र", "गुन्ह्यात वापरलेले हत्यार जप्त करावे."],
  ["गुन्हा", "दुखापत / मारहाण / धमकी", "पुरावा", "गंभीर दुखापत असल्यास एक्स-रे रिपोर्ट व अंतिम अभिप्राय", "नाही", "सर्व", "एक्स-रे रिपोर्ट व दुखापतीबाबत अंतिम वैद्यकीय अभिप्राय प्राप्त करावा."],
  ["गुन्हा", "बलात्कार / POCSO", "पीडिता", "पीडितेचे बयान महिला अधिकाऱ्याकडून", "होय", "सर्व", "पीडितेचे बयान महिला अधिकाऱ्याकडून नोंदवावे."],
  ["गुन्हा", "बलात्कार / POCSO", "पीडिता", "पीडितेचा कलम 183 बिएनएसएस अन्वये दंडाधिकाऱ्यासमोर जबाब", "होय", "सर्व", "पीडितेचा कलम 183 बिएनएसएस अन्वये जबाब नोंदवावा."],
  ["गुन्हा", "बलात्कार / POCSO", "पीडिता", "पीडितेची वैद्यकीय तपासणी (कलम 184)", "होय", "सर्व", "पीडितेचा वैद्यकीय तपासणी अहवाल जोडावा."],
  ["गुन्हा", "बलात्कार / POCSO", "पीडिता", "जन्म दाखला / शाळा दाखला (वयाचा पुरावा)", "होय", "सर्व", "पीडितेच्या वयाचा पुरावा (जन्म दाखला / शाळा दाखला) जोडावा."],
  ["गुन्हा", "बलात्कार / POCSO", "पीडिता", "पीडितेची ओळख सर्व कागदपत्रांत गोपनीय", "होय", "सर्व", "पीडितेची ओळख उघड होणार नाही याची दक्षता घ्यावी."],
  ["गुन्हा", "बलात्कार / POCSO", "पीडिता", "बाल कल्याण समिती / विशेष न्यायालयास सूचना", "नाही", "सर्व", "बाल कल्याण समिती व विशेष न्यायालयास सूचना दिल्याची प्रत जोडावी."],
  ["गुन्हा", "बलात्कार / POCSO", "आरोपी", "आरोपीची वैद्यकीय तपासणी (कलम 52) व DNA नमुने", "होय", "दोषारोपपत्र", "आरोपीचा वैद्यकीय तपासणी अहवाल व DNA नमुन्यांचा सि.ए. अहवाल जोडावा."],
  ["गुन्हा", "बलात्कार / POCSO", "तपास", "तपास 2 महिन्यांत पूर्ण (कलम 193(2)) – विलंब असल्यास कारण", "नाही", "सर्व", "तपास विहित मुदतीत पूर्ण न झाल्याचे कारण नमूद करावे."],
  ["गुन्हा", "विनयभंग / कौटुंबिक छळ", "पीडिता", "पीडितेचे बयान महिला अधिकाऱ्याकडून", "होय", "सर्व", "पीडितेचे बयान महिला अधिकाऱ्याकडून नोंदवावे."],
  ["गुन्हा", "विनयभंग / कौटुंबिक छळ", "पीडिता", "छळाबाबत नातेवाईक / शेजारी यांचे बयान", "नाही", "सर्व", "छळाबाबत नातेवाईक व शेजारी यांचे बयान नोंदवावे."],
  ["गुन्हा", "विनयभंग / कौटुंबिक छळ", "पीडिता", "महिला सहाय्य कक्ष / समुपदेशन अहवाल (असल्यास)", "नाही", "सर्व", "महिला सहाय्य कक्षाचा अहवाल जोडावा."],
  ["गुन्हा", "विनयभंग / कौटुंबिक छळ", "पुरावा", "मोबाईल मेसेज / सोशल मीडिया पुरावा व कलम 63 प्रमाणपत्र", "नाही", "सर्व", "इलेक्ट्रॉनिक पुरावा व कलम 63 भारतीय साक्ष अधिनियम प्रमाणपत्र जोडावे."],
  ["गुन्हा", "अॅट्रॉसिटी", "पीडित", "पीडिताचे जात प्रमाणपत्र", "होय", "सर्व", "पीडिताचे जात प्रमाणपत्र जोडावे."],
  ["गुन्हा", "अॅट्रॉसिटी", "तपास", "तपास उपविभागीय पोलीस अधिकारी दर्जाच्या अधिकाऱ्याने केला", "होय", "सर्व", "अॅट्रॉसिटी कायद्याप्रमाणे तपास उपविभागीय पोलीस अधिकारी दर्जाच्या अधिकाऱ्याकडून करावा."],
  ["गुन्हा", "अॅट्रॉसिटी", "तपास", "आरोपी पीडिताच्या जातीबाबत जाणत होता याचा पुरावा", "होय", "सर्व", "आरोपीला पीडिताच्या जातीबाबत माहिती होती याबाबत पुरावा गोळा करावा."],
  ["गुन्हा", "अॅट्रॉसिटी", "तपास", "पीडितास अर्थसहाय्य प्रस्ताव", "नाही", "सर्व", "पीडितास अर्थसहाय्य मिळण्याबाबत प्रस्ताव पाठवावा."],
  ["गुन्हा", "चोरी", "तपास", "चोरीस गेलेल्या मालाचे वर्णन, किंमत व मालकी हक्काचा पुरावा", "होय", "सर्व", "मालकी हक्काचा पुरावा प्राप्त करावा."],
  ["गुन्हा", "चोरी", "तपास", "सिसिटीव्ही फुटेज तपासणी", "नाही", "सर्व", "सिसिटीव्ही फुटेज चेक करावे."],
  ["गुन्हा", "चोरी", "तपास", "हस्तगत मालाचा पंचनामा व फिर्यादीकडून ओळख", "नाही", "दोषारोपपत्र", "हस्तगत मालाची फिर्यादीकडून ओळख करून घ्यावी."],
  ["गुन्हा", "चोरी", "फायनल", "रेकॉर्डवरील गुन्हेगार व भंगार / सोनार दुकाने तपासणी", "नाही", "फायनल", "रेकॉर्डवरील गुन्हेगार व भंगार / सोनार दुकानांची तपासणी करावी."],
  ["गुन्हा", "घरफोडी", "तपास", "घटनास्थळी श्वान पथक व अंगुली मुद्रा तज्ञ भेट अहवाल", "होय", "सर्व", "श्वान पथक व अंगुली मुद्रा तज्ञ यांचा अहवाल जोडावा."],
  ["गुन्हा", "घरफोडी", "तपास", "चोरीस गेलेल्या मालाचे वर्णन व मालकी हक्काचा पुरावा", "होय", "सर्व", "मालकी हक्काचा पुरावा प्राप्त करावा."],
  ["गुन्हा", "घरफोडी", "तपास", "घराचे कुलूप / दरवाजा तोडल्याचे फोटो व पंचनामा", "नाही", "सर्व", "तोडलेल्या कुलूप / दरवाजाचे फोटो घेऊन पंचनाम्यात नोंद करावी."],
  ["गुन्हा", "घरफोडी", "तपास", "आजूबाजूचे सिसिटीव्ही फुटेज", "नाही", "सर्व", "घटनास्थळाच्या आजूबाजूचे सिसिटीव्ही फुटेज चेक करावे."],
  ["गुन्हा", "घरफोडी", "तपास", "घरझडती पंचनामा", "नाही", "सर्व", "घरझडती पंचनामा करावा."],
  ["गुन्हा", "घरफोडी", "तपास", "हस्तगत मालाचा पंचनामा व फिर्यादीकडून ओळख", "नाही", "दोषारोपपत्र", "हस्तगत मालाची फिर्यादीकडून ओळख करून घ्यावी."],
  ["गुन्हा", "जबरी चोरी / दरोडा", "तपास", "आरोपींची ओळख परेड", "होय", "दोषारोपपत्र", "आरोपींची ओळख परेड करावी."],
  ["गुन्हा", "जबरी चोरी / दरोडा", "तपास", "जखमी असल्यास इन्ज्युरी सर्टिफिकेट", "नाही", "सर्व", "जखमीचे इन्ज्युरी सर्टिफिकेट प्राप्त करावे."],
  ["गुन्हा", "जबरी चोरी / दरोडा", "तपास", "हस्तगत माल व वापरलेले हत्यार / वाहन जप्ती", "होय", "दोषारोपपत्र", "हस्तगत माल व गुन्ह्यात वापरलेले हत्यार / वाहन जप्त करावे."],
  ["गुन्हा", "जबरी चोरी / दरोडा", "तपास", "एसडीआर / सिडीआर / टॉवर लोकेशन", "नाही", "सर्व", "एसडीआर / सिडीआर / टॉवर लोकेशन अहवाल प्राप्त करावा."],
  ["गुन्हा", "फसवणूक / विश्वासघात / सायबर", "पुरावा", "बँक स्टेटमेंट / व्यवहाराचे कागदपत्र", "होय", "सर्व", "बँक स्टेटमेंट व व्यवहाराचे कागदपत्र प्राप्त करावे."],
  ["गुन्हा", "फसवणूक / विश्वासघात / सायबर", "पुरावा", "करारनामा / पावत्या / दस्तऐवज मूळ प्रती", "नाही", "सर्व", "करारनामा व पावत्यांच्या मूळ प्रती जोडाव्यात."],
  ["गुन्हा", "फसवणूक / विश्वासघात / सायबर", "पुरावा", "हस्ताक्षर / सही तज्ञ अभिप्राय (आवश्यक असल्यास)", "नाही", "सर्व", "हस्ताक्षर तज्ञांचा अभिप्राय प्राप्त करावा."],
  ["गुन्हा", "फसवणूक / विश्वासघात / सायबर", "पुरावा", "सायबर: मोबाईल / IP / ईमेल माहिती व कलम 63 प्रमाणपत्र", "नाही", "सर्व", "मोबाईल / IP माहिती संबंधित कंपनीकडून प्राप्त करून कलम 63 प्रमाणपत्र जोडावे."],
  ["गुन्हा", "फसवणूक / विश्वासघात / सायबर", "पुरावा", "फसवणुकीची रक्कम गोठवणे / परत मिळविणे कार्यवाही", "नाही", "सर्व", "फसवणुकीची रक्कम गोठवण्याबाबत बँकेशी पत्रव्यवहार करावा."],
  ["गुन्हा", "रस्ते अपघात", "वाहन", "आरटीओ / मोटार वाहन निरीक्षक तपासणी रिपोर्ट", "होय", "सर्व", "आरटीओ रिपोर्ट प्राप्त करावा."],
  ["गुन्हा", "रस्ते अपघात", "वाहन", "वाहनाचे कागदपत्र (परवाना, आरसी, विमा, पीयूसी) सत्यप्रती", "होय", "सर्व", "वाहनाचे कागदपत्रे व चालक परवाना सत्यप्रती करून जोडावे."],
  ["गुन्हा", "रस्ते अपघात", "वाहन", "डिएआर फॉर्म दावा न्यायाधिकरणात दाखल केल्याची पोच प्रत", "होय", "सर्व", "डिएआर फॉर्म तयार करून न्याय प्राधिकरण विभागात दाखल केल्याची प्रत जोडावी."],
  ["गुन्हा", "रस्ते अपघात", "वाहन", "आरोपीचा परवाना रद्द करण्याबाबत आरटीओ पत्रव्यवहार", "नाही", "दोषारोपपत्र", "आरोपीचा परवाना रद्द करण्याबाबत आरटीओ यांना पत्रव्यवहार करावा."],
  ["गुन्हा", "रस्ते अपघात", "वाहन", "आयसीजेएस मध्ये वाहनाची (बेवारस / जप्त) तपासणी", "नाही", "सर्व", "आयसीजेएस मध्ये सदर वाहन बेवारस किंवा गुन्ह्यात जप्त वाहनामध्ये मिळून येते काय याची खात्री करावी."],
  ["गुन्हा", "रस्ते अपघात", "वैद्यकीय", "जखमींचे इन्ज्युरी रिपोर्ट / मृत असल्यास पी.एम. रिपोर्ट", "होय", "सर्व", "जखमींचे इन्ज्युरी रिपोर्ट / पी.एम. रिपोर्ट प्राप्त करावा."],
  ["गुन्हा", "रस्ते अपघात", "वाहन", "अपघातग्रस्त वाहन जप्ती पंचनामा", "होय", "सर्व", "अपघातग्रस्त वाहनाचा जप्ती पंचनामा करावा."],
  ["गुन्हा", "अपहरण / अपनयन", "पीडित", "पीडिताचा शोध व परत मिळाल्याचा पंचनामा", "होय", "सर्व", "पीडित परत मिळाल्याचा पंचनामा जोडावा."],
  ["गुन्हा", "अपहरण / अपनयन", "पीडित", "अल्पवयीन असल्यास वयाचा पुरावा", "होय", "सर्व", "पीडिताच्या वयाचा पुरावा जोडावा."],
  ["गुन्हा", "अपहरण / अपनयन", "पीडित", "पीडिताचा कलम 183 जबाब व वैद्यकीय तपासणी", "नाही", "सर्व", "पीडिताचा कलम 183 बिएनएसएस अन्वये जबाब नोंदवावा."],
  ["गुन्हा", "NDPS", "कारवाई", "NDPS कलम 42 / 50 चे पालन", "होय", "दोषारोपपत्र", "कलम 42 / 50 NDPS अधिनियमाचे पालन केल्याचे कागदपत्र जोडावे."],
  ["गुन्हा", "NDPS", "कारवाई", "नमुने काढून सीलबंद, कलम 52A इन्व्हेंटरी", "होय", "दोषारोपपत्र", "कलम 52A NDPS प्रमाणे इन्व्हेंटरी तयार करावी."],
  ["गुन्हा", "NDPS", "कारवाई", "कलम 57 NDPS अहवाल वरिष्ठांना", "होय", "दोषारोपपत्र", "कलम 57 NDPS अन्वये अहवाल वरिष्ठांना सादर केल्याची प्रत जोडावी."],
  ["गुन्हा", "NDPS", "कारवाई", "सि.ए. / रासायनिक विश्लेषण अहवाल", "होय", "दोषारोपपत्र", "सि.ए. रिपोर्ट प्राप्त करावा."],
  ["गुन्हा", "NDPS", "कारवाई", "सरकारी वाहनाचे लॉगबुक", "नाही", "दोषारोपपत्र", "सरकारी वाहनाचे लॉगबुक जोडावे."],
  ["गुन्हा", "शस्त्र अधिनियम", "कारवाई", "शस्त्र जप्ती पंचनामा व मोजमाप", "होय", "दोषारोपपत्र", "जप्त शस्त्राचे मोजमाप जप्ती पंचनाम्यात नमूद करावे."],
  ["गुन्हा", "शस्त्र अधिनियम", "कारवाई", "जिल्हाधिकारी / पोलीस अधीक्षक यांची अभियोजन मंजुरी (कलम 39)", "होय", "दोषारोपपत्र", "शस्त्र अधिनियम कलम 39 प्रमाणे अभियोजन मंजुरी प्राप्त करावी."],
  ["गुन्हा", "शस्त्र अधिनियम", "कारवाई", "आर्मरर / बॅलिस्टिक तज्ञ अहवाल (अग्निशस्त्र असल्यास)", "नाही", "दोषारोपपत्र", "बॅलिस्टिक तज्ञांचा अहवाल प्राप्त करावा."],
  ["गुन्हा", "प्राणी छळ / पशु संरक्षण", "कारवाई", "पशुवैद्यकीय अधिकाऱ्यांचा तपासणी अहवाल", "होय", "सर्व", "पशुवैद्यकीय अधिकारी यांचा तपासणी अहवाल प्राप्त करावा."],
  ["गुन्हा", "प्राणी छळ / पशु संरक्षण", "कारवाई", "जप्त जनावरे गोशाळेत सुपूर्द केल्याची पावती", "होय", "सर्व", "जप्त जनावरे गोशाळेत सुपूर्द केल्याची पावती जोडावी."],
  ["गुन्हा", "प्राणी छळ / पशु संरक्षण", "कारवाई", "जप्त वाहन व वाहनाचे कागदपत्र", "नाही", "सर्व", "जप्त वाहनाचे कागदपत्र जोडावे."]
];


const EXTRA_ITEMS_47 = [
  ["AD", "AD - सर्व मर्ग", "वैद्यकीय", "पोस्टमार्टम अहवालात मृत्यूचे कारण व मृत्यूची अंदाजित वेळ नमूद", "होय", "सर्व", "पोस्टमार्टम अहवालात मृत्यूचे कारण व मृत्यूची अंदाजित वेळ नमूद करून घ्यावी."],
  ["AD", "AD - सर्व मर्ग", "बयान", "मृत्यूबाबत संशयास्पद परिस्थिती नसल्याचे नातेवाईकांचे बयान / निवेदन", "नाही", "सर्व", "मृत्यूबाबत संशय नसल्याबाबत नातेवाईकांचे बयान / निवेदन घ्यावे."],
  ["AD", "AD - सर्व मर्ग", "कागदपत्र व समरी", "चौकशीत गुन्हा घडल्याचे निष्पन्न झाल्यास गुन्हा नोंद करून मर्ग वर्ग केल्याची नोंद", "नाही", "सर्व", "चौकशीत गुन्हा घडल्याचे निष्पन्न होत असल्यास गुन्हा नोंद करून त्याबाबत मर्ग समरीत नोंद घ्यावी."],
  ["AD", "AD - अपघाती (रस्ता / रेल्वे / बुडणे / पडणे)", "विशेष", "अज्ञात वाहनाच्या धडकेने मृत्यू: वाहनाचा शोध व परिसरातील सिसिटीव्ही तपासणी", "नाही", "सर्व", "अज्ञात वाहनाचा शोध घेण्यासाठी परिसरातील सिसिटीव्ही फुटेज तपासून त्याबाबत नोंद घ्यावी."],
  ["AD", "AD - अपघाती (रस्ता / रेल्वे / बुडणे / पडणे)", "विशेष", "बुडून मृत्यू: मृतदेह बाहेर काढणाऱ्या व्यक्तींचे बयान", "नाही", "सर्व", "मृतदेह बाहेर काढणाऱ्या व्यक्तींचे बयान नोंदवावे."],
  ["AD", "AD - आत्महत्या (गळफास / विष)", "विशेष", "प्रवृत्त केल्याचा संशय असल्यास मृतकाचे सीडीआर / चॅट तपासणी", "नाही", "सर्व", "आत्महत्येस प्रवृत्त केल्याचा संशय असल्यास मृतकाचे सीडीआर / चॅट तपासून त्याबाबत नोंद घ्यावी."],
  ["AD", "AD - आत्महत्या (गळफास / विष)", "विशेष", "विष सेवन: उपचार करणाऱ्या डॉक्टरांचे बयान व मृत्यूपूर्व जबाब (असल्यास)", "होय", "सर्व", "विष सेवन प्रकरणात उपचार करणाऱ्या डॉक्टरांचे बयान व मृत्यूपूर्व जबाब (असल्यास) जोडावा."],
  ["AD", "AD - आजार / नैसर्गिक", "विशेष", "मृत्यूच्या कारणाबाबत उपचार करणाऱ्या डॉक्टरांचे प्रमाणपत्र / अभिप्राय", "होय", "सर्व", "मृत्यूच्या कारणाबाबत उपचार करणाऱ्या डॉक्टरांचे प्रमाणपत्र / अभिप्राय जोडावा."],
  ["AD", "AD - अनोळखी मृतदेह", "विशेष", "मृतदेहाची छायाचित्रे वर्तमानपत्र / सोशल मीडिया / पोलीस गॅझेटमध्ये प्रसिद्ध केल्याची नोंद", "होय", "सर्व", "अनोळखी मृतदेहाची छायाचित्रे प्रसिद्ध करून त्याबाबत नोंद घ्यावी."],
  ["AD", "AD - अनोळखी मृतदेह", "विशेष", "बेवारस मृतदेहाच्या अंत्यसंस्काराचा पंचनामा व पुरावे (कपडे / वस्तू) जतन", "होय", "सर्व", "बेवारस मृतदेहाच्या अंत्यसंस्काराचा पंचनामा करून कपडे / वस्तू जतन कराव्यात."],
  ["गुन्हा", "सर्व गुन्हे", "साक्षीदार", "आरोपी व साक्षीदारांचे पूर्ण नाव, पत्ता व मोबाईल नंबर नमूद", "होय", "दोषारोपपत्र", "आरोपी व साक्षीदारांचे पूर्ण नाव, पत्ता व मोबाईल नंबर नमूद करावे."],
  ["गुन्हा", "सर्व गुन्हे", "आरोपी", "अटक आरोपीस 24 तासांत मा. न्यायालयात हजर केल्याचा रिमांड / नोंद", "होय", "दोषारोपपत्र", "अटक आरोपीस 24 तासांच्या आत मा. न्यायालयात हजर केल्याबाबत रिमांड प्रत जोडावी."],
  ["गुन्हा", "सर्व गुन्हे", "आरोपी", "अटक आरोपीची वैद्यकीय तपासणी (कलम 53 बिएनएसएस) व अटकेची माहिती नातेवाईकास दिल्याची नोंद", "नाही", "दोषारोपपत्र", "अटक आरोपीची वैद्यकीय तपासणी करून अटकेची माहिती नातेवाईकास दिल्याची नोंद घ्यावी."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "साक्षीदार यादी, मुद्देमाल यादी व कागदपत्र यादी तयार करून जोडली", "होय", "दोषारोपपत्र", "साक्षीदार यादी, मुद्देमाल यादी व कागदपत्र यादी तयार करून जोडावी."],
  ["गुन्हा", "सर्व गुन्हे", "केस डायरी व कागदपत्र", "तपास बाकी असल्यास कलम 193(9) बिएनएसएस प्रमाणे पुढील तपास सुरू असल्याचे दोषारोपपत्रात नमूद", "नाही", "दोषारोपपत्र", "सि.ए. / इतर अहवाल बाकी असल्यास कलम 193(9) बिएनएसएस प्रमाणे पुढील तपास सुरू असल्याचे दोषारोपपत्रात नमूद करावे."],
  ["गुन्हा", "सर्व गुन्हे", "जप्ती व अहवाल", "जप्त मुद्देमाल न्यायालयीन आदेशाने मालकास सुपूर्द करण्याची कार्यवाही (सुपूर्दनामा)", "नाही", "दोषारोपपत्र", "जप्त मुद्देमाल मालकास सुपूर्द करण्याबाबत न्यायालयात अर्ज / सुपूर्दनामा जोडावा."],
  ["गुन्हा", "खून", "पुरावा", "खुनाचा हेतू (motive) व आरोपी-मृतक संबंध स्पष्ट", "होय", "दोषारोपपत्र", "खुनाचा हेतू व आरोपी-मृतक यांचा संबंध स्पष्ट करणारा पुरावा नमूद करावा."],
  ["गुन्हा", "खून", "पुरावा", "परिस्थितीजन्य पुराव्याची साखळी पूर्ण (शेवटचे एकत्र पाहिले, जप्ती, सीडीआर इ.)", "होय", "दोषारोपपत्र", "परिस्थितीजन्य पुराव्याची साखळी पूर्ण करून त्याबाबत स्पष्ट नोंद घ्यावी."],
  ["गुन्हा", "खून", "वैद्यकीय", "मृत्यूपूर्व जबाब असल्यास दंडाधिकारी / डॉक्टरांसमोर व साक्षीदारांसह नोंदविला", "नाही", "सर्व", "मृत्यूपूर्व जबाब असल्यास तो दंडाधिकारी / डॉक्टरांसमोर नोंदवून प्रत जोडावी."],
  ["गुन्हा", "खून", "वैद्यकीय", "पी.एम. अभिप्राय व हत्याराचे स्वरूप जुळत असल्याबाबत वैद्यकीय क्वेरी", "होय", "दोषारोपपत्र", "पी.एम. मधील जखमा व हत्यार जुळत असल्याबाबत वैद्यकीय अधिकाऱ्यांची क्वेरी घ्यावी."],
  ["गुन्हा", "खुनाचा प्रयत्न", "पुरावा", "जखम जीवघेणी असल्याबाबत डॉक्टरांचा लेखी अभिप्राय", "होय", "दोषारोपपत्र", "जखम जीवघेणी असल्याबाबत डॉक्टरांचा लेखी अभिप्राय घ्यावा."],
  ["गुन्हा", "खुनाचा प्रयत्न", "पुरावा", "आरोपी अनोळखी असल्यास ओळख परेड (टी.आय. परेड)", "नाही", "दोषारोपपत्र", "आरोपी अनोळखी असल्यास न्यायालयामार्फत ओळख परेड घ्यावी."],
  ["गुन्हा", "सदोष मनुष्यवध / हुंडाबळी / आत्महत्येस प्रवृत्त", "पुरावा", "हुंडा / छळाच्या मागणीबाबत चॅट, कॉल किंवा साक्षीदारांचा पुरावा", "होय", "सर्व", "हुंडा / छळाच्या मागणीबाबत चॅट, कॉल किंवा साक्षीदारांचा पुरावा जोडावा."],
  ["गुन्हा", "सदोष मनुष्यवध / हुंडाबळी / आत्महत्येस प्रवृत्त", "पुरावा", "मृतकाच्या माहेरकडील व सासरकडील सर्व सदस्यांचे बयान", "होय", "सर्व", "मृतकाच्या माहेरकडील व सासरकडील सर्व सदस्यांचे बयान नोंदवावे."],
  ["गुन्हा", "बलात्कार / POCSO", "पीडिता", "पीडितेचे बयान तिच्या घरी / सोयीच्या ठिकाणी, गणवेशाशिवाय महिला अधिकाऱ्याने नोंदविले", "होय", "सर्व", "पीडितेचे बयान तिच्या घरी / सोयीच्या ठिकाणी महिला अधिकाऱ्याने गणवेशाशिवाय नोंदवावे."],
  ["गुन्हा", "बलात्कार / POCSO", "पीडिता", "पीडितेचे कपडे व नमुने सीलबंद करून एफएसएल / डीएनए कडे पाठविले", "होय", "सर्व", "पीडितेचे कपडे व नमुने सीलबंद करून एफएसएल / डीएनए तपासणीस पाठवावे."],
  ["गुन्हा", "बलात्कार / POCSO", "आरोपी", "आरोपीची पोटेन्सी तपासणी व अहवाल", "होय", "दोषारोपपत्र", "आरोपीची पोटेन्सी तपासणी करून अहवाल जोडावा."],
  ["गुन्हा", "दुखापत / मारहाण / धमकी", "पुरावा", "जखमीचा जबाब व घटनेचे साक्षीदार", "होय", "सर्व", "जखमीचा जबाब व घटनेच्या साक्षीदारांचे बयान नोंदवावे."],
  ["गुन्हा", "दुखापत / मारहाण / धमकी", "पुरावा", "दोन्ही बाजूंच्या क्रॉस केस (प्रतिपक्षाची तक्रार) असल्यास त्याचा संदर्भ व सद्यस्थिती", "नाही", "सर्व", "क्रॉस केस असल्यास त्याचा संदर्भ व सद्यस्थिती नमूद करावी."],
  ["गुन्हा", "विनयभंग / कौटुंबिक छळ", "पुरावा", "घटनेची वेळ, ठिकाण व साक्षीदारांचे बयान; सिसिटीव्ही / मोबाईल रेकॉर्डिंग", "होय", "सर्व", "घटनेची वेळ, ठिकाण व साक्षीदारांचे बयान नोंदवून उपलब्ध सिसिटीव्ही / मोबाईल रेकॉर्डिंग जोडावे."],
  ["गुन्हा", "विनयभंग / कौटुंबिक छळ", "पीडिता", "पीडितेचा कलम 183 बिएनएसएस जबाब (आवश्यक असल्यास)", "नाही", "सर्व", "पीडितेचा कलम 183 बिएनएसएस अन्वये जबाब नोंदवावा."],
  ["गुन्हा", "अॅट्रॉसिटी", "तपास", "आरोपीच्या जातीचा पुरावा (आरोपी जातीबाहेरचा असल्याचे) व कृत्य सार्वजनिक दृष्टीपथात घडल्याचे साक्षीदार", "होय", "सर्व", "आरोपीच्या जातीचा पुरावा व कृत्य सार्वजनिक दृष्टीपथात घडल्याबाबत साक्षीदारांचे बयान घ्यावे."],
  ["गुन्हा", "चोरी", "तपास", "आरोपीची पोलीस कोठडी व चौकशीत हस्तगत माल उघड झाल्याचे निवेदन (मेमोरंडम)", "नाही", "दोषारोपपत्र", "आरोपीचे निवेदन (मेमोरंडम) घेऊन माल हस्तगत केल्याचा पंचनामा जोडावा."],
  ["गुन्हा", "घरफोडी", "तपास", "आरोपीचे निवेदन (मेमोरंडम) व त्यावरून माल / हत्यार हस्तगत पंचनामा", "नाही", "दोषारोपपत्र", "आरोपीचे निवेदन घेऊन माल / हत्यार हस्तगत केल्याचा पंचनामा जोडावा."],
  ["गुन्हा", "जबरी चोरी / दरोडा", "तपास", "आरोपींचा पूर्व इतिहास व टोळीचे इतर गुन्हे (मोक्का / प्रतिबंधक कार्यवाही विचार)", "नाही", "दोषारोपपत्र", "आरोपींचा पूर्व इतिहास व टोळीचे इतर गुन्हे तपासून नोंद घ्यावी."],
  ["गुन्हा", "फसवणूक / विश्वासघात / सायबर", "पुरावा", "आरोपीचे बँक खाते गोठविण्याबाबत बँकेस पत्र व उत्तर", "होय", "सर्व", "आरोपीचे बँक खाते गोठविण्याबाबत बँकेस पत्र देऊन त्याचे उत्तर जोडावे."],
  ["गुन्हा", "फसवणूक / विश्वासघात / सायबर", "पुरावा", "इलेक्ट्रॉनिक पुराव्यावर कलम 63 भारतीय साक्ष अधिनियम प्रमाणपत्र", "होय", "सर्व", "इलेक्ट्रॉनिक पुराव्यावर कलम 63 भारतीय साक्ष अधिनियम प्रमाणपत्र जोडावे."],
  ["गुन्हा", "रस्ते अपघात", "वाहन", "चालकाची दारू / ब्रीथ ॲनालायझर तपासणी व वैद्यकीय अहवाल (संशय असल्यास)", "नाही", "सर्व", "चालक नशेत असल्याचा संशय असल्यास ब्रीथ ॲनालायझर / वैद्यकीय तपासणी अहवाल जोडावा."],
  ["गुन्हा", "रस्ते अपघात", "वाहन", "घटनास्थळ नकाशा (रस्त्याची रुंदी, ब्रेक मार्क्स, वाहनाची दिशा)", "होय", "सर्व", "घटनास्थळ नकाशात रस्त्याची रुंदी, ब्रेक मार्क्स व वाहनाची दिशा दर्शवावी."],
  ["गुन्हा", "अपहरण / अपनयन", "पीडित", "मोबाईल / सीडीआर लोकेशनवरून शोध घेतल्याची नोंद", "नाही", "सर्व", "पीडित / आरोपीचा मोबाईल / सीडीआर लोकेशनवरून शोध घेतल्याची नोंद घ्यावी."],
  ["गुन्हा", "अपहरण / अपनयन", "पीडित", "बालक असल्यास बाल कल्याण समितीसमोर हजर करण्याची नोंद", "नाही", "सर्व", "बालक असल्यास बाल कल्याण समितीसमोर हजर केल्याची नोंद घ्यावी."],
  ["गुन्हा", "NDPS", "कारवाई", "जप्त अंमली पदार्थाचे वजन व प्रमाणित नमुना (दंडाधिकाऱ्याकडून प्रमाणित इन्व्हेंटरी)", "होय", "दोषारोपपत्र", "जप्त अंमली पदार्थाचे वजन व दंडाधिकाऱ्याकडून प्रमाणित नमुना / इन्व्हेंटरी जोडावी."],
  ["गुन्हा", "शस्त्र अधिनियम", "कारवाई", "परवाना नसल्याबाबत शस्त्र परवाना विभागाचा अहवाल", "होय", "दोषारोपपत्र", "आरोपीकडे शस्त्र परवाना नसल्याबाबत शस्त्र परवाना विभागाचा अहवाल जोडावा."],
  ["गुन्हा", "प्राणी छळ / पशु संरक्षण", "कारवाई", "जनावरांची संख्या, प्रकार व छळाच्या पद्धतीचा पंचनामा व फोटो", "होय", "सर्व", "जनावरांची संख्या, प्रकार व छळाच्या पद्धतीचा पंचनामा करून फोटो जोडावे."]
];

/** 4.7: नवीन मुद्दे जुन्या Sheet मध्येही एकदाच जोडणे (आधीपासून असलेले / काढलेले हेड सोडून) */
function addExtraItems_(ss) {
  const p = props_();
  if (p.getProperty('ITEMS_ADDED') === '4.7') return;
  const it = ss.getSheetByName(SHEET_ITEMS), hd = ss.getSheetByName(SHEET_HEADS);
  if (!it || !hd) return;
  const heads = {};
  rows_(hd, 2).forEach(r => heads[String(r[0]).trim() + '|' + String(r[1]).trim()] = 1);
  const have = {};
  rows_(it, 5).forEach(r => have[String(r[1]).trim() + '|' + String(r[2]).trim() + '|' + String(r[4]).trim()] = 1);
  const add = [];
  EXTRA_ITEMS_47.forEach((r, i) => {
    if (!heads[r[0] + '|' + r[1]] || have[r[0] + '|' + r[1] + '|' + r[3]]) return;
    add.push(['N47' + String(i + 1).padStart(3, '0')].concat(r));
  });
  if (add.length) it.getRange(it.getLastRow() + 1, 1, add.length, ITEM_HEADERS.length).setValues(add);
  p.setProperty('ITEMS_ADDED', '4.7');
}

function ensureChecklistSheets_(ss) {
  let h = ss.getSheetByName(SHEET_HEADS);
  if (!h) {
    h = ss.insertSheet(SHEET_HEADS);
    h.getRange(1, 1, 1, HEAD_HEADERS.length).setValues([HEAD_HEADERS]).setFontWeight('bold').setBackground('#dbe8d4');
    h.getRange(2, 1, DEFAULT_HEADS.length, HEAD_HEADERS.length).setValues(DEFAULT_HEADS);
    h.setFrozenRows(1); h.setColumnWidth(2, 330);
  }
  let it = ss.getSheetByName(SHEET_ITEMS);
  if (!it) {
    it = ss.insertSheet(SHEET_ITEMS);
    it.getRange(1, 1, 1, ITEM_HEADERS.length).setValues([ITEM_HEADERS]).setFontWeight('bold').setBackground('#dbe8d4');
    const rows = DEFAULT_ITEMS.concat(EXTRA_ITEMS_47).map((r, i) => ['M' + String(i + 1).padStart(4, '0')].concat(r));
    it.getRange(2, 1, rows.length, ITEM_HEADERS.length).setValues(rows);
    it.setFrozenRows(1); it.setColumnWidth(3, 260); it.setColumnWidth(5, 480); it.setColumnWidth(8, 420);
  }
  let sc = ss.getSheetByName(SHEET_SCR);
  if (!sc) {
    sc = ss.insertSheet(SHEET_SCR);
    sc.getRange(1, 1, 1, SCR_HEADERS.length).setValues([SCR_HEADERS]).setFontWeight('bold').setBackground('#dde3f3');
    sc.setFrozenRows(1);
  }
}

/** जुन्या Sheet मधून दारूबंदी / जुगार हेड व मुद्दे काढणे (हे गुन्हे SDPO कडे येत नाहीत) */
function removeHeads_(ss, names) {
  [[SHEET_HEADS, 1], [SHEET_ITEMS, 2]].forEach(p => {
    const sh = ss.getSheetByName(p[0]);
    if (!sh || sh.getLastRow() < 2) return;
    const v = sh.getRange(2, 1, sh.getLastRow() - 1, p[1] + 1).getValues();
    for (let i = v.length - 1; i >= 0; i--) {
      if (names.indexOf(String(v[i][p[1]]).trim()) >= 0) sh.deleteRow(i + 2);
    }
  });
}

function sheet_(name) { return getSpreadsheet_().getSheetByName(name); }
function rows_(sh, n) { return sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, n).getValues() : []; }

/** सर्व हेड व मुद्दे (ब्राउझरसाठी) */
function getChecklistData_() {
  const hit = cget_('chk'); if (hit) return hit;
  const r = getChecklistRaw_(); cput_('chk', r, 600); return r;
}
function getChecklistRaw_() {
  const heads = rows_(sheet_(SHEET_HEADS), HEAD_HEADERS.length).filter(r => r[1]).map(r => ({
    type: String(r[0]).trim(), head: String(r[1]).trim(), court: String(r[2] || '').trim(),
    bns: String(r[3] || ''), ipc: String(r[4] || '')
  }));
  const items = rows_(sheet_(SHEET_ITEMS), ITEM_HEADERS.length).filter(r => r[0] && r[4]).map(r => ({
    id: String(r[0]), type: String(r[1]).trim(), head: String(r[2]).trim(), group: String(r[3] || 'इतर').trim(),
    item: String(r[4]).trim(), mandatory: String(r[5]).trim() === 'होय', scope: String(r[6] || 'सर्व').trim(), truti: String(r[7] || '').trim()
  }));
  return { adCommon: AD_COMMON, crCommon: CR_COMMON, heads: heads, items: items };
}

/** मुद्दा जोडणे / बदलणे. x = {id?, type, head, group, item, mandatory, scope, truti} */
function saveChecklistItem_(x) {
  if (!x || !String(x.item || '').trim() || !String(x.head || '').trim()) throw new Error('हेड व मुद्दा आवश्यक आहे.');
  const sh = sheet_(SHEET_ITEMS);
  const row = [x.type, x.head, x.group || 'इतर', String(x.item).trim(), x.mandatory ? 'होय' : 'नाही', x.scope || 'सर्व', String(x.truti || '').trim()];
  if (x.id) {
    const ids = rows_(sh, 1).map(r => String(r[0]));
    const i = ids.indexOf(String(x.id));
    if (i < 0) throw new Error('हा मुद्दा सापडला नाही.');
    sh.getRange(i + 2, 2, 1, row.length).setValues([row]);
    return x.id;
  }
  const id = 'U' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMddHHmmss') + Math.floor(Math.random() * 90 + 10);
  sh.appendRow([id].concat(row));
  return id;
}

function deleteChecklistItem_(id) {
  const sh = sheet_(SHEET_ITEMS);
  const ids = rows_(sh, 1).map(r => String(r[0]));
  const i = ids.indexOf(String(id));
  if (i < 0) throw new Error('हा मुद्दा सापडला नाही.');
  sh.deleteRow(i + 2);
  return true;
}

/** नवीन हेड / हेड बदल. h = {oldHead?, type, head, court, bns, ipc} */
function saveHead_(h) {
  if (!h || !String(h.head || '').trim()) throw new Error('हेडचे नाव आवश्यक आहे.');
  const sh = sheet_(SHEET_HEADS);
  const vals = rows_(sh, HEAD_HEADERS.length);
  const row = [h.type, String(h.head).trim(), h.court || '', h.bns || '', h.ipc || ''];
  const key = String(h.oldHead || h.head).trim();
  const i = vals.findIndex(r => String(r[1]).trim() === key && String(r[0]).trim() === h.type);
  if (i >= 0) {
    sh.getRange(i + 2, 1, 1, row.length).setValues([row]);
    if (h.oldHead && h.oldHead !== row[1]) {  // मुद्द्यांतील हेडचे नावही बदला
      const it = sheet_(SHEET_ITEMS);
      const iv = rows_(it, 3);
      iv.forEach((r, k) => { if (String(r[2]).trim() === h.oldHead && String(r[1]).trim() === h.type) it.getRange(k + 2, 3).setValue(row[1]); });
    }
  } else {
    sh.appendRow(row);
  }
  return true;
}

function deleteHead_(type, head) {
  if (head === AD_COMMON || head === CR_COMMON) throw new Error('हा मूळ हेड काढता येत नाही.');
  const sh = sheet_(SHEET_HEADS);
  const vals = rows_(sh, 2);
  const i = vals.findIndex(r => String(r[0]).trim() === type && String(r[1]).trim() === head);
  if (i >= 0) sh.deleteRow(i + 2);
  const it = sheet_(SHEET_ITEMS);
  const iv = rows_(it, 3);
  for (let k = iv.length - 1; k >= 0; k--) {
    if (String(iv[k][1]).trim() === type && String(iv[k][2]).trim() === head) it.deleteRow(k + 2);
  }
  return true;
}

/**
 * तपासणी जतन करणे.
 * s = {caseType, ps, case_no, case_year, sections, report_type, io_name, diary_date, heads:[],
 *      items:[{head, group, item, mandatory, status:'झाले'|'बाकी'|'लागू नाही', remark, include}], decision}
 */
function saveScrutiny_(s) {
  if (!s || !String(s.ps || '').trim() || !String(s.case_no || '').trim()) throw new Error('पोलीस ठाणे व प्रकरण क्र. भरा.');
  const sh = sheet_(SHEET_SCR);
  const id = 'T' + Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyMMddHHmmss');
  const now = new Date();
  const rows = (s.items || []).map(it => [id, now, s.ps.trim(), s.caseType, String(s.case_no), String(s.case_year),
    s.sections || '', s.report_type || '', s.io_name || '', s.diary_date || '', it.head || '', it.group || '', it.item,
    it.mandatory ? 'होय' : 'नाही', it.status || 'बाकी', it.remark || '', s.decision || '',
    it.status === 'बाकी' ? (it.include === false ? 'नाही' : 'होय') : '']);
  if (!rows.length) throw new Error('चेकलिस्टमध्ये एकही मुद्दा नाही.');
  const start = sh.getLastRow() + 1;
  sh.getRange(start, 1, rows.length, SCR_HEADERS.length).setValues(rows);
  sh.getRange(start, 2, rows.length, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  sh.getRange(start, 5, rows.length, 2).setNumberFormat('@');
  const note = buildScrutinyNote_(id, s);
  return { id: id, noteDocUrl: note.docUrl, notePdfUrl: note.pdfUrl, notePdfDownload: note.pdfDownload };
}

/** त्याच प्रकरणाची मागील तपासणी (फेरपडताळणीसाठी) */
function getLastScrutiny_(caseType, ps, caseNo, year) {
  const vals = rows_(sheet_(SHEET_SCR), SCR_HEADERS.length);
  const match = vals.filter(r => r[3] === caseType && String(r[2]).trim() === String(ps).trim() &&
    String(r[4]) === String(caseNo).trim() && String(r[5]) === String(year).trim());
  if (!match.length) return null;
  const lastId = match[match.length - 1][0];
  const rows = match.filter(r => r[0] === lastId);
  const r0 = rows[0];
  const heads = [];
  rows.forEach(r => { if (r[10] && heads.indexOf(r[10]) < 0) heads.push(r[10]); });
  return {
    id: lastId,
    date: r0[1] instanceof Date ? Utilities.formatDate(r0[1], 'Asia/Kolkata', 'dd/MM/yyyy') : String(r0[1]),
    sections: r0[6], report_type: r0[7], io_name: r0[8], diary_date: r0[9], heads: heads,
    items: rows.map(r => ({ head: r[10], group: r[11], item: r[12], mandatory: r[13] === 'होय', status: r[14], remark: r[15] }))
  };
}

/** तपासणी टिपणी (Google Doc + PDF): केलेला तपास, बाकी (त्रुटी), निर्णय */
function buildScrutinyNote_(id, s) {
  const S = getSettings_();
  const font = S.FONT || 'Noto Sans Devanagari';
  const isAD = s.caseType === 'मर्ग';
  const title = ('तपासणी टिपणी_' + s.ps + '_' + (isAD ? 'मर्ग' : 'अप') + '_' + s.case_no + '-' + String(s.case_year).slice(-2) + '_' + id)
    .replace(/[\\/:*?"<>|\s]+/g, '_');
  const doc = DocumentApp.create(title);
  const body = doc.getBody();
  body.setMarginTop(36).setMarginBottom(36).setMarginLeft(50).setMarginRight(50);
  const style = {};
  style[DocumentApp.Attribute.FONT_FAMILY] = font;
  style[DocumentApp.Attribute.FONT_SIZE] = 11;
  body.setAttributes(style);
  const txt = (p, bold, size) => { const t = p.editAsText(); t.setFontFamily(font).setBold(!!bold); if (size) t.setFontSize(size); return p; };

  const h = body.getParagraphs()[0];
  h.setText('केस डायरी तपासणी टिपणी');
  h.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  txt(h, true, 15);
  txt(body.appendParagraph(S.OFFICE_LINE1 + ', ' + S.OFFICE_LINE2).setAlignment(DocumentApp.HorizontalAlignment.CENTER), false, 11);

  const info = [
    ['पोलीस ठाणे', s.ps, (isAD ? 'मर्ग' : 'अपराध') + ' क्र.', s.case_no + '/' + s.case_year],
    ['कलम', s.sections || '', 'प्रस्ताव', s.report_type || ''],
    ['तपास अधिकारी', s.io_name || '', 'डायरी प्राप्त दि.', s.diary_date || ''],
    ['हेड', (s.heads || []).join(', '), 'न्यायालय', s.court_type || (isAD ? '-' : '')],
    ['तपासणी दि.', Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd/MM/yyyy'), 'तपासणी ID', id]
  ];
  styleTable_(body.appendTable(info.map(r => r.map(c => String(c || ' ')))), font, [0, 2]);

  const items = s.items || [];
  const sec = (title, list, color) => {
    txt(body.appendParagraph(title + ' (' + list.length + ')').setHeading(DocumentApp.ParagraphHeading.HEADING3), true);
    if (!list.length) { txt(body.appendParagraph('—'), false); return; }
    const rows = [['क्र.', 'गट', 'मुद्दा', 'शेरा']];
    list.forEach((x, i) => rows.push([String(i + 1), x.group || ' ', x.item + (x.mandatory ? ' *' : ''), x.remark || ' ']));
    const t = body.appendTable(rows.map(r => r.map(c => String(c || ' '))));
    styleTable_(t, font, null, true);
    t.setColumnWidth(0, 30).setColumnWidth(1, 80).setColumnWidth(3, 140);
    if (color) for (let r = 1; r < t.getNumRows(); r++) t.getCell(r, 2).setBackgroundColor(color);
  };
  const done = items.filter(x => x.status === 'झाले');
  // टिपणीत फक्त निवडलेला तपास (✓) व पत्रासाठी निवडलेल्या त्रुटी येतात
  const pend = items.filter(x => x.status === 'बाकी' && x.include !== false);
  const na = [];
  sec('1. केलेला तपास', done, '#e3f2df');
  sec('2. पत्रासाठी निवडलेल्या त्रुटी', pend, '#f8dede');
  if (na.length) sec('3. लागू नाही', na, null);
  txt(body.appendParagraph('* = अनिवार्य मुद्दा'), false, 9);

  const dp = body.appendParagraph('निर्णय: ' + (s.decision || ''));
  dp.setSpacingBefore(8); txt(dp, true, 12);
  txt(body.appendParagraph('\n\n' + S.OFFICER_NAME).setAlignment(DocumentApp.HorizontalAlignment.RIGHT), true);
  txt(body.appendParagraph(S.OFFICER_DESIG).setAlignment(DocumentApp.HorizontalAlignment.RIGHT), false);
  doc.saveAndClose();

  const folder = getNamedSubfolder_('तपासणी टिपणी');
  const f = DriveApp.getFileById(doc.getId());
  f.moveTo(folder);
  const pdf = folder.createFile(f.getAs(MimeType.PDF).setName(title + '.pdf'));
  return { docUrl: f.getUrl(), pdfUrl: pdf.getUrl(), pdfDownload: 'https://drive.google.com/uc?export=download&id=' + pdf.getId() };
}

function styleTable_(t, font, boldCols, headerRow) {
  t.setBorderWidth(0.5);
  for (let r = 0; r < t.getNumRows(); r++) {
    const row = t.getRow(r);
    for (let c = 0; c < row.getNumCells(); c++) {
      const cell = row.getCell(c);
      cell.setPaddingTop(2).setPaddingBottom(2).setPaddingLeft(4).setPaddingRight(4);
      const tx = cell.editAsText();
      tx.setFontFamily(font).setFontSize(10);
      tx.setBold(!!((headerRow && r === 0) || (boldCols && boldCols.indexOf(c) >= 0)));
      if (headerRow && r === 0) cell.setBackgroundColor('#efe7d3');
    }
  }
}

function getNamedSubfolder_(name) {
  const root = DriveApp.getFolderById(ensureSetup_().rootId);
  const it = root.getFoldersByName(name);
  return it.hasNext() ? it.next() : root.createFolder(name);
}

// ===== Register.gs =====
/**
 * नोंदवही (register): प्रत्येक पत्राची नोंद, शोध आणि ठाणेनिहाय सारांश.
 */

function regSheet_() { return getSpreadsheet_().getSheetByName(SHEET_REG); }

function addRecord_(kind, d, links, sourceUrl) {
  const sh = regSheet_();
  const n = Math.max(sh.getLastRow(), 1); // शीर्षक ओळ सोडून क्रमांक
  const isAD = kind.indexOf('AD_') === 0;
  const errors = (d.errors || []).filter(e => String(e).trim());
  const result = (kind === 'AD_MANJURI' || kind === 'DP_MANJURI') ? 'मंजूर'
    : kind === 'DP_ADDLSP' ? 'अपर पो.अ. कडे शिफारस'
    : (kind === 'DP_TRUTI' && !isFinal_(d.report_type) && (!d.closing || d.closing === 'court')) ? 'पूर्ततेसह मंजूर'
    : 'त्रुटी - परत';
  const row = [
    n, new Date(), KINDS[kind], d.ps, isAD ? 'मर्ग' : 'गुन्हा', String(d.case_no), String(d.case_year),
    d.sections || '', d.report_type || (isAD ? 'मर्ग समरी' : 'दोषारोपपत्र'),
    d.ps_javak_no || '', d.ps_javak_date || '', d.person_name || '', result,
    errors.length, errors.map((e, i) => (i + 1) + ') ' + e).join('\n'),
    links.docxUrl, links.pdfUrl, links.docUrl, sourceUrl || '', d.remarks_reg || '',
    d.io_name || '', d.diary_date || '', d.scrutiny_id || '', d.scrutiny_note_url || ''
  ];
  sh.appendRow(row);
  sh.getRange(sh.getLastRow(), 2).setNumberFormat('dd/MM/yyyy');
  sh.getRange(sh.getLastRow(), 6, 1, 2).setNumberFormat('@');
  return n;
}

/** नोंदवहीतील सर्व ओळी object स्वरूपात */
function allRecords_() {
  const sh = regSheet_();
  if (sh.getLastRow() < 2) return [];
  const vals = sh.getRange(2, 1, sh.getLastRow() - 1, REG_HEADERS.length).getValues();
  return vals.map(r => {
    const o = {};
    REG_HEADERS.forEach((h, i) => o[h] = r[i]);
    o._date = r[1] instanceof Date ? r[1].getTime() : null;
    o['नोंद दिनांक'] = r[1] instanceof Date ? Utilities.formatDate(r[1], 'Asia/Kolkata', 'dd/MM/yyyy') : String(r[1]);
    return o;
  });
}

function listStations_() {
  const set = {};
  allRecords_().forEach(r => { if (r['पोलीस ठाणे']) set[r['पोलीस ठाणे']] = 1; });
  return Object.keys(set).sort();
}

function listIOs_() {
  const set = {};
  allRecords_().forEach(r => { if (r['तपास अधिकारी']) set[r['तपास अधिकारी']] = 1; });
  return Object.keys(set).sort();
}

/**
 * शोध. f = {ps, kind, result, caseNo, year, from, to, text}
 * from/to: yyyy-mm-dd (HTML date input)
 */
function searchRecords_(f) {
  return filterRecords_(f).reverse().slice(0, 500);
}

function filterRecords_(f) {
  f = f || {};
  const from = f.from ? new Date(f.from + 'T00:00:00').getTime() : null;
  const to = f.to ? new Date(f.to + 'T23:59:59').getTime() : null;
  const txt = String(f.text || '').trim().toLowerCase();
  const rows = allRecords_().filter(r =>
    (!f.ps || r['पोलीस ठाणे'] === f.ps) &&
    (!f.kind || r['पत्र प्रकार'] === KINDS[f.kind]) &&
    (!f.result || r['निकाल'] === f.result) &&
    (!f.reportType || r['प्रस्ताव प्रकार'] === f.reportType) &&
    (!f.caseNo || String(r['प्रकरण क्र.']) === String(f.caseNo).trim()) &&
    (!f.year || String(r['वर्ष']) === String(f.year).trim()) &&
    (from === null || (r._date && r._date >= from)) &&
    (to === null || (r._date && r._date <= to)) &&
    (!txt || REG_HEADERS.some(h => String(r[h]).toLowerCase().indexOf(txt) >= 0))
  );
  return rows;
}

/**
 * ठाणेनिहाय सारांश + प्रत्येक प्रकरणाची सद्यस्थिती (शेवटच्या पत्रावरून).
 * प्रकरण = ठाणे + मर्ग/गुन्हा + क्र. + वर्ष
 */
function getSummary_(f) {
  f = f || {};
  const rows = filterRecords_(Object.assign({}, f, { result: '', kind: '' })); // जुने → नवीन
  const cases = {};
  rows.forEach(r => {
    const ps = psCanon_(r['पोलीस ठाणे']);
    const key = [ps, r['प्रकरण प्रकार'], r['प्रकरण क्र.'], r['वर्ष']].join('|');
    const c = cases[key] || (cases[key] = {
      ps: ps, type: r['प्रकरण प्रकार'], no: r['प्रकरण क्र.'] + '/' + r['वर्ष'],
      report: r['प्रस्ताव प्रकार'], person: r['मृतक / आरोपी'], trutiCount: 0, history: []
    });
    if (r['तपास अधिकारी']) c.io = r['तपास अधिकारी'];
    if (r['निकाल'] === 'त्रुटी - परत') c.trutiCount++;
    c.status = r['निकाल'];
    c.report = r['प्रस्ताव प्रकार'] || c.report;
    c.lastDate = r['नोंद दिनांक'];
    c.history.push(r['नोंद दिनांक'] + ': ' + r['निकाल']);
  });

  const byPs = {};
  Object.keys(cases).forEach(k => {
    const c = cases[k];
    const s = byPs[c.ps] || (byPs[c.ps] = {
      ps: c.ps, total: 0, adApproved: 0, adPending: 0, crApproved: 0, crPending: 0,
      chargesheet: 0, finalReport: 0, trutiLetters: 0
    });
    s.total++;
    s.trutiLetters += c.trutiCount;
    const ok = c.status === 'मंजूर' || c.status === 'पूर्ततेसह मंजूर' || c.status === 'अपर पो.अ. कडे शिफारस';
    if (c.type === 'मर्ग') { ok ? s.adApproved++ : s.adPending++; }
    else {
      ok ? s.crApproved++ : s.crPending++;
      if (ok && /दोषारोप/.test(c.report)) s.chargesheet++;
      if (ok && /फायनल|अंतिम/.test(c.report)) s.finalReport++;
    }
  });
  const list = Object.keys(byPs).sort().map(k => byPs[k]);
  const caseList = Object.keys(cases).map(k => cases[k]).reverse();
  return { stations: list, cases: caseList.slice(0, 500) };
}


/**
 * मासिक अहवाल: ym = 'yyyy-MM' (रिकामे = चालू महिना). Google Sheet तयार करून दुवा देतो.
 * पत्रिका 1: ठाणेनिहाय संख्या; पत्रिका 2: त्या महिन्यातील सर्व पत्रांची यादी.
 */
function monthlyReport_(ym) {
  const now = new Date();
  ym = /^\d{4}-\d{2}$/.test(String(ym || '')) ? ym : Utilities.formatDate(now, 'Asia/Kolkata', 'yyyy-MM');
  const y = Number(ym.slice(0, 4)), m = Number(ym.slice(5, 7));
  const last = new Date(y, m, 0).getDate();
  const rows = filterRecords_({ from: ym + '-01', to: ym + '-' + String(last).padStart(2, '0') });
  const by = {};
  rows.forEach(r => {
    const p = r['पोलीस ठाणे'] || '-';
    const o = by[p] || (by[p] = { ps: p, adOk: 0, adTr: 0, crOk: 0, crTr: 0, addl: 0, tot: 0 });
    o.tot++;
    const isAD = r['प्रकरण प्रकार'] === 'मर्ग', k = r['पत्र प्रकार'], res = r['निकाल'];
    if (k === KINDS.DP_ADDLSP) o.addl++;
    else if (res === 'त्रुटी - परत') isAD ? o.adTr++ : o.crTr++;
    else isAD ? o.adOk++ : o.crOk++;
  });
  const list = Object.keys(by).sort().map(k => by[k]);
  const head = ['ठाणे', 'AD मंजूर', 'AD त्रुटी', 'गुन्हे मंजूर', 'गुन्हे त्रुटी', 'अपर पो.अ. कडे', 'एकूण पत्रे'];
  const data = list.map(o => [o.ps, o.adOk, o.adTr, o.crOk, o.crTr, o.addl, o.tot]);
  const sum = [0, 1, 2, 3, 4, 5, 6].map(i => i === 0 ? 'एकूण' : data.reduce((a, r) => a + r[i], 0));
  const ss = SpreadsheetApp.create('Scrutani मासिक अहवाल ' + ym);
  const sh = ss.getSheets()[0].setName('ठाणेनिहाय');
  sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#dbe8d4');
  if (data.length) sh.getRange(2, 1, data.length, head.length).setValues(data);
  sh.getRange(data.length + 2, 1, 1, head.length).setValues([sum]).setFontWeight('bold');
  sh.setFrozenRows(1); sh.setColumnWidth(1, 200);
  const dl = ss.insertSheet('पत्रांची यादी');
  const cols = ['नोंद दिनांक', 'पोलीस ठाणे', 'प्रकरण प्रकार', 'प्रकरण क्र.', 'वर्ष', 'कलम', 'प्रस्ताव प्रकार', 'तपास अधिकारी', 'पत्र प्रकार', 'निकाल', 'त्रुटी संख्या', 'त्रुटी तपशील'];
  dl.getRange(1, 1, 1, cols.length).setValues([cols]).setFontWeight('bold').setBackground('#dbe8d4');
  if (rows.length) dl.getRange(2, 1, rows.length, cols.length).setValues(rows.map(r => cols.map(c => String(r[c] === undefined ? '' : r[c]))));
  dl.setFrozenRows(1);
  try { DriveApp.getFileById(ss.getId()).moveTo(DriveApp.getFolderById(ensureSetup_().rootId)); } catch (e) { }
  return { url: ss.getUrl(), month: ym, total: rows.length, stations: list };
}

// ===== Updater.gs =====
/**
 * आपोआप अपडेट (GitHub शिवाय).
 *
 * नवीन कोड तुमच्या Google Drive मधील "Scrutani_ॲप_अपडेट" फोल्डरमध्ये ठेवला जातो:
 *   version.txt, appsscript.json, Code.gs, Config.gs, ... , Index.html  (सर्व साध्या text फाइल्स)
 * सेटिंग्ज पानावरील "अपडेट तपासा" दाबल्यावर हा कोड:
 *   1) फोल्डरमधील version.txt वाचतो,
 *   2) नवीन असल्यास Apps Script API ने या प्रकल्पाचा कोड बदलतो,
 *   3) नवीन version बनवून चालू Web app deployment त्या version वर नेतो (URL तीच राहते).
 *
 * एकदाच करायचे: https://script.google.com/home/usersettings → "Google Apps Script API" → On.
 */

const UPDATE_FOLDER_NAME = 'Scrutani_ॲप_अपडेट';
const SCRIPT_API = 'https://script.googleapis.com/v1/projects/';

function updateFolder_() {
  const it = DriveApp.getFoldersByName(UPDATE_FOLDER_NAME);
  if (!it.hasNext()) throw new Error('Drive मध्ये "' + UPDATE_FOLDER_NAME + '" फोल्डर सापडला नाही.');
  return it.next();
}

function readUpdateFiles_() {
  const out = {};
  const files = updateFolder_().getFiles();
  while (files.hasNext()) {
    const f = files.next();
    if (f.isTrashed()) continue;
    out[f.getName().replace(/\.txt$/, '')] = f.getBlob().getDataAsString('UTF-8');
  }
  return out;
}

function verNum_(v) {
  return String(v || '0').trim().split('.').map(n => ('000' + (parseInt(n, 10) || 0)).slice(-4)).join('.');
}

/** ॲपमधून: नवीन आवृत्ती आहे का? */
function checkUpdate_() {
  let files;
  try { files = readUpdateFiles_(); } catch (e) { return { current: APP_VERSION, latest: null, available: false, error: e.message }; }
  const latest = String(files['version'] || '').split('\n')[0].trim();
  const notes = String(files['version'] || '').split('\n').slice(1).join('\n').trim();
  return { current: APP_VERSION, latest: latest, notes: notes, available: !!latest && verNum_(latest) > verNum_(APP_VERSION) };
}

function scriptApi_(method, path, body) {
  const res = UrlFetchApp.fetch(SCRIPT_API + ScriptApp.getScriptId() + path, {
    method: method, contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    payload: body ? JSON.stringify(body) : undefined
  });
  const code = res.getResponseCode();
  const txt = res.getContentText();
  if (code >= 300) {
    if (/has not been used|is disabled|SERVICE_DISABLED|User has not enabled/i.test(txt)) {
      throw new Error('Apps Script API बंद आहे. https://script.google.com/home/usersettings येथे "Google Apps Script API" On करा आणि पुन्हा प्रयत्न करा.');
    }
    throw new Error('Apps Script API त्रुटी (' + code + '): ' + txt.slice(0, 300));
  }
  return txt ? JSON.parse(txt) : {};
}

/** ॲपमधून: अपडेट लागू करा */
function applyUpdate_() {
  const info = checkUpdate_();
  if (info.error) throw new Error(info.error);
  if (!info.available) return 'तुमच्याकडे आधीच नवीनतम आवृत्ती (' + APP_VERSION + ') आहे.';
  const files = readUpdateFiles_();

  // सध्याचा कोड (Services मधील Drive सारखी माहिती व इतर फाइल्स जपण्यासाठी)
  const cur = scriptApi_('get', '/content');
  const curFiles = cur.files || [];
  const curManifest = curFiles.find(f => f.name === 'appsscript');

  const list = [];
  Object.keys(files).forEach(n => {
    if (n === 'version') return;
    const m = n.match(/^(.+)\.(gs|html|json)$/);
    if (!m) return;
    const type = m[2] === 'gs' ? 'SERVER_JS' : m[2] === 'html' ? 'HTML' : 'JSON';
    let source = files[n];
    if (type === 'JSON' && m[1] === 'appsscript' && curManifest) {
      // Services मधून जोडलेले (उदा. Drive API) जसेच्या तसे ठेवा
      const nm = JSON.parse(source), om = JSON.parse(curManifest.source);
      if (om.dependencies) nm.dependencies = om.dependencies;
      source = JSON.stringify(nm, null, 2);
    }
    list.push({ name: m[1], type: type, source: source });
  });
  if (!list.some(f => f.name === 'appsscript') || !list.some(f => f.name === 'Index')) {
    throw new Error('अपडेट फोल्डर अपूर्ण आहे (appsscript.json / Index.html नाही).');
  }
  // अपडेटमध्ये नसलेल्या जुन्या फाइल्स (उदा. Claude) तशाच ठेवा
  curFiles.forEach(f => { if (!list.some(x => x.name === f.name || x.name === String(f.name).replace(/(\.gs|\.html)+$/, ''))) list.push({ name: f.name, type: f.type, source: f.source }); });

  scriptApi_('put', '/content', { files: list });
  const ver = scriptApi_('post', '/versions', { description: 'Scrutani ' + info.latest });

  // चालू Web app deployment नवीन version वर
  let moved = 0;
  const url = ScriptApp.getService().getUrl() || '';
  const m = url.match(/\/s\/([^/]+)\/(exec|dev)/);
  const deps = (scriptApi_('get', '/deployments').deployments || []).filter(d => d.deploymentConfig && d.deploymentConfig.versionNumber);
  deps.forEach(d => {
    if (m && m[2] === 'exec' && d.deploymentId !== m[1] && deps.length > 1) return;
    scriptApi_('put', '/deployments/' + d.deploymentId, { deploymentConfig: {
      scriptId: ScriptApp.getScriptId(), versionNumber: ver.versionNumber, manifestFileName: 'appsscript', description: 'Scrutani ' + info.latest } });
    moved++;
  });
  return 'आवृत्ती ' + info.latest + ' लागू झाली' + (moved ? '' : ' (Deploy → Manage deployments मधून नवीन version निवडा)') + '. पान पुन्हा उघडा.';
}



// ===== Learn.gs =====
/**
 * v5.4: मर्ग मंजुरी पत्रातील अधिकाऱ्यांच्या बदलांवरून शिकणे.
 * 1) शब्द / वाक्यांश बदल (जुना → नवीन): दोन वेळा तोच बदल केल्यावर पुढील पत्रांत आपोआप लागू
 *    (किंवा सेटिंगमधून लगेच "लागू" करता येतो / बंद / काढता येतो).
 * 2) अंतिम केलेली शेवटची 3 पत्रे: फोटो वाचताना AI ला लेखनशैलीचा नमुना म्हणून.
 * नोंदी "शिकलेले बदल" पत्रकात (Sheet मध्ये पाहता / बदलता येतात).
 */
const SHEET_LEARN = 'शिकलेले बदल';
const LEARN_HEAD = ['प्रकार', 'जुना मजकूर', 'नवीन मजकूर', 'वेळा', 'स्थिती', 'दिनांक'];
const LEARN_AUTO = 2;

function learnSheet_() {
  const ss = getSpreadsheet_();
  let sh = ss.getSheetByName(SHEET_LEARN);
  if (!sh) { sh = ss.insertSheet(SHEET_LEARN); sh.getRange(1, 1, 1, LEARN_HEAD.length).setValues([LEARN_HEAD]).setFontWeight('bold'); sh.setFrozenRows(1); sh.setColumnWidth(2, 320); sh.setColumnWidth(3, 320); }
  return sh;
}
function learnRows_() {
  const hit = cget_('learn'); if (hit) return hit;
  const sh = getSpreadsheet_().getSheetByName(SHEET_LEARN);
  const out = [];
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, LEARN_HEAD.length).getValues().forEach((v, i) => {
    out.push({ row: i + 2, type: String(v[0]), old: String(v[1]), neu: String(v[2]), n: Number(v[3]) || 0, st: String(v[4] || ''), date: v[5] instanceof Date ? todayStr_(v[5]) : String(v[5] || '') });
  });
  cput_('learn', out, 600);
  return out;
}
const learnOn_ = x => x.type === 'बदल' && x.st !== 'बंद' && (x.st === 'लागू' || x.n >= LEARN_AUTO);
function learnActive_() {
  try { return learnRows_().filter(learnOn_).map(x => [x.old, x.neu]); } catch (e) { return []; }
}
function learnList_() {
  return learnRows_().filter(x => x.type === 'बदल').map(x => ({ row: x.row, old: x.old, neu: x.neu, n: x.n, st: x.st, on: learnOn_(x), date: x.date }))
    .sort((a, b) => (b.on - a.on) || (b.n - a.n));
}
function learnClean_(v, n) { return String(v || '').replace(/\s+/g, ' ').trim().slice(0, n || 300); }

/** p = { subs: [[जुना, नवीन], …], body: अंतिम पत्राचा मजकूर } */
function learnEdit_(p) {
  p = p || {};
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    cdel_('learn'); const sh = learnSheet_(), rows = learnRows_(), today = todayStr_();
    (p.subs || []).slice(0, 40).forEach(x => {
      const o = learnClean_(x && x[0]), nw = learnClean_(x && x[1]);
      if (!o || o === nw || o.length > 250) return;
      const hit = rows.find(r => r.type === 'बदल' && r.old === o && r.neu === nw);
      if (hit) { hit.n++; sh.getRange(hit.row, 4).setValue(hit.n); sh.getRange(hit.row, 6).setValue(today); }
      else {
        // उलटा बदल (नवीन → जुना) आधी शिकला असेल तर तो चुकीचा ठरतो: बंद करतो
        const rev = rows.find(r => r.type === 'बदल' && r.old === nw && r.neu === o && r.st !== 'बंद');
        if (rev) { rev.st = 'बंद'; sh.getRange(rev.row, 5).setValue('बंद'); }
        sh.appendRow(['बदल', o, nw, 1, '', today]); rows.push({ row: sh.getLastRow(), type: 'बदल', old: o, neu: nw, n: 1, st: '', date: today });
      }
    });
    const body = String(p.body || '').replace(/[ \t]+/g, ' ').trim();
    if (body.length > 200) {
      sh.appendRow(['नमुना पत्र', '', body.slice(0, 6000), 1, '', today]);
      // शेवटची 3 नमुना पत्रेच ठेवतो
      const ex = learnSheet_().getRange(2, 1, Math.max(1, sh.getLastRow() - 1), 1).getValues().map((v, i) => v[0] === 'नमुना पत्र' ? i + 2 : 0).filter(Boolean);
      ex.slice(0, Math.max(0, ex.length - 3)).reverse().forEach(rw => sh.deleteRow(rw));
    }
    cdel_('learn');
    return { learn: learnActive_() };
  } finally { lock.releaseLock(); }
}
/** स्थिती बदल: 'लागू' / 'बंद' / '' (आपोआप) / 'काढा' */
function learnSet_(row, st) {
  row = Number(row); const sh = learnSheet_();
  if (!(row >= 2 && row <= sh.getLastRow()) || sh.getRange(row, 1).getValue() !== 'बदल') throw new Error('नोंद सापडली नाही. पुन्हा उघडा.');
  if (st === 'काढा') sh.deleteRow(row); else sh.getRange(row, 5).setValue(['लागू', 'बंद'].indexOf(st) >= 0 ? st : '');
  cdel_('learn');
  return { list: learnList_(), learn: learnActive_() };
}
/** AI साठी: अधिकाऱ्यांनी अंतिम केलेल्या मंजुरी पत्रांचे नमुने (फक्त शैली) */
function learnExamplesText_() {
  try {
    const ex = learnRows_().filter(x => x.type === 'नमुना पत्र' && x.neu).slice(-3).map(x => x.neu.slice(0, 2500));
    if (!ex.length) return '';
    return '\n\nअधिकाऱ्यांनी स्वतः दुरुस्त करून अंतिम केलेल्या मर्ग मंजुरी पत्रांचे नमुने खाली आहेत. hak, pancha, sum, pm, pend, concl, sadar लिहिताना ' +
      'यांतील शब्दरचना, वाक्यरचना व शैलीप्रमाणे लिहा. यांतील नावे, दिनांक किंवा कोणतीही तथ्ये वापरू नका; तथ्ये फक्त दिलेल्या फोटोमधूनच घ्या.\n' +
      ex.map((t, i) => '--- नमुना ' + (i + 1) + ' ---\n' + t).join('\n');
  } catch (e) { return ''; }
}
