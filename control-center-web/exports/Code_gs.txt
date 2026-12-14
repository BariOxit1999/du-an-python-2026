// =============================================================================
// PYTHON JOURNEY 2026 — SINGLE CONTROL CENTER (GOOGLE APPS SCRIPT BACKEND)
// Triển khai tại: https://script.google.com/home
// =============================================================================

// 1. Dán Folder ID thư mục "python-journey-main" (hoặc thư mục "weeks") trên Google Drive
//    (Hoặc đặt biến ROOT_FOLDER_ID trong Project Settings > Script Properties)
const ROOT_FOLDER_ID = 'DAN_FOLDER_ID_CUA_BAN_VAO_DAY';

// 2. Liên kết GitHub Repository chính thức của dự án
const GITHUB_REPO_URL = 'https://github.com/BariOxit1999/du-an-python-2026';

// 3. Tên file Google Sheets báo cáo tự động
const REPORT_SHEET_TITLE = 'Python_Journey_Control_Center_Report';

// 4. Cấu hình phiên Admin (ưu tiên đọc ADMIN_PASSWORD / ADMIN_USERNAME từ Script Properties)
const DEFAULT_ADMIN_USERNAME = 'admin';
const DEFAULT_ADMIN_PASSWORD = 'python2026';
const ADMIN_SESSION_TTL_SEC = 6 * 60 * 60; // 6 giờ (21.600 giây)
const ADMIN_CACHE_PREFIX = 'PYJ_ADMIN_SESSION_';

// 5. Cấu hình Google AI Studio (đọc GEMINI_API_KEY từ Script Properties — KHÔNG dán key vào code)
const GEMINI_MODEL = 'gemini-2.5-flash';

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
  const inputUser = String(username || '').trim();
  const inputPass = String(password || '');
  const creds = _getAdminCredentials_();

  if (!inputUser || !inputPass) {
    return { ok: false, message: 'Vui lòng nhập đầy đủ tài khoản và mật khẩu Admin.' };
  }

  if (inputUser.toLowerCase() !== creds.username.toLowerCase() || inputPass !== creds.password) {
    return { ok: false, message: 'Sai tài khoản hoặc mật khẩu Admin.' };
  }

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

  CacheService.getScriptCache().put(
    ADMIN_CACHE_PREFIX + token,
    JSON.stringify(sessionObj),
    ADMIN_SESSION_TTL_SEC
  );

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

function _callGeminiApi_(userPrompt, systemInstruction, historyList, generationConfig) {
  const apiKey = _getGeminiApiKey_();
  if (!apiKey) {
    throw new Error('NO_GEMINI_API_KEY');
  }

  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/' + GEMINI_MODEL + ':generateContent';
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

  contents.push({
    role: 'user',
    parts: [{ text: String(userPrompt || '').slice(0, 3000) }]
  });

  const body = {
    contents: contents,
    generationConfig: generationConfig || {
      temperature: 0.45,
      maxOutputTokens: 1200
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
    } catch (e) {
      // Giữ nguyên mã HTTP
    }
    if (code === 400 || code === 401 || code === 403) {
      throw new Error('GEMINI_API_KEY không hợp lệ hoặc chưa được bật quyền gọi Gemini API (' + apiErrMsg + ').');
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

function askGeminiStudyAssistant(question, weekContext, historyList) {
  const q = String(question || '').trim();
  if (!q) {
    return { ok: false, reply: 'Bạn hãy nhập câu hỏi trước nhé.' };
  }

  if (!_getGeminiApiKey_()) {
    return {
      ok: false,
      needApiKey: true,
      reply: 'Chưa cấu hình GEMINI_API_KEY trong Project Settings > Script Properties trên Apps Script. Bạn có thể xem file DEPLOY_GUIDE.md để thêm key miễn phí từ Google AI Studio, hoặc chuyển sang chế độ "Nhanh (Offline)".'
    };
  }

  const ctxLine = weekContext
    ? ('Ngữ cảnh tuần học sinh viên đang chọn: ' + String(weekContext))
    : 'Ngữ cảnh: Toàn bộ lộ trình 15 tuần Python Journey 2026.';

  const systemPrompt = [
    'Bạn là Trợ giảng lập trình Python 3.12+ của dự án "Python Journey 2026 — Trần Ngọc Bảo".',
    'Phong cách: trả lời bằng tiếng Việt rõ ràng, thân thiện, ngắn gọn, có ví dụ code Python ngắn khi cần, ưu tiên tư duy hiểu bản chất và kiểm thử bằng pytest.',
    ctxLine,
    'Danh mục 15 tuần của khóa học:',
    _buildCatalogBrief_()
  ].join('\n');

  try {
    const reply = _callGeminiApi_(q, systemPrompt, historyList || [], {
      temperature: 0.5,
      maxOutputTokens: 1200
    });
    return {
      ok: true,
      model: GEMINI_MODEL,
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
