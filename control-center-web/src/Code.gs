// =============================================================================
// PYTHON JOURNEY 2026 — SINGLE CONTROL CENTER (GOOGLE APPS SCRIPT BACKEND)
// Triển khai tại: https://script.google.com/home
// =============================================================================

// 1. Dán Folder ID thư mục "python-journey-main" (hoặc thư mục "weeks") trên Google Drive
//    (Hoặc đặt biến ROOT_FOLDER_ID trong Project Settings > Script Properties)
const ROOT_FOLDER_ID = 'DAN_FOLDER_ID_CUA_BAN_VAO_DAY';

// 2. Liên kết GitHub Repository chính thức của dự án
const GITHUB_REPO_URL = 'https://github.com/BariOxit1999/du-an-python-2026';

// 3. Tên file Google Sheets báo cáo tự động & Database thống nhất (1 file duy nhất)
const REPORT_SHEET_TITLE = 'Python_Journey_Control_Center_Report';
const APP_DB_SHEET_TITLE = 'Python_Journey_App_DB';

// 4. Cấu hình phiên Admin (ưu tiên đọc ADMIN_PASSWORD / ADMIN_USERNAME từ Script Properties)
const DEFAULT_ADMIN_USERNAME = 'admin';
const DEFAULT_ADMIN_PASSWORD = 'python2026';
const ADMIN_SESSION_TTL_SEC = 6 * 60 * 60; // 6 giờ (21.600 giây)
const ADMIN_CACHE_PREFIX = 'PYJ_ADMIN_SESSION_';
const ADMIN_FAIL_KEY = 'PYJ_ADMIN_LOGIN_FAILS';
const ADMIN_LOCK_KEY = 'PYJ_ADMIN_LOCK_UNTIL';
const ADMIN_MAX_FAILS = 5;
const ADMIN_LOCK_SEC = 5 * 60; // Khóa 5 phút nếu sai 5 lần liên tiếp

// 5. Cấu hình Google AI Studio (đọc GEMINI_API_KEY từ Script Properties — KHÔNG dán key vào code)
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const ALLOWED_GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-2.5-pro',
  'gemini-2.0-flash'
];

const WEEK_CATALOG = {
  '01': { phase: 'Giai đoạn 1 · Nền tảng', title: 'Hello Python & Môi trường', flow: 'Exercises → ASCII Card → AutoGrade 5/5 PASS', status: 'Hoàn thành', note: 'AutoGrade 5/5 · Reference checks & Pytest PASS.' },
  '02': { phase: 'Giai đoạn 1 · Nền tảng', title: 'Variables · Types · I/O', flow: 'Exercises → Practice → Pytest PASS', status: 'Hoàn thành', note: 'Core 10/10 · Practice 3/3 · Bộ test data-driven.' },
  '03': { phase: 'Giai đoạn 1 · Nền tảng', title: 'Conditionals · Boolean · Guard', flow: 'Exercises → Practice → Pytest 37/37 PASS', status: 'Hoàn thành', note: 'Core 33/33 · Practice 3/3 · Decision Ticket.' },
  '04': { phase: 'Giai đoạn 1 · Nền tảng', title: 'Strings · Text · Regex Mini-lab', flow: 'Exercises → Practice → Pytest 16/16 PASS', status: 'Hoàn thành', note: 'Core 12/12 · Practice 3/3 · Text Analyzer.' },
  '05': { phase: 'Giai đoạn 2 · Cấu trúc dữ liệu', title: 'Lists & Tuples', flow: 'CRUD → Slice/Alias → Unpacking PASS', status: 'Hoàn thành', note: 'Practice 3/3 PASS · Solution checks PASS.' },
  '06': { phase: 'Giai đoạn 2 · Cấu trúc dữ liệu', title: 'Loops (for · while)', flow: 'Range/Zip → Countdown → Comprehension PASS', status: 'Hoàn thành', note: 'Practice 3/3 PASS · Solution checks PASS.' },
  '07': { phase: 'Giai đoạn 2 · Cấu trúc dữ liệu', title: 'Functions & Decomposition', flow: 'Return → Params → Scope → Toolkit PASS', status: 'Hoàn thành', note: 'Practice 4/4 PASS · Personal Utility Toolkit.' },
  '08': { phase: 'Giai đoạn 2 · Cấu trúc dữ liệu', title: 'Dictionaries & Sets', flow: 'Freq → Nested → Set Ops → Decision PASS', status: 'Hoàn thành', note: 'Practice 4/4 PASS · Decision Dashboard.' },
  '09': { phase: 'Giai đoạn 2 · Cấu trúc dữ liệu', title: 'Midterm Project (2 Tracks)', flow: 'Student Manager + VuaCoc Bot V1 → PASS', status: 'Hoàn thành', note: 'Reference & Catalog (20 nguồn / 10 tiêu chí) PASS.' },
  '10': { phase: 'Giai đoạn 3 · Dữ liệu & Hệ thống', title: 'Files I/O (TXT · CSV · JSON)', flow: 'Pathlib → DictWriter → Replay Schema PASS', status: 'Hoàn thành', note: 'Practice 3/3 PASS · Solution checks PASS.' },
  '11': { phase: 'Giai đoạn 3 · Dữ liệu & Hệ thống', title: 'Exceptions & Debugging', flow: 'Try/Except → Else/Finally → Arena Pytest PASS', status: 'Hoàn thành', note: 'Practice 4/4 PASS · Local Arena & Replay Pytest PASS.' },
  '12': { phase: 'Giai đoạn 3 · Dữ liệu & Hệ thống', title: 'Testing with Pytest', flow: 'Starter 4/4 Mutants → Multi-file 6/6 Faults PASS', status: 'Hoàn thành', note: 'Student self-check PASS · Reference tests PASS.' },
  '13': { phase: 'Giai đoạn 4 · Kiến trúc & OOP', title: 'Modules · CLI · Offline HTTP', flow: 'Core → Adapter → CLI → Ticket Desk PASS', status: 'Hoàn thành', note: 'Guided labs 4/4 PASS · Ticket Desk offline PASS.' },
  '14': { phase: 'Giai đoạn 4 · Kiến trúc & OOP', title: 'OOP Essentials & Composition', flow: 'Classes → Composition → Inheritance → Bot Pytest PASS', status: 'Hoàn thành', note: 'Student checks PASS · Reference & test_bot.py PASS.' },
  '15': { phase: 'Giai đoạn 4 · Kiến trúc & OOP', title: 'Capstone Project', flow: 'Tổng hợp → Kiểm thử → Bàn giao', status: 'Kế tiếp', note: 'Giai đoạn dự án cuối khóa.' }
};

// =============================================================================
// ENTRYPOINT WEB APP
// =============================================================================
function doGet(e) {
  const params = (e && e.parameter) || {};
  if (String(params.format || '').toLowerCase() === 'json') {
    return ContentService.createTextOutput(JSON.stringify(getControlCenterData(), null, 2))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Python Journey — Single Control Center')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// =============================================================================
// TIỆN ÍCH GOOGLE DRIVE & SCRIPT PROPERTIES
// =============================================================================
function _getScriptProp_(key, fallbackVal) {
  try {
    const val = PropertiesService.getScriptProperties().getProperty(key);
    if (val !== null && String(val).trim() !== '') {
      return String(val).trim();
    }
  } catch (err) {
    // Bỏ qua nếu không đọc được Script Properties
  }
  return fallbackVal || '';
}

function _getRootFolderId_() {
  if (ROOT_FOLDER_ID && ROOT_FOLDER_ID !== 'DAN_FOLDER_ID_CUA_BAN_VAO_DAY') {
    return String(ROOT_FOLDER_ID).trim();
  }
  const fromProp = _getScriptProp_('ROOT_FOLDER_ID', '');
  if (fromProp && fromProp !== 'DAN_FOLDER_ID_CUA_BAN_VAO_DAY') {
    return fromProp;
  }
  throw new Error('Bạn chưa dán ROOT_FOLDER_ID vào dòng đầu file Code.gs (hoặc trong Script Properties).');
}

function _getWeeksRoot_() {
  const rootId = _getRootFolderId_();
  const root = DriveApp.getFolderById(rootId);
  const subs = root.getFoldersByName('weeks');
  return subs.hasNext() ? subs.next() : root;
}

function _findWeekFolder_(weekNum) {
  const pad = String(weekNum || '').padStart(2, '0');
  const weeksRoot = _getWeeksRoot_();
  const iter = weeksRoot.getFolders();
  while (iter.hasNext()) {
    const f = iter.next();
    if (new RegExp('^week-' + pad + '\\b', 'i').test(f.getName()) || f.getName().toLowerCase().startsWith('week-' + pad)) {
      return f;
    }
  }
  throw new Error('Không tìm thấy thư mục week-' + pad + ' trên Google Drive.');
}

function getControlCenterData() {
  const rootId = _getRootFolderId_();
  const root = DriveApp.getFolderById(rootId);
  let weeksRoot = root;
  let rootReadmeUrl = '';
  let rootProgressUrl = '';
  let totalRootSubfolders = 0;

  const rootFolders = root.getFolders();
  while (rootFolders.hasNext()) {
    const sub = rootFolders.next();
    totalRootSubfolders++;
    if (sub.getName().toLowerCase() === 'weeks') {
      weeksRoot = sub;
    }
  }

  const rootFiles = root.getFiles();
  while (rootFiles.hasNext()) {
    const f = rootFiles.next();
    const n = f.getName().toLowerCase();
    if (n === 'readme.md') rootReadmeUrl = f.getUrl();
    if (n === 'progress.md') rootProgressUrl = f.getUrl();
  }

  const weeks = [];
  const wIter = weeksRoot.getFolders();
  while (wIter.hasNext()) {
    const folder = wIter.next();
    const folderName = folder.getName();
    const match = folderName.match(/^week-(\d{2})/i);
    if (!match) continue;

    const num = match[1];
    const meta = WEEK_CATALOG[num] || {
      phase: 'Khác',
      title: folderName,
      flow: 'Exercises → Checks',
      status: 'Đang theo dõi',
      note: 'Thư mục đồng bộ tự động từ Google Drive.'
    };

    const links = {
      folder: folder.getUrl(),
      readme: '',
      exercises: '',
      practice: '',
      checks: '',
      miniProject: ''
    };

    const files = folder.getFiles();
    while (files.hasNext()) {
      const f = files.next();
      if (f.getName().toLowerCase() === 'readme.md') {
        links.readme = f.getUrl();
        break;
      }
    }

    const subNames = [];
    const subs = folder.getFolders();
    while (subs.hasNext()) {
      const s = subs.next();
      const sn = s.getName().toLowerCase();
      subNames.push(s.getName());
      if (sn === 'exercises' || sn === 'starter') links.exercises = s.getUrl();
      if (sn === 'practice') links.practice = s.getUrl();
      if (sn === 'mini-project') links.miniProject = s.getUrl();
      if (sn === 'checks' || sn === 'assessment' || sn === 'learner_tests') {
        if (!links.checks || sn === 'checks') links.checks = s.getUrl();
      }
    }

    weeks.push({
      num: num,
      folderName: folderName,
      phase: meta.phase,
      title: meta.title,
      flow: meta.flow,
      status: meta.status,
      note: meta.note,
      subfoldersCount: subNames.length,
      subfolders: subNames.sort(),
      updatedAt: Utilities.formatDate(folder.getLastUpdated(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm'),
      links: links
    });
  }

  weeks.sort(function (a, b) { return a.num.localeCompare(b.num); });
  const doneCount = weeks.filter(function (w) { return w.status === 'Hoàn thành'; }).length;

  return {
    rootName: root.getName(),
    rootUrl: root.getUrl(),
    weeksRootUrl: weeksRoot.getUrl(),
    rootReadmeUrl: rootReadmeUrl,
    rootProgressUrl: rootProgressUrl,
    githubUrl: GITHUB_REPO_URL,
    totalRootSubfolders: totalRootSubfolders,
    doneCount: doneCount,
    totalWeeks: weeks.length,
    checkedAt: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm'),
    geminiConfigured: Boolean(_getGeminiApiKey_()),
    geminiModel: GEMINI_MODEL,
    contactConfigured: Boolean(_getContactRecipient_()),
    weeks: weeks
  };
}

// =============================================================================
// ĐỢT 5: PHÂN QUYỀN ADMIN (TOKEN SHA-256 + CACHESERVICE 6 GIỜ)
// =============================================================================
function _sha256Hex_(rawText) {
  const bytes = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    String(rawText || ''),
    Utilities.Charset.UTF_8
  );
  return bytes.map(function (b) {
    const unsigned = b < 0 ? b + 256 : b;
    return ('0' + unsigned.toString(16)).slice(-2);
  }).join('');
}

function _getAdminCredentials_() {
  const username = _getScriptProp_('ADMIN_USERNAME', DEFAULT_ADMIN_USERNAME);
  const password = _getScriptProp_('ADMIN_PASSWORD', DEFAULT_ADMIN_PASSWORD);
  return { username: username, password: password };
}

function verifyAdminLogin(username, password) {
  const cache = CacheService.getScriptCache();
  const lockUntilRaw = cache.get(ADMIN_LOCK_KEY);
  if (lockUntilRaw) {
    const lockUntilMs = parseInt(lockUntilRaw, 10) || 0;
    const remainSec = Math.ceil((lockUntilMs - Date.now()) / 1000);
    if (remainSec > 0) {
      return {
        ok: false,
        locked: true,
        retryAfterSec: remainSec,
        message: 'Đăng nhập Admin tạm khóa do sai quá ' + ADMIN_MAX_FAILS + ' lần. Vui lòng thử lại sau ' + remainSec + ' giây.'
      };
    }
  }

  const inputUser = String(username || '').trim();
  const inputPass = String(password || '');
  const creds = _getAdminCredentials_();

  if (!inputUser || !inputPass) {
    return { ok: false, message: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu Admin.' };
  }

  if (inputUser.toLowerCase() !== creds.username.toLowerCase() || inputPass !== creds.password) {
    const fails = (parseInt(cache.get(ADMIN_FAIL_KEY), 10) || 0) + 1;
    if (fails >= ADMIN_MAX_FAILS) {
      const untilMs = Date.now() + ADMIN_LOCK_SEC * 1000;
      cache.put(ADMIN_LOCK_KEY, String(untilMs), ADMIN_LOCK_SEC);
      cache.remove(ADMIN_FAIL_KEY);
      _writeAuditLog_('ADMIN_LOCKED', inputUser, 'Khóa đăng nhập 5 phút sau ' + fails + ' lần sai liên tiếp');
      return {
        ok: false,
        locked: true,
        retryAfterSec: ADMIN_LOCK_SEC,
        message: 'Bạn đã nhập sai ' + ADMIN_MAX_FAILS + ' lần liên tiếp! Tạm khóa đăng nhập trong ' + ADMIN_LOCK_SEC + ' giây.'
      };
    }
    cache.put(ADMIN_FAIL_KEY, String(fails), ADMIN_LOCK_SEC);
    _writeAuditLog_('ADMIN_LOGIN_FAIL', inputUser, 'Sai mật khẩu (lần ' + fails + '/' + ADMIN_MAX_FAILS + ')');
    return {
      ok: false,
      attemptsLeft: ADMIN_MAX_FAILS - fails,
      message: 'Sai tài khoản hoặc mật khẩu Admin (còn ' + (ADMIN_MAX_FAILS - fails) + ' lần thử trước khi khóa 5 phút).'
    };
  }

  cache.remove(ADMIN_FAIL_KEY);
  cache.remove(ADMIN_LOCK_KEY);

  const seed = [
    creds.username,
    String(Date.now()),
    Utilities.getUuid(),
    String(Math.random())
  ].join('|');
  const token = _sha256Hex_(seed);

  const now = new Date();
  const expiresAt = new Date(now.getTime() + ADMIN_SESSION_TTL_SEC * 1000);
  const sessionObj = {
    user: creds.username,
    createdAt: Utilities.formatDate(now, 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm'),
    expiresAt: Utilities.formatDate(expiresAt, 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm')
  };

  cache.put(
    ADMIN_CACHE_PREFIX + token,
    JSON.stringify(sessionObj),
    ADMIN_SESSION_TTL_SEC
  );
  _writeAuditLog_('ADMIN_LOGIN', creds.username, 'Đăng nhập Admin thành công (hiệu lực 6 giờ)');

  return {
    ok: true,
    authenticated: true,
    token: token,
    user: sessionObj.user,
    createdAt: sessionObj.createdAt,
    expiresAt: sessionObj.expiresAt,
    expiresInSec: ADMIN_SESSION_TTL_SEC,
    message: 'Đăng nhập Admin thành công (phiên có hiệu lực 6 giờ).'
  };
}

function checkAdminSession(adminToken) {
  const cleanToken = String(adminToken || '').trim();
  if (!cleanToken || !/^[a-f0-9]{64}$/i.test(cleanToken)) {
    return { ok: false, authenticated: false };
  }
  const raw = CacheService.getScriptCache().get(ADMIN_CACHE_PREFIX + cleanToken);
  if (!raw) {
    return { ok: false, authenticated: false };
  }
  try {
    const info = JSON.parse(raw);
    return {
      ok: true,
      authenticated: true,
      user: info.user || DEFAULT_ADMIN_USERNAME,
      createdAt: info.createdAt || '',
      expiresAt: info.expiresAt || ''
    };
  } catch (err) {
    return { ok: false, authenticated: false };
  }
}

function logoutAdmin(adminToken) {
  const cleanToken = String(adminToken || '').trim();
  if (cleanToken) {
    CacheService.getScriptCache().remove(ADMIN_CACHE_PREFIX + cleanToken);
  }
  return { ok: true, authenticated: false, message: 'Đã đăng xuất phiên Admin.' };
}

function requireAdmin_(adminToken) {
  const check = checkAdminSession(adminToken);
  if (!check || !check.authenticated) {
    throw new Error('ADMIN_AUTH_REQUIRED: Bạn cần đăng nhập quyền Admin để thực hiện thao tác này.');
  }
  return check;
}

// =============================================================================
// ĐỢT 3: API ĐỌC & LƯU FILE CODE TRỰC TIẾP LÊN GOOGLE DRIVE
// =============================================================================
function listWeekCodeFiles(weekNum) {
  const weekFolder = _findWeekFolder_(weekNum);
  const allowedExt = /\.(py|html|htm|css|js|md|json|txt)$/i;
  const results = [];

  function scan(folder, relPrefix, depth) {
    if (depth > 2) return;
    const files = folder.getFiles();
    while (files.hasNext()) {
      const f = files.next();
      const name = f.getName();
      if (!allowedExt.test(name)) continue;
      results.push({
        id: f.getId(),
        name: name,
        folder: relPrefix || '(gốc tuần)',
        url: f.getUrl(),
        updatedAt: Utilities.formatDate(f.getLastUpdated(), 'Asia/Ho_Chi_Minh', 'dd/MM HH:mm')
      });
    }
    const subs = folder.getFolders();
    while (subs.hasNext()) {
      const s = subs.next();
      const sn = s.getName();
      if (/^(__pycache__|\.pytest_cache|solutions|examples|html)$/i.test(sn)) continue;
      scan(s, relPrefix ? relPrefix + '/' + sn : sn, depth + 1);
    }
  }

  scan(weekFolder, '', 0);
  results.sort(function (a, b) {
    return (a.folder + '/' + a.name).localeCompare(b.folder + '/' + b.name);
  });
  return results;
}

function readDriveFileContent(fileId) {
  if (!fileId) throw new Error('Thiếu fileId.');
  const file = DriveApp.getFileById(fileId);
  return {
    id: file.getId(),
    name: file.getName(),
    url: file.getUrl(),
    content: file.getBlob().getDataAsString('UTF-8')
  };
}

function getWeekDocs(weekNum) {
  const pad = String(weekNum || '01').padStart(2, '0');
  const weekFolder = _findWeekFolder_(pad);
  const files = [];
  let readme = null;
  let notes = null;

  function scanDocs(folder, relPrefix, depth) {
    if (depth > 1) return;
    const it = folder.getFiles();
    while (it.hasNext()) {
      const f = it.next();
      const name = f.getName();
      const lower = name.toLowerCase();
      const isMd = /\.md$/i.test(name);
      const isPdf = /\.pdf$/i.test(name);
      if (!isMd && !isPdf) continue;
      const id = f.getId();
      const item = {
        id: id,
        name: name,
        ext: isPdf ? 'pdf' : 'md',
        folder: relPrefix || '(gốc tuần)',
        url: f.getUrl(),
        previewUrl: isPdf ? ('https://drive.google.com/file/d/' + id + '/preview') : ''
      };
      files.push(item);
      if (!relPrefix && lower === 'readme.md' && !readme) {
        readme = {
          id: id,
          name: name,
          url: f.getUrl(),
          content: f.getBlob().getDataAsString('UTF-8').slice(0, 60000)
        };
      }
      if (!relPrefix && lower === 'notes.md' && !notes) {
        notes = {
          id: id,
          name: name,
          url: f.getUrl(),
          content: f.getBlob().getDataAsString('UTF-8').slice(0, 60000)
        };
      }
    }
    const subs = folder.getFolders();
    while (subs.hasNext()) {
      const s = subs.next();
      if (/^(__pycache__|\.pytest_cache|solutions)$/i.test(s.getName())) continue;
      scanDocs(s, relPrefix ? relPrefix + '/' + s.getName() : s.getName(), depth + 1);
    }
  }

  scanDocs(weekFolder, '', 0);
  files.sort(function (a, b) {
    return (a.folder + '/' + a.name).localeCompare(b.folder + '/' + b.name);
  });

  return {
    ok: true,
    weekNum: pad,
    folderName: weekFolder.getName(),
    folderUrl: weekFolder.getUrl(),
    readme: readme,
    notes: notes,
    files: files
  };
}

function saveCodeToDrive(weekNum, subFolderName, fileName, content, adminToken) {
  requireAdmin_(adminToken);

  const cleanName = String(fileName || '').trim().replace(/[\\/:*?"<>|]/g, '');
  if (!cleanName) throw new Error('Tên file không được để trống.');

  const weekFolder = _findWeekFolder_(weekNum);
  let targetFolder = weekFolder;
  const subClean = String(subFolderName || '').trim();

  if (subClean && subClean !== '(gốc tuần)') {
    const parts = subClean.split('/').filter(Boolean);
    for (let i = 0; i < parts.length; i++) {
      const it = targetFolder.getFoldersByName(parts[i]);
      targetFolder = it.hasNext() ? it.next() : targetFolder.createFolder(parts[i]);
    }
  }

  const existing = targetFolder.getFilesByName(cleanName);
  let file;
  let action = 'created';
  if (existing.hasNext()) {
    file = existing.next();
    file.setContent(String(content || ''));
    action = 'updated';
  } else {
    file = targetFolder.createFile(cleanName, String(content || ''), MimeType.PLAIN_TEXT);
  }
  _writeAuditLog_('SAVE_CODE', 'admin', 'Week ' + String(weekNum).padStart(2, '0') + '/' + (subClean || '(gốc)') + '/' + cleanName + ' (' + action + ')');

  return {
    ok: true,
    action: action,
    id: file.getId(),
    name: file.getName(),
    folder: subClean || '(gốc tuần)',
    url: file.getUrl()
  };
}

// =============================================================================
// ĐỢT 4: XUẤT BÁO CÁO GOOGLE SHEETS TỰ ĐỘNG (KHÓA QUYỀN ADMIN)
// =============================================================================
function exportGoogleSheetsReport(adminToken) {
  requireAdmin_(adminToken);

  const data = getControlCenterData();

  let ss = null;
  const existing = DriveApp.getFilesByName(REPORT_SHEET_TITLE);
  while (existing.hasNext()) {
    const f = existing.next();
    if (f.getMimeType() === MimeType.GOOGLE_SHEETS && !f.isTrashed()) {
      ss = SpreadsheetApp.open(f);
      break;
    }
  }
  if (!ss) {
    ss = SpreadsheetApp.create(REPORT_SHEET_TITLE);
  }

  // Sheet 1: Tong_Hop_15_Tuan
  let sheet = ss.getSheetByName('Tong_Hop_15_Tuan');
  if (!sheet) {
    sheet = ss.getActiveSheet();
    sheet.setName('Tong_Hop_15_Tuan');
  }
  sheet.clear();

  sheet.getRange('A1:H1').merge().setValue('BÁO CÁO TỔNG HỢP TIẾN ĐỘ PYTHON JOURNEY 2026 — SINGLE CONTROL CENTER');
  sheet.getRange('A1').setFontSize(13).setFontWeight('bold').setBackground('#12314d').setFontColor('#ffffff').setHorizontalAlignment('center');

  sheet.getRange('A2:H2').merge().setValue(
    'Kho nguồn: ' + data.rootName + ' | Cập nhật lúc: ' + data.checkedAt + ' | Hoàn thành: ' + data.doneCount + '/' + data.totalWeeks + ' tuần'
  );
  sheet.getRange('A2').setFontSize(10).setFontStyle('italic').setBackground('#eff6ff').setHorizontalAlignment('center');

  const headers = ['Tuần', 'Giai đoạn', 'Chủ đề', 'Trạng thái', 'Quy trình / Flow', 'Ghi chú kiểm chứng', 'Cập nhật Drive', 'Link Drive'];
  sheet.getRange(4, 1, 1, headers.length).setValues([headers])
    .setFontWeight('bold')
    .setBackground('#1e293b')
    .setFontColor('#ffffff')
    .setHorizontalAlignment('center');

  const rows = data.weeks.map(function (w) {
    return [
      'Week ' + w.num,
      w.phase,
      w.title,
      w.status,
      w.flow,
      w.note,
      w.updatedAt,
      w.links.folder
    ];
  });

  if (rows.length > 0) {
    sheet.getRange(5, 1, rows.length, headers.length).setValues(rows);
    sheet.getRange(5, 1, rows.length, 1).setHorizontalAlignment('center').setFontWeight('bold');
    sheet.getRange(5, 4, rows.length, 1).setHorizontalAlignment('center');
    sheet.getRange(5, 7, rows.length, 1).setHorizontalAlignment('center');

    for (let i = 0; i < rows.length; i++) {
      const cell = sheet.getRange(5 + i, 4);
      if (rows[i][3] === 'Hoàn thành') {
        cell.setBackground('#dcfce7').setFontColor('#15803d').setFontWeight('bold');
      } else {
        cell.setBackground('#f1f5f9').setFontColor('#475569');
      }
    }

    const sumRow = 5 + rows.length + 1;
    sheet.getRange(sumRow, 1).setValue('TỔNG KẾT').setFontWeight('bold');
    sheet.getRange(sumRow, 3).setFormula('="Tổng số tuần: " & COUNTA(A5:A' + (4 + rows.length) + ')').setFontWeight('bold');
    sheet.getRange(sumRow, 4).setFormula('=COUNTIF(D5:D' + (4 + rows.length) + ',"Hoàn thành") & "/" & COUNTA(A5:A' + (4 + rows.length) + ') & " xong"').setFontWeight('bold').setBackground('#fef3c7');
  }

  sheet.setFrozenRows(4);
  sheet.autoResizeColumns(1, headers.length);

  // Sheet 2: Thong_Ke_Giai_Doan
  let phaseSheet = ss.getSheetByName('Thong_Ke_Giai_Doan');
  if (!phaseSheet) {
    phaseSheet = ss.insertSheet('Thong_Ke_Giai_Doan');
  }
  phaseSheet.clear();

  phaseSheet.getRange('A1:F1').merge().setValue('THỐNG KÊ TIẾN ĐỘ THEO 4 GIAI ĐOẠN — PYTHON JOURNEY 2026');
  phaseSheet.getRange('A1').setFontSize(12).setFontWeight('bold').setBackground('#12314d').setFontColor('#ffffff').setHorizontalAlignment('center');

  const phaseHeaders = ['Giai đoạn', 'Tổng số tuần', 'Đã hoàn thành', 'Còn lại', 'Tỷ lệ (%)', 'Đánh giá'];
  phaseSheet.getRange(3, 1, 1, phaseHeaders.length).setValues([phaseHeaders])
    .setFontWeight('bold')
    .setBackground('#1e293b')
    .setFontColor('#ffffff')
    .setHorizontalAlignment('center');

  const phaseKeys = [
    'Giai đoạn 1 · Nền tảng',
    'Giai đoạn 2 · Cấu trúc dữ liệu',
    'Giai đoạn 3 · Dữ liệu & Hệ thống',
    'Giai đoạn 4 · Kiến trúc & OOP'
  ];

  const phaseRows = phaseKeys.map(function (pName) {
    const matched = data.weeks.filter(function (w) { return w.phase === pName; });
    const done = matched.filter(function (w) { return w.status === 'Hoàn thành'; }).length;
    const total = matched.length;
    const remain = Math.max(0, total - done);
    const pct = total ? Math.round((done / total) * 100) : 0;
    const rating = total > 0 && done === total ? 'Hoàn tất 100%' : (done > 0 ? 'Đang hoàn thiện' : 'Chưa bắt đầu');
    return [pName, total, done, remain, pct + '%', rating];
  });

  if (phaseRows.length > 0) {
    phaseSheet.getRange(4, 1, phaseRows.length, phaseHeaders.length).setValues(phaseRows);
    phaseSheet.getRange(4, 2, phaseRows.length, 4).setHorizontalAlignment('center');
    const totalRowIdx = 4 + phaseRows.length;
    const totalPct = data.totalWeeks ? Math.round((data.doneCount / data.totalWeeks) * 100) : 0;
    phaseSheet.getRange(totalRowIdx, 1, 1, 6).setValues([[
      'TỔNG CỘNG TOÀN KHÓA',
      data.totalWeeks,
      data.doneCount,
      Math.max(0, data.totalWeeks - data.doneCount),
      totalPct + '%',
      data.doneCount + '/' + data.totalWeeks + ' tuần xong'
    ]]).setFontWeight('bold').setBackground('#fef3c7');
    phaseSheet.getRange(totalRowIdx, 2, 1, 4).setHorizontalAlignment('center');
  }

  phaseSheet.setFrozenRows(3);
  phaseSheet.autoResizeColumns(1, phaseHeaders.length);
  _writeAuditLog_('EXPORT_SHEETS', 'admin', 'Xuất báo cáo Google Sheets (' + rows.length + ' tuần)');

  return {
    ok: true,
    name: REPORT_SHEET_TITLE,
    url: ss.getUrl(),
    updatedAt: data.checkedAt,
    count: rows.length
  };
}

// =============================================================================
// ĐỢT 5: GỬI EMAIL LIÊN HỆ QUA GMAIL (MailApp.sendEmail)
// =============================================================================
function _getContactRecipient_() {
  const custom = _getScriptProp_('CONTACT_EMAIL', '');
  if (custom) return custom;
  try {
    return Session.getEffectiveUser().getEmail() || '';
  } catch (err) {
    return '';
  }
}

function _maskEmail_(email) {
  const parts = String(email || '').split('@');
  if (parts.length !== 2) return '***';
  const name = parts[0];
  const prefix = name.length <= 2 ? name.charAt(0) : name.slice(0, 2);
  return prefix + '***@' + parts[1];
}

function _escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sendContactEmail(payload) {
  const data = payload || {};
  const name = String(data.name || '').trim();
  const senderEmail = String(data.email || '').trim();
  const weekRef = String(data.weekRef || 'Chung').trim();
  const subjectRaw = String(data.subject || '').trim();
  const message = String(data.message || '').trim();

  if (!name) throw new Error('Vui lòng nhập họ tên người gửi.');
  if (!message || message.length < 5) throw new Error('Vui lòng nhập nội dung tin nhắn (tối thiểu 5 ký tự).');
  if (message.length > 4000) throw new Error('Nội dung quá dài (tối đa 4.000 ký tự).');
  if (senderEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
    throw new Error('Địa chỉ email phản hồi chưa đúng định dạng.');
  }

  const recipient = _getContactRecipient_();
  if (!recipient) {
    throw new Error('Chưa xác định email nhận. Hãy đặt biến CONTACT_EMAIL trong Project Settings > Script Properties.');
  }

  const sentAt = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');
  const finalSubject = '[Python Journey 2026] ' + (subjectRaw || ('Liên hệ từ ' + name)) + (weekRef && weekRef !== 'Chung' ? ' (' + weekRef + ')' : '');

  const plainBody = [
    'Tin nhắn mới từ Python Journey 2026 — Single Control Center',
    '------------------------------------------------------------',
    'Người gửi : ' + name,
    'Email     : ' + (senderEmail || '(không cung cấp)'),
    'Chủ đề    : ' + (subjectRaw || '(không tiêu đề)'),
    'Tuần học  : ' + weekRef,
    'Thời gian : ' + sentAt,
    'GitHub    : ' + GITHUB_REPO_URL,
    '------------------------------------------------------------',
    '',
    message
  ].join('\n');

  const htmlBody = [
    '<div style="font-family:Segoe UI,Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden">',
    '  <div style="background:linear-gradient(120deg,#6c47ff,#8b6dff);color:#fff;padding:18px 22px">',
    '    <h2 style="margin:0;font-size:18px">Python Journey 2026 — Liên hệ mới</h2>',
    '    <p style="margin:4px 0 0;font-size:12px;opacity:0.9">Gửi từ Single Control Center Web App</p>',
    '  </div>',
    '  <div style="padding:18px 22px;color:#1e293b;font-size:14px;line-height:1.6">',
    '    <table style="width:100%;border-collapse:collapse;margin-bottom:14px;font-size:13px">',
    '      <tr><td style="padding:4px 0;color:#64748b;width:110px"><strong>Người gửi:</strong></td><td>' + _escapeHtml_(name) + '</td></tr>',
    '      <tr><td style="padding:4px 0;color:#64748b"><strong>Email:</strong></td><td>' + _escapeHtml_(senderEmail || '(không cung cấp)') + '</td></tr>',
    '      <tr><td style="padding:4px 0;color:#64748b"><strong>Tuần học:</strong></td><td>' + _escapeHtml_(weekRef) + '</td></tr>',
    '      <tr><td style="padding:4px 0;color:#64748b"><strong>Thời gian:</strong></td><td>' + _escapeHtml_(sentAt) + '</td></tr>',
    '    </table>',
    '    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:14px;white-space:pre-wrap">' + _escapeHtml_(message) + '</div>',
    '    <p style="margin-top:16px;font-size:12px;color:#64748b">Repo GitHub: <a href="' + GITHUB_REPO_URL + '">' + GITHUB_REPO_URL + '</a></p>',
    '  </div>',
    '</div>'
  ].join('\n');

  const mailOptions = {
    to: recipient,
    subject: finalSubject,
    body: plainBody,
    htmlBody: htmlBody,
    name: 'Python Journey Control Center'
  };
  if (senderEmail) {
    mailOptions.replyTo = senderEmail;
  }

  MailApp.sendEmail(mailOptions);
  _writeAuditLog_('SEND_CONTACT', name, 'Gửi liên hệ Gmail: ' + finalSubject);
  if (typeof _sendWebhookNotice_ === 'function') {
    _sendWebhookNotice_('✉ Liên hệ Gmail mới', 'Người gửi: ' + name + '\nTuần: ' + weekRef + '\nTiêu đề: ' + (subjectRaw || '(không tiêu đề)'));
  }

  return {
    ok: true,
    sentAt: sentAt,
    toMasked: _maskEmail_(recipient),
    message: 'Đã gửi email thành công tới ' + _maskEmail_(recipient) + ' lúc ' + sentAt + '.'
  };
}

// =============================================================================
// GOOGLE AI STUDIO (GEMINI API — gemini-2.5-flash) CHO CHAT & TRẮC NGHIỆM
// =============================================================================
function _getGeminiApiKey_() {
  return _getScriptProp_('GEMINI_API_KEY', '');
}

function _buildCatalogBrief_() {
  return Object.keys(WEEK_CATALOG).sort().map(function (k) {
    const w = WEEK_CATALOG[k];
    return 'Week ' + k + ' (' + w.status + '): ' + w.title + ' — ' + w.flow;
  }).join('\n');
}

function _resolveGeminiModel_(requestedModel) {
  const req = String(requestedModel || '').trim();
  if (req && ALLOWED_GEMINI_MODELS.indexOf(req) !== -1) return req;
  return GEMINI_MODEL;
}

function _callGeminiApi_(userPrompt, systemInstruction, historyList, generationConfig, options) {
  const apiKey = _getGeminiApiKey_();
  if (!apiKey) {
    throw new Error('NO_GEMINI_API_KEY');
  }

  const opts = options || {};
  const chosenModel = _resolveGeminiModel_(opts.model);

  function executeWithModel(modelName) {
    const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + modelName + ':generateContent';
    const contents = [];

    if (Array.isArray(historyList) && historyList.length > 0) {
      const recent = historyList.slice(-8);
      for (let i = 0; i < recent.length; i++) {
        const item = recent[i];
        if (!item || !item.text) continue;
        const role = item.role === 'user' ? 'user' : 'model';
        const txt = String(item.text).slice(0, 1800);
        contents.push({ role: role, parts: [{ text: txt }] });
      }
    }

    const userParts = [{ text: String(userPrompt || '').slice(0, 8000) }];
    if (opts.imageBase64 && opts.imageMimeType) {
      userParts.push({
        inlineData: {
          mimeType: String(opts.imageMimeType),
          data: String(opts.imageBase64)
        }
      });
    }

    contents.push({
      role: 'user',
      parts: userParts
    });

    const body = {
      contents: contents,
      generationConfig: generationConfig || {
        temperature: 0.45,
        maxOutputTokens: 1400
      }
    };

    if (systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: String(systemInstruction) }]
      };
    }

    const response = UrlFetchApp.fetch(endpoint, {
      method: 'post',
      contentType: 'application/json',
      headers: {
        'x-goog-api-key': apiKey
      },
      payload: JSON.stringify(body),
      muteHttpExceptions: true
    });

    const code = response.getResponseCode();
    const rawText = response.getContentText('UTF-8');

    if (code !== 200) {
      let apiErrMsg = 'HTTP ' + code;
      try {
        const errJson = JSON.parse(rawText);
        if (errJson && errJson.error && errJson.error.message) {
          apiErrMsg = errJson.error.message;
        }
      } catch (e) {}
      if ((code === 404 || /no longer available|not found/i.test(apiErrMsg)) && modelName !== GEMINI_MODEL) {
        return executeWithModel(GEMINI_MODEL);
      }
      if (code === 400 || code === 401 || code === 403) {
        throw new Error('GEMINI_API_KEY không hợp lệ hoặc chưa bật quyền gọi Gemini API (' + apiErrMsg + ').');
      }
      if (code === 429) {
        throw new Error('Gemini API đang tạm giới hạn tần suất (429). Vui lòng đợi vài giây hoặc dùng chế độ Offline.');
      }
      throw new Error('Lỗi gọi Gemini API (' + apiErrMsg + ').');
    }

    const parsed = JSON.parse(rawText);
    const candidates = parsed && parsed.candidates;
    if (!candidates || !candidates.length || !candidates[0].content || !candidates[0].content.parts) {
      throw new Error('Gemini API không trả về nội dung phản hồi.');
    }

    const text = candidates[0].content.parts
      .map(function (p) { return p && p.text ? p.text : ''; })
      .join('')
      .trim();

    if (!text) {
      throw new Error('Nội dung phản hồi từ Gemini trống.');
    }
    return text;
  }

  return executeWithModel(chosenModel);
}

function askGeminiStudyAssistant(question, weekContext, historyList, aiOptions) {
  const q = String(question || '').trim();
  const opts = aiOptions || {};
  if (!q && !opts.imageBase64) {
    return { ok: false, reply: 'Bạn hãy nhập câu hỏi (hoặc đính kèm ảnh chụp lỗi) trước nhé.' };
  }

  if (!_getGeminiApiKey_()) {
    return {
      ok: false,
      needApiKey: true,
      reply: 'Chưa cấu hình GEMINI_API_KEY trong Project Settings > Script Properties trên Apps Script. Hãy xem DEPLOY_GUIDE.md hoặc chuyển sang chế độ "Nhanh (Offline)".'
    };
  }

  const temp = typeof opts.temperature === 'number' ? Math.max(0, Math.min(1, opts.temperature)) : 0.45;
  const lenMode = String(opts.lengthMode || 'vừa');
  const maxTokens = lenMode === 'ngắn' ? 600 : (lenMode === 'chi tiết' ? 2400 : 1400);
  const chosenModel = _resolveGeminiModel_(opts.model);

  const ctxLine = weekContext
    ? ('Ngữ cảnh tuần học sinh viên đang chọn: ' + String(weekContext))
    : 'Ngữ cảnh: Toàn bộ lộ trình 15 tuần Python Journey 2026.';

  const systemPrompt = [
    'Bạn là Trợ giảng lập trình Python 3.12+ của dự án "Python Journey 2026 — Trần Ngọc Bảo".',
    'Độ dài trả lời mong muốn: ' + lenMode + '. Trả lời bằng tiếng Việt rõ ràng, thân thiện, có ví dụ code Python khi cần.',
    ctxLine,
    'Danh mục 15 tuần của khóa học:',
    _buildCatalogBrief_()
  ].join('\n');

  try {
    const reply = _callGeminiApi_(
      q || 'Hãy phân tích ảnh chụp màn hình lỗi này và hướng dẫn cách sửa chi tiết.',
      systemPrompt,
      historyList || [],
      { temperature: temp, maxOutputTokens: maxTokens },
      { model: chosenModel, imageBase64: opts.imageBase64 || '', imageMimeType: opts.imageMimeType || '' }
    );
    return {
      ok: true,
      model: chosenModel,
      reply: reply
    };
  } catch (err) {
    return {
      ok: false,
      reply: 'Không kết nối được AI Studio: ' + (err && err.message ? err.message : String(err))
    };
  }
}

function generateWeekQuiz(weekNum, numQuestions) {
  const pad = String(weekNum || '01').padStart(2, '0');
  const count = Math.max(3, Math.min(10, parseInt(numQuestions, 10) || 5));
  const meta = WEEK_CATALOG[pad] || {
    phase: 'Python Journey',
    title: 'Python tổng hợp Week ' + pad,
    flow: 'Bài tập & Kiểm thử',
    note: 'Ôn tập kiến thức Python 3.12+'
  };

  if (!_getGeminiApiKey_()) {
    return {
      ok: false,
      useOfflineFallback: true,
      weekNum: pad,
      topic: meta.title,
      message: 'Chưa cấu hình GEMINI_API_KEY — hệ thống tự động dùng ngân hàng câu hỏi dự phòng Offline.'
    };
  }

  const systemPrompt = [
    'Bạn là giảng viên Python 3.12+ tạo đề trắc nghiệm kiểm tra bài học bằng tiếng Việt.',
    'Luôn trả về DUY NHẤT một đối tượng JSON hợp lệ, KHÔNG kèm markdown hay chữ thừa bên ngoài.'
  ].join('\n');

  const userPrompt = [
    'Hãy tạo chính xác ' + count + ' câu hỏi trắc nghiệm kiểm tra kiến thức Python cho:',
    '- Tuần: Week ' + pad,
    '- Giai đoạn: ' + meta.phase,
    '- Chủ đề: ' + meta.title,
    '- Trọng tâm: ' + meta.flow + ' | ' + meta.note,
    '',
    'Yêu cầu định dạng JSON chính xác:',
    '{',
    '  "weekNum": "' + pad + '",',
    '  "topic": "' + meta.title + '",',
    '  "questions": [',
    '    {',
    '      "q": "Nội dung câu hỏi rõ ràng (có thể kèm đoạn code ngắn)",',
    '      "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],',
    '      "answer": 0,',
    '      "explanation": "Giải thích ngắn gọn vì sao đáp án đúng."',
    '    }',
    '  ]',
    '}',
    '',
    'Quy tắc bắt buộc:',
    '- Đúng ' + count + ' phần tử trong mảng "questions".',
    '- Mỗi câu có đúng 4 phương án trong "options" (không lặp ký tự A./B. ở đầu mỗi phương án).',
    '- "answer" là số nguyên từ 0 đến 3 (0=A, 1=B, 2=C, 3=D).',
    '- Phân bố đáp án đúng đều giữa 0, 1, 2, 3 và bám sát Python 3.12+.'
  ].join('\n');

  try {
    const raw = _callGeminiApi_(userPrompt, systemPrompt, [], {
      temperature: 0.65,
      maxOutputTokens: 2400,
      responseMimeType: 'application/json'
    });

    const cleaned = raw
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    const list = Array.isArray(parsed) ? parsed : (parsed && Array.isArray(parsed.questions) ? parsed.questions : []);

    const validated = [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (!item || !item.q || !Array.isArray(item.options) || item.options.length < 4) continue;
      const ans = parseInt(item.answer, 10);
      if (isNaN(ans) || ans < 0 || ans > 3) continue;
      validated.push({
        q: String(item.q).trim(),
        options: item.options.slice(0, 4).map(function (o) {
          return String(o || '').trim().replace(/^[A-D][\.\)\:]\s*/i, '');
        }),
        answer: ans,
        explanation: String(item.explanation || 'Đáp án đúng theo chuẩn Python 3.12+.').trim()
      });
    }

    if (validated.length < 3) {
      throw new Error('JSON câu hỏi AI trả về chưa đủ số lượng hợp lệ.');
    }

    return {
      ok: true,
      source: 'gemini',
      model: GEMINI_MODEL,
      weekNum: pad,
      topic: meta.title,
      questions: validated.slice(0, count)
    };
  } catch (err) {
    return {
      ok: false,
      useOfflineFallback: true,
      weekNum: pad,
      topic: meta.title,
      message: (err && err.message ? err.message : String(err)) + ' — chuyển sang bộ câu hỏi Offline.'
    };
  }
}


// =============================================================================
// GÓI 2 — CƠ SỞ DỮ LIỆU GOOGLE SHEETS THỐNG NHẤT (1 FILE: Python_Journey_App_DB)
// =============================================================================
function _getAppDatabaseSpreadsheet_() {
  const existing = DriveApp.getFilesByName(APP_DB_SHEET_TITLE);
  while (existing.hasNext()) {
    const f = existing.next();
    if (f.getMimeType() === MimeType.GOOGLE_SHEETS && !f.isTrashed()) {
      return SpreadsheetApp.open(f);
    }
  }
  const ss = SpreadsheetApp.create(APP_DB_SHEET_TITLE);
  const first = ss.getActiveSheet();
  first.setName('System_Logs');
  first.getRange(1, 1, 1, 4).setValues([['Timestamp', 'Action', 'Actor', 'Detail']]).setFontWeight('bold');
  return ss;
}

function _getDbSheet_(sheetName, headers) {
  const ss = _getAppDatabaseSpreadsheet_();
  let sh = ss.getSheetByName(sheetName);
  if (!sh) {
    sh = ss.insertSheet(sheetName);
    if (headers && headers.length) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
  } else if (sh.getLastRow() === 0 && headers && headers.length) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function _readDbObjects_(sheetName, headers) {
  const sh = _getDbSheet_(sheetName, headers);
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return [];
  const values = sh.getRange(2, 1, lastRow - 1, headers.length).getValues();
  return values.map(function (row, idx) {
    const obj = { _rowIndex: idx + 2 };
    for (let i = 0; i < headers.length; i++) {
      obj[headers[i]] = row[i];
    }
    return obj;
  });
}

function _nowVn_() {
  return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');
}

function _writeAuditLog_(action, actor, detail) {
  try {
    const sh = _getDbSheet_('System_Logs', ['Timestamp', 'Action', 'Actor', 'Detail']);
    sh.appendRow([_nowVn_(), String(action || 'EVENT'), String(actor || 'guest'), String(detail || '').slice(0, 500)]);
  } catch (err) {
    // Không làm gián đoạn luồng chính nếu log lỗi
  }
}

// =============================================================================
// CHẶNG 2A — PISTON MULTI-LANG, ZIP BUNDLE, DRIVE AUDITOR, SYSTEM HEALTH & LOGS
// =============================================================================
function runExternalCode(language, code, stdin) {
  const langMap = {
    c: { language: 'c', version: '*', file: 'main.c' },
    cpp: { language: 'c++', version: '*', file: 'main.cpp' },
    java: { language: 'java', version: '*', file: 'Main.java' },
    csharp: { language: 'csharp', version: '*', file: 'Main.cs' },
    sql: { language: 'sqlite3', version: '*', file: 'query.sql' }
  };
  const key = String(language || '').toLowerCase().trim();
  const spec = langMap[key];
  if (!spec) {
    throw new Error('Ngôn ngữ chưa hỗ trợ: ' + key + '. Chọn c, cpp, java, csharp hoặc sql.');
  }
  const src = String(code || '');
  if (!src.trim()) throw new Error('Mã nguồn trống.');

  const pistonUrl = _getScriptProp_('PISTON_API_URL', 'https://emkc.org/api/v2/piston/execute');
  const payload = {
    language: spec.language,
    version: spec.version,
    files: [{ name: spec.file, content: src.slice(0, 20000) }],
    stdin: String(stdin || '').slice(0, 4000)
  };

  const resp = UrlFetchApp.fetch(pistonUrl, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const httpCode = resp.getResponseCode();
  const raw = resp.getContentText('UTF-8');
  if (httpCode === 429) {
    return { ok: false, stdout: '', stderr: 'Piston API đang giới hạn tốc độ (429). Vui lòng đợi 2–5 giây rồi chạy lại.' };
  }
  if (httpCode !== 200) {
    return { ok: false, stdout: '', stderr: 'Máy chủ Piston API tạm không khả dụng (HTTP ' + httpCode + '). Bạn có thể thử lại sau hoặc dùng Python 3 (Pyodide) chạy offline ngay trên trình duyệt.' };
  }

  const parsed = JSON.parse(raw);
  const compileOut = (parsed.compile && (parsed.compile.stderr || parsed.compile.stdout)) || '';
  const runOut = (parsed.run && parsed.run.stdout) || '';
  const runErr = (parsed.run && parsed.run.stderr) || '';
  return {
    ok: true,
    language: parsed.language || spec.language,
    version: parsed.version || '',
    stdout: runOut,
    stderr: [compileOut, runErr].filter(Boolean).join('\n').trim(),
    code: parsed.run ? parsed.run.code : 0
  };
}

function getWeekBundleForZip(weekNum) {
  const pad = String(weekNum || '01').padStart(2, '0');
  const weekFolder = _findWeekFolder_(pad);
  const allowedExt = /\.(py|md|txt|json|csv|html|htm|css|js|toml|yml|yaml|ini)$/i;
  const files = [];
  let totalBytes = 0;
  const MAX_TOTAL_BYTES = 1500000; // 1.5 MB giới hạn an toàn cho JSON RPC

  function collect(folder, relPrefix, depth) {
    if (depth > 3 || totalBytes >= MAX_TOTAL_BYTES) return;
    const it = folder.getFiles();
    while (it.hasNext() && totalBytes < MAX_TOTAL_BYTES) {
      const f = it.next();
      const name = f.getName();
      if (!allowedExt.test(name)) continue;
      if (f.getSize() > 300000) continue;
      const content = f.getBlob().getDataAsString('UTF-8');
      totalBytes += content.length;
      files.push({
        path: relPrefix ? (relPrefix + '/' + name) : name,
        content: content
      });
    }
    const subs = folder.getFolders();
    while (subs.hasNext() && totalBytes < MAX_TOTAL_BYTES) {
      const s = subs.next();
      const sn = s.getName();
      if (/^(__pycache__|\.pytest_cache|\.git|node_modules)$/i.test(sn)) continue;
      collect(s, relPrefix ? (relPrefix + '/' + sn) : sn, depth + 1);
    }
  }

  collect(weekFolder, '', 0);
  return {
    ok: true,
    weekNum: pad,
    folderName: weekFolder.getName(),
    count: files.length,
    files: files
  };
}

function auditDriveRepository() {
  const weeksRoot = _getWeeksRoot_();
  const folderMap = {};
  const it = weeksRoot.getFolders();
  while (it.hasNext()) {
    const f = it.next();
    const m = f.getName().match(/^week-(\d{2})/i);
    if (m) folderMap[m[1]] = f;
  }

  const report = [];
  const keys = Object.keys(WEEK_CATALOG).sort();
  for (let i = 0; i < keys.length; i++) {
    const num = keys[i];
    const folder = folderMap[num];
    if (!folder) {
      report.push({
        week: num,
        title: WEEK_CATALOG[num].title,
        status: 'Thiếu thư mục',
        issues: ['Chưa có thư mục week-' + num + ' trên Google Drive'],
        pyCount: 0,
        ok: false
      });
      continue;
    }

    let hasReadme = false;
    let hasExercises = false;
    let hasChecks = false;
    let pyCount = 0;

    const rootFiles = folder.getFiles();
    while (rootFiles.hasNext()) {
      const n = rootFiles.next().getName().toLowerCase();
      if (n === 'readme.md') hasReadme = true;
      if (n.endsWith('.py')) pyCount++;
    }

    const subs = folder.getFolders();
    while (subs.hasNext()) {
      const s = subs.next();
      const sn = s.getName().toLowerCase();
      if (sn === 'exercises' || sn === 'starter') hasExercises = true;
      if (sn === 'checks' || sn === 'assessment' || sn === 'tests' || sn === 'learner_tests') hasChecks = true;
      const sf = s.getFiles();
      while (sf.hasNext()) {
        if (sf.next().getName().toLowerCase().endsWith('.py')) pyCount++;
      }
    }

    const issues = [];
    if (!hasReadme) issues.push('Thiếu README.md');
    if (!hasExercises && num !== '09' && num !== '15') issues.push('Thiếu exercises/');
    if (!hasChecks && num !== '09') issues.push('Thiếu checks/ hoặc tests/');
    if (pyCount === 0 && num !== '15') issues.push('Chưa có file .py');

    report.push({
      week: num,
      title: WEEK_CATALOG[num].title,
      folderName: folder.getName(),
      hasReadme: hasReadme,
      hasExercises: hasExercises,
      hasChecks: hasChecks,
      pyCount: pyCount,
      issues: issues,
      ok: issues.length === 0
    });
  }

  return {
    ok: true,
    checkedAt: _nowVn_(),
    total: report.length,
    healthyCount: report.filter(function (r) { return r.ok; }).length,
    items: report
  };
}

function getSystemHealth(adminToken) {
  requireAdmin_(adminToken);

  let driveOk = false;
  let rootName = '';
  try {
    const root = DriveApp.getFolderById(_getRootFolderId_());
    driveOk = true;
    rootName = root.getName();
  } catch (e) {
    rootName = e.message;
  }

  let dbUrl = '';
  let dbSheetsCount = 0;
  try {
    const ss = _getAppDatabaseSpreadsheet_();
    dbUrl = ss.getUrl();
    dbSheetsCount = ss.getSheets().length;
  } catch (e) {
    dbUrl = '';
  }

  let mailQuota = -1;
  try {
    mailQuota = MailApp.getRemainingDailyQuota();
  } catch (e) {}

  return {
    ok: true,
    checkedAt: _nowVn_(),
    driveOk: driveOk,
    rootName: rootName,
    dbName: APP_DB_SHEET_TITLE,
    dbUrl: dbUrl,
    dbSheetsCount: dbSheetsCount,
    mailQuota: mailQuota,
    geminiModel: GEMINI_MODEL,
    properties: {
      GEMINI_API_KEY: Boolean(_getScriptProp_('GEMINI_API_KEY', '')),
      ADMIN_PASSWORD: Boolean(_getScriptProp_('ADMIN_PASSWORD', '')),
      CONTACT_EMAIL: Boolean(_getScriptProp_('CONTACT_EMAIL', '')),
      DISCORD_WEBHOOK_URL: Boolean(_getScriptProp_('DISCORD_WEBHOOK_URL', '')),
      TELEGRAM_BOT_TOKEN: Boolean(_getScriptProp_('TELEGRAM_BOT_TOKEN', '') && _getScriptProp_('TELEGRAM_CHAT_ID', '')),
      VIETQR_BANK: Boolean(_getScriptProp_('VIETQR_BANK', '') && _getScriptProp_('VIETQR_ACCOUNT', '')),
      LEAD_RESOURCE_URL: Boolean(_getScriptProp_('LEAD_RESOURCE_URL', ''))
    }
  };
}

function getSystemLogs(adminToken) {
  requireAdmin_(adminToken);
  const rows = _readDbObjects_('System_Logs', ['Timestamp', 'Action', 'Actor', 'Detail']);
  return {
    ok: true,
    total: rows.length,
    logs: rows.slice(-50).reverse()
  };
}


// =============================================================================
// CHẶNG 2B — AI GEMINI NÂNG CAO & QUẢN LÝ LỊCH SỬ PHIÊN CHAT (AI_Chats)
// =============================================================================
function _runAiHelper_(systemPrompt, userPrompt, aiOptions, maxTokOverride) {
  if (!_getGeminiApiKey_()) {
    return {
      ok: false,
      needApiKey: true,
      text: 'Chưa cấu hình GEMINI_API_KEY trong Project Settings > Script Properties. Hãy thêm khóa API từ Google AI Studio trước khi dùng tính năng AI này.'
    };
  }
  const opts = aiOptions || {};
  const model = _resolveGeminiModel_(opts.model);
  const temp = typeof opts.temperature === 'number' ? Math.max(0, Math.min(1, opts.temperature)) : 0.35;
  const maxTokens = maxTokOverride || (opts.lengthMode === 'ngắn' ? 700 : (opts.lengthMode === 'chi tiết' ? 2600 : 1600));
  try {
    const reply = _callGeminiApi_(userPrompt, systemPrompt, [], { temperature: temp, maxOutputTokens: maxTokens }, { model: model });
    return { ok: true, model: model, text: reply };
  } catch (err) {
    return { ok: false, text: 'Lỗi AI Studio: ' + (err && err.message ? err.message : String(err)) };
  }
}

function aiAnalyzeTraceback(code, tracebackText, weekNum, aiOptions) {
  const pad = String(weekNum || '01').padStart(2, '0');
  const sys = 'Bạn là trợ giảng debug Python 3.12+. Trả lời ngắn gọn bằng tiếng Việt theo 3 mục: (1) Nguyên nhân gốc rễ, (2) Dòng gây lỗi, (3) Đoạn code sửa gọn nhất.';
  const prompt = 'Ngữ cảnh: Week ' + pad + '\n\nMã nguồn:\n```python\n' + String(code || '').slice(0, 5000) + '\n```\n\nTraceback / Lỗi:\n' + String(tracebackText || '').slice(0, 2500);
  return _runAiHelper_(sys, prompt, aiOptions, 1400);
}

function aiReviewCodeRubric(code, weekNum, aiOptions) {
  const pad = String(weekNum || '01').padStart(2, '0');
  const meta = WEEK_CATALOG[pad] || { title: 'Python' };
  const sys = 'Bạn là giảng viên chấm bài Python theo Rubric 5 tiêu chí. Trả về bảng điểm Markdown rõ ràng bằng tiếng Việt.';
  const prompt = [
    'Hãy chấm điểm bài làm Python cho Week ' + pad + ' (' + meta.title + ') theo đúng 5 tiêu chí (mỗi tiêu chí chấm thang 10):',
    '1. Tính đúng đắn',
    '2. Chuẩn PEP 8',
    '3. Đặt tên biến & hàm',
    '4. Xử lý biên (Edge cases)',
    '5. Độ dễ đọc & phân rã hàm',
    '',
    'Trình bày gồm: Bảng điểm 5 tiêu chí + Điểm trung bình + 3 gợi ý tối ưu cụ thể nhất.',
    '```python',
    String(code || '').slice(0, 6000),
    '```'
  ].join('\n');
  return _runAiHelper_(sys, prompt, aiOptions, 1800);
}

function aiSocraticHint(problemText, studentCode, level, weekNum, aiOptions) {
  const lvl = Math.max(1, Math.min(3, parseInt(level, 10) || 1));
  const pad = String(weekNum || '01').padStart(2, '0');
  const rules = {
    1: 'MỨC 1 (Gợi ý hướng tư duy): TUYỆT ĐỐI KHÔNG viết code lời giải. Chỉ nêu 2-3 câu hỏi định hướng và ý tưởng cốt lõi để sinh viên tự nghĩ.',
    2: 'MỨC 2 (Khung giả mã / cấu trúc hàm): Chỉ đưa ra chữ ký hàm (def ...), input/output và các bước giả mã ngắn gọn, không điền hết code bên trong.',
    3: 'MỨC 3 (Gợi ý chi tiết từng bước): Hướng dẫn từng bước cụ thể, nêu rõ các edge case cần xử lý và 1 ví dụ minh họa nhỏ.'
  };
  const sys = 'Bạn là Gia sư Socratic dạy lập trình Python 3.12+ bằng tiếng Việt. ' + rules[lvl];
  const prompt = 'Tuần học: Week ' + pad + '\nĐề bài / Câu hỏi: ' + String(problemText || '').slice(0, 2500) +
    (studentCode ? ('\n\nCode sinh viên đang viết:\n```python\n' + String(studentCode).slice(0, 4000) + '\n```') : '');
  return _runAiHelper_(sys, prompt, aiOptions, 1400);
}

function aiSummarizeWeekDoc(weekNum, aiOptions) {
  const pad = String(weekNum || '01').padStart(2, '0');
  const meta = WEEK_CATALOG[pad] || { title: 'Week ' + pad, flow: '', note: '' };
  let docText = '';
  let sourceName = 'WEEK_CATALOG';
  try {
    const docs = getWeekDocs(pad);
    if (docs.readme && docs.readme.content) {
      docText = docs.readme.content.slice(0, 7000);
      sourceName = docs.folderName + '/README.md';
    } else if (docs.notes && docs.notes.content) {
      docText = docs.notes.content.slice(0, 7000);
      sourceName = docs.folderName + '/notes.md';
    }
  } catch (e) {}

  if (!docText) {
    docText = 'Tuần ' + pad + ': ' + meta.title + '\nFlow: ' + meta.flow + '\nGhi chú: ' + meta.note;
  }

  const sys = 'Bạn là trợ giảng Python tóm tắt bài học súc tích bằng tiếng Việt.';
  const prompt = [
    'Từ tài liệu sau của Week ' + pad + ' (nguồn: ' + sourceName + '), hãy tóm tắt theo đúng 3 phần:',
    '### 1. 5 ý cốt lõi cần nắm',
    '### 2. 3 lỗi sinh viên hay mắc nhất',
    '### 3. 2 bài tập tự luyện ngắn (kèm ví dụ input/output)',
    '',
    docText
  ].join('\n');

  const res = _runAiHelper_(sys, prompt, aiOptions, 1800);
  res.sourceName = sourceName;
  return res;
}

function aiGeneratePytest(code, fileName, weekNum, aiOptions) {
  const pad = String(weekNum || '01').padStart(2, '0');
  const cleanBase = String(fileName || 'module.py').replace(/\.py$/i, '').replace(/[^A-Za-z0-9_]/g, '_') || 'module';
  const testFileName = 'test_' + cleanBase + '.py';
  const sys = 'Bạn là kỹ sư QA Python viết unit test pytest sạch sẽ. Chỉ trả về mã Python hoàn chỉnh cho file ' + testFileName + ' (có thể kèm comment tiếng Việt ngắn).';
  const prompt = [
    'Hãy sinh bộ test pytest hoàn chỉnh cho file `' + cleanBase + '.py` (Week ' + pad + '), bao gồm:',
    '- Normal cases (trường hợp bình thường)',
    '- Edge cases (giá trị biên, rỗng, 0, âm...)',
    '- Invalid input cases (dùng `with pytest.raises(...)` nếu phù hợp)',
    '',
    'Mã nguồn gốc:',
    '```python',
    String(code || '').slice(0, 6000),
    '```'
  ].join('\n');

  const res = _runAiHelper_(sys, prompt, aiOptions, 2000);
  if (res.ok && res.text) {
    res.cleanCode = res.text.replace(/^```python\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '').trim();
  }
  res.testFileName = testFileName;
  return res;
}

function aiTranslateCode(code, fromLang, toLang, aiOptions) {
  const sys = 'Bạn là chuyên gia đa ngôn ngữ (Python, C++, JavaScript). Trả lời bằng tiếng Việt: (1) Đoạn mã đã dịch hoàn chỉnh, (2) 3-5 lưu ý ngắn về khác biệt kiểu dữ liệu, cú pháp hoặc quản lý bộ nhớ.';
  const prompt = 'Hãy chuyển đổi đoạn mã từ ' + String(fromLang || 'Python') + ' sang ' + String(toLang || 'JavaScript') + ':\n\n```\n' + String(code || '').slice(0, 5000) + '\n```';
  return _runAiHelper_(sys, prompt, aiOptions, 1800);
}

function aiGenerateEvidenceMd(payload, aiOptions) {
  const p = payload || {};
  const pad = String(p.weekNum || '01').padStart(2, '0');
  const meta = WEEK_CATALOG[pad] || { title: 'Week ' + pad };
  const sys = 'Bạn là trợ giảng hỗ trợ sinh viên soạn tệp evidence.md chuyên nghiệp, trung thực, rõ ràng bằng tiếng Việt để nộp giảng viên.';
  const prompt = [
    'Hãy soạn nội dung tệp `evidence.md` chuẩn Markdown cho sinh viên Trần Ngọc Bảo:',
    '- Tuần học: Week ' + pad + ' — ' + meta.title,
    '- Các file đã hoàn thành: ' + String(p.filesDone || 'exercises/, mini-project/'),
    '- Các lỗi đã gặp và cách sửa: ' + String(p.bugsFixed || 'Đã kiểm thử các trường hợp biên và sửa lỗi nhập liệu'),
    '- Commit SHA / Link GitHub: ' + String(p.commitSha || GITHUB_REPO_URL),
    '- Ghi chú thêm: ' + String(p.extraNote || 'Tự chạy pytest PASS 100%'),
    '',
    'Gồm các mục: Thông tin chung, Kết quả tự kiểm, Minh chứng sửa lỗi, Commit GitHub và Tự đánh giá.'
  ].join('\n');
  return _runAiHelper_(sys, prompt, aiOptions, 1600);
}

// --- #56 Multi-session AI Chat History on Sheet AI_Chats ---
const AI_CHAT_HEADERS = ['SessionId', 'Title', 'UpdatedAt', 'MessagesJson'];

function listAiChatSessions() {
  const rows = _readDbObjects_('AI_Chats', AI_CHAT_HEADERS);
  return {
    ok: true,
    sessions: rows.reverse().map(function (r) {
      let count = 0;
      try {
        const arr = JSON.parse(String(r.MessagesJson || '[]'));
        if (Array.isArray(arr)) count = arr.length;
      } catch (e) {}
      return {
        id: String(r.SessionId || ''),
        title: String(r.Title || 'Phiên chat AI'),
        updatedAt: String(r.UpdatedAt || ''),
        count: count,
        messagesJson: String(r.MessagesJson || '[]')
      };
    })
  };
}

function saveAiChatSession(sessionId, title, messagesJson) {
  const sid = String(sessionId || ('chat-' + Date.now())).trim();
  const cleanTitle = String(title || 'Phiên chat mới').trim().slice(0, 120);
  const msgStr = String(messagesJson || '[]').slice(0, 45000);
  const now = _nowVn_();

  const sh = _getDbSheet_('AI_Chats', AI_CHAT_HEADERS);
  const rows = _readDbObjects_('AI_Chats', AI_CHAT_HEADERS);
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i].SessionId) === sid) {
      sh.getRange(rows[i]._rowIndex, 1, 1, 4).setValues([[sid, cleanTitle, now, msgStr]]);
      return { ok: true, id: sid, title: cleanTitle, updatedAt: now, action: 'updated' };
    }
  }
  sh.appendRow([sid, cleanTitle, now, msgStr]);
  return { ok: true, id: sid, title: cleanTitle, updatedAt: now, action: 'created' };
}

function deleteAiChatSession(sessionId) {
  const sid = String(sessionId || '').trim();
  if (!sid) throw new Error('Thiếu sessionId.');
  const sh = _getDbSheet_('AI_Chats', AI_CHAT_HEADERS);
  const rows = _readDbObjects_('AI_Chats', AI_CHAT_HEADERS);
  for (let i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i].SessionId) === sid) {
      sh.deleteRow(rows[i]._rowIndex);
      return { ok: true, deleted: true };
    }
  }
  return { ok: true, deleted: false };
}


// =============================================================================
// CHẶNG 2C — GOOGLE WORKSPACE & TỰ ĐỘNG HÓA (#62 - #70)
// =============================================================================
const KANBAN_HEADERS = ['TaskId', 'Title', 'Status', 'Week', 'Note', 'UpdatedAt'];
const RESOURCE_HEADERS = ['Id', 'Title', 'Url', 'Tag', 'Week', 'Note', 'UpdatedAt'];

// --- #62 Kanban Tasks (Sheet Kanban_Tasks) ---
function getKanbanTasks() {
  const sh = _getDbSheet_('Kanban_Tasks', KANBAN_HEADERS);
  if (sh.getLastRow() < 2) {
    const now = _nowVn_();
    sh.getRange(2, 1, 3, 6).setValues([
      ['kb-1', 'Hoàn thiện bài tập & pytest Week 14 OOP', 'done', '14', 'Đã PASS toàn bộ test_bot.py', now],
      ['kb-2', 'Lập kế hoạch & kiến trúc Capstone Project', 'doing', '15', 'Bám sát FINAL_PROJECT.md', now],
      ['kb-3', 'Viết AI_USAGE.md & chuẩn bị demo 5–8 phút', 'todo', '15', 'Chuẩn bị slide trình chiếu', now]
    ]);
  }
  return { ok: true, tasks: _readDbObjects_('Kanban_Tasks', KANBAN_HEADERS) };
}

function saveKanbanTask(taskObj, adminToken) {
  requireAdmin_(adminToken);
  const t = taskObj || {};
  const id = String(t.TaskId || t.id || ('kb-' + Date.now())).trim();
  const title = String(t.Title || t.title || '').trim();
  if (!title) throw new Error('Tiêu đề thẻ Kanban không được trống.');
  const status = ['todo', 'doing', 'done'].indexOf(String(t.Status || t.status)) !== -1 ? String(t.Status || t.status) : 'todo';
  const week = String(t.Week || t.week || '15').padStart(2, '0');
  const note = String(t.Note || t.note || '').trim().slice(0, 500);
  const now = _nowVn_();

  const sh = _getDbSheet_('Kanban_Tasks', KANBAN_HEADERS);
  const rows = _readDbObjects_('Kanban_Tasks', KANBAN_HEADERS);
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i].TaskId) === id) {
      sh.getRange(rows[i]._rowIndex, 1, 1, 6).setValues([[id, title, status, week, note, now]]);
      return { ok: true, id: id, action: 'updated' };
    }
  }
  sh.appendRow([id, title, status, week, note, now]);
  return { ok: true, id: id, action: 'created' };
}

function deleteKanbanTask(taskId, adminToken) {
  requireAdmin_(adminToken);
  const id = String(taskId || '').trim();
  const sh = _getDbSheet_('Kanban_Tasks', KANBAN_HEADERS);
  const rows = _readDbObjects_('Kanban_Tasks', KANBAN_HEADERS);
  for (let i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i].TaskId) === id) {
      sh.deleteRow(rows[i]._rowIndex);
      return { ok: true, deleted: true };
    }
  }
  return { ok: true, deleted: false };
}

// --- #63 Google Calendar Study Event ---
function createStudyCalendarEvent(title, startIso, durationMin, note, adminToken) {
  requireAdmin_(adminToken);
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) throw new Error('Tiêu đề lịch học không được trống.');
  const start = new Date(String(startIso || ''));
  if (isNaN(start.getTime())) throw new Error('Thời gian bắt đầu không hợp lệ.');
  const mins = Math.max(15, Math.min(480, parseInt(durationMin, 10) || 60));
  const end = new Date(start.getTime() + mins * 60000);

  const cal = CalendarApp.getDefaultCalendar();
  const ev = cal.createEvent(cleanTitle, start, end, {
    description: String(note || 'Lịch ôn bài tạo từ Python Journey Control Center') + '\nGitHub: ' + GITHUB_REPO_URL
  });
  _writeAuditLog_('CALENDAR_EVENT', 'admin', cleanTitle + ' (' + mins + 'p)');
  return {
    ok: true,
    id: ev.getId(),
    title: cleanTitle,
    startStr: Utilities.formatDate(start, 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm'),
    calendarUrl: 'https://calendar.google.com/calendar/u/0/r'
  };
}

// --- #64 Drag & Drop File Upload to Drive (< 8MB) ---
function uploadFileToWeekDrive(weekNum, subFolder, fileName, mimeType, base64Data, adminToken) {
  requireAdmin_(adminToken);
  const cleanName = String(fileName || '').trim().replace(/[\\/:*?"<>|]/g, '');
  if (!cleanName) throw new Error('Tên tệp không hợp lệ.');
  if (!base64Data) throw new Error('Dữ liệu tệp trống.');

  const bytes = Utilities.base64Decode(String(base64Data));
  if (bytes.length > 8.5 * 1024 * 1024) {
    throw new Error('Tệp vượt quá giới hạn 8MB.');
  }

  const weekFolder = _findWeekFolder_(weekNum);
  let targetFolder = weekFolder;
  const subClean = String(subFolder || '').trim();
  if (subClean && subClean !== '(gốc tuần)') {
    const parts = subClean.split('/').filter(Boolean);
    for (let i = 0; i < parts.length; i++) {
      const it = targetFolder.getFoldersByName(parts[i]);
      targetFolder = it.hasNext() ? it.next() : targetFolder.createFolder(parts[i]);
    }
  }

  const blob = Utilities.newBlob(bytes, String(mimeType || 'application/octet-stream'), cleanName);
  const file = targetFolder.createFile(blob);
  _writeAuditLog_('UPLOAD_FILE', 'admin', 'Week ' + String(weekNum).padStart(2, '0') + '/' + (subClean || '(gốc)') + '/' + cleanName + ' (' + bytes.length + 'B)');

  return {
    ok: true,
    id: file.getId(),
    name: file.getName(),
    size: bytes.length,
    url: file.getUrl()
  };
}

// --- #65 Admin Drive File Operations (Rename / Create SubFolder / Trash) ---
function renameDriveFile(fileId, newName, adminToken) {
  requireAdmin_(adminToken);
  const clean = String(newName || '').trim().replace(/[\\/:*?"<>|]/g, '');
  if (!fileId || !clean) throw new Error('Thiếu fileId hoặc tên mới.');
  const file = DriveApp.getFileById(fileId);
  const oldName = file.getName();
  file.setName(clean);
  _writeAuditLog_('RENAME_FILE', 'admin', oldName + ' → ' + clean);
  return { ok: true, id: file.getId(), oldName: oldName, name: clean };
}

function createWeekSubFolder(weekNum, folderName, adminToken) {
  requireAdmin_(adminToken);
  const clean = String(folderName || '').trim().replace(/[\\/:*?"<>|]/g, '');
  if (!clean) throw new Error('Tên thư mục mới không hợp lệ.');
  const weekFolder = _findWeekFolder_(weekNum);
  const exist = weekFolder.getFoldersByName(clean);
  const sub = exist.hasNext() ? exist.next() : weekFolder.createFolder(clean);
  _writeAuditLog_('CREATE_FOLDER', 'admin', 'Week ' + String(weekNum).padStart(2, '0') + '/' + clean);
  return { ok: true, id: sub.getId(), name: sub.getName(), url: sub.getUrl() };
}

function trashDriveFile(fileId, adminToken) {
  requireAdmin_(adminToken);
  if (!fileId) throw new Error('Thiếu fileId.');
  const file = DriveApp.getFileById(fileId);
  const name = file.getName();
  file.setTrashed(true);
  _writeAuditLog_('TRASH_FILE', 'admin', 'Chuyển vào thùng rác: ' + name);
  return { ok: true, name: name };
}

// --- #66 Formal Google Docs Progress Report ---
function exportGoogleDocsReport(adminToken) {
  requireAdmin_(adminToken);
  const data = getControlCenterData();
  const title = 'Python_Journey_2026_Report_' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMdd_HHmm');
  const doc = DocumentApp.create(title);
  const body = doc.getBody();

  body.appendParagraph('BÁO CÁO TIẾN ĐỘ HỌC TẬP PYTHON JOURNEY 2026')
    .setHeading(DocumentApp.ParagraphHeading.HEADING1)
    .setAlignment(DocumentApp.HorizontalAlignment.CENTER);

  body.appendParagraph(
    'Sinh viên: Trần Ngọc Bảo | Kho nguồn: ' + data.rootName +
    ' | Hoàn thành: ' + data.doneCount + '/' + data.totalWeeks + ' tuần | Đồng bộ lúc: ' + data.checkedAt
  ).setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  body.appendParagraph('GitHub Repository: ' + GITHUB_REPO_URL);
  body.appendParagraph('');

  const tableData = [['Tuần', 'Giai đoạn', 'Chủ đề', 'Trạng thái', 'Ghi chú kiểm chứng']];
  data.weeks.forEach(function (w) {
    tableData.push(['Week ' + w.num, w.phase, w.title, w.status, w.note]);
  });
  const table = body.appendTable(tableData);
  const hdrRow = table.getRow(0);
  for (let c = 0; c < hdrRow.getNumCells(); c++) {
    hdrRow.getCell(c).setBackgroundColor('#1e293b').editAsText().setForegroundColor('#ffffff').setBold(true);
  }

  doc.saveAndClose();
  _writeAuditLog_('EXPORT_DOCS', 'admin', title);
  return { ok: true, name: title, url: doc.getUrl(), updatedAt: data.checkedAt };
}

// --- #67 Discord / Telegram Webhook Notifications ---
function _sendWebhookNotice_(title, message) {
  const results = { discord: 'not_configured', telegram: 'not_configured' };
  const discordUrl = _getScriptProp_('DISCORD_WEBHOOK_URL', '');
  if (discordUrl) {
    try {
      const r = UrlFetchApp.fetch(discordUrl, {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({ content: '**' + String(title) + '**\n' + String(message) }),
        muteHttpExceptions: true
      });
      results.discord = r.getResponseCode() < 300 ? 'sent' : ('http_' + r.getResponseCode());
    } catch (e) {
      results.discord = 'error';
    }
  }

  const tgToken = _getScriptProp_('TELEGRAM_BOT_TOKEN', '');
  const tgChat = _getScriptProp_('TELEGRAM_CHAT_ID', '');
  if (tgToken && tgChat) {
    try {
      const r2 = UrlFetchApp.fetch('https://api.telegram.org/bot' + tgToken + '/sendMessage', {
        method: 'post',
        contentType: 'application/json',
        payload: JSON.stringify({ chat_id: tgChat, text: String(title) + '\n' + String(message) }),
        muteHttpExceptions: true
      });
      results.telegram = r2.getResponseCode() < 300 ? 'sent' : ('http_' + r2.getResponseCode());
    } catch (e) {
      results.telegram = 'error';
    }
  }
  return results;
}

function testWebhookNotice(adminToken) {
  requireAdmin_(adminToken);
  const res = _sendWebhookNotice_(
    '🔔 Test Webhook — Python Journey 2026',
    'Kết nối thông báo tức thì từ Single Control Center hoạt động tốt lúc ' + _nowVn_()
  );
  _writeAuditLog_('WEBHOOK_TEST', 'admin', JSON.stringify(res));
  return { ok: true, results: res };
}

// --- #68 Weekly Digest Email + Time-driven Sunday Trigger ---
function sendWeeklyDigestEmail() {
  const recipient = _getContactRecipient_();
  if (!recipient) throw new Error('Chưa cấu hình CONTACT_EMAIL hoặc email chủ dự án.');
  const data = getControlCenterData();
  const pct = data.totalWeeks ? Math.round((data.doneCount / data.totalWeeks) * 100) : 0;
  const lines = [
    'BÁO CÁO TIẾN ĐỘ ĐỊNH KỲ — PYTHON JOURNEY 2026',
    'Thời gian: ' + data.checkedAt,
    'Tiến độ: ' + data.doneCount + '/' + data.totalWeeks + ' tuần (' + pct + '%)',
    'GitHub: ' + GITHUB_REPO_URL,
    '------------------------------------------------------------'
  ];
  data.weeks.forEach(function (w) {
    lines.push('- Week ' + w.num + ' [' + w.status + ']: ' + w.title + ' — ' + w.note);
  });

  MailApp.sendEmail({
    to: recipient,
    subject: '[Python Journey 2026] Báo cáo tiến độ định kỳ (' + data.doneCount + '/' + data.totalWeeks + ' tuần)',
    body: lines.join('\n'),
    name: 'Python Journey Weekly Digest'
  });
  _writeAuditLog_('WEEKLY_DIGEST', 'trigger', 'Gửi báo cáo định kỳ (' + data.doneCount + '/' + data.totalWeeks + ')');
  return { ok: true, sentAt: data.checkedAt, toMasked: _maskEmail_(recipient) };
}

function getWeeklyTriggerStatus(adminToken) {
  requireAdmin_(adminToken);
  const triggers = ScriptApp.getProjectTriggers();
  const active = triggers.some(function (t) { return t.getHandlerFunction() === 'sendWeeklyDigestEmail'; });
  return { ok: true, enabled: active };
}

function toggleWeeklyEmailTrigger(enable, adminToken) {
  requireAdmin_(adminToken);
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(function (t) {
    if (t.getHandlerFunction() === 'sendWeeklyDigestEmail') {
      ScriptApp.deleteTrigger(t);
    }
  });
  if (enable) {
    ScriptApp.newTrigger('sendWeeklyDigestEmail')
      .timeBased()
      .onWeekDay(ScriptApp.WeekDay.SUNDAY)
      .atHour(20)
      .create();
  }
  _writeAuditLog_('TOGGLE_TRIGGER', 'admin', enable ? 'Bật báo cáo định kỳ Chủ nhật 20:00' : 'Tắt báo cáo định kỳ');
  return { ok: true, enabled: Boolean(enable), message: enable ? 'Đã bật Trigger gửi báo cáo mỗi Chủ nhật lúc 20:00.' : 'Đã tắt Trigger báo cáo định kỳ.' };
}

function runWeeklyDigestNow(adminToken) {
  requireAdmin_(adminToken);
  return sendWeeklyDigestEmail();
}

// --- #69 Resource Hub (Sheet Resource_Hub) ---
function getResources() {
  const sh = _getDbSheet_('Resource_Hub', RESOURCE_HEADERS);
  if (sh.getLastRow() < 2) {
    const now = _nowVn_();
    sh.getRange(2, 1, 4, 7).setValues([
      ['res-1', 'Tài liệu Python 3.12 chính thức', 'https://docs.python.org/3/', 'Docs', '01', 'Tra cứu chuẩn thư viện chuẩn Python', now],
      ['res-2', 'Pytest Documentation', 'https://docs.pytest.org/', 'Testing', '12', 'Viết unit test, fixtures và pytest.raises', now],
      ['res-3', 'Regex101 — Học & thử Regex', 'https://regex101.com/', 'Regex', '04', 'Giải thích trực quan từng token biểu thức chính quy', now],
      ['res-4', 'Google AI Studio (Gemini API)', 'https://aistudio.google.com/', 'AI', '15', 'Lấy khóa API và thử prompt miễn phí', now]
    ]);
  }
  return { ok: true, items: _readDbObjects_('Resource_Hub', RESOURCE_HEADERS) };
}

function saveResourceItem(item, adminToken) {
  requireAdmin_(adminToken);
  const r = item || {};
  const id = String(r.Id || r.id || ('res-' + Date.now())).trim();
  const title = String(r.Title || r.title || '').trim();
  const url = String(r.Url || r.url || '').trim();
  if (!title || !/^https?:\/\//i.test(url)) throw new Error('Cần nhập Tiêu đề và URL bắt đầu bằng http:// hoặc https://');
  const tag = String(r.Tag || r.tag || 'Tài liệu').trim();
  const week = String(r.Week || r.week || '01').padStart(2, '0');
  const note = String(r.Note || r.note || '').trim().slice(0, 400);
  const now = _nowVn_();

  const sh = _getDbSheet_('Resource_Hub', RESOURCE_HEADERS);
  const rows = _readDbObjects_('Resource_Hub', RESOURCE_HEADERS);
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i].Id) === id) {
      sh.getRange(rows[i]._rowIndex, 1, 1, 7).setValues([[id, title, url, tag, week, note, now]]);
      return { ok: true, id: id, action: 'updated' };
    }
  }
  sh.appendRow([id, title, url, tag, week, note, now]);
  return { ok: true, id: id, action: 'created' };
}

function deleteResourceItem(id, adminToken) {
  requireAdmin_(adminToken);
  const cleanId = String(id || '').trim();
  const sh = _getDbSheet_('Resource_Hub', RESOURCE_HEADERS);
  const rows = _readDbObjects_('Resource_Hub', RESOURCE_HEADERS);
  for (let i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i].Id) === cleanId) {
      sh.deleteRow(rows[i]._rowIndex);
      return { ok: true, deleted: true };
    }
  }
  return { ok: true, deleted: false };
}

// --- #70 Auto Snapshot Backup to Drive (_backups/backup_YYYYMMDD_HHmm.json) ---
function backupSnapshotToDrive(adminToken) {
  requireAdmin_(adminToken);
  const root = DriveApp.getFolderById(_getRootFolderId_());
  const exist = root.getFoldersByName('_backups');
  const backupFolder = exist.hasNext() ? exist.next() : root.createFolder('_backups');

  const data = getControlCenterData();
  const dbDump = {};
  try {
    const ss = _getAppDatabaseSpreadsheet_();
    ss.getSheets().forEach(function (sh) {
      const name = sh.getName();
      const lastR = sh.getLastRow();
      const lastC = sh.getLastColumn();
      if (lastR > 0 && lastC > 0) {
        dbDump[name] = sh.getRange(1, 1, Math.min(lastR, 500), lastC).getValues();
      }
    });
  } catch (e) {}

  const payload = {
    app: 'Python Journey Control Center',
    backedUpAt: _nowVn_(),
    controlCenter: data,
    databaseSheets: dbDump
  };
  const fileName = 'backup_' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMdd_HHmm') + '.json';
  const jsonText = JSON.stringify(payload, null, 2);
  const file = backupFolder.createFile(fileName, jsonText, MimeType.PLAIN_TEXT);
  _writeAuditLog_('BACKUP_DRIVE', 'admin', '_backups/' + fileName + ' (' + jsonText.length + 'B)');

  return {
    ok: true,
    name: fileName,
    url: file.getUrl(),
    folderUrl: backupFolder.getUrl(),
    sizeBytes: jsonText.length
  };
}
