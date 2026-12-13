const APPOINTMENT_TIME_ZONE = 'Asia/Kolkata';
const APPOINTMENT_HEADERS = [
  'Request ID',
  'Created at',
  'Patient name',
  'Mobile',
  'Location',
  'Preferred date',
  'Preferred time',
  'Consent recorded',
  'Booking status'
];

function doGet() {
  const template = HtmlService.createTemplateFromFile('Index');
  template.appointmentTestMode = isAppointmentTestMode_();
  return template.evaluate()
    .setTitle('Dr. S. R. Choudhary | Neurosurgeon & Spine Surgeon, Udaipur, Rajasthan')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function isAppointmentTestMode_() {
  return PropertiesService.getScriptProperties().getProperty('APPOINTMENT_TEST_MODE') === 'true';
}

function initializeAppointmentSheet_() {
  const properties = PropertiesService.getScriptProperties();
  let spreadsheetId = properties.getProperty('APPOINTMENT_SHEET_ID');
  let spreadsheet;

  if (spreadsheetId) {
    spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  } else {
    spreadsheet = SpreadsheetApp.create('Dr. S. R. Choudhary appointment requests');
    spreadsheetId = spreadsheet.getId();
    properties.setProperty('APPOINTMENT_SHEET_ID', spreadsheetId);
  }

  let sheet = spreadsheet.getSheetByName('Appointment requests');

  if (!sheet) {
    const sheets = spreadsheet.getSheets();
    sheet = sheets.length === 1 && sheets[0].getLastRow() === 0
      ? sheets[0]
      : spreadsheet.insertSheet('Appointment requests');
    if (sheet.getName() !== 'Appointment requests') {
      sheet.setName('Appointment requests');
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(APPOINTMENT_HEADERS);
    sheet.setFrozenRows(1);
  }

  Logger.log('Connected to: ' + spreadsheet.getUrl());
}


function getAvailableTimes(location, dateValue) {
  const schedule = getSchedule_(location, dateValue);
  return {
    available: schedule.available,
    message: schedule.message,
    times: schedule.times
  };
}

function sendOtp(phoneValue) {
  const phone = normalizePhone_(phoneValue);
  const config = getConfig_();
  const phoneHash = hash_(phone);
  const cache = CacheService.getScriptCache();
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const minuteKey = `otp-minute-${phoneHash}`;
    const hourlyKey = `otp-hourly-${phoneHash}`;
    const count = Number(cache.get(hourlyKey) || 0);
    if (cache.get(minuteKey)) throw new Error('Please wait one minute before requesting another code.');
    if (count >= 5) throw new Error('Too many code requests. Please try again in an hour.');
    cache.put(minuteKey, '1', 60);
    cache.put(hourlyKey, String(count + 1), 3600);
  } finally {
    lock.releaseLock();
  }

  const url = 'https://control.msg91.com/api/v5/otp?' + [
    `template_id=${encodeURIComponent(config.msg91TemplateId)}`,
    `mobile=${encodeURIComponent(`91${phone}`)}`,
    'otp_length=6',
    'otp_expiry=5'
  ].join('&');
  const response = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { authkey: config.msg91AuthKey, accept: 'application/json' },
    payload: JSON.stringify({}),
    muteHttpExceptions: true
  });
  const body = parseProviderResponse_(response);
  if (response.getResponseCode() < 200 || response.getResponseCode() >= 300 || body.type !== 'success') {
    throw new Error('The OTP provider could not send a code. Please call the clinic.');
  }

  const challengeId = Utilities.getUuid();
  CacheService.getScriptCache().put(`otp-challenge-${challengeId}`, phone, 600);
  return { challengeId, message: 'A verification code has been sent to your mobile.' };
}

function verifyOtp(phoneValue, codeValue, challengeId) {
  const phone = normalizePhone_(phoneValue);
  const code = String(codeValue || '').trim();
  if (!/^\d{6}$/.test(code)) throw new Error('Enter the six-digit verification code.');
  if (!/^[\w-]{30,40}$/.test(String(challengeId || ''))) throw new Error('Request a new verification code first.');

  const cache = CacheService.getScriptCache();
  const challengeKey = `otp-challenge-${challengeId}`;
  if (cache.get(challengeKey) !== phone) throw new Error('This verification code has expired. Request a new one.');

  const attemptsKey = `otp-attempts-${challengeId}`;
  const attempts = Number(cache.get(attemptsKey) || 0);
  if (attempts >= 5) throw new Error('Too many verification attempts. Request a new code.');
  cache.put(attemptsKey, String(attempts + 1), 600);

  const config = getConfig_();
  const url = 'https://control.msg91.com/api/v5/otp/verify?' + [
    `mobile=${encodeURIComponent(`91${phone}`)}`,
    `otp=${encodeURIComponent(code)}`
  ].join('&');
  const response = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { authkey: config.msg91AuthKey, accept: 'application/json' },
    muteHttpExceptions: true
  });
  const body = parseProviderResponse_(response);
  if (response.getResponseCode() < 200 || response.getResponseCode() >= 300 || body.type !== 'success') {
    throw new Error('That code could not be verified. Check it and try again.');
  }

  cache.put(`otp-verified-${challengeId}`, phone, 600);
  return { verified: true, message: 'Mobile number verified.' };
}

function submitAppointment(request) {
  if (!request || typeof request !== 'object') throw new Error('Appointment details are missing.');
  const patientName = String(request.patientName || '').trim();
  if (!patientName || patientName.length > 100) throw new Error('Enter a patient name (up to 100 characters).');
  const phone = normalizePhone_(request.phone);
  if (request.consent !== true) throw new Error('Please consent to the use of your contact and appointment details.');

  const testMode = isAppointmentTestMode_();
  const challengeId = String(request.challengeId || '');
  const cache = CacheService.getScriptCache();
  if (!testMode) {
    const challengeKey = `otp-challenge-${challengeId}`;
    const verifiedKey = `otp-verified-${challengeId}`;
    if (cache.get(challengeKey) !== phone || cache.get(verifiedKey) !== phone) {
      throw new Error('Verify this mobile number before submitting the request.');
    }
  }

  const schedule = getSchedule_(request.location, request.date);
  if (!schedule.available || !schedule.times.includes(String(request.time || ''))) {
    throw new Error(schedule.message || 'Choose a valid date and time for this clinic.');
  }

  const spreadsheetId = PropertiesService.getScriptProperties().getProperty('APPOINTMENT_SHEET_ID');
  if (!spreadsheetId) throw new Error('Appointment storage is not configured. Please call the clinic.');

  const requestId = `${testMode ? 'TEST-REQ' : 'REQ'}-${Utilities.getUuid().slice(0, 8).toUpperCase()}`;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName('Appointment requests');
    if (!sheet) throw new Error('Appointment storage is unavailable. Please call the clinic.');
    sheet.appendRow([
      requestId,
      Utilities.formatDate(new Date(), APPOINTMENT_TIME_ZONE, 'yyyy-MM-dd HH:mm:ss'),
      escapeSheetText_(patientName),
      phone,
      schedule.location,
      request.date,
      request.time,
      Utilities.formatDate(new Date(), APPOINTMENT_TIME_ZONE, 'yyyy-MM-dd HH:mm:ss'),
      testMode ? 'TEST REQUEST — NOT CONFIRMED' : 'REQUESTED — NOT CONFIRMED'
    ]);
  } finally {
    lock.releaseLock();
  }

  if (!testMode) {
    cache.remove(`otp-challenge-${challengeId}`);
    cache.remove(`otp-verified-${challengeId}`);
    cache.remove(`otp-attempts-${challengeId}`);
  }
  return {
    requestId,
    message: 'Your request was recorded. The clinic must confirm availability; this is not a confirmed appointment.'
  };
}

function getSchedule_(locationValue, dateValue) {
  const location = String(locationValue || '');
  const clinics = {
    'Udaipur — Paras Hospital': { start: 600, end: 1020, interval: 15, days: 'Availability by appointment; contact clinic to confirm' },
    'Bhinmal — Bhupendra Multispeciality Hospital': { start: 600, end: 720, interval: 10, days: '2nd Saturday each month, 10:00 AM–12:00 PM', visitDay: 6 },
    'Bhinmal — Bhinmal Hospital': { start: 720, end: 840, interval: 10, days: '2nd Saturday each month, 12:00 PM–2:00 PM', visitDay: 6 },
    'Sanchore — Shims Hospital': { start: 600, end: 840, interval: 10, days: '2nd Sunday each month, 10:00 AM–2:00 PM', visitDay: 0 }
  };
  const clinic = clinics[location];
  if (!clinic) return { available: false, location: '', message: 'Select a clinic location.', times: [] };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateValue || ''))) {
    const message = location.startsWith('Udaipur')
      ? 'Choose a valid date to view appointment-time options.'
      : `Consultation hours: ${clinic.days}. Select a valid date.`;
    return { available: false, location, message, times: [] };
  }

  const [year, month, day] = dateValue.split('-').map(Number);
  const selected = new Date(Date.UTC(year, month - 1, day));
  if (selected.getUTCFullYear() !== year || selected.getUTCMonth() !== month - 1 || selected.getUTCDate() !== day) {
    return { available: false, location, message: 'Select a valid date.', times: [] };
  }
  const today = Utilities.formatDate(new Date(), APPOINTMENT_TIME_ZONE, 'yyyy-MM-dd');
  if (dateValue < today) return { available: false, location, message: 'Choose a date that is today or later.', times: [] };

  const weekday = selected.getUTCDay();
  if (location.startsWith('Udaipur') && weekday === 0) {
    return { available: false, location, message: 'Paras Hospital appointments are not available on Sundays; select another date.', times: [] };
  }
  if (clinic.visitDay !== undefined && (weekday !== clinic.visitDay || day < 8 || day > 14)) {
    return { available: false, location, message: `${clinic.days}. Choose the matching date.`, times: [] };
  }

  const times = [];
  const currentMinute = dateValue === today
    ? Number(Utilities.formatDate(new Date(), APPOINTMENT_TIME_ZONE, 'HH')) * 60 +
      Number(Utilities.formatDate(new Date(), APPOINTMENT_TIME_ZONE, 'mm'))
    : -1;
  for (let minute = clinic.start; minute + clinic.interval <= clinic.end; minute += clinic.interval) {
    if (minute <= currentMinute) continue;
    const hour = Math.floor(minute / 60);
    const mins = minute % 60;
    times.push(`${String(hour % 12 || 12).padStart(2, '0')}:${String(mins).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`);
  }
  const message = location.startsWith('Udaipur')
    ? 'Select an appointment time and contact the clinic to confirm availability.'
    : `Consultation hours: ${clinic.days}`;
  return { available: true, location, message, times };
}

function normalizePhone_(value) {
  const phone = String(value || '').replace(/\s+/g, '');
  if (!/^[6-9]\d{9}$/.test(phone)) throw new Error('Enter a valid 10-digit Indian mobile number.');
  return phone;
}

function getConfig_() {
  const properties = PropertiesService.getScriptProperties();
  const msg91AuthKey = properties.getProperty('MSG91_AUTH_KEY');
  const msg91TemplateId = properties.getProperty('MSG91_TEMPLATE_ID');
  if (!msg91AuthKey || !msg91TemplateId) {
    throw new Error('OTP service is not configured yet. Please call the clinic.');
  }
  return { msg91AuthKey, msg91TemplateId };
}

function parseProviderResponse_(response) {
  try {
    return JSON.parse(response.getContentText());
  } catch (error) {
    throw new Error('The OTP provider returned an unreadable response. Please try again later.');
  }
}

function hash_(value) {
  return Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, value)
  ).replace(/=+$/, '');
}

function escapeSheetText_(value) {
  return /^[=+\-@]/.test(value) ? `'${value}` : value;
}
