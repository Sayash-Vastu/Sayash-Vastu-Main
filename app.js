//  CONFIG
// ═══════════════════════════════════════════
const SUPABASE_URL = 'https://rgoujuvdqqddqeqnryfg.supabase.co';
const SUPABASE_KEY = 'sb_publishable_Qi90wjrEak0zpymXEecNbQ_C30agpsx';
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
// All employees columns except password_hash and salary (salary comes only from get_salaries())
const EMP_COLS = 'id,employee_code,name,email,phone,department,designation,role,joining_date,is_active,avatar_color,created_at,updated_at,date_of_birth,photo_url,gender,address,offer_letter_url,weekly_off_pattern,shift_start,shift_end,early_leave_ok';

// ── Login session token + salary access (salary is never read from the employees table directly) ──
function sessionToken() { return (currentUser && currentUser.session_token) || ''; }
function handleSessionError(error) {
  if (error && /Session expired/i.test(error.message || '')) {
    showToast('Your session has expired. Please log in again.', 'err');
    setTimeout(doLogout, 1500);
    return true;
  }
  return false;
}
// Returns { employee_id: { basic_salary, hra, special_allowance, monthly_salary } }.
// CEO/HR get everyone; other employees get only their own row. Cached for 60 seconds.
async function fetchSalaryMap(force) {
  const c = window._salaryCache;
  if (!force && c && (Date.now() - c.t) < 60000) return c.map;
  const { data, error } = await sb.rpc('get_salaries', { p_token: sessionToken() });
  if (error) {
    if (!handleSessionError(error)) showToast('❌ Could not load salaries: ' + error.message, 'err');
    return null;
  }
  const map = {};
  (data || []).forEach(r => { map[r.employee_id] = r; });
  window._salaryCache = { t: Date.now(), map };
  return map;
}

const EJS_PUBLIC_KEY  = 'UJnNfp5bX02L9vf6e';
const EJS_SERVICE_ID  = 'service_tntf75k';
const EJS_TEMPLATE_ID = 'template_7164mdh';
const CEO_EMAIL       = 'yash@sayashvastu.com';
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzVaC0hQXJLb-HN02Tb6nhTNTReFfs6cF4YwJQN8uNBVoao-mh15W_FLMg8anDOp8I_/exec';
emailjs.init(EJS_PUBLIC_KEY);

const STORAGE_BUCKET = 'Task-Files';

// ═══════════════════════════════════════════
//  DAILY QUOTES
// ═══════════════════════════════════════════
const DAILY_QUOTES = [
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "Excellence is not a skill, it's an attitude.", author: "Ralph Marston" },
  { text: "If you want to shine like a sun, first burn like one.", author: "APJ Abdul Kalam" },
  { text: "The future belongs to those who prepare for it today.", author: "APJ Abdul Kalam" },
  { text: "Stay hungry, stay foolish.", author: "Steve Jobs" },
  { text: "Your work is going to fill a large part of your life — the only way to be truly satisfied is to do great work.", author: "Steve Jobs" },
  { text: "None of us is as good as all of us.", author: "Ray Kroc" },
  { text: "Take up one idea. Make that one idea your life — dream of it, think of it, live on that idea.", author: "Swami Vivekananda" },
  { text: "I never dreamt of success. I worked for it.", author: "Estée Lauder" },
  { text: "We cannot all do great things, but we can do small things with great love.", author: "Mother Teresa" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle" },
  { text: "Quality means doing it right when no one is looking.", author: "Henry Ford" },
  { text: "If you really look closely, most overnight successes took a long time.", author: "Steve Jobs" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
  { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
  { text: "Opportunities don't happen, you create them.", author: "Chris Grosser" },
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "Don't be afraid to give up the good to go for the great.", author: "John D. Rockefeller" },
  { text: "Success usually comes to those who are too busy to be looking for it.", author: "Henry David Thoreau" },
  { text: "All progress takes place outside the comfort zone.", author: "Michael John Bobak" },
  { text: "Try not to become a person of success, but rather try to become a person of value.", author: "Albert Einstein" },
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { text: "Discipline is the bridge between goals and accomplishment.", author: "Jim Rohn" },
  { text: "Start where you are. Use what you have. Do what you can.", author: "Arthur Ashe" },
  { text: "If opportunity doesn't knock, build a door.", author: "Milton Berle" },
  { text: "Dreams don't work unless you do.", author: "John C. Maxwell" },
  { text: "Successful people are not gifted; they just work hard, then succeed on purpose.", author: "G.K. Nielson" },
  { text: "There is no substitute for hard work.", author: "Thomas Edison" },
  { text: "Excellence is doing ordinary things extraordinarily well.", author: "John W. Gardner" },
  { text: "The only limit to our realization of tomorrow will be our doubts of today.", author: "Franklin D. Roosevelt" },
  { text: "If you are not willing to risk the usual, you will have to settle for the ordinary.", author: "Jim Rohn" },
  { text: "The future depends on what you do today.", author: "Mahatma Gandhi" },
  { text: "Strive not to be a success, but rather to be of value.", author: "Albert Einstein" },
  { text: "I find that the harder I work, the more luck I seem to have.", author: "Thomas Jefferson" },
  { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
  { text: "Either you run the day, or the day runs you.", author: "Jim Rohn" },
  { text: "The best way to predict the future is to invent it.", author: "Alan Kay" },
  { text: "Whether you think you can, or you think you can't — you're right.", author: "Henry Ford" },
  { text: "Do the difficult things while they are easy and do the great things while they are small.", author: "Lao Tzu" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "A goal without a plan is just a wish.", author: "Antoine de Saint-Exupéry" },
  { text: "Perfection is not attainable, but if we chase perfection we can catch excellence.", author: "Vince Lombardi" },
  { text: "The man who moves a mountain begins by carrying away small stones.", author: "Confucius" },
  { text: "Be so good they can't ignore you.", author: "Steve Martin" },
  { text: "Arise, awake, and stop not till the goal is reached.", author: "Swami Vivekananda" },
  { text: "You have to dream before your dreams can come true.", author: "APJ Abdul Kalam" },
  { text: "Learning never exhausts the mind.", author: "Leonardo da Vinci" },
  { text: "The expert in anything was once a beginner.", author: "Helen Hayes" },
  { text: "Patience, persistence and perspiration make an unbeatable combination for success.", author: "Napoleon Hill" },
  { text: "Setting goals is the first step in turning the invisible into the visible.", author: "Tony Robbins" },
  { text: "Quality is never an accident; it is always the result of intelligent effort.", author: "John Ruskin" },
  { text: "The only place where success comes before work is in the dictionary.", author: "Vidal Sassoon" },
  { text: "Don't count the days, make the days count.", author: "Muhammad Ali" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin" },
  { text: "Nothing will work unless you do.", author: "Maya Angelou" },
  { text: "Little by little, one travels far.", author: "J.R.R. Tolkien" },
  { text: "A dream doesn't become reality through magic; it takes sweat, determination, and hard work.", author: "Colin Powell" },
  { text: "I don't believe in taking right decisions. I take decisions and then make them right.", author: "Ratan Tata" },
];

function getTodaysQuote() {
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
  return DAILY_QUOTES[dayOfYear % DAILY_QUOTES.length];
}

async function loadDailyQuoteWithOverride() {
  const quoteEl = document.getElementById('dailyQuoteText');
  if (!quoteEl) return;

  const todayStr = new Date().toISOString().split('T')[0];
  const { data: customQuote } = await sb.from('daily_quotes').select('*').eq('quote_date', todayStr).maybeSingle();

  if (customQuote) {
    quoteEl.innerHTML = `"${esc(customQuote.text)}"<div style="font-size:12px;color:var(--gold);font-style:normal;font-weight:600;margin-top:8px;font-family:Manrope,sans-serif;letter-spacing:0.3px">— ${esc(customQuote.author || customQuote.posted_by_name)}</div>`;
  } else {
    const q = getTodaysQuote();
    quoteEl.innerHTML = `"${esc(q.text)}"<div style="font-size:12px;color:var(--gold);font-style:normal;font-weight:600;margin-top:8px;font-family:Manrope,sans-serif;letter-spacing:0.3px">— ${esc(q.author)}</div>`;
  }
}

function openPostQuoteModal() {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="postQuoteModal">
      <div class="modal">
        <div class="modal-title">💡 Post Today's Quote</div>
        <div class="field" style="margin-bottom:14px">
          <label>Quote Text *</label>
          <textarea id="pq-text" placeholder="Write an inspiring quote..." style="min-height:80px"></textarea>
        </div>
        <div class="field">
          <label>Author (Optional — leave blank to use your name)</label>
          <input id="pq-author" placeholder="e.g. Steve Jobs">
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('postQuoteModal')">Cancel</button>
          <button class="btn btn-gold" onclick="postTodaysQuote()">💾 Post Quote</button>
        </div>
      </div>
    </div>
  `);
}

async function postTodaysQuote() {
  const text = document.getElementById('pq-text').value.trim();
  const author = document.getElementById('pq-author').value.trim();
  if (!text) { showToast('⚠️ Quote text required', 'warn'); return; }

  const todayStr = new Date().toISOString().split('T')[0];
  const { error } = await sb.from('daily_quotes').upsert({
    quote_date: todayStr,
    text,
    author: author || currentUser.name,
    posted_by_name: currentUser.name,
    posted_by_email: currentUser.email,
  }, { onConflict: 'quote_date' });

  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Quote posted for today!', 'ok');
  closeModal('postQuoteModal');
  loadDailyQuoteWithOverride();
}
// ═══════════════════════════════════════════
//  STATE
// ═══════════════════════════════════════════
let currentUser = null;
let myTasks = [];
let allTasksData = [];
let allTasksFilter = 'all';
let myTasksFilter = 'all';
let currentTaskRow = null;
let notifications = [];

// ═══════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════
window.onload = function() {
  updateClock();
  setInterval(updateClock, 1000);
  updateDateHeader();

  const saved = localStorage.getItem('sv_user');
  if (saved) {
    const u = JSON.parse(saved);
    // Sessions saved before login tokens / the Client CRM login existed must log in once again
    if (u && u.session_token && u.cc_ok !== undefined) { currentUser = u; showApp(); }
    else localStorage.removeItem('sv_user');
  }

  document.getElementById('loginPass').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });

  // Refresh notifications every 10 seconds
setInterval(async function() {
  if (currentUser) loadNotifications();
  }, 10000);

  // Auto logout at 9 PM
  setInterval(async function() {
    if (!currentUser || currentUser.role === 'ceo' || currentUser.role === 'manager') return;
    const now = new Date();
    if (now.getHours() >= 21) {
      const today = now.toISOString().split('T')[0];
      const { data: openAtt } = await sb.from('attendance')
        .select('*').eq('employee_email', currentUser.email)
        .eq('date', today).eq('is_archived', false).maybeSingle();
      if (openAtt && openAtt.check_in && !openAtt.check_out) {
        // Auto checkout at 9 PM (21:00)
        const checkoutTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 21, 0, 0);
        const hrs = ((checkoutTime - new Date(openAtt.check_in))/3600000).toFixed(2);
        const status = await _attDayStatus(currentUser.email, openAtt.date || today, openAtt.check_in, checkoutTime);
        await sb.from('attendance').update({
          check_out: checkoutTime.toISOString(),
          working_hours: hrs, status
        }).eq('id', openAtt.id);
        console.log('Auto logout at 9 PM — worked', hrs, 'hrs');
        // Refresh dashboard if on home
        if (document.getElementById('view-home').classList.contains('active')) {
          loadEmpDashboard();
        }
        if (document.getElementById('view-attendance').classList.contains('active')) {
          loadAttendance();
        }
      }
    }
    
}, 60000); // Check every minute

  // Payment follow-up reminder check (once per day, for CEO/Alisha/Ritika)
setInterval(async function() {
  if (!currentUser) return;
  const isPayFollowUser = currentUser.role === 'ceo' || ['alisha@sayashvastu.com'].includes(currentUser.email);
  if (!isPayFollowUser) return;
  const todayStr2 = new Date().toISOString().split('T')[0];
  const remKey = 'sv_payfollow_reminded_' + todayStr2;
  if (localStorage.getItem(remKey)) return;

  const { data: dueFollowups } = await sbClient.from('followups').select('*, clients(name)').eq('done', false).eq('type', 'Payment Follow-up').eq('next_followup', todayStr2);
  if (dueFollowups && dueFollowups.length) {
    for (const f of dueFollowups) {
      await createNotification(
        currentUser.email,
        `💰 Payment Follow-up Due Today — ${f.clients?.name || 'Client'}`,
        `Follow-up scheduled for today. ${f.notes ? 'Notes: ' + f.notes : ''}`,
        'General', 'pendingPayments'
      );
    }
    localStorage.setItem(remKey, 'true');
  }
}, 60000);

  // ── 45-day payment escalation: if a raised bill is still unpaid 45 days after follow-up began, notify Yash & Alisha ──
setInterval(async function() {
  if (!currentUser) return;
  const isPayFollowUser = currentUser.role === 'ceo' || ['alisha@sayashvastu.com'].includes(currentUser.email);
  if (!isPayFollowUser) return;
  const escKey = 'sv_pay_escalation_' + new Date().toISOString().split('T')[0];
  if (localStorage.getItem(escKey)) return;
  // Follow-up begins ~1 week after the bill is raised; escalate 45 days after that (≈ 52 days after raised_date)
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 52);
  const cutoffStr = cutoff.toISOString().split('T')[0];
  const { data: overdue } = await sbClient.from('billing').select('*')
    .eq('status', 'Raised').not('raised_date', 'is', null).lte('raised_date', cutoffStr)
    .or('escalated.is.null,escalated.eq.false');
  if (overdue && overdue.length) {
    for (const b of overdue) {
      const days = Math.floor((Date.now() - new Date(b.raised_date).getTime()) / 86400000);
      const title = `🚨 Payment overdue — ${b.client_name || 'Client'}`;
      const msg = `Bill of ₹${(b.amount||0).toLocaleString('en-IN')} raised on ${fmtDate(b.raised_date)} is still unpaid after ${days} days. Follow-up done but payment not received within 45 days — please take action.`;
      await createNotification('yash@sayashvastu.com', title, msg, 'General', 'pendingPayments');
      await createNotification('alisha@sayashvastu.com', title, msg, 'General', 'pendingPayments');
      await sbClient.from('billing').update({ escalated: true, escalated_at: new Date().toISOString() }).eq('id', b.id);
    }
  }
  localStorage.setItem(escKey, 'true');
}, 60000);

  // Auto summary emails + birthday check
setInterval(async function() {
  if (!currentUser) return;
    const now = new Date();
    const hr = now.getHours(); const min = now.getMinutes();
    const today = now.toDateString();    
    // Morning birthday wish at 9am
    if (hr === 9 && min < 5 && localStorage.getItem('sv_bday_sent_' + today) === null) {
      loadBirthdaySection();
    }

    // Monthly compliance reminder - 1st of month at 9am
if (hr === 9 && min < 5 && new Date().getDate() === 1) {
  const reminderKey = 'sv_compliance_reminder_' + new Date().toISOString().slice(0,7);
  if (!localStorage.getItem(reminderKey)) {
    localStorage.setItem(reminderKey, 'true');
    await createNotification(
      'alisha@sayashvastu.com',
      '📋 Monthly Compliance Tasks Due!',
      'New month started — please check and complete your compliance tasks for this month.',
      'General', 'compliance'
    );
  }
}
  // Compliance due-in-3-days reminder (checked once per day, sent only to Alisha)
    if (hr === 9 && min < 10) {
      const compReminderKey = 'sv_comp_due3_' + today;
      if (!localStorage.getItem(compReminderKey)) {
        localStorage.setItem(compReminderKey, 'true');
        const todayDateOnly = new Date(); todayDateOnly.setHours(0,0,0,0);
        const { data: dueTasks } = await sb.from('compliance_tasks').select('*').eq('status', 'Pending').not('last_date', 'is', null);
        const due3Days = (dueTasks || []).filter(t => {
          const due = new Date(t.last_date);
          const diff = Math.ceil((due - todayDateOnly) / 86400000);
          return diff === 3;
        });
        if (due3Days.length > 0) {
          await createNotification(
            'alisha@sayashvastu.com',
            `⚠️ ${due3Days.length} Compliance task(s) due in 3 days!`,
            due3Days.map(t => `${t.particulars} — ${t.last_date}`).join(', '),
            'General', 'compliance'
          );
        }
      }
    }
    if (hr === 8 && min < 5 && localStorage.getItem('sv_last_morning') !== today) {
      localStorage.setItem('sv_last_morning', today);
      sendDailySummaryEmail('Morning');
    }
    if (hr === 18 && min < 5 && localStorage.getItem('sv_last_evening') !== today) {
      localStorage.setItem('sv_last_evening', today);
      sendDailySummaryEmail('Evening');
    }
  }, 60000);

  // Close notif panel on outside click
  document.addEventListener('click', function(e) {
    const panel = document.getElementById('notifPanel');
    const btn = document.querySelector('.notif-btn');
    if (panel && panel.classList.contains('open') && !panel.contains(e.target) && !btn.contains(e.target)) {
      panel.classList.remove('open');
    }
  });
};

function updateClock() {
  const t = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const el = document.getElementById('attClock');
  if (el) el.textContent = t;
  updateEmpClock();
}

function updateEmpClock() {
  const el = document.getElementById('empClock');
  if (el) el.textContent = new Date().toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit'});
}

function updateDateHeader() {
  const now = new Date();
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const dateStr = days[now.getDay()] + ', ' + now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear();
  const el = document.getElementById('topbarDate');
  if (el) el.textContent = dateStr;
  const attDate = document.getElementById('attDate');
  if (attDate) attDate.textContent = dateStr;
}

// ═══════════════════════════════════════════
//  EMAIL
// ═══════════════════════════════════════════
async function sendEmail(toEmail, toName, subject, message, type = 'General', actionUrl = '', actionLabel = '') {
  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to_email: toEmail, to_name: toName,
        subject, message, type, action_url: actionUrl, action_label: actionLabel
      })
    });
  } catch(err) { console.error('Email error:', err); }
}

async function sendDailySummaryEmail(period) {
  try {
    const { data: tasks } = await sb.from('tasks').select('*').eq('is_archived',false).order('created_at', { ascending: false });
    const { data: leaves } = await sb.from('leaves').select('*').eq('status', 'Pending');
    const today = new Date(); today.setHours(0,0,0,0);
    const total = (tasks||[]).length;
    const inProg = (tasks||[]).filter(t => t.work_status === 'In Progress').length;
    const completed = (tasks||[]).filter(t => t.work_status === 'Completed').length;
    const notStart = (tasks||[]).filter(t => t.work_status === 'Not Started').length;
    const delayed = (tasks||[]).filter(t => {
      const ed = t.end_date ? new Date(t.end_date) : null;
      return ed && today > ed && t.work_status !== 'Completed';
    }).length;
    const pendingLeaves = (leaves||[]).length;
    let taskLines = (tasks||[]).slice(0,15).map(t => {
      const ed3 = t.end_date ? new Date(t.end_date) : null;
      const isLate = ed3 && today > ed3 && t.work_status !== 'Completed';
      return `• ${t.project} | ${t.assigned_to_name} | ${t.work_status}${isLate ? ' ⚠️ DELAYED' : ''}`;
    }).join('\n');
    let leaveLines = pendingLeaves > 0
      ? (leaves||[]).map(l => `• ${l.employee_name} | ${l.leave_type} | ${l.from_date} to ${l.to_date}`).join('\n')
      : 'No pending leaves';
    const message = `📊 ${period} SUMMARY — ${new Date().toLocaleDateString('en-IN')}\n${'━'.repeat(30)}\n\n📋 TASK OVERVIEW:\nTotal: ${total} | ✅ Done: ${completed} | ⚡ In Progress: ${inProg} | ○ Not Started: ${notStart} | ⚠️ Delayed: ${delayed}\n\n📋 TASK DETAILS:\n${taskLines}\n\n🏖️ PENDING LEAVES (${pendingLeaves}):\n${leaveLines}\n\n${'━'.repeat(30)}\nView: sayash-vastu-portal.vercel.app`.trim();
    await sendEmail(CEO_EMAIL, 'CEO Admin', `${period} Report — Sayash Vastu`, message, 'Daily Summary', 'https://sayash-vastu-portal.vercel.app', 'View Dashboard →');
    showToast(`✅ ${period} summary sent!`, 'ok');
  } catch (err) { showToast('❌ Email failed!', 'err'); }
}

// ═══════════════════════════════════════════
//  NOTIFICATIONS
// ═══════════════════════════════════════════
// ── Notification Realtime Channel ──
let notifChannel = null;

function renderNotifList(notifs) {
const typeIcons = {
    'task':'📋','leave':'🏖️','ticket':'🎫','policy':'📜',
    'notice':'📢','birthday':'🎂','anniversary':'🎊','forwarded':'📌',
    'General':'🔔','default':'🔔'
  };
  const listEl = document.getElementById('notifList');
  if (!notifs.length) {
    listEl.innerHTML = '<div style="padding:24px;text-align:center;color:var(--muted);font-size:13px">🎉 No notifications in the last 7 days</div>';
    return;
  }
  // Unread on top; read ones stay visible for 7 days under "Earlier" (greyed, no dot)
  const item = n => `
      <div class="notif-item" onclick="handleNotifClick('${n.id}','${n.link_to||''}')" style="cursor:pointer;${n.is_read ? 'opacity:.6;' : ''}">
        <div style="display:flex;gap:10px;align-items:flex-start">
          <div style="font-size:20px;flex-shrink:0">${typeIcons[n.type]||'🔔'}</div>
          <div style="flex:1">
            <div class="notif-item-title">${esc(n.title)}</div>
            <div class="notif-item-sub" style="white-space:pre-line;word-break:break-word">${esc(n.message||'')}</div>
            <div class="notif-item-time">${new Date(n.created_at).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</div>
          </div>
          ${n.is_read ? '' : '<div class="notif-dot-badge" style="margin-top:6px;flex-shrink:0"></div>'}
        </div>
      </div>`;
  const hdr = t => `<div style="padding:8px 14px 4px;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.5px">${t}</div>`;
  const unread = notifs.filter(n => !n.is_read), read = notifs.filter(n => n.is_read);
  listEl.innerHTML = (unread.length ? hdr('New') + unread.map(item).join('') : '')
                   + (read.length ? hdr('Earlier (last 7 days)') + read.map(item).join('') : '');
}

function updateNotifBadge(count) {
  const countEl = document.getElementById('notifCount');
  if (!countEl) return;
  if (count > 0) {
    countEl.textContent = count > 9 ? '9+' : count;
    countEl.classList.add('show');
  } else {
    countEl.classList.remove('show');
  }
}

async function loadNotifications() {
  if (!currentUser) return;
  try {
    const { data: dbNotifs, error } = await sb.from('notifications')
      .select('*')
      .eq('to_email', currentUser.email)
      .or('is_read.eq.false,created_at.gte.' + new Date(Date.now() - 7*86400000).toISOString())
      .order('created_at', { ascending: false })
      .limit(60);

    if (error) { console.error('Notif load error:', error.message); return; }
    notifications = dbNotifs || [];
    updateNotifBadge(notifications.filter(n => !n.is_read).length);
    renderNotifList(notifications);
  } catch(e) { console.error('Notif error:', e); }
}

function setupNotifRealtime() {
  if (!currentUser) return;
  // Remove existing channel
  if (notifChannel) { try { sb.removeChannel(notifChannel); } catch(e){} notifChannel = null; }

  try {
    const chName = 'notif-' + currentUser.email.replace(/[^a-z0-9]/gi,'-');
    notifChannel = sb.channel(chName)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications'
      }, (payload) => {
        // Only process if for current user
        if (!payload.new || payload.new.to_email !== currentUser.email) return;
        console.log('🔔 Realtime notification:', payload.new.title);
        // Avoid duplicates
        if (notifications.find(n => n.id === payload.new.id)) return;
        notifications.unshift(payload.new);
        updateNotifBadge(notifications.filter(n => !n.is_read).length);
        renderNotifList(notifications);
        // Flash bell
        const bell = document.querySelector('.notif-btn');
        if (bell) {
          bell.classList.add('has-notif');
          setTimeout(() => bell.classList.remove('has-notif'), 3000);
        }
        showToast('🔔 ' + payload.new.title, '');
      })
      .subscribe((status) => {
        console.log('🔔 Notif channel [' + currentUser.email + ']:', status);
        if (status === 'SUBSCRIBED') {
          console.log('✅ Realtime active for', currentUser.email);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          console.warn('⚠️ Realtime error for', currentUser.email, '— polling every 10s');
        }
      });
  } catch(e) {
    console.log('Realtime setup error:', e);
  }
}

async function handleNotifClick(notifId, linkTo) {
  await sb.from('notifications').update({is_read: true}).eq('id', notifId);
  // Remove from local list
  notifications = notifications.map(n => n.id === notifId ? { ...n, is_read: true } : n);   // keep it under "Earlier"
  updateNotifBadge(notifications.filter(n => !n.is_read).length);
  renderNotifList(notifications);
  document.getElementById('notifPanel').classList.remove('open');
  if (linkTo) showView(linkTo);
}

function toggleNotifPanel() {
  const panel = document.getElementById('notifPanel');
  panel.classList.toggle('open');
  if (panel.classList.contains('open')) {
    loadNotifications();
    // Reset bell flash
    const bell = document.querySelector('.notif-btn');
    if (bell) { bell.style.background = ''; bell.style.borderColor = ''; }
  }
}

async function markAllRead() {
  await sb.from('notifications').update({is_read: true}).eq('to_email', currentUser.email).eq('is_read', false);
  notifications = notifications.map(n => ({ ...n, is_read: true }));   // keep them visible for 7 days
  updateNotifBadge(0);
  renderNotifList(notifications);
}

// Helper to create notification
// Assign Task: pre-tick "Add to Project Tracker" when the text looks like project work; the user can untick it
function atSuggestTracker() {
  const box = document.getElementById('at-add-tracker');
  const d = document.getElementById('at-detail');
  if (!box || !d || box.dataset.touched === '1') return;
  box.checked = /\b(site visit|vastu report|mom)\b/i.test(d.value);
}

// ── Per-employee office timing (employees.shift_start, default 10:00). Late = check-in after shift start + 10 min.
window._shiftByEmail = window._shiftByEmail || {};
window._shiftEndByEmail = window._shiftEndByEmail || {};
window._earlyOkByEmail = window._earlyOkByEmail || {};   // employees allowed to leave from 5 PM (employees.early_leave_ok)
// From this date: leaving before (shift end − 30 min) or checking in 3+ hrs late = Half Day,
// and every attendance Half Day (leave applied or not) takes 0.5 from the 12-day leave quota.
// Non-CEO users who can open Payroll (needs the same email in the get_salaries / save_salary SQL check)
const PAYROLL_HR_EMAILS = ['alisha@sayashvastu.com'];
function canUsePayroll() {
  return !!currentUser && (currentUser.role === 'ceo' || PAYROLL_HR_EMAILS.includes((currentUser.email || '').trim().toLowerCase()));
}
const HALF_DAY_RULE_FROM = '2026-11-12';
// Half days are still marked, but do NOT take anything from the leave balance and are paid in full.
// Set equal to HALF_DAY_RULE_FROM (Dec 2026 decision): no half day is ever deducted — the 12–22 Nov 2026 deductions are reversed too.
const HALF_DAY_NO_DEDUCT_FROM = '2026-11-12';
function _shiftEndMin(email) {
  const s = String(window._shiftEndByEmail[String(email || '').toLowerCase()] || '18:00');
  const [h, m] = s.split(':').map(Number);
  return (h || 18) * 60 + (m || 0);
}
// Attendance status for a finished day. dateStr = 'YYYY-MM-DD' (attendance date)
// From 1 Jan 2027 the HR Policy 2027 attendance rules apply (10 AM - 6 PM full day). Earlier dates keep the 2026 rule.
const POLICY_2027_FROM = '2027-01-01';
const EARLY_LEAVES_PER_MONTH = 2;   // leaving between 5:30 and 6 PM is allowed this many times a month
// Minutes after midnight, India time
function _istMin(d) { const t = new Date(new Date(d).getTime() + 330 * 60000); return t.getUTCHours() * 60 + t.getUTCMinutes(); }
// Early leaves (check-out in the last 30 min of the shift) already taken this month, before dateStr
async function _earlyLeavesThisMonth(email, dateStr, endMin) {
  try {
    const mStart = String(dateStr).slice(0, 7) + '-01';
    const { data } = await sb.from('attendance').select('check_out')
      .eq('employee_email', email).eq('is_archived', false)
      .gte('date', mStart).lt('date', dateStr).not('check_out', 'is', null);
    return (data || []).filter(r => { const m = _istMin(r.check_out); return m >= endMin - 30 && m < endMin; }).length;
  } catch (e) { console.warn('early leave count', e); return 0; }
}
async function _attDayStatus(email, dateStr, checkIn, checkOut) {
  const ci = new Date(checkIn), co = new Date(checkOut);
  const hrs = (co - ci) / 3600000;
  // 2026: Half Day only when the employee worked less than 5 hours
  if (String(dateStr || '') < POLICY_2027_FROM) return hrs < 5 ? 'Half Day' : 'Present';

  // 2027: full working day 10 AM - 6 PM
  await ensureShiftMap();
  const k = String(email || '').toLowerCase();
  const inMin = _istMin(ci), outMin = _istMin(co), endMin = _shiftEndMin(email);
  if (hrs < 4) {                                                       // worked less than 4 hours = one full day of leave,
    try {                                                              // unless a half day was applied for that date
      const { data: hd } = await sb.from('leaves').select('id').eq('employee_email', email).eq('leave_type', 'Half Day')
        .in('status', ['Approved', 'Pending']).lte('from_date', dateStr).gte('to_date', dateStr).limit(1);
      if (hd && hd.length) return 'Half Day';
    } catch (e) { console.error('half-day check', e); }
    return 'Leave';
  }
  if (inMin >= _shiftStartMin(email) + 240) return 'Half Day';       // joined 4+ hours late (after lunch: 2 PM for a 10 AM shift)
  if (outMin >= endMin) return 'Present';                             // full day
  if (window._earlyOkByEmail[k]) return outMin >= endMin - 60 ? 'Present' : 'Half Day';   // allowed to leave from 5 PM
  if (outMin < endMin - 30) return 'Half Day';                        // left before 5:30 PM
  const used = await _earlyLeavesThisMonth(email, dateStr, endMin);   // left between 5:30 and 6 PM
  return used < EARLY_LEAVES_PER_MONTH ? 'Present' : 'Half Day';
}
async function ensureShiftMap(force) {
  if (!force && window._shiftLoaded) return;
  try {
    let { data, error } = await sb.from('employees').select(EMP_COLS);
    // If the full column list fails, still load the shifts (otherwise everyone falls back to 10:00)
    if (error || !data) { console.error('shift map', error); ({ data, error } = await sb.from('employees').select('email,shift_start,shift_end,early_leave_ok')); }
    if (error || !data) { console.error('shift map (fallback)', error); return; }
    (data || []).forEach(e => {
      if (!e.email) return;
      const k = String(e.email).toLowerCase();
      window._shiftByEmail[k] = e.shift_start || '10:00';
      window._shiftEndByEmail[k] = e.shift_end || '18:00';
      window._earlyOkByEmail[k] = e.early_leave_ok === true;
    });
    window._shiftLoaded = true;
  } catch (e) { console.error('shift map', e); }
}
function _shiftStartMin(email) {
  const s = String(window._shiftByEmail[String(email || '').toLowerCase()] || '10:00');
  const [h, m] = s.split(':').map(Number);
  return (h || 10) * 60 + (m || 0);
}
function _lateCutoffLabel(email) {
  const t = _shiftStartMin(email) + 10, h = Math.floor(t / 60), m = t % 60;
  return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h >= 12 ? ' PM' : ' AM');
}
// Days when late check-in is not counted for anyone (e.g. the day after a company event). 'YYYY-MM-DD'
const LATE_EXEMPT_DATES = ['2026-11-06'];   // 6 Nov 2026: day after the Diwali party
function isLateCheckin(checkIn, email) {
  if (!checkIn) return false;
  // Always judged in India time (IST), whatever the laptop's time zone is
  const ds = new Date(new Date(checkIn).getTime() + 330 * 60000).toISOString().slice(0, 10);
  if (LATE_EXEMPT_DATES.includes(ds)) return false;
  return _istMin(checkIn) > _shiftStartMin(email) + 10;
}

// ── MAX Healthcare: every visit punched → notify Alisha & Ritika; after 24 visits in a FY → billing alert ──
const MAX_FREE_VISITS = 24;
const MAX_VISIT_NOTIFY_EMAILS = ['alisha@sayashvastu.com', 'ritika@sayashvastu.com'];
const MAX_BILLING_EMAILS = ['yash@sayashvastu.com'];   // also told when a visit is billable (after the free visits)
async function notifyMaxVisit(clientId, projectName, visitDate, visitedBy) {
  try {
    const m = String(projectName || '').trim().match(/^site visit\s+(\d{4})-(\d{2,4})$/i);
    if (!clientId || !m) return;
    const { count, error } = await sbClient.from('project_records')
      .select('id', { count: 'exact', head: true })
      .eq('client_id', clientId)
      .eq('project_name', String(projectName).trim())
      .not('site_visit_date', 'is', null);
    if (error) { console.error('notifyMaxVisit count failed:', error); return; }
    const n = count || 0;
    const fyLabel = m[1] + '-' + m[2].slice(-2);
    const extra = (visitDate ? ' Date: ' + fmtDate(visitDate) + '.' : '') + (visitedBy ? ' Visited by: ' + visitedBy + '.' : '');
    const billable = n > MAX_FREE_VISITS;
    const title = billable ? 'MAX Healthcare - Billing Required' : 'MAX Healthcare - Site visit recorded';
    const msg = billable
      ? 'Site visit #' + n + ' for FY ' + fyLabel + ' was recorded.' + extra + ' The ' + MAX_FREE_VISITS + ' included visits are complete, so this visit is billable.'
      : 'Site visit #' + n + ' of ' + MAX_FREE_VISITS + ' for FY ' + fyLabel + ' was recorded.' + extra;
    const _to = Array.from(new Set(MAX_VISIT_NOTIFY_EMAILS.concat(billable ? MAX_BILLING_EMAILS : [])));
    for (const em of _to) await createNotification(em, title, msg, 'General', null);
  } catch (e) { console.error('notifyMaxVisit failed:', e); }
}

async function createNotification(toEmail, title, message, type, linkTo) {
  try {
    const { error } = await sb.from('notifications').insert({
      to_email: toEmail,
      title: title,
      message: message,
      type: type || 'General',
      link_to: linkTo || null,
      is_read: false
    });
    if (error) {
      console.error('❌ Notification insert error:', error.message, '| to:', toEmail);
    } else {
      console.log('✅ Notification created for:', toEmail, '|', title);
    }
  } catch(e) { console.error('Notif error:', e); }
}

// ═══════════════════════════════════════════
//  FILE STORAGE
// ═══════════════════════════════════════════
async function uploadTaskFile(taskId, file) {
  if (!file) return null;
  const ext = file.name.split('.').pop();
  const path = `${taskId}/${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi,'_')}`;
  const { data, error } = await sb.storage.from(STORAGE_BUCKET).upload(path, file, { upsert: false });
  if (error) { showToast('❌ File upload failed: ' + error.message, 'err'); return null; }
  const { data: urlData } = sb.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return { name: file.name, url: urlData.publicUrl, path };
}

async function getTaskFiles(taskId) {
  const { data } = await sb.storage.from(STORAGE_BUCKET).list(taskId + '/');
  if (!data || !data.length) return [];
  return data.map(f => {
    const { data: urlData } = sb.storage.from(STORAGE_BUCKET).getPublicUrl(`${taskId}/${f.name}`);
    return { name: f.name.replace(/^\d+_/, ''), url: urlData.publicUrl };
  });
}

function renderFileChips(files) {
  if (!files || !files.length) return '<span style="color:var(--muted);font-size:11px">—</span>';
  return files.map(f => `<div class="file-chip">📎 <a href="${f.url}" target="_blank">${esc(f.name.length > 16 ? f.name.substring(0,16)+'…' : f.name)}</a></div>`).join('');
}

// ═══════════════════════════════════════════
//  PDF EXPORT
// ═══════════════════════════════════════════
function exportMyTasksExcel() {
  const rows = (typeof myTasks !== 'undefined' && myTasks) ? myTasks : [];
  if (!rows.length) { showToast('No tasks to export', 'warn'); return; }
  const headers = ['#','Project','Task','Start Date','End Date','Status','Pending With','Assigned By'];
  const cell = v => { const x = (v==null?'':String(v)); return /[",\n]/.test(x) ? '"'+x.replace(/"/g,'""')+'"' : x; };
  const d = v => v ? new Date(v).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '';
  const lines = [headers.join(',')];
  rows.forEach((t,i) => {
    lines.push([ i+1, t.project||'', t.task_detail||'', d(t.start_date), d(t.end_date),
                 t.work_status||'', t.pending_with_name||'', t.assigned_by_name||'' ].map(cell).join(','));
  });
  const csv = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'My_Tasks_' + new Date().toISOString().slice(0,10) + '.csv';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('\u2705 Exported to Excel', 'ok');
}

async function exportTasksPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210;
  const ORANGE = [232,101,26]; const NAVY = [26,58,92]; const DARK = [34,34,34];
  const MUTED = [85,85,85]; const BORDER = [200,213,229]; const LIGHT = [245,248,252];
  const GREEN = [26,110,60]; const RED = [163,45,45]; const AMBER = [133,79,11];
  const BLUE = [24,95,165];

  const setFill = (rgb) => doc.setFillColor(rgb[0],rgb[1],rgb[2]);
  const setStroke = (rgb) => doc.setDrawColor(rgb[0],rgb[1],rgb[2]);
  const setFont = (c) => doc.setTextColor(c[0],c[1],c[2]);

  // HEADER
  setFill([255,255,255]); doc.rect(0,0,W,28,'F');
  try {
    const logoUrl = 'https://rgoujuvdqqddqeqnryfg.supabase.co/storage/v1/object/public/Task-Files/Sayash%20logo.png';
    const logoRes = await fetch(logoUrl);
    if (logoRes.ok) {
      const logoBlob = await logoRes.blob();
      const logoBase64 = await new Promise(res => {
        const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(logoBlob);
      });
      doc.addImage(logoBase64, 'PNG', 10, 3, 32, 22);
    }
  } catch(e) {}

  doc.setFontSize(13); doc.setFont('helvetica','bold'); setFont(ORANGE);
  doc.text('SAYASH VASTU', W/2, 11, { align: 'center' });
  doc.setFontSize(8); doc.setFont('helvetica','normal'); setFont(DARK);
  doc.text('Vastu Shastra Consultancy Services', W/2, 16, { align: 'center' });
  doc.text('Netaji Subhash Place, New Delhi', W/2, 20.5, { align: 'center' });
  setStroke(ORANGE); doc.setLineWidth(0.5);
  doc.line(0, 28, W, 28);

  // TITLE
  let y = 35;
  doc.setFontSize(17); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('TASK REPORT', W/2, y, { align: 'center' });
  y += 3.5;
  setStroke(ORANGE); doc.setLineWidth(0.4);
  doc.line(10, y, W-10, y);
  y += 5;

  // INFO BOX
  doc.setFontSize(8); doc.setFont('helvetica','normal'); setFont(MUTED);
  doc.text('Generated: ' + new Date().toLocaleDateString('en-IN'), 14, y);
  doc.text('Total Tasks: ' + allTasksData.length, W-14, y, { align: 'right' });
  y += 8;

  // SUMMARY CARDS
  const today = new Date(); today.setHours(0,0,0,0);
  const total = allTasksData.length;
  const inProg = allTasksData.filter(t=>t.work_status==='In Progress').length;
  const done = allTasksData.filter(t=>t.work_status==='Completed'||t.work_status==='Report Ready').length;
  const notStart = allTasksData.filter(t=>t.work_status==='Not Started').length;
  const delayed = allTasksData.filter(t=>{
    const ed = t.end_date ? new Date(t.end_date) : null;
    return ed && today > ed && t.work_status !== 'Completed';
  }).length;

  const cw = (W-20)/5;
  setFill(NAVY); doc.rect(10, y, W-20, 6, 'F');
  doc.setFontSize(6.5); doc.setFont('helvetica','bold'); setFont([255,255,255]);
  ['TOTAL','IN PROGRESS','COMPLETED','NOT STARTED','DELAYED'].forEach((col,i) => {
    doc.text(col, 10+i*cw+cw/2, y+4, { align: 'center' });
  });
  y += 6;
  setFill([235,242,251]); setStroke(BORDER); doc.setLineWidth(0.3);
  doc.rect(10, y, W-20, 10, 'FD');
  for(let i=1;i<5;i++) doc.line(10+i*cw, y, 10+i*cw, y+10);
  doc.setFontSize(14); doc.setFont('helvetica','bold');
  [String(total),String(inProg),String(done),String(notStart),String(delayed)].forEach((v,i) => {
    const clr = i===4?RED:i===2?GREEN:i===1?BLUE:NAVY;
    setFont(clr);
    doc.text(v, 10+i*cw+cw/2, y+7, { align: 'center' });
  });
  y += 16;

  // TABLE HEADER
  doc.setFontSize(9); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('TASK DETAILS', W/2, y, { align: 'center' });
  y += 4;

  const colW = [8, 35, 55, 30, 22, 30];
  const cols = ['#','Project','Task Detail','Assigned To','End Date','Status'];
  setFill(NAVY); doc.rect(10, y, W-20, 6, 'F');
  doc.setFontSize(6.5); doc.setFont('helvetica','bold'); setFont([255,255,255]);
  let cx = 10;
  cols.forEach((col,i) => { doc.text(col, cx+1, y+4); cx += colW[i]; });
  y += 6;

  const sColors = {
    'Not Started': MUTED,
    'In Progress': BLUE,
    'Completed': GREEN,
    'Report Ready': GREEN,
    'Sent for Review': AMBER
  };

  allTasksData.forEach((t, idx) => {
    if (y > 270) { doc.addPage(); y = 20; }
    const endD = t.end_date ? new Date(t.end_date) : null;
    const isLate = endD && today > endD && t.work_status !== 'Completed';
    const bg = isLate ? [253,240,238] : idx%2===0 ? [248,249,252] : [255,255,255];
    setFill(bg); setStroke([221,229,239]); doc.setLineWidth(0.15);
    doc.rect(10, y, W-20, 6, 'FD');

    cx = 10;
    const vals = [
      String(idx+1),
      (t.project||'').substring(0,18),
      (t.task_detail||'').substring(0,32),
      (t.assigned_to_name||'').substring(0,16),
      t.end_date ? new Date(t.end_date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : '—',
      t.work_status||'—'
    ];
    vals.forEach((val,i) => {
      if (i===5) {
        doc.setFontSize(6); doc.setFont('helvetica','bold');
        setFont(sColors[val]||MUTED);
      } else if (i===4 && isLate) {
        doc.setFontSize(6); doc.setFont('helvetica','bold'); setFont(RED);
      } else {
        doc.setFontSize(6); doc.setFont('helvetica','normal'); setFont(DARK);
      }
      doc.text(String(val), cx+1, y+4);
      cx += colW[i];
    });
    y += 6;
  });

  // FOOTER
  y += 6;
  setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.3);
  doc.rect(10, y, W-20, 14, 'FD');
  doc.setFontSize(7); doc.setFont('helvetica','normal'); setFont(MUTED);
  doc.text('This report is auto-generated by Sayash Vastu Portal', W/2, y+5, { align: 'center' });
  doc.text('Confidential — For Internal Use Only', W/2, y+10, { align: 'center' });

  doc.save('SayashVastu_Tasks_' + new Date().toISOString().split('T')[0] + '.pdf');
  showToast('✅ PDF exported!', 'ok');
}

// ═══ Shared PDF style (same look as the Attendance Report) ═══
const _PDF = {
  ORANGE: [232,101,26], NAVY: [26,58,92], DARK: [34,34,34], MUTED: [85,85,85], BORDER: [200,213,229],
  LIGHT: [245,248,252], GREEN: [26,110,60], RED: [163,45,45], AMBER: [133,79,11], BLUE: [24,95,165], PURPLE: [83,58,183]
};
let _pdfLogoCache = null;
async function _pdfLogo() {
  if (_pdfLogoCache !== null) return _pdfLogoCache;
  try {
    const r = await fetch('https://rgoujuvdqqddqeqnryfg.supabase.co/storage/v1/object/public/Task-Files/Sayash%20logo.png');
    if (!r.ok) throw 0;
    const b = await r.blob();
    _pdfLogoCache = await new Promise(res => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(b); });
  } catch (e) { _pdfLogoCache = ''; }
  return _pdfLogoCache;
}
function _pdfC(doc) {
  return {
    fill: c => doc.setFillColor(c[0], c[1], c[2]),
    stroke: c => doc.setDrawColor(c[0], c[1], c[2]),
    text: c => doc.setTextColor(c[0], c[1], c[2])
  };
}
// Header (logo + company) + title + optional info box. Returns next y.
async function _pdfHeader(doc, title, info) {
  const W = doc.internal.pageSize.getWidth(); const k = _pdfC(doc);
  k.fill([255,255,255]); doc.rect(0, 0, W, 28, 'F');
  const logo = await _pdfLogo(); if (logo) { try { doc.addImage(logo, 'PNG', 10, 3, 32, 22); } catch (e) {} }
  doc.setFontSize(13); doc.setFont('helvetica','bold'); k.text(_PDF.ORANGE);
  doc.text('SAYASH VASTU', W/2, 11, { align: 'center' });
  doc.setFontSize(8); doc.setFont('helvetica','normal'); k.text(_PDF.DARK);
  doc.text('Vastu Shastra Consultancy Services', W/2, 16, { align: 'center' });
  doc.text('Netaji Subhash Place, New Delhi', W/2, 20.5, { align: 'center' });
  k.stroke(_PDF.ORANGE); doc.setLineWidth(0.5); doc.line(0, 28, W, 28);
  let y = 35;
  doc.setFontSize(17); doc.setFont('helvetica','bold'); k.text(_PDF.NAVY);
  doc.text(title, W/2, y, { align: 'center' });
  y += 3.5; k.stroke(_PDF.ORANGE); doc.setLineWidth(0.4); doc.line(10, y, W-10, y);
  y += 3;
  if (info && (info.left || info.right)) {
    const L = info.left || [], R = info.right || [];
    const rows = Math.max(L.length, R.length), rowH = 4.8, boxH = rows * rowH + 5;
    k.fill(_PDF.LIGHT); k.stroke(_PDF.BORDER); doc.setLineWidth(0.3);
    doc.roundedRect(10, y, W-20, boxH, 2, 2, 'FD');
    const sy = y + 4;
    const put = (arr, x1, x2) => arr.forEach(([lbl, val], i) => {
      const iy = sy + i * rowH;
      doc.setFontSize(7.5); doc.setFont('helvetica','bold'); k.text(_PDF.MUTED); doc.text(lbl + ':', x1, iy);
      doc.setFont('helvetica','normal'); k.text(_PDF.DARK); doc.text(String(val == null || val === '' ? '—' : val), x2, iy);
    });
    put(L, 13, 46); put(R, W/2 + 3, W/2 + 38);
    y += boxH + 5;
  } else y += 3;
  return y;
}
// Summary strip: navy labels row + big coloured numbers
function _pdfSummary(doc, y, labels, values, colors) {
  const W = doc.internal.pageSize.getWidth(); const k = _pdfC(doc);
  doc.setFontSize(9); doc.setFont('helvetica','bold'); k.text(_PDF.NAVY);
  doc.text('SUMMARY', W/2, y, { align: 'center' }); y += 4;
  const n = labels.length, cw = (W-20)/n;
  k.fill(_PDF.NAVY); doc.rect(10, y, W-20, 6, 'F');
  doc.setFontSize(6.5); doc.setFont('helvetica','bold'); k.text([255,255,255]);
  labels.forEach((l, i) => doc.text(l, 10 + i*cw + cw/2, y + 4, { align: 'center' }));
  y += 6;
  k.fill([235,242,251]); k.stroke(_PDF.BORDER); doc.setLineWidth(0.3);
  doc.rect(10, y, W-20, 10, 'FD');
  for (let i = 1; i < n; i++) doc.line(10 + i*cw, y, 10 + i*cw, y + 10);
  doc.setFontSize(14); doc.setFont('helvetica','bold');
  values.forEach((v, i) => { k.text((colors && colors[i]) || _PDF.NAVY); doc.text(String(v), 10 + i*cw + cw/2, y + 7, { align: 'center' }); });
  return y + 16;
}
// Table with navy header, zebra rows, wrapping-free truncation, auto page break (header repeated)
function _pdfTable(doc, y, title, cols, widths, rows, colorFn) {
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(); const k = _pdfC(doc);
  const tw = widths.reduce((a, b) => a + b, 0), scale = (W-20) / tw, ws = widths.map(w => w * scale), rh = 6;
  if (title) { doc.setFontSize(9); doc.setFont('helvetica','bold'); k.text(_PDF.NAVY); doc.text(title, W/2, y, { align: 'center' }); y += 4; }
  const head = () => {
    k.fill(_PDF.NAVY); doc.rect(10, y, W-20, rh, 'F');
    doc.setFontSize(6.5); doc.setFont('helvetica','bold'); k.text([255,255,255]);
    let x = 10; cols.forEach((c, i) => { doc.text(c, x + 1, y + 4); x += ws[i]; }); y += rh;
  };
  head();
  const fit = (t, w) => { t = String(t == null ? '' : t).replace(/[—–]/g, '-').replace(/₹/g, 'Rs ').replace(/[^\x00-\x7F]/g, '').replace(/\s+/g, ' ').trim(); doc.setFontSize(6.5); while (t && doc.getTextWidth(t) > w - 2) t = t.slice(0, -2); return t; };
  rows.forEach((r, idx) => {
    if (y > H - 22) { doc.addPage(); y = 15; head(); }
    k.fill(idx % 2 === 0 ? [248,249,252] : [255,255,255]); k.stroke([221,229,239]); doc.setLineWidth(0.15);
    doc.rect(10, y, W-20, rh, 'FD');
    let x = 10;
    r.forEach((v, i) => {
      const st = (colorFn && colorFn(i, v, r)) || null;
      doc.setFontSize(6.5); doc.setFont('helvetica', st ? 'bold' : 'normal'); k.text(st || [51,51,51]);
      doc.text(fit(v, ws[i]), x + 1, y + 4); x += ws[i];
    });
    y += rh;
  });
  if (!rows.length) { doc.setFontSize(7.5); doc.setFont('helvetica','normal'); k.text(_PDF.MUTED); doc.text('No records', W/2, y + 5, { align: 'center' }); y += 8; }
  return y + 5;
}
// Signature block + footer on every page
function _pdfFinish(doc, y) {
  const W = doc.internal.pageSize.getWidth(), H = doc.internal.pageSize.getHeight(); const k = _pdfC(doc);
  if (y > H - 30) { doc.addPage(); y = 15; }
  const sigH = 20, sw = (W-20)/2;
  k.fill(_PDF.LIGHT); k.stroke(_PDF.BORDER); doc.setLineWidth(0.3); doc.rect(10, y, W-20, sigH, 'FD');
  [[10 + sw/2, 'HR Manager Signature', 'Sayash Vastu — HR Department'], [10 + sw + sw/2, 'Authorized Signatory', 'Sayash Vastu — Management']].forEach(([cx, a, b]) => {
    doc.setFontSize(8.5); doc.setFont('helvetica','bold'); k.text(_PDF.NAVY); doc.text(a, cx, y + 5, { align: 'center' });
    k.stroke(_PDF.NAVY); doc.setLineWidth(0.4); doc.line(cx - 25, y + 14, cx + 25, y + 14);
    doc.setFontSize(7.5); doc.setFont('helvetica','normal'); k.text(_PDF.MUTED); doc.text(b, cx, y + 17.5, { align: 'center' });
  });
  k.stroke(_PDF.BORDER); doc.setLineWidth(0.3); doc.line(10 + sw, y + 2, 10 + sw, y + sigH - 2);
  const pages = doc.getNumberOfPages(), gen = 'Generated on ' + new Date().toLocaleDateString('en-IN') + ' · Confidential — for internal use only';
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); doc.setFontSize(6.5); doc.setFont('helvetica','normal'); k.text(_PDF.MUTED);
    doc.text(gen, 10, H - 6); doc.text('Page ' + i + ' of ' + pages, W - 10, H - 6, { align: 'right' });
  }
}

async function exportAttPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210; const H = 297;

  const monthVal = document.getElementById('att-month-filter').value;
  if (!monthVal) { showToast('⚠️ Please select a month', 'err'); return; }
  const [yr, mo] = monthVal.split('-').map(Number);
  const monthName = new Date(yr, mo - 1, 1).toLocaleString('en', { month: 'long' });
  const lastDay = new Date(yr, mo, 0).getDate();
  const totalDays = lastDay;

  // Fetch all employees
const { data: emps } = await sb.from('employees').select(EMP_COLS).eq('is_active', true).neq('role', 'ceo').order('name', { ascending: true });
  const empsF = (emps||[]).filter(e => e.name.trim().toLowerCase() !== 'neha gupta');
  const start = `${yr}-${String(mo).padStart(2,'0')}-01`;
  const end   = `${yr}-${String(mo).padStart(2,'0')}-${String(lastDay).padStart(2,'0')}`;
const { data: attData } = await sb.from('attendance').select('*').eq('is_archived', false).gte('date', start).lte('date', end);
  const { data: leaveData } = await sb.from('leaves').select('*').eq('status', 'Approved').lte('from_date', end).gte('to_date', start);
  const { data: _holAll } = await sb.from('holidays').select('*').gte('date', start).lte('date', end);
  const _holMapAll = {}; (_holAll || []).forEach(h => { _holMapAll[String(h.date).slice(0, 10)] = h; });
  
  const ORANGE = [232,101,26]; const NAVY = [26,58,92]; const DARK = [34,34,34];
  const MUTED  = [85,85,85];  const BORDER= [200,213,229]; const LIGHT = [245,248,252];
  const GREEN  = [26,110,60]; const RED   = [163,45,45];  const AMBER = [133,79,11];
  const PURPLE = [83,58,183]; const BLUE  = [24,95,165];

  const setFill   = (rgb) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  const setStroke = (rgb) => doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
  const setFont   = (c)   => doc.setTextColor(c[0], c[1], c[2]);

  const days3   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const months3 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  await ensureShiftMap();
  const generateEmpPage = async (emp, isFirst) => {
    if (!isFirst) doc.addPage();

    const empRows = (attData || []).filter(a => a.employee_email === emp.email);
    const empLeaves = (leaveData || []).filter(l => l.employee_email === emp.email);
    const attMap = {};
    empRows.forEach(a => { attMap[a.date] = a; });

    const dailyRows = [];
    for (let d = 1; d <= lastDay; d++) {
      const dateObj   = new Date(yr, mo - 1, d);
      const dateStr   = `${yr}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const dayName   = days3[dateObj.getDay()];
      const dispDate  = `${String(d).padStart(2,'0')}-${months3[mo-1]}-${yr}`;
      const a         = attMap[dateStr];
const isWeekend = dateObj.getDay() === 0;
      const _hol      = _holMapAll[dateStr];
      const onLeave   = (isWeekend || _hol) ? null : empLeaves.find(l => leaveCoversDate(l, dateStr))
        const todayCheck = new Date(); todayCheck.setHours(0,0,0,0);
      const isFuture  = dateObj > todayCheck;
      if (a) {
        const ci  = a.check_in  ? new Date(a.check_in).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) : '—';
        const co  = a.check_out ? new Date(a.check_out).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) : '—';
        const hrs = a.working_hours ? parseFloat(a.working_hours).toFixed(2) : '—';
const isLate = isLateCheckin(a.check_in, emp.email);
        dailyRows.push([dispDate, dayName, a.status || 'Present', ci, co, hrs, isLate ? 'Yes' : 'No', a.work_type || '']);
      } else if (onLeave) {
        dailyRows.push([dispDate, dayName, 'Leave', '—', '—', '—', '—', onLeave.leave_type || '']);
      } else if (isWeekend) {
        dailyRows.push([dispDate, dayName, 'Week Off', '—', '—', '—', '—', 'Week Off']);
      } else if (_hol) {
        dailyRows.push([dispDate, dayName, 'Holiday', '—', '—', '—', '—', _hol.title || _hol.name || 'Holiday']);
      } else if (isFuture) {
        dailyRows.push([dispDate, dayName, '—', '—', '—', '—', '—', '']);
      } else {
        dailyRows.push([dispDate, dayName, 'Absent', '—', '—', '—', '—', '']);
      }
}
    const present = dailyRows.filter(r => r[2] === 'Present').length;
    const absent  = dailyRows.filter(r => r[2] === 'Absent').length;
    const leave   = dailyRows.filter(r => r[2] === 'Leave').length;
    const weekOff = dailyRows.filter(r => r[2] === 'Week Off').length;
    const late    = dailyRows.filter(r => r[6] === 'Yes').length;
const futureDays = dailyRows.filter(r => r[2] === '—').length;
const halfDayPdf = dailyRows.filter(r => r[2] === 'Half Day').length;
const attPct = (totalDays - weekOff) > 0 ? Math.min(100, (((present + halfDayPdf*0.5) / (totalDays - weekOff)) * 100)).toFixed(2) + '%' : '0%'
    
    // HEADER
    setFill([255,255,255]); doc.rect(0, 0, W, 28, 'F');
    try {
      const logoUrl = 'https://rgoujuvdqqddqeqnryfg.supabase.co/storage/v1/object/public/Task-Files/Sayash%20logo.png';
      const logoRes = await fetch(logoUrl);
      if (logoRes.ok) {
        const logoBlob = await logoRes.blob();
        const logoBase64 = await new Promise(res => {
          const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(logoBlob);
        });
        doc.addImage(logoBase64, 'PNG', 10, 3, 32, 22);
      }
    } catch(e) {}

    doc.setFontSize(13); doc.setFont('helvetica','bold'); setFont(ORANGE);
    doc.text('SAYASH VASTU', W/2, 11, { align: 'center' });
    doc.setFontSize(8); doc.setFont('helvetica','normal'); setFont(DARK);
    doc.text('Vastu Shastra Consultancy Services', W/2, 16, { align: 'center' });
    doc.text('Netaji Subhash Place, New Delhi', W/2, 20.5, { align: 'center' });
    setStroke(ORANGE); doc.setLineWidth(0.5);
    doc.line(0, 28, W, 28);

    // TITLE
    let y = 35;
    doc.setFontSize(17); doc.setFont('helvetica','bold'); setFont(NAVY);
    doc.text('ATTENDANCE REPORT', W/2, y, { align: 'center' });
    y += 3.5;
    setStroke(ORANGE); doc.setLineWidth(0.4);
    doc.line(10, y, W-10, y);

    // EMP INFO BOX
    y += 3;
    const boxH = 22;
    setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.3);
    doc.roundedRect(10, y, W-20, boxH, 2, 2, 'FD');
    const fromDate = `01-${String(mo).padStart(2,'0')}-${yr}`;
    const toDate   = `${lastDay}-${String(mo).padStart(2,'0')}-${yr}`;
    const leftInfo  = [['Employee ID', emp.employee_code || '—'],['Employee Name', emp.name],['Designation', emp.designation || '—'],['Department', emp.department || '—']];
    const rightInfo = [['Report For', monthName + ' ' + yr],['From Date', fromDate],['To Date', toDate],['Total Working Days', String(totalDays)]];
    const rowH = 4.8; const sy = y + 4;
    leftInfo.forEach(([lbl, val], i) => {
      const iy = sy + i * rowH;
      doc.setFontSize(7.5); doc.setFont('helvetica','bold'); setFont(MUTED); doc.text(lbl + ':', 13, iy);
      doc.setFont('helvetica','normal'); setFont(DARK); doc.text(String(val), 46, iy);
    });
    rightInfo.forEach(([lbl, val], i) => {
      const iy = sy + i * rowH;
      doc.setFontSize(7.5); doc.setFont('helvetica','bold'); setFont(MUTED); doc.text(lbl + ':', W/2 + 3, iy);
      doc.setFont('helvetica','normal'); setFont(DARK); doc.text(String(val), W/2 + 38, iy);
    });
    y += boxH + 5;

    // SUMMARY
    doc.setFontSize(9); doc.setFont('helvetica','bold'); setFont(NAVY);
    doc.text('SUMMARY', W/2, y, { align: 'center' });
    y += 4;
const halfDay = dailyRows.filter(r => r[2] === 'Half Day').length;
    const sumCols = ['PRESENT','HALF DAY','ABSENT','LEAVE','LATE MARKS','ATTENDANCE %'];
const sumVals = [String(present), String(halfDay), String(absent), String(leave), String(late), attPct];
const sumClrs = [GREEN, AMBER, RED, PURPLE, RED, GREEN];
    const cw = (W - 20) / 6;
    const hdrH = 6; const valH = 10;
    setFill(NAVY); doc.rect(10, y, W-20, hdrH, 'F');
    doc.setFontSize(6.5); doc.setFont('helvetica','bold'); setFont([255,255,255]);
    sumCols.forEach((col, i) => doc.text(col, 10 + i*cw + cw/2, y + 4, { align: 'center' }));
    y += hdrH;
    setFill([235,242,251]); setStroke(BORDER); doc.setLineWidth(0.3);
    doc.rect(10, y, W-20, valH, 'FD');
    for (let i=1; i<6; i++) doc.line(10+i*cw, y, 10+i*cw, y+valH);
    doc.setFontSize(15); doc.setFont('helvetica','bold');
    sumVals.forEach((v, i) => { setFont(sumClrs[i]); doc.text(v, 10+i*cw+cw/2, y+7, { align: 'center' }); });
    y += valH + 6;

    // DAILY TABLE
    doc.setFontSize(9); doc.setFont('helvetica','bold'); setFont(NAVY);
    doc.text('DAILY ATTENDANCE DETAILS', W/2, y, { align: 'center' });
    y += 4;
    const halfW   = (W - 24) / 2;
    const gap     = 4;
    const tCols   = ['Date','Day','Status','Check In','Check Out','Hours','Late','Remarks'];
    const rawW    = [23, 9, 15, 20, 20, 14, 8, 21];
    const totalW  = rawW.reduce((s,x) => s+x, 0);
    const tWidths = rawW.map(x => (x / totalW) * halfW);
    const trh     = 5;
    const sColors = { 'Present':GREEN,'Absent':RED,'Leave':PURPLE,'Week Off':BLUE,'Half Day':AMBER };

    const drawHalfHeader = (cx, ty) => {
      setFill(NAVY); doc.rect(cx, ty, halfW, trh, 'F');
      doc.setFontSize(6); doc.setFont('helvetica','bold'); setFont([255,255,255]);
      let tx = cx;
      tCols.forEach((col) => { doc.text(col, tx + 0.8, ty + 3.5); tx += tWidths[tCols.indexOf(col)]; });
      return ty + trh;
    };

    const drawHalfRows = (cx, startY, rowsData) => {
      let cy = startY;
      rowsData.forEach((row, idx) => {
        const [date,day,status,ci,co,hrs,lateVal,rem] = row;
        const isWO = status === 'Week Off';
        const bg = isWO ? [238,234,248] : (idx%2===0 ? [248,249,252] : [255,255,255]);
        setFill(bg); setStroke([221,229,239]); doc.setLineWidth(0.15);
        doc.rect(cx, cy, halfW, trh, 'FD');
        const vals = [date,day,status,ci,co,hrs,lateVal,rem];
        let tx = cx;
        vals.forEach((val, ci2) => {
          if (ci2 === 2) { doc.setFontSize(6); doc.setFont('helvetica','bold'); setFont(sColors[val] || DARK); }
          else if (ci2 === 6 && val === 'Yes') { doc.setFontSize(6); doc.setFont('helvetica','bold'); setFont(RED); }
          else { doc.setFontSize(6); doc.setFont('helvetica','normal'); setFont(isWO ? MUTED : [51,51,51]); }
          doc.text(String(val || ''), tx + 0.8, cy + 3.5);
          tx += tWidths[ci2];
        });
        cy += trh;
      });
      return cy;
    };

    const half      = Math.ceil(dailyRows.length / 2);
    const leftRows  = dailyRows.slice(0, half);
    const rightRows = dailyRows.slice(half);
    const lx = 10; const rx = 10 + halfW + gap;
    let yl  = drawHalfHeader(lx, y);
    let yr2 = drawHalfHeader(rx, y);
    yl  = drawHalfRows(lx, yl, leftRows);
    yr2 = drawHalfRows(rx, yr2, rightRows);
    y = Math.max(yl, yr2) + 5;

    // LEGEND
    doc.setFontSize(7); doc.setFont('helvetica','bold'); setFont(MUTED);
    doc.text('LEGEND:', 10, y);
    const legs = [['P','Present',GREEN],['A','Absent',RED],['L','Late',AMBER],['CL','Casual Leave',PURPLE],['WO','Week Off',BLUE]];
    let lx2 = 27;
    legs.forEach(([code, label, color]) => {
      doc.setFontSize(7); doc.setFont('helvetica','bold'); setFont(color); doc.text(code, lx2, y);
      doc.setFont('helvetica','normal'); setFont(DARK); doc.text('= ' + label, lx2 + code.length * 2.5 + 0.5, y);
      lx2 += 33;
    });
    y += 6;

    // SIGNATURE
    const sigH = 20;
    setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.3);
    doc.rect(10, y, W-20, sigH, 'FD');
    const sw = (W-20)/2;
    const lsx = 10 + sw/2;
    doc.setFontSize(8.5); doc.setFont('helvetica','bold'); setFont(NAVY);
    doc.text('HR Manager Signature', lsx, y + 5, { align: 'center' });
    setStroke(NAVY); doc.setLineWidth(0.4);
    doc.line(lsx - 25, y + 14, lsx + 25, y + 14);
    doc.setFontSize(7.5); doc.setFont('helvetica','normal'); setFont(MUTED);
    doc.text('Sayash Vastu — HR Department', lsx, y + 17.5, { align: 'center' });
    setStroke(BORDER); doc.setLineWidth(0.3);
    doc.line(10 + sw, y + 2, 10 + sw, y + sigH - 2);
    const rsx = 10 + sw + sw/2;
    doc.setFontSize(8.5); doc.setFont('helvetica','bold'); setFont(NAVY);
    doc.text('Authorized Signatory', rsx, y + 5, { align: 'center' });
    setStroke(NAVY); doc.setLineWidth(0.4);
    doc.line(rsx - 25, y + 14, rsx + 25, y + 14);
    doc.setFontSize(7.5); doc.setFont('helvetica','normal'); setFont(MUTED);
    doc.text('Sayash Vastu — Management', rsx, y + 17.5, { align: 'center' });
  };

  // Generate page for each employee
  for (let i = 0; i < (emps || []).length; i++) {
    await generateEmpPage(emps[i], i === 0);
  }

  doc.save(`SayashVastu_Attendance_All_${monthName}_${yr}.pdf`);
  showToast('✅ Attendance PDF exported!', 'ok');
}

// ═══════════════════════════════════════════
//  LOGIN
// ═══════════════════════════════════════════
async function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass = document.getElementById('loginPass').value.trim();
  const btn = document.getElementById('loginBtn');
  const errEl = document.getElementById('loginError');
  if (!email || !pass) { showLoginError('Please enter email and password.'); return; }
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span>Signing in...';
  errEl.style.display = 'none';
  try {
const { data, error } = await sb.rpc('verify_login', { p_email: email.toLowerCase(), p_password: pass });
    if (error || !data) {
      showLoginError('Invalid email or password. Please try again.');
      btn.disabled = false; btn.textContent = 'Sign In to Portal'; return;
    }
    currentUser = data;
    currentUser.displayRole = currentUser.role;
    if (currentUser.role === 'hr') currentUser.role = 'ceo';
    currentUser.cc_ok = await _clientCrmSignIn(email.toLowerCase(), pass);   // same password signs in to the Client CRM database
    localStorage.setItem('sv_user', JSON.stringify(data));
    await sb.from('user_sessions').insert({ employee_email: data.email, employee_name: data.name, role: data.role, login_at: new Date().toISOString() });
    btn.disabled = false; btn.textContent = 'Sign In to Portal';
    showApp();
  } catch (err) {
    showLoginError('Connection error. Please try again.');
    btn.disabled = false; btn.textContent = 'Sign In to Portal';
  }
}

function showLoginError(msg) {
  const el = document.getElementById('loginError');
  el.textContent = msg; el.style.display = 'block';
}

// Sign in to the Client CRM database (site visits, clients, payments…) with the same Portal password
async function _clientCrmSignIn(email, pass) {
  try {
    const { error: fnErr } = await sbClient.functions.invoke('crm-login', { body: { email, password: pass } });
    if (fnErr) { console.warn('Client CRM login check failed', fnErr); return false; }
    const { error } = await sbClient.auth.signInWithPassword({ email, password: pass });
    if (error) { console.warn('Client CRM sign-in failed', error.message); return false; }
    return true;
  } catch (e) { console.warn('Client CRM sign-in error', e); return false; }
}

// Client CRM connection check: refreshes an old session; false = the user must reconnect
async function clientCrmReady() {
  try {
    const { data } = await _crmTimeout(sbClient.auth.getSession(), 5000);
    const ses = data && data.session;
    if (ses && ses.expires_at && ses.expires_at * 1000 > Date.now() + 30000) return true;
    if (ses) {
      const { data: r, error } = await _crmTimeout(sbClient.auth.refreshSession(), 8000);
      if (!error && r && r.session) return true;
    }
  } catch (e) { console.warn('Client CRM session check failed', e); }
  return await _crmSilentReconnect();   // connection gone: reconnect using the Company Portal login
}
// Reconnects the Client CRM without a password, as long as the Company Portal login is still valid
async function _crmSilentReconnect() {
  try {
    const tok = sessionToken();
    if (!tok) return false;
    const { data: j, error: fe } = await _crmTimeout(sbClient.functions.invoke('crm-reconnect', { body: { token: tok } }), 10000);
    if (fe || !j || !j.token_hash) { console.warn('Client CRM auto-reconnect refused', fe || j); return false; }
    const { data, error } = await _crmTimeout(sbClient.auth.verifyOtp({ token_hash: j.token_hash, type: 'magiclink' }), 10000);
    if (error || !data || !data.session) { console.warn('Client CRM auto-reconnect failed', error); return false; }
    return true;
  } catch (e) { console.warn('Client CRM auto-reconnect error', e); return false; }
}
// Shown in place of a list when the Client CRM connection has expired: reconnect without signing out
function showCrmReconnect(targetId, retry, msg) {
  const box = document.getElementById(targetId); if (!box) return;
  window._crmRetry = retry;
  box.innerHTML = `<div class="panel" style="padding:24px;text-align:center">
    <div style="font-weight:700;margin-bottom:6px">Client CRM connection has expired</div>
    <div style="font-size:13px;color:var(--muted);margin-bottom:14px">Enter your portal password to reconnect. You will stay signed in.${msg ? '<br><span style="font-size:11px">' + esc(msg) + '</span>' : ''}</div>
    <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      <input type="password" id="crmReconnPass" placeholder="Password" autocomplete="current-password" style="padding:10px 14px;border:1px solid var(--border);border-radius:9px;font:inherit;font-size:13px;min-width:220px" onkeydown="if(event.key==='Enter')crmReconnect()">
      <button type="button" class="btn btn-gold" id="crmReconnBtn" onclick="crmReconnect()">Reconnect</button>
    </div>
    <div id="crmReconnMsg" style="font-size:12px;color:var(--red);margin-top:8px"></div>
  </div>`;
}
async function crmReconnect() {
  const inp = document.getElementById('crmReconnPass'), btn = document.getElementById('crmReconnBtn'), m = document.getElementById('crmReconnMsg');
  const pass = inp ? inp.value : '';
  if (!pass) { if (m) m.textContent = 'Please enter your password.'; return; }
  if (btn) { btn.disabled = true; btn.textContent = 'Connecting…'; }
  const ok = await _clientCrmSignIn(String(currentUser.email || '').toLowerCase(), pass);
  if (!ok) {
    if (m) m.textContent = 'Could not reconnect. Please check the password and try again.';
    if (btn) { btn.disabled = false; btn.textContent = 'Reconnect'; }
    return;
  }
  currentUser.cc_ok = true;
  try { localStorage.setItem('sv_user', JSON.stringify(currentUser)); } catch (e) {}
  showToast('✅ Client CRM reconnected', 'ok');
  if (typeof window._crmRetry === 'function') window._crmRetry();
}

async function doLogout() {
  const _tok = sessionToken();
  const _wait = ms => new Promise(r => setTimeout(r, ms));
  try { await Promise.race([sbClient.auth.signOut(), _wait(1500)]); } catch (e) {}
  if (_tok) { try { await Promise.race([sb.rpc('end_session', { p_token: _tok }), _wait(1500)]); } catch (e) {} }
  window._salaryCache = null;
  localStorage.removeItem('sv_user'); currentUser = null;
  // Full reload: menus/pages opened by the previous user must never carry over to the next login
  location.replace(location.pathname);
}

// ═══════════════════════════════════════════
//  SHOW APP
// ═══════════════════════════════════════════
function showApp() {
  document.getElementById('loginPage').style.display = 'none';
  document.getElementById('appPage').style.display = 'block';
  subscribeToPush();
const av = currentUser.name.substring(0,2).toUpperCase();
  const sidebarAvEl = document.getElementById('sidebarAv');
  if (currentUser.photo_url) {
    sidebarAvEl.innerHTML = `<img src="${currentUser.photo_url}" style="width:36px;height:36px;object-fit:cover;border-radius:50%"/>`;
    sidebarAvEl.style.background = 'transparent';
    sidebarAvEl.style.padding = '0';
  } else {
    sidebarAvEl.textContent = av;
    sidebarAvEl.style.background = '';
  }
  document.getElementById('sidebarName').textContent = currentUser.name;
document.getElementById('sidebarRole').textContent = (currentUser.displayRole || currentUser.role).toUpperCase();
  document.getElementById('nav-assign').style.display = 'flex';

  if (currentUser.role === 'ceo') {
['nav-employees','nav-att-report','nav-leave-approve','nav-all-tasks-work','nav-assign-ceo','nav-reports-approval','nav-ceo-my-tasks','nav-regularization','nav-payroll-parent'].forEach(id => {
    const el = document.getElementById(id);
      if (el) el.style.display = 'flex';
    });
    document.getElementById('ceo-section').style.display = 'block';
    document.getElementById('nav-ceo-parent').style.display = 'flex';
    document.getElementById('ceo-notice-form').style.display = 'block';
    // CEO ko My Tasks, Attendance, Leave nahi chahiye
    document.getElementById('nav-tasks').style.display = 'none';
    document.getElementById('nav-assign').style.display = 'none';
    const navAttCeo = document.getElementById('nav-attendance');
    const navLeavesCeo = document.getElementById('nav-leaves');
    if (navAttCeo) navAttCeo.style.display = 'none';
    if (navLeavesCeo) navLeavesCeo.style.display = 'none';
   // Hide My Reports for CEO (Follow-up stays visible for CEO)
    const navMyRep = document.getElementById('nav-my-reports');
    if (navMyRep) navMyRep.style.display = 'none';
    const navFU = document.getElementById('nav-followup');
    if (navFU) navFU.style.display = 'flex';
} else {
    ['nav-all-tasks-work','nav-employees','nav-att-report','nav-leave-approve','nav-regularization'].forEach(id => {
      document.getElementById(id).style.display = 'none';
    });
    document.getElementById('ceo-section').style.display = 'none';
    document.getElementById('ceo-notice-form').style.display = 'none';
    document.getElementById('nav-tasks').style.display = 'flex';
    const ceoParentBtn = document.getElementById('nav-ceo-parent');
    if (ceoParentBtn) ceoParentBtn.style.display = 'none';
    // Show attendance/leave for employees only
    const navAtt = document.getElementById('nav-attendance');
    const navLeaves = document.getElementById('nav-leaves');
    if (navAtt) navAtt.style.display = 'flex';
    if (navLeaves) navLeaves.style.display = 'flex';

    // Alisha/Rajendra get Reports Approval instead of My Reports
    const isApprover = ['alisha@sayashvastu.com', 'rajendra@sayashvastu.com'].includes(currentUser.email);
    const navMyReports = document.getElementById('nav-my-reports');
    const navReportsApproval = document.getElementById('nav-reports-approval');
    if (isApprover) {
      if (navMyReports) navMyReports.style.display = 'none';
      if (navReportsApproval) navReportsApproval.style.display = 'flex';
    } else {
      if (navMyReports) navMyReports.style.display = 'flex';
      if (navReportsApproval) navReportsApproval.style.display = 'none';
    }

    // Show Follow-up for employees
const navFollowup = document.getElementById('nav-followup');
    if (navFollowup) navFollowup.style.display = 'flex';

    // Leads section — only Harshita and Ritika
    const isLeadHandler = ['harshita@sayashvastu.com', 'ritika@sayashvastu.com'].includes(currentUser.email);
    const navLeads = document.getElementById('nav-leads');
    if (navLeads) navLeads.style.display = isLeadHandler ? 'flex' : 'none';
    // Senior Review removed
  }
    loadEmployeeAutocomplete();
  loadHome();
  showView('home');
  // Load notifications and setup realtime
  setTimeout(() => {
    loadNotifications();
    setupNotifRealtime();
  }, 500);

  // Greeting handled in loadHome now
  // Documents aur Calendar employee ko dikhao
  const navCompliance = document.getElementById('nav-compliance');
if (navCompliance) {
  if (currentUser.role === 'ceo' || currentUser.email === 'alisha@sayashvastu.com') {
    navCompliance.style.display = 'flex';
  } else {
    navCompliance.style.display = 'none';
  }
}
// Attendance Report in Alisha's HR section (CEO already has it in the Admin panel)
const navHrAttReport = document.getElementById('nav-hr-att-report');
if (navHrAttReport) {
  const _em = (currentUser.email || '').trim().toLowerCase();
  navHrAttReport.style.display = (_em === 'alisha@sayashvastu.com' || currentUser.displayRole === 'hr') ? 'flex' : 'none';
}
// Payroll (Offer Letters, Salary Slips, Salary Setup) in Alisha's HR section (CEO already has it in the Admin panel)
const navHrPayroll = document.getElementById('nav-hr-payroll-parent');
if (navHrPayroll) navHrPayroll.style.display = (currentUser.role !== 'ceo' && PAYROLL_HR_EMAILS.includes((currentUser.email || '').trim().toLowerCase())) ? 'flex' : 'none';
if (!canUsePayroll()) {
  ['hrPayrollMenu', 'payrollMenu'].forEach(id => { const m = document.getElementById(id); if (m) m.style.display = 'none'; });
  const _pp = document.getElementById('nav-payroll-parent'); if (_pp) _pp.style.display = 'none';
}
  // Client CRM Navigation
const navClientCrmParent = document.getElementById('nav-client-crm-parent');
const navClientCrmMenu = document.getElementById('clientCrmMenu');
const navClients = document.getElementById('nav-clients');
const navClientProjects = document.getElementById('nav-client-projects');
const navClientVisits = document.getElementById('nav-client-visits');
const navPayments = document.getElementById('nav-payments-link');

const hideClientCrm = ['shantanu@sayashvastu.com', 'komal@sayashvastu.com'].includes(currentUser.email);
const showClientData = !hideClientCrm;
const showPayments = currentUser.role === 'ceo' || ['alisha@sayashvastu.com'].includes(currentUser.email);
  
if (navClientCrmParent) navClientCrmParent.style.display = hideClientCrm ? 'none' : 'flex';
const clientCrmSection = document.getElementById('client-crm-section');
if (clientCrmSection) clientCrmSection.style.display = hideClientCrm ? 'none' : 'block';
  if (navClientCrmMenu) navClientCrmMenu.style.display = 'none';

// Office Expenses — only Harshita & Yash (CEO)
const navOfficeExp = document.getElementById('nav-office-expenses');
if (navOfficeExp) {
  const showOfficeExp = currentUser.role === 'ceo' || ['harshita@sayashvastu.com','yash@sayashvastu.com'].includes((currentUser.email||'').toLowerCase());
  navOfficeExp.style.display = showOfficeExp ? 'flex' : 'none';
}
if (navClients) navClients.style.display = showClientData ? 'flex' : 'none';
if (navClientProjects) navClientProjects.style.display = showClientData ? 'flex' : 'none';
if (navClientVisits) navClientVisits.style.display = showClientData ? 'flex' : 'none';
if (navPayments) navPayments.style.display = showPayments ? 'flex' : 'none';
    const navDocs = document.getElementById('nav-documents');
    const navCal = document.getElementById('nav-calendar');
    if (navDocs) navDocs.style.display = 'flex';
    if (navCal) navCal.style.display = 'flex';

  const today = new Date().toISOString().split('T')[0];
  const atStart = document.getElementById('at-start');
  if (atStart) atStart.value = today;
  // Auto refresh start
  startAutoRefresh();
}

// ═══════════════════════════════════════════
//  NAVIGATION
// ═══════════════════════════════════════════
const viewTitles = {
  home: ['Dashboard','Welcome back!'],
  tasks: ['My Tasks','Track and update your tasks'],
  assign: ['Assign Task','Create and assign tasks to employees'],
  attendance: ['Attendance','Mark your daily attendance'],
  leaves: ['Leave Management','Apply and track leaves'],
  notices: ['Notice Board','Company announcements'],
  allTasks: ['All Tasks','Complete task overview'],
  employees: ['Employees','Manage company employees'],
  attReport: ['Attendance Report','Monthly attendance overview'],
  leaveApprove: ['Leave Approvals','Approve or reject leave requests'],
  reportsApproval: ['Reports Approval','Pending approvals — SG & YG'],
  ceoMyTasks: ['My Tasks','Tasks assigned to you by employees'],
  myReports: ['My Reports','Reports submitted for approval'],
  followUp: ['Follow-up Tasks','Tasks you assigned — track progress'],
  seniorReview: ['Senior Review','Approve tasks before CEO review'],
  myProfile: ['My Profile','Update your personal information'],
  tickets: ['Tickets','Raise and track support tickets'],
  holidays: ['Holidays','Company holiday calendar ' + new Date().getFullYear()],
  hrPolicy: ['HR Policies','Company policies — read and acknowledge'],
  projects: ['Projects','Company project overview'],
  helpRequest: ['Help Requests','Request help from colleagues'],
expenses: ['Expense Claims','Submit and track your expense reimbursements'],
  officeExpenses: ['Office Expenses','Daily office expense tracking — monthly & quarterly'],
compliance: ['Compliance Checklist','Monthly finance and compliance tasks'],
  offerLetters: ['Offer Letters','Upload and manage employee offer letters'],
  salarySlips: ['Salary Slips','Generate and download salary slips'],
  salaryStructure: ['Salary Setup','Set monthly salary for employees'],
  pendingPayments: ['Pending Payments','Track outstanding payments and follow-ups'],
};
function showView(name) {
  if (['offerLetters','salarySlips','salaryStructure'].includes(name) && !canUsePayroll()) { name = 'home'; }
  document.querySelectorAll('.view').forEach(v => { v.classList.remove('active'); v.style.display = 'none'; });
document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  // Auto open parent menus
    if (['tasks','assign','seniorReview','projects','helpRequest','allTasks','reportsApproval','myReports','auditReports','followUp','ceoMyTasks'].includes(name)) {
    document.getElementById('workMenu').style.display = 'block';
    const arr = document.getElementById('work-arrow');
    if (arr) arr.style.transform = 'rotate(90deg)';
  }
  if (['performance','notices','tickets'].includes(name)) {
    const cm = document.getElementById('companyMenu');
    if (cm) cm.style.display = 'block';
    const arr = document.getElementById('company-arrow');
    if (arr) arr.style.transform = 'rotate(90deg)';
  }
  if (['attendance','leaves','holidays','hrPolicy'].includes(name) || (name === 'attReport' && currentUser.role !== 'ceo')) {
    const hrMenuEl = document.getElementById('hrMenu');
    if (hrMenuEl) hrMenuEl.style.display = 'block';
    const arr = document.getElementById('hr-arrow');
    if (arr) arr.style.transform = 'rotate(90deg)';
  }
if (currentUser.role === 'ceo' && ['allTasks','employees','attReport','leaveApprove'].includes(name)) {
    document.getElementById('ceoMenu').style.display = 'block';
    const arr = document.getElementById('ceo-arrow');
    if (arr) arr.style.transform = 'rotate(90deg)';
  }
  if (['offerLetters','salarySlips','salaryStructure'].includes(name) && currentUser.role !== 'ceo') {
    const hm = document.getElementById('hrMenu'); if (hm) hm.style.display = 'block';
    const harr = document.getElementById('hr-arrow'); if (harr) harr.style.transform = 'rotate(90deg)';
    const hpm = document.getElementById('hrPayrollMenu'); if (hpm) hpm.style.display = 'block';
    const hparr = document.getElementById('hr-payroll-arrow'); if (hparr) hparr.style.transform = 'rotate(90deg)';
  }
  if (['offerLetters','salarySlips','salaryStructure'].includes(name) && currentUser.role === 'ceo') {
    document.getElementById('ceoMenu').style.display = 'block';
    const arr = document.getElementById('ceo-arrow');
    if (arr) arr.style.transform = 'rotate(90deg)';
    const pm = document.getElementById('payrollMenu');
    if (pm) pm.style.display = 'block';
    const parr = document.getElementById('payroll-arrow');
    if (parr) parr.style.transform = 'rotate(90deg)';
  }
const el = document.getElementById('view-' + name);
  if (el) { el.classList.add('active'); el.style.display = 'block'; }
  const navBtn = (currentUser && currentUser.role !== 'ceo' && document.querySelector(`[onclick="showView('${name}', 'hr')"]`)) || document.querySelector(`[onclick="showView('${name}')"]`);
  if (navBtn) navBtn.classList.add('active');
  const titles = viewTitles[name] || [name,''];
  document.getElementById('topbarTitle').textContent = titles[0];
  document.getElementById('topbarSub').textContent = titles[1];

  if (name === 'home') loadHome();
  if (name === 'tasks') loadMyTasks();
  if (name === 'attendance') { loadAttendance(); initAttMonth(); }
  if (name === 'leaves') loadLeaves();
  if (name === 'notices') loadNotices();
  if (name === 'allTasks') loadAllTasks();
  if (name === 'employees') loadEmployees();
  if (name === 'attReport') {
    const now = new Date();
    document.getElementById('att-month-filter').value = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0');
    loadAttReport();
  }
  if (name === 'leaveApprove') loadLeaveApprovals();
  if (name === 'reportsApproval') loadReportsApproval();
  if (name === 'ceoMyTasks') loadCeoMyTasks();
  if (name === 'myReports') loadMyReports();
  if (name === 'auditReports') loadAuditReports();
  if (name === 'followUp') loadFollowUp();
  if (name === 'seniorReview') loadSeniorReview();
  if (name === 'myProfile') loadMyProfile();
if (name === 'performance') { loadPerformance(); loadPerformancePanel(); }
  if (name === 'tickets') loadTickets();
  if (name === 'holidays') loadHolidays();
  if (name === 'hrPolicy') loadHRPolicies();
  if (name === 'projects') loadProjects();
  if (name === 'helpRequest') loadHelpRequests();
  if (name === 'regularization') loadAllRegularizations();
if (name === 'documents') {
    if (currentUser.role === 'ceo') loadAllDocuments();
    else loadMyDocs();
}
if (name === 'offerLetters') loadOfferLetters();
  if (name === 'salaryStructure') loadSalaryStructure();
  if (name === 'salarySlips') loadSalarySlips();
    if (name === 'calendar') loadCalendar();
if (name === 'expenses') loadExpenses();
  if (name === 'invoices') loadInvoices();
  if (name === 'officeExpenses') loadOfficeExpenses();
  if (name === 'compliance') loadCompliance();
  if (name === 'attendance') loadMyRegularizations();
if (name === 'clientsList') loadClientsList();
if (name === 'clientProjects') loadClientProjectsAll();
if (name === 'clientVisits') loadClientVisitsAll();
if (name === 'pendingPayments') loadPendingPayments();
  if (name === 'leadsManagement') loadLeadsManagement();    
}
function openClientCrmWithRole() {
  const fullAccessEmails = ['alisha@sayashvastu.com', 'ritika@sayashvastu.com'];
  const accessLevel = (currentUser.role === 'ceo' || fullAccessEmails.includes(currentUser.email)) ? 'full' : 'limited';
  window.open(`https://crm.sayashvastu.com?access=${accessLevel}`, '_blank');
}

async function loadClientVisitsAll() {
  const el = document.getElementById('view-clientVisits');
  el.innerHTML = `
    <div class="page-header"><h2>🏗️ Site Visit / MOM</h2><p>All client site visits</p></div>
    <div id="siteVisitSummary" style="margin-bottom:20px"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
      <input id="svSearch" placeholder="🔍 Search client, project, visitor, location..." oninput="applySvFilters()"
        style="flex:1;min-width:200px;padding:10px 14px;border:1px solid var(--border);border-radius:9px;font:inherit;font-size:13px;background:#fff">
      <select id="svClientFilter" onchange="applySvFilters()" style="padding:10px 14px;border:1px solid var(--border);border-radius:9px;font:inherit;font-size:13px;background:#fff"><option value="">All clients</option></select>
      <select id="svVisitorFilter" onchange="applySvFilters()" style="padding:10px 14px;border:1px solid var(--border);border-radius:9px;font:inherit;font-size:13px;background:#fff"><option value="">All visitors</option></select>
      <input type="date" id="svDateFilter" onchange="applySvFilters()" style="padding:9px 12px;border:1px solid var(--border);border-radius:9px;font:inherit;font-size:13px;background:#fff">
      <button type="button" class="btn btn-outline btn-sm" onclick="clearSvFilters()">Clear</button>
    </div>
    <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:16px">
      <div id="svKindTabs" style="display:flex;gap:6px;background:#f1f3f8;padding:4px;border-radius:999px"></div>
      <div>
      <button class="btn btn-outline" style="margin-right:8px" onclick="openAddVisitEmpGlobal('Meeting')">🤝 Add Meeting</button>
      <button class="btn btn-gold" onclick="openAddVisitEmpGlobal()">➕ Add Site Visit</button>
      </div>
    </div>
    <div id="clientVisitsList"></div>
  `;
  if (!(await clientCrmReady())) { showCrmReconnect('clientVisitsList', loadClientVisitsAll); return; }
  let data, _svErr;
  try {
    ({ data, error: _svErr } = await _crmTimeout(sbClient.from('site_visits').select('*, clients(name)').order('visit_date', { ascending: false }), 15000));
  } catch (e) { _svErr = e; }
  if (_svErr) { showCrmReconnect('clientVisitsList', loadClientVisitsAll, _svErr.message); return; }
  // Ensure correct date-wise sorting (parses actual date, newest first)
  if (data && data.length) {
    data.sort((a, b) => {
      const parseDate = (d) => {
        if (!d) return 0;
        const parts = d.includes('-') && d.split('-')[0].length <= 2 ? d.split('-').reverse().join('-') : d;
        return new Date(parts).getTime() || 0;
      };
      return parseDate(b.visit_date) - parseDate(a.visit_date);
    });
  }

// Build summary: total visits + per-employee breakdown (split combined visitor names)
  const totalVisits = (data || []).length;
  const empCounts = {};
  (data || []).forEach(v => {
    const names = (v.visited_by || 'Unknown').split(',').map(n => n.trim()).filter(Boolean);
    names.forEach(name => {
      empCounts[name] = (empCounts[name] || 0) + 1;
    });
  });
  const sortedEmps = Object.entries(empCounts).sort((a,b) => b[1] - a[1]);

  document.getElementById('siteVisitSummary').innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <div class="panel-title">📊 Site Visit Summary</div>
        <span class="badge b-navy">${totalVisits} Total Visits</span>
      </div>
      <div class="panel-body" style="padding:0">
        ${!sortedEmps.length ? '<div style="text-align:center;color:var(--muted);font-size:13px;padding:20px">No visits recorded yet</div>' : `
        <table style="width:100%;border-collapse:collapse;font-size:13px">
          <thead>
<tr style="background:#f8f9fc;border-bottom:1px solid var(--border)">
              <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">Client</th>
              <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">Project</th>
              <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">Date</th>
            </tr>
          </thead>
          <tbody>
            ${sortedEmps.map(([name, count]) => `
              <tr style="border-bottom:1px solid #f5f6fa">
                <td style="padding:10px 16px">
                  <div style="display:flex;align-items:center;gap:8px">
                    <div class="av" style="width:26px;height:26px;font-size:10px;background:var(--navy)">${esc(name).substring(0,2).toUpperCase()}</div>
                    <span style="font-weight:600;color:var(--navy)">${esc(name)}</span>
                  </div>
                </td>
                <td style="padding:10px 16px"><span class="badge b-blue">${count} visit${count>1?'s':''}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        `}
      </div>
    </div>
  `;
  if (!data?.length) {
    document.getElementById('clientVisitsList').innerHTML = '<div class="empty-state"><div class="empty-icon">🏗️</div><div class="empty-title">No site visits yet</div></div>';
    return;
  }
    window._svAll = data;
  // Contact person from the Project Tracker: same client + visit date first, else the client's latest contact
  try {
    const { data: _pr } = await sbClient.from('project_records').select('client_id, site_visit_date, contact_person, created_at')
      .not('contact_person', 'is', null).order('created_at', { ascending: false }).limit(5000);
    const byDay = {}, byClient = {};
    (_pr || []).forEach(r => {
      const cp = String(r.contact_person || '').trim(); if (!cp) return;
      if (r.site_visit_date) { const k = r.client_id + '|' + String(r.site_visit_date).slice(0, 10); if (!byDay[k]) byDay[k] = cp; }
      if (!byClient[r.client_id]) byClient[r.client_id] = cp;
    });
    data.forEach(v => {
      v._contact = (v.contact_person || '').trim() || byDay[v.client_id + '|' + String(v.visit_date || '').slice(0, 10)] || '';
    });
  } catch (e) { console.error('contact lookup failed', e); }
  const cfSel = document.getElementById('svClientFilter');
  if (cfSel) {
    const names = [...new Set(data.map(v => v.clients?.name || '(No client)'))].sort();
    cfSel.innerHTML = '<option value="">All clients</option>' + names.map(n => `<option>${esc(n)}</option>`).join('');
  }
  const vfSel = document.getElementById('svVisitorFilter');
  if (vfSel) {
    const visitors = [...new Set(data.flatMap(v => (v.visited_by || '').split(',').map(n => n.trim()).filter(Boolean)))].sort();
    vfSel.innerHTML = '<option value="">All visitors</option>' + visitors.map(n => `<option>${esc(n)}</option>`).join('');
  }
  applySvFilters();
}
// Site visits and meetings shown separately: meetings are entries of type Meeting, Head Office, Telephonic or Mail / Zoom
window._svKind = window._svKind || 'visit';
function svIsMeeting(v){ return /meeting|head\s*office|telephon|mail|zoom|online|phone/i.test(String(v.visit_type || '')); }
function setSvKind(k){ window._svKind = k; applySvFilters(); }
function renderSvTabs(list){
  const el = document.getElementById('svKindTabs'); if (!el) return;
  const nM = list.filter(svIsMeeting).length, nV = list.length - nM;
  const b = (k, t, n) => `<button type="button" onclick="setSvKind('${k}')" style="border:0;border-radius:999px;padding:7px 16px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;${window._svKind === k ? 'background:var(--navy);color:#fff' : 'background:transparent;color:var(--muted)'}">${t} <span style="opacity:.8">${n}</span></button>`;
  el.innerHTML = b('visit', '🏗️ Site Visits', nV) + b('meet', '🤝 Meetings', nM);
}

function renderClientVisits(list, expand){
  const groups = {};
  (list || []).forEach(v => {
    const key = v.clients?.name || '(No client)';
    (groups[key] = groups[key] || []).push(v);
  });
  const parseD = d => { if(!d) return 0; const p = (d.includes('-') && d.split('-')[0].length<=2) ? d.split('-').reverse().join('-') : d; return new Date(p).getTime() || 0; };
  // clients A to Z (inside each client, newest first)
  const clientKeys = Object.keys(groups).sort((a,b) => a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true }));
  const _meet = window._svKind === 'meet', _unit = _meet ? 'meeting' : 'visit';
  const th = (_meet ? ['Client','Projects discussed','Date','Mode','Attended by','Client attendees','Discussion','Decisions','Next follow-up','Action']
                    : ['Client','Project','Date','Type','Visited By','Location','Reference','Description','Suggestions','Contact Person','Action']).map(h=>`<th style="position:sticky;top:0;z-index:2;background:#f8f9fc;padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">${h}</th>`).join('');
  let body = '';
  clientKeys.forEach((ck, gi) => {
    const visits = groups[ck].slice().sort((a,b)=>parseD(b.visit_date)-parseD(a.visit_date));
    const gkey = 'g'+gi;
    body += `
      <tr class="grp-head" data-key="${gkey}" onclick="toggleGrp('${gkey}')" style="cursor:pointer;background:#f4f6fb;border-bottom:1px solid var(--border)">
        <td colspan="11" style="padding:11px 14px;font-weight:700;color:var(--navy)">
          <span id="caret-${gkey}" style="display:inline-block;width:14px">${expand?'▾':'▸'}</span>${esc(ck)}
          <span class="badge b-blue" style="margin-left:8px">${visits.length} ${_unit}${visits.length>1?'s':''}</span>
          <span style="color:var(--muted);font-weight:500;font-size:11px;margin-left:8px">latest: ${fmtDate(visits[0].visit_date)}</span>
        </td>
      </tr>`;
    const _cut = (t, n) => t ? esc(String(t).substring(0, n)) + (String(t).length > n ? '...' : '') : '-';
    visits.forEach(v => {
      if (_meet) {
        const _mode = (v.location && /office|online|zoom|meet|phone/i.test(v.location)) ? v.location : (v.visit_type || 'Meeting');
        body += `
        <tr class="grp-row" data-grp="${gkey}" style="display:${expand?'':'none'};border-bottom:1px solid #f5f6fa">
          <td style="padding:9px 14px;font-weight:600;color:var(--navy)">${esc(v.clients?.name||'-')}</td>
          <td style="padding:9px 14px;color:var(--muted)">${esc(v.project_name||'-')}${v.sub_project_name ? ' / ' + esc(v.sub_project_name) : ''}</td>
          <td style="padding:9px 14px">${fmtDate(v.visit_date)}</td>
          <td style="padding:9px 14px"><span class="badge b-navy" style="font-size:10px">${esc(_mode)}</span></td>
          <td style="padding:9px 14px"><span class="badge b-blue">${esc(v.visited_by||'-')}</span></td>
          <td style="padding:9px 14px;max-width:180px">${v.contact_person || v._contact ? esc(v.contact_person || v._contact) : '-'}</td>
          <td style="padding:9px 14px;max-width:220px">${_cut(v.discussion || v.remarks, 60)}</td>
          <td style="padding:9px 14px;max-width:200px">${_cut(v.pointers, 50)}</td>
          <td style="padding:9px 14px;white-space:nowrap">${v.next_steps ? esc(String(v.next_steps).replace(/^Follow-up on\s*/i, '')) : '-'}</td>
          <td style="padding:9px 14px;white-space:nowrap"><button class="btn btn-sm btn-outline" onclick="event.stopPropagation();openEditSiteVisit('${v.id}')" style="margin-right:6px">✏️</button><button class="btn btn-sm" onclick="event.stopPropagation();deleteSiteVisitGlobal('${v.id}')" style="background:#fdf0ee;color:var(--red);border:1px solid #f5c6c0">🗑️</button></td>
        </tr>`;
        return;
      }
      body += `
        <tr class="grp-row" data-grp="${gkey}" style="display:${expand?'':'none'};border-bottom:1px solid #f5f6fa">
          <td style="padding:9px 14px;font-weight:600;color:var(--navy)">${esc(v.clients?.name||'-')}</td>
          <td style="padding:9px 14px;color:var(--muted)">${esc(v.project_name||'-')}${v.sub_project_name ? ' / ' + esc(v.sub_project_name) : ''}</td>
          <td style="padding:9px 14px">${fmtDate(v.visit_date)}</td>
          <td style="padding:9px 14px"><span class="badge b-navy" style="font-size:10px">${esc(v.visit_type||'-')}</span></td>
          <td style="padding:9px 14px"><span class="badge b-blue">${esc(v.visited_by||'-')}</span></td>
          <td style="padding:9px 14px;max-width:160px">${v.location ? locLinksHtml(v.location, true) : '-'}</td>
          <td style="padding:9px 14px;max-width:160px">${v.reference ? esc(v.reference) : '-'}</td>
          <td style="padding:9px 14px;max-width:200px">${esc((v.discussion||'-').substring(0,50))}${(v.discussion||'').length>50?'...':''}</td>
          <td style="padding:9px 14px;max-width:200px" title="${esc(v.suggestions || '')}">${_cut(v.suggestions, 60)}</td>
          <td style="padding:9px 14px;max-width:180px">${v._contact ? esc(v._contact) : '-'}</td>
          <td style="padding:9px 14px;white-space:nowrap"><button class="btn btn-sm btn-outline" onclick="event.stopPropagation();openEditSiteVisit('${v.id}')" style="margin-right:6px">✏️</button><button class="btn btn-sm" onclick="event.stopPropagation();deleteSiteVisitGlobal('${v.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button></td>
        </tr>`;
    });
  });
  document.getElementById('clientVisitsList').innerHTML = `
    <div class="panel">
      <div class="panel-body" style="padding:0;max-height:68vh;overflow:auto">
        <table style="width:100%;border-collapse:collapse;font-size:12px">
          <thead><tr style="border-bottom:1px solid var(--border)">${th}</tr></thead>
          <tbody>${body}</tbody>
        </table>
      </div>
    </div>`;
}

function toggleGrp(key){
  const rows = document.querySelectorAll(`#clientVisitsList tr[data-grp="${key}"]`);
  const caret = document.getElementById('caret-'+key);
  const open = caret && caret.textContent === '▾';
  rows.forEach(r => r.style.display = open ? 'none' : '');
  if (caret) caret.textContent = open ? '▸' : '▾';
}

async function deleteSiteVisitGlobal(visitId) {
  if (!confirm('Delete this site visit?')) return;
  const { error } = await sbClient.from('site_visits').delete().eq('id', visitId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Site visit deleted!', 'ok');
  loadClientVisitsAll();
}
function applySvFilters(){
  const q = (document.getElementById('svSearch')?.value || '').toLowerCase().trim();
  const cf = document.getElementById('svClientFilter')?.value || '';
  const df = document.getElementById('svDateFilter')?.value || '';
  const _p = n => String(n).padStart(2,'0');
  const toISO = d => { if(!d) return ''; const s2=(d.includes('-')&&d.split('-')[0].length<=2)?d.split('-').reverse().join('-'):d; const dt=new Date(s2); return isNaN(dt)?'':`${dt.getFullYear()}-${_p(dt.getMonth()+1)}-${_p(dt.getDate())}`; };
  const vf = document.getElementById('svVisitorFilter')?.value || '';
  let list = window._svAll || [];
  if (cf) list = list.filter(v => (v.clients?.name || '(No client)') === cf);
  if (vf) list = list.filter(v => (v.visited_by || '').split(',').map(n => n.trim()).includes(vf));
  if (df) list = list.filter(v => toISO(v.visit_date) === df);
  if (q) list = list.filter(v => `${v.clients?.name||''} ${v.project_name||''} ${v.sub_project_name||''} ${v.visited_by||''} ${v.location||''} ${v.discussion||''} ${v.suggestions||''} ${v.reference||''} ${v._contact||''}`.toLowerCase().includes(q));
  renderSvTabs(list);
  list = list.filter(v => window._svKind === 'meet' ? svIsMeeting(v) : !svIsMeeting(v));
  renderClientVisits(list, !!(q || cf || df || vf));
}
function clearSvFilters(){
  const a=document.getElementById('svSearch'); if(a) a.value='';
  const b=document.getElementById('svClientFilter'); if(b) b.value='';
  const c=document.getElementById('svDateFilter'); if(c) c.value='';
  const d=document.getElementById('svVisitorFilter'); if(d) d.value='';
  applySvFilters();
}
async function openEditSiteVisit(visitId) {
  const { data: v, error } = await sbClient.from('site_visits').select('*, clients(name)').eq('id', visitId).single();
  if (error || !v) { showToast('❌ Visit not found', 'err'); return; }
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="editVisitModal">
      <div class="modal" style="width:520px;max-width:95vw;max-height:90vh;overflow-y:auto">
        <div class="modal-title">✏️ Edit Site Visit — ${esc(v.clients?.name || '-')}</div>
        <div class="form-grid">
          <div class="field"><label>Project</label><input id="ev-project" value="${esc(v.project_name || '')}"></div>
          <div class="field"><label>Sub-Project</label><input id="ev-subproject" value="${esc(v.sub_project_name || '')}"></div>
          <div class="field"><label>Visit Date</label><input type="date" id="ev-date" value="${v.visit_date || ''}"></div>
          <div class="field"><label>Type</label>
            <select id="ev-type">
              ${(() => { const opts = ['Site Visit','Meeting','Head Office','Telephonic','Mail / Zoom']; if (v.visit_type && !opts.includes(v.visit_type)) opts.push(v.visit_type); return opts.map(t => `<option ${v.visit_type===t?'selected':''}>${t}</option>`).join(''); })()}
            </select>
          </div>
          <div class="field"><label>Visited By</label><input id="ev-by" value="${esc(v.visited_by || '')}" placeholder="Comma separated names"></div>
          <div class="field" style="grid-column:1/-1"><label>Location</label>
            <div id="ev-locs">${(() => {
              const _l = splitLocations(v.location);
              if (!_l.length) _l.push('');
              return _l.map((x, i) => i === 0
                ? `<input class="ev-loc" value="${esc(x)}" placeholder="Site address or Google Maps link">`
                : `<div style="display:flex;gap:6px;margin-top:6px"><input class="ev-loc" style="flex:1" value="${esc(x)}"><button type="button" class="btn btn-sm" onclick="this.parentElement.remove()" title="Remove" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">✕</button></div>`
              ).join('');
            })()}</div>
            <button type="button" class="btn btn-outline btn-sm" onclick="addLocationRow('ev-locs','ev-loc')" style="margin-top:6px;font-size:11px">➕ Add another location</button>
          </div>
          <div class="field"><label>Reference</label><input id="ev-reference" value="${esc(v.reference || '')}"></div>
          <div class="field"><label>Contact Person</label><input id="ev-contact" value="${esc(v.contact_person || '')}" placeholder="Who you met / spoke to"></div>
          <div class="field"><label>Description / Discussion</label><textarea id="ev-discussion" rows="3">${esc(v.discussion || '')}</textarea></div>
          <div class="field"><label>Suggestions</label><textarea id="ev-suggestions" rows="3">${esc(v.suggestions || '')}</textarea></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="document.getElementById('editVisitModal').remove()">Cancel</button>
          <button class="btn btn-gold" onclick="saveEditSiteVisit('${v.id}')">💾 Save Changes</button>
        </div>
      </div>
    </div>
  `);
}

async function saveEditSiteVisit(visitId) {
  const upd = {
    project_name: document.getElementById('ev-project').value.trim() || null,
    sub_project_name: document.getElementById('ev-subproject').value.trim() || null,
    visit_date: document.getElementById('ev-date').value || null,
        visit_type: document.getElementById('ev-type').value,
    visited_by: document.getElementById('ev-by').value.trim() || null,
    location: [...document.querySelectorAll('#ev-locs .ev-loc')].flatMap(i => splitLocations(i.value)).join(' | ') || null,
    discussion: document.getElementById('ev-discussion').value.trim() || null,
    suggestions: document.getElementById('ev-suggestions').value.trim() || null,
    reference: document.getElementById('ev-reference').value.trim() || null,
    contact_person: (document.getElementById('ev-contact')?.value || '').trim() || null
  };
  // Capture old client_id + date to locate the linked tracker record before it changes
  let _svOld = null;
  try { const { data: _d } = await sbClient.from('site_visits').select('client_id, visit_date, project_name, created_at').eq('id', visitId).single(); _svOld = _d; } catch (e) {}
  const { error } = await sbClient.from('site_visits').update(upd).eq('id', visitId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  // Keep Project Tracker in sync on edit. Find the linked record by client + visit date;
  // if several share that date, narrow by project / sub-project. Update only when exactly one remains.
  let _synced = false;
  try {
    if (_svOld && _svOld.client_id) {
      let _m = [];
      if (_svOld.visit_date) {
        const { data: _m0 } = await sbClient.from('project_records')
          .select('id, project_name, sub_project_name, record_type')
          .eq('client_id', _svOld.client_id).eq('site_visit_date', _svOld.visit_date);
        _m = _m0 || [];
      }
      // Fallback: the tracker row saved together with this visit (same client + project, created within 3 minutes)
      if (!_m.length && _svOld.created_at) {
        const _t = new Date(_svOld.created_at).getTime();
        const { data: _m1 } = await sbClient.from('project_records')
          .select('id, project_name, sub_project_name, record_type, created_at')
          .eq('client_id', _svOld.client_id)
          .gte('created_at', new Date(_t - 180000).toISOString()).lte('created_at', new Date(_t + 180000).toISOString());
        _m = (_m1 || []).filter(r => !_svOld.project_name || (r.project_name || '') === _svOld.project_name);
      }
      // "Multiple Projects" visit: its tracker records (one per project) were saved together, so match them by save time
      if (_svOld.project_name === 'Multiple Projects' && _svOld.created_at) {
        const _t = new Date(_svOld.created_at).getTime();
        const { data: _mp } = await sbClient.from('project_records').select('id')
          .eq('client_id', _svOld.client_id)
          .gte('created_at', new Date(_t - 180000).toISOString()).lte('created_at', new Date(_t + 180000).toISOString());
        if (_mp && _mp.length) {
          const { data: _cl2 } = await sbClient.from('clients').select('name').eq('id', _svOld.client_id).single();
          const _teamCol = (_cl2 && _cl2.name === 'Signature Global') ? 'sg_team_visitor' : 'visited_by';
          const { error: _me } = await sbClient.from('project_records')
            .update({ site_visit_date: upd.visit_date, [_teamCol]: upd.visited_by })
            .in('id', _mp.map(r => r.id));
          if (!_me) _synced = true; else console.error('tracker sync error:', _me.message);
        }
        _m = [];
      }
      if (_m.length > 1 && upd.project_name) { const f = _m.filter(r => (r.project_name || '') === upd.project_name); if (f.length) _m = f; }
      if (_m.length > 1) { const f = _m.filter(r => (r.sub_project_name || null) === (upd.sub_project_name || null)); if (f.length) _m = f; }
      if (_m.length > 1) { const f = _m.filter(r => r.record_type === 'Site Visit'); if (f.length) _m = f; }
      if (_m.length === 1) {
        const { data: _cl } = await sbClient.from('clients').select('name').eq('id', _svOld.client_id).single();
        const _cn = (_cl && _cl.name) || '';
        const _locs = splitLocations(upd.location);
        const _tu = { site_visit_date: upd.visit_date, contact_person: upd.contact_person };
        if (_cn === 'MAX Healthcare') {
          _tu.recommendation = upd.discussion; _tu.location_links = _locs; _tu.visited_by = upd.visited_by;
        } else if (_cn === 'Signature Global') {
          _tu.sayash_observation = upd.discussion; _tu.vastu_points_raised = upd.suggestions || null; _tu.site_plan_link = upd.location; _tu.sg_team_visitor = upd.visited_by;
        } else {
          _tu.recommendation = upd.discussion; _tu.comments = upd.suggestions || null;
          _tu.location_link = upd.location; _tu.visited_by = upd.visited_by;
        }
        const { error: _te } = await sbClient.from('project_records').update(_tu).eq('id', _m[0].id);
        if (!_te) _synced = true; else console.error('tracker sync error:', _te.message);
      }
    }
  } catch (e) { console.error('tracker sync on edit failed:', e); }
  if (!_synced) showToast('⚠️ Visit updated, but the matching Project Tracker record was not found — please update it there too', 'warn');
  showToast('✅ Site visit updated!', 'ok');
  document.getElementById('editVisitModal').remove();
  loadClientVisitsAll();
}
// ═══════════════════════════════════════════
//  VOICE NOTES RECORDING
// ═══════════════════════════════════════════
window._voiceRecordings = {};
window._mediaRecorder = null;
window._recordingChunks = [];

async function toggleVoiceRecording(prefix) {
  const btn = document.getElementById(prefix + 'RecordBtn');
  if (!window._mediaRecorder || window._mediaRecorder.state === 'inactive') {
    // Start recording
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      window._mediaRecorder = new MediaRecorder(stream);
      window._recordingChunks = [];

      window._mediaRecorder.ondataavailable = (e) => window._recordingChunks.push(e.data);
      window._mediaRecorder.onstop = () => {
        const blob = new Blob(window._recordingChunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        if (!window._voiceRecordings[prefix]) window._voiceRecordings[prefix] = [];
        window._voiceRecordings[prefix].push({ blob, url, id: Date.now() });
        renderVoiceNotesList(prefix);
        stream.getTracks().forEach(track => track.stop());
      };

      window._mediaRecorder.start();
      // Live speech-to-text — fills Site Description while you speak (voice note still saved)
      try {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SR) {
          const field = document.getElementById(prefix + '-discussion');
          const baseText = field ? field.value : '';
          const rec = new SR();
          rec.lang = window._voiceLang || 'en-IN';
          rec.continuous = true;
          rec.interimResults = true;
          let finalText = '';
          rec.onresult = (e) => {
            let interim = '';
            for (let i = e.resultIndex; i < e.results.length; i++) {
              const t = e.results[i][0].transcript;
              if (e.results[i].isFinal) finalText += t + ' '; else interim += t;
            }
            if (field) field.value = (baseText ? baseText + ' ' : '') + finalText + interim;
          };
          rec.onerror = () => {};
          rec.start();
          window._speechRec = rec;
        } else {
          showToast('ℹ️ Live transcription not supported on this browser — voice note still saved', 'warn');
        }
      } catch (e2) {}
      btn.textContent = '⏹️ Stop Recording';
      btn.classList.add('btn-red');
      btn.classList.remove('btn-outline');
    } catch (err) {
      showToast('❌ Microphone access denied or unavailable', 'err');
    }
  } else {
    // Stop recording
    window._mediaRecorder.stop();
    try { if (window._speechRec) { window._speechRec.stop(); window._speechRec = null; } } catch(e){}
    btn.textContent = '🎙️ Record Voice Note';
    btn.classList.remove('btn-red');
    btn.classList.add('btn-outline');
  }
}

function renderVoiceNotesList(prefix) {
  const listEl = document.getElementById(prefix + 'VoiceList');
  if (!listEl) return;
  const recordings = window._voiceRecordings[prefix] || [];
  listEl.innerHTML = recordings.map((r, i) => `
    <div style="display:flex;align-items:center;gap:8px;padding:6px 10px;background:#f8f9fc;border-radius:8px">
      <audio src="${r.url}" controls style="height:32px;flex:1"></audio>
      <button type="button" onclick="deleteVoiceNote('${prefix}', ${r.id})" style="background:#fdf0ee;color:var(--red);border:1px solid var(--red-bg);border-radius:6px;padding:4px 8px;font-size:11px;cursor:pointer">🗑️</button>
    </div>
  `).join('');
}

function deleteVoiceNote(prefix, id) {
  window._voiceRecordings[prefix] = (window._voiceRecordings[prefix] || []).filter(r => r.id !== id);
  renderVoiceNotesList(prefix);
}

async function uploadVoiceNotes(prefix) {
  const recordings = window._voiceRecordings[prefix] || [];
  if (!recordings.length) return [];
  const urls = [];
  for (const r of recordings) {
    const path = `voice-notes/${Date.now()}_${Math.random().toString(36).substring(7)}.webm`;
    const { error } = await sbClient.storage.from('client-documents').upload(path, r.blob);
    if (!error) {
      const { data: urlData } = sbClient.storage.from('client-documents').getPublicUrl(path);
      urls.push(urlData.publicUrl);
    }
  }
  return urls;
}
function toggleVisitorSelect(checkbox) {
  window._avgSelectedVisitors = window._avgSelectedVisitors || [];
  const name = checkbox.value;
  const chipId = 'visitor-chip-' + name.replace(/[^a-z0-9]/gi,'_');
  const chip = document.getElementById(chipId);

  if (checkbox.checked) {
    if (!window._avgSelectedVisitors.includes(name)) window._avgSelectedVisitors.push(name);
    if (chip) { chip.style.background='var(--gold)'; chip.style.borderColor='var(--gold)'; chip.style.color='var(--navy)'; chip.style.fontWeight='700'; }
  } else {
    window._avgSelectedVisitors = window._avgSelectedVisitors.filter(n => n !== name);
    if (chip) { chip.style.background='var(--bg)'; chip.style.borderColor='var(--border)'; chip.style.color='var(--text)'; chip.style.fontWeight='400'; }
  }
}
function toggleAssigneeSelect(checkbox) {
  window._avgSelectedAssignees = window._avgSelectedAssignees || [];
  const name = checkbox.value;
  const chipId = 'assignee-chip-' + name.replace(/[^a-z0-9]/gi,'_');
  const chip = document.getElementById(chipId);

  if (checkbox.checked) {
    if (!window._avgSelectedAssignees.includes(name)) window._avgSelectedAssignees.push(name);
    if (chip) { chip.style.background='var(--gold)'; chip.style.borderColor='var(--gold)'; chip.style.color='var(--navy)'; chip.style.fontWeight='700'; }
  } else {
    window._avgSelectedAssignees = window._avgSelectedAssignees.filter(n => n !== name);
    if (chip) { chip.style.background='var(--bg)'; chip.style.borderColor='var(--border)'; chip.style.color='var(--text)'; chip.style.fontWeight='400'; }
  }
}
function renderAvgCal(y, m){
  window._avgCalY = y; window._avgCalM = m;
  const el = document.getElementById('avg-cal'); if (!el) return;
  const first = new Date(y, m, 1);
  const startDow = (first.getDay() + 6) % 7;
  const dim = new Date(y, m + 1, 0).getDate();
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const t = new Date(); const _p = n => String(n).padStart(2,'0');
  const todayStr = `${t.getFullYear()}-${_p(t.getMonth()+1)}-${_p(t.getDate())}`;
  const dow = ['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<div style="text-align:center;font-size:10px;color:var(--muted);font-weight:700">${x}</div>`).join('');
  let cells = '';
  for (let i=0;i<startDow;i++) cells += '<div></div>';
  for (let d=1; d<=dim; d++){
    const ds = `${y}-${_p(m+1)}-${_p(d)}`;
    const sel = window._avgDates && window._avgDates.has(ds);
    cells += `<div onclick="toggleAvgDate('${ds}')" style="text-align:center;padding:6px 0;border-radius:6px;cursor:pointer;font-size:12px;${sel?'background:var(--gold);color:var(--navy);font-weight:700':(ds===todayStr?'border:1px solid var(--gold)':'')}">${d}</div>`;
  }
  el.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <button type="button" class="btn btn-sm btn-outline" onclick="avgCalNav(-1)">‹</button>
      <span style="font-weight:700;font-size:13px">${months[m]} ${y}</span>
      <button type="button" class="btn btn-sm btn-outline" onclick="avgCalNav(1)">›</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px">${dow}${cells}</div>`;
  renderAvgDateChips();
}
function avgCalNav(delta){ let m=window._avgCalM+delta, y=window._avgCalY; if(m<0){m=11;y--;} if(m>11){m=0;y++;} renderAvgCal(y,m); }
function toggleAvgDate(ds){ if(!window._avgDates) window._avgDates=new Set(); if(window._avgDates.has(ds)) window._avgDates.delete(ds); else window._avgDates.add(ds); renderAvgCal(window._avgCalY, window._avgCalM); }
function renderAvgDateChips(){
  const w = document.getElementById('avg-date-chips'); if(!w) return;
  const arr = [...(window._avgDates||[])].sort();
  w.innerHTML = arr.length ? arr.map(d=>`<span class="badge b-navy" style="margin:2px;display:inline-block">${fmtDate(d)} <span onclick="toggleAvgDate('${d}')" style="cursor:pointer;font-weight:700">✕</span></span>`).join('') : '<span style="font-size:11px;color:var(--muted)">No date selected — calendar se dates chuno</span>';
}

function addVisitDateField(){
  const wrap = document.getElementById('avg-date-list');
  if (!wrap) return;
  const row = document.createElement('div');
  row.style.display = 'flex'; row.style.gap = '6px'; row.style.marginBottom = '6px';
  row.innerHTML = '<input type="date" class="avg-date-input" style="flex:1"><button type="button" class="btn btn-sm" onclick="this.parentElement.remove()" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">✕</button>';
  wrap.appendChild(row);
}

// Multiple site locations in one visit — stored in site_visits.location joined with " | "
function avgAddLocation() { addLocationRow('avg-locs', 'avg-loc'); }
function addLocationRow(wrapId, cls) {
  const wrap = document.getElementById(wrapId);
  if (!wrap) return;
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:6px;margin-top:6px';
  row.innerHTML = '<input class="' + cls + '" style="flex:1" placeholder="Another site address or Google Maps link">'
    + '<button type="button" class="btn btn-sm" onclick="this.parentElement.remove()" title="Remove" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">✕</button>';
  wrap.appendChild(row);
  row.querySelector('input').focus();
}
// Accepts "a | b", newlines, or several URLs pasted together with spaces
function splitLocations(loc) {
  const t = String(loc || '').trim();
  if (!t) return [];
  const out = [];
  t.split(/\s*\|\s*|\n+/).map(x => x.trim()).filter(Boolean).forEach(p => {
    const urls = p.match(/https?:\/\/[^\s,|]+/gi);
    if (urls && urls.length > 1) urls.forEach(u => out.push(u)); else out.push(p);
  });
  return out;
}
// Render one or more locations as Maps links
function locLinksHtml(loc, compact) {
  const list = splitLocations(loc);
  if (!list.length) return '';
  return list.map((l, i) => {
    const isUrl = /^https?:\/\//i.test(l);
    const label = isUrl ? (list.length > 1 ? 'Location ' + (i + 1) : 'Open in Maps') : esc(l);
    return compact
      ? `<a href="${mapsHref(l)}" target="_blank" title="${esc(l)}" style="color:var(--blue);font-weight:600;text-decoration:none;display:block;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">📍 ${label}</a>`
      : `<div style="font-size:12px"><a href="${mapsHref(l)}" target="_blank" style="color:var(--blue);font-weight:600;text-decoration:none">📍 ${label}</a></div>`;
  }).join('');
}

// Add Meeting: the same form with only the fields a meeting needs
function avgMeetingMode() {
  const fieldOf = id => { const el = document.getElementById(id); return el ? el.closest('.field') : null; };
  const hide = id => { const f = fieldOf(id); if (f) f.style.display = 'none'; };
  const label = (id, t, ph) => { const f = fieldOf(id), l = f && f.querySelector('label'), el = document.getElementById(id); if (l) l.textContent = t; if (ph && el) el.placeholder = ph; };
  ['avg-subproject-search', 'avg-layout-date', 'avg-city', 'avg-restype', 'avg-family', 'avg-contact-phone', 'avg-location', 'avg-reference',
   'avg-suggestions', 'avg-photo-cam', 'avg-billing-status', 'avgRecordBtn', 'avg-drone-url', 'avg-drone-caption'].forEach(hide);
  label('avg-project-search', 'Projects discussed (optional)');
  label('avg-cal', 'Meeting date *');
  label('avg-by-list', 'Attended by (our team) *');
  label('avg-assign-list', 'Assign follow-up to (optional)');
  label('avg-contact', 'Client side attendees', 'e.g. Sahil Dhingra, Ujjwal Gupta');
  label('avg-discussion', 'Discussion / Agenda', 'What was discussed...');
  label('avg-pointers', 'Decisions & action points', 'What was decided, who does what...');
  label('avgFile', 'MOM file (optional)');
  label('avg-onedrive-link', 'Or MOM link (optional)');
  const tf = fieldOf('avg-type');
  if (tf) {
    document.getElementById('avg-type').value = 'Meeting'; tf.style.display = 'none';
    tf.insertAdjacentHTML('afterend', `<div class="field"><label>Meeting mode *</label><select id="avg-meet-mode">
        <option>At client office</option><option>At our office</option><option>Online (Zoom / Meet)</option><option>Phone call</option></select></div>
      <div class="field"><label>Next follow-up date</label><input type="date" id="avg-meet-fu"></div>`);
  }
  const sv = document.querySelector('#addVisitGlobalModal .modal-actions .btn-gold'); if (sv) sv.textContent = '💾 Save Meeting';
}
function openAddVisitEmpGlobal(kind) {
  window._avgPhotoFiles = [];
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="addVisitGlobalModal">
      <div class="modal">
        <div class="modal-title">${kind === 'Meeting' ? '🤝 Add Meeting' : '🏗️ Add Site Visit'}</div>
        <div class="form-grid cols-2">
<div class="field" style="grid-column:1/-1;position:relative"><label>Client *</label>
            <input id="avg-client" placeholder="Type or select client..." autocomplete="off" oninput="avgClientFilter()" onfocus="avgClientFilter()" onblur="setTimeout(avgClientHide,200)">
            <datalist id="avgClientList"></datalist>
            <div id="avgClientDropdown" style="display:none;position:absolute;left:0;right:0;z-index:60;background:#fff;border:1px solid var(--border);border-radius:8px;max-height:240px;overflow-y:auto;box-shadow:0 8px 24px rgba(0,0,0,.15);margin-top:2px"></div>
            <div id="avg-client-hint" style="display:none;margin-top:6px;font-size:12px;color:#4b5563;background:#f8fafc;border:1px solid var(--border);border-radius:6px;padding:6px 10px"></div>
          </div>
<div class="field" style="grid-column:1/-1">
  <label>Projects Visited (select all that apply)</label>
  <input id="avg-project-search" placeholder="🔍 Search projects..." style="margin-bottom:8px" oninput="filterProjectChips()">
  <div style="display:flex;gap:8px;margin-bottom:8px">
    <button type="button" class="btn btn-outline btn-sm" onclick="toggleAllProjects(true)">Select All</button>
    <button type="button" class="btn btn-outline btn-sm" onclick="toggleAllProjects(false)">Clear All</button>
    <span id="avg-project-count" style="font-size:11px;color:var(--muted);align-self:center;margin-left:auto"></span>
  </div>
  <div id="avg-project-list" style="display:flex;flex-direction:column;gap:2px;padding:6px;border:1.5px solid var(--border);border-radius:8px;min-height:44px;max-height:220px;overflow-y:auto;background:#fff">
    <span style="font-size:12px;color:var(--muted);padding:8px">Select a client first...</span>
  </div>
<input id="avg-project-new" placeholder="+ Add a new project (if not listed above)" style="margin-top:8px">
</div>
<div class="field" style="grid-column:1/-1">
  <label>Sub Projects (select all that apply)</label>
  <input id="avg-subproject-search" placeholder="🔍 Search sub projects..." style="margin-bottom:8px" oninput="filterSubProjectChips()">
  <div style="display:flex;gap:8px;margin-bottom:8px">
    <button type="button" class="btn btn-outline btn-sm" onclick="toggleAllSubProjects(true)">Select All</button>
    <button type="button" class="btn btn-outline btn-sm" onclick="toggleAllSubProjects(false)">Clear All</button>
    <span id="avg-subproject-count" style="font-size:11px;color:var(--muted);align-self:center;margin-left:auto"></span>
  </div>
  <div id="avg-subproject-list" style="display:flex;flex-direction:column;gap:2px;padding:6px;border:1.5px solid var(--border);border-radius:8px;min-height:44px;max-height:220px;overflow-y:auto;background:#fff">
    <span style="font-size:12px;color:var(--muted);padding:8px">Select a client first...</span>
  </div>
  <input id="avg-subproject-new" placeholder="+ Add a new sub project (if not listed above)" style="margin-top:8px">
</div>
          <div class="field" style="grid-column:1/-1"><label>Visit date(s): pick one or more dates on the calendar</label>
            <div id="avg-cal" style="border:1.5px solid var(--border);border-radius:8px;padding:10px;background:#fff;max-width:300px"></div>
            <div id="avg-date-chips" style="margin-top:8px"></div>
          </div>
          <div class="field"><label>Layout Received Date</label><input type="date" id="avg-layout-date"></div>
<div class="field" style="grid-column:1/-1"><label>Visited By</label>
  <div id="avg-by-list" style="display:flex;flex-wrap:wrap;gap:8px;padding:10px;border:1.5px solid var(--border);border-radius:8px;min-height:44px;background:#fff">
    <span style="font-size:12px;color:var(--muted)">Loading...</span>
  </div>
</div>
<div class="field" style="grid-column:1/-1"><label>Assign Report To *</label>
  <div id="avg-assign-list" style="display:flex;flex-wrap:wrap;gap:8px;padding:10px;border:1.5px solid var(--border);border-radius:8px;min-height:44px;background:#fff">
    <span style="font-size:12px;color:var(--muted)">Loading...</span>
  </div>
</div>
<div class="field"><label>Type</label>
            <select id="avg-type">
              <option>Site Visit</option>
              <option${kind === 'Meeting' ? ' selected' : ''}>Meeting</option>
              <option>Head Office</option>
              <option>Telephonic</option>
              <option>Mail / Zoom</option>
            </select>
          </div>
<div class="field"><label>City *</label>
            <input id="avg-city" list="avgCityList" placeholder="Select or type city">
            <datalist id="avgCityList">
              <option>Delhi</option><option>Noida</option><option>Gurugram</option>
              <option>Karnal</option><option>Bangalore</option><option>Bundi</option>
              <option>Panipat</option><option>Faridabad</option>
            </datalist>
          </div>
<div class="field"><label>Project Type *</label>
            <select id="avg-restype" required>
              <option value="">Select Type...</option>
              <option>Residential</option><option>Commercial</option><option>Industrial</option>
            </select>
          </div>
<div class="field" style="grid-column:1/-1"><label>Family Details (Optional)</label>
            <input id="avg-family" placeholder="e.g. Family of 4, joint family with 2 sons"></div>
          <div class="field"><label>Contact Person</label>
            <input id="avg-contact" placeholder="e.g. Mr. Sharma"></div>
          <div class="field"><label>Contact Phone (for follow-up)</label>
            <input id="avg-contact-phone" placeholder="e.g. 9876543210"></div>
          <div class="field" style="grid-column:1/-1"><label>Location</label>
            <div id="avg-locs"><input id="avg-location" class="avg-loc" placeholder="Site address or Google Maps link"></div>
            <button type="button" class="btn btn-outline btn-sm" onclick="avgAddLocation()" style="margin-top:6px;font-size:11px">➕ Add another location</button>
          </div>
          <div class="field" style="grid-column:1/-1"><label>Reference</label><input id="avg-reference" placeholder="e.g. Referred by Mr. Verma / Ref #123"></div>
          <div class="field" style="grid-column:1/-1"><label>Site Description</label><textarea id="avg-discussion" placeholder="Site description..."></textarea></div>
          <div class="field" style="grid-column:1/-1"><label>Vastu Suggestions</label><textarea id="avg-suggestions" placeholder="Suggestions given..."></textarea></div>
<div class="field" style="grid-column:1/-1"><label>Comments / Remarks</label><textarea id="avg-remarks" placeholder="Any comments or remarks..."></textarea></div>
          <div class="field" style="grid-column:1/-1"><label>📍 Pointers (key points / observations)</label><textarea id="avg-pointers" placeholder="Key pointers from the visit..."></textarea></div>
          <div class="field" style="grid-column:1/-1"><label>📸 Site Photos</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px">
              <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('avg-photo-cam').click()">📷 Take Photo</button>
              <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('avg-photo-gal').click()">🖼️ Gallery</button>
              <button type="button" class="btn btn-outline btn-sm" id="avg-photo-dl" onclick="avgDownloadAllPhotos()" style="display:none">⬇ Download all</button>
              <span id="avg-photo-count" style="font-size:11px;color:var(--muted);align-self:center"></span>
            </div>
            <input type="file" id="avg-photo-cam" accept="image/*" capture="environment" style="display:none" onchange="avgAddPhotos(this.files);this.value=''">
            <input type="file" id="avg-photo-gal" accept="image/*" multiple style="display:none" onchange="avgAddPhotos(this.files);this.value=''">
            <div id="avgPhotoPreview" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px"></div>
            <div style="font-size:11px;color:var(--muted);margin-top:4px">Add photos one at a time with Take Photo (remove with × to retake), or pick several from Gallery</div>
          </div>
          <div class="field" style="grid-column:1/-1;background:#fff8e6;border:1px solid #f0d98c;border-radius:8px;padding:10px 12px">
            <label style="margin:0;font-weight:600">🧾 Billing Status</label>
            <select id="avg-billing-status" style="margin-top:6px">
              <option value="Nil">Nil — No billing for this visit</option>
              <option value="As Per Contract">As Per Contract — Covered under contract</option>
              <option value="To Raise">To Raise — Bill needs to be raised</option>
              <option value="Raised">Raised — Already raised</option>
            </select>
            <div style="font-size:11px;color:var(--muted);margin-top:4px">Selecting "To Raise" notifies Alisha and adds it to the billing queue.</div>
          </div>
          <div class="field" style="grid-column:1/-1">
            <label>🎙️ Voice Notes (Optional)</label>
            <div id="avgVoiceList" style="display:flex;flex-direction:column;gap:8px;margin-bottom:8px"></div>
            <button type="button" class="btn btn-outline btn-sm" id="avgRecordBtn" onclick="toggleVoiceRecording('avg')">🎙️ Record Voice Note</button>
            <div style="font-size:11px;color:var(--muted);margin-top:4px">Short on time? Record a voice note. Whoever gets the task can listen to it.</div>
          </div>
          <div class="field" style="grid-column:1/-1"><label>Upload Report File (Optional)</label>
            <div class="upload-zone" onclick="document.getElementById('avgFile').click()">
              <input type="file" id="avgFile" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onchange="document.getElementById('avgFileName').textContent = this.files[0] ? '✅ ' + this.files[0].name : ''">
              <div style="font-size:24px;margin-bottom:6px">📎</div>
              <div style="font-size:13px;color:var(--muted)">Click to upload file</div>
              <div id="avgFileName" style="font-size:12px;color:var(--green);font-weight:600;margin-top:6px"></div>
            </div>
          </div>
          <div class="field" style="grid-column:1/-1"><label>Or OneDrive / SharePoint Link (Optional)</label>
            <input id="avg-onedrive-link" placeholder="https://sayashvastucorp-my.sharepoint.com/...">
            <div style="font-size:11px;color:var(--muted);margin-top:4px">📌 If the file is already on OneDrive, paste the share link here</div>
          </div>
          <div class="field" style="grid-column:1/-1"><label>🚁 Drone Shoot Link (Optional)</label>
            <input id="avg-drone-url" placeholder="https://sayashvastucorp-my.sharepoint.com/... (OneDrive drone shoot link)">
          </div>
          <div class="field" style="grid-column:1/-1"><label>Drone Shoot Caption</label>
            <input id="avg-drone-caption" placeholder="e.g. Aerial view of site, North side">
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('addVisitGlobalModal')">Cancel</button>
          <button class="btn btn-gold" onclick="saveVisitGlobal()">💾 Save Visit</button>
        </div>
      </div>
    </div>
  `);
  window._avgDates = new Set();
  const _tt = new Date(); const _pp = n => String(n).padStart(2,'0');
  window._avgDates.add(`${_tt.getFullYear()}-${_pp(_tt.getMonth()+1)}-${_pp(_tt.getDate())}`);
  renderAvgCal(_tt.getFullYear(), _tt.getMonth());
  window._avgKind = kind || 'Site Visit';
  if (kind === 'Meeting') avgMeetingMode();
sbClient.from('clients').select('id, name, company_name, city, phone').order('name').then(({ data }) => {
    window._avgAllClients = data || [];
    const dl = document.getElementById('avgClientList');
    if (dl) dl.innerHTML = (data||[]).map(c => `<option value="${esc(c.name)}">`).join('');
  });
sb.from('employees').select('name').eq('is_active', true).order('name').then(({ data }) => {
    const assignedList = document.getElementById('avg-assigned');
    const opts = '<option value="">Select employee...</option>' + (data || []).map(e => `<option value="${esc(e.name)}">${esc(e.name)}</option>`).join('');
    if (assignedList) assignedList.innerHTML = opts;
window._avgSelectedVisitors = [];
    const byListData = [...(data || []), { name: 'Satish Gupta' }];
    const byListEl = document.getElementById('avg-by-list');
    if (byListEl) {
      byListEl.innerHTML = byListData.map(e => {
        const dispName = getDisplayName(e.name, byListData);
        return `<label style="display:flex;align-items:center;gap:6px;padding:6px 12px;background:var(--bg);border-radius:20px;cursor:pointer;font-size:12px;border:1.5px solid var(--border);color:var(--text);font-weight:400" id="visitor-chip-${e.name.replace(/[^a-z0-9]/gi,'_')}">
          <input type="checkbox" value="${esc(e.name)}" onchange="toggleVisitorSelect(this)" style="cursor:pointer;accent-color:var(--gold)"/>
          ${esc(dispName)}
        </label>`;
      }).join('');
    }
  window._avgSelectedAssignees = [];
    const assignListEl = document.getElementById('avg-assign-list');
    if (assignListEl) {
      assignListEl.innerHTML = byListData.map(e => {
        const dispName = getDisplayName(e.name, byListData);
        return `<label style="display:flex;align-items:center;gap:6px;padding:6px 12px;background:var(--bg);border-radius:20px;cursor:pointer;font-size:12px;border:1.5px solid var(--border);color:var(--text);font-weight:400" id="assignee-chip-${e.name.replace(/[^a-z0-9]/gi,'_')}">
          <input type="checkbox" value="${esc(e.name)}" onchange="toggleAssigneeSelect(this)" style="cursor:pointer;accent-color:var(--gold)"/>
          ${esc(dispName)}
        </label>`;
      }).join('');
    }
});
}
window._avgClientRecords = [];
window._atClientRecords = [];

async function loadPendingPayments() {
  const el = document.getElementById('view-pendingPayments');
el.innerHTML = `
    <div class="page-header"><h2>💰 Pending Payments</h2><p>Track outstanding payments and follow-ups</p></div>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:10px">
      <div style="display:flex;gap:8px">
        <button class="btn btn-gold btn-sm" id="ppTabPending" onclick="switchPaymentTab('pending')">⏳ Pending</button>
        <button class="btn btn-outline btn-sm" id="ppTabBills" onclick="switchPaymentTab('bills')">🧾 Bills</button>
        <button class="btn btn-outline btn-sm" id="ppTabCompleted" onclick="switchPaymentTab('completed')">✅ Completed</button>
      </div>
<button class="btn btn-gold" onclick="openAddPaymentFollowupRecordModal()">➕ Add Follow Up</button>
    </div>
    <div id="pendingPaymentsStats" style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px"></div>
    <div id="pendingPaymentsList"></div>
  `;  
  const [{ data: clients }, { data: projects }, { data: payments }, { data: followups }, { data: billing }, { data: payFollowups }] = await Promise.all([
    sbClient.from('clients').select('id, name, phone, accounts_name, accounts_phone'),
    sbClient.from('projects').select('*'),
    sbClient.from('payments').select('*'),
    sbClient.from('followups').select('*').order('next_followup', { ascending: true }),
    sbClient.from('billing').select('*').order('created_at', { ascending: false }),
    sbClient.from('payment_followups').select('*').order('followup_date', { ascending: false }),
  ]);

  const clientMap = {};
  (clients || []).forEach(c => { clientMap[c.id] = c.name; });

const paidByClient = {};
  (payments || []).forEach(p => {
    paidByClient[p.client_id] = (paidByClient[p.client_id] || 0) + (p.amount || 0);
  });

const allPaymentRows = (projects || []).map(p => {
    const total = p.total_amount || 0;
    const paid = paidByClient[p.client_id] || 0;
    const balance = total - paid;
    return {
      clientId: p.client_id,
      clientName: clientMap[p.client_id] || '—',
      projectId: p.id,
      projectTitle: p.title,
      total, paid, balance,
    };
  });
  const pendingRows = allPaymentRows.filter(r => r.balance > 0);
  const completedRows = allPaymentRows.filter(r => r.balance <= 0 && r.total > 0);
  window._completedPaymentRows = completedRows;
  const followupsByClient = {};
  (followups || []).forEach(f => {
    if (!followupsByClient[f.client_id]) followupsByClient[f.client_id] = [];
    followupsByClient[f.client_id].push(f);
  });

  window._pendingPaymentRows = pendingRows;
  window._followupsByClient = followupsByClient;
  window._billingRows = billing || [];

  // group payment follow-up logs by bill (already ordered latest-first)
  const pfByBill = {};
  (payFollowups || []).forEach(f => {
    if (!pfByBill[f.billing_id]) pfByBill[f.billing_id] = [];
    pfByBill[f.billing_id].push(f);
  });
  window._payFollowupsByBill = pfByBill;
  window._clientPhoneMap = {}; (clients||[]).forEach(c => { window._clientPhoneMap[c.id] = c.phone || ''; });
  window._clientAccountsMap = {}; (clients||[]).forEach(c => { window._clientAccountsMap[c.id] = { name: c.accounts_name || '', phone: c.accounts_phone || '' }; });

  const totalPending = pendingRows.reduce((s, r) => s + r.balance, 0);
  const today = new Date().toISOString().split('T')[0];
  const overdueCount = Object.values(followupsByClient).flat().filter(f => !f.done && f.next_followup && f.next_followup < today).length;

  document.getElementById('pendingPaymentsStats').innerHTML = `
    <div class="stat-card sc-red"><div class="stat-icon">⏳</div><div class="stat-num">${pendingRows.length}</div><div class="stat-lbl">Pending Projects</div></div>
    <div class="stat-card sc-navy"><div class="stat-icon">💰</div><div class="stat-num">₹${(totalPending/100000).toFixed(1)}L</div><div class="stat-lbl">Total Outstanding</div></div>
    <div class="stat-card sc-amber"><div class="stat-icon">⚠️</div><div class="stat-num">${overdueCount}</div><div class="stat-lbl">Overdue Follow-ups</div></div>
  `;

  renderPendingPaymentsList();
}

function renderPendingPaymentsList() {
  const rows = window._pendingPaymentRows || [];
  const followupsByClient = window._followupsByClient || {};
  const today = new Date().toISOString().split('T')[0];

  const el = document.getElementById('pendingPaymentsList');
  if (!rows.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">✅</div><div class="empty-title">No pending payments!</div></div>';
    return;
  }

  el.innerHTML = `
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>Client</th><th>Project</th><th>Total</th><th>Received</th><th>Balance Due</th><th>Next Follow-up</th><th>Last Outcome</th><th>Action</th></tr></thead>
        <tbody>
          ${rows.map(r => {
            const clientFollowups = (followupsByClient[r.clientId] || []);
            const pendingFollowup = clientFollowups.find(f => !f.done);
            const lastDone = clientFollowups.filter(f => f.done).sort((a,b) => new Date(b.created_at||0) - new Date(a.created_at||0))[0];
            const isOverdue = pendingFollowup && pendingFollowup.next_followup && pendingFollowup.next_followup < today;
            return `<tr style="${isOverdue ? 'background:#fdf0ee' : ''}">
              <td><strong>${esc(r.clientName)}</strong></td>
              <td>${esc(r.projectTitle)}</td>
              <td>₹${r.total.toLocaleString()}</td>
              <td style="color:var(--green);font-weight:600">₹${r.paid.toLocaleString()}</td>
              <td style="color:var(--red);font-weight:700">₹${r.balance.toLocaleString()}</td>
              <td style="font-size:12px;${isOverdue ? 'color:var(--red);font-weight:700' : ''}">${pendingFollowup ? fmtDate(pendingFollowup.next_followup) + (isOverdue ? ' ⚠️ Overdue' : '') : '—'}</td>
              <td style="font-size:12px;color:var(--muted)">${lastDone ? esc(lastDone.outcome || 'Followed up') + ' (' + fmtDate(lastDone.date||lastDone.created_at) + ')' : '—'}</td>
<td>
                <div style="display:flex;gap:4px">
                  <button class="btn btn-gold btn-sm" onclick="openPaymentFollowupModal('${r.clientId}','${esc(r.clientName).replace(/'/g,"\\'")}', ${r.balance})">📞 Follow-up</button>
                  <button class="btn btn-outline btn-sm" onclick="openEditPendingPaymentModal('${r.projectId}','${esc(r.projectTitle).replace(/'/g,"\\'")}',${r.total})">✏️</button>
                  <button class="btn btn-outline btn-sm" onclick="openPaymentHistoryModal('${r.clientId}','${esc(r.clientName).replace(/'/g,"\\'")}')">👁️</button>
                </div>
              </td>
</tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function switchPaymentTab(tab) {
  const pendingBtn = document.getElementById('ppTabPending');
  const completedBtn = document.getElementById('ppTabCompleted');
  const billsBtn = document.getElementById('ppTabBills');
  [pendingBtn, completedBtn, billsBtn].forEach(b => { if (b) b.className = 'btn btn-outline btn-sm'; });
  if (tab === 'pending') { if(pendingBtn) pendingBtn.className = 'btn btn-gold btn-sm'; renderPendingPaymentsList(); }
  else if (tab === 'bills') { if(billsBtn) billsBtn.className = 'btn btn-gold btn-sm'; renderBillsList(); }
  else { if(completedBtn) completedBtn.className = 'btn btn-gold btn-sm'; renderCompletedPaymentsList(); }
}

// ── BILLING PIPELINE: To Raise (Alisha) -> Raised (Alisha follow-up + WhatsApp) -> Paid ──
function renderBillsList() {
  const _isRitika = ((currentUser && currentUser.email) || '').toLowerCase() === 'ritika@sayashvastu.com';
  let bills = (window._billingRows || []).filter(b => b.status !== 'Cancelled');
  if (_isRitika) bills = bills.filter(b => b.status !== 'To Raise');  // Ritika follows up on raised bills only
  const el = document.getElementById('pendingPaymentsList');
  if (!bills.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">🧾</div><div class="empty-title">No bills yet</div><div style="color:var(--muted);font-size:13px;margin-top:6px">Bills appear here when a site visit is punched with \'Bill to be raised\' ticked.</div></div>';
    return;
  }
  const today = new Date().toISOString().slice(0,10);
  const outcomeColors = { 'Paid':'#1E8449','Promised to Pay':'#B7791F','Partial Received':'#B7791F','No Response':'#C0392B','Disputed':'#C0392B' };
  const statusOrder = { 'To Raise':0, 'Raised':1, 'Paid':2 };
  const so = st => (statusOrder[st] === undefined ? 9 : statusOrder[st]);
  const statusBadge = (st) => {
    const map = { 'To Raise':['#8a6d2f','#fdf6e6','🧾 To Raise'], 'Raised':['#C0392B','#fdeceb','📤 Raised'], 'Paid':['#1E8449','#eafaf1','✅ Paid'] };
    const m = map[st] || ['#6b7280','#f4f6fb',st];
    return `<span style="font-size:11px;background:${m[1]};color:${m[0]};border-radius:10px;padding:2px 9px;font-weight:700;white-space:nowrap">${m[2]}</span>`;
  };
  const del = (id) => `<button class="btn btn-sm" onclick="deleteBill('${id}')" title="Delete" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>`;
  const sorted = bills.slice().sort((a,b) => so(a.status) - so(b.status));

  const rowsHtml = sorted.map(b => {
    const logs = (window._payFollowupsByBill||{})[b.id] || [];
    const count = logs.length;
    const last = logs[0] || null;
    let next = last && last.next_followup ? last.next_followup : null;
    if (!next && b.status === 'Raised' && b.raised_date) {
      const _d = new Date(b.raised_date); _d.setDate(_d.getDate() + 10);
      next = _d.toISOString().split('T')[0];   // default: 10 days after bill raised
    }
    const isOverdue = next && next < today && b.status !== 'Paid';
    const escOverdue = b.status === 'Raised' && b.raised_date && (Math.floor((Date.now() - new Date(b.raised_date).getTime())/86400000) >= 52);
    const lastBadge = last && last.outcome ? `<span style="font-size:10px;background:#f4f6fb;color:${outcomeColors[last.outcome]||'#6b7280'};border:1px solid #e2e5ec;border-radius:10px;padding:1px 7px;font-weight:600;white-space:nowrap">${esc(last.outcome)}</span>` : '';

    let sub;
    if (b.status === 'To Raise') {
      sub = `${esc(b.project_name)||''}${b.visit_date?' · '+fmtDate(b.visit_date):''}${b.raised_by_name?' · by '+esc(b.raised_by_name):''}`;
    } else {
      sub = `${esc(b.project_name)||''}${b.invoice_no?' · '+esc(b.invoice_no):''}${b.status==='Paid'&&b.paid_date?' · paid '+fmtDate(b.paid_date):(b.raised_date?' · '+fmtDate(b.raised_date):'')}`;
    }

    const amtColor = b.status==='Paid' ? 'var(--green)' : b.status==='Raised' ? 'var(--red)' : 'var(--muted)';
    const amtHtml = b.amount ? `<span style="font-weight:700;color:${amtColor}">₹${Number(b.amount).toLocaleString('en-IN')}</span>` : '<span style="color:var(--muted)">—</span>';

    let fuCell, nextCell;
    if (b.status === 'Raised') {
      const _accR = (window._clientAccountsMap||{})[b.client_id] || {};
      const _accLine = (_accR.name || _accR.phone)
        ? `<div style="font-size:10.5px;color:var(--navy);margin-top:3px">📞 Accounts: ${esc(_accR.name||'')}${_accR.phone?` · ${esc(_accR.phone)}`:''}</div>`
        : '';
      fuCell = (count
        ? `<div style="font-size:12px"><b>${count}×</b> followed up</div>${last?`<div style="font-size:11px;color:var(--muted);margin-top:2px">${fmtDate(last.followup_date)}${last.client_response?` — “${esc(last.client_response.substring(0,38))}${last.client_response.length>38?'…':''}”`:''}</div>`:''}`
        : `<span style="font-size:11px;color:var(--amber);font-weight:600">No follow-up yet</span>`) + _accLine;
      nextCell = next ? `<span style="font-size:12px;${isOverdue?'color:var(--red);font-weight:700':''}">${fmtDate(next)}${isOverdue?' ⚠️':''}</span>` : '<span style="color:var(--muted)">—</span>';
    } else if (b.status === 'Paid') {
      fuCell = count ? `<span style="font-size:11px;color:var(--muted)">${count}× done</span>` : '<span style="color:var(--muted)">—</span>';
      nextCell = '<span style="color:var(--muted)">—</span>';
    } else {
      fuCell = '<span style="color:var(--muted)">—</span>';
      nextCell = '<span style="color:var(--muted)">—</span>';
    }

    let actions;
    if (b.status === 'To Raise') {
      actions = `<button class="btn btn-gold btn-sm" onclick="openRaiseBillModal('${b.id}')">🧾 Raise Bill</button>${del(b.id)}`;
    } else if (b.status === 'Raised') {
      const _acc = (window._clientAccountsMap||{})[b.client_id] || {};
      const phone = _acc.phone || b.contact_phone || (window._clientPhoneMap||{})[b.client_id] || '';
      const digits = String(phone).replace(/\D/g,'');
      const waNum = digits.length === 10 ? '91'+digits : digits;
      const msg = encodeURIComponent(`Dear ${b.client_name}, this is a gentle reminder regarding the pending payment for ${b.project_name||'your project'}${b.invoice_no?` (Invoice ${b.invoice_no})`:''}${b.amount?`, amount ₹${Number(b.amount).toLocaleString('en-IN')}`:''}. Kindly arrange the payment at your earliest convenience. Thank you. — Sayash Vastu`);
      const waBtn = waNum ? `<a href="https://wa.me/${waNum}?text=${msg}" target="_blank" class="btn btn-sm" style="background:#25D366;color:#fff;font-weight:700" title="WhatsApp reminder">💬</a>` : '';
      actions = `${waBtn}<button class="btn btn-gold btn-sm" onclick="openLogFollowupModal('${b.id}')" title="Log a follow-up">➕ Log</button><button class="btn btn-outline btn-sm" onclick="openFollowupHistory('${b.id}')" title="Follow-up history">📜</button><button class="btn btn-outline btn-sm" onclick="markBillPaid('${b.id}')" title="Mark Paid">✅</button>${del(b.id)}`;
    } else {
      actions = `${count?`<button class="btn btn-outline btn-sm" onclick="openFollowupHistory('${b.id}')" title="Follow-up history">📜</button>`:''}${del(b.id)}`;
    }

    return `<tr>
      <td><strong>${esc(b.client_name)}</strong><div style="font-size:11px;color:var(--muted)">${sub}</div></td>
      <td style="white-space:nowrap">${amtHtml}${lastBadge?'<br>'+lastBadge:''}</td>
      <td>${statusBadge(b.status)}${escOverdue ? '<div style="margin-top:4px"><span style="font-size:10px;background:#fdeceb;color:#C0392B;border-radius:8px;padding:2px 7px;font-weight:700;white-space:nowrap">🚨 45d+ overdue</span></div>' : ''}</td>
      <td>${fuCell}</td>
      <td>${nextCell}</td>
      <td><div style="display:flex;gap:4px;flex-wrap:wrap">${actions}</div></td>
    </tr>`;
  }).join('');

  const cTR = bills.filter(b=>b.status==='To Raise').length;
  const cRA = bills.filter(b=>b.status==='Raised').length;
  const cPD = bills.filter(b=>b.status==='Paid').length;
  el.innerHTML = `
    <div style="font-size:12px;color:var(--muted);margin-bottom:8px">${_isRitika ? '' : '🧾 ' + cTR + ' to raise · '}📤 ${cRA} following up · ✅ ${cPD} paid</div>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Client / Bill</th><th>Amount</th><th>Status</th><th>Follow-ups</th><th>Next Follow-up</th><th>Action</th></tr></thead>
      <tbody>${rowsHtml}</tbody>
    </table></div>`;
}

function openRaiseBillModal(billId) {
  const b = (window._billingRows||[]).find(x => x.id === billId);
  if (!b) { showToast('Bill not found', 'err'); return; }
  const _rbAcc = (window._clientAccountsMap || {})[b.client_id] || { name: '', phone: '' };
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="raiseBillModal">
      <div class="modal">
        <div class="modal-title">🧾 Raise Bill — ${esc(b.client_name)}</div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:12px">${esc(b.project_name)||''} ${b.visit_date?'· '+fmtDate(b.visit_date):''}</div>
        <div class="form-grid cols-2">
          <div class="field"><label>Amount (\u20B9) *</label><input type="number" id="rb-amount" placeholder="e.g. 25000"></div>
          <div class="field"><label>Invoice No.</label><input id="rb-invoice" placeholder="e.g. INV-2026-045"></div>
          <div class="field"><label>Accounts Person Name</label><input id="rb-acc-name" value="${esc(_rbAcc.name || '')}" placeholder="e.g. Vivek Garg (Accounts)"></div>
          <div class="field"><label>Accounts Phone (for follow-up)</label><input id="rb-acc-phone" value="${esc(_rbAcc.phone || b.contact_phone || '')}" placeholder="10-digit number"></div>
          <div class="field" style="grid-column:1/-1"><label>Notes</label><textarea id="rb-notes" placeholder="Any details..."></textarea></div>
        </div>
        <div style="font-size:11px;color:var(--muted);margin:-4px 0 10px">\uD83D\uDCAC WhatsApp payment reminders will go to this Accounts number. It is saved on the client for next time.</div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('raiseBillModal')">Cancel</button>
          <button class="btn btn-gold" id="rbSaveBtn" onclick="saveRaiseBill('${b.id}')">📤 Mark Raised & Notify</button>
        </div>
      </div>
    </div>`);
}

async function saveRaiseBill(billId) {
  const amount = parseFloat(document.getElementById('rb-amount').value) || null;
  const invoice = document.getElementById('rb-invoice').value.trim() || null;
  const notes = document.getElementById('rb-notes').value.trim() || null;
  const accName = (document.getElementById('rb-acc-name')?.value || '').trim();
  const accPhone = (document.getElementById('rb-acc-phone')?.value || '').trim();
  if (!amount) { showToast('Amount is required', 'err'); return; }
  const b = (window._billingRows||[]).find(x => x.id === billId);
  const btn = document.getElementById('rbSaveBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
  const { error } = await sbClient.from('billing').update({
    amount, invoice_no: invoice, notes, status: 'Raised',
    raised_date: new Date().toISOString().split('T')[0],
    contact_phone: accPhone || b.contact_phone || null,
    followup_by: 'alisha@sayashvastu.com', updated_at: new Date().toISOString()
  }).eq('id', billId);
  if (error) { showToast('❌ ' + error.message, 'err'); if(btn){btn.disabled=false;btn.textContent='📤 Mark Raised & Notify';} return; }
  // Save accounts contact on the client so it auto-fills next time + follow-up uses it
  if ((accName || accPhone) && b && b.client_id) {
    try {
      await sbClient.from('clients').update({ accounts_name: accName || null, accounts_phone: accPhone || null }).eq('id', b.client_id);
      if (window._clientAccountsMap) window._clientAccountsMap[b.client_id] = { name: accName, phone: accPhone };
    } catch(e) { console.error('accounts contact save failed:', e); }
  }
  // 1) Sync Project Tracker Billing column -> "Raised"
  try {
    let _tq = sbClient.from('project_records').update({ billing_status: 'Raised' })
      .eq('client_id', b.client_id).eq('billing_status', 'To Raise');
    if (b && b.visit_date) _tq = _tq.eq('site_visit_date', b.visit_date);
    await _tq;
  } catch(e) { console.error('tracker billing sync failed:', e); }
  // 2) Notify Alisha to start payment follow-up
  await createNotification('alisha@sayashvastu.com', '💰 Bill Raised — Start Payment Follow-up',
    'Bill of \u20B9' + amount.toLocaleString('en-IN') + ' has been raised for ' + (b?b.client_name:'client') + '. Please begin payment follow-up.', 'Billing', null);
  // 2b) Create a payment follow-up TASK for Alisha so it shows in her My Tasks (start today, due in 10 days)
  try {
    const _fu = new Date(); _fu.setDate(_fu.getDate() + 10);
    const _cli = (b && b.client_name) ? b.client_name : 'Client';
    await sb.from('tasks').insert({
      project: _cli,
      task_detail: 'Payment follow-up — ' + _cli + ' (Bill ₹' + amount.toLocaleString('en-IN') + ' raised on ' + new Date().toLocaleDateString('en-IN') + ')',
      assigned_to_email: 'alisha@sayashvastu.com',
      assigned_to_name: 'Alisha Massey',
      assigned_by_email: currentUser.email,
      assigned_by_name: currentUser.name,
      start_date: new Date().toISOString().split('T')[0],
      end_date: _fu.toISOString().split('T')[0],
      work_status: 'Not Started',
      ceo_approval: 'Pending',
      linked_client_id: b ? b.client_id : null,
    });
  } catch(e) { console.error('payment follow-up task create failed:', e); }
  // 3) Notify the person who logged the visit (e.g. Harshita) that the bill is raised
  if (b && b.created_by) {
    await createNotification(b.created_by, '🧾 Bill Raised',
      'The bill for ' + (b.client_name || 'the client') + ' has been raised' + (amount ? ' (\u20B9' + amount.toLocaleString('en-IN') + ')' : '') + '. Payment follow-up is now handled by Alisha.', 'Billing', null);
  }
  closeModal('raiseBillModal');
  showToast('✅ Bill raised — tracker updated & team notified');
  loadPendingPayments();
}

async function deleteBill(billId) {
  if (!confirm('Delete this bill entry? This cannot be undone.')) return;
  const { error } = await sbClient.from('billing').delete().eq('id', billId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('🗑️ Bill deleted');
  loadPendingPayments();
}

async function markBillPaid(billId) {
  if (!confirm('Mark this bill as Paid?')) return;
  const { error } = await sbClient.from('billing').update({
    status: 'Paid', paid_date: new Date().toISOString().split('T')[0], updated_at: new Date().toISOString()
  }).eq('id', billId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Marked as Paid');
  loadPendingPayments();
}

// ── Payment follow-up: log an attempt + view history ──
function openLogFollowupModal(billId) {
  const b = (window._billingRows||[]).find(x => x.id === billId);
  if (!b) { showToast('Bill not found', 'err'); return; }
  const t = new Date().toISOString().slice(0,10);
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="logFuModal">
      <div class="modal">
        <div class="modal-title">➕ Log Follow-up — ${esc(b.client_name)}</div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:12px">${esc(b.project_name)||''}${b.invoice_no?' · '+esc(b.invoice_no):''}${b.amount?' · ₹'+Number(b.amount).toLocaleString('en-IN'):''}</div>
        <div class="form-grid cols-2">
          <div class="field"><label>Follow-up date</label><input type="date" id="lfu-date" value="${t}"></div>
          <div class="field"><label>Method</label><select id="lfu-method"><option>Call</option><option>WhatsApp</option><option>Email</option><option>In-person</option></select></div>
          <div class="field" style="grid-column:1/-1"><label>What did the client say?</label><textarea id="lfu-response" placeholder="e.g. Will pay by 25th, cheque ready..."></textarea></div>
          <div class="field"><label>Outcome</label><select id="lfu-outcome" onchange="document.getElementById('lfu-amtwrap').style.display=this.value==='Partial Received'?'block':'none'">
            <option value="">— Select —</option>
            <option>Promised to Pay</option>
            <option>No Response</option>
            <option>Disputed</option>
            <option>Partial Received</option>
            <option>Paid</option>
          </select></div>
          <div class="field"><label>Promised date (optional)</label><input type="date" id="lfu-promised"></div>
          <div class="field" id="lfu-amtwrap" style="display:none"><label>Amount received (₹)</label><input type="number" id="lfu-amount" placeholder="e.g. 5000"></div>
          <div class="field"><label>Next follow-up date</label><input type="date" id="lfu-next"></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('logFuModal')">Cancel</button>
          <button class="btn btn-gold" id="lfuSaveBtn" onclick="saveLogFollowup('${b.id}')">💾 Save Follow-up</button>
        </div>
      </div>
    </div>`);
}

async function saveLogFollowup(billId) {
  const b = (window._billingRows||[]).find(x => x.id === billId);
  const btn = document.getElementById('lfuSaveBtn');
  const outcome = document.getElementById('lfu-outcome').value;
  const amtEl = document.getElementById('lfu-amount');
  const payload = {
    billing_id: billId,
    client_id: b ? b.client_id : null,
    followup_date: document.getElementById('lfu-date').value || new Date().toISOString().slice(0,10),
    method: document.getElementById('lfu-method').value,
    client_response: document.getElementById('lfu-response').value.trim() || null,
    outcome: outcome || null,
    amount_received: (amtEl && amtEl.value) ? Number(amtEl.value) : null,
    promised_date: document.getElementById('lfu-promised').value || null,
    next_followup: document.getElementById('lfu-next').value || null,
    created_by: currentUser.email,
    created_by_name: currentUser.name,
  };
  if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
  const { error } = await sbClient.from('payment_followups').insert(payload);
  if (error) { showToast('❌ ' + error.message, 'err'); if (btn) { btn.disabled=false; btn.textContent='💾 Save Follow-up'; } return; }
  if (outcome === 'Paid') {
    await sbClient.from('billing').update({ status: 'Paid', paid_date: payload.followup_date, updated_at: new Date().toISOString() }).eq('id', billId);
    showToast('✅ Follow-up logged & bill marked Paid');
  } else {
    showToast('✅ Follow-up logged');
  }
  closeModal('logFuModal');
  loadPendingPayments();
}

function openFollowupHistory(billId) {
  const b = (window._billingRows||[]).find(x => x.id === billId);
  const logs = (window._payFollowupsByBill||{})[billId] || [];
  const oc = { 'Paid':'#1E8449','Promised to Pay':'#B7791F','Partial Received':'#B7791F','No Response':'#C0392B','Disputed':'#C0392B' };
  const rows = logs.length ? logs.map(f => `
    <div style="border:1px solid var(--border);border-radius:8px;padding:10px 12px;margin-bottom:8px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
        <div style="font-size:12px;font-weight:700">${fmtDate(f.followup_date)} · ${esc(f.method||'—')}</div>
        ${f.outcome?`<span style="font-size:10px;background:#f4f6fb;color:${oc[f.outcome]||'#6b7280'};border:1px solid #e2e5ec;border-radius:10px;padding:1px 8px;font-weight:600">${esc(f.outcome)}</span>`:''}
      </div>
      ${f.client_response?`<div style="font-size:12px;margin-top:5px">“${esc(f.client_response)}”</div>`:''}
      <div style="font-size:11px;color:var(--muted);margin-top:5px">${f.amount_received?`Received ₹${Number(f.amount_received).toLocaleString('en-IN')} · `:''}${f.promised_date?`Promised ${fmtDate(f.promised_date)} · `:''}${f.next_followup?`Next: ${fmtDate(f.next_followup)} · `:''}by ${esc(f.created_by_name||'—')}</div>
    </div>`).join('') : '<div style="text-align:center;color:var(--muted);padding:20px">No follow-ups logged yet.</div>';
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="fuHistModal">
      <div class="modal" style="max-width:520px">
        <div class="modal-title">📜 Follow-up History — ${esc(b?b.client_name:'')}</div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:12px">${logs.length} follow-up${logs.length!==1?'s':''} recorded</div>
        <div style="max-height:400px;overflow-y:auto">${rows}</div>
        <div class="modal-actions"><button class="btn btn-gold" onclick="closeModal('fuHistModal')">Close</button></div>
      </div>
    </div>`);
}

function renderCompletedPaymentsList() {
  const rows = window._completedPaymentRows || [];
  const el = document.getElementById('pendingPaymentsList');
  if (!rows.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">✅</div><div class="empty-title">No completed payments yet</div></div>';
    return;
  }

  el.innerHTML = `
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>Client</th><th>Project</th><th>Total</th><th>Received</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${rows.map(r => `<tr>
              <td><strong>${esc(r.clientName)}</strong></td>
              <td>${esc(r.projectTitle)}</td>
              <td>₹${r.total.toLocaleString()}</td>
              <td style="color:var(--green);font-weight:700">₹${r.paid.toLocaleString()}</td>
              <td><span class="badge b-green">✅ Fully Paid</span></td>
              <td>
                <button class="btn btn-outline btn-sm" onclick="openPaymentHistoryModal('${r.clientId}','${esc(r.clientName).replace(/'/g,"\\'")}')">👁️ History</button>
              </td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function openPaymentFollowupModal(clientId, clientName, balanceDue) {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="paymentFollowupModal">
      <div class="modal">
        <div class="modal-title">📞 Payment Follow-up — ${esc(clientName)}</div>
        <div style="padding:10px 14px;background:#fdf0ee;border-radius:8px;margin-bottom:14px">
          <div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase">Balance Due</div>
          <div style="font-size:20px;font-weight:800;color:var(--red)">₹${balanceDue.toLocaleString()}</div>
        </div>
        <div class="form-grid cols-2">
          <div class="field"><label>Outcome of this contact</label>
            <select id="pf-outcome">
              <option value="">— Select —</option>
              <option>Promised to pay — Rescheduled</option>
              <option>Paid Partial</option>
              <option>Paid Full</option>
              <option>No Response</option>
              <option>Refused / Disputed</option>
            </select>
          </div>
          <div class="field"><label>Amount Collected Now (₹) — if any</label><input type="number" id="pf-amount" placeholder="0"></div>
          <div class="field"><label>Next Follow-up Date</label><input type="date" id="pf-nextdate"></div>
          <div class="field" style="grid-column:1/-1"><label>Notes</label><textarea id="pf-notes" placeholder="e.g. Client said call in 2 days..."></textarea></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('paymentFollowupModal')">Cancel</button>
          <button class="btn btn-gold" onclick="savePaymentFollowup('${clientId}')">💾 Save Follow-up</button>
        </div>
      </div>
    </div>
  `);
}

async function savePaymentFollowup(clientId) {
  const outcome = document.getElementById('pf-outcome').value;
  const amountCollected = parseFloat(document.getElementById('pf-amount').value) || 0;
  const nextDate = document.getElementById('pf-nextdate').value || null;
  const notes = document.getElementById('pf-notes').value.trim();

  if (!outcome) { showToast('⚠️ Select an outcome', 'warn'); return; }

  // Record the actual payment if an amount was collected
  if (amountCollected > 0) {
    const { error: payErr } = await sbClient.from('payments').insert({
      client_id: clientId,
      amount: amountCollected,
      date: new Date().toISOString().split('T')[0],
      mode: 'Other',
      note: 'Collected via follow-up — ' + outcome,
    });
    if (payErr) {
      showToast('⚠️ Payment record failed: ' + payErr.message, 'warn');
    }
  }
  // Mark any existing pending followup as done with this outcome
  const existingFollowups = (window._followupsByClient || {})[clientId] || [];
  const pendingFollowup = existingFollowups.find(f => !f.done);

  if (pendingFollowup) {
    await sbClient.from('followups').update({
      done: true,
      outcome,
      amount_collected: amountCollected,
      notes: notes || pendingFollowup.notes,
    }).eq('id', pendingFollowup.id);
  } else {
    await sbClient.from('followups').insert({
      client_id: clientId,
      type: 'Payment Follow-up',
      done: true,
      outcome,
      amount_collected: amountCollected,
      notes,
      date: new Date().toISOString(),
    });
  }

  // If a next follow-up date is set, create a new pending followup entry
  if (nextDate) {
    await sbClient.from('followups').insert({
      client_id: clientId,
      type: 'Payment Follow-up',
      next_followup: nextDate,
      notes: notes,
      done: false,
      date: new Date().toISOString(),
    });

    // Create a reminder notification for this date (will surface via existing notification check on that day)
    await createNotification(
      currentUser.email,
      `💰 Payment Follow-up Due — ${(window._pendingPaymentRows||[]).find(r=>r.clientId===clientId)?.clientName || 'Client'}`,
      `Follow-up scheduled for ${nextDate}. Notes: ${notes || 'No notes'}`,
      'General', 'pendingPayments'
    );
  }
showToast('✅ Follow-up saved!', 'ok');
  closeModal('paymentFollowupModal');
  loadPendingPayments();
}

function openAddPaymentFollowupRecordModal() {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="addPaymentFollowupRecordModal">
      <div class="modal">
        <div class="modal-title">➕ Add Follow Up</div>
        <div class="form-grid cols-2">
          <div class="field" style="grid-column:1/-1"><label>Company Name *</label>
            <input id="apfr-company" list="apfrCompanyList" placeholder="Type or select company...">
            <datalist id="apfrCompanyList"></datalist>
          </div>
          <div class="field"><label>Invoice Date</label><input type="date" id="apfr-invoicedate"></div>
          <div class="field"><label>Coordinate Person Name</label><input id="apfr-coordinator" placeholder="Who to contact"></div>
<div class="field" style="grid-column:1/-1"><label>Description</label><textarea id="apfr-description" placeholder="What this follow-up is about..."></textarea></div>
          <div class="field"><label>Status</label>
            <select id="apfr-status">
              <option value="">— Select —</option>
              <option value="Received">✅ Received</option>
              <option value="Not Received">❌ Not Received</option>
            </select>
          </div>
          <div class="field" style="grid-column:1/-1"><label>Comment / Remarks</label><textarea id="apfr-remarks" placeholder="Any comments or remarks..."></textarea></div>
          <div class="field"><label>Task Assigned To *</label>
            <select id="apfr-assigned"><option value="">Select Employee</option></select>
          </div>
          <div class="field"><label>Follow Up Date *</label><input type="date" id="apfr-followupdate"></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('addPaymentFollowupRecordModal')">Cancel</button>
          <button class="btn btn-gold" onclick="savePaymentFollowupRecord()">💾 Save</button>
        </div>
      </div>
    </div>
  `);

  sbClient.from('clients').select('id, name').order('name').then(({ data }) => {
    const dl = document.getElementById('apfrCompanyList');
    if (dl) dl.innerHTML = (data||[]).map(c => `<option value="${esc(c.name)}">`).join('');
  });

  sb.from('employees').select('name,email').eq('is_active', true).order('name').then(({ data }) => {
    const sel = document.getElementById('apfr-assigned');
    if (sel && data) {
      sel.innerHTML = '<option value="">Select Employee</option>' + data.map(e => `<option value="${esc(e.email)}" data-name="${esc(e.name)}">${esc(e.name)}</option>`).join('');
    }
  });
}
async function savePaymentFollowupRecord() {
  const companyName = document.getElementById('apfr-company').value.trim();
  const invoiceDate = document.getElementById('apfr-invoicedate').value || null;
  const coordinator = document.getElementById('apfr-coordinator').value.trim();
  const description = document.getElementById('apfr-description').value.trim();
  const statusVal = document.getElementById('apfr-status').value;
  const remarks = document.getElementById('apfr-remarks').value.trim();
  const assignedSel = document.getElementById('apfr-assigned');
  const assignedEmail = assignedSel.value;
  const assignedName = assignedSel.options[assignedSel.selectedIndex]?.dataset.name || '';
  const followupDate = document.getElementById('apfr-followupdate').value;

  if (!companyName) { showToast('⚠️ Company name required', 'warn'); return; }
  if (!assignedEmail) { showToast('⚠️ Assign to someone', 'warn'); return; }
  if (!followupDate) { showToast('⚠️ Follow up date required', 'warn'); return; }

  // Find or create client
  const { data: allClientsList } = await sbClient.from('clients').select('id, name');
  let matchedClient = (allClientsList || []).find(cl => cl.name.toLowerCase() === companyName.toLowerCase());
  let clientId = matchedClient ? matchedClient.id : null;

  if (!clientId) {
    const { data: newClient } = await sbClient.from('clients').insert({ name: companyName, status: 'Active' }).select().single();
    if (newClient) clientId = newClient.id;
  }

  if (!clientId) { showToast('❌ Could not create client', 'err'); return; }

  // Save followup record
  const { error } = await sbClient.from('followups').insert({
    client_id: clientId,
    type: 'Payment Follow-up',
    next_followup: followupDate,
    notes: description,
    done: statusVal ? true : false,
    outcome: statusVal || null,
    date: new Date().toISOString(),
    coordinator_name: coordinator || null,
    invoice_date: invoiceDate,
    assigned_to_email: assignedEmail,
    assigned_to_name: assignedName,
  });

  if (error) { showToast('❌ ' + error.message, 'err'); return; }

  // If status is Received, update matching contract's status to reflect payment received
  if (statusVal === 'Received') {
    const { data: matchedContract } = await sbClient.from('contracts').select('id, notes').ilike('project', companyName).maybeSingle();
    if (matchedContract) {
      const updatedNotes = (matchedContract.notes ? matchedContract.notes + '\n' : '') + `Payment Received (via follow-up) — ${remarks || 'No remarks'} [${new Date().toLocaleDateString('en-IN')}]`;
      await sbClient.from('contracts').update({ notes: updatedNotes }).eq('id', matchedContract.id);
    }
  }
// Create task for assigned employee
  await sb.from('tasks').insert({
    project: companyName,
    task_detail: `Payment follow-up — ${companyName}. ${description || ''}${coordinator ? ' (Contact: ' + coordinator + ')' : ''}${remarks ? ' | Remarks: ' + remarks : ''}`.trim(),
    assigned_to_email: assignedEmail.toLowerCase(),
    assigned_to_name: assignedName,
    assigned_by_email: currentUser.email,
    assigned_by_name: currentUser.name,
    start_date: new Date().toISOString().split('T')[0],
    end_date: followupDate,
    work_status: 'Not Started',
    ceo_approval: 'Pending',
    linked_client_id: clientId,
  });
  await createNotification(assignedEmail.toLowerCase(), `💰 Payment follow-up assigned — ${companyName}`, `Follow up on ${followupDate}. ${description || ''}`, 'task', 'tasks');

  showToast('✅ Follow-up created & task assigned!', 'ok');
  closeModal('addPaymentFollowupRecordModal');
  loadPendingPayments();
}
function openAddPendingPaymentModal() {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="addPendingPaymentModal">
      <div class="modal">
        <div class="modal-title">➕ Add Pending Payment</div>
        <div class="form-grid cols-2">
          <div class="field" style="grid-column:1/-1"><label>Client *</label>
            <input id="app-client" list="appClientList" placeholder="Type or select client...">
            <datalist id="appClientList"></datalist>
          </div>
          <div class="field" style="grid-column:1/-1"><label>Project Name</label><input id="app-project" placeholder="e.g. Vastu Consultation"></div>
          <div class="field"><label>Total Amount (₹) *</label><input type="number" id="app-total" placeholder="0"></div>
          <div class="field"><label>Already Received (₹)</label><input type="number" id="app-received" placeholder="0"></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('addPendingPaymentModal')">Cancel</button>
          <button class="btn btn-gold" onclick="saveAddPendingPayment()">💾 Save</button>
        </div>
      </div>
    </div>
  `);

  sbClient.from('clients').select('id, name').order('name').then(({ data }) => {
    window._appAllClients = data || [];
    const dl = document.getElementById('appClientList');
    if (dl) dl.innerHTML = (data||[]).map(c => `<option value="${esc(c.name)}">`).join('');
  });
}

async function saveAddPendingPayment() {
  const clientName = document.getElementById('app-client').value.trim();
  const projectName = document.getElementById('app-project').value.trim() || 'Payment Tracking';
  const total = parseFloat(document.getElementById('app-total').value) || 0;
  const received = parseFloat(document.getElementById('app-received').value) || 0;

  if (!clientName || total <= 0) { showToast('⚠️ Client aur Total Amount required', 'warn'); return; }

  let clientId = (window._appAllClients || []).find(c => c.name.toLowerCase() === clientName.toLowerCase())?.id;

  if (!clientId) {
    const { data: newClient } = await sbClient.from('clients').insert({ name: clientName, status: 'Active' }).select().single();
    if (newClient) clientId = newClient.id;
  }

  if (!clientId) { showToast('❌ Could not create client', 'err'); return; }

  const { error } = await sbClient.from('projects').insert({
    client_id: clientId,
    title: projectName,
    total_amount: total,
    paid_amount: 0,
    status: 'In Progress',
  });

  if (error) { showToast('❌ ' + error.message, 'err'); return; }

  if (received > 0) {
    await sbClient.from('payments').insert({
      client_id: clientId,
      amount: received,
      date: new Date().toISOString().split('T')[0],
      mode: 'Other',
      note: 'Initial amount recorded',
    });
  }
showToast('✅ Pending payment entry created!', 'ok');
  closeModal('addPendingPaymentModal');
  loadPendingPayments();
}

function openEditPendingPaymentModal(projectId, projectTitle, currentTotal) {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="editPendingPaymentModal">
      <div class="modal">
        <div class="modal-title">✏️ Edit Pending Payment</div>
        <div class="form-grid cols-2">
          <div class="field" style="grid-column:1/-1"><label>Project Name</label><input id="epp-project" value="${esc(projectTitle)}"></div>
          <div class="field"><label>Total Amount (₹)</label><input type="number" id="epp-total" value="${currentTotal}"></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-red" onclick="deletePendingPaymentProject('${projectId}')">🗑️ Delete</button>
          <button class="btn btn-outline" onclick="closeModal('editPendingPaymentModal')">Cancel</button>
          <button class="btn btn-gold" onclick="saveEditPendingPayment('${projectId}')">💾 Update</button>
        </div>
      </div>
    </div>
  `);
}

async function saveEditPendingPayment(projectId) {
  const title = document.getElementById('epp-project').value.trim();
  const total = parseFloat(document.getElementById('epp-total').value) || 0;
  const { error } = await sbClient.from('projects').update({ title, total_amount: total }).eq('id', projectId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Updated!', 'ok');
  closeModal('editPendingPaymentModal');
  loadPendingPayments();
}

async function deletePendingPaymentProject(projectId) {
  if (!confirm('Delete this pending payment entry? (Payment history will remain)')) return;
  const { error } = await sbClient.from('projects').delete().eq('id', projectId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Deleted!', 'ok');
  closeModal('editPendingPaymentModal');
  loadPendingPayments();
}

async function openPaymentHistoryModal(clientId, clientName) {
  const { data: history } = await sbClient.from('payments').select('*').eq('client_id', clientId).order('date', { ascending: false });
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="paymentHistoryModal">
      <div class="modal">
        <div class="modal-title">👁️ Payment History — ${esc(clientName)}</div>
        <div id="paymentHistoryList">
          ${!history?.length ? '<div style="text-align:center;color:var(--muted);padding:20px">No payments recorded yet</div>' :
            history.map(p => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #f5f6fa">
                <div>
                  <div style="font-weight:700;color:var(--green)">₹${(p.amount||0).toLocaleString()}</div>
                  <div style="font-size:11px;color:var(--muted)">${fmtDate(p.date)} · ${esc(p.note||p.mode||'')}</div>
                </div>
                <button class="btn btn-sm" onclick="deletePaymentHistoryEntry('${p.id}','${clientId}','${esc(clientName).replace(/'/g,"\\'")}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>
              </div>
            `).join('')}
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('paymentHistoryModal')">Close</button>
        </div>
      </div>
    </div>
  `);
}

async function deletePaymentHistoryEntry(paymentId, clientId, clientName) {
  if (!confirm('Delete this payment record?')) return;
  const { error } = await sbClient.from('payments').delete().eq('id', paymentId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Payment deleted!', 'ok');
  closeModal('paymentHistoryModal');
  openPaymentHistoryModal(clientId, clientName);
  loadPendingPayments();
}

let _atResolvedClientId = null;
let _atResolvedClientName = null;

async function loadProjectsForClientAssignByName(clientName) {
  const sel = document.getElementById('at-project');
  const subSel = document.getElementById('at-subproject');
  if (!clientName || !clientName.trim()) {
    _atResolvedClientId = null; _atResolvedClientName = null;
    if (sel) sel.innerHTML = '<option value="">Select Project</option>';
    if (subSel) subSel.innerHTML = '<option value="">Select Sub Project</option>';
    return;
  }

  const trimmedName = clientName.trim();
  const existing = (window._atAllClients || []).find(c => c.name.toLowerCase() === trimmedName.toLowerCase());

  if (existing) {
    _atResolvedClientId = existing.id;
    _atResolvedClientName = existing.name;
    await loadProjectsForClientAssign(existing.id);
  } else {
    // Not found — will be created as a new client on save
    _atResolvedClientId = null;
    _atResolvedClientName = trimmedName;
    if (sel) sel.innerHTML = '<option value="">New client — no existing projects</option>';
    if (subSel) subSel.innerHTML = '<option value="">Select Sub Project</option>';
  }
}

async function loadProjectsForClientAssign(clientId) {
  const sel = document.getElementById('at-project');
  const subSel = document.getElementById('at-subproject');
  if (!sel) return;
  if (!clientId) { sel.innerHTML = '<option value="">Select Project</option>'; if (subSel) subSel.innerHTML = '<option value="">Select Sub Project</option>'; return; }

  const { data } = await sbClient.from('project_records').select('project_name, sub_project_name').eq('client_id', clientId);
  window._atClientRecords = data || [];
  const projectNames = [...new Set(window._atClientRecords.map(r => r.project_name).filter(Boolean))];

  if (!projectNames.length) { sel.innerHTML = '<option value="">No projects found</option>'; if (subSel) subSel.innerHTML = '<option value="">Select Sub Project</option>'; return; }
  sel.innerHTML = '<option value="">Select Project</option>' + projectNames.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
  if (subSel) subSel.innerHTML = '<option value="">Select Sub Project</option>';
}

function loadSubProjectsForProjectAssign(projectName) {
  const subSel = document.getElementById('at-subproject');
  if (!subSel) return;
  if (!projectName) { subSel.innerHTML = '<option value="">Select Sub Project</option>'; return; }

  const subNames = [...new Set((window._atClientRecords || [])
    .filter(r => r.project_name === projectName)
    .map(r => r.sub_project_name)
    .filter(Boolean))];

  if (!subNames.length) { subSel.innerHTML = '<option value="">No sub projects</option>'; return; }
  subSel.innerHTML = '<option value="">Select Sub Project</option>' + subNames.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
}

let _avgResolvedClientId = null;
let _avgResolvedClientName = null;

// ===== Site photos: capture, compress, preview, remove, download =====
window._avgPhotoFiles = window._avgPhotoFiles || [];
function _compressImage(file, maxDim, quality){
  maxDim = maxDim || 1600; quality = quality || 0.72;
  return new Promise((resolve, reject)=>{
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = ()=>{
      let w = img.width, h = img.height;
      if (w > h && w > maxDim) { h = Math.round(h * maxDim / w); w = maxDim; }
      else if (h >= w && h > maxDim) { w = Math.round(w * maxDim / h); h = maxDim; }
      const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      canvas.toBlob(b=>{ URL.revokeObjectURL(url); b ? resolve({ blob: b, name: (file.name||'photo').replace(/\.[^.]+$/,'') + '.jpg' }) : reject(new Error('compress')); }, 'image/jpeg', quality);
    };
    img.onerror = ()=>{ URL.revokeObjectURL(url); reject(new Error('load')); };
    img.src = url;
  });
}
async function avgAddPhotos(fileList){
  const files = Array.from(fileList || []);
  for (const f of files) {
    try { window._avgPhotoFiles.push(await _compressImage(f)); }
    catch(e){ window._avgPhotoFiles.push({ blob: f, name: f.name || 'photo.jpg' }); }
  }
  avgRenderPhotos();
}
function avgRenderPhotos(){
  const el = document.getElementById('avgPhotoPreview');
  const dl = document.getElementById('avg-photo-dl');
  const cnt = document.getElementById('avg-photo-count');
  const arr = window._avgPhotoFiles || [];
  if (cnt) cnt.textContent = arr.length ? (arr.length + ' photo' + (arr.length>1?'s':'')) : '';
  if (dl) dl.style.display = arr.length ? 'inline-flex' : 'none';
  if (!el) return;
  el.innerHTML = arr.map((p,i)=>{
    const u = URL.createObjectURL(p.blob);
    return `<span style="position:relative;display:inline-block"><img src="${u}" style="width:56px;height:56px;object-fit:cover;border-radius:6px;border:1px solid var(--border)"><button type="button" onclick="avgRemovePhoto(${i})" title="Remove / retake" style="position:absolute;top:-7px;right:-7px;background:var(--red);color:#fff;border:none;border-radius:50%;width:19px;height:19px;font-size:12px;line-height:1;cursor:pointer;padding:0">×</button></span>`;
  }).join('');
}
function avgRemovePhoto(i){ (window._avgPhotoFiles||[]).splice(i,1); avgRenderPhotos(); }
function avgDownloadAllPhotos(){
  (window._avgPhotoFiles||[]).forEach((p,i)=>{
    const a = document.createElement('a'); a.href = URL.createObjectURL(p.blob); a.download = p.name || ('photo-'+(i+1)+'.jpg'); document.body.appendChild(a); a.click(); a.remove();
  });
}
function avgClientFilter(){
  const inp = document.getElementById('avg-client');
  const dd = document.getElementById('avgClientDropdown');
  if(!inp || !dd) return;
  const q = (inp.value || '').trim().toLowerCase();
  const all = window._avgAllClients || [];
  const list = (q ? all.filter(c => (c.name||'').toLowerCase().includes(q) || (c.company_name||'').toLowerCase().includes(q)) : all).slice(0,60);
  window._avgClientFiltered = list;
  let html = list.map((c,i) => {
    const tr = _avgTrackerName(c);
    const sib = _avgSiblings(c).map(x => x.name);
    const meta = [tr ? 'Project Tracker: ' + tr : '', c.city || '', sib.length ? 'Also under ' + (tr || c.name) + ': ' + sib.join(', ') : ''].filter(Boolean).join(' · ');
    return `<div onmousedown="avgClientPick(${i})" style="padding:9px 12px;cursor:pointer;font-size:13px;border-bottom:1px solid #f2f3f6">${esc(c.name)}${meta ? `<div style="font-size:11px;color:var(--muted);margin-top:2px">${esc(meta)}</div>` : ''}</div>`;
  }).join('');
  const exact = all.some(c => (c.name||'').toLowerCase() === q);
  if(q && !exact){
    html += `<div onmousedown="avgClientPickNew()" style="padding:9px 12px;cursor:pointer;font-size:13px;color:var(--gold);font-weight:700">➕ Create "${esc(inp.value)}"</div>`;
  }
  dd.innerHTML = html || '<div style="padding:9px 12px;font-size:12px;color:var(--muted)">No clients found</div>';
  dd.style.display = 'block';
}
function avgClientPick(i){
  const c = (window._avgClientFiltered||[])[i];
  if(!c) return;
  const inp = document.getElementById('avg-client');
  if(inp) inp.value = c.name;
  avgClientHide();
  loadProjectsForClientByName(c.name);
}
function avgClientPickNew(){
  avgClientHide();
  loadProjectsForClientByName(document.getElementById('avg-client').value);
}
// Name shown in the Project Tracker list (company name) when it differs from the client name
function _avgTrackerName(c) {
  const co = String((c && c.company_name) || '').trim();
  return co && co.toLowerCase() !== String(c.name || '').trim().toLowerCase() ? co : '';
}
// Other clients that share the same Project Tracker name (company), e.g. two different people under "MD-24"
function _avgSiblings(c) {
  const key = String((c && (c.company_name || c.name)) || '').trim().toLowerCase();
  if (!key) return [];
  return (window._avgAllClients || []).filter(x => x.id !== c.id && (
    String(x.company_name || '').trim().toLowerCase() === key ||
    String(x.name || '').trim().toLowerCase() === key));
}
function avgShowClientHint(c) {
  const el = document.getElementById('avg-client-hint');
  if (!el) return;
  if (!c) { el.style.display = 'none'; return; }
  const tr = _avgTrackerName(c);
  const extra = [c.city ? 'City: ' + esc(c.city) : '', c.phone ? 'Phone: ' + esc(c.phone) : ''].filter(Boolean).join(' · ');
  const sib = _avgSiblings(c);
  el.innerHTML = `📁 Client: <b>${esc(c.name)}</b>` + (tr ? ` · Project Tracker: <b>${esc(tr)}</b>` : '') + (extra ? `<div style="margin-top:3px">${extra}</div>` : '')
    + (sib.length ? `<div style="margin-top:4px;color:#b45309;font-weight:600">⚠️ ${sib.length} other client${sib.length > 1 ? 's' : ''} also under "${esc(tr || c.name)}": ${sib.map(x => esc(x.name)).join(', ')}. Make sure you picked the right one.</div>` : '');
  el.style.display = 'block';
}
function avgClientHide(){ const dd = document.getElementById('avgClientDropdown'); if(dd) dd.style.display='none'; }
async function loadProjectsForClientByName(clientName) {
  if (!clientName || !clientName.trim()) {
    _avgResolvedClientId = null; _avgResolvedClientName = null;
    avgShowClientHint(null);
    document.getElementById('avgProjectList').innerHTML = '';
    document.getElementById('avgSubProjectList').innerHTML = '';
    return;
  }
  const trimmedName = clientName.trim();
  const existing = (window._avgAllClients || []).find(c => c.name.toLowerCase() === trimmedName.toLowerCase());

  avgShowClientHint(existing || null);
  if (existing) {
    _avgResolvedClientId = existing.id;
    _avgResolvedClientName = existing.name;
    await loadProjectsForClient(existing.id);
  } else {
    // New client — no existing projects, datalists stay empty (user can type new project)
    _avgResolvedClientId = null;
    _avgResolvedClientName = trimmedName;
    document.getElementById('avgProjectList').innerHTML = '';
    document.getElementById('avgSubProjectList').innerHTML = '';
    window._avgClientRecords = [];
  }
}

async function loadProjectsForClient(clientId) {
  const listEl = document.getElementById('avg-project-list');
  const subListEl = document.getElementById('avg-subproject-list');
  window._avgSelectedProjects = [];
  window._avgSelectedSubProjects = [];
  if (!listEl) return;
  if (!clientId) {
    listEl.innerHTML = '<span style="font-size:12px;color:var(--muted);padding:8px">Select a client first...</span>';
    if (subListEl) subListEl.innerHTML = '<span style="font-size:12px;color:var(--muted);padding:8px">Select a client first...</span>';
    updateProjectCount(); updateSubProjectCount();
    return;
  }

  const { data } = await sbClient.from('project_records').select('project_name, sub_project_name').eq('client_id', clientId);
  window._avgClientRecords = data || [];
  const projectNames = [...new Set(window._avgClientRecords.map(r => r.project_name).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const subProjectNames = [...new Set(window._avgClientRecords.map(r => r.sub_project_name).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  window._avgAllProjectNames = projectNames;
  window._avgAllSubProjectNames = subProjectNames;

  renderProjectChips(projectNames);
  renderSubProjectChips(subProjectNames);
}
function renderProjectChips(projectNames) {
  const listEl = document.getElementById('avg-project-list');
  if (!listEl) return;
  if (!projectNames.length) {
    listEl.innerHTML = '<span style="font-size:12px;color:var(--muted);padding:8px">No existing projects — type a new one below</span>';
    updateProjectCount();
    return;
  }
  const selected = window._avgSelectedProjects || [];
  listEl.innerHTML = projectNames.map(name => {
    const isSel = selected.includes(name);
    return `
    <label style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;cursor:pointer;font-size:13px;background:${isSel?'#fdf6e3':'transparent'}" id="proj-chip-${name.replace(/[^a-z0-9]/gi,'_')}" onmouseover="if(!this.classList.contains('sel'))this.style.background='#f8f9fc'" onmouseout="this.style.background='${isSel?'#fdf6e3':'transparent'}'">
      <input type="checkbox" value="${esc(name)}" ${isSel?'checked':''} onchange="toggleProjectSelect(this)" style="cursor:pointer;accent-color:var(--gold);width:15px;height:15px;flex-shrink:0"/>
      <span style="color:${isSel?'var(--navy)':'var(--text)'};font-weight:${isSel?'700':'400'}">${esc(name)}</span>
    </label>`;
  }).join('');
  updateProjectCount();
}

function filterProjectChips() {
  const q = (document.getElementById('avg-project-search')?.value || '').toLowerCase();
  const all = window._avgAllProjectNames || [];
  renderProjectChips(all.filter(n => n.toLowerCase().includes(q)));
}

function toggleAllProjects(selectAll) {
  const visible = (window._avgAllProjectNames || []).filter(n => {
    const q = (document.getElementById('avg-project-search')?.value || '').toLowerCase();
    return n.toLowerCase().includes(q);
  });
  window._avgSelectedProjects = window._avgSelectedProjects || [];
  visible.forEach(name => {
    if (selectAll && !window._avgSelectedProjects.includes(name)) window._avgSelectedProjects.push(name);
    if (!selectAll) window._avgSelectedProjects = window._avgSelectedProjects.filter(n => n !== name);
  });
  renderProjectChips(visible.length ? (window._avgAllProjectNames || []).filter(n => visible.includes(n) || window._avgSelectedProjects.includes(n)) : (window._avgAllProjectNames || []));
  filterProjectChips();
}

function toggleProjectSelect(checkbox) {
  window._avgSelectedProjects = window._avgSelectedProjects || [];
  const name = checkbox.value;
  if (checkbox.checked) {
    if (!window._avgSelectedProjects.includes(name)) window._avgSelectedProjects.push(name);
  } else {
    window._avgSelectedProjects = window._avgSelectedProjects.filter(n => n !== name);
  }
  const chip = document.getElementById('proj-chip-' + name.replace(/[^a-z0-9]/gi,'_'));
  if (chip) {
    chip.style.background = checkbox.checked ? '#fdf6e3' : 'transparent';
    const span = chip.querySelector('span');
    if (span) { span.style.color = checkbox.checked ? 'var(--navy)' : 'var(--text)'; span.style.fontWeight = checkbox.checked ? '700' : '400'; }
  }
  updateProjectCount();
}

function updateProjectCount() {
  const el = document.getElementById('avg-project-count');
  if (el) {
    const n = (window._avgSelectedProjects || []).length;
    el.textContent = n > 0 ? `${n} selected` : '';
  }
}

function renderSubProjectChips(names) {
  const listEl = document.getElementById('avg-subproject-list');
  if (!listEl) return;
  if (!names.length) {
    listEl.innerHTML = '<span style="font-size:12px;color:var(--muted);padding:8px">No existing sub projects — type a new one below</span>';
    updateSubProjectCount();
    return;
  }
  const selected = window._avgSelectedSubProjects || [];
  listEl.innerHTML = names.map(name => {
    const isSel = selected.includes(name);
    return `
    <label style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:6px;cursor:pointer;font-size:13px;background:${isSel?'#fdf6e3':'transparent'}" id="subproj-chip-${name.replace(/[^a-z0-9]/gi,'_')}" onmouseover="if(!this.classList.contains('sel'))this.style.background='#f8f9fc'" onmouseout="this.style.background='${isSel?'#fdf6e3':'transparent'}'">
      <input type="checkbox" value="${esc(name)}" ${isSel?'checked':''} onchange="toggleSubProjectSelect(this)" style="cursor:pointer;accent-color:var(--gold);width:15px;height:15px;flex-shrink:0"/>
      <span style="color:${isSel?'var(--navy)':'var(--text)'};font-weight:${isSel?'700':'400'}">${esc(name)}</span>
    </label>`;
  }).join('');
  updateSubProjectCount();
}

function filterSubProjectChips() {
  const q = (document.getElementById('avg-subproject-search')?.value || '').toLowerCase();
  const all = window._avgAllSubProjectNames || [];
  renderSubProjectChips(all.filter(n => n.toLowerCase().includes(q)));
}

function toggleAllSubProjects(selectAll) {
  const q = (document.getElementById('avg-subproject-search')?.value || '').toLowerCase();
  const visible = (window._avgAllSubProjectNames || []).filter(n => n.toLowerCase().includes(q));
  window._avgSelectedSubProjects = window._avgSelectedSubProjects || [];
  visible.forEach(name => {
    if (selectAll && !window._avgSelectedSubProjects.includes(name)) window._avgSelectedSubProjects.push(name);
    if (!selectAll) window._avgSelectedSubProjects = window._avgSelectedSubProjects.filter(n => n !== name);
  });
  filterSubProjectChips();
}

function toggleSubProjectSelect(checkbox) {
  window._avgSelectedSubProjects = window._avgSelectedSubProjects || [];
  const name = checkbox.value;
  if (checkbox.checked) {
    if (!window._avgSelectedSubProjects.includes(name)) window._avgSelectedSubProjects.push(name);
  } else {
    window._avgSelectedSubProjects = window._avgSelectedSubProjects.filter(n => n !== name);
  }
  const chip = document.getElementById('subproj-chip-' + name.replace(/[^a-z0-9]/gi,'_'));
  if (chip) {
    chip.style.background = checkbox.checked ? '#fdf6e3' : 'transparent';
    const span = chip.querySelector('span');
    if (span) { span.style.color = checkbox.checked ? 'var(--navy)' : 'var(--text)'; span.style.fontWeight = checkbox.checked ? '700' : '400'; }
  }
  updateSubProjectCount();
}

function updateSubProjectCount() {
  const el = document.getElementById('avg-subproject-count');
  if (el) {
    const n = (window._avgSelectedSubProjects || []).length;
    el.textContent = n > 0 ? `${n} selected` : '';
  }
}

function loadSubProjectsForProject(projectName) {
const subSel = document.getElementById('avg-subproject');
  if (!subSel) return;
  if (!projectName) { subSel.innerHTML = '<option value="">Select Sub Project</option>'; return; }

  const subNames = [...new Set((window._avgClientRecords || [])
    .filter(r => r.project_name === projectName)
    .map(r => r.sub_project_name)
    .filter(Boolean))];

  if (!subNames.length) { subSel.innerHTML = '<option value="">No sub projects</option>'; return; }
  subSel.innerHTML = '<option value="">Select Sub Project</option>' + subNames.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
}
async function saveVisitGlobal() {
  const clientInput = document.getElementById('avg-client');
  let clientId = _avgResolvedClientId;
  let clientName = _avgResolvedClientName || clientInput.value.trim();

  if (!clientName) { showToast('⚠️ Client required', 'warn'); return; }

  if (!clientId) {
    // Client may already exist (e.g. created a moment ago) — reuse it instead of creating a duplicate
    const { data: existing } = await sbClient.from('clients').select('id, name').ilike('name', clientName).limit(1);
    if (existing && existing.length) { clientId = existing[0].id; clientName = existing[0].name; }
  }
  if (!clientId) {
    const { data: newClient, error: newClientErr } = await sbClient.from('clients').insert({
      name: clientName,
      status: 'Active',
    }).select().single();
    if (!newClientErr && newClient) {
      clientId = newClient.id;
      window._avgAllClients = window._avgAllClients || [];
      window._avgAllClients.push(newClient);
      showToast('✅ New client "' + clientName + '" created!', 'ok');
    } else {
      showToast('❌ Could not create client', 'err');
      return;
    }
  }

  const newProjectTyped = document.getElementById('avg-project-new').value.trim();
  let projectsToProcess = [...(window._avgSelectedProjects || [])];
  if (newProjectTyped) projectsToProcess.push(newProjectTyped);
  const _isMeet = window._avgKind === 'Meeting';
  const _meetMode = _isMeet && document.getElementById('avg-meet-mode') ? document.getElementById('avg-meet-mode').value : '';
  const _meetFu = _isMeet && document.getElementById('avg-meet-fu') ? document.getElementById('avg-meet-fu').value : '';
  if (!projectsToProcess.length && _isMeet) projectsToProcess = ['General'];
  if (!projectsToProcess.length) {
    showToast('⚠️ Please select a project or type a new one', 'warn');
    return;
  }
  const newSubProjectTyped = document.getElementById('avg-subproject-new').value.trim();
  let subProjectsToProcess = [...(window._avgSelectedSubProjects || [])];
  if (newSubProjectTyped) subProjectsToProcess.push(newSubProjectTyped);
  if (!subProjectsToProcess.length) subProjectsToProcess = [null];

const selectedAssignees = window._avgSelectedAssignees || [];
  const assignedToName = selectedAssignees.join(', ');
  const visitedBy = (window._avgSelectedVisitors || []).join(', ');
if (!visitedBy) { showToast('⚠️ Select at least one visitor', 'warn'); return; }
  const city = document.getElementById('avg-city').value;
  if (!city && !_isMeet) { showToast('⚠️ City is required', 'warn'); return; }
  const restype = document.getElementById('avg-restype').value;
if (!restype && !_isMeet) { showToast('⚠️ Project type is required', 'warn'); return; }
  const familyDetails = document.getElementById('avg-family').value.trim();
  const visitType = document.getElementById('avg-type').value;
  let discussion = document.getElementById('avg-discussion').value.trim();
  const _locList = [...document.querySelectorAll('#avg-locs .avg-loc')].flatMap(i => splitLocations(i.value));
  const location = _locList.join(' | ');
  let visitDates = [...(window._avgDates || [])].sort();
  if (!visitDates.length) visitDates = [null];
  const suggestions = document.getElementById('avg-suggestions').value.trim();

  let attachmentUrl = document.getElementById('avg-onedrive-link').value.trim() || null;
  const avgFile = document.getElementById('avgFile').files[0];
  if (avgFile) {
    const path = `site-visits/${Date.now()}_${avgFile.name.replace(/[^a-z0-9.]/gi,'_')}`;
    const { error: uploadErr } = await sbClient.storage.from('client-documents').upload(path, avgFile);
    if (uploadErr) {
      showToast('❌ File upload failed: ' + uploadErr.message, 'err');
    } else {
      const { data: urlData } = sbClient.storage.from('client-documents').getPublicUrl(path);
      attachmentUrl = urlData.publicUrl;
    }
  }

  const voiceNoteUrls = await uploadVoiceNotes('avg');
  // Site photos upload (multiple) + pointers
  const photoUrls = [];
  const _photoItems = window._avgPhotoFiles || [];
  for (const _pi of _photoItems) {
    const _nm = (_pi.name || 'photo.jpg').replace(/[^a-z0-9.]/gi,'_');
    const _ppath = `site-visits/photos/${Date.now()}_${Math.random().toString(36).slice(2,7)}_${_nm}`;
    const { error: _pErr } = await sbClient.storage.from('client-documents').upload(_ppath, _pi.blob, { contentType: 'image/jpeg' });
    if (!_pErr) { const { data: _pUrl } = sbClient.storage.from('client-documents').getPublicUrl(_ppath); if (_pUrl && _pUrl.publicUrl) photoUrls.push(_pUrl.publicUrl); }
  }
  const pointers = document.getElementById('avg-pointers') ? document.getElementById('avg-pointers').value.trim() : '';

  const isMaxHealthcare = clientName === 'MAX Healthcare';
  const isSignatureGlobal = clientName === 'Signature Global';

  let allErrors = [];
  let skippedDupes = [];
  let _taskCreated = false;
const { data: allEmpForAssign } = await sb.from('employees').select('email,name').eq('is_active', true);
  const assigneeMatches = selectedAssignees.map(name => (allEmpForAssign||[]).find(e => e.name === name)).filter(Boolean);
  
  // ── ONE record per visit (projects AND sub-projects listed in description) ──
  let visitPairs = [];
  const _subs = subProjectsToProcess.filter(x => x !== null && x !== undefined);
  const _projLabel = projectsToProcess.length === 1 ? projectsToProcess[0] : 'Multiple Projects';
  const _subLabel = _subs.length === 1 ? _subs[0] : null;
  visitPairs.push([_projLabel, _subLabel]);
  let _summ = [];
  if (projectsToProcess.length > 1) _summ.push('Projects covered: ' + projectsToProcess.join(', '));
  if (_subs.length > 1) _summ.push('Sub-projects covered: ' + _subs.join(', '));
  if (_summ.length) discussion = [discussion, _summ.join(' | ')].filter(Boolean).join(' | ');
  for (const visitDate of visitDates) {
  const _isFirstDate = (visitDate === visitDates[0]);
  for (const [currentProject, currentSubProject] of visitPairs) {

      // ── Duplicate guard: skip if same visit already exists ──
      let _dupQ = sbClient.from('site_visits').select('id').eq('client_id', clientId).eq('project_name', currentProject).eq('visit_type', visitType);
      _dupQ = visitDate ? _dupQ.eq('visit_date', visitDate) : _dupQ.is('visit_date', null);
      _dupQ = currentSubProject ? _dupQ.eq('sub_project_name', currentSubProject) : _dupQ.is('sub_project_name', null);
      // Same day, same project, but a different site (e.g. Kanpur and Varanasi) is a separate visit
      _dupQ = location ? _dupQ.eq('location', location) : _dupQ.is('location', null);
      const { data: _dupRows } = await _dupQ;
      if (_dupRows && _dupRows.length) { skippedDupes.push(currentProject + (currentSubProject ? ' / ' + currentSubProject : '') + ' — ' + (visitDate || 'no date')); continue; }
      const { error } = await sbClient.from('site_visits').insert({
        client_id: clientId,
        project_name: currentProject,
        sub_project_name: currentSubProject,
visit_date: visitDate,
        visit_type: visitType,
        layout_received_date: document.getElementById('avg-layout-date').value || null,
        visited_by: visitedBy,
        assigned_to: assignedToName,
        location: _isMeet ? _meetMode : location,
        discussion: discussion,
        suggestions: suggestions,
        reference: document.getElementById('avg-reference').value.trim() || null,
remarks: document.getElementById('avg-remarks').value.trim(),
        voice_notes: voiceNoteUrls,
        photos: photoUrls,
        pointers: pointers || null,
        next_steps: _isMeet && _meetFu ? 'Follow-up on ' + _meetFu : null,
        drone_shoot_url: document.getElementById('avg-drone-url').value.trim() || null,
        drone_shoot_caption: document.getElementById('avg-drone-caption').value.trim() || null,
        city: city || null,
        residential_type: restype || null,
        family_details: familyDetails || null,
        contact_person: document.getElementById('avg-contact').value.trim() || null,
        contact_phone: (document.getElementById('avg-contact-phone') ? document.getElementById('avg-contact-phone').value.trim() : '') || null,
      });
        if (error) { allErrors.push(currentProject + (currentSubProject ? ' / ' + currentSubProject : '') + ': ' + error.message); continue; }
let trackerPayload = {
        client_id: clientId,
        project_name: currentProject,
        sub_project_name: currentSubProject,
        // done visits and meetings are Completed straight away; a visit punched for a future date stays Pending until that day
        // a visit whose report is assigned stays Pending; the report task's status then moves it (In Progress → Completed)
        tracker_status: (visitDate && visitDate > new Date().toISOString().slice(0, 10)) ? 'Pending' : (visitType === 'Site Visit' && assigneeMatches.length ? 'Pending' : 'Completed'),
        hyperlink: attachmentUrl,
        assigned_to_name: assignedToName || null,
        city: city,
        residential_type: restype,
        contact_person: document.getElementById('avg-contact').value.trim() || null,
        contact_phone: (document.getElementById('avg-contact-phone') ? document.getElementById('avg-contact-phone').value.trim() : '') || null,
        billing_status: (document.getElementById('avg-billing-status') ? document.getElementById('avg-billing-status').value : 'Nil'),
        photos: photoUrls,
        pointers: pointers || null,
      };
        if (isMaxHealthcare) {
        trackerPayload.coordinator = visitedBy;
        trackerPayload.site_visit_date = visitDate;
        trackerPayload.recommendation = discussion || null;
        trackerPayload.record_type = visitType;
        trackerPayload.location_links = _locList;
        trackerPayload.vastu_reports = [];
      } else if (isSignatureGlobal) {
        trackerPayload.site_visit_date = visitDate;
        trackerPayload.sg_team_visitor = visitedBy;
        trackerPayload.sayash_observation = discussion || null;
        trackerPayload.vastu_points_raised = suggestions || null;   // Vastu suggestions → 'Vastu Points Raised' column
        trackerPayload.document_received = visitType;
        trackerPayload.site_plan_link = location || null;
        trackerPayload.record_type = visitType === 'Site Visit' ? 'Site Visit' : visitType;
        trackerPayload.num_visits = visitType === 'Site Visit' ? 'Vastu Audit Visit' : visitType;
} else {
        trackerPayload.received_from = currentUser.name;
        trackerPayload.visited_by = visitedBy;
        trackerPayload.recommendation = discussion || null;
        trackerPayload.site_visit_date = visitDate;
trackerPayload.record_type = visitType === 'Site Visit' ? 'Site Visit' : visitType === 'Head Office' ? 'Head Office' : (visitType === 'Mail' || visitType === 'Mail / Zoom') ? 'Mail Consultation' : visitType === 'Telephonic' ? 'Telephonic' : (visitType || 'Other');
          trackerPayload.location_link = location || null;
        trackerPayload.comments = suggestions || null;
      }

      if (_isMeet) {
        // A meeting in the tracker: done, with its mode, discussion and decisions
        trackerPayload.tracker_status = 'Completed';
        trackerPayload.billing_status = 'Nil';
        trackerPayload.site_visit_date = visitDate;
        trackerPayload.record_type = 'Meeting';
        trackerPayload.num_visits = 'Meeting · ' + _meetMode;
        trackerPayload.projects_discussed = projectsToProcess.filter(p => p && p !== 'General');
        if (isSignatureGlobal) { trackerPayload.sayash_observation = discussion || null; trackerPayload.vastu_points_raised = pointers || null; }
        else trackerPayload.recommendation = [discussion, pointers].filter(Boolean).join('\n') || null;
      }
      let linkedRecordId = null;
      // One tracker record per project, so the client sees the visit under each project
      // A meeting is one tracker record: under its project, or "General" when several sites were discussed (the sites go in projects_discussed)
      const _trkProjects = _isMeet ? [projectsToProcess.length === 1 ? projectsToProcess[0] : 'General'] : (currentProject === 'Multiple Projects') ? projectsToProcess : [currentProject];
      // Use the project name already in the tracker ("PROJECT- CITY 93" -> "CITY-93"), so the visit lands in the right project
      const { data: _exProj } = await sbClient.from('project_records').select('project_name').eq('client_id', clientId);
      const _pKey = s => String(s || '').replace(/^\s*project\s*-?\s*/i, '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const _known = {};
      (_exProj || []).forEach(r => { if (r.project_name) _known[_pKey(r.project_name)] = r.project_name; });
      const _trkRows = _trkProjects.map(p => {
        const _pn = _known[_pKey(p)] || String(p).replace(/^\s*project\s*-?\s*/i, '').trim();
        const row = Object.assign({}, trackerPayload, { project_name: _pn });
        ['sayash_observation', 'recommendation'].forEach(k => {
          if (row[k]) row[k] = row[k].replace(/\s*\|?\s*(Sub-)?Projects covered:.*$/i, '').trim() || null;
        });
        return row;
      });
      const { data: _trkData, error: trackerErr } = await sbClient.from('project_records').insert(_trkRows).select();
      const trackerRecord = _trkData && _trkData[0];
      if (trackerErr) {
        console.error('TRACKER INSERT FAILED:', trackerErr.message, trackerPayload);
        showToast('⚠️ Visit saved, but Project Tracker was not updated: ' + trackerErr.message, 'warn');
      }
      if (!trackerErr && trackerRecord) linkedRecordId = trackerRecord.id;
      if (!trackerErr && isMaxHealthcare) await notifyMaxVisit(clientId, currentProject, visitDate, visitedBy);
if (_isFirstDate && visitType === 'Site Visit') for (const em of assigneeMatches) {
        _taskCreated = true;
        await sb.from('tasks').insert({
          project: clientName,
          task_detail: `Site visit report pending — ${clientName} / ${currentProject}${currentSubProject ? ' / ' + currentSubProject : ''}${location ? ' / ' + location : ''}${visitDate ? ' (visit ' + fmtDate(visitDate) + ')' : ''}. ${discussion || ''}`.trim(),
          voice_notes: voiceNoteUrls,
          assigned_to_email: em.email.toLowerCase(),
          assigned_to_name: em.name,
          assigned_by_email: currentUser.email,
          assigned_by_name: currentUser.name,
          start_date: new Date().toISOString().split('T')[0],
          end_date: new Date().toISOString().split('T')[0],
          work_status: 'Not Started',
          ceo_approval: 'Pending',
          linked_record_id: linkedRecordId,
          linked_client_id: clientId,
          file_url: attachmentUrl,
          file_name: avgFile ? avgFile.name : (attachmentUrl ? 'OneDrive Link' : null),
        });
        await createNotification(em.email.toLowerCase(), `📋 New task — Site visit report pending`, `${clientName} / ${currentProject}${location ? ' / ' + location : ''}${visitDate ? ' (visit ' + fmtDate(visitDate) + ')' : ''} — please prepare the report.`, 'task', 'tasks');
        await sendEmail(em.email, em.name, '📋 New Task — Site Visit Report Pending',
          `You have been assigned a task.\n\nClient: ${clientName}\nProject: ${currentProject}${currentSubProject ? ' / ' + currentSubProject : ''}\nLocation: ${location || '-'}\nVisit date: ${visitDate ? fmtDate(visitDate) : '-'}\nDetails: ${discussion || '-'}\n\nPlease login to view and complete.`,
          'Task Assigned', 'https://sayash-vastu-portal.vercel.app', 'View My Tasks →');
      }
    }
  }

  // Meeting follow-up: a task for each person chosen, due on the follow-up date
  if (_isMeet && _meetFu) for (const em of assigneeMatches) {
    _taskCreated = true;
    await sb.from('tasks').insert({
      project: clientName,
      task_detail: `Meeting follow-up — ${clientName} / ${projectsToProcess.join(', ')}${visitDates[0] ? ' (meeting ' + fmtDate(visitDates[0]) + ')' : ''}`,
      assigned_to_email: em.email.toLowerCase(), assigned_to_name: em.name,
      assigned_by_email: currentUser.email, assigned_by_name: currentUser.name,
      start_date: new Date().toISOString().split('T')[0], end_date: _meetFu,
      work_status: 'Not Started', ceo_approval: 'Pending', linked_client_id: clientId,
      file_url: attachmentUrl, file_name: avgFile ? avgFile.name : (attachmentUrl ? 'MOM link' : null),
    });
    await createNotification(em.email.toLowerCase(), '📋 New task — Meeting follow-up', `${clientName} — follow up by ${fmtDate(_meetFu)}`, 'Task', null);
  }
if (selectedAssignees.length && !assigneeMatches.length) {
    showToast('⚠️ Task not created — no employee was selected', 'warn');
  }
  if (selectedAssignees.length && assigneeMatches.length && visitType !== 'Site Visit' && !_isMeet) {
    showToast('ℹ️ Report task is created only for "Site Visit" — none created for ' + visitType, 'warn');
  }
  if (skippedDupes.length) {
    showToast('ℹ️ ' + skippedDupes.length + ' already existed — skipped (same client, project, date and location). For another site on the same day, enter its location or a sub-project.', 'warn');
  }
  if (allErrors.length) {
    showToast('⚠️ Some entries failed:  ' + allErrors.join(', '), 'warn');
  } else if (!skippedDupes.length) {
    showToast((_isMeet ? '✅ Meeting saved' : '✅ Site visit(s) saved') + (_taskCreated ? ' & task(s) assigned!' : '!'), 'ok');
  } else {
    showToast('✅ Saved — duplicates skipped', 'ok');
  }
  // ── Billing pipeline: "To Raise" -> notify Alisha (independent) + billing entry ──
  const _billStatus = document.getElementById('avg-billing-status') ? document.getElementById('avg-billing-status').value : 'Nil';
  if (_billStatus === 'To Raise') {
    const _billProj = projectsToProcess.length === 1 ? projectsToProcess[0] : 'Multiple Projects';
    // 1) Notify Alisha first so a billing-table error never blocks the alert
    try {
      await createNotification('alisha@sayashvastu.com', '🧾 Bill to be Raised',
        'Site visit completed for ' + clientName + (_billProj && _billProj !== 'Multiple Projects' ? ' — ' + _billProj : '') + '. A bill needs to be raised.\nCompleted by: ' + currentUser.name, 'Billing', null);
    } catch(e) { console.error('bill notify failed:', e); }
    // 2) Add to billing queue (surface any error as a toast during testing)
    try {
      const { error: _be } = await sbClient.from('billing').insert({
        client_id: clientId, client_name: clientName, project_name: _billProj,
        visit_date: visitDates[0] || null, status: 'To Raise',
        contact_phone: (document.getElementById('avg-contact-phone') ? document.getElementById('avg-contact-phone').value.trim() : '') || null,
        raised_by_name: currentUser.name, created_by: currentUser.email
      });
      if (_be) { console.error('billing insert error:', _be.message); showToast('⚠️ Bill queue error: ' + _be.message, 'warn'); }
      else { showToast('🧾 Bill sent to Alisha for raising', 'ok'); }
    } catch(e) { console.error('billing create failed:', e); showToast('⚠️ Bill queue failed', 'warn'); }
  }
  closeModal('addVisitGlobalModal');
  loadClientVisitsAll();
}
// ═══════════════════════════════════════════
//  HOME
// ═══════════════════════════════════════════
async function loadHome() {
const isCEO = currentUser.role === 'ceo';
  if (isCEO) {
    document.getElementById('empDashboard').style.display = 'none';
    document.getElementById('ceoDashboard').style.display = 'block';
    await loadCeoDashboard();
  } else {
    document.getElementById('empDashboard').style.display = 'block';
    document.getElementById('ceoDashboard').style.display = 'none';
    await loadEmpDashboard();
  }

  loadBirthdaySection();
}

async function loadEmpDashboard() {
  // ── Late check-in warning banner (3 allowed/month, after shift start + 10 min) ──
  try {
    await ensureShiftMap();
    const _now = new Date();
    const _mStart = `${_now.getFullYear()}-${String(_now.getMonth()+1).padStart(2,'0')}-01`;
    const _policyStart = '2026-09-21';           // late-warning fresh start; ignore check-ins before this
    const _effStart = _mStart > _policyStart ? _mStart : _policyStart;
    const { data: _myAtt } = await sb.from('attendance').select('check_in').eq('employee_email', currentUser.email).eq('is_archived', false).gte('date', _effStart);
    let _lateCount = 0;
    (_myAtt||[]).forEach(a => { if (isLateCheckin(a.check_in, currentUser.email)) _lateCount++; });
    let _lb = document.getElementById('lateWarnBanner');
    const _dash = document.getElementById('empDashboard');
    if (!_lb && _dash) { _lb = document.createElement('div'); _lb.id = 'lateWarnBanner'; _dash.insertBefore(_lb, _dash.firstChild); }
    if (_lb) _lb.innerHTML = (_lateCount > 3)
      ? `<div style="background:#fff8e6;border:1px solid #f0d98c;color:#8a6d1a;padding:14px 18px;border-radius:10px;margin-bottom:16px;font-size:13px;line-height:1.55">
           <div style="font-weight:700;margin-bottom:3px">A gentle reminder about punctuality ⏰</div>
           You've checked in after ${_lateCutoffLabel(currentUser.email)} <strong>${_lateCount} times</strong> this month (the allowance is 3). We'd really appreciate it if you could arrive on time going forward — it helps the whole team stay in sync. Thank you for your effort! 🙏
         </div>`
      : '';
  } catch(e) { console.error('late banner', e); }
  // Clear CEO stats — employee dashboard nahi dikhne chahiye
  document.getElementById('ceoDashStats').innerHTML = '';

// Quote of the Day (check DB first for custom post, fallback to automatic list)
await loadDailyQuoteWithOverride();
  // Greeting
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  document.getElementById('empGreeting').textContent = greet + ', ' + currentUser.name + '! 👋';

  // Date
  const now = new Date();
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  document.getElementById('empDateSub').textContent = days[now.getDay()] + ', ' + now.getDate() + ' ' + months[now.getMonth()] + ' ' + now.getFullYear();

  // Clock
  updateEmpClock();

  // Profile Card
  document.getElementById('empProfileName').textContent = currentUser.name;
  document.getElementById('empProfileDesig').textContent = currentUser.designation || currentUser.role.toUpperCase();
  document.getElementById('empProfileCode').textContent = 'Employee ID: ' + (currentUser.employee_code || '—');

  // Avatar - always fetch fresh from DB
  const { data: freshEmp } = await sb.from('employees').select('photo_url').eq('email', currentUser.email).single();
  const photoUrl = (freshEmp && freshEmp.photo_url) ? freshEmp.photo_url : currentUser.photo_url;
  if (freshEmp && freshEmp.photo_url && freshEmp.photo_url !== currentUser.photo_url) {
    currentUser.photo_url = freshEmp.photo_url;
    localStorage.setItem('sv_user', JSON.stringify(currentUser));
  }
  const avEl = document.getElementById('empPhotoAv');
  if (photoUrl) {
    avEl.innerHTML = `<img src="${photoUrl}?t=${Date.now()}" style="width:64px;height:64px;object-fit:cover;border-radius:50%"/>`;
    avEl.style.background = 'transparent';
    avEl.style.padding = '0';
    // Also update sidebar
    const sidebarAvEl3 = document.getElementById('sidebarAv');
    if (sidebarAvEl3) {
      sidebarAvEl3.innerHTML = `<img src="${photoUrl}?t=${Date.now()}" style="width:36px;height:36px;object-fit:cover;border-radius:50%"/>`;
      sidebarAvEl3.style.background = 'transparent';
    }
  } else {
    avEl.textContent = currentUser.name.substring(0,2).toUpperCase();
    avEl.style.background = 'linear-gradient(135deg,var(--gold),var(--gold2))';
  }

  // Today attendance - Login/Logout buttons
  const today = new Date().toISOString().split('T')[0];
  const { data: todayAtt } = await sb.from('attendance').select('*').eq('employee_email', currentUser.email).eq('date', today).eq('is_archived',false).maybeSingle();

  const loginBtn = document.getElementById('empLoginBtn');
  const logoutBtn = document.getElementById('empLogoutBtn');
  const loginDone = document.getElementById('empLoginDone');
  const loginStatus = document.getElementById('empLoginStatus');

  if (!todayAtt) {
    loginBtn.style.display = 'block';
    logoutBtn.style.display = 'none';
    loginDone.style.display = 'none';
    const lwrap = document.getElementById('loginTypeWrap');
    if (lwrap) lwrap.style.display = 'none';
    loginStatus.textContent = 'Not logged in today';
    loginStatus.style.color = 'var(--muted)';
    document.getElementById('empHrsWorked').textContent = '0.0h';
    { const _sw = document.getElementById('empSwitchBtn'); if (_sw) _sw.style.display = 'none'; }
  } else if (todayAtt.check_in && !todayAtt.check_out) {
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'block';
    loginDone.style.display = 'none';
    const lwrap2 = document.getElementById('loginTypeWrap');
    if (lwrap2) lwrap2.style.display = 'none';
    const inTime = new Date(todayAtt.check_in).toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit'});
    const _wt = todayAtt.work_type || 'Office';
    const _wtIcon = _wt === 'WFH' ? '🏠' : _wt === 'On Site' ? '📍' : _wt.includes('/') ? '🔄' : '🏢';
    loginStatus.textContent = 'Logged in at ' + inTime + ' ' + _wtIcon + ' ' + _wt;
    loginStatus.style.color = 'var(--green)';
    // Show "Switched Location" button only for a single On Site / Office day
    const _swBtn = document.getElementById('empSwitchBtn');
    if (_swBtn) _swBtn.style.display = (_wt === 'On Site' || _wt === 'Office') ? 'inline-block' : 'none';
    // Calculate hours so far
    const hrs = ((new Date() - new Date(todayAtt.check_in)) / 3600000).toFixed(1);
    document.getElementById('empHrsWorked').textContent = parseFloat(hrs).toFixed(1) + 'h';
  } else if (todayAtt.check_in && todayAtt.check_out) {
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'none';
    loginDone.style.display = 'block';
    const inTime = new Date(todayAtt.check_in).toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit'});
    const outTime = new Date(todayAtt.check_out).toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit'});
    loginStatus.textContent = 'In: ' + inTime + ' | Out: ' + outTime;
    loginStatus.style.color = 'var(--green)';
    document.getElementById('empHrsWorked').textContent = parseFloat(todayAtt.working_hours || 0).toFixed(1) + 'h';
    { const _sw = document.getElementById('empSwitchBtn'); if (_sw) _sw.style.display = 'none'; }
  }

  // Open tasks count
  const { data: myTasks } = await sb.from('tasks').select('id').eq('assigned_to_email', currentUser.email).eq('is_archived',false).neq('work_status', 'Completed').neq('work_status', 'Report Ready');
  document.getElementById('empOpenTasks').textContent = (myTasks || []).length;

  // All tasks for stats
  const { data: allMyTasks } = await sb.from('tasks').select('*').eq('assigned_to_email', currentUser.email).eq('is_archived',false);
  const totalT = (allMyTasks||[]).length;
  const pendingT = (allMyTasks||[]).filter(t=>t.work_status==='Not Started').length;
  const inProgT = (allMyTasks||[]).filter(t=>t.work_status==='In Progress'||t.work_status==='Sent to Senior'||t.work_status==='Sent for Review').length;
  const doneT = (allMyTasks||[]).filter(t=>t.work_status==='Completed'||t.work_status==='Report Ready').length;
  document.getElementById('empTotalTasks').textContent = totalT;
  document.getElementById('empPendingTasks').textContent = pendingT;
  document.getElementById('empInProgressTasks').textContent = inProgT;
  document.getElementById('empCompletedTasks').textContent = doneT;

  // Recent tasks table (active only, limit 5)
  const tasks = (allMyTasks||[]).filter(t=>t.work_status!=='Completed'&&t.work_status!=='Report Ready').slice(0,5);
  const tbody = document.getElementById('empTaskTable');
  if (!tasks.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:20px">🎉 All tasks completed!</td></tr>';
  } else {
    const todayD = new Date(); todayD.setHours(0,0,0,0);
    tbody.innerHTML = tasks.map((t, i) => {
      const ed4 = t.end_date ? new Date(t.end_date) : null;
      const isLate = ed4 && todayD > ed4 && t.work_status !== 'Completed';
      return `<tr style="${isLate ? 'background:#fdf0ee' : ''}">
        <td style="font-size:11px;color:var(--muted)">${i+1}</td>
        <td><span style="background:#e8ecf5;color:var(--navy);padding:2px 7px;border-radius:4px;font-size:11px;font-weight:700">${esc(t.project)}</span></td>
        <td style="font-size:12px;max-width:160px">${esc(t.task_detail.substring(0,40))}${t.task_detail.length>40?'...':''}</td>
        <td>${statusBadge(t.work_status)}</td>
        <td style="font-size:11px;color:${isLate?'var(--red)':'var(--muted)'};font-weight:${isLate?'700':'400'}">${fmtDate(t.end_date)}${isLate?' ⚠️':''}</td>
      </tr>`;
    }).join('');
  }

  // Help Request Notifications
  const { data: pendingHelp } = await sb.from('help_requests').select('*')
    .eq('to_email', currentUser.email).eq('is_resolved', false).limit(3);
  const helpPanel = document.getElementById('helpNotifPanel');
  const helpList = document.getElementById('helpNotifList');
  if (helpPanel && helpList) {
    if (pendingHelp && pendingHelp.length > 0) {
      helpPanel.style.display = 'block';
      helpList.innerHTML = pendingHelp.map(h => `
        <div style="display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid #f5f6fa">
          <span style="font-size:18px">📌</span>
          <div style="flex:1">
            <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(h.from_name)} needs help${h.project_name?' on '+esc(h.project_name):''}</div>
            <div style="font-size:11px;color:var(--muted);margin-top:2px">${esc((h.message||'').substring(0,60))}...</div>
          </div>
          <button class="btn btn-green btn-sm" onclick="resolveHelp('${h.id}');loadEmpDashboard()">✅</button>
        </div>
      `).join('');
    } else {
      helpPanel.style.display = 'none';
    }
  }

  // WFH Today
const { data: wfhToday } = await sb.from('attendance').select('*').eq('date', today).eq('is_archived',false).eq('work_type','WFH').is('check_out', null);
  const wfhEl = document.getElementById('empWFHToday');
  if (!wfhToday || !wfhToday.length) {
    wfhEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px">No one working from home today</div>';
  } else {
    wfhEl.innerHTML = wfhToday.map(a => `
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f5f6fa">
        <div class="av" style="background:var(--blue);width:28px;height:28px;font-size:10px">${esc(a.employee_name).substring(0,2).toUpperCase()}</div>
        <div>
          <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(a.employee_name)}</div>
          <div style="font-size:11px;color:var(--muted)">Working from home</div>
        </div>
        <span class="badge b-blue" style="margin-left:auto;font-size:10px">WFH</span>
      </div>
    `).join('');
  }

  // On Leave Today
const { data: leaveTodayRaw } = await sb.from('leaves').select('*').in('status', ['Approved', 'Pending']).not('is_archived', 'is', true);
  // People who have checked in today are not shown as on full-day leave
  const { data: _inToday } = await sb.from('attendance').select('employee_email').eq('date', today).eq('is_archived', false);
  const _inSet = new Set((_inToday || []).map(a => String(a.employee_email || '').toLowerCase()));
  const leaveToday = (leaveTodayRaw || []).filter(l => {
    if (l.leave_type !== 'Half Day' && _inSet.has(String(l.employee_email || '').toLowerCase())) return false;
    const inRange = l.from_date <= today && l.to_date >= today;
    const inSpecific = l.specific_dates && l.specific_dates.split(',').map(d => d.trim()).some(d => {
      // Handle DD-MM-YYYY or D-M-YYYY format in specific_dates
      const parts = d.split('-');
      if (parts.length === 3) {
        const normalized = parts[2] + '-' + parts[1].padStart(2,'0') + '-' + parts[0].padStart(2,'0');
        return normalized === today;
      }
      return d === today;
    });
    return inRange || inSpecific;
  });
  const leaveTodayEl = document.getElementById('empLeaveToday');
  if (!leaveToday || !leaveToday.length) {
    leaveTodayEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px">No one on leave today</div>';
  } else {
    leaveTodayEl.innerHTML = leaveToday.map(l => `
      <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f5f6fa">
        <div class="av" style="background:var(--navy);width:28px;height:28px;font-size:10px">${esc(l.employee_name).substring(0,2).toUpperCase()}</div>
        <div>
          <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(l.employee_name)}</div>
<div style="font-size:11px;color:var(--muted)">${l.leave_type === 'Half Day' ? 'Half day leave' : 'On Leave'}${l.status === 'Pending' ? ' · approval pending' : ''}</div>
        </div>
        ${l.status === 'Pending'
          ? '<span class="badge b-amber" style="margin-left:auto;font-size:10px">On Leave (Pending)</span>'
          : '<span class="badge b-blue" style="margin-left:auto;font-size:10px">On Leave</span>'}
      </div>
    `).join('');
  }

  // Work Anniversary & Joinings
  const mm = String(new Date().getMonth()+1).padStart(2,'0');
  const dd = String(new Date().getDate()).padStart(2,'0');
const { data: emps } = await sb.from('employees').select('name,designation,joining_date,employee_code').eq('is_active', true);
  const todayForJoin = new Date(); todayForJoin.setHours(0,0,0,0);
  const anniversaries = (emps || []).filter(e => {
    if (!e.joining_date) return false;
    const jd = new Date(e.joining_date); jd.setHours(0,0,0,0);
    const isAnniversaryToday = String(jd.getMonth()+1).padStart(2,'0') === mm && String(jd.getDate()).padStart(2,'0') === dd;
    const daysSinceJoining = Math.floor((todayForJoin - jd) / 86400000);
    const isNewJoineeWithinWeek = daysSinceJoining >= 0 && daysSinceJoining <= 6;
    return isAnniversaryToday || isNewJoineeWithinWeek;
  });
  const annEl = document.getElementById('empAnniversary');
  if (!anniversaries.length) {
    annEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px">No work anniversaries today</div>';
  } else {
annEl.innerHTML = anniversaries.map(e => {
      const years = new Date().getFullYear() - new Date(e.joining_date).getFullYear();
      const icon = years === 0 ? '👋' : '🏆';
return `<div style="display:flex;align-items:flex-start;gap:10px;padding:8px 0;border-bottom:1px solid #f5f6fa">
        <span style="font-size:20px">${icon}</span>
        <div>
          ${years!==0 ? `<div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(e.name)}</div>` : ''}
${years===0
? `<div style="font-size:11px;color:var(--navy);line-height:1.6"><strong>Hello ${esc(e.name)}!</strong><br><br>A warm welcome to the Sayash Vastu family! We are excited to have you on board and look forward to the skills, ideas, and enthusiasm you bring to our team. Wishing you a successful career and a wonderful experience with us.<br><br>Best Regards,<br>Team Sayash Vastu</div>`
  : `<div style="font-size:13px;color:var(--navy);font-weight:700">Celebrating ${years} incredible year${years!==1?'s':''} together!</div><div style="font-size:12px;color:var(--muted);margin-top:4px;line-height:1.5">Thank you for your dedication and hard work. Here's to many more milestones ahead!</div>`
          }
  </div>
      </div>`;
    }).join('');
    
// Notify each anniversary person (once per day) — check DB instead of localStorage for reliability
    const todayDateStr = new Date().toISOString().split('T')[0];
    for (const e of anniversaries) {
      const years = new Date().getFullYear() - new Date(e.joining_date).getFullYear();
      const { data: empMatch } = await sb.from('employees').select('email').eq('name', e.name).maybeSingle();
      if (empMatch?.email) {
        const title = years === 0 ? `🌟 Welcome to Sayash Vastu, ${e.name}!` : `🎊 Happy Work Anniversary, ${e.name}!`;
        // Check if this exact notification was already sent today
const { data: existingNotifs } = await sb.from('notifications')
          .select('id')
          .eq('to_email', empMatch.email)
          .eq('title', title)
          .gte('created_at', todayDateStr)
          .limit(1);
        if (!existingNotifs || existingNotifs.length === 0) {
        await createNotification(
            empMatch.email,
            title,
            years === 0 ? `Welcome to the family! We're excited to have you on board.` : `Celebrating ${years} incredible year${years!==1?'s':''} together! Thank you for your dedication.`,
            'anniversary', 'home'
          );
        }
      }
    }
  }
// Upcoming Birthdays (next 30 days)
  const { data: allEmps } = await sb.from('employees').select('name,designation,date_of_birth').eq('is_active', true);
  const _bdayToday = new Date();
  const upcomingBdays = (allEmps || []).map(e => {
    if (!e.date_of_birth) return null;
    const dob = new Date(e.date_of_birth);
    const thisYear = new Date(_bdayToday.getFullYear(), dob.getMonth(), dob.getDate());
    const nextYear = new Date(_bdayToday.getFullYear()+1, dob.getMonth(), dob.getDate());
    const upcoming = thisYear >= new Date(_bdayToday.getFullYear(), _bdayToday.getMonth(), _bdayToday.getDate()) ? thisYear : nextYear;
    const daysLeft = Math.ceil((upcoming - _bdayToday) / (1000*60*60*24));
    return { ...e, _upcomingDate: upcoming, _daysLeft: daysLeft };
  }).filter(e => e && e._daysLeft <= 30)
    .sort((a,b) => a._daysLeft - b._daysLeft);
  const bdayEl = document.getElementById('empBirthdays');
  if (!upcomingBdays.length) {
    bdayEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px">No birthdays in the next 30 days</div>';
  } else {
    bdayEl.innerHTML = upcomingBdays.map(e => {
      const dob = new Date(e.date_of_birth);
      const isToday = dob.getDate()===_bdayToday.getDate() && dob.getMonth()===_bdayToday.getMonth();
      const months2 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      return `<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f5f6fa">
        <div class="av" style="background:${isToday?'var(--gold)':'var(--navy)'};width:32px;height:32px;font-size:11px;color:${isToday?'var(--navy)':'#fff'}">${esc(e.name).substring(0,2).toUpperCase()}</div>
        <div style="flex:1">
          <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(e.name)}</div>
          <div style="font-size:11px;color:var(--muted)">${esc(e.designation||'')}</div>
        </div>
        <div style="font-size:11px;font-weight:600;color:${isToday?'var(--gold)':'var(--muted)'}">
          ${isToday ? '🎂 Today!' : dob.getDate() + ' ' + months2[dob.getMonth()]}
        </div>
      </div>`;
    }).join('');
  }

  // HR Policy pending acknowledgements
  const { data: pendingPolicies } = await sb.from('hr_policies').select('*').eq('is_active', true);
  const { data: myAcks } = await sb.from('policy_acknowledgements').select('policy_id').eq('employee_email', currentUser.email);
  const myAckIds = (myAcks||[]).map(a=>a.policy_id);
  const unackedPolicies = (pendingPolicies||[]).filter(p=>p.mandatory_acknowledge && !myAckIds.includes(p.id));
  if (unackedPolicies.length > 0) {
    const notifCount = document.getElementById('notifCount');
    if (notifCount) { notifCount.textContent = unackedPolicies.length; notifCount.classList.add('show'); }
  }

  // Notices
  const { data: notices } = await sb.from('notices').select('*').eq('is_active', true).order('created_at', {ascending: false}).limit(4);
  const noticesEl = document.getElementById('homeNotices');
  if (!notices || !notices.length) {
    noticesEl.innerHTML = '<p style="color:var(--muted);font-size:13px;text-align:center;padding:20px">No notices yet</p>';
  } else {
    noticesEl.innerHTML = notices.map(n => `
      <div style="padding:10px 0;border-bottom:1px solid var(--border)">
        <div style="display:flex;align-items:center;gap:6px">
          <span class="badge ${n.priority==='Urgent'?'b-red':n.priority==='High'?'b-gold':'b-blue'}" style="font-size:10px">${n.priority}</span>
          <span style="font-size:12px;font-weight:600;color:var(--navy)">${esc(n.title)}</span>
        </div>
        <div style="font-size:11px;color:var(--muted);margin-top:3px">${esc(n.content.substring(0,70))}...</div>
        <div style="font-size:10px;color:var(--muted);margin-top:3px">${new Date(n.created_at).toLocaleDateString('en-IN')}</div>
      </div>
    `).join('');
  }

// Payment Follow-ups Due (Ritika/Alisha/CEO only)
  const showPayFollowWidget = currentUser.role === 'ceo' || ['alisha@sayashvastu.com'].includes(currentUser.email);
  const payFollowPanelEl = document.getElementById('empPayFollowupsPanel');
  if (payFollowPanelEl) payFollowPanelEl.style.display = showPayFollowWidget ? 'block' : 'none';
  if (showPayFollowWidget) {
  const { data: pendingFollowupsEmp } = await sbClient.from('followups').select('*, clients(name)').eq('done', false).eq('type', 'Payment Follow-up').order('next_followup', {ascending: true});
    const empPayFollowEl = document.getElementById('empPayFollowups');
    if (empPayFollowEl) {
const overdueFollowsEmp = (pendingFollowupsEmp||[]).filter(f => f.next_followup);
      if (!overdueFollowsEmp.length) {
        empPayFollowEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:12px;padding:16px">No payment follow-ups due</div>';
      } else {
        empPayFollowEl.innerHTML = overdueFollowsEmp.map(f => {
const isOverdueEmp = f.next_followup < today;
          const isTodayEmp = f.next_followup === today;
          const dueLabel = isOverdueEmp ? '⚠️ Overdue' : isTodayEmp ? '📅 Due today' : '📅 Upcoming';
          return `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f6fa">
            <div>
              <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(f.clients?.name||'-')} — ₹${(f.amount_collected||0)>0?'':''}call for payment follow-up</div>
              <div style="font-size:11px;color:${isOverdueEmp?'var(--red)':'var(--muted)'};font-weight:${isOverdueEmp?'700':'400'}">${fmtDate(f.next_followup)} · ${dueLabel}</div>
            </div>
            <button class="btn btn-outline btn-sm" onclick="showView('pendingPayments')">View →</button>
          </div>`;
        }).join('');
      }
    }
  }

  // Today's attendance log
  loadTodayAttendanceWidget();
   // Team Today - all members attendance
  const { data: teamToday } = await sb.from('attendance')
    .select('*')
    .eq('date', today)
    .eq('is_archived', false)
    .order('check_in', {ascending: true});
  // Aaj kis-kis ke naam se site visit punch hui
  const { data: svToday } = await sbClient.from('site_visits')
    .select('visited_by').eq('visit_date', today);
  const siteCountByName = {};
  (svToday || []).forEach(v => {
    (v.visited_by || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
      .forEach(n => { siteCountByName[n] = (siteCountByName[n] || 0) + 1; });
  });
  const getWorkBadge = (a) => {
    const key = (a.employee_name || '').trim().toLowerCase();
    let onSiteToday = !!siteCountByName[key];
    if (!onSiteToday) {
      const first = key.split(' ')[0];
      for (const n in siteCountByName) { if (n.split(' ')[0] === first) { onSiteToday = true; break; } }
    }
    if (a.work_type === 'WFH')
      return '<span class="badge b-blue" style="font-size:10px">🏠 WFH</span>';
    if (a.work_type === 'On Site')
      return '<span class="badge b-green" style="font-size:10px">📍 On Site</span>';
    if (a.work_type && a.work_type.includes('/'))
      return '<span class="badge b-amber" style="font-size:10px">🔄 ' + a.work_type + '</span>';
    return '<span class="badge b-navy" style="font-size:10px">🏢 Office</span>';
  };

  // Fetch active employees (photos + absent detection)
  const { data: empList } = await sb.from('employees').select('email,name,photo_url,weekly_off_pattern').eq('is_active', true);
  // Today's company holiday (Diwali, Dussehra...) and weekly offs are not "Absent"
  const { data: _holTodayRows } = await sb.from('holidays').select('*').eq('date', today);
  const _holToday = (_holTodayRows || [])[0] || null;
  const _todayObjTeam = _lvDate(today);
  const photoMap = {};
  (empList||[]).forEach(e => { if(e.photo_url) photoMap[e.email] = e.photo_url; });
  // On approved leave today -> exclude from absent
  const { data: leaveTodayTeam } = await sb.from('leaves').select('employee_email, status, specific_dates, from_date, to_date').in('status',['Approved','Pending']).not('is_archived', 'is', true).lte('from_date', today).gte('to_date', today);
  const _leaveStatusTeam = {};
  (leaveTodayTeam||[]).filter(l => leaveCoversDate(l, today)).forEach(l => {
    const k = String(l.employee_email).toLowerCase();
    if (_leaveStatusTeam[k] !== 'Approved') _leaveStatusTeam[k] = l.status;
  });
  const onLeaveEmailsTeam = new Set();   // on-leave people are now listed with an "On Leave" badge instead of being hidden
  const excludeTeam = new Set(['yash@sayashvastu.com','neha@sayashvastu.com']);

  const empTeamEl = document.getElementById('empTeamToday');
  if (empTeamEl) {
    {
      const _presentHtml = (teamToday||[]).filter(a => !excludeTeam.has(a.employee_email)).map(a => {
        const isMe = a.employee_email === currentUser.email;
        const workTypeBadge = a.work_type === 'WFH'
          ? '<span class="badge b-blue" style="font-size:10px">🏠 WFH</span>'
          : a.work_type === 'On Site'
          ? '<span class="badge b-green" style="font-size:10px">📍 On Site</span>'
          : (a.work_type && a.work_type.includes('/'))
          ? '<span class="badge b-amber" style="font-size:10px">🔄 ' + a.work_type + '</span>'
          : '<span class="badge b-navy" style="font-size:10px">🏢 Office</span>';
        const statusColor = a.check_out ? 'var(--muted)' : 'var(--green)';
        const statusText = a.check_out
          ? 'Checked out ' + new Date(a.check_out).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})
          : 'In since ' + new Date(a.check_in).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
const initials = esc(a.employee_name).substring(0,2).toUpperCase();
        const avBg = isMe ? 'var(--gold)' : 'var(--navy)';
        const avColor = isMe ? 'var(--navy)' : '#fff';
        const rowStyle = isMe ? 'background:#fdf9ef;border-radius:6px;' : '';
        const dispNameTeam = getDisplayName(a.employee_name, teamToday.map(x => ({name: x.employee_name})));
        const nameLabel = esc(dispNameTeam) + (isMe ? ' (You)' : '');
        const photoUrl = photoMap[a.employee_email];
        const avHtml = (photoUrl && photoUrl !== 'null' && photoUrl !== '')
          ? `<img src="${photoUrl}?t=${Date.now()}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;border:2px solid ${isMe?'var(--gold)':'var(--border)'}" onerror="this.parentNode.innerHTML='<div class=av style=background:${avBg};width:28px;height:28px;font-size:10px;color:${avColor}>${initials}</div>'">`
          : `<div class="av" style="background:${avBg};width:28px;height:28px;font-size:10px;color:${avColor}">${initials}</div>`;
return '<div onclick="openEmpQuickView(\'' + a.employee_email + '\')" style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f5f6fa;cursor:pointer;' + rowStyle + '" onmouseover="this.style.background=\'#f8f9fc\'" onmouseout="this.style.background=\'' + (rowStyle?'#fdf9ef':'') + '\'">'
        + avHtml
          + '<div style="flex:1">'
          + '<div style="font-size:12px;font-weight:600;color:var(--navy)">' + nameLabel + '</div>'
          + '<div style="font-size:10px;color:' + statusColor + ';margin-top:2px">' + statusText + '</div>'
          + '</div>'
+ getWorkBadge(a)
  + '</div>';
      }).join('');
      const _absentHtml = (empList||[]).filter(function(e){ return !(teamToday||[]).some(function(a){return a.employee_email===e.email;}) && !onLeaveEmailsTeam.has(e.email) && !excludeTeam.has(e.email); }).map(function(e){
        const _in = esc(e.name||e.email).substring(0,2).toUpperCase();
        const _dn = getDisplayName(e.name, (empList||[]).map(function(x){return {name:x.name};}));
        const _pu = photoMap[e.email];
        const _av = (_pu && _pu!=='null' && _pu!=='') ? '<img src="'+_pu+'" style="width:28px;height:28px;border-radius:50%;object-fit:cover;border:2px solid var(--border)">' : '<div class="av" style="background:#c9ccd6;width:28px;height:28px;font-size:10px;color:#fff">'+_in+'</div>';
        let _sub = 'Not checked in', _subColor = '#c0392b', _badge = '<span style="font-size:10px;background:#fdecea;color:#c0392b;padding:2px 8px;border-radius:10px;font-weight:600">Absent</span>';
        const _lvSt = _leaveStatusTeam[String(e.email).toLowerCase()];
        if (_lvSt) {
          _sub = _lvSt === 'Pending' ? 'Leave · approval pending' : 'On approved leave'; _subColor = 'var(--muted)';
          _badge = _lvSt === 'Pending'
            ? '<span style="font-size:10px;background:#fff4e0;color:#8a5200;padding:2px 8px;border-radius:10px;font-weight:600">🏖️ On Leave (Pending)</span>'
            : '<span style="font-size:10px;background:#e6f1fb;color:#185fa5;padding:2px 8px;border-radius:10px;font-weight:600">🏖️ On Leave</span>';
        } else if (_holToday) {
          _sub = esc(_holToday.title || _holToday.name || 'Holiday'); _subColor = 'var(--muted)';
          _badge = '<span style="font-size:10px;background:#fdf6e6;color:#8a6d2f;padding:2px 8px;border-radius:10px;font-weight:600">🎉 Holiday</span>';
        } else if (isWeeklyOff(_todayObjTeam, e.weekly_off_pattern || 'sunday_only')) {
          _sub = 'Weekly off'; _subColor = 'var(--muted)';
          _badge = '<span style="font-size:10px;background:#eef1f6;color:#5a6472;padding:2px 8px;border-radius:10px;font-weight:600">Week Off</span>';
        }
        return '<div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #f5f6fa">'+_av+'<div style="flex:1"><div style="font-size:12px;font-weight:600;color:var(--navy)">'+esc(_dn)+'</div><div style="font-size:10px;color:'+_subColor+';margin-top:2px">'+_sub+'</div></div>'+_badge+'</div>';
      }).join('');
      empTeamEl.innerHTML = (_presentHtml + _absentHtml) || '<div style="text-align:center;color:var(--muted);font-size:12px;padding:12px">No team data</div>';
    }
  }
}

async function loadCeoDashboard() {
  const h = new Date().getHours();
  const greet = h < 12 ? 'Good Morning' : h < 17 ? 'Good Afternoon' : 'Good Evening';
  document.getElementById('homeGreeting').textContent = greet + ', ' + currentUser.name + '! 👋';
  document.getElementById('homeSubtitle').textContent = "Here's your company overview for today";

  // Quote of the Day for CEO
  const ceoQuoteEl = document.getElementById('ceoDailyQuoteText');
  if (ceoQuoteEl) {
    const todayStrQ = new Date().toISOString().split('T')[0];
    const { data: customQuoteCeo } = await sb.from('daily_quotes').select('*').eq('quote_date', todayStrQ).maybeSingle();
    if (customQuoteCeo) {
      ceoQuoteEl.innerHTML = `"${esc(customQuoteCeo.text)}"<div style="font-size:12px;color:var(--gold);font-style:normal;font-weight:600;margin-top:8px;font-family:Manrope,sans-serif;letter-spacing:0.3px">— ${esc(customQuoteCeo.author || customQuoteCeo.posted_by_name)}</div>`;
    } else {
      const qCeo = getTodaysQuote();
      ceoQuoteEl.innerHTML = `"${esc(qCeo.text)}"<div style="font-size:12px;color:var(--gold);font-style:normal;font-weight:600;margin-top:8px;font-family:Manrope,sans-serif;letter-spacing:0.3px">— ${esc(qCeo.author)}</div>`;
    }
  }
const { count: totalEmp } = await sb.from('employees').select(EMP_COLS,{count:'exact'}).eq('is_active',true).not('role','in','(ceo,hr)');
  const { count: totalTasks } = await sb.from('tasks').select('*',{count:'exact'}).eq('is_archived',false);
  const { count: pendingLeaves } = await sb.from('leaves').select('*',{count:'exact'}).eq('status','Pending');
  const { count: doneTasks } = await sb.from('tasks').select('*',{count:'exact'}).eq('is_archived',false).eq('work_status','Completed');

const todayDate = new Date().toISOString().split('T')[0];
  const { data: ceoEmails } = await sb.from('employees').select('email').in('role',['ceo','hr']);
  const ceoEmailSet = new Set((ceoEmails||[]).map(e=>e.email));
  const { data: todayAtt } = await sb.from('attendance').select('*').eq('date', todayDate).eq('is_archived',false);
const { data: leaveTodayCount } = await sb.from('leaves').select('employee_email').in('status',['Approved','Pending']).not('is_archived', 'is', true).lte('from_date',todayDate).gte('to_date',todayDate);
  const leaveEmails = new Set((leaveTodayCount||[]).map(l=>l.employee_email));
  const onLeaveCount = leaveEmails.size;
const presentEmails = new Set((todayAtt||[]).filter(a=>(a.status==='Present'||a.status==='Half Day') && !ceoEmailSet.has(a.employee_email) && !leaveEmails.has(a.employee_email)).map(a=>a.employee_email));
  const presentToday = presentEmails.size;
  const { data: allActiveEmps } = await sb.from('employees').select('email, weekly_off_pattern').eq('is_active',true).not('role','in','(ceo,hr)');

  function isOffToday(pattern, dateObj) {
    const day = dateObj.getDay(); // 0=Sun, 6=Sat
    if (!pattern || pattern === 'sunday_only') return day === 0;
    if (pattern === 'sat_sun_both') return day === 0 || day === 6;
    if (pattern === 'alternate_saturday') {
      if (day === 0) return true;
      if (day === 6) {
        const nth = Math.ceil(dateObj.getDate() / 7);
        return nth === 2 || nth === 4; // 2nd & 4th Saturday off
      }
      return false;
    }
    return day === 0;
  }

  const todayObjForOff = new Date();
  const { data: _holCeo } = await sb.from('holidays').select('date').eq('date', todayDate);
  const _isHolidayCeo = !!(_holCeo && _holCeo.length);
  const absentToday = _isHolidayCeo ? 0 : (allActiveEmps||[]).filter(e =>
    !presentEmails.has(e.email) &&
    !leaveEmails.has(e.email) &&
    !isOffToday(e.weekly_off_pattern, todayObjForOff)
  ).length;  
  const { data: allTasks } = await sb.from('tasks').select('*').eq('is_archived',false);
  const today2 = new Date(); today2.setHours(0,0,0,0);
  const delayedTasks = (allTasks||[]).filter(t=>{
    const ed = t.end_date ? new Date(t.end_date) : null;
    return ed && today2 > ed && t.work_status !== 'Completed';
  });

  document.getElementById('nb-leave-approve').textContent = pendingLeaves || 0;
  if (pendingLeaves > 0) document.getElementById('nb-leave-approve').style.display = 'inline-block';

document.getElementById('ceoDashStats').innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:12px;margin-bottom:20px">
      <div style="background:var(--navy);border-radius:10px;padding:14px 12px;cursor:pointer" onclick="showView('allTasks')">
        <div style="font-size:16px;margin-bottom:6px">📋</div>
        <div style="font-size:22px;font-weight:800;color:#fff;line-height:1">${totalTasks||0}</div>
        <div style="font-size:9px;color:rgba(255,255,255,0.45);margin-top:4px;text-transform:uppercase;letter-spacing:0.5px;font-weight:700">Total Tasks</div>
      </div>
      <div style="background:var(--navy);border-radius:10px;padding:14px 12px;cursor:pointer" onclick="showView('allTasks')">
        <div style="font-size:16px;margin-bottom:6px">✅</div>
        <div style="font-size:22px;font-weight:800;color:#fff;line-height:1">${doneTasks||0}</div>
        <div style="font-size:9px;color:rgba(255,255,255,0.45);margin-top:4px;text-transform:uppercase;letter-spacing:0.5px;font-weight:700">Completed</div>
      </div>
<div style="background:#fff;border-radius:10px;padding:14px 12px;border:1px solid var(--border);border-left:3px solid var(--green);cursor:pointer">
        <div style="font-size:16px;margin-bottom:6px">🟢</div>
        <div style="font-size:22px;font-weight:800;color:var(--green);line-height:1">${presentToday}</div>
        <div style="font-size:9px;color:var(--muted);margin-top:4px;text-transform:uppercase;letter-spacing:0.5px;font-weight:700">Present Today</div>
      </div>
      <div style="background:#fff;border-radius:10px;padding:14px 12px;border:1px solid var(--border);border-left:3px solid var(--red);cursor:pointer">
        <div style="font-size:16px;margin-bottom:6px">🔴</div>
        <div style="font-size:22px;font-weight:800;color:var(--red);line-height:1">${absentToday}</div>
        <div style="font-size:9px;color:var(--muted);margin-top:4px;text-transform:uppercase;letter-spacing:0.5px;font-weight:700">Absent Today</div>
      </div>
      <div style="background:#fff;border-radius:10px;padding:14px 12px;border:1px solid var(--border);border-left:3px solid var(--red);cursor:pointer" onclick="showView('allTasks')">
        <div style="font-size:16px;margin-bottom:6px">⚠️</div>
        <div style="font-size:22px;font-weight:800;color:var(--red);line-height:1">${delayedTasks.length}</div>
        <div style="font-size:9px;color:var(--muted);margin-top:4px;text-transform:uppercase;letter-spacing:0.5px;font-weight:700">Delayed</div>
      </div>
      <div style="background:#fff;border-radius:10px;padding:14px 12px;border:1px solid var(--border);border-left:3px solid var(--amber);cursor:pointer" onclick="showView('leaveApprove')">
        <div style="font-size:16px;margin-bottom:6px">⏳</div>
        <div style="font-size:22px;font-weight:800;color:var(--amber);line-height:1">${pendingLeaves||0}</div>
        <div style="font-size:9px;color:var(--muted);margin-top:4px;text-transform:uppercase;letter-spacing:0.5px;font-weight:700">Leave Pending</div>
      </div>
    </div>
  `;
  document.getElementById('homeStats').innerHTML = '';
  document.getElementById('ceoActivitySection').style.display = 'block';
  loadCeoActivityFeed();

  // CEO notices
  const { data: notices } = await sb.from('notices').select('*').eq('is_active',true).order('created_at',{ascending:false}).limit(3);
  const noticesEl = document.getElementById('homeNotices');
  if (noticesEl) {
    if (!notices||!notices.length) {
      noticesEl.innerHTML = '<p style="color:var(--muted);font-size:13px;text-align:center;padding:20px">No notices yet</p>';
    } else {
      noticesEl.innerHTML = notices.map(n=>`
        <div style="padding:10px 0;border-bottom:1px solid var(--border)">
          <div style="display:flex;align-items:center;gap:6px">
            <span class="badge ${n.priority==='Urgent'?'b-red':n.priority==='High'?'b-gold':'b-blue'}" style="font-size:10px">${n.priority}</span>
            <span style="font-size:13px;font-weight:600;color:var(--navy)">${esc(n.title)}</span>
          </div>
          <div style="font-size:11px;color:var(--muted);margin-top:3px">${esc(n.content.substring(0,70))}...</div>
        </div>
      `).join('');
    }
  }

  // On Leave Today
  const todayStr = new Date().toISOString().split('T')[0];
const { data: leaveTodayRawCeo } = await sb.from('leaves').select('*').eq('status','Approved');
  const leaveToday = (leaveTodayRawCeo || []).filter(l => {
    const inRange = l.from_date <= todayStr && l.to_date >= todayStr;
    const inSpecific = l.specific_dates && l.specific_dates.split(',').map(d => d.trim()).some(d => {
      const parts = d.split('-');
      if (parts.length === 3) {
        const normalized = parts[2] + '-' + parts[1].padStart(2,'0') + '-' + parts[0].padStart(2,'0');
        return normalized === todayStr;
      }
      return d === todayStr;
    });
    return inRange || inSpecific;
  });
  const leaveTodayEl = document.getElementById('ceoLeaveToday');
  if (leaveTodayEl) {
    if (!leaveToday||!leaveToday.length) {
      leaveTodayEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:12px;padding:12px">No one on leave</div>';
    } else {
      leaveTodayEl.innerHTML = leaveToday.map(l=>`
        <div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f5f6fa">
          <div class="av" style="background:var(--red);width:26px;height:26px;font-size:9px">${esc(l.employee_name).substring(0,2).toUpperCase()}</div>
          <div>
            <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(l.employee_name)}</div>
            <div style="font-size:10px;color:var(--muted)">${esc(l.leave_type)}</div>
          </div>
        </div>`).join('');
    }
  }

  // WFH Today
const { data: wfhToday } = await sb.from('attendance').select('*').eq('date',todayStr).eq('is_archived',false).eq('work_type','WFH').is('check_out', null);
  const wfhEl = document.getElementById('ceoWFHToday');
  if (wfhEl) {
    if (!wfhToday||!wfhToday.length) {
      wfhEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:12px;padding:12px">No one on WFH</div>';
    } else {
      wfhEl.innerHTML = wfhToday.map(a=>`
        <div style="display:flex;align-items:center;gap:8px;padding:7px 0;border-bottom:1px solid #f5f6fa">
          <div class="av" style="background:var(--blue);width:26px;height:26px;font-size:9px">${esc(a.employee_name).substring(0,2).toUpperCase()}</div>
          <div>
            <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(a.employee_name)}</div>
            <div style="font-size:10px;color:var(--muted)">Working from home</div>
          </div>
        </div>`).join('');
    }
  }

  // Work Anniversary & New Joinings
  const mm = String(new Date().getMonth()+1).padStart(2,'0');
  const dd = String(new Date().getDate()).padStart(2,'0');
const { data: allEmpsAnn } = await sb.from('employees').select('name,designation,joining_date').eq('is_active',true);
  const todayForJoinCeo = new Date(); todayForJoinCeo.setHours(0,0,0,0);
  const anniversaries = (allEmpsAnn||[]).filter(e => {
    if (!e.joining_date) return false;
    const jd = new Date(e.joining_date); jd.setHours(0,0,0,0);
    const isAnniversaryToday = String(jd.getMonth()+1).padStart(2,'0')===mm && String(jd.getDate()).padStart(2,'0')===dd;
    const daysSinceJoining = Math.floor((todayForJoinCeo - jd) / 86400000);
    const isNewJoineeWithinWeek = daysSinceJoining >= 0 && daysSinceJoining <= 6;
    return isAnniversaryToday || isNewJoineeWithinWeek;
  });
  const annEl = document.getElementById('ceoAnniversary');
  if (annEl) {
    if (!anniversaries.length) {
      annEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:12px;padding:12px">No anniversaries today</div>';
    } else {
annEl.innerHTML = anniversaries.map(e => {
        const years = new Date().getFullYear() - new Date(e.joining_date).getFullYear();
        const icon = years === 0 ? '👋' : '🏆';
        return `<div style="display:flex;align-items:flex-start;gap:8px;padding:10px 0;border-bottom:1px solid #f5f6fa">
<span style="font-size:18px">${icon}</span>
          <div>
            ${years!==0 ? `<div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(e.name)}</div>` : ''}
            ${years===0?`
<div style="font-size:11px;font-weight:700;color:var(--gold)">Hello ${esc(e.name)}!</div>
              <div style="font-size:10px;color:var(--muted);margin-top:4px;line-height:1.5">A warm welcome to the Sayash Vastu family! We are excited to have you on board and look forward to the skills, ideas, and enthusiasm you bring to our team. Wishing you a successful career and a wonderful experience with us.</div>
              <div style="font-size:10px;color:var(--muted);margin-top:6px">Best Regards,<br>Team Sayash Vastu</div>
            `:`<div style="font-size:10px;color:var(--muted)">${years} year${years!==1?'s':''} with Sayash Vastu!</div>`}
          </div>
        </div>`;
      }).join('');
    }
  }

  // CEO My Tasks (tasks assigned to CEO by employees) - dashboard preview
  const { data: ceoTasks } = await sb.from('tasks')
    .select('*')
    .eq('assigned_to_email', currentUser.email)
    .eq('is_archived', false)
    .neq('work_status', 'Completed')
    .order('created_at', {ascending: false})
    .limit(5);

  const ceoTasksEl = document.getElementById('ceoDashMyTasks');
  if (ceoTasksEl) {
    if (!ceoTasks || !ceoTasks.length) {
      ceoTasksEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:12px;padding:16px">No active tasks assigned to you</div>';
    } else {
      const today2 = new Date(); today2.setHours(0,0,0,0);
      ceoTasksEl.innerHTML = ceoTasks.map(t => {
        const endD = t.end_date ? new Date(t.end_date) : null;
        const isLate = endD && today2 > endD;
        return '<div style="display:flex;align-items:center;gap:10px;padding:10px 14px;border-bottom:1px solid #f5f6fa;' + (isLate?'background:#fdf0ee':'') + '">'
          + '<div style="flex:1">'
          + '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">'
          + '<span style="background:#e8ecf5;color:var(--navy);padding:1px 7px;border-radius:4px;font-size:10px;font-weight:700">' + esc(t.project) + '</span>'
          + statusBadge(t.work_status)
          + '</div>'
          + '<div style="font-size:12px;font-weight:600;color:var(--navy);margin-top:4px">' + esc(t.task_detail.substring(0,60)) + (t.task_detail.length>60?'...':'') + '</div>'
          + '<div style="font-size:11px;color:var(--muted);margin-top:2px">👤 By: ' + esc(t.assigned_by_name||'—') + ' &nbsp;|&nbsp; End: <span style="color:' + (isLate?'var(--red)':'var(--muted)') + ';font-weight:' + (isLate?'700':'400') + '">' + fmtDate(t.end_date) + (isLate?' ⚠️':'') + '</span></div>'
          + '</div>'
          + '</div>';
      }).join('')
      + (ceoTasks.length >= 5 ? '<div style="padding:10px 14px;text-align:center"><button class="btn btn-outline btn-sm" onclick="showView(&quot;ceoMyTasks&quot;)">View All →</button></div>' : '');
    }
  }
 // Payment Follow-ups Due (overdue + today)
  const { data: pendingFollowupsCeo } = await sbClient.from('followups').select('*, clients(name)').eq('done', false).eq('type', 'Payment Follow-up').order('next_followup', {ascending: true});
  const ceoPayFollowEl = document.getElementById('ceoPayFollowups');
  if (ceoPayFollowEl) {
const overdueFollows = (pendingFollowupsCeo||[]).filter(f => f.next_followup);
    if (!overdueFollows.length) {
      ceoPayFollowEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:12px;padding:16px">No payment follow-ups due</div>';
    } else {
      ceoPayFollowEl.innerHTML = overdueFollows.map(f => {
        const isOverdue = f.next_followup < todayStr;
        return `<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f6fa">
          <div>
            <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(f.clients?.name||'-')}</div>
            <div style="font-size:11px;color:${isOverdue?'var(--red)':'var(--muted)'};font-weight:${isOverdue?'700':'400'}">${fmtDate(f.next_followup)}${isOverdue?' ⚠️ Overdue':' (Today)'}</div>
          </div>
          <button class="btn btn-outline btn-sm" onclick="showView('pendingPayments')">View →</button>
        </div>`;
      }).join('');
    }
  }
    // Today's Attendance Log
  const { data: todayAttAll } = await sb.from('attendance').select('*').eq('date',todayStr).eq('is_archived',false).order('check_in',{ascending:true});
  const { data: todayLeavesCeo } = await sb.from('leaves').select('employee_email').eq('status','Approved').lte('from_date',todayStr).gte('to_date',todayStr);
  const todayLeaveSet = new Set((todayLeavesCeo||[]).map(l=>l.employee_email));
  const { data: ceoEmpPhotos } = await sb.from('employees').select('email,photo_url').eq('is_active', true);
  const ceoPhotoMap = {};
  (ceoEmpPhotos||[]).forEach(e => { if(e.photo_url) ceoPhotoMap[e.email] = e.photo_url; });
  const todayLogEl = document.getElementById('ceoTodayLog');
  if (todayLogEl) {
    if (!todayAttAll||!todayAttAll.length) {
      todayLogEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:12px;padding:20px">No attendance marked today</div>';
    } else {
      todayLogEl.innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:12px">
        <thead><tr style="background:#f8f9fc;border-bottom:1px solid var(--border)">
          <th style="padding:8px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Employee</th>
          <th style="padding:8px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Check In</th>
          <th style="padding:8px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Check Out</th>
          <th style="padding:8px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Hours</th>
          <th style="padding:8px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Type</th>
          <th style="padding:8px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Location</th>
          <th style="padding:8px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Status</th>
        </tr></thead>
        <tbody>${todayAttAll.map(a=>`<tr style="border-bottom:1px solid #f5f6fa">
<td style="padding:9px 14px">
  <div style="display:flex;align-items:center;gap:8px">
    ${ceoPhotoMap[a.employee_email] 
  ? `<img src="${ceoPhotoMap[a.employee_email]}?t=${Date.now()}" style="width:28px;height:28px;border-radius:50%;object-fit:cover;border:1px solid var(--border)" onerror="this.style.display='none'">`
      : `<div class="av" style="background:var(--navy);width:28px;height:28px;font-size:10px">${esc(a.employee_name).substring(0,2).toUpperCase()}</div>`
    }
    <span style="font-weight:600;color:var(--navy)">${esc(getDisplayName(a.employee_name, todayAttAll.map(x => ({name: x.employee_name}))))}</span>
  </div>
</td>
          <td style="padding:9px 14px">${a.check_in?new Date(a.check_in).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—'}</td>
          <td style="padding:9px 14px">${a.check_out?new Date(a.check_out).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—'}</td>
          <td style="padding:9px 14px;font-weight:600">${a.working_hours?parseFloat(a.working_hours).toFixed(1)+'h':'—'}</td>
<td style="padding:9px 14px">
  <div style="display:flex;align-items:center;gap:6px">
    <span class="badge ${a.work_type==='WFH'?'b-blue':a.work_type==='On Site'?'b-green':'b-navy'}" style="font-size:10px">${a.work_type||'Office'}</span>
    <select onchange="updateWorkType('${a.id}',this.value)" style="font-size:10px;padding:2px 4px;border:1px solid var(--border);border-radius:4px;cursor:pointer;font-family:Manrope,sans-serif;color:var(--navy)">
      <option value="">Change</option>
      <option value="Office" ${a.work_type==='Office'?'selected':''}>🏢 Office</option>
      <option value="WFH" ${a.work_type==='WFH'?'selected':''}>🏠 WFH</option>
      <option value="On Site" ${a.work_type==='On Site'?'selected':''}>📍 On Site</option>
      <option value="On Site/Office" ${a.work_type==='On Site/Office'?'selected':''}>🔄 On Site/Office</option>
      <option value="Office/On Site" ${a.work_type==='Office/On Site'?'selected':''}>🔄 Office/On Site</option>
    </select>
  </div>
</td>
          <td style="padding:9px 14px;font-size:11px;color:var(--muted)">
            ${a.latitude && a.longitude ? 
  `<a href="https://maps.google.com/?q=${a.latitude},${a.longitude}" target="_blank" style="color:var(--blue);text-decoration:none;font-size:11px">📍 View Map</a><br><span style="font-size:10px;color:var(--muted)">${a.location_address ? esc(a.location_address.substring(0,30)) : ''}</span>` 
  : (a.location_address ? `<span style="font-size:10px;color:var(--muted)">🏢 ${esc(a.location_address.substring(0,35))}</span>` : a.ip_address ? `<span style="font-size:10px;color:var(--muted)">🖥️ Office | ${esc(a.ip_address)}</span>` : '—')}
          </td>
<td style="padding:9px 14px">${attBadge(todayLeaveSet.has(a.employee_email) ? 'Leave' : a.status)}</td>
        </tr>`).join('')}
        </tbody></table>`;
    }
  }

// Upcoming Birthdays for CEO (next 30 days)
  const { data: allEmpsBday } = await sb.from('employees').select('name,designation,date_of_birth').eq('is_active',true);
  const _ceoBdayToday = new Date();
  const upBdays = (allEmpsBday||[]).map(e => {
    if (!e.date_of_birth) return null;
    const dob = new Date(e.date_of_birth);
    const thisYear = new Date(_ceoBdayToday.getFullYear(), dob.getMonth(), dob.getDate());
    const nextYear = new Date(_ceoBdayToday.getFullYear()+1, dob.getMonth(), dob.getDate());
    const upcoming = thisYear >= new Date(_ceoBdayToday.getFullYear(), _ceoBdayToday.getMonth(), _ceoBdayToday.getDate()) ? thisYear : nextYear;
    const daysLeft = Math.ceil((upcoming - _ceoBdayToday) / (1000*60*60*24));
    return { ...e, _upcomingDate: upcoming, _daysLeft: daysLeft };
  }).filter(e => e && e._daysLeft <= 30)
    .sort((a,b) => a._daysLeft - b._daysLeft);
  const ceoBdayEl = document.getElementById('ceoBirthdays');
  if (ceoBdayEl) {
    if (!upBdays.length) {
      ceoBdayEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:12px;padding:12px">No birthdays in the next 30 days</div>';
    } else {
      const months2=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      ceoBdayEl.innerHTML = upBdays.map(e=>{
        const dob = new Date(e.date_of_birth);
        const isToday = dob.getDate()===_ceoBdayToday.getDate() && dob.getMonth()===_ceoBdayToday.getMonth();
        return `<div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #f5f6fa">
          <div class="av" style="background:${isToday?'var(--gold)':'var(--navy)'};width:28px;height:28px;font-size:10px;color:${isToday?'var(--navy)':'#fff'}">${esc(e.name).substring(0,2).toUpperCase()}</div>
          <div style="flex:1">
            <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(e.name)}</div>
            <div style="font-size:10px;color:var(--muted)">${esc(e.designation||'')}</div>
          </div>
          <div style="font-size:11px;font-weight:600;color:${isToday?'var(--gold)':'var(--muted)'}">${isToday?'🎂 Today!':dob.getDate()+' '+months2[dob.getMonth()]}</div>
        </div>`;
      }).join('');
    }
  }

  loadTodayAttendanceWidget();
}

function updateEmpClock() {
  const el = document.getElementById('empClock');
  if (el) {
    el.textContent = new Date().toLocaleTimeString('en-IN', {hour:'2-digit', minute:'2-digit'});
  }
}

function showLoginTypeOptions() {
  const btn = document.getElementById('empLoginBtn');
  const wrap = document.getElementById('loginTypeWrap');
  if (btn) btn.style.display = 'none';
  if (wrap) wrap.style.display = 'flex';
}

async function markEmpLogin(workType) {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const wrap = document.getElementById('loginTypeWrap');
  if (wrap) wrap.style.display = 'none';

  // Get IP Address
  let ip_address = null;
  try {
    const ipRes = await fetch('https://api.ipify.org?format=json');
    const ipData = await ipRes.json();
    ip_address = ipData.ip;
  } catch(e) {
    console.log('IP fetch failed:', e.message);
  }
  // Get location based on work type
  let latitude = null, longitude = null, location_address = null;
 if (workType === 'Office') {
    latitude = 28.6917;
    longitude = 77.1520;
    location_address = '3rd Floor, Big Jos Tower, Netaji Subhash Place, New Delhi';
  } else {
    try {
      const pos = await new Promise((resolve, reject) => 
        navigator.geolocation.getCurrentPosition(resolve, reject, {timeout: 8000}));
      latitude = pos.coords.latitude;
      longitude = pos.coords.longitude;
      location_address = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
        const geo = await res.json();
        if (geo.display_name) location_address = geo.display_name.split(',').slice(0,3).join(',');
      } catch(e) {}
    } catch(e) {
      console.log('Location not available:', e.message);
    }
  }

  const { data: emp } = await sb.from('employees').select('id,shift_start,shift_end').eq('email', currentUser.email).single();
  await ensureShiftMap(true);
  // Use this employee's own shift straight from their row, so the late check never falls back to 10:00
  if (emp && emp.shift_start) {
    const _k = String(currentUser.email).toLowerCase();
    window._shiftByEmail[_k] = emp.shift_start;
    if (emp.shift_end) window._shiftEndByEmail[_k] = emp.shift_end;
  }

  const _payload = {
    employee_id: emp?.id,
    employee_email: currentUser.email,
    employee_name: currentUser.name,
    date: today,
    check_in: now.toISOString(),
    status: 'Present',   // final status is set at check-out from hours worked
    work_type: workType || 'Office',
    latitude: latitude,
    longitude: longitude,
    location_address: location_address,
    ip_address: ip_address
  };

  // ── Late-coming reason gate: 3 late marks allowed; 4th late onwards must submit a reason before attendance is marked ──
  const _isLateNow = isLateCheckin(now, currentUser.email);
  let _priorLate = 0;
  if (_isLateNow) {
    try {
      const _mStart = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-01`;
      const _policyStart = '2026-09-21';
      const _effStart = _mStart > _policyStart ? _mStart : _policyStart;
      const { data: _att } = await sb.from('attendance').select('check_in').eq('employee_email', currentUser.email).eq('is_archived', false).gte('date', _effStart);
      (_att || []).forEach(a => { if (isLateCheckin(a.check_in, currentUser.email)) _priorLate++; });
    } catch(e) { console.error('late count', e); }
  }

  if (_isLateNow && _priorLate >= 3) {
    // 4th (or later) late → hold attendance until a reason is submitted
    window._pendingCheckin = { payload: _payload, now: now, workType: workType };
    openLateReasonModal(_priorLate + 1);
    return;
  }

  await _finishCheckin(_payload, now, workType);
}

async function _finishCheckin(payload, now, workType) {
  const { error } = await sb.from('attendance').insert(payload);
  if (error) { showToast('❌ '+error.message, 'err'); return; }
  const typeLabel = workType==='WFH'?'Work From Home':workType==='On Site'?'On Site':'Office';
  showToast(`✅ Logged in (${typeLabel}) at `+now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}), 'ok');
  // Early login appreciation (before 10 AM)
  if ((now.getHours() * 60 + now.getMinutes()) < _shiftStartMin(currentUser.email)) { showEarlyLoginAppreciation(); }
  loadEmpDashboard();
}

function openLateReasonModal(lateNo) {
  const ex = document.getElementById('lateReasonModal'); if (ex) ex.remove();
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="lateReasonModal">
      <div class="modal" style="max-width:460px">
        <div style="padding:22px 24px">
          <div style="font-size:16px;font-weight:800;color:var(--navy);margin-bottom:6px">⏰ Reason for late check-in required</div>
          <div style="font-size:13px;color:var(--muted);line-height:1.55;margin-bottom:16px">You've already used your <strong>3 late allowances</strong> this month. This is late check-in <strong>#${lateNo}</strong>. Please share why you're running late — your attendance will be marked once you submit, and we'll suggest something that may help.</div>
          <textarea id="lateReasonText" rows="3" placeholder="e.g. Heavy traffic, woke up late, feeling unwell, personal work at home..." style="width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;outline:none;resize:vertical"></textarea>
          <div id="lateReasonErr" style="color:var(--red);font-size:12px;margin-top:6px;display:none">Please enter a reason — your attendance won't be marked until you do.</div>
          <div style="display:flex;justify-content:flex-end;margin-top:16px">
            <button class="btn btn-gold" onclick="submitLateReason()">Submit &amp; Mark Attendance</button>
          </div>
        </div>
      </div>
    </div>`);
  setTimeout(() => { const t = document.getElementById('lateReasonText'); if (t) t.focus(); }, 80);
}

async function submitLateReason() {
  const t = document.getElementById('lateReasonText');
  const reason = ((t && t.value) || '').trim();
  if (reason.length < 3) { const e = document.getElementById('lateReasonErr'); if (e) e.style.display = 'block'; return; }
  const pending = window._pendingCheckin;
  if (!pending) { closeModal('lateReasonModal'); return; }
  const payload = Object.assign({}, pending.payload, { late_reason: reason });
  const { error } = await sb.from('attendance').insert(payload);
  if (error) { showToast('❌ '+error.message, 'err'); return; }
  window._pendingCheckin = null;
  closeModal('lateReasonModal');
  const typeLabel = pending.workType==='WFH'?'Work From Home':pending.workType==='On Site'?'On Site':'Office';
  showToast(`✅ Attendance marked (${typeLabel})`, 'ok');
  showLateSolution(reason);
  loadEmpDashboard();
}

function _lateSolutionFor(reason) {
  const r = (reason || '').toLowerCase();
  if (/traffic|jam|road|metro|bus|train|transport|cab|auto|commut/.test(r))
    return "Traffic is unpredictable, so give yourself a buffer — try leaving 15–20 minutes earlier and checking a live maps app before you start to pick a clearer route. If one stretch is always jammed, tell HR; we can look at a slightly flexible start time.";
  if (/alarm|woke|wake|slept|sleep|overslept|late night|get ?up|uth/.test(r))
    return "Mornings can be tough. Two alarms 10 minutes apart, phone kept across the room, and winding down 30 minutes earlier at night make waking up on time far easier. Small habit, big difference.";
  if (/sick|unwell|ill|fever|health|pain|doctor|hospital|medical|tabiyat|bimar/.test(r))
    return "Your health comes first — please don't push yourself. If you're not well, you can apply for a leave or half day from the Leave section. Take care and recover fully. 🙏";
  if (/family|personal|home|kid|child|parent|wife|husband|emergency|ghar/.test(r))
    return "Family matters are important. If something regularly needs your time in the mornings, talk to HR about a short-term flexible start — a planned adjustment beats a daily rush.";
  if (/rain|weather|cold|storm|flood|fog|barish|mausam/.test(r))
    return "Bad weather makes commuting hard. On such days leave a little earlier, or choose Work From Home at check-in (if your work allows) to stay safe and on time.";
  if (/far|distance|live far|long way|travel|door|duur/.test(r))
    return "A long commute adds up. Leaving 15–20 minutes earlier gives a cushion for delays. If distance is a regular issue, discuss an occasional WFH day or a flexible start with HR.";
  if (/forgot|forget|bhool|bhul|miss|didn'?t login|did not login|login nahi|punch|mark nahi/.test(r))
    return "No problem — it happens. Set a daily phone reminder at your check-in time so it becomes a habit. If you actually reached on time but forgot to log in, use the Attendance Regularization section to correct that day.";
  if (/worked late|work late|overtime|late yesterday|stayed late|extra hour|night|der tak|kaam|late night work/.test(r))
    return "Thanks for putting in the extra hours — that's genuinely appreciated. If working late regularly affects your mornings, talk to HR about a flexible start on those days so you get proper rest.";
  if (/meeting|client|site|visit|field|outside|bahar/.test(r))
    return "Got it — field/client work is part of the job. On such days, mark 'On Site' at check-in so your attendance reflects it correctly, and inform your senior in advance when possible.";
  if (/not applicable|na|n\/a|no reason|kuch nahi|-/.test(r.trim()))
    return `If there was no specific reason this time, that's okay — just aim to check in by ${_lateCutoffLabel(currentUser.email)} going forward. A consistent on-time start sets a good rhythm for the whole day.`;
  return "Thanks for sharing. Planning your morning the night before — bag and clothes ready, and leaving 15 minutes earlier than you think you need — fixes most delays. If something specific keeps coming up, HR is happy to help find a workable solution.";
}

function showLateSolution(reason) {
  const sol = _lateSolutionFor(reason);
  const ex = document.getElementById('lateSolutionModal'); if (ex) ex.remove();
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="lateSolutionModal" onclick="if(event.target===this) closeModal('lateSolutionModal')">
      <div class="modal" style="max-width:440px">
        <div style="padding:24px;text-align:center">
          <div style="font-size:40px;margin-bottom:10px">🤝</div>
          <div style="font-size:15px;font-weight:800;color:var(--navy);margin-bottom:12px">A suggestion that might help</div>
          <div style="font-size:13px;color:var(--text);line-height:1.6;background:#f8f9fc;border:1px solid var(--border);border-radius:10px;padding:14px 16px;text-align:left">${sol}</div>
          <button class="btn btn-gold" onclick="closeModal('lateSolutionModal')" style="margin-top:18px;padding:10px 28px">Got it 👍</button>
        </div>
      </div>
    </div>`);
}

function showEarlyLoginAppreciation() {
  const earlyQuotes = [
    "Early birds build empires. Great start today! 🌅",
    "Discipline like this is what sets top performers apart. Keep it up! 💪",
    "You showed up early — that's leadership in action. 🌟",
    "The best work happens before the world wakes up. Well done! ☀️",
    "Consistency beats motivation. You're proving it today! 🔥",
    "Early start, strong finish. Your future self thanks you. 🙌"
  ];
  const quote = earlyQuotes[Math.floor(Math.random() * earlyQuotes.length)];
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="earlyLoginModal" onclick="if(event.target===this) closeModal('earlyLoginModal')">
      <div class="modal" style="max-width:420px;text-align:center;padding:36px 28px;background:linear-gradient(135deg,var(--navy) 0%,var(--navy2) 100%)">
        <div style="font-size:44px;margin-bottom:14px">🌟</div>
        <div style="font-size:13px;font-weight:700;color:var(--gold);text-transform:uppercase;letter-spacing:2px;margin-bottom:12px">Early Bird!</div>
        <div style="font-size:18px;color:#fff;font-weight:500;line-height:1.6;font-family:'Cormorant Garamond',serif;font-style:italic;margin-bottom:20px">"${quote}"</div>
        <button class="btn btn-gold" onclick="closeModal('earlyLoginModal')" style="padding:10px 28px">Let's go! 🚀</button>
      </div>
    </div>
  `);
  setTimeout(() => { const el = document.getElementById('earlyLoginModal'); if (el) el.remove(); }, 6000);
}
// Person switched location during the day (site ↔ office) — records combined work_type in attendance
async function switchWorkLocation() {
  const today = new Date().toISOString().split('T')[0];
  const { data: att } = await sb.from('attendance').select('id, work_type')
    .eq('employee_email', currentUser.email)
    .eq('date', today)
    .eq('is_archived', false)
    .order('check_in', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!att) { showToast('⚠️ No login found for today', 'warn'); return; }
  const wt = att.work_type || 'Office';
  let combined;
  if (wt === 'On Site') combined = 'On Site/Office';
  else if (wt === 'Office') combined = 'Office/On Site';
  else { showToast('ℹ️ Switch applies only to On Site / Office days', 'warn'); return; }
  if (!confirm('Mark that you switched location today? Attendance will show: ' + combined)) return;
  const { error } = await sb.from('attendance').update({ work_type: combined }).eq('id', att.id);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Location switched — ' + combined, 'ok');
  loadEmpDashboard();
}

  async function markEmpLogout() {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const btn = document.getElementById('empLogoutBtn');
  btn.disabled = true; btn.textContent = 'Logging out...';
const { data: todayAtt } = await sb.from('attendance').select('*')
    .eq('employee_email', currentUser.email)
    .eq('date', today)
    .eq('is_archived',false)
    .is('check_out', null)
    .order('check_in', {ascending: false})
    .limit(1)
    .maybeSingle();
  if (!todayAtt) { showToast('❌ No login found!', 'err'); btn.disabled=false; btn.textContent='🚪 Log Out'; return; }
  const hrs = ((now - new Date(todayAtt.check_in))/3600000).toFixed(2);
  const status = await _attDayStatus(currentUser.email, todayAtt.date || today, todayAtt.check_in, now);
  const { error } = await sb.from('attendance').update({
    check_out: now.toISOString(),
    working_hours: hrs, status
  }).eq('id', todayAtt.id);
  btn.disabled = false; btn.textContent = '🚪 Log Out';
  if (error) { showToast('❌ '+error.message, 'err'); return; }
  showToast(`✅ Logged out! Worked ${parseFloat(hrs).toFixed(1)} hrs — ${status}`, 'ok');
  loadEmpDashboard();
}

async function loadTicketBadge() {
  try {
    const isCEO = currentUser.role === 'ceo' || currentUser.role === 'manager';
    let query = sb.from('tickets').select('id').eq('status','Open');
    if (!isCEO) query = query.eq('created_by_email', currentUser.email);
    const { data } = await query;
    const badge = document.getElementById('nb-tickets');
    if (badge) {
      const count = (data||[]).length;
      badge.textContent = count;
      badge.style.display = count > 0 ? 'inline-block' : 'none';
    }
  } catch(e) {}
}

async function loadHelpBadge() {
  try {
    const { data } = await sb.from('help_requests').select('id')
      .eq('to_email', currentUser.email).eq('is_resolved', false);
    const badge = document.getElementById('nb-help');
    if (badge) {
      const count = (data||[]).length;
      badge.textContent = count;
      badge.style.display = count > 0 ? 'inline-block' : 'none';
    }
  } catch(e) {}
}

async function loadCeoActivityFeed() {
  document.getElementById('ceoActivitySection').style.display = 'block';
  const { data: tasks } = await sb.from('tasks').select('*').eq('is_archived',false).order('updated_at',{ascending:false});
  const { data: todayAtt } = await sb.from('attendance').select('*').eq('date', new Date().toISOString().split('T')[0]).eq('is_archived',false);
const { data: emps } = await sb.from('employees').select('name,email,designation,role,weekly_off_pattern').eq('is_active',true);
  const _todayStrFeed = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); })();
  const { data: _holFeed } = await sb.from('holidays').select('*').eq('date', _todayStrFeed);
  const { data: _lvFeed } = await sb.from('leaves').select('employee_email').in('status',['Approved','Pending']).not('is_archived', 'is', true).lte('from_date', _todayStrFeed).gte('to_date', _todayStrFeed);
  const _onLeaveFeed = new Set((_lvFeed || []).map(l => l.employee_email));
  const el = document.getElementById('ceoActivityFeed');

  if (!tasks || !tasks.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">📭</div><p>No activity yet</p></div>';
    return;
  }

  const today = new Date(); today.setHours(0,0,0,0);

  const empMap = {};
  tasks.forEach(t => {
    const key = t.assigned_to_email || t.assigned_to_name;
    if (!empMap[key]) empMap[key] = [];
    empMap[key].push(t);
  });

  let html = '<div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px">';

  Object.keys(empMap).forEach(empKey => {
    const empTasks = empMap[empKey];
    const empName = empTasks[0]?.assigned_to_name || empKey;
const empEmail = empTasks[0]?.assigned_to_email || '';
const empExists = (emps||[]).find(e => e.email === empEmail || e.name === empName);
    if (!empExists) return;
if (empExists.role === 'ceo' || empExists.role === 'hr') return;
    const canonicalName = empExists.name || empName;
    const activeTasks = empTasks.filter(t => t.work_status !== 'Completed' && t.work_status !== 'Report Ready');
    const completedCount = empTasks.filter(t => t.work_status === 'Completed' || t.work_status === 'Report Ready').length;
    const delayedCount = activeTasks.filter(t => {
      const ed = t.end_date ? new Date(t.end_date) : null;
      return ed && today > ed;
    }).length;

const attRecord = (todayAtt||[]).find(a => a.employee_email === empEmail || a.employee_name === canonicalName);
    const empInfo = (emps||[]).find(e => e.email === empEmail || e.name === canonicalName);
    
    let attBadge = '<span class="badge b-red" style="font-size:10px">Absent</span>';
    if (_holFeed && _holFeed.length) attBadge = '<span class="badge" style="font-size:10px;background:#fdf6e6;color:#8a6d2f">🎉 Holiday</span>';
    else if (empInfo && _onLeaveFeed.has(empInfo.email)) attBadge = '<span class="badge b-purple" style="font-size:10px">On Leave</span>';
    else if (isWeeklyOff(new Date(), (empInfo && empInfo.weekly_off_pattern) || 'sunday_only')) attBadge = '<span class="badge b-gray" style="font-size:10px">Week Off</span>';
    if (attRecord?.check_in && !attRecord?.check_out) attBadge = '<span class="badge b-green" style="font-size:10px">Present</span>';
    else if (attRecord?.check_in && attRecord?.check_out) attBadge = '<span class="badge b-blue" style="font-size:10px">Checked Out</span>';
    else if (attRecord?.status === 'Half Day') attBadge = '<span class="badge b-amber" style="font-size:10px">Half Day</span>';

    const urgentTask = activeTasks.sort((a,b) => {
      const edA = a.end_date ? new Date(a.end_date) : new Date('9999');
      const edB = b.end_date ? new Date(b.end_date) : new Date('9999');
      return edA - edB;
    })[0];

    let pendingWith = '—'; let pendingColor = 'var(--muted)';
    if (urgentTask) {
      if (urgentTask.pending_with_name) {
        pendingWith = '📌 ' + urgentTask.pending_with_name;
        pendingColor = 'var(--purple)';
      } else if (urgentTask.work_status === 'Not Started' || urgentTask.work_status === 'In Progress') {
        pendingWith = empName; pendingColor = 'var(--blue)';
      } else if (urgentTask.work_status === 'Completed') {
        pendingWith = '✅ Completed'; pendingColor = 'var(--green)';
      } else if (urgentTask.work_status === 'Report Ready') {
        pendingWith = '📄 Report Ready'; pendingColor = 'var(--green)';
      } else if (urgentTask.work_status === 'Senior Approved') {
        pendingWith = '⏳ CEO Approval'; pendingColor = '#c9a84c';
      }
    }

    const isLate = urgentTask && (() => { const ed = urgentTask.end_date ? new Date(urgentTask.end_date) : null; return ed && today > ed; })();

    html += `<div style="background:#fff;border:1px solid var(--border);border-radius:10px;padding:14px 16px;${isLate?'border-left:3px solid var(--red)':delayedCount===0&&activeTasks.length===0?'border-left:3px solid var(--green)':'border-left:3px solid var(--blue)'}">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">
        <div style="display:flex;align-items:center;gap:10px">
<div class="av" style="background:var(--navy);width:34px;height:34px;font-size:12px">${esc(canonicalName).substring(0,2).toUpperCase()}</div>
          <div>
            <div style="font-size:13px;font-weight:700;color:var(--navy)">${esc(getDisplayName(canonicalName, emps))}</div>
            <div style="font-size:10px;color:var(--muted)">${esc(empInfo?.designation||'')}</div>
          </div>
          ${attBadge}
        </div>
        <div style="display:flex;gap:16px;align-items:center">
          <div style="text-align:center">
            <div style="font-size:16px;font-weight:800;color:var(--blue)">${activeTasks.length}</div>
            <div style="font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px">Active</div>
          </div>
          <div style="text-align:center">
            <div style="font-size:16px;font-weight:800;color:var(--green)">${completedCount}</div>
            <div style="font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px">Done</div>
          </div>
          ${delayedCount>0?`<div style="text-align:center">
            <div style="font-size:16px;font-weight:800;color:var(--red)">${delayedCount}</div>
            <div style="font-size:9px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px">Delayed</div>
          </div>`:''}
        </div>
        ${urgentTask?`<div style="background:#f8f9fc;border-radius:8px;padding:8px 12px;flex:1;min-width:200px;max-width:340px">
          <div style="font-size:9px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:4px">Current Task</div>
          <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(urgentTask.project)} — ${esc(urgentTask.task_detail.substring(0,40))}${urgentTask.task_detail.length>40?'...':''}</div>
          <div style="display:flex;align-items:center;gap:8px;margin-top:6px">
            ${statusBadge(urgentTask.work_status)}
            <span style="font-size:10px;color:${isLate?'var(--red)':'var(--muted)'};font-weight:600">End: ${fmtDate(urgentTask.end_date)}${isLate?' ⚠️':''}</span>
          </div>
        </div>`:'<div style="font-size:12px;color:var(--green);font-weight:600">✅ All tasks completed!</div>'}
        <div style="text-align:right">
          ${urgentTask && urgentTask.work_status==='Senior Approved' ? `
          <div style="font-size:9px;color:var(--muted);margin-bottom:4px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px">CEO Finalize</div>
          <select onchange="ceoFinalizeTask('${urgentTask.id}',this.value)"
            style="padding:5px 10px;border:1.5px solid var(--gold);border-radius:6px;font-size:11px;font-family:Manrope,sans-serif;cursor:pointer;color:var(--navy);background:#fdf6e3;font-weight:600">
            <option value="">— Select —</option>
            <option>Finalize with SG</option>
            <option>Finalize with YG</option>
          </select>
          ` : `
          <div style="font-size:11px;font-weight:600;color:${pendingColor}">${pendingWith}</div>
          <div style="font-size:9px;color:var(--muted);margin-top:2px">${urgentTask && urgentTask.pending_with_name ? 'Forwarded for review' : 'Pending with'}</div>
          `}
        </div>
      </div>
    </div>`;
  });

  html += '</div>';
  el.innerHTML = html;
}

async function loadTodayAttendanceWidget() {
  const today = new Date().toISOString().split('T')[0];
  const { data } = await sb.from('attendance').select('*').eq('employee_email', currentUser.email).eq('date', today).eq('is_archived',false).maybeSingle();
  const el = document.getElementById('homeAttendance');
  if (data) {
    el.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:44px;height:44px;border-radius:50%;background:var(--green-bg);display:flex;align-items:center;justify-content:center;font-size:20px">✅</div>
        <div>
          <div style="font-size:13px;font-weight:700;color:var(--navy)">${data.status}</div>
          <div style="font-size:11px;color:var(--muted)">In: ${data.check_in?new Date(data.check_in).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—'}</div>
          ${data.check_out?`<div style="font-size:11px;color:var(--muted)">Out: ${new Date(data.check_out).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</div>`:'<div style="font-size:11px;color:var(--amber);font-weight:600">Not checked out yet</div>'}
        </div>
      </div>
    `;
  } else {
    el.innerHTML = `<div style="text-align:center"><p style="color:var(--muted);font-size:13px;margin-bottom:12px">Not checked in yet today</p><button class="btn btn-gold btn-sm" onclick="showView('attendance')">Mark Attendance →</button></div>`;
  }
}

// ═══════════════════════════════════════════
//  TASKS
// ═══════════════════════════════════════════
async function loadMyTasks() {
  // 1. Tasks assigned TO me
  const { data: ownTasks } = await sb.from('tasks').select('*').eq('assigned_to_email', currentUser.email).eq('is_archived',false).order('created_at',{ascending:false});
  // 2. Tasks forwarded TO me (pending_with) - excluding own tasks
const { data: forwardedTasks } = await sb.from('tasks').select('*').eq('pending_with_email', currentUser.email).neq('assigned_to_email', currentUser.email).eq('is_archived',false).order('created_at',{ascending:false});
  // Merge and deduplicate
  const allMyTasksMap = {};
  (ownTasks||[]).forEach(t => allMyTasksMap[t.id] = {...t, _isForwarded: false});
 (forwardedTasks||[]).forEach(t => {
    if (!allMyTasksMap[t.id] && t.assigned_to_email !== currentUser.email) {
      allMyTasksMap[t.id] = {...t, _isForwarded: true};
    }
  });

  myTasks = Object.values(allMyTasksMap).sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
  renderMyTasks();
const ownOnly = myTasks.filter(t => !t._isForwarded);
  const ns = ownOnly.filter(t=>t.work_status==='Not Started').length;
  const ip = ownOnly.filter(t=>t.work_status==='In Progress').length;
  const rv = ownOnly.filter(t=>t.work_status==='Sent for Review').length;
  const done = ownOnly.filter(t=>t.work_status==='Completed').length;
document.getElementById('taskStats').innerHTML = `
    <div class="stat-card sc-navy"><div class="stat-icon">📋</div><div class="stat-num">${ownOnly.length}</div><div class="stat-lbl">My Tasks</div></div>
<div class="stat-card sc-amber"><div class="stat-icon">⏳</div><div class="stat-num">${ns}</div><div class="stat-lbl">Pending</div></div>
    <div class="stat-card sc-blue"><div class="stat-icon">⚡</div><div class="stat-num">${ip}</div><div class="stat-lbl">In Progress</div></div>
    <div class="stat-card sc-gold"><div class="stat-icon">🔍</div><div class="stat-num">${rv}</div><div class="stat-lbl">In Review</div></div>
    <div class="stat-card sc-green"><div class="stat-icon">✅</div><div class="stat-num">${done}</div><div class="stat-lbl">Completed</div></div>
  `;
  const pendingCount = myTasks.filter(t=>t.work_status!=='Completed'||t._isForwarded).length;
  document.getElementById('nb-tasks').textContent = pendingCount;
}

function filterMyTasks(val) { myTasksFilter = val; renderMyTasks(); }

async function renderMyTasks() {
  const filtered = myTasksFilter==='all' ? myTasks : myTasks.filter(t=>t.work_status===myTasksFilter);
  const tbody = document.getElementById('myTasksBody');
  if (!filtered.length) {
    tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--muted);padding:30px">No tasks found</td></tr>';
    return;
  }
  const today = new Date(); today.setHours(0,0,0,0);
  // Load files for all tasks
  const fileMap = {};
  await Promise.all(filtered.map(async t => {
    fileMap[t.id] = await getTaskFiles(t.id);
  }));
  // Comments (task_updates) load karo
  const updatesMap = {};
  const taskIdsForUpdates = filtered.map(t => t.id);
  if (taskIdsForUpdates.length) {
    const { data: allUpdates } = await sb.from('task_updates')
      .select('task_id, update_text, updated_by_name, created_at')
      .in('task_id', taskIdsForUpdates)
      .order('created_at', { ascending: false });
    (allUpdates||[]).forEach(u => {
      if (!updatesMap[u.task_id]) updatesMap[u.task_id] = [];
      updatesMap[u.task_id].push(u);
    });
  }

  tbody.innerHTML = filtered.map(t => {
    const endD = t.end_date ? new Date(t.end_date) : null;
    const isLate = endD && today > endD && t.work_status !== 'Completed';
    const files = fileMap[t.id] || [];
    const isForwarded = t._isForwarded;
    const rowBg = isLate ? 'background:#fdf0ee' : isForwarded ? 'background:#f0ebff' : '';
    return `<tr style="${rowBg}">
      <td>
        <span style="background:#e8ecf5;color:var(--navy);padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700">${esc(t.project)}</span>
        ${isForwarded?'<div style="font-size:10px;color:var(--purple);font-weight:700;margin-top:3px">📌 Forwarded to you by '+esc(t.assigned_to_name)+'</div>':''}
        ${t.assigned_by_name && t.assigned_by_name !== currentUser.name && !isForwarded?'<div style="font-size:10px;color:var(--muted);margin-top:2px">👤 Assigned by: '+esc(t.assigned_by_name)+'</div>':''}
      </td>
      <td style="font-weight:600;max-width:180px">${esc(t.task_detail.substring(0,45))}${t.task_detail.length>45?'...':''}</td>
      <td style="font-size:11px">${fmtDate(t.start_date)}</td>
      <td style="font-size:11px;font-weight:${isLate?'700':'400'};color:${isLate?'var(--red)':'var(--text)'}">${fmtDate(t.end_date)}${isLate?' ⚠️':''}</td>
      <td>${statusBadge(t.work_status)}</td>
      <td>${t.pending_with_name ? `<span style="font-size:11px;font-weight:600;color:var(--purple)">📌 ${esc(t.pending_with_name)}</span>` : t.approval_type && t.approval_status==='Pending' ? `<span style="font-size:11px;font-weight:600;color:var(--amber)">⏳ ${esc(t.approval_type)}</span>` : isForwarded?'<span style="font-size:11px;color:var(--purple);font-weight:600">⏳ Your review</span>':'—'}</td>
<td style="min-width:100px">
        ${files.length ? renderFileChips(files) : ''}
        ${t.file_url ? t.file_url.split(',').map((u,i) => { const nm = ((t.file_name||'File').split(',')[i] || ('File '+(i+1))).trim(); return `<div class="file-chip">📎 <a href="${u.trim()}" target="_blank">${esc(nm.length > 16 ? nm.substring(0,16)+'…' : nm)}</a></div>`; }).join('') : ''}
        ${!files.length && !t.file_url ? '<span style="color:var(--muted);font-size:11px">—</span>' : ''}
      </td>
<td style="min-width:160px">
        ${(t.voice_notes && t.voice_notes.length) ? t.voice_notes.map((url, vi) => `<audio src="${url}" controls style="height:26px;width:150px;display:block;margin-bottom:4px"></audio>`).join('') : '<span style="color:var(--muted);font-size:11px">—</span>'}
      </td>
<td style="min-width:200px;max-width:280px">
        ${(() => {
          const thread = (updatesMap[t.id] || []).slice().reverse();
          const main = (t.comments || '').trim();
          if (!main && !thread.length) return '<span style="color:var(--muted);font-size:11px">—</span>';
          return `<div style="max-height:110px;overflow-y:auto;padding-right:4px">
            ${main ? `<div style="font-size:11px;line-height:1.45;padding:4px 0">${esc(main)}</div>` : ''}
            ${thread.map(u => `<div style="font-size:11px;line-height:1.4;padding:4px 0;border-top:1px dashed var(--border)">
              <b style="color:var(--navy)">${esc(u.updated_by_name||'')}</b>
              <span style="color:var(--muted);font-size:9px">${fmtDate(u.created_at)}</span><br>
              ${esc(u.update_text)}
            </div>`).join('')}
          </div>`;
        })()}
      </td>
      <td style="display:flex;gap:5px">
        <button class="btn btn-outline btn-sm" onclick="openTaskViewModal('${t.id}')">👁️</button>
        <button class="btn btn-primary btn-sm" onclick="openTaskModal('${t.id}')">Update</button>
        <button class="btn btn-sm" onclick="deleteTask('${t.id}',false)" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>
      </td>
    </tr>`;
  }).join('');
}

async function openTaskModal(taskId) {
  const t = myTasks.find(x => x.id === taskId);
  if (!t) return;
  currentTaskRow = t;
  const locked = t.work_status === 'Completed';
  document.getElementById('taskModalContent').innerHTML = `
<div style="margin-bottom:16px;padding:14px;background:#f8f9fc;border-radius:10px;border:1px solid var(--border)">
      <div style="font-size:13px;font-weight:700;color:var(--navy)">${esc(t.project)}</div>
      <div style="margin-top:8px">
        ${statusBadge(t.work_status)}
        ${t.pending_with_name?`<span style="font-size:11px;font-weight:600;color:var(--purple);margin-left:8px">📌 Pending with: ${esc(t.pending_with_name)}</span>`:''}
      </div>
    </div>
    ${isClientQueryTask(t) ? '<div id="cqPanel" class="cq-panel">Loading client query…</div>' : ''}
    ${!locked ? `
    <div class="field" style="margin-bottom:14px">
      <label>Task Detail</label>
      <textarea id="modal-task-detail">${esc(t.task_detail)}</textarea>
    </div>
    <div class="form-grid cols-2" style="margin-bottom:14px">
      <div class="field">
        <label>Start Date</label>
        <input type="date" id="modal-start-date" value="${t.start_date||''}"/>
      </div>
      <div class="field">
        <label>End Date</label>
        <input type="date" id="modal-end-date" value="${t.end_date||''}"/>
      </div>
    </div>
    ` : `
    <div style="margin-bottom:16px;padding:14px;background:#f8f9fc;border-radius:10px;border:1px solid var(--border)">
      <div style="font-size:12px;color:var(--muted);line-height:1.5">${esc(t.task_detail)}</div>
      <div style="margin-top:8px;font-size:11px;color:var(--muted)">End: ${fmtDate(t.end_date)}</div>
    </div>
    `}
    ${locked ? '<div class="badge b-green" style="margin-bottom:12px">✅ Task Completed — only comments can be edited</div>' : `
    <div class="field" style="margin-bottom:14px">
      <label>Update Status</label>
      <select id="modal-status" onchange="handleStatusChange(this.value)">
        ${['Not Started','In Progress','Sent for Review','Completed'].map(s=>`<option ${s===t.work_status?'selected':''}>${s}</option>`).join('')}
      </select>
    </div>
    <div id="approval-field" style="margin-bottom:14px;display:none">
      <label style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);margin-bottom:5px">Approval Type</label>
<select id="modal-approval" style="width:100%;padding:9px 12px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;font-family:Manrope,sans-serif;outline:none">
        <option value="">— Select Approval —</option>
        <option value="Approval for SG">Approval for SG</option>
        <option value="Approval for YG">Approval for YG</option>
        <option value="Approval for Rajendra">Approval for Rajendra</option>
        <option value="Approval for Alisha">Approval for Alisha</option>
      </select>
    </div>
    <div id="send-to-field" style="margin-bottom:14px;display:block">
      <label style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);margin-bottom:5px">
        ${t._isForwarded ? '📌 Forward To (after your review)' : '📌 Send To (for help/review)'}
      </label>
      <select id="modal-send-to" style="width:100%;padding:9px 12px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;font-family:Manrope,sans-serif;outline:none">
        <option value="">— Keep with me / No forward —</option>
      </select>
      ${t.pending_with_name?`<div style="margin-top:6px;font-size:11px;color:var(--purple);font-weight:600">📌 Currently with: ${esc(t.pending_with_name)}</div>`:''}
      ${t._isForwarded?`<div style="margin-top:6px;padding:8px;background:#f0ebff;border-radius:6px;font-size:11px;color:var(--purple)">This task was forwarded to you by <strong>${esc(t.assigned_to_name)}</strong> for review.</div>`:''}
    </div>
    `}
    <div class="field" style="margin-bottom:14px">
      <label>Comments / Notes</label>
      <textarea id="modal-comments">${esc(t.comments||'')}</textarea>
    </div>
    ${!locked?`
    <div class="field">
      <label>Upload Work File (PDF, Image, etc.)</label>
      <div class="upload-zone" onclick="document.getElementById('modal-file').click()" 
           ondragover="event.preventDefault();this.classList.add('drag')"
           ondragleave="this.classList.remove('drag')"
           ondrop="event.preventDefault();this.classList.remove('drag');handleFileDrop(event)">
        <input type="file" id="modal-file" multiple accept=".pdf,.jpg,.jpeg,.png,.xlsx,.docx,.dwg,.zip" onchange="previewFile(this)"/>
        <div class="upload-zone-icon">📎</div>
        <div class="upload-zone-text">Click to select files or drag & drop</div>
        <div class="upload-zone-hint">PDF, Image, Excel, Word, DWG, ZIP · up to 5 files, max 10MB each</div>
      </div>
      <div id="file-preview" style="margin-top:8px"></div>
    </div>
    `:''}
    <div id="modalMsg" style="font-size:12px;font-weight:600;margin-top:8px"></div>
  `;
  const selEl = document.getElementById('modal-status');
  if (selEl) {
    selEl.addEventListener('change', function() {
      const cf = document.getElementById('ceo-approval-field');
      if (cf) cf.style.display = this.value==='Completed'?'block':'none';
    });
  }
  document.getElementById('taskModal').classList.add('open');
  if (isClientQueryTask(t)) loadClientQueryPanel(t.id);
  // Load employees for Send To dropdown
  const { data: emps } = await sb.from('employees').select('name,email').eq('is_active',true);
  const sendToEl = document.getElementById('modal-send-to');
  if (sendToEl && emps) {
    sendToEl.innerHTML = '<option value="">— Select Person —</option>' +
      emps.filter(e => e.email !== currentUser.email)
        .map(e => `<option value="${esc(e.email)}" data-name="${esc(e.name)}" ${t.pending_with_email===e.email?'selected':''}>${esc(e.name)}</option>`)
        .join('');
  }
}

// ── Client query tasks: see the client's files and reply to the client from the task ──
function isClientQueryTask(t) { return !!(t && (t.portal_concern_id || String(t.assigned_by_name || '').startsWith('Client Portal'))); }
// Client queries live in the Client CRM database; staff read and reply through sbClient (signed in at login)
const CQ_COLS = 'id, client_name, project, topic, message, raised_by_name, status, reply, replied_by, replied_at, created_at, attachments';
async function cqConcernId(t) {
  if (t.portal_concern_id) return t.portal_concern_id;
  // tasks made before the link existed: find the query by sender, time and message, then save the link
  const base = new Date(t.created_at || t.start_date || Date.now());
  const from = new Date(base.getTime() - 2 * 864e5).toISOString(), to = new Date(base.getTime() + 2 * 864e5).toISOString();
  let q = sbClient.from('portal_concerns').select('id, message').gte('created_at', from).lt('created_at', to);
  if (t.assigned_by_email) q = q.eq('raised_by', t.assigned_by_email);
  const { data } = await q;
  const detail = String(t.task_detail || '');
  const hit = (data || []).find(r => detail.includes(String(r.message || '').trim().slice(0, 80)));
  if (!hit) return null;
  t.portal_concern_id = hit.id;
  await sb.from('tasks').update({ portal_concern_id: hit.id }).eq('id', t.id);
  return hit.id;
}
function cqNoAccess() { return 'Client CRM access is not available. Please sign out and sign in again.'; }
async function loadClientQueryPanel(taskId) {
  const box = document.getElementById('cqPanel'); if (!box) return;
  const t = myTasks.find(x => x.id === taskId) || currentTaskRow;
  const fail = m => { const b = document.getElementById('cqPanel'); if (b) b.innerHTML = `<div class="cq-head">Client query</div><div class="cq-err">${esc(m)}</div>`; };
  const { data: ses } = await sbClient.auth.getSession();
  if (!ses || !ses.session) return fail(cqNoAccess());
  const cid = await cqConcernId(t);
  if (!cid) return fail('This task is not linked to a client query.');
  const { data: q, error } = await sbClient.from('portal_concerns').select(CQ_COLS).eq('id', cid).maybeSingle();
  if (error || !q) return fail(error ? 'Could not load the client query: ' + error.message : 'Client query not found, or you do not have Client CRM access.');
  const files = [];
  for (const f of (Array.isArray(q.attachments) ? q.attachments : [])) {
    if (!f || !f.path) continue;
    const { data: u } = await sbClient.storage.from('portal-query-files').createSignedUrl(f.path, 600);
    files.push({ name: f.name || 'File', type: f.type || '', url: u && u.signedUrl });
  }
  const st = q.status || 'Open', b = document.getElementById('cqPanel'); if (!b) return;
  b.innerHTML = `
    <div class="cq-head">Client query <span class="cq-pill cq-${esc(st.split(' ')[0])}">Client sees: ${esc(st)}</span></div>
    <div class="cq-sub">${esc(q.client_name || 'Client')}${q.project ? ' · ' + esc(q.project) : ''} · from ${esc(q.raised_by_name || 'client')}</div>
    <div class="cq-files">${files.length ? files.map(f => f.url ? `<a class="cq-file" href="${esc(f.url)}" target="_blank" rel="noopener">${/pdf/i.test(f.type || f.name) ? 'PDF' : 'Photo'} · ${esc(f.name)}</a>` : `<span class="cq-file">${esc(f.name)}</span>`).join('') : '<span class="cq-sub" style="margin:0">No files attached by the client.</span>'}</div>
    ${q.reply ? `<div class="cq-rep"><b>Reply on the portal${q.replied_by ? ' · ' + esc(q.replied_by) : ''}${q.replied_at ? ' · ' + fmtDate(String(q.replied_at).slice(0, 10)) : ''}</b>${esc(q.reply)}</div>` : ''}
    <div class="cq-sub" style="margin-top:8px">When you click <b>Update</b>, your <b>Comments</b> are sent to the client as the reply, the status is shared (Completed = Answered) and the files you upload here are shared with the client.</div>`;
}
// After a client-query task is saved: send comments, status and files to the client portal
async function syncClientQuery(t, comments, workStatus) {
  if (!isClientQueryTask(t)) return;
  const warn = m => showToast('⚠️ Task saved, but ' + m, 'err');
  try {
    const { data: ses } = await sbClient.auth.getSession();
    if (!ses || !ses.session) return warn('the client portal could not be updated. Please sign out and sign in again.');
    const cid = await cqConcernId(t);
    if (!cid) return warn('this task is not linked to a client query.');
    const ws = String(workStatus || t.work_status || '');
    const status = ws === 'Completed' ? 'Answered' : ws === 'Not Started' ? 'Open' : 'In progress';
    const { data: list } = await sb.storage.from(STORAGE_BUCKET).list(t.id + '/');
    const files = (list || []).filter(f => f.name && !f.name.startsWith('.')).map(f => ({
      name: f.name.replace(/^\d+_/, ''), url: sb.storage.from(STORAGE_BUCKET).getPublicUrl(`${t.id}/${f.name}`).data.publicUrl }));
    const reply = String(comments == null ? (t.comments || '') : comments).trim().slice(0, 2000);
    const { data: cur } = await sbClient.from('portal_concerns').select('reply').eq('id', cid).maybeSingle();
    const upd = { status, reply_files: files };
    let replied = false;
    if (reply && reply !== ((cur && cur.reply) || '')) { Object.assign(upd, { reply, replied_by: currentUser.name || currentUser.email, replied_at: new Date().toISOString() }); replied = true; }
    const { data: done, error } = await sbClient.from('portal_concerns').update(upd).eq('id', cid).select('id');
    if (error || !done || !done.length) return warn('the client portal could not be updated' + (error ? ': ' + error.message : ' (no Client CRM access).'));
    showToast(replied ? '✅ Reply shared with the client' : '✅ Client portal updated', 'ok');
  } catch (e) { warn('the client portal could not be updated.'); }
}
(function(){
  if (document.getElementById('cq-style')) return;
  const st = document.createElement('style'); st.id = 'cq-style';
  st.textContent = `.cq-panel{margin-bottom:16px;padding:14px;border-radius:10px;border:1.5px solid #F3C9A8;background:#FFF8F2}
    .cq-head{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:var(--navy)}
    .cq-sub{font-size:11.5px;color:var(--muted);margin-top:4px}.cq-err{font-size:12px;color:var(--red);margin-top:6px}
    .cq-pill{font-size:10.5px;font-weight:800;padding:2px 8px;border-radius:999px;background:#FDEEE3;color:#B8531C}
    .cq-pill.cq-Answered,.cq-pill.cq-Closed{background:#E7F3EC;color:#2F7D4F}.cq-pill.cq-In{background:#E9EFF7;color:#3A5A86}
    .cq-files{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
    .cq-file{display:inline-block;padding:5px 10px;border-radius:8px;border:1px solid var(--border);background:#fff;font-size:12px;font-weight:700;color:var(--navy);text-decoration:none}
    .cq-file:hover{border-color:#E06A2B;color:#E06A2B}
    .cq-rep{margin-top:10px;padding:9px 11px;border-radius:8px;background:#E7F3EC;border-left:3px solid #2F7D4F;font-size:12.5px;white-space:pre-wrap}
    .cq-rep b{display:block;font-size:11.5px;color:#2F7D4F;margin-bottom:2px;white-space:normal}
    .cq-panel textarea{width:100%;min-height:76px;margin-top:10px;padding:9px 11px;border:1.5px solid var(--border);border-radius:8px;font:inherit;font-size:13px;box-sizing:border-box;resize:vertical}
    .cq-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}
    .cq-row select{padding:7px 10px;border:1.5px solid var(--border);border-radius:8px;font:inherit;font-size:12.5px}`;
  document.head.appendChild(st);
})();

function previewFile(input) {
  const files = [...(input.files || [])].slice(0, 5);
  const preview = document.getElementById('file-preview');
  if (preview) preview.innerHTML = files.map(file => `<div class="file-chip">📎 ${esc(file.name)} <span style="color:var(--muted)">(${(file.size/1024).toFixed(0)} KB)</span></div>`).join('')
    + ((input.files || []).length > 5 ? '<div style="font-size:11px;color:var(--red)">Only the first 5 files will be uploaded.</div>' : '');
}

function handleFileDrop(event) {
  const files = [...(event.dataTransfer.files || [])].slice(0, 5);
  if (files.length) {
    const input = document.getElementById('modal-file');
    const dt = new DataTransfer();
    files.forEach(f => dt.items.add(f));
    input.files = dt.files;
    previewFile(input);
  }
}

async function saveTaskUpdate() {
  if (!currentTaskRow) return;
  const locked = currentTaskRow.work_status === 'Completed';
  if (locked) {
    // task is locked, but comments/notes can still be updated
    const cEl = document.getElementById('modal-comments');
    const cVal = cEl ? cEl.value.trim() : '';
    const mEl = document.getElementById('modalMsg');
    if (mEl) { mEl.textContent = 'Saving...'; mEl.style.color = 'var(--muted)'; }
    const { error: cErr } = await sb.from('tasks').update({ comments: cVal || null }).eq('id', currentTaskRow.id);
    if (cErr) { if (mEl) { mEl.textContent = '❌ ' + cErr.message; mEl.style.color = 'var(--red)'; } return; }
    showToast('✅ Comment saved', 'ok');
    await syncClientQuery(currentTaskRow, cVal, currentTaskRow.work_status);
    closeModal('taskModal');
    if (typeof loadMyTasks === 'function') loadMyTasks();
    return;
  }
  const status = document.getElementById('modal-status').value;
  const comments = document.getElementById('modal-comments').value.trim();
  const ceoVal = (document.getElementById('modal-ceo')||{}).value || currentTaskRow.ceo_approval;
  const msgEl = document.getElementById('modalMsg');
  const fileInput = document.getElementById('modal-file');

  msgEl.textContent = 'Saving...'; msgEl.style.color = 'var(--muted)';

  // Upload file if selected
  if (fileInput && fileInput.files && fileInput.files.length) {
    const files = [...fileInput.files].slice(0, 5);
    const big = files.find(f => f.size > 10 * 1024 * 1024);
    if (big) { msgEl.textContent = '❌ ' + big.name + ' is too large (max 10MB)'; msgEl.style.color = 'var(--red)'; return; }
    for (let i = 0; i < files.length; i++) {
      msgEl.textContent = `⏳ Uploading file ${i + 1} of ${files.length}...`;
      await uploadTaskFile(currentTaskRow.id, files[i]);
    }
  }

  // Get Send To person
  const sendToEl = document.getElementById('modal-send-to');
  const sendToEmail = sendToEl ? sendToEl.value : '';
  const sendToName = sendToEl && sendToEl.selectedOptions[0] ? sendToEl.selectedOptions[0].dataset.name : '';

  // Validate approval for Sent for Review
  const approvalEl = document.getElementById('modal-approval');
  const approvalVal = approvalEl ? approvalEl.value : '';
  if (status === 'Sent for Review' && !approvalVal) {
    msgEl.textContent = '⚠️ Please select Approval type (SG or YG)';
    msgEl.style.color = 'var(--red)';
    return;
  }

const newEndDate = document.getElementById('modal-end-date')?.value;
const newStartDate = document.getElementById('modal-start-date')?.value;
const newTaskDetail = document.getElementById('modal-task-detail')?.value?.trim();
const updates = { work_status: status, comments, updated_at: new Date().toISOString() };
if (['Completed','Report Ready'].includes(status)) updates.completed_at = new Date().toISOString();
  if (newEndDate) updates.end_date = newEndDate;
if (newStartDate) updates.start_date = newStartDate;
if (newTaskDetail) updates.task_detail = newTaskDetail;
  if (status === 'Sent for Review' && approvalVal) {
    updates.ceo_approval = approvalVal;
    updates.approval_type = approvalVal;
    updates.approval_status = 'Pending';
    // Approval flow aur Forward alag rakho — dono ek saath nahi
    updates.pending_with_email = null;
    updates.pending_with_name = null;
  }
  if (status === 'Completed' && ceoVal) updates.ceo_approval = ceoVal;
  // Handle forwarding
  if (sendToEmail && sendToName) {
    // Forward to someone
    updates.pending_with_email = sendToEmail;
    updates.pending_with_name = sendToName;
  } else if (!sendToEmail && sendToEl && sendToEl.value === '') {
    // Explicitly cleared - remove forward
    updates.pending_with_email = null;
    updates.pending_with_name = null;
  }

  const { error } = await sb.from('tasks').update(updates).eq('id', currentTaskRow.id);
  if (error) { msgEl.textContent = '❌ ' + error.message; msgEl.style.color = 'var(--red)'; return; }
  await syncClientQuery(currentTaskRow, comments, status);

  // Notify the assigner when the assignee marks the task Completed (skip if assigner = self)
  if (status === 'Completed' && currentTaskRow.assigned_by_email
      && currentTaskRow.assigned_by_email.toLowerCase() !== currentUser.email.toLowerCase()) {
    await createNotification(
      currentTaskRow.assigned_by_email,
      `✅ Task completed by ${currentUser.name}`,
      `${currentUser.name} completed the task you assigned: ${currentTaskRow.project} — ${(currentTaskRow.task_detail || '').substring(0, 50)}`,
      'task',
      'tasks'
    );
  }

  // If this task is linked to a Client CRM project tracker record, sync its status
  if (currentTaskRow.linked_record_id) {
    let newTrackerStatus = null;
    if (status === 'Completed') newTrackerStatus = 'Completed';
    else if (status === 'In Progress' || status === 'Sent for Review') newTrackerStatus = 'In Progress';
    if (newTrackerStatus) {
      await sbClient.from('project_records').update({ tracker_status: newTrackerStatus }).eq('id', currentTaskRow.linked_record_id);
      // A visit punched for several projects saved one record per project at the same moment:
      // the report task covers all of them, so update the other projects' visit records too
      try {
        const { data: _lr } = await sbClient.from('project_records').select('client_id, site_visit_date, created_at').eq('id', currentTaskRow.linked_record_id).single();
        if (_lr && _lr.created_at && _lr.site_visit_date) {
          const _t = new Date(_lr.created_at).getTime();
          await sbClient.from('project_records').update({ tracker_status: newTrackerStatus })
            .eq('client_id', _lr.client_id).eq('site_visit_date', _lr.site_visit_date).is('visit_id', null)
            .gte('created_at', new Date(_t - 60000).toISOString()).lte('created_at', new Date(_t + 60000).toISOString());
        }
      } catch (e) { console.error('multi-project status sync failed:', e); }
    }
  }
// Send email + notify when forwarded (approval submission ho to skip)
  const isApprovalSubmission = (status === 'Sent for Review' && approvalVal);
  if (sendToEmail && sendToName && !isApprovalSubmission) {
  // Create notification in DB
    await createNotification(
      sendToEmail,
      `📌 Task forwarded by ${currentUser.name}`,
      `${currentUser.name} forwarded a task to you: ${currentTaskRow.project} — ${currentTaskRow.task_detail.substring(0,50)}`,
      'forwarded',
      'tasks'
    );
    await sendEmail(
      sendToEmail, sendToName,
      `📌 Task Forwarded to You — ${currentTaskRow.project}`,
      `Dear ${sendToName},

${currentUser.name} has forwarded a task to you for review/help.

Project: ${currentTaskRow.project}
Task: ${currentTaskRow.task_detail}
Status: ${status}
Comments: ${comments || 'No comments'}

Please login to My Tasks — it will appear there for your review.

Regards,
Sayash Vastu Portal`,
      'Task Forwarded',
      'https://sayash-vastu-portal.vercel.app',
      'View My Tasks →'
    );
    showToast('✅ Task forwarded to ' + sendToName + '!', 'ok');
  } else {
    showToast('✅ Task updated!', 'ok');
  }
// Notify the correct approver
  if (status === 'Sent for Review' && approvalVal) {
    const APPROVER_EMAILS = {
      'Approval for Rajendra': 'rajendra@sayashvastu.com',
      'Approval for Alisha':   'alisha@sayashvastu.com',
      'Approval for SG':       CEO_EMAIL,
      'Approval for YG':       CEO_EMAIL,
    };
    const approverEmail = APPROVER_EMAILS[approvalVal] || CEO_EMAIL;
    await createNotification(
      approverEmail,
      `📑 Report pending ${approvalVal} — ${currentTaskRow.project}`,
      `${currentUser.name} submitted a report for ${approvalVal}. Project: ${currentTaskRow.project}`,
      'task', 'reportsApproval'
    );
  }
  closeModal('taskModal');
  // Reload appropriate task list
if (currentUser.role === 'ceo') {
  loadCeoMyTasks();
  } else {
    loadMyTasks();
  }
  loadNotifications();
  loadMyReportsBadge();
}

// ═══════════════════════════════════════════
//  ASSIGN TASK
// ═══════════════════════════════════════════
async function loadEmployeeAutocomplete() {
  const { data } = await sb.from('employees').select('name,email').eq('is_active',true);
  if (!data) return;
  window._allActiveEmployees = data;
  window._selectedAssignEmps = [];
  const atEmpList = document.getElementById('at-emp-list');
  if (atEmpList) {
    atEmpList.innerHTML = data.map(e => {
      const chipId = 'emp-chip-' + e.email.replace(/[@.]/g,'_');
      const dispName = getDisplayName(e.name, data);
      return `<label id="${chipId}" style="display:flex;align-items:center;gap:6px;padding:6px 12px;background:var(--bg);border-radius:20px;cursor:pointer;font-size:12px;border:1.5px solid var(--border);transition:all 0.15s;user-select:none">
        <input type="checkbox" value="${esc(e.email)}" data-name="${esc(e.name)}" onchange="toggleAssignEmp(this)" style="cursor:pointer;accent-color:var(--gold)"/>
        <div class="av" style="width:20px;height:20px;font-size:8px;background:var(--navy);color:#fff;flex-shrink:0">${esc(e.name).substring(0,2).toUpperCase()}</div>
        ${esc(dispName)}
      </label>`;
    }).join('');
  }
const helpList = document.getElementById('helpNameList');
  if (helpList) helpList.innerHTML = data.filter(e=>e.email!==(currentUser&&currentUser.email)).map(e=>`<option value="${esc(e.name)}" data-email="${esc(e.email)}">`).join('');
const tkList = document.getElementById('tkAssignList');
  if (tkList) tkList.innerHTML = data.map(e=>`<option value="${esc(e.name)}">`).join('');

// Load clients for Assign Task client datalist
  const atClientDatalist = document.getElementById('atClientList');
  if (atClientDatalist) {
    const { data: clientsData } = await sbClient.from('clients').select('id, name').order('name');
    window._atAllClients = clientsData || [];
    atClientDatalist.innerHTML = (clientsData||[]).map(c => `<option value="${esc(c.name)}">`).join('');
  }
}
  function previewAssignFile(input) {
  window._atFiles = window._atFiles || [];
  const incoming = Array.from(input.files || []);
  input.value = ''; // clear so the same file can be re-picked and picker can add more
  for (const f of incoming) {
    if (window._atFiles.length >= 3) { showToast('⚠️ Max 3 files allowed', 'warn'); break; }
    if (!window._atFiles.some(x => x.name === f.name && x.size === f.size)) window._atFiles.push(f);
  }
  renderAssignFiles();
}
function renderAssignFiles() {
  const el = document.getElementById('at-file-preview');
  if (!el) return;
  const files = window._atFiles || [];
  if (!files.length) {
    el.innerHTML = '<div style="display:flex;align-items:center;gap:10px;justify-content:center"><span style="font-size:20px">📎</span><div><div class="upload-zone-text">Click to attach file</div><div class="upload-zone-hint">Up to 3 files — PDF, Image, Excel, DWG — max 10MB each</div></div></div>';
    return;
  }
  el.innerHTML = `<div style="display:flex;flex-direction:column;gap:6px;align-items:stretch;width:100%">
    ${files.map((f,i) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;background:#fff;border:1px solid var(--border);border-radius:8px;padding:6px 10px">
      <span style="display:flex;align-items:center;gap:8px;min-width:0"><span style="font-size:16px">📎</span><span style="font-size:12px;font-weight:600;color:var(--navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${f.name}</span><span style="font-size:11px;color:var(--muted);white-space:nowrap">${(f.size/1024).toFixed(0)} KB</span></span>
      <button type="button" onclick="event.stopPropagation();removeAssignFile(${i})" title="Remove" style="background:none;border:none;color:var(--red);font-size:16px;cursor:pointer;line-height:1;flex-shrink:0;padding:0 4px">✕</button>
    </div>`).join('')}
    ${files.length < 3 ? '<div style="font-size:11px;color:var(--muted);text-align:center">+ Click to add more (up to 3)</div>' : ''}
  </div>`;
}
function removeAssignFile(i) {
  if (window._atFiles) window._atFiles.splice(i, 1);
  renderAssignFiles();
}
  

function toggleAssignEmp(checkbox) {
  window._selectedAssignEmps = window._selectedAssignEmps || [];
  const email = checkbox.value;
  const name = checkbox.dataset.name;
  const chipId = 'emp-chip-' + email.replace(/[@.]/g,'_');
  const chip = document.getElementById(chipId);
  if (checkbox.checked) {
    if (!window._selectedAssignEmps.find(e => e.email === email)) window._selectedAssignEmps.push({email, name});
    if (chip) { chip.style.background='var(--gold)'; chip.style.borderColor='var(--gold)'; chip.style.color='var(--navy)'; chip.style.fontWeight='700'; }
  } else {
    window._selectedAssignEmps = window._selectedAssignEmps.filter(e => e.email !== email);
    if (chip) { chip.style.background='var(--bg)'; chip.style.borderColor='var(--border)'; chip.style.color='var(--text)'; chip.style.fontWeight='400'; }
  }
  const countEl = document.getElementById('at-selected-count');
  if (countEl) {
    const cnt = (window._selectedAssignEmps||[]).length;
    countEl.textContent = cnt > 0 ? `✅ ${cnt} employee${cnt>1?'s':''} selected: ${window._selectedAssignEmps.map(e=>e.name).join(', ')}` : '';
  }
}

async function assignTask() {
  const btn = document.getElementById('assignBtn');
  if (btn.disabled) return;
  btn.disabled = true;
  btn.textContent = 'Assigning...';

  window._selectedAssignEmps = window._selectedAssignEmps || [];
  const empsToAssign = window._selectedAssignEmps;

  if (currentUser.role === 'employee') {
    const todayStr = new Date().toISOString().split('T')[0];
    const { data: todayAtt } = await sb.from('attendance')
      .select('id').eq('employee_email', currentUser.email)
      .eq('date', todayStr).eq('is_archived', false).maybeSingle();
    if (!todayAtt) {
      showToast('⚠️ Please mark your attendance before assigning tasks!', 'warn');
      btn.disabled = false; btn.textContent = '➕ Assign Task';
      showView('home');
      return;
    }
  }

const atClientInput = document.getElementById('at-client');
  let clientId = _atResolvedClientId;
  let clientName = _atResolvedClientName || (atClientInput ? atClientInput.value.trim() : '');
  const project = document.getElementById('at-project').value.trim();
  const subProjectName = document.getElementById('at-subproject') ? document.getElementById('at-subproject').value : '';
  const detail = document.getElementById('at-detail').value.trim();

// If a client name was typed but doesn't exist yet, create it — only for site-visit/report related tasks
  const detailLowerForClient = (detail || '').toLowerCase();
  // Tracker record / new client only when the user explicitly ticks "Also add to Project Tracker"
  const _atTrackerBox = document.getElementById('at-add-tracker');
  const isSiteVisitRelatedForClient = !!(_atTrackerBox && _atTrackerBox.checked);
  if (clientName && !clientId && isSiteVisitRelatedForClient) {
    const { data: newClient, error: newClientErr } = await sbClient.from('clients').insert({
      name: clientName,
      status: 'Active',
    }).select().single();
    if (!newClientErr && newClient) {
      clientId = newClient.id;
      window._atAllClients = window._atAllClients || [];
      window._atAllClients.push(newClient);
      showToast('✅ New client "' + clientName + '" created!', 'ok');
    }
  }
  const start = document.getElementById('at-start').value;
  const end = document.getElementById('at-end').value;
  const msg = document.getElementById('assignMsg');

  if (!empsToAssign.length) { 
    msg.textContent='⚠️ Select at least one employee'; 
    msg.style.color='var(--red)'; 
    btn.disabled = false; btn.textContent = '➕ Assign Task';
    return; 
  }
if (!detail||!start||!end) { 
    msg.textContent='⚠️ Please fill all fields'; 
    msg.style.color='var(--red)'; 
    btn.disabled = false; btn.textContent = '➕ Assign Task';
    return; 
  }
  const atFile = document.getElementById('at-file');
  const atOneDriveLink = document.getElementById('at-onedrive-link') ? document.getElementById('at-onedrive-link').value.trim() : '';
  let atFileUrl = null; let atFileName = null;
  const atFiles = window._atFiles || [];
  if (atFiles.length) {
    const files = atFiles.slice(0, 3); // up to 3 files
    const urls = []; const names = [];
    for (const f of files) {
      if (f.size > 10 * 1024 * 1024) {
        msg.textContent = '❌ ' + f.name + ' is too large (max 10MB each)';
        msg.style.color='var(--red)';
        btn.disabled = false; btn.textContent = '➕ Assign Task';
        return;
      }
      msg.textContent = '⏳ Uploading ' + f.name + '...'; msg.style.color='var(--muted)';
      const path = `assign/${Date.now()}_${Math.random().toString(36).slice(2,6)}_${f.name.replace(/[^a-z0-9.]/gi,'_')}`;
      const { error: uploadErr } = await sb.storage.from('Task-Files').upload(path, f, {upsert: false});
      if (!uploadErr) {
        const { data: urlData } = sb.storage.from('Task-Files').getPublicUrl(path);
        urls.push(urlData.publicUrl); names.push(f.name);
      } else {
        console.error('Upload error:', uploadErr);
        msg.textContent = '⚠️ Upload failed for ' + f.name + ': ' + uploadErr.message;
        msg.style.color = 'var(--amber)';
      }
    }
    if (urls.length) { atFileUrl = urls.join(','); atFileName = names.join(','); }
  } else if (atOneDriveLink) {
    atFileUrl = atOneDriveLink;
    atFileName = 'OneDrive Link';
  }

  const assignedEmails = new Set();
  let successCount = 0;
  let lastErr = null;

    const projectDisplayName = project || clientName || 'Task';
for (const emp of empsToAssign) {
    if (assignedEmails.has(emp.email)) continue;
    assignedEmails.add(emp.email);

// Create a Project Tracker record in Client CRM if a client was selected — only if task is site-visit/report related
    let linkedRecordId = null;
    const detailLower = (detail || '').toLowerCase();
    const isSiteVisitRelated = isSiteVisitRelatedForClient;
    if (clientId && isSiteVisitRelated) {
  const isMaxHealthcareAT = clientName === 'MAX Healthcare';
      const isSignatureGlobalAT = clientName === 'Signature Global';

      let atTrackerPayload = {
        client_id: clientId,
        project_name: project || 'Task',
        sub_project_name: subProjectName || null,
        tracker_status: 'Pending',
        hyperlink: atFileUrl,
        assigned_to_name: emp.name,
      };

      if (isMaxHealthcareAT) {
        atTrackerPayload.coordinator = currentUser.name;
        atTrackerPayload.recommendation = detail || 'Task pending';
      } else if (isSignatureGlobalAT) {
        atTrackerPayload.sg_team_visitor = currentUser.name;
        atTrackerPayload.sayash_observation = detail || 'Task pending';
      } else {
        atTrackerPayload.received_from = currentUser.name;
        atTrackerPayload.recommendation = detail || 'Task pending';
        atTrackerPayload.record_type = 'Other';
      }

      if (isSignatureGlobalAT) {
        // Signature Global: a task never adds a new tracker row. It links to the visit it is about
        // (latest visit of this project whose report is not Completed yet), so finishing the task
        // marks that visit's report Completed — and the visit's points follow automatically.
        const _pk = s => String(s || '').replace(/^\s*project\s*-?\s*/i, '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const { data: _vis } = await sbClient.from('project_records')
          .select('id, project_name, site_visit_date, tracker_status')
          .eq('client_id', clientId).is('visit_id', null).not('site_visit_date', 'is', null)
          .order('site_visit_date', { ascending: false });
        const _mine = (_vis || []).filter(v => _pk(v.project_name) === _pk(project));
        const _open = _mine.find(v => v.tracker_status !== 'Completed') || _mine[0];
        if (_open) linkedRecordId = _open.id;
        else showToast('ℹ️ No visit found for ' + (project || 'this project') + ' — task saved without a tracker link', 'warn');
      } else {
        const { data: atTrackerRecord, error: atTrackerErr } = await sbClient.from('project_records').insert(atTrackerPayload).select().single();
        if (!atTrackerErr && atTrackerRecord) linkedRecordId = atTrackerRecord.id;
      }
    }

const { error } = await sb.from('tasks').insert({
      project: projectDisplayName, task_detail: detail,
  assigned_to_email: emp.email.toLowerCase(), 
      assigned_to_name: emp.name,
      assigned_by_email: currentUser.email, 
      assigned_by_name: currentUser.name,
      start_date: start, end_date: end,
      work_status: 'Not Started', ceo_approval: 'Pending',
      file_url: atFileUrl, file_name: atFileName,
      linked_record_id: linkedRecordId,
      linked_client_id: clientId || null,
    });
    if (error) { lastErr = error; console.error('Task insert failed:', error); }
    if (!error) {
      successCount++;
      if (emp.email.toLowerCase() !== currentUser.email.toLowerCase()) {   // skip self-assignment: no notification/email to yourself
        await createNotification(emp.email.toLowerCase(), `📋 New task assigned by ${currentUser.name}`, `Project: ${project} — ${detail.substring(0,60)}`, 'task', 'tasks');
        await sendEmail(emp.email, emp.name, '📋 New Task Assigned — Sayash Vastu',
          `You have been assigned a new task.\n\nProject: ${project}\nTask: ${detail}\nStart: ${start}\nEnd: ${end}${atFileUrl?'\nFile: '+atFileName:''}`,
          'Task Assigned', 'https://sayash-vastu-portal.vercel.app', 'View My Tasks →');
      }
    }
  }
  btn.disabled = false; btn.textContent = '➕ Assign Task';

  if (successCount > 0) {
    msg.textContent=`✅ Task assigned to ${empsToAssign.map(e=>e.name).join(', ')}!`; 
    msg.style.color='var(--green)';
    showToast(`✅ Task assigned to ${successCount} employee(s)!`, 'ok');
  } else {
    msg.textContent='❌ Assignment failed' + (lastErr ? ': ' + lastErr.message : '');
    msg.style.color='var(--red)';
    if (lastErr) showToast('❌ ' + lastErr.message, 'err');
  }

  window._selectedAssignEmps = [];
  document.querySelectorAll('#at-emp-list input[type=checkbox]').forEach(cb => {
    cb.checked = false;
    const chip = document.getElementById('emp-chip-' + cb.value.replace(/[@.]/g,'_'));
    if (chip) { chip.style.background='var(--bg)'; chip.style.borderColor='var(--border)'; chip.style.color='var(--text)'; chip.style.fontWeight='400'; }
  });
  const countEl = document.getElementById('at-selected-count');
  if (countEl) countEl.textContent = '';
['at-project','at-detail','at-end','at-onedrive-link'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
  { const _tb = document.getElementById('at-add-tracker'); if (_tb) { _tb.checked = false; delete _tb.dataset.touched; } }
  if (atFile) { atFile.value=''; window._atFiles = []; renderAssignFiles(); }
  setTimeout(()=>msg.textContent='',5000);
  loadNotifications();
}

// ═══════════════════════════════════════════
//  ATTENDANCE
// ═══════════════════════════════════════════
async function loadAttendance() {
  const today = new Date().toISOString().split('T')[0];
  const { data: todayAtt } = await sb.from('attendance').select('*').eq('employee_email',currentUser.email).eq('date',today).eq('is_archived',false).maybeSingle();
  const checkInBtn = document.getElementById('checkInBtn');
  const checkOutBtn = document.getElementById('checkOutBtn');
  const checkedMsg = document.getElementById('attCheckedMsg');
  const statusText = document.getElementById('attStatusText');
  if (!todayAtt) {
    checkInBtn.style.display='block'; checkOutBtn.style.display='none'; checkedMsg.style.display='none';
    statusText.textContent='You have not checked in today.';
  } else if (todayAtt.check_in && !todayAtt.check_out) {
    checkInBtn.style.display='none'; checkOutBtn.style.display='block'; checkedMsg.style.display='none';
    statusText.textContent='Checked in at '+new Date(todayAtt.check_in).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
  } else {
    checkInBtn.style.display='none'; checkOutBtn.style.display='none';
    checkedMsg.style.display='block'; checkedMsg.textContent='✅ Attendance complete for today!';
    statusText.textContent='In: '+new Date(todayAtt.check_in).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})+' | Out: '+new Date(todayAtt.check_out).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
  }
// Delegate stats + table rendering to loadMyAttendance (respects month selector)
  const monthEl = document.getElementById('att-my-month');
  if (monthEl) {
    if (!monthEl.value) {
      const nowM = new Date();
      monthEl.value = nowM.getFullYear() + '-' + String(nowM.getMonth()+1).padStart(2,'0');
    }
    loadMyAttendance();
  }
}
function initAttMonth() {
  const now = new Date();
  const monthEl = document.getElementById('att-my-month');
  if (monthEl && !monthEl.value) {
    monthEl.value = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0');
    loadMyAttendance();
  }
}

async function markCheckIn() {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const btn = document.getElementById('checkInBtn');
  btn.disabled=true; btn.textContent='Checking in...';
  const { data: emp } = await sb.from('employees').select('id').eq('email',currentUser.email).single();
  const { error } = await sb.from('attendance').insert({
    employee_id: emp?.id, employee_email: currentUser.email,
    employee_name: currentUser.name, date: today,
check_in: now.toISOString(), status: 'Present'
  });
  btn.disabled=false; btn.textContent='✅ Check In';
  if (error) { showToast('❌ '+error.message,'err'); return; }
  showToast('✅ Checked in at '+now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),'ok');
  loadAttendance();
}

async function markCheckOut() {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const btn = document.getElementById('checkOutBtn');
  btn.disabled=true; btn.textContent='Checking out...';
  const { data: todayAtt } = await sb.from('attendance').select('*').eq('employee_email',currentUser.email).eq('date',today).eq('is_archived',false).maybeSingle();
  if (!todayAtt) { showToast('❌ No check-in found!','err'); btn.disabled=false; btn.textContent='🚪 Check Out'; return; }
  const hrs = ((now - new Date(todayAtt.check_in))/3600000).toFixed(2);
  const status = await _attDayStatus(currentUser.email, todayAtt.date || today, todayAtt.check_in, now);
  const { error } = await sb.from('attendance').update({
    check_out: now.toISOString(), working_hours: hrs, status
  }).eq('id',todayAtt.id);
  btn.disabled=false; btn.textContent='🚪 Check Out';
  if (error) { showToast('❌ '+error.message,'err'); return; }
  showToast(`✅ Checked out! Worked ${parseFloat(hrs).toFixed(1)} hrs — ${status}`,'ok');
  loadAttendance();
}

// ═══════════════════════════════════════════
//  LEAVES
// ═══════════════════════════════════════════
async function loadLeaves() {
  const { data } = await sb.from('leaves').select('*').eq('employee_email',currentUser.email).order('created_at',{ascending:false});
  const leaves = data || [];
  const pending = leaves.filter(l=>l.status==='Pending').length;
const taken = leaves.filter(l=>l.status==='Approved').reduce((s,l)=>s+(l.leave_type==='Half Day'?0.5:(l.total_days||0)),0);
  const rejected = leaves.filter(l=>l.status==='Rejected').length;
  document.getElementById('lv-pending').textContent=pending;
  document.getElementById('lv-taken').textContent=taken;
  document.getElementById('lv-rejected') && (document.getElementById('lv-rejected').textContent=rejected);
  // Balance = 12/year − paid leaves used (probation leaves & 'Other' don't consume the quota)
  const { data: _me } = await sb.from('employees').select('joining_date, weekly_off_pattern').eq('email', currentUser.email).single();
  const _yr = new Date().getFullYear();
  const { data: _yrHolLv } = await sb.from('holidays').select('date').gte('date', _yr + '-01-01').lte('date', _yr + '-12-31');
  const _holSetLv = new Set((_yrHolLv || []).map(h => String(h.date).slice(0, 10)));
  const _offPatLv = (_me && _me.weekly_off_pattern) || 'sunday_only';
  const _joining = (_me && _me.joining_date) || currentUser.joining_date || null;
  let _probEnd = null;
  if (_joining) { const j = new Date(_joining); if(!isNaN(j)){ const p=new Date(j); p.setMonth(p.getMonth()+3); _probEnd = p.toISOString().split('T')[0]; } }
  const _yStart = new Date().getFullYear() + '-01-01';
  const _normLv = (s)=>{ const t=(s||'').trim(); if(/^\d{4}-\d{2}-\d{2}$/.test(t)) return t; const pr=t.split('-'); if(pr.length===3) return pr[2]+'-'+pr[1].padStart(2,'0')+'-'+pr[0].padStart(2,'0'); return null; };
  let _paidTaken = 0, _probTaken = 0;
  leaves.filter(l=>l.status==='Approved').forEach(l=>{
    let ds2=[];
    if (l.specific_dates && l.specific_dates.trim()) ds2 = l.specific_dates.split(',').map(_normLv).filter(Boolean);
    else { let d=new Date(l.from_date); const e2=new Date(l.to_date); while(d<=e2){ ds2.push(d.toISOString().split('T')[0]); d.setDate(d.getDate()+1);} }
    const per = l.leave_type==='Half Day'?0.5:1;
    ds2.forEach(x=>{
      if (x < _yStart) return;
      if (_isNonWorkingDay(x, _offPatLv, _holSetLv)) return;           // weekly off / holiday inside a leave = not a leave day
      if (_probEnd && x < _probEnd) { _probTaken += per; return; }   // probation leave — unpaid, separate
      if (_isUnpaidLeaveType(l.leave_type)) return;                  // Unpaid leave doesn't touch the quota
      _paidTaken += per;                                             // regular paid leave consumes the 12-quota
    });
  });
  // Absent days (no check-in, no leave) after probation also come out of the 12/year quota
  const _tdLv = new Date(); const _todayLv = _tdLv.getFullYear() + '-' + String(_tdLv.getMonth()+1).padStart(2,'0') + '-' + String(_tdLv.getDate()).padStart(2,'0');
  const _absYTD = await getYearAbsentDates(currentUser.email, _joining, _offPatLv, _yr, _todayLv);
  const _tmLv = new Date(_tdLv); _tmLv.setDate(_tmLv.getDate() + 1);
  const _tomorrowLv = _tmLv.getFullYear() + '-' + String(_tmLv.getMonth()+1).padStart(2,'0') + '-' + String(_tmLv.getDate()).padStart(2,'0');
  const _hdYTD = await getYearHalfDayDates(currentUser.email, _joining, _offPatLv, _yr, _tomorrowLv);
  const _balLv = 12 - _paidTaken - _absYTD.length - _hdYTD.length * 0.5;
  document.getElementById('lv-balance').textContent = Math.max(0, _balLv);
  let _balNote = document.getElementById('lv-balance-note');
  if (!_balNote) {
    const _bEl = document.getElementById('lv-balance');
    if (_bEl && _bEl.parentElement) {
      _balNote = document.createElement('div'); _balNote.id = 'lv-balance-note';
      _balNote.style.cssText = 'font-size:10px;color:var(--muted);margin-top:3px;cursor:help';
      _bEl.parentElement.appendChild(_balNote);
    }
  }
  // Taken This Year = applied leaves + absent days that were counted as leave
  const _takenEl = document.getElementById('lv-taken');
  if (_takenEl && _absYTD.length) {
    _takenEl.textContent = taken + _absYTD.length;
    _takenEl.title = taken + ' leave applied + ' + _absYTD.length + ' absent day' + (_absYTD.length > 1 ? 's' : '');
    let _tn = document.getElementById('lv-taken-note');
    if (!_tn && _takenEl.parentElement) {
      _tn = document.createElement('div'); _tn.id = 'lv-taken-note';
      _tn.style.cssText = 'font-size:10px;color:var(--muted);margin-top:3px';
      _takenEl.parentElement.appendChild(_tn);
    }
    if (_tn) _tn.textContent = taken + ' leave applied + ' + _absYTD.length + ' absent';
  }
  // Absent days for the history table: the first ones fit in the remaining quota (paid), the rest are unpaid
  const _quotaForAbs = Math.max(0, 12 - _paidTaken);
  const _probAbsYTD = await getYearProbationAbsentDates(currentUser.email, _joining, _offPatLv, _yr, _todayLv);
  window._lvAbsentRows = _absYTD.map((d, i) => ({ date: d, paid: i < _quotaForAbs }))
    .concat(_probAbsYTD.map(d => ({ date: d, paid: false, probation: true })));
  if (_balNote) {
    const _parts = [];
    if (_absYTD.length) _parts.push(`${_absYTD.length} absent day${_absYTD.length > 1 ? 's' : ''} (no check-in, no leave applied)`);
    if (_hdYTD.length) _parts.push(`${_hdYTD.length} half day${_hdYTD.length > 1 ? 's' : ''} in attendance (0.5 each)`);
    _balNote.textContent = _parts.length
      ? 'Includes ' + _parts.join(' + ') + (_balLv < 0 ? ` · ${Math.abs(_balLv)} day${Math.abs(_balLv) > 1 ? 's' : ''} over → unpaid` : '')
      : '';
    _balNote.title = _absYTD.map(d => fmtDate(d)).concat(_hdYTD.map(d => fmtDate(d) + ' (half day)')).join(', ');
  }
  // Probation leaves card (unpaid) — show only if any
  const _probCard = document.getElementById('lv-prob-card');
  const _probNum = document.getElementById('lv-probation');
  const _probTotal = _probTaken + ((window._lvAbsentRows || []).filter(a => a.probation).length);
  if (_probNum) { _probNum.textContent = _probTotal; _probNum.title = _probTaken + ' leave applied + ' + (_probTotal - _probTaken) + ' absent during probation'; }
  if (_probCard) _probCard.style.display = _probTotal > 0 ? '' : 'none';
  
  // Leave breakdown by type
  const bdEl = document.getElementById('leaveBreakdown');
  if (bdEl) {
    const types = ['Casual','Sick','Earned','Half Day','Unpaid'];
    const _thisYear = String(new Date().getFullYear());
    bdEl.innerHTML = types.map(t => {
      // This year's approved leaves only; Half Day = 0.5 each; 'Unpaid' also includes legacy 'Other'
      const count = leaves.filter(l => (t === 'Unpaid' ? _isUnpaidLeaveType(l.leave_type) : l.leave_type === t)
                                     && l.status === 'Approved' && String(l.from_date || '').slice(0,4) === _thisYear)
                          .reduce((s,l) => s + (l.leave_type === 'Half Day' ? 0.5 : (l.total_days || 0)), 0);
      return `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #f5f6fa">
        <span style="font-size:12px;color:var(--muted)">${t} Leave</span>
        <span style="font-size:13px;font-weight:700;color:var(--navy)">${count} day${count!==1?'s':''}</span>
      </div>`;
    }).join('');
  }
  // 2027 onwards: new leave policy cards and absent rows
  if (_todayLv >= POLICY_2027_FROM) {
    try {
      const _s27 = await leaveSummary2027(currentUser.email, _todayLv);
      renderLeaveCards2027(_s27, pending, rejected);
      window._lv27 = _s27;
      window._lvAbsentRows = _s27.absentRows;
    } catch (e) { console.error('Leave 2027 summary failed', e); }
  }
  const tbody = document.getElementById('leaveBody');
  const _absRows = window._lvAbsentRows || [];
  if (!leaves.length && !_absRows.length) {
    tbody.innerHTML='<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:30px">No leave records</td></tr>'; return;
  }
  const _absHtml = _absRows.map(a => ({ key: a.date, html: `<tr style="background:#fffaf0">
    <td><span class="badge" style="background:#fff4e0;color:#8a5200">Absent</span></td>
    <td style="font-size:12px">${fmtDate(a.date)}</td>
    <td style="font-size:12px">${fmtDate(a.date)}</td>
    <td style="font-weight:700">1</td>
    <td style="font-size:12px;color:var(--muted)">No check-in and no leave applied on this day. ${a.note ? a.note : a.probation ? 'You were on probation, so this day is unpaid (LOP).' : a.paid ? 'Counted as paid leave from your yearly balance.' : 'Leave balance was used up, so this day is unpaid (LOP).'}</td>
    <td><span style="color:var(--muted);font-size:11px">—</span></td>
    <td>${a.paid
      ? '<span class="badge" style="background:#fff4e0;color:#8a5200;font-size:10px">Counted as leave</span>'
      : `<span class="badge b-red" style="font-size:10px">${a.probation ? 'Unpaid (probation)' : 'Unpaid (LOP)'}</span>`}</td>
    <td>—</td>
  </tr>` }));
const _lvHtml = leaves.map(l=>({ key: String(l.from_date || '').slice(0,10), html: `<tr>
    <td><span class="badge b-blue">${esc(l.leave_type)}</span></td>
    <td style="font-size:12px">${fmtDate(l.from_date)}</td>
    <td style="font-size:12px">${fmtDate(l.to_date)}</td>
    <td style="font-weight:700">${l.total_days||1}</td>
<td style="font-size:12px;color:var(--muted)">${esc(l.reason||'—')}${l.specific_dates ? `<div style="font-size:10.5px;color:var(--amber);font-weight:600;margin-top:3px">📅 ${esc(l.specific_dates)}</div>` : ''}</td>
    <td>${l.attachment_url ? l.attachment_url.split(',').map((url,idx) => `<a href="${url.trim()}" target="_blank" style="font-size:11px;color:var(--blue);display:block">📎 File ${idx+1}</a>`).join('') : '<span style="color:var(--muted);font-size:11px">—</span>'}</td>
    <td>${leaveBadge(l.status)}${(_probEnd && String(l.from_date).slice(0,10) < _probEnd)?`<div style="margin-top:3px"><span class="badge b-amber" style="font-size:9px" title="Taken during probation — unpaid (deducted)">🟡 Probation</span></div>`:''}</td>
    <td>${l.status==='Pending'?`<button onclick="cancelLeave('${l.id}')" style="background:#fdf0ee;color:var(--red);border:1px solid var(--red-bg);border-radius:6px;padding:3px 10px;font-size:11px;cursor:pointer;font-family:Manrope,sans-serif">Cancel</button>`:'—'}</td>
  </tr>` }));
  tbody.innerHTML = _lvHtml.concat(_absHtml).sort((x, y) => y.key.localeCompare(x.key)).map(r => r.html).join('');
  // Show Attachment / Action columns only when some row actually uses them
  const _showAtt = leaves.some(l => l.attachment_url);
  const _showAct = leaves.some(l => l.status === 'Pending');
  const _tbl = tbody.closest('table');
  if (_tbl) _tbl.querySelectorAll('tr').forEach(tr => {
    const cells = tr.children;
    if (cells.length < 8) return;
    cells[5].style.display = _showAtt ? '' : 'none';
    cells[7].style.display = _showAct ? '' : 'none';
  });
}

function previewLeaveFile(input) {
  const files = input.files;
  const preview = document.getElementById('lv-file-preview');
  if (!files.length) return;
  if (files.length > 4) {
    showToast('⚠️ Max 4 files allowed', 'warn');
    input.value = '';
    return;
  }
  preview.innerHTML = Array.from(files).map(file => `
    <div style="display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid #f5f6fa">
      <span style="font-size:16px">📄</span>
      <div>
        <div style="font-size:12px;font-weight:600;color:var(--navy)">${file.name}</div>
        <div style="font-size:11px;color:var(--muted)">${(file.size/1024).toFixed(0)} KB</div>
      </div>
    </div>
  `).join('');
}
async function applyLeave() {
  const btn = document.querySelector('#leaveForm button') || document.querySelector('[onclick="applyLeave()"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.textContent = 'Applying...'; }
const type=document.getElementById('lv-type').value;
  const from=document.getElementById('lv-from').value;
  const to=document.getElementById('lv-to').value;
  const reason=document.getElementById('lv-reason').value.trim();
  const specificDates=document.getElementById('lv-specific-dates').value.trim();
  const msg=document.getElementById('leaveMsg');
  if (!from||!to||!reason) { 
    msg.textContent='⚠️ Fill all fields'; 
    msg.style.color='var(--red)'; 
    if (btn) { btn.disabled = false; btn.textContent = 'Apply Leave'; }
    return; 
  }

  const lvFiles = document.getElementById('lv-file').files;
  let attachmentUrls = []; let attachmentNames = [];
  if (lvFiles && lvFiles.length) {
    msg.textContent='⏳ Uploading files...'; msg.style.color='var(--muted)';
    for (const file of lvFiles) {
      if (file.size > 5*1024*1024) {
        msg.textContent='❌ Max 5MB per file allowed';
        msg.style.color='var(--red)';
        if (btn) { btn.disabled = false; btn.textContent = 'Apply Leave'; }
        return;
      }
      const path = `leaves/${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi,'_')}`;
      const { error: uploadErr } = await sb.storage.from('Task-Files').upload(path, file, {upsert: true});
      if (uploadErr) {
        msg.textContent='❌ Upload failed: '+uploadErr.message;
        msg.style.color='var(--red)';
        if (btn) { btn.disabled = false; btn.textContent = 'Apply Leave'; }
        return;
      }
      const { data: urlData } = sb.storage.from('Task-Files').getPublicUrl(path);
      attachmentUrls.push(urlData.publicUrl);
      attachmentNames.push(file.name);
    }
  }

const { data: emp } = await sb.from('employees').select('id, weekly_off_pattern').eq('email',currentUser.email).single();
  let days = 0.5;
  if (type !== 'Half Day') {
    // Count working days only — skip weekly offs and company holidays
    const { data: _hl } = await sb.from('holidays').select('date').gte('date', from).lte('date', to);
    const _hs = new Set((_hl || []).map(h => String(h.date).slice(0,10)));
    const _nd = (t) => { t = (t||'').trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t; const p = t.split(/[-\/.]/); return (p.length === 3 && p[2].length === 4) ? p[2]+'-'+p[1].padStart(2,'0')+'-'+p[0].padStart(2,'0') : null; };
    let _list = specificDates ? specificDates.split(',').map(_nd).filter(Boolean) : [];
    if (!_list.length) { for (let d = _lvDate(from); d <= _lvDate(to); d.setDate(d.getDate()+1)) _list.push(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')); }
    days = _list.filter(ds => !_isNonWorkingDay(ds, emp && emp.weekly_off_pattern, _hs)).length;
    if (!days) {
      msg.textContent = '⚠️ The selected dates are holidays or weekly offs — no leave needed';
      msg.style.color = 'var(--red)';
      if (btn) { btn.disabled = false; btn.textContent = 'Apply Leave'; }
      return;
    }
  }
  // 2027 policy checks: monthly limit of 3 leaves, free half days, balance
  let _reason27 = reason;
  if (from >= POLICY_2027_FROM) {
    try {
      const _pat = (emp && emp.weekly_off_pattern) || 'sunday_only';
      const _use = await _monthUsage2027(currentUser.email, from.slice(0, 7), _pat);
      const _mon = _lvDate(from).toLocaleString('en-IN', { month: 'long' });
      let _ok = true;
      if (type === 'Half Day') {
        if (_use.half >= FREE_HALF_DAYS_PER_MONTH)
          _ok = confirm(`You have already used your ${FREE_HALF_DAYS_PER_MONTH} free half days in ${_mon}. This half day will be deducted as 0.5 day leave. Apply anyway?`);
      } else if (!_isUnpaidLeaveType(type)) {
        const _s = await leaveSummary2027(currentUser.email, from);
        const _avail = _s.slLeft + _s.elLeft;
        if (_use.full + days > MAX_LEAVES_PER_MONTH) {
          _ok = confirm(`This makes ${_use.full + days} leave days in ${_mon}. More than ${MAX_LEAVES_PER_MONTH} days in a month needs the CEO's approval, otherwise the extra days are loss of pay. Apply anyway?`);
          if (_ok) _reason27 = `[Needs CEO approval: more than ${MAX_LEAVES_PER_MONTH} leave days in ${_mon}] ` + reason;
        }
        if (_ok && days > _avail)
          _ok = confirm(`Your balance on ${fmtDate(from)} is ${_s.slLeft} SL/CL and ${_s.elLeft} EL. ${days - _avail} day(s) of this leave will be loss of pay. Apply anyway?`);
      }
      if (!_ok) { if (btn) { btn.disabled = false; btn.textContent = 'Apply Leave'; } return; }
    } catch (e) { console.warn('2027 leave checks skipped', e); }
  }
const { error } = await sb.from('leaves').insert({
    employee_id: emp?.id, employee_email: currentUser.email,
    employee_name: currentUser.name,
    leave_type: type, from_date: from, to_date: to,
    total_days: days, reason: _reason27, status: 'Pending',
    attachment_url: attachmentUrls.join(', ') || null,
    attachment_name: attachmentNames.join(', ') || null,
    specific_dates: specificDates || null
  });
  if (error) { 
    msg.textContent='❌ '+error.message; 
    msg.style.color='var(--red)'; 
    if (btn) { btn.disabled = false; btn.textContent = 'Apply Leave'; }
    return; 
  }
  msg.textContent='✅ Leave applied!'; msg.style.color='var(--green)';
  showToast('✅ Leave application submitted!','ok');
  if (btn) { btn.disabled = false; btn.textContent = 'Apply Leave'; }
  await createNotification(
    CEO_EMAIL,
    `🏖️ Leave request from ${currentUser.name}`,
    `${currentUser.name} applied for ${type} leave from ${from} to ${to} (${days} days).`,
    'leave', 'leaveApprove'
  );
  await sendEmail(CEO_EMAIL,'CEO',`Leave Request — ${currentUser.name}`,
    `${currentUser.name} has applied for ${type} leave.\nFrom: ${from}\nTo: ${to}\nDays: ${days}\nReason: ${reason}\n\nLogin to approve:\nsayash-vastu-portal.vercel.app`);
document.getElementById('lv-from').value='';
  document.getElementById('lv-to').value='';
  document.getElementById('lv-reason').value='';
  document.getElementById('lv-specific-dates').value='';
  document.getElementById('lv-file').value='';
  document.getElementById('lv-file-preview').innerHTML = '<div class="upload-zone-text">📎 Click to upload (exam admit card, medical certificate, etc.)</div><div class="upload-zone-hint">PDF, JPG, PNG — up to 4 files, max 5MB each</div>';
  loadLeaves();
  setTimeout(()=>msg.textContent='',4000);
}

// ═══════════════════════════════════════════
//  NOTICES
// ═══════════════════════════════════════════
async function loadNotices() {
const now = new Date().toISOString();
  const { data } = await sb.from('notices').select('*').eq('is_active',true).or(`expires_at.is.null,expires_at.gt.${now}`).order('created_at',{ascending:false});
  const { data: myReactions } = await sb.from('notice_reactions').select('*').eq('employee_email', currentUser.email);
  const myReactionMap = {};
  (myReactions||[]).forEach(r => {
    if (!myReactionMap[r.notice_id]) myReactionMap[r.notice_id] = [];
    myReactionMap[r.notice_id].push(r.reaction);
  });
  const { data: allReactions } = await sb.from('notice_reactions').select('*');
  const reactionCountMap = {};
  (allReactions||[]).forEach(r => {
    if (!reactionCountMap[r.notice_id]) reactionCountMap[r.notice_id] = {};
    reactionCountMap[r.notice_id][r.reaction] = (reactionCountMap[r.notice_id][r.reaction]||0) + 1;
  });
  const el = document.getElementById('noticesList');
  if (!data||!data.length) {
    el.innerHTML='<div class="empty-state"><div class="empty-icon">📢</div><div class="empty-title">No notices yet</div></div>'; return;
  }
  el.innerHTML = data.map(n=>{
    const myR = myReactionMap[n.id]||[];
    const counts = reactionCountMap[n.id]||{};
    const emojis = ['👍','❤️','😂','😮','🙏'];
    const reactHtml = emojis.map(e=>{
      const count = counts[e]||0;
      const active = myR.includes(e);
      return `<button onclick="toggleReaction('${n.id}','${e}')" style="background:${active?'var(--gold)':'#f1f3f7'};border:1.5px solid ${active?'var(--gold)':'var(--border)'};border-radius:20px;padding:4px 10px;cursor:pointer;font-size:13px;font-family:Manrope,sans-serif;font-weight:600;color:${active?'var(--navy)':'var(--muted)'};transition:all 0.15s">
        ${e}${count>0?` <span style="font-size:11px">${count}</span>`:''}
      </button>`;
    }).join('');
    return `<div class="notice-card ${n.priority.toLowerCase()}">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
        <div class="notice-title">${esc(n.title)}</div>
        <span class="badge ${n.priority==='Urgent'?'b-red':n.priority==='High'?'b-gold':'b-blue'}">${n.priority}</span>
      </div>
      <div class="notice-body" style="margin-top:8px">${esc(n.content)}</div>
      <div class="notice-meta" style="justify-content:space-between">
        <div style="display:flex;gap:12px">
          <span>👤 ${esc(n.created_by_name)}</span>
          <span>🕐 ${new Date(n.created_at).toLocaleDateString('en-IN')}</span>
          <span>🎯 ${esc(n.target)}</span>
        </div>
        ${currentUser.role==='ceo'||currentUser.role==='manager'?`<button onclick="deleteNotice('${n.id}')" style="background:#fdf0ee;color:var(--red);border:1px solid var(--red-bg);border-radius:6px;padding:3px 10px;font-size:11px;cursor:pointer;font-family:Manrope,sans-serif">🗑️ Delete</button>`:''}
      </div>
      <div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">
        ${reactHtml}
      </div>
    </div>`;
  }).join('');
}
async function toggleReaction(noticeId, emoji) {
  const { data: existing } = await sb.from('notice_reactions')
    .select('*')
    .eq('notice_id', noticeId)
    .eq('employee_email', currentUser.email)
    .eq('reaction', emoji)
    .maybeSingle();

  if (existing) {
    await sb.from('notice_reactions').delete().eq('id', existing.id);
  } else {
    await sb.from('notice_reactions').insert({
      notice_id: noticeId,
      employee_email: currentUser.email,
      employee_name: currentUser.name,
      reaction: emoji
    });
  }
  loadNotices();
}
async function postNotice() {
  const title=document.getElementById('nt-title').value.trim();
  const content=document.getElementById('nt-content').value.trim();
  const priority=document.getElementById('nt-priority').value;
  const target=document.getElementById('nt-target').value;
  const msg=document.getElementById('noticeMsg');
  if (!title||!content) { msg.textContent='⚠️ Fill all fields'; msg.style.color='var(--red)'; return; }
const expiryDate = new Date();
  expiryDate.setDate(expiryDate.getDate() + 30);
  const { error } = await sb.from('notices').insert({
    title, content, priority, target,
    created_by_email: currentUser.email, created_by_name: currentUser.name,
    expires_at: expiryDate.toISOString()
  });
  if (error) { msg.textContent='❌ '+error.message; msg.style.color='var(--red)'; return; }
  msg.textContent='✅ Notice posted!'; msg.style.color='var(--green)';
  showToast('✅ Notice posted!','ok');
  // Notify all employees
  const { data: allEmpsNotif } = await sb.from('employees').select('email').eq('is_active',true);
  for (const emp of (allEmpsNotif||[])) {
    if (emp.email !== currentUser.email) {
      await createNotification(emp.email, `📢 New Notice: ${title}`, content.substring(0,100), 'notice', 'notices');
    }
  }
  document.getElementById('nt-title').value='';
  document.getElementById('nt-content').value='';
  loadNotices();
  loadNotifications();
  setTimeout(()=>msg.textContent='',4000);
}

// ═══════════════════════════════════════════
//  ALL TASKS CEO
// ═══════════════════════════════════════════
async function loadAllTasks() {
  const { data } = await sb.from('tasks').select('*').eq('is_archived',false).order('created_at',{ascending:false});
// Deduplicate by id
const seen = new Set();
allTasksData = (data || []).filter(t => {
    if (seen.has(t.id)) return false;
    seen.add(t.id);
    return true;
});
  renderAllTasks();
  const today=new Date(); today.setHours(0,0,0,0);
const total=allTasksData.length;
  const notStart=allTasksData.filter(t=>t.work_status==='Not Started').length;
const ip=allTasksData.filter(t=>t.work_status==='In Progress' || t.work_status==='Sent for Review').length;
  const done=allTasksData.filter(t=>t.work_status==='Completed').length;
  const delayed=allTasksData.filter(t=>{
    const ed=t.end_date?new Date(t.end_date):null;
    return ed&&today>ed&&t.work_status!=='Completed';
  }).length;
  document.getElementById('allTaskStats').innerHTML=`
    <div class="stat-card sc-navy"><div class="stat-icon">📋</div><div class="stat-num">${total}</div><div class="stat-lbl">Total Tasks</div></div>
    <div class="stat-card sc-gray"><div class="stat-icon">○</div><div class="stat-num">${notStart}</div><div class="stat-lbl">Not Started</div></div>
    <div class="stat-card sc-blue"><div class="stat-icon">⚡</div><div class="stat-num">${ip}</div><div class="stat-lbl">In Progress</div></div>
<div class="stat-card sc-red"><div class="stat-icon">⚠️</div><div class="stat-num">${delayed}</div><div class="stat-lbl">Delayed</div></div>
    <div class="stat-card sc-green"><div class="stat-icon">✅</div><div class="stat-num">${done}</div><div class="stat-lbl">Completed</div></div>
  `;
}
function filterAllTasks(val) { allTasksFilter=val; renderAllTasks(); }

async function renderAllTasks() {
  const today=new Date(); today.setHours(0,0,0,0);
  let data=allTasksData;
  if (allTasksFilter==='Delayed') {
    data=data.filter(t=>{ const ed=t.end_date?new Date(t.end_date):null; return ed&&today>ed&&t.work_status!=='Completed'; });
  } else if (allTasksFilter!=='all') {
    data=data.filter(t=>t.work_status===allTasksFilter);
  }
  const tbody=document.getElementById('allTasksBody');
  if (!data.length) { tbody.innerHTML='<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:30px">No tasks</td></tr>'; return; }

  // Get files for all tasks
  const fileMap = {};
  await Promise.all(data.slice(0,20).map(async t => {
    fileMap[t.id] = await getTaskFiles(t.id);
  }));

  tbody.innerHTML=data.map((t,i)=>{
    const endDate2=t.end_date?new Date(t.end_date):null;
    const isLate=endDate2&&today>endDate2&&t.work_status!=='Completed';
    const files=fileMap[t.id]||[];
    return `<tr style="${isLate?'background:#fdf0ee':''}">
      <td style="color:var(--muted);font-size:11px">${i+1}</td>
      <td><span style="background:#e8ecf5;color:var(--navy);padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700">${esc(t.project)}</span></td>
      <td style="font-weight:600;max-width:160px;font-size:12px">${esc(t.task_detail.substring(0,45))}...</td>
      <td style="font-size:12px">${esc(t.assigned_to_name)}</td>
      <td style="font-size:11px;font-weight:${isLate?'700':'400'};color:${isLate?'var(--red)':'var(--text)'}">${fmtDate(t.end_date)}${isLate?' ⚠️':''}</td>
      <td>${statusBadge(t.work_status)}</td>
<td>${t.pending_with_name?`<span style="font-size:11px;font-weight:600;color:var(--purple)">📌 ${esc(t.pending_with_name)}</span>`:(t.approval_type&&t.approval_status==='Pending')?`<span style="font-size:11px;font-weight:600;color:var(--amber)">⏳ ${esc(t.approval_type)}</span>`:'<span style="color:var(--muted);font-size:11px">—</span>'}</td>
      <td>${files.length?renderFileChips(files):'<span style="color:var(--muted);font-size:11px">—</span>'}</td>
      <td style="display:flex;gap:5px">
        <button class="btn btn-primary btn-sm" onclick="openTaskViewModal('${t.id}')">👁️ View</button>
        <button class="btn btn-sm" onclick="deleteTask('${t.id}',true)" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>
      </td>
    </tr>`;
  }).join('');
}

// ═══════════════════════════════════════════
//  EMPLOYEES CEO
// ═══════════════════════════════════════════
async function loadEmployees() {
const { data } = await sb.from('employees').select(EMP_COLS).order('employee_code',{ascending:true});
  const tbody=document.getElementById('employeesBody');
  if (!data||!data.length) { tbody.innerHTML='<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:30px">No employees</td></tr>'; return; }
  tbody.innerHTML=data.map(e=>`<tr>
    <td style="font-weight:700;color:var(--navy)">${esc(e.employee_code)}</td>
    <td>
      <div style="display:flex;align-items:center;gap:10px">
        <div class="av" style="background:var(--navy)">${esc(e.name).substring(0,2).toUpperCase()}</div>
        <span style="font-weight:600">${esc(getDisplayName(e.name, data))}</span>
      </div>
    </td>
<td style="font-size:12px">${esc(e.email)}</td>
    <td style="font-size:12px">${esc(e.department||'—')}</td>
    <td style="font-size:12px">${esc(e.designation||'—')}</td>
    <td style="font-size:12px">${e.date_of_birth?fmtDate(e.date_of_birth):'—'}</td>
    <td><span class="badge ${e.role==='ceo'?'b-gold':e.role==='manager'?'b-purple':'b-navy'}">${e.role.toUpperCase()}</span></td>
    <td>
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
<span class="badge ${e.is_active?'b-green':'b-red'}">${e.is_active?'Active':'Inactive'}</span>
        ${e.role!=='ceo'?`<button class="btn btn-sm" onclick="toggleEmployee('${e.id}',${e.is_active})" style="padding:3px 8px;font-size:10px;background:${e.is_active?'#fdf0ee':'#e6f5ee'};color:${e.is_active?'var(--red)':'var(--green)'};border-color:${e.is_active?'var(--red-bg)':'var(--green-bg)'}">${e.is_active?'Deactivate':'Activate'}</button>`:''}
        ${!e.is_active && e.role!=='ceo'?`<button class="btn btn-sm" onclick="permanentlyDeleteEmployee('${e.id}','${esc(e.name)}','${e.email}')" style="padding:3px 8px;font-size:10px;background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️ Delete Permanently</button>`:''}
        ${currentUser && (currentUser.role==='ceo'||currentUser.role==='manager')?`
          <button class="btn btn-sm" onclick="openEditEmpModal('${e.id}','${esc(e.name)}','${esc(e.employee_code)}','${esc(e.department||'')}','${esc(e.designation||'')}','${e.joining_date||''}','${e.role}')" style="padding:3px 8px;font-size:10px;background:#e6f5ee;color:var(--green);border-color:#b8e0c8">✏️ Edit</button>
          <button class="btn btn-sm" onclick="openPassModal('${e.id}','${esc(e.name)}','${esc(e.email)}')" style="padding:3px 8px;font-size:10px;background:#eef2fb;color:var(--blue);border-color:#c0d0f0">🔑 Pass</button>
          <button class="btn btn-sm" onclick="openPhotoModal('${e.id}','${esc(e.name)}','${esc(e.email)}')" style="padding:3px 8px;font-size:10px;background:#f0ebff;color:var(--purple);border-color:#d4c5f9">📷 Photo</button>
        `:''}
      </div>
    </td>
  </tr>`).join('');
}

async function permanentlyDeleteEmployee(id, name, email) {
  if (!confirm(`⚠️ PERMANENTLY DELETE ${name}?\n\nThis action cannot be undone. All tasks, attendance and leaves will also be deleted.\n\nAre you sure?`)) return;
  if (!confirm(`Final confirmation: permanently delete ${name} from the database?`)) return;
  
  await sb.from('tasks').delete().eq('assigned_to_email', email);
  await sb.from('attendance').delete().eq('employee_email', email);
  await sb.from('leaves').delete().eq('employee_email', email);
  await sb.from('expense_claims').delete().eq('employee_email', email);
  
  const { error } = await sb.from('employees').delete().eq('id', id);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  
  showToast(`✅ ${name} permanently deleted!`, 'ok');
  loadEmployees();
}
function openAddEmpModal() { document.getElementById('addEmpModal').classList.add('open'); }

async function addEmployee() {
  const name=document.getElementById('ae-name').value.trim();
  const email=document.getElementById('ae-email').value.trim();
  const phone=document.getElementById('ae-phone').value.trim();
  const code=document.getElementById('ae-code').value.trim();
  const dept=document.getElementById('ae-dept').value.trim();
  const desig=document.getElementById('ae-desig').value.trim();
  const role=document.getElementById('ae-role').value;
  const pass=document.getElementById('ae-pass').value.trim();
  const weekOff=document.getElementById('ae-weekoff') ? document.getElementById('ae-weekoff').value : 'sunday_only';
  if (!name||!email||!code||!pass) { showToast('⚠️ Fill required fields!','err'); return; }
  const dob = document.getElementById('ae-dob').value;
  const joining = document.getElementById('ae-joining').value;
  const photoFile = document.getElementById('ae-photo').files[0];
  
  const { data: hashedPass } = await sb.rpc('hash_password', { p_password: pass });
  if (!hashedPass) { showToast('❌ Could not secure the password. Please try again.', 'err'); return; }
  const { data: newEmp, error } = await sb.from('employees').insert({
    name, email: email.toLowerCase(), phone, employee_code: code,
    department: dept, designation: desig, role, password_hash: hashedPass,
    date_of_birth: dob || null, joining_date: joining || null,
    weekly_off_pattern: weekOff
  }).select(EMP_COLS).single();
  
  if (!error && newEmp && photoFile) {
    const photoPath = `${newEmp.id}/profile.${photoFile.name.split('.').pop()}`;
    const { data: uploadData } = await sb.storage.from('employee-photos').upload(photoPath, photoFile, {upsert: true});
    if (uploadData) {
      const { data: urlData } = sb.storage.from('employee-photos').getPublicUrl(photoPath);
      await sb.from('employees').update({photo_url: urlData.publicUrl}).eq('id', newEmp.id);
    }
  }
  if (error) { showToast('❌ '+error.message,'err'); return; }
  showToast('✅ Employee added!','ok');
  closeModal('addEmpModal');
  loadEmployees(); loadEmployeeAutocomplete();
}
async function loadOfferLetters() {
  const { data: dataAll } = await sb.from('employees').select(EMP_COLS).eq('is_active', true).neq('role', 'ceo').order('employee_code', { ascending: true });
  const OFFER_EXCLUDE = ['neha@sayashvastu.com'];   // not shown in Offer Letters
  const data = (dataAll || []).filter(e => !OFFER_EXCLUDE.includes(String(e.email || '').toLowerCase()));
  const tbody = document.getElementById('offerLettersBody');
  if (!data || !data.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:30px">No employees</td></tr>';
    return;
  }
  tbody.innerHTML = data.map(e => `<tr>
    <td style="font-weight:700;color:var(--navy)">${esc(e.employee_code)}</td>
    <td>
      <div style="display:flex;align-items:center;gap:10px">
        <div class="av" style="background:var(--navy)">${esc(e.name).substring(0,2).toUpperCase()}</div>
        <span style="font-weight:600">${esc(e.name)}</span>
      </div>
    </td>
    <td style="font-size:12px">${esc(e.designation||'—')}</td>
    <td>${e.offer_letter_url ? `<a href="${e.offer_letter_url}" target="_blank" class="btn btn-outline btn-sm" style="background:#E6F1FB;border-color:#378ADD;color:#185FA5">📄 View</a>` : '<span style="color:var(--muted);font-size:11px">Not uploaded</span>'}</td>
<td>
      <input type="file" id="ol-file-${e.id}" accept=".pdf,.doc,.docx" style="display:none" onchange="uploadOfferLetter('${e.id}','${esc(e.name)}',this)">
      <button class="btn btn-gold btn-sm" onclick="document.getElementById('ol-file-${e.id}').click()">⬆️ ${e.offer_letter_url ? 'Replace' : 'Upload'}</button>
      ${e.offer_letter_url ? `<button class="btn btn-sm" onclick="deleteOfferLetter('${e.id}','${esc(e.name)}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg);margin-left:4px">🗑️</button>` : ''}
    </td>
  </tr>`).join('');
}

async function uploadOfferLetter(empId, empName, input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 10 * 1024 * 1024) { showToast('❌ File too large (max 10MB)', 'err'); return; }
  const path = `offer-letters/${empId}_${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi,'_')}`;
  const { error: uploadErr } = await sb.storage.from('Task-Files').upload(path, file, {upsert: true});
  if (uploadErr) { showToast('❌ Upload failed: ' + uploadErr.message, 'err'); return; }
  const { data: urlData } = sb.storage.from('Task-Files').getPublicUrl(path);
  const { error } = await sb.from('employees').update({ offer_letter_url: urlData.publicUrl }).eq('id', empId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast(`✅ Offer letter uploaded for ${empName}!`, 'ok');
  loadOfferLetters();
}
async function deleteOfferLetter(empId, empName) {
  if (!confirm(`Delete offer letter for ${empName}?`)) return;
  const { error } = await sb.from('employees').update({ offer_letter_url: null }).eq('id', empId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast(`✅ Offer letter deleted!`, 'ok');
  loadOfferLetters();
}
// ── Weekly-off checker ──
// 'Unpaid' (leave form option) and legacy 'Other' are both unpaid leave types — they never use the 12/year paid quota
function _isUnpaidLeaveType(t) { return t === 'Unpaid' || t === 'Other'; }
// Leave days helper: date string 'YYYY-MM-DD' -> local Date (avoids UTC shift)
function _lvDate(ds) { const [y,m,d] = String(ds).slice(0,10).split('-').map(Number); return new Date(y, m-1, d); }
// True if the date is a weekly off (per employee pattern) or a company holiday — such days are not counted as leave
function _isNonWorkingDay(ds, pattern, holidaySet) {
  return (holidaySet && holidaySet.has(ds)) || isWeeklyOff(_lvDate(ds), pattern || 'sunday_only');
}
function isWeeklyOff(date, pattern) {
  const dow = date.getDay();
  if (pattern === 'sat_sun_both') return dow === 0 || dow === 6;
  if (pattern === 'alternate_saturday') {
    if (dow === 0) return true;
    if (dow === 6) {
      let satCount = 0;
      for (let d = 1; d <= date.getDate(); d++) {
        const dt = new Date(date.getFullYear(), date.getMonth(), d);
        if (dt.getDay() === 6) satCount++;
      }
      return satCount % 2 === 0;
    }
    return false;
  }
  return dow === 0;
}
// ── Absent days (no check-in, no approved leave) after probation, from Jan 1 up to (not incl.) beforeDate.
//    These consume the 12/year paid-leave quota; once the quota is used up, further absents are LOP.
//    Counting starts at the employee's first-ever check-in (CRM go-live), joining date, or probation end — whichever is latest.
// Attendance Half Days (on/after HALF_DAY_RULE_FROM, after probation, working day, no approved leave that day)
// Each one takes 0.5 from the 12-day quota.
// ═══════════════════════════════════════════
//  LEAVE POLICY 2027 (HR Policy 2027, Section 3) — used for leave years 2027 onwards
// ═══════════════════════════════════════════
function _ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function _addMonthsYmd(ds, n) {   // same day n months later (clamped to the month's last day)
  const [y, m, d] = String(ds).slice(0, 10).split('-').map(Number);
  const t = new Date(y, m - 1 + n, 1);
  t.setDate(Math.min(d, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate()));
  return _ymd(t);
}
function _monthEndYmd(ds) { const d = _lvDate(ds); return _ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
const FREE_HALF_DAYS_PER_MONTH = 2;
const MAX_LEAVES_PER_MONTH = 3;

// Full leave picture for one employee for the leave year of asOf ('YYYY-MM-DD'), as per the 2027 policy:
// SL/CL 1 on the 1st of each month after probation; EL 5 after every 4 months of work (31 Dec EL = encashment only);
// 2 free half days a month; every deduction SL/CL first, then EL, then loss of pay.
async function leaveSummary2027(email, asOf) {
  const Y = Number(asOf.slice(0, 4)), yS = Y + '-01-01', yE = Y + '-12-31';
  const [{ data: emp }, { data: hol }, { data: lvs }, { data: att }, { data: first }] = await Promise.all([
    sb.from('employees').select('joining_date, weekly_off_pattern, early_leave_ok, shift_end').eq('email', email).maybeSingle(),
    sb.from('holidays').select('date').gte('date', yS).lte('date', yE),
    sb.from('leaves').select('leave_type, from_date, to_date, specific_dates, status')
      .eq('employee_email', email).not('is_archived', 'is', true).lte('from_date', yE).gte('to_date', yS),
    sb.from('attendance').select('date, status, check_out').eq('employee_email', email).eq('is_archived', false)
      .gte('date', yS).lte('date', yE),
    sb.from('attendance').select('date').eq('employee_email', email).eq('is_archived', false).order('date', { ascending: true }).limit(1)
  ]);
  const pat = (emp && emp.weekly_off_pattern) || 'sunday_only';
  const holSet = new Set((hol || []).map(h => String(h.date).slice(0, 10)));
  const isWork = ds => !_isNonWorkingDay(ds, pat, holSet);
  const join = emp && emp.joining_date ? String(emp.joining_date).slice(0, 10) : null;

  // Probation = 3 months from joining. Leave starts on the 1st of the month after the month in which probation ends.
  let leaveStart = null;
  if (join) {
    const last = _lvDate(_addMonthsYmd(join, 3)); last.setDate(last.getDate() - 1);
    leaveStart = _ymd(new Date(last.getFullYear(), last.getMonth() + 1, 1));
  }
  const confirmedBefore2027 = !leaveStart || leaveStart <= '2027-01-01';
  const beforeLeave = ds => !!leaveStart && ds < leaveStart;   // probation / before leave starts = loss of pay

  // Credits
  const slCredits = [];
  for (let m = 1; m <= 12; m++) { const ds = Y + '-' + String(m).padStart(2, '0') + '-01'; if (confirmedBefore2027 || ds >= leaveStart) slCredits.push(ds); }
  const elCredits = [];   // { date, usable }
  if (confirmedBefore2027) [Y + '-04-30', Y + '-08-31', yE].forEach(d => elCredits.push({ date: d, usable: d !== yE }));
  else for (let k = 1; k <= 40; k++) {
    const d = _monthEndYmd(_addMonthsYmd(leaveStart, 4 * k - 1));
    if (d > yE) break;
    if (d >= yS) elCredits.push({ date: d, usable: d !== yE });
  }

  // Approved leave days (working days only)
  const approved = (lvs || []).filter(l => l.status === 'Approved');
  const datesOf = l => {
    const out = [];
    for (let d = _lvDate(l.from_date); _ymd(d) <= String(l.to_date).slice(0, 10); d.setDate(d.getDate() + 1)) {
      const x = _ymd(d);
      if (x >= yS && x <= yE && isWork(x) && leaveCoversDate(l, x)) out.push(x);
    }
    return out;
  };
  const ev = [];                 // deductions: { date, amt, kind }
  const fullLeaveDays = new Set(), halfLeaveDays = new Set();
  approved.forEach(l => datesOf(l).forEach(ds => {
    if (l.leave_type === 'Half Day') { halfLeaveDays.add(ds); return; }
    if (fullLeaveDays.has(ds)) return;
    fullLeaveDays.add(ds);
    ev.push({ date: ds, amt: 1, kind: _isUnpaidLeaveType(l.leave_type) ? 'unpaid' : 'leave' });
  }));

  // Absent days: working day before today with no check-in and no approved leave
  // 'Leave' = worked less than 4 hours (2027): deducted like a day without check-in, unless a leave was approved for it
  const came = new Set((att || []).filter(a => a.status !== 'Absent' && a.status !== 'Leave').map(a => String(a.date).slice(0, 10)));
  const shortDays = new Set((att || []).filter(a => a.status === 'Leave').map(a => String(a.date).slice(0, 10)));
  const absFrom = [yS, join || yS, first && first.length ? String(first[0].date).slice(0, 10) : asOf].sort().pop();
  for (let d = _lvDate(absFrom); _ymd(d) < asOf && _ymd(d) <= yE; d.setDate(d.getDate() + 1)) {
    const ds = _ymd(d);
    if (!isWork(ds) || came.has(ds) || fullLeaveDays.has(ds) || halfLeaveDays.has(ds)) continue;
    ev.push({ date: ds, amt: 1, kind: 'absent', short: shortDays.has(ds) });
  }

  // Half days: attendance Half Day or an approved half-day leave. The first 2 in a month are free.
  const halfSet = new Set(halfLeaveDays);
  (att || []).forEach(a => { const ds = String(a.date).slice(0, 10); if (a.status === 'Half Day' && !fullLeaveDays.has(ds)) halfSet.add(ds); });
  const halfByMonth = {};
  [...halfSet].sort().forEach(ds => { const k = ds.slice(0, 7); (halfByMonth[k] = halfByMonth[k] || []).push(ds); });
  Object.values(halfByMonth).forEach(list => list.slice(FREE_HALF_DAYS_PER_MONTH).forEach(ds => ev.push({ date: ds, amt: 0.5, kind: 'half' })));

  // Deduct in date order: SL/CL, then EL, then loss of pay
  ev.sort((a, b) => a.date.localeCompare(b.date));
  let slUsed = 0, elUsed = 0;
  ev.forEach(e => {
    e.prob = beforeLeave(e.date);
    if (e.kind === 'unpaid' || e.prob) { e.sl = 0; e.el = 0; e.lop = e.amt; return; }
    const slAvail = slCredits.filter(d => d <= e.date).length - slUsed;
    const elAvail = elCredits.filter(c => c.usable && c.date <= e.date).length * 5 - elUsed;
    let rem = e.amt;
    e.sl = Math.min(rem, Math.max(0, slAvail)); rem -= e.sl; slUsed += e.sl;
    e.el = Math.min(rem, Math.max(0, elAvail)); rem -= e.el; elUsed += e.el;
    e.lop = rem;
  });
  const sum = (arr, k) => arr.reduce((s, e) => s + (e[k] || 0), 0);
  const past = ev.filter(e => e.date <= asOf), ahead = ev.filter(e => e.date > asOf);
  const month = asOf.slice(0, 7);
  const shiftEnd = (() => { const [h, m] = String((emp && emp.shift_end) || '18:00').split(':').map(Number); return (h || 18) * 60 + (m || 0); })();
  const earlyThisMonth = (emp && emp.early_leave_ok) ? null : (att || []).filter(a => {
    const ds = String(a.date).slice(0, 10);
    if (ds.slice(0, 7) !== month || ds > asOf || !a.check_out) return false;
    const m = _istMin(a.check_out); return m >= shiftEnd - 30 && m < shiftEnd;
  }).length;
  const slCreditedNow = slCredits.filter(d => d <= asOf).length;
  const elCreditedNow = elCredits.filter(c => c.usable && c.date <= asOf).length * 5;
  const slUsedNow = sum(past, 'sl'), elUsedNow = sum(past, 'el');
  const ENCASH_MAX = 10;
  const lab = e => e.lop === e.amt ? 'Loss of pay' : [e.sl ? 'SL/CL' : '', e.el ? 'EL' : '', e.lop ? 'loss of pay' : ''].filter(Boolean).join(' + ');
  return {
    year: Y, asOf, leaveStart, onProbation: beforeLeave(asOf), earlyOk: !!(emp && emp.early_leave_ok),
    slCredits, elCredits,
    slCreditedNow, slUsedNow, slLeft: Math.max(0, slCreditedNow - slUsedNow), slYear: slCredits.length,
    elCreditedNow, elUsedNow, elLeft: Math.max(0, elCreditedNow - elUsedNow),
    nextSl: slCredits.find(d => d > asOf) || null,
    nextEl: elCredits.find(c => c.date > asOf) || null,
    lopNow: sum(past, 'lop'),
    absentNow: past.filter(e => e.kind === 'absent').length,
    aheadDays: sum(ahead, 'amt'), aheadLop: sum(ahead, 'lop'),
    halfThisMonth: (halfByMonth[month] || []).filter(ds => ds <= asOf).length,
    earlyThisMonth,
    leavesThisMonth: ev.filter(e => e.date.slice(0, 7) === month && (e.kind === 'leave' || e.kind === 'unpaid')).length,
    absentRows: past.filter(e => e.kind === 'absent' && e.date < asOf)
      .map(e => ({ date: e.date, paid: e.lop < e.amt, probation: beforeLeave(e.date), note: (e.short ? 'Worked less than 4 hours. ' : '') + 'Deducted as: ' + lab(e) + '.' })),
    halfDates: [...halfSet].sort(),
    // Year-end: all EL credited this year (31 Dec included) minus all EL used (approved leave ahead included)
    elYearEnd: Math.max(0, elCredits.length * 5 - sum(ev, 'el')),
    encash: Math.min(ENCASH_MAX, Math.max(0, elCredits.length * 5 - sum(ev, 'el'))),
    lapse: Math.max(0, elCredits.length * 5 - sum(ev, 'el') - ENCASH_MAX),
    events: ev.map(e => Object.assign({}, e, { label: lab(e) }))
  };
}

// 2027 policy: full-day leave days (approved + pending) already in a month, and half days used in it
async function _monthUsage2027(email, ym, pattern) {
  const mS = ym + '-01', mE = _monthEndYmd(mS);
  const [{ data: lv }, { data: hol }, { data: att }] = await Promise.all([
    sb.from('leaves').select('leave_type, from_date, to_date, specific_dates, status').eq('employee_email', email)
      .in('status', ['Approved', 'Pending']).not('is_archived', 'is', true).lte('from_date', mE).gte('to_date', mS),
    sb.from('holidays').select('date').gte('date', mS).lte('date', mE),
    sb.from('attendance').select('date').eq('employee_email', email).eq('is_archived', false).eq('status', 'Half Day').gte('date', mS).lte('date', mE)
  ]);
  const holSet = new Set((hol || []).map(h => String(h.date).slice(0, 10)));
  const full = new Set(), half = new Set((att || []).map(r => String(r.date).slice(0, 10)));
  (lv || []).forEach(l => {
    for (let d = _lvDate(l.from_date); _ymd(d) <= String(l.to_date).slice(0, 10); d.setDate(d.getDate() + 1)) {
      const x = _ymd(d);
      if (x < mS || x > mE || _isNonWorkingDay(x, pattern, holSet) || !leaveCoversDate(l, x)) continue;
      if (l.leave_type === 'Half Day') half.add(x); else if (!_isUnpaidLeaveType(l.leave_type)) full.add(x);
    }
  });
  return { full: full.size, half: half.size };
}
// Leave page cards for 2027 onwards (replaces the old 12/yr cards)
function renderLeaveCards2027(s, pending, rejected) {
  const oldGrid = document.getElementById('lv-balance') && document.getElementById('lv-balance').closest('.stat-card') && document.getElementById('lv-balance').closest('.stat-card').parentElement;
  let box = document.getElementById('lv2027');
  if (!box && oldGrid) { box = document.createElement('div'); box.id = 'lv2027'; oldGrid.parentElement.insertBefore(box, oldGrid); }
  if (!box) return;
  if (oldGrid) oldGrid.style.display = 'none';
  const mName = new Date(s.asOf + 'T00:00:00').toLocaleString('en-IN', { month: 'short' });
  const bar = (used, total, col) => `<div style="display:flex;gap:4px;margin:8px 0 6px">${Array.from({ length: total }, (_, i) => `<div style="flex:1;height:6px;border-radius:3px;background:${i < used ? col : '#eef0f4'}"></div>`).join('')}</div>`;
  const card = (icon, col, title, num, sub, extra, foot) => `<div class="panel" style="padding:14px 16px;margin:0">
      <div style="font-size:12px;color:var(--muted);font-weight:600">${icon} ${title}</div>
      <div style="font-size:26px;font-weight:800;color:var(--navy);margin-top:4px">${num}</div>
      <div style="font-size:11.5px;color:var(--muted)">${sub}</div>${extra || ''}
      ${foot ? `<div style="font-size:11.5px;font-weight:600;color:${col};margin-top:${extra ? 0 : 10}px">${foot}</div>` : ''}
    </div>`;
  const pct = s.slYear ? Math.round(s.slCreditedNow / 12 * 100) : 0;
  const elFoot = s.onProbation ? 'Starts after probation'
    : s.nextEl ? `Next +5 on ${fmtDate(s.nextEl.date)}${s.nextEl.usable ? '' : ' (for encashment)'}` : 'All EL for this year credited';
  const elUsedBlocks = s.elCredits.filter(c => c.date <= s.asOf).length;
  const cards = [
    card('🗓️', '#0F6E56', 'SL / CL balance', s.slLeft,
      s.onProbation ? `On probation · leave starts ${fmtDate(s.leaveStart)}` : `${s.slCreditedNow} credited so far · ${s.slYear} in ${s.year}`,
      `<div style="height:6px;background:#eef0f4;border-radius:3px;margin:8px 0 6px"><div style="width:${pct}%;height:6px;background:#1D9E75;border-radius:3px"></div></div>`,
      s.nextSl ? `Next +1 on ${fmtDate(s.nextSl)}` : 'All SL/CL for this year credited'),
    card('✈️', '#185FA5', 'Earned leave (EL)', s.elLeft, '5 after every 4 months of work',
      bar(elUsedBlocks, Math.max(3, s.elCredits.length), '#378ADD'), elFoot),
    card('🕐', '#854F0B', `Half days · ${mName}`, `${s.halfThisMonth} <span style="font-size:13px;color:var(--muted);font-weight:600">of ${FREE_HALF_DAYS_PER_MONTH} free</span>`,
      'From the 3rd: 0.5 day leave', bar(Math.min(s.halfThisMonth, FREE_HALF_DAYS_PER_MONTH), FREE_HALF_DAYS_PER_MONTH, '#EF9F27'),
      s.halfThisMonth >= FREE_HALF_DAYS_PER_MONTH ? 'No free half day left this month' : `${FREE_HALF_DAYS_PER_MONTH - s.halfThisMonth} free half day${FREE_HALF_DAYS_PER_MONTH - s.halfThisMonth > 1 ? 's' : ''} left`),
    s.earlyOk
      ? card('🚪', '#534AB7', 'Early leave', 'From 5 PM', 'Allowed for you, no limit', '', '')
      : card('🚪', '#534AB7', `Early leave · ${mName}`, `${s.earlyThisMonth} <span style="font-size:13px;color:var(--muted);font-weight:600">of ${EARLY_LEAVES_PER_MONTH}</span>`,
        'Last 30 min of the shift · 3rd time = half day', bar(Math.min(s.earlyThisMonth, EARLY_LEAVES_PER_MONTH), EARLY_LEAVES_PER_MONTH, '#7F77DD'),
        s.earlyThisMonth >= EARLY_LEAVES_PER_MONTH ? 'None left this month' : `${EARLY_LEAVES_PER_MONTH - s.earlyThisMonth} left this month`),
    card('📅', 'var(--muted)', 'Taken this year', s.slUsedNow + s.elUsedNow + s.lopNow,
      `${s.slUsedNow} SL/CL · ${s.elUsedNow} EL · ${s.lopNow} loss of pay` + (s.absentNow ? ` · incl. ${s.absentNow} absent` : ''), '',
      `${mName}: ${s.leavesThisMonth} of ${MAX_LEAVES_PER_MONTH} leaves allowed${s.leavesThisMonth > MAX_LEAVES_PER_MONTH ? ' (CEO approval)' : ''}`),
    card('💸', '#A32D2D', 'Loss of pay', s.lopNow, 'Only after SL/CL and EL are used',
      `<div style="display:flex;gap:6px;margin-top:10px;font-size:11px;flex-wrap:wrap"><span class="badge" style="background:#f5f6fa;color:var(--muted)">Pending ${pending}</span><span class="badge" style="background:#f5f6fa;color:var(--muted)">Rejected ${rejected}</span>${s.aheadLop ? `<span class="badge b-red">${s.aheadLop} upcoming LOP</span>` : ''}</div>`, '')
  ].join('');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const cell = (txt, on) => `<div style="border-radius:4px;padding:3px 0;${txt ? (on ? 'background:#9FE1CB;color:#085041;font-weight:700' : 'background:#f5f6fa;color:var(--muted)') : ''}">${txt}</div>`;
  const slRow = months.map((_, i) => { const d = s.year + '-' + String(i + 1).padStart(2, '0') + '-01'; return s.slCredits.includes(d) ? cell('+1', d <= s.asOf) : cell('', false); }).join('');
  const elRow = months.map((_, i) => { const c = s.elCredits.find(x => Number(x.date.slice(5, 7)) === i + 1); return c ? cell(c.usable ? '+5' : '+5*', c.date <= s.asOf) : cell('', false); }).join('');
  box.innerHTML = `<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:12px">${cards}</div>
    <div class="panel" style="padding:12px 16px;margin-bottom:20px">
      <div style="font-size:13px;font-weight:700;color:var(--navy);margin-bottom:8px">Leave credits in ${s.year}</div>
      <div style="display:grid;grid-template-columns:60px repeat(12,minmax(0,1fr));gap:3px;font-size:11px;text-align:center;color:var(--muted)">
        <div></div>${months.map(m => `<div>${m}</div>`).join('')}
        <div style="text-align:left;font-weight:600">SL/CL</div>${slRow}
        <div style="text-align:left;font-weight:600">EL</div>${elRow}
      </div>
      <div style="font-size:11px;color:var(--muted);margin-top:8px">Green = already credited. *EL credited on 31 December goes to the year-end encashment (up to 10 EL) and cannot be taken as leave.</div>
      <div style="font-size:12px;color:var(--navy);margin-top:6px;font-weight:600">Year-end estimate (31 Dec ${s.year}): ${s.encash} EL encashed${s.lapse ? `, ${s.lapse} EL lapse` : ''} — if no more EL is used. SL/CL left on 31 Dec lapses.${s.aheadDays ? ` · Approved leave ahead: ${s.aheadDays} day${s.aheadDays > 1 ? 's' : ''}.` : ''}</div>
    </div>`;
}

async function getYearHalfDayDates(email, joiningDate, pattern, year, beforeDate) {
  if (beforeDate && beforeDate > HALF_DAY_NO_DEDUCT_FROM) beforeDate = HALF_DAY_NO_DEDUCT_FROM;   // later half days don't count
  const starts = [`${year}-01-01`, HALF_DAY_RULE_FROM];
  if (joiningDate) {
    const pe = _lvDate(String(joiningDate).slice(0, 10)); pe.setMonth(pe.getMonth() + 3);
    starts.push(pe.getFullYear() + '-' + String(pe.getMonth() + 1).padStart(2, '0') + '-' + String(pe.getDate()).padStart(2, '0'));
  }
  const from = starts.sort().pop();
  if (!email || !beforeDate || from >= beforeDate) return [];
  const [{ data: att }, { data: lvs }, { data: hol }] = await Promise.all([
    sb.from('attendance').select('date').eq('employee_email', email).eq('is_archived', false).eq('status', 'Half Day')
      .gte('date', from).lt('date', beforeDate),
    sb.from('leaves').select('from_date, to_date, specific_dates').eq('employee_email', email).eq('status', 'Approved')
      .not('is_archived', 'is', true).lte('from_date', beforeDate).gte('to_date', from),
    sb.from('holidays').select('date').gte('date', from).lt('date', beforeDate)
  ]);
  const holSet = new Set((hol || []).map(h => String(h.date).slice(0, 10)));
  return (att || []).map(a => String(a.date).slice(0, 10))
    .filter(ds => !_isNonWorkingDay(ds, pattern || 'sunday_only', holSet))
    .filter(ds => !(lvs || []).some(l => leaveCoversDate(l, ds)))
    .sort();
}
// Absent days during probation (no check-in, no leave applied) — always unpaid, shown in Leave History
async function getYearProbationAbsentDates(email, joiningDate, pattern, year, beforeDate) {
  if (!joiningDate) return [];
  const j = String(joiningDate).slice(0, 10);
  const pe = _lvDate(j); pe.setMonth(pe.getMonth() + 3);
  const probEnd = pe.getFullYear() + '-' + String(pe.getMonth() + 1).padStart(2, '0') + '-' + String(pe.getDate()).padStart(2, '0');
  const upto = beforeDate < probEnd ? beforeDate : probEnd;
  const yStart = `${year}-01-01`;
  if (!email || upto <= yStart) return [];
  const { data: _first } = await sb.from('attendance').select('date')
    .eq('employee_email', email).eq('is_archived', false).order('date', { ascending: true }).limit(1);
  if (!_first || !_first.length) return [];
  const from = [yStart, String(_first[0].date).slice(0, 10), j].sort().pop();
  if (from >= upto) return [];
  const [{ data: att }, { data: lvs }, { data: hol }] = await Promise.all([
    sb.from('attendance').select('date, status').eq('employee_email', email).eq('is_archived', false)
      .gte('date', from).lt('date', upto),
    sb.from('leaves').select('from_date, to_date, specific_dates').eq('employee_email', email).eq('status', 'Approved')
      .not('is_archived', 'is', true).lte('from_date', upto).gte('to_date', from),
    sb.from('holidays').select('date').gte('date', from).lt('date', upto)
  ]);
  const came = new Set((att || []).filter(a => a.status !== 'Absent').map(a => String(a.date).slice(0, 10)));
  const holSet = new Set((hol || []).map(h => String(h.date).slice(0, 10)));
  const out = [];
  for (let d = _lvDate(from); ; d.setDate(d.getDate() + 1)) {
    const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (ds >= upto) break;
    if (_isNonWorkingDay(ds, pattern || 'sunday_only', holSet)) continue;
    if (came.has(ds)) continue;
    if ((lvs || []).some(l => leaveCoversDate(l, ds))) continue;
    out.push(ds);
  }
  return out;
}

async function getYearAbsentDates(email, joiningDate, pattern, year, beforeDate) {
  const yStart = `${year}-01-01`;
  if (!email || !beforeDate || beforeDate <= yStart) return [];
  const { data: _first } = await sb.from('attendance').select('date')
    .eq('employee_email', email).eq('is_archived', false).order('date', { ascending: true }).limit(1);
  if (!_first || !_first.length) return [];
  const starts = [yStart, String(_first[0].date).slice(0, 10)];
  if (joiningDate) {
    const j = String(joiningDate).slice(0, 10);
    starts.push(j);
    const pe = _lvDate(j); pe.setMonth(pe.getMonth() + 3);
    starts.push(pe.getFullYear() + '-' + String(pe.getMonth() + 1).padStart(2, '0') + '-' + String(pe.getDate()).padStart(2, '0'));
  }
  const from = starts.sort().pop();
  if (from >= beforeDate) return [];
  const [{ data: att }, { data: lvs }, { data: hol }] = await Promise.all([
    sb.from('attendance').select('date, status').eq('employee_email', email).eq('is_archived', false)
      .gte('date', from).lt('date', beforeDate),
    sb.from('leaves').select('from_date, to_date, specific_dates').eq('employee_email', email).eq('status', 'Approved')
      .not('is_archived', 'is', true).lte('from_date', beforeDate).gte('to_date', from),
    sb.from('holidays').select('date').gte('date', from).lt('date', beforeDate)
  ]);
  const came = new Set((att || []).filter(a => a.status !== 'Absent').map(a => String(a.date).slice(0, 10)));
  const holSet = new Set((hol || []).map(h => String(h.date).slice(0, 10)));
  const out = [];
  for (let d = _lvDate(from); ; d.setDate(d.getDate() + 1)) {
    const ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (ds >= beforeDate) break;
    if (_isNonWorkingDay(ds, pattern || 'sunday_only', holSet)) continue;
    if (came.has(ds)) continue;
    if ((lvs || []).some(l => leaveCoversDate(l, ds))) continue;
    out.push(ds);
  }
  return out;
}

async function getLeavePaidMap(employeeEmail, year, joiningDate, offPattern) {
  const yStart = `${year}-01-01`, yEnd = `${year}-12-31`;
  const { data: _yrHol } = await sb.from('holidays').select('date').gte('date', yStart).lte('date', yEnd);
  const _yrHolSet = new Set((_yrHol || []).map(h => String(h.date).slice(0,10)));
  const { data: leaveRows } = await sb.from('leaves').select('*')
    .eq('employee_email', employeeEmail).eq('status', 'Approved')
    .lte('from_date', yEnd).gte('to_date', yStart)
    .order('from_date', { ascending: true });

  const ANNUAL_QUOTA = 12;   // Paid leaves per year (annual pool); beyond this = LOP
  let yearUsed = 0;          // paid leave days already used this year
  const paidDates = new Set();
  const paidWeight = {};     // date -> 1 or 0.5 (for quota math)
  const lopDates = new Set();
  const lopReason = {};      // date -> why it is Loss of Pay

  // Probation = first 3 months from joining date. Leaves during probation are ALWAYS unpaid
  // (deducted even if approved) and do NOT consume the annual quota.
  let probationEnd = null;
  if (joiningDate) {
    const j = new Date(joiningDate);
    if (!isNaN(j)) { const p = new Date(j); p.setMonth(p.getMonth() + 3); probationEnd = p.toISOString().split('T')[0]; }
  }

  // Normalize a date string like '8-7-2026' or '08-07-2026' to '2026-07-08'
  const normalizeDate = (s) => {
    const t = (s || '').trim();
    if (!t) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
    const parts = t.split('-');
    if (parts.length === 3) {
      return parts[2] + '-' + parts[1].padStart(2, '0') + '-' + parts[0].padStart(2, '0');
    }
    return null;
  };

  (leaveRows || []).forEach(rec => {
    const type = rec.leave_type;

    // Build the list of leave dates: prefer specific_dates if present, else from_date..to_date
    let days = [];
    if (rec.specific_dates && rec.specific_dates.trim()) {
      days = rec.specific_dates.split(',').map(normalizeDate).filter(Boolean);
    } else {
      let d = new Date(rec.from_date);
      const end = new Date(rec.to_date);
      while (d <= end) { days.push(d.toISOString().split('T')[0]); d.setDate(d.getDate() + 1); }
    }

    const perDay = type === 'Half Day' ? 0.5 : 1;
    days.forEach(ds => {
      // 0) Weekly off / holiday inside a leave range → not a leave day at all
      if (_isNonWorkingDay(ds, offPattern, _yrHolSet)) return;
      // 1) During probation → always unpaid, quota untouched
      if (probationEnd && ds < probationEnd) { lopDates.add(ds); lopReason[ds] = 'Leave during probation (unpaid)'; return; }
      // 2) 'Other' leave type is always unpaid
      if (_isUnpaidLeaveType(type)) { lopDates.add(ds); lopReason[ds] = 'Unpaid leave'; return; }
      // 3) Draw from the annual 12-day pool
      if (yearUsed + perDay <= ANNUAL_QUOTA) { paidDates.add(ds); paidWeight[ds] = (paidWeight[ds] || 0) + perDay; yearUsed += perDay; }
      else { lopDates.add(ds); lopReason[ds] = 'Leave after the 12-day yearly quota was used up'; }
    });
  });

  return { paidDates, lopDates, paidWeight, probationEnd, lopReason };
}
// Payroll for months from Jan 2027 (HR Policy 2027). Same result shape as calculatePayroll.
async function _calcPayroll2027(P) {
  const { emp, employeeEmail, year, month, pattern, basic, hra, special, monthlySalary, daysInMonth, startDate, endDate, attRows } = P;
  const today = _ymd(new Date());
  const _da = _lvDate(endDate); _da.setDate(_da.getDate() + 1);
  let asOf = _ymd(_da) < today ? _ymd(_da) : today;     // month end, or today for the running month
  if (asOf < startDate) asOf = startDate;               // a month that has not started yet
  const s = await leaveSummary2027(employeeEmail, asOf);
  const evBy = {}; s.events.forEach(e => { if (e.date >= startDate && e.date <= endDate) evBy[e.date] = e; });
  const halfSet = new Set(s.halfDates || []);
  const { data: holidayRows } = await sb.from('holidays').select('*').gte('date', startDate).lte('date', endDate);
  const holidaySet = new Set((holidayRows || []).map(h => String(h.date).slice(0, 10)));
  const holidayNameByDate = {};
  (holidayRows || []).forEach(h => { holidayNameByDate[String(h.date).slice(0, 10)] = h.title || h.name || 'Holiday'; });
  const attByDate = {}; (attRows || []).forEach(r => { attByDate[String(r.date).slice(0, 10)] = r; });
  const why = e => e.prob ? (e.kind === 'absent' ? 'Absent during probation (unpaid)' : e.kind === 'half' ? 'Half day during probation (0.5 day unpaid)' : 'Leave during probation (unpaid)')
    : e.kind === 'unpaid' ? 'Unpaid leave'
    : e.kind === 'absent' ? 'Absent (no check-in, no leave applied) and leave balance (SL/CL + EL) used up'
    : e.kind === 'half' ? 'Half day beyond the 2 free half days, and leave balance used up (0.5 day unpaid)'
    : 'Leave beyond the leave balance (SL/CL + EL)';
  let payableDays = 0, lopDays = 0, weeklyOffDays = 0, presentDays = 0, halfDays = 0, leaveDaysCount = 0, holidayDays = 0, halfFromQuota = 0;
  const lopDatesList = [], leaveDatesList = [], halfDatesList = [], holidayDatesList = [], lopDetails = [];
  const pad = n => String(n).padStart(2, '0');
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${year}-${pad(month)}-${pad(d)}`;
    const att = attByDate[ds], ev = evBy[ds];
    if (isWeeklyOff(new Date(year, month - 1, d), pattern) || att?.status === 'Week Off') { weeklyOffDays++; payableDays++; continue; }
    if (holidaySet.has(ds)) { holidayDays++; payableDays++; holidayDatesList.push(ds); continue; }
    if (ev && ev.kind !== 'half') {                       // full-day leave or absent day
      if (ev.lop) { lopDays += ev.lop; lopDatesList.push(ds); lopDetails.push({ date: ds, reason: why(ev) }); }
      if (ev.lop < ev.amt) { leaveDaysCount++; leaveDatesList.push(ds); }
      payableDays += 1 - ev.lop; continue;
    }
    if (att?.status === 'Half Day' || halfSet.has(ds)) {
      halfDays++; halfDatesList.push(ds);
      const lop = ev ? ev.lop : 0;
      if (ev && !lop) halfFromQuota++;
      if (lop) { lopDays += lop; lopDatesList.push(ds); lopDetails.push({ date: ds, reason: why(ev) }); }
      payableDays += 1 - lop; continue;
    }
    if (att && att.status !== 'Absent') { presentDays++; payableDays++; continue; }
    if (ds >= asOf) { payableDays++; continue; }          // day not reached yet
    lopDays++; lopDatesList.push(ds); lopDetails.push({ date: ds, reason: 'Absent (no check-in, no leave applied)' });
  }
  const perDayRate = monthlySalary / daysInMonth;
  const lopAmount = Math.round(perDayRate * lopDays);
  const ratio = monthlySalary > 0 ? payableDays / daysInMonth : 0;
  const basicPaid = Math.round(basic * ratio), hraPaid = Math.round(hra * ratio), specialPaid = Math.round(special * ratio);
  return {
    employee: emp, email: employeeEmail, year, month, daysInMonth,
    weeklyOffDays, weeklyOffPattern: pattern, presentDays, halfDays, leaveDaysCount, lopDays, lopDatesList, lopDetails, leaveDatesList, halfDatesList, halfFromQuota, holidayDays, holidayDatesList, holidayNameByDate,
    payableDays, perDayRate, basic, hra, special, monthlySalary,
    probationEnd: emp.joining_date ? _addMonthsYmd(String(emp.joining_date).slice(0, 10), 3) : null,
    leaveQuota: s.slCreditedNow + s.elCreditedNow, leaveBalance: s.slLeft + s.elLeft,   // SL/CL + EL credited so far, and left
    slLeft: s.slLeft, elLeft: s.elLeft, policy2027: true,
    basicPaid, hraPaid, specialPaid, netSalary: basicPaid + hraPaid + specialPaid, lopAmount
  };
}
// ── Core payroll calculator ──
async function calculatePayroll(employeeEmail, year, month) {
  const { data: emp } = await sb.from('employees').select(EMP_COLS).eq('email', employeeEmail).single();
  if (!emp) return null;

  const pattern = emp.weekly_off_pattern || 'sunday_only';
  const _sal = ((await fetchSalaryMap()) || {})[emp.id] || {};
  const basic = Number(_sal.basic_salary) || 0;
  const hra = Number(_sal.hra) || 0;
  const special = Number(_sal.special_allowance) || 0;
  const monthlySalary = basic + hra + special;
  const daysInMonth = new Date(year, month, 0).getDate();
  const pad = n => String(n).padStart(2, '0');
  const startDate = `${year}-${pad(month)}-01`;
  const endDate = `${year}-${pad(month)}-${pad(daysInMonth)}`;

  const { data: attRows } = await sb.from('attendance').select('*')
    .eq('employee_email', employeeEmail).eq('is_archived', false).gte('date', startDate).lte('date', endDate);
  if (startDate >= POLICY_2027_FROM)   // HR Policy 2027: SL/CL, EL and free half days
    return await _calcPayroll2027({ emp, employeeEmail, year, month, pattern, basic, hra, special, monthlySalary, daysInMonth, startDate, endDate, attRows });
const { paidDates, lopDates: quotaExceedDates, paidWeight, probationEnd: _probEndPay, lopReason: _lopReason } = await getLeavePaidMap(employeeEmail, year, emp.joining_date, emp.weekly_off_pattern || 'sunday_only');
  // Absent days are adjusted against the remaining annual quota (after approved leaves up to this month's end).
  // Probation-period absents stay LOP.
  const _paidUsedThruMonth = Object.entries(paidWeight || {}).filter(([ds]) => ds <= endDate).reduce((s, [, w]) => s + w, 0);
  const _priorAbsPay = (await getYearAbsentDates(employeeEmail, emp.joining_date, pattern, year, startDate)).length;
  const _priorHalfPay = (await getYearHalfDayDates(employeeEmail, emp.joining_date, pattern, year, startDate)).length * 0.5;
  let _absentQuotaLeft = Math.max(0, 12 - _paidUsedThruMonth - _priorAbsPay - _priorHalfPay);

  // Holidays are PAID (no deduction) — like weekly offs
  const { data: holidayRows } = await sb.from('holidays').select('*').gte('date', startDate).lte('date', endDate);
  const holidaySet = new Set((holidayRows || []).map(h => h.date));
  const holidayNameByDate = {};
  (holidayRows || []).forEach(h => { holidayNameByDate[String(h.date).slice(0, 10)] = h.title || h.name || 'Holiday'; });

  const attByDate = {};
  (attRows || []).forEach(r => { attByDate[r.date] = r; });
  let payableDays = 0, lopDays = 0, weeklyOffDays = 0, presentDays = 0, halfDays = 0, leaveDaysCount = 0, holidayDays = 0;
  const lopDatesList = [], leaveDatesList = [], halfDatesList = [], holidayDatesList = [];
  const lopDetails = [];   // [{ date, reason }]
  let halfFromQuota = 0;   // attendance half days taken from the leave quota (0.5 each)

  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, month - 1, d);
    const dateStr = `${year}-${pad(month)}-${pad(d)}`;

    if (isWeeklyOff(dt, pattern) || attByDate[dateStr]?.status === 'Week Off') { weeklyOffDays++; payableDays++; continue; }   // 'Week Off' entry = one-day week off
    if (holidaySet.has(dateStr)) { holidayDays++; payableDays++; holidayDatesList.push(dateStr); continue; }

    const att = attByDate[dateStr];
    if (att?.status === 'Present') { presentDays++; payableDays++; }
else if (att?.status === 'Half Day') {
      halfDays++; halfDatesList.push(dateStr);
      if (dateStr < HALF_DAY_RULE_FROM || dateStr >= HALF_DAY_NO_DEDUCT_FROM || paidDates.has(dateStr)) { payableDays += 1; }          // old rule / half-day leave already applied
      else if (_probEndPay && dateStr < _probEndPay) { payableDays += 0.5; lopDays += 0.5; lopDatesList.push(dateStr); lopDetails.push({ date: dateStr, reason: 'Half day during probation (0.5 day unpaid)' }); }
      else if (_absentQuotaLeft >= 0.5) { _absentQuotaLeft -= 0.5; halfFromQuota++; payableDays += 1; }
      else { payableDays += 0.5; lopDays += 0.5; lopDatesList.push(dateStr); lopDetails.push({ date: dateStr, reason: 'Half day and leave balance used up (0.5 day unpaid)' }); }
    }
else if (paidDates.has(dateStr)) { leaveDaysCount++; payableDays++; leaveDatesList.push(dateStr); }
    else if (quotaExceedDates.has(dateStr)) { lopDays++; lopDatesList.push(dateStr); lopDetails.push({ date: dateStr, reason: (_lopReason && _lopReason[dateStr]) || 'Unpaid leave' }); }
    else if (_absentQuotaLeft >= 1 && !(_probEndPay && dateStr < _probEndPay)) { _absentQuotaLeft -= 1; leaveDaysCount++; payableDays++; leaveDatesList.push(dateStr); }
    else {
      lopDays++; lopDatesList.push(dateStr);
      const _why = (_probEndPay && dateStr < _probEndPay)
        ? 'Absent (no check-in, no leave applied) during probation'
        : 'Absent (no check-in, no leave applied) and leave balance used up';
      lopDetails.push({ date: dateStr, reason: att?.status === 'Absent' ? _why.replace('no check-in', 'marked absent') : _why });
    }
  }

  const perDayRate = monthlySalary / daysInMonth;
  const lopAmount = Math.round(perDayRate * lopDays);
  const ratio = monthlySalary > 0 ? payableDays / daysInMonth : 0;
  const basicPaid = Math.round(basic * ratio);
  const hraPaid = Math.round(hra * ratio);
  const specialPaid = Math.round(special * ratio);
  const netSalary = basicPaid + hraPaid + specialPaid;

  return {
    employee: emp, email: employeeEmail, year, month, daysInMonth,
    weeklyOffDays, weeklyOffPattern: pattern, presentDays, halfDays, leaveDaysCount, lopDays, lopDatesList, lopDetails, leaveDatesList, halfDatesList, halfFromQuota, holidayDays, holidayDatesList, holidayNameByDate,
    payableDays, perDayRate, basic, hra, special, monthlySalary, probationEnd: _probEndPay || null,
    leaveQuota: 12, leaveBalance: Math.max(0, _absentQuotaLeft),   // 12-day yearly pool left at month end (after leaves + adjusted absents)
    basicPaid, hraPaid, specialPaid, netSalary, lopAmount
  };
}

// ── Salary Slips page UI ──
async function loadSalarySlips() {
  const el = document.getElementById('view-salarySlips');
  const { data: empsAll } = await sb.from('employees').select(EMP_COLS).eq('is_active', true).neq('role', 'ceo').order('name');
  const SLIP_EXCLUDE = ['neha@sayashvastu.com'];   // no salary slip for these
  const emps = (empsAll || []).filter(e => !SLIP_EXCLUDE.includes(String(e.email || '').toLowerCase()));
  const now = new Date();
  el.innerHTML = `
    <div class="page-header"><h2>💰 Salary Slips</h2><p>Generate and download monthly salary slips</p></div>
    <div class="panel" style="margin-bottom:20px">
      <div class="panel-body" style="display:grid;grid-template-columns:2fr 1fr auto;gap:14px;align-items:end">
        <div class="field"><label>Employee</label>
          <select id="ss-employee">
            <option value="">Select Employee</option>
            ${(emps||[]).map(e => `<option value="${esc(e.email)}">${esc(e.name)} (${esc(e.employee_code)})</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Month</label>
          <input type="month" id="ss-month" value="${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}">
        </div>
        <button class="btn btn-gold" onclick="generateSalarySlip()">🧮 Calculate</button>
      </div>
    </div>
    <div id="salarySlipResult"></div>
    <div class="panel" style="margin-top:20px">
      <div class="panel-head" style="flex-wrap:wrap;gap:8px">
        <div class="panel-title">👥 All Employees — Monthly Payroll</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-gold" id="ssAllBtn" onclick="calculateAllPayroll()">🧮 Calculate All</button>
          <button class="btn btn-outline" id="ssXlsBtn" onclick="exportPayrollExcel()">📥 Export Excel</button>
          <button class="btn btn-outline" id="ssPdfAllBtn" onclick="downloadAllSlips()">📄 Download All Slips</button>
        </div>
      </div>
      <div class="panel-body" id="ssAllResult"><div style="color:var(--muted);font-size:13px">Pick the month above, then click <b>Calculate All</b> to see the table, or <b>Export Excel</b> to download it straight away.</div></div>
    </div>
  `;
  window._ssEmps = emps;
}

// ── Bulk payroll: all employees for one month ──
async function calculateAllPayroll() {
  const monthVal = document.getElementById('ss-month').value;
  if (!monthVal) { showToast('⚠️ Select a month', 'warn'); return; }
  const [year, month] = monthVal.split('-').map(Number);
  const emps = window._ssEmps || [];
  const out = document.getElementById('ssAllResult'), btn = document.getElementById('ssAllBtn');
  btn.disabled = true;
  const rows = [];
  for (let i = 0; i < emps.length; i++) {
    out.innerHTML = `<div style="text-align:center;padding:24px;color:var(--muted)">⏳ Calculating ${i + 1} of ${emps.length} — ${esc(emps[i].name)}…</div>`;
    try { const r = await calculatePayroll(emps[i].email, year, month); if (r) rows.push(r); }
    catch (e) { console.error('Payroll failed for', emps[i].email, e); }
  }
  btn.disabled = false;
  window._payrollAll = { year, month, rows };
  const monthName = new Date(year, month - 1, 1).toLocaleString('en', { month: 'long' });
  const inr = n => '₹' + Math.round(n || 0).toLocaleString('en-IN');
  const tot = rows.reduce((t, r) => ({ gross: t.gross + r.monthlySalary, lop: t.lop + r.lopAmount, net: t.net + r.netSalary }), { gross: 0, lop: 0, net: 0 });
  const missing = emps.length - rows.length;
  out.innerHTML = `
    <div style="font-size:13px;color:var(--muted);margin-bottom:10px">${monthName} ${year} · ${rows.length} employees${missing ? ` · <span style="color:var(--red)">${missing} could not be calculated</span>` : ''}</div>
    <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12.5px">
      <thead><tr style="background:var(--bg);text-align:left">
        ${['Code','Employee','Payable Days','Present','Half Days','Paid Leave','LOP Days','Basic Salary','LOP Deduction','Salary After Deduction',''].map(h => `<th style="padding:9px 10px;font-size:10.5px;text-transform:uppercase;color:var(--muted);white-space:nowrap">${h}</th>`).join('')}
      </tr></thead>
      <tbody>${rows.map((r, i) => `<tr style="border-top:1px solid var(--border)">
        <td style="padding:9px 10px">${esc(r.employee.employee_code || '')}</td>
        <td style="padding:9px 10px;font-weight:600;color:var(--navy)">${esc(r.employee.name)}</td>
        <td style="padding:9px 10px">${r.payableDays} / ${r.daysInMonth}</td>
        <td style="padding:9px 10px">${r.presentDays}</td>
        <td style="padding:9px 10px">${r.halfDays}</td>
        <td style="padding:9px 10px">${r.leaveDaysCount}</td>
        <td style="padding:9px 10px;${r.lopDays > 0 ? 'color:var(--red);font-weight:700' : ''}">${r.lopDays}</td>
        <td style="padding:9px 10px">${inr(r.monthlySalary)}</td>
        <td style="padding:9px 10px;${r.lopAmount > 0 ? 'color:var(--red)' : ''}">${r.lopAmount > 0 ? '− ' + inr(r.lopAmount) : '—'}</td>
        <td style="padding:9px 10px;font-weight:700;color:var(--green)">${inr(r.netSalary)}</td>
        <td style="padding:9px 10px;white-space:nowrap"><button class="btn btn-outline btn-sm" onclick="openSlipFromAll(${i})">View</button></td>
      </tr>`).join('')}</tbody>
      <tfoot><tr style="border-top:2px solid var(--navy);font-weight:800">
        <td style="padding:10px" colspan="7">Total</td>
        <td style="padding:10px">${inr(tot.gross)}</td>
        <td style="padding:10px;color:var(--red)">${tot.lop > 0 ? '− ' + inr(tot.lop) : '—'}</td>
        <td style="padding:10px;color:var(--green)">${inr(tot.net)}</td><td></td>
      </tr></tfoot>
    </table></div>`;
}

// Use the table already calculated for the selected month, otherwise calculate it now
async function _ensurePayrollForMonth() {
  const monthVal = document.getElementById('ss-month').value;
  if (!monthVal) { showToast('⚠️ Select a month', 'warn'); return null; }
  const [year, month] = monthVal.split('-').map(Number);
  const P = window._payrollAll;
  if (!P || P.year !== year || P.month !== month || !P.rows.length) await calculateAllPayroll();
  const Q = window._payrollAll;
  return (Q && Q.year === year && Q.month === month && Q.rows.length) ? Q : null;
}

function openSlipFromAll(i) {
  const r = (window._payrollAll || {}).rows?.[i]; if (!r) return;
  document.getElementById('ss-employee').value = r.email;
  generateSalarySlip();
  document.getElementById('salarySlipResult').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function _loadExcelLib() {
  if (window.ExcelJS) return Promise.resolve(true);
  return new Promise(res => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
    s.onload = () => res(true); s.onerror = () => res(false);
    document.head.appendChild(s);
  });
}

async function exportPayrollExcel() {
  const xb = document.getElementById('ssXlsBtn'); if (xb) xb.disabled = true;
  const P = await _ensurePayrollForMonth();
  if (xb) xb.disabled = false;
  if (!P) { showToast('⚠️ No payroll data for this month', 'warn'); return; }
  const monthName = new Date(P.year, P.month - 1, 1).toLocaleString('en', { month: 'long' });
  const fmtD = d => new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  // Short, clear reason for each unpaid (LOP) day
  const why = t => {
    t = String(t || '');
    const prob = /probation/i.test(t), quota = /quota|balance/i.test(t);
    const kind = /half day/i.test(t) ? 'Half day' : /absent/i.test(t) ? 'Absent' : /unpaid leave/i.test(t) && !prob ? 'Unpaid leave' : 'Leave';
    return kind + (prob ? ' (in probation)' : quota ? ' (no leave balance)' : '');
  };
  const dayW = x => /half day/i.test(x.reason) ? 0.5 : 1;
  const rows = P.rows.map((r, i) => {
    const det = r.lopDetails || [];
    const monthEnd = `${P.year}-${String(P.month).padStart(2, '0')}-${String(r.daysInMonth).padStart(2, '0')}`;
    const inProb = r.probationEnd && r.probationEnd > monthEnd;
    const bal = Math.round((r.leaveBalance ?? 0) * 10) / 10;
    return [
      i + 1, r.employee.employee_code || '', r.employee.name,
      r.daysInMonth, r.presentDays, r.halfDays, r.leaveDaysCount,
      det.filter(x => /probation/i.test(x.reason)).reduce((t, x) => t + dayW(x), 0),
      r.lopDays, r.payableDays,
      inProb ? 'Probation' : Math.round((r.leaveQuota - bal) * 10) / 10,
      inProb ? 'Probation' : bal,
      r.monthlySalary, r.lopAmount, r.netSalary,
      (r.leaveDatesList || []).map(fmtD).join(', ') || '—',
      det.map(x => fmtD(x.date) + ' – ' + why(x.reason)).join('\n') || '—'
    ];
  });
  const headers = ['S.No', 'Employee Code', 'Employee Name', 'Total Days', 'Present', 'Half Days', 'Paid Leave',
    'LOP in Probation', 'Total LOP Days', 'Payable Days', (P.year >= 2027 ? `Leave Used (${P.year}, SL/CL + EL)` : `Leave Used (${P.year}, of 12)`), 'Leave Balance', 'Basic Salary', 'LOP Deduction', 'Salary After Deduction',
    'Paid Leave Dates', 'LOP Dates & Reason'];
  const file = `SayashVastu_Payroll_${monthName}_${P.year}`;

  if (!(await _loadExcelLib())) {   // fallback: plain CSV (opens in Excel)
    const csv = [headers].concat(rows).map(r => r.map(v => '"' + String(v ?? '').replace(/"/g, '""').replace(/\n/g, '; ') + '"').join(',')).join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = file + '.csv'; a.click();
    showToast('✅ Payroll exported (CSV)'); return;
  }

  const NAVY = 'FF162C4A', GOLD = 'FFB48C1E', LIGHT = 'FFF5F7FB', BORDER = 'FFD6DEEB';
  const INR = '[>=10000000]₹##\\,##\\,##\\,##0;[>=100000]₹##\\,##\\,##0;₹##,##0';
  const thin = { style: 'thin', color: { argb: BORDER } };
  const box = { top: thin, left: thin, bottom: thin, right: thin };
  const wb = new ExcelJS.Workbook(); wb.creator = 'Sayash Vastu';
  const ws = wb.addWorksheet('Payroll ' + monthName.slice(0, 3) + ' ' + P.year, {
    views: [{ state: 'frozen', ySplit: 5, xSplit: 3 }],
    pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: .3, right: .3, top: .5, bottom: .5, header: .2, footer: .2 } }
  });
  ws.columns = [6, 13, 22, 9, 9, 9, 9, 11, 10, 10, 12, 10, 14, 13, 15, 26, 40].map(w => ({ width: w }));
  const last = headers.length;

  // Title block
  ws.mergeCells(1, 1, 1, last); ws.getCell(1, 1).value = 'SAYASH VASTU';
  ws.getCell(1, 1).font = { bold: true, size: 16, color: { argb: NAVY } };
  ws.mergeCells(2, 1, 2, last); ws.getCell(2, 1).value = `Monthly Payroll Summary — ${monthName} ${P.year}`;
  ws.getCell(2, 1).font = { bold: true, size: 12, color: { argb: GOLD } };
  ws.mergeCells(3, 1, 3, last);
  ws.getCell(3, 1).value = `${P.rows.length} employees  ·  Generated on ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`;
  ws.getCell(3, 1).font = { italic: true, size: 10, color: { argb: 'FF6E7684' } };
  ws.getRow(1).height = 24; ws.getRow(2).height = 18;

  // Header row
  const hr = ws.getRow(5); hr.values = headers; hr.height = 32;
  hr.eachCell(c => {
    c.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 10 };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
    c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    c.border = box;
  });

  // Data rows
  rows.forEach((vals, i) => {
    const row = ws.getRow(6 + i); row.values = vals;
    row.eachCell({ includeEmpty: true }, (c, col) => {
      c.border = box; c.font = { size: 10 };
      c.alignment = { vertical: 'top', horizontal: col <= 1 || (col >= 4 && col <= 12) ? 'center' : 'left', wrapText: col >= 16 };
      if (col >= 13 && col <= 15) { c.numFmt = INR; c.alignment = { vertical: 'top', horizontal: 'right' }; }
      if (i % 2 === 1) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: LIGHT } };
    });
    row.getCell(3).font = { size: 10, bold: true, color: { argb: NAVY } };
    if (vals[8] > 0) { row.getCell(9).font = { size: 10, bold: true, color: { argb: 'FFB22A2A' } }; row.getCell(14).font = { size: 10, color: { argb: 'FFB22A2A' } }; }
    row.getCell(12).font = { size: 10, bold: true, color: { argb: vals[11] === 0 ? 'FFB22A2A' : 'FF162C4A' } };
    row.getCell(15).font = { size: 10, bold: true, color: { argb: 'FF147846' } };
  });

  // Total row
  const tr = ws.getRow(6 + rows.length);
  const sum = k => rows.reduce((t, r) => t + (Number(r[k]) || 0), 0);
  tr.values = ['', '', 'TOTAL', '', '', '', '', sum(7), sum(8), '', '', '', sum(12), sum(13), sum(14), '', ''];
  tr.eachCell({ includeEmpty: true }, (c, col) => {
    c.font = { bold: true, size: 10, color: { argb: NAVY } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFBF3DC' } };
    c.border = { top: { style: 'medium', color: { argb: NAVY } }, bottom: { style: 'medium', color: { argb: NAVY } }, left: thin, right: thin };
    c.alignment = { horizontal: col >= 13 && col <= 15 ? 'right' : 'center', vertical: 'middle' };
    if (col >= 13 && col <= 15) c.numFmt = INR;
  });
  tr.height = 20;

  // Notes
  const n = 8 + rows.length;
  ws.mergeCells(n, 1, n, last);
  ws.getCell(n, 1).value = 'LOP = Loss of Pay.  Payable Days = Total Days − LOP Days.  Salary After Deduction = Basic Salary × Payable Days ÷ Total Days.  Weekly offs and holidays are paid.  ' + (P.year >= 2027 ? 'Leave Balance = SL/CL + EL left at the end of this month, as per HR Policy 2027 (leave, absent days and extra half days are taken from SL/CL first, then EL).' : 'Leave Balance = days left from the 12-day yearly leave quota at the end of this month (paid leaves and absent days adjusted against it).');
  ws.getCell(n, 1).font = { italic: true, size: 9, color: { argb: 'FF6E7684' } };

  const buf = await wb.xlsx.writeBuffer();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  a.download = file + '.xlsx'; a.click();
  showToast('✅ Payroll exported');
}

async function downloadAllSlips() {
  const btn = document.getElementById('ssPdfAllBtn'); btn.disabled = true;
  const P = await _ensurePayrollForMonth();
  if (!P) { btn.disabled = false; showToast('⚠️ No payroll data for this month', 'warn'); return; }
  const keep = window._currentSalarySlip;
  showToast('📄 Downloading ' + P.rows.length + ' slips — if Chrome asks, click "Allow" for multiple downloads');
  for (let i = 0; i < P.rows.length; i++) {
    btn.textContent = `📄 ${i + 1} / ${P.rows.length}…`;
    window._currentSalarySlip = P.rows[i];
    try { await exportSalarySlipPDF(); } catch (e) { console.error(e); }
    await new Promise(r => setTimeout(r, 600));
  }
  window._currentSalarySlip = keep;
  btn.textContent = '📄 Download All Slips'; btn.disabled = false;
}

async function generateSalarySlip() {
  const email = document.getElementById('ss-employee').value;
  const monthVal = document.getElementById('ss-month').value;
  if (!email || !monthVal) { showToast('⚠️ Select an employee and month', 'warn'); return; }
  const [year, month] = monthVal.split('-').map(Number);

  const resultEl = document.getElementById('salarySlipResult');
  resultEl.innerHTML = '<div style="text-align:center;padding:30px;color:var(--muted)">⏳ Calculating...</div>';

  const r = await calculatePayroll(email, year, month);
  if (!r) { resultEl.innerHTML = '<div style="text-align:center;padding:30px;color:var(--red)">❌ Employee not found</div>'; return; }

  window._currentSalarySlip = r;
  const monthName = new Date(year, month-1, 1).toLocaleString('en', {month:'long'});

  resultEl.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <div class="panel-title">🧾 ${esc(r.employee.name)} — ${monthName} ${year}</div>
        <button class="btn btn-gold" onclick="exportSalarySlipPDF()">📄 Download PDF Slip</button>
      </div>
      <div class="panel-body">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:20px">
          <div style="background:var(--bg);border-radius:8px;padding:14px;text-align:center;border-top:3px solid var(--navy)">
            <div style="font-size:20px;font-weight:800;color:var(--navy)">${r.daysInMonth}</div>
            <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-top:4px">Total Days</div>
          </div>
          <div style="background:var(--green-bg);border-radius:8px;padding:14px;text-align:center;border-top:3px solid var(--green)">
            <div style="font-size:20px;font-weight:800;color:var(--green)">${r.payableDays}</div>
            <div style="font-size:10px;color:var(--green);font-weight:700;text-transform:uppercase;margin-top:4px">Payable Days</div>
          </div>
          <div style="background:var(--red-bg);border-radius:8px;padding:14px;text-align:center;border-top:3px solid var(--red)">
            <div style="font-size:20px;font-weight:800;color:var(--red)">${r.lopDays}</div>
            <div style="font-size:10px;color:var(--red);font-weight:700;text-transform:uppercase;margin-top:4px">LOP Days</div>
          </div>
          <div style="background:var(--amber-bg);border-radius:8px;padding:14px;text-align:center;border-top:3px solid var(--amber)">
            <div style="font-size:20px;font-weight:800;color:var(--amber)">${r.halfDays}</div>
            <div style="font-size:10px;color:var(--amber);font-weight:700;text-transform:uppercase;margin-top:4px">Half Days</div>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px">
          <div>
            <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:10px">Earnings (Prorated)</div>
            <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f6fa"><span>Basic Salary</span><strong>₹${r.basicPaid.toLocaleString('en-IN')}</strong></div>
            <div style="display:flex;justify-content:space-between;padding:10px 0;font-size:16px;font-weight:800;color:var(--green)"><span>Net Payable</span><span>₹${r.netSalary.toLocaleString('en-IN')}</span></div>
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:10px">Deduction Summary</div>
            <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f6fa"><span>Gross Monthly Salary</span><strong>₹${r.monthlySalary.toLocaleString('en-IN')}</strong></div>
            <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f6fa;color:var(--red)"><span>LOP Deduction (${r.lopDays} days)</span><strong>- ₹${r.lopAmount.toLocaleString('en-IN')}</strong></div>
            ${r.lopDays > 0 ? `<div style="padding:6px 10px 8px;margin:4px 0 8px;font-size:11.5px;background:#fdf0ee;border:1px solid #f3c9c3;border-radius:7px;color:#5b2a24">
              <div style="font-weight:700;margin-bottom:4px">How this is calculated</div>
              <div>Per-day salary = ₹${r.monthlySalary.toLocaleString('en-IN')} ÷ ${r.daysInMonth} days = <b>₹${Math.round(r.perDayRate).toLocaleString('en-IN')}</b></div>
              <div>Deduction = ₹${Math.round(r.perDayRate).toLocaleString('en-IN')} × ${r.lopDays} LOP ${r.lopDays === 1 ? 'day' : 'days'} = <b>₹${r.lopAmount.toLocaleString('en-IN')}</b></div>
              <div style="font-weight:700;margin:6px 0 2px">LOP days &amp; reason</div>
              ${(r.lopDetails || []).map(x => `<div>• ${new Date(x.date).toLocaleDateString('en-IN',{day:'numeric',month:'short'})} — ${x.reason}</div>`).join('')}
            </div>` : ''}
            ${r.halfDatesList && r.halfDatesList.length ? `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f6fa"><span>Half Days (${r.halfDatesList.length})</span><strong style="color:var(--green)">${r.halfFromQuota ? (r.halfFromQuota * 0.5) + ' day from leave balance' : 'No deduction'}</strong></div><div style="padding:2px 0 8px;font-size:12px;font-weight:600;color:#4b5563">📅 Half days: ${r.halfDatesList.map(d=>new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short'})).join(', ')}</div>` : ''}
            ${r.leaveDatesList && r.leaveDatesList.length ? `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f6fa"><span>Paid Leave (${r.leaveDatesList.length} ${r.leaveDatesList.length===1?'day':'days'})</span><strong style="color:var(--green)">No deduction</strong></div><div style="padding:2px 0 8px;font-size:12px;font-weight:600;color:#4b5563">📅 Leave days: ${r.leaveDatesList.map(d=>new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short'})).join(', ')}</div>` : ''}
            ${r.weeklyOffDays ? `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f6fa"><span>Weekly Off (${r.weeklyOffDays} ${r.weeklyOffDays===1?'day':'days'})</span><strong style="color:var(--green)">No deduction</strong></div><div style="padding:2px 0 8px;font-size:12px;font-weight:600;color:#4b5563">${r.weeklyOffPattern === 'sat_sun_both' ? 'Every Saturday & Sunday' : r.weeklyOffPattern === 'alternate_saturday' ? 'Every Sunday + 2nd & 4th Saturday' : 'Every Sunday'}</div>` : ''}
            ${r.holidayDatesList && r.holidayDatesList.length ? `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f6fa"><span>Holidays (${r.holidayDatesList.length} ${r.holidayDatesList.length===1?'day':'days'})</span><strong style="color:var(--green)">No deduction</strong></div><div style="padding:2px 0 8px;font-size:12px;font-weight:600;color:#4b5563">${r.holidayDatesList.map(d=>`<div>${new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short'})} — ${esc((r.holidayNameByDate || {})[String(d).slice(0,10)] || 'Holiday')}</div>`).join('')}</div>` : ''}
          </div>
        </div>
      </div>
    </div>
  `;
}

// ── PDF Salary Slip ──
function numberToWords(num) {
  num = Math.round(num);
  if (num === 0) return 'Zero';
  const a = ['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b = ['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  function two(n){ if(n<20) return a[n]; return b[Math.floor(n/10)] + (n%10 ? ' '+a[n%10] : ''); }
  function three(n){ if(n<100) return two(n); return a[Math.floor(n/100)] + ' Hundred' + (n%100 ? ' '+two(n%100) : ''); }
  let crore = Math.floor(num/10000000); num %= 10000000;
  let lakh = Math.floor(num/100000); num %= 100000;
  let thousand = Math.floor(num/1000); num %= 1000;
  let rest = num;
  let str = '';
  if (crore) str += three(crore) + ' Crore ';
  if (lakh) str += three(lakh) + ' Lakh ';
  if (thousand) str += three(thousand) + ' Thousand ';
  if (rest) str += three(rest);
  return str.trim();
}

async function exportSalarySlipPDF() {
  const r = window._currentSalarySlip;
  if (!r) { showToast('⚠️ Calculate the slip first', 'warn'); return; }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210, H = 297;
  const NAVY = [22,44,74]; const ORANGE = [232,101,26]; const GOLD = [180,140,30];
  const DARK = [30,30,30]; const MUTED = [110,118,132]; const BORDER = [214,222,235];
  const LIGHT = [247,249,252]; const GREEN = [20,120,70]; const GREEN_BG = [231,246,238];
  const RED = [178,42,42]; const WHITE = [255,255,255];

  const setFill = c => doc.setFillColor(c[0],c[1],c[2]);
  const setStroke = c => doc.setDrawColor(c[0],c[1],c[2]);
  const setFont = c => doc.setTextColor(c[0],c[1],c[2]);

  // ---- Watermark ----
  try {
    doc.saveGraphicsState();
    doc.setGState(new doc.GState({ opacity: 0.045 }));
    doc.setFontSize(48); doc.setFont('helvetica','bold'); setFont(NAVY);
    doc.text('SAYASH VASTU', 105, 160, { angle: 45, align: 'center' });
    doc.restoreGraphicsState();
  } catch(e) {}

  // ---- Header ----
  setFill(WHITE); doc.rect(0,0,W,32,'F');
  try {
    const logoUrl = 'https://rgoujuvdqqddqeqnryfg.supabase.co/storage/v1/object/public/Task-Files/Sayash%20logo.png';
    const logoRes = await fetch(logoUrl);
    if (logoRes.ok) {
      const logoBlob = await logoRes.blob();
      const logoBase64 = await new Promise(res => { const rd = new FileReader(); rd.onload = () => res(rd.result); rd.readAsDataURL(logoBlob); });
      doc.addImage(logoBase64, 'PNG', 12, 5, 26, 22);
    }
  } catch(e) {}

  doc.setFontSize(15); doc.setFont('helvetica','bold'); setFont(ORANGE);
  doc.text('SAYASH VASTU', 44, 13);
  doc.setFontSize(8); doc.setFont('helvetica','normal'); setFont(MUTED);
  doc.text('Vastu Shastra Consultancy Services', 44, 18.5);
doc.text('Netaji Subhash Place, New Delhi', 44, 23);
  
  doc.setFontSize(7.5); doc.setFont('helvetica','bold'); setFont(MUTED);
  doc.text('CONFIDENTIAL', W-12, 10, { align: 'right' });
  doc.setFontSize(7); doc.setFont('helvetica','normal');
  doc.text('Generated: ' + new Date().toLocaleDateString('en-IN'), W-12, 14.5, { align: 'right' });

  setFill(ORANGE); doc.rect(0,32,W,1.2,'F');
  setFill(NAVY); doc.rect(0,33.2,W,0.6,'F');

  // ---- Title band ----
  let y = 33.2 + 0.6;
  setFill(NAVY); doc.rect(0,y,W,12,'F');
  doc.setFontSize(13); doc.setFont('helvetica','bold'); setFont(WHITE);
  const monthName = new Date(r.year, r.month-1, 1).toLocaleString('en', {month:'long'});
  doc.text('SALARY SLIP — ' + monthName.toUpperCase() + ' ' + r.year, W/2, y+8, { align: 'center' });
  y += 12 + 8;

  // ---- Employee info card ----
const boxH = 32;
setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.3);
doc.roundedRect(12, y, W-24, boxH, 2, 2, 'FD');
setFill(NAVY); doc.rect(12, y, 1.5, boxH, 'F');

const leftInfo = [['Employee Code', r.employee.employee_code||'—'],['Employee Name', r.employee.name],['Designation', r.employee.designation||'—'],['Department', r.employee.department||'—']];
const rightInfo = [['Pay Period', monthName+' '+r.year],['Total Days', String(r.daysInMonth)],['Payable Days', String(r.payableDays)],['LOP Days', String(r.lopDays)]];
const rowH = 7; const sy = y + 8;
leftInfo.forEach(([lbl,val],i) => {
  const iy = sy + i*rowH;
  doc.setFontSize(8.3); doc.setFont('helvetica','normal'); setFont(MUTED); doc.text(lbl + ':', 17, iy);
  doc.setFontSize(8.3); doc.setFont('helvetica','bold'); setFont(DARK); doc.text(String(val), 52, iy);
});
rightInfo.forEach(([lbl,val],i) => {
  const iy = sy + i*rowH;
  doc.setFontSize(8.3); doc.setFont('helvetica','normal'); setFont(MUTED); doc.text(lbl + ':', W/2+8, iy);
  doc.setFontSize(8.3); doc.setFont('helvetica','bold'); setFont(DARK); doc.text(String(val), W/2+42, iy);
});
y += boxH + 10;
  // ---- Earnings table ----
  doc.setFontSize(9.5); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('EARNINGS BREAKDOWN', 12, y);
  setStroke(BORDER); doc.setLineWidth(0.2); doc.line(52, y-1.3, W-12, y-1.3);
  y += 5;

  const colX = [12, 12+(W-24)*0.5, 12+(W-24)*0.75];
  const colW = [(W-24)*0.5, (W-24)*0.25, (W-24)*0.25];
  setFill(NAVY); doc.rect(12, y, W-24, 8, 'F');
  doc.setFontSize(8); doc.setFont('helvetica','bold'); setFont(WHITE);
doc.text('PARTICULARS', colX[0]+4, y+5.3);
  doc.text('FULL AMOUNT', colX[1]+colW[1]-4, y+5.3, { align: 'right' });
  doc.text('PAYABLE AMOUNT', colX[2]+colW[2]-4, y+5.3, { align: 'right' });
  y += 8;

  const rows = [['Basic Salary', r.basic, r.basicPaid]];
  rows.forEach((row,i) => {
    const bg = i%2===0 ? [255,255,255] : LIGHT;
    setFill(bg); setStroke(BORDER); doc.setLineWidth(0.2);
    doc.rect(12, y, W-24, 8, 'FD');
    doc.setFontSize(8.5); doc.setFont('helvetica','normal'); setFont(DARK);
    doc.text(row[0], colX[0]+4, y+5.3);
    setFont(MUTED);
    doc.text('Rs. ' + row[1].toLocaleString('en-IN'), colX[1]+colW[1]-4, y+5.3, { align: 'right' });
    doc.setFont('helvetica','bold'); setFont(GREEN);
    doc.text('Rs. ' + row[2].toLocaleString('en-IN'), colX[2]+colW[2]-4, y+5.3, { align: 'right' });
    y += 8;
  });

  setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.2);
  doc.rect(12, y, W-24, 7, 'FD');
  doc.setFontSize(8.5); doc.setFont('helvetica','bold'); setFont(DARK);
  doc.text('GROSS MONTHLY SALARY', colX[0]+4, y+4.8);
  doc.text('Rs. ' + r.monthlySalary.toLocaleString('en-IN'), colX[2]+colW[2]-4, y+4.8, { align: 'right' });
  y += 7;
  if (r.lopAmount > 0) {
    setFill([253,240,240]); setStroke(BORDER); doc.setLineWidth(0.2);
    doc.rect(12, y, W-24, 7, 'FD');
    doc.setFontSize(8.5); doc.setFont('helvetica','bold'); setFont(RED);
    doc.text('LOSS OF PAY (' + r.lopDays + ' days)', colX[0]+4, y+4.8);
    doc.text('- Rs. ' + r.lopAmount.toLocaleString('en-IN'), colX[2]+colW[2]-4, y+4.8, { align: 'right' });
    y += 7;
    // How the deduction is calculated + reason for each LOP day
    const _lines = ['Per-day salary = Rs. ' + r.monthlySalary.toLocaleString('en-IN') + ' / ' + r.daysInMonth + ' days = Rs. ' + Math.round(r.perDayRate).toLocaleString('en-IN')
                   + '   |   Deduction = Rs. ' + Math.round(r.perDayRate).toLocaleString('en-IN') + ' x ' + r.lopDays + ' = Rs. ' + r.lopAmount.toLocaleString('en-IN')]
      .concat((r.lopDetails || []).map(x => '- ' + new Date(x.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) + ': ' + x.reason));
    const _bh = 3 + _lines.length * 4.2;
    setFill([255,250,248]); setStroke(BORDER); doc.setLineWidth(0.2);
    doc.rect(12, y, W-24, _bh, 'FD');
    doc.setFontSize(7.2); doc.setFont('helvetica','normal'); setFont(DARK);
    _lines.forEach((t, i) => doc.text(t, colX[0]+4, y + 4 + i * 4.2));
    y += _bh;
  }
  y += 8;

// ---- Net Pay banner ----
setFill(NAVY); doc.roundedRect(12, y, W-24, 13, 2, 2, 'F');
setFill(GOLD); doc.rect(12, y, 2, 13, 'F');
doc.setFontSize(9); doc.setFont('helvetica','bold'); setFont([200,210,225]);
doc.text('NET SALARY PAYABLE', 20, y+8);
doc.setFontSize(15); doc.setFont('helvetica','bold'); setFont([255,215,120]);
doc.text('Rs. ' + r.netSalary.toLocaleString('en-IN'), W-16, y+8.5, { align: 'right' });
y += 21;
  
  // ---- Attendance summary ----
  doc.setFontSize(9.5); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('ATTENDANCE SUMMARY', 12, y);
  setStroke(BORDER); doc.setLineWidth(0.2); doc.line(58, y-1.3, W-12, y-1.3);
  y += 5;

  const sumCols = ['PRESENT','HALF DAY','WEEKLY OFF','PAID LEAVE','LOP'];
  const sumVals = [r.presentDays, r.halfDays, r.weeklyOffDays, r.leaveDaysCount, r.lopDays];
  const sumClrs = [GREEN, GOLD, NAVY, [24,95,165], RED];
  const cw2 = (W-24)/5;
  setFill(NAVY); doc.rect(12, y, W-24, 7, 'F');
  doc.setFontSize(6.8); doc.setFont('helvetica','bold'); setFont(WHITE);
  sumCols.forEach((c,i) => doc.text(c, 12+i*cw2+cw2/2, y+4.6, {align:'center'}));
  y += 7;
  setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.3);
  doc.rect(12, y, W-24, 12, 'FD');
  for (let i=1;i<5;i++) doc.line(12+i*cw2, y, 12+i*cw2, y+12);
  doc.setFontSize(14); doc.setFont('helvetica','bold');
  sumVals.forEach((v,i) => { setFont(sumClrs[i]); doc.text(String(v), 12+i*cw2+cw2/2, y+8, {align:'center'}); });
  y += 20;

  // ---- Footer note ----
  setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.3);
  doc.rect(12, y, W-24, 11, 'FD');
doc.setFontSize(7.5); doc.setFont('helvetica','italic'); setFont(MUTED);
doc.text('This is a computer-generated salary slip.', W/2, y+4.5, { align:'center' });
doc.text('This is a confidential document. Unauthorized disclosure is strictly prohibited.', W/2, y+8, { align:'center' });
  y += 18;

  // ---- Signatures ----
  const sigH = 22;
  setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.3);
  doc.rect(12, y, W-24, sigH, 'FD');
  const sw = (W-24)/2;
  const lsx = 12+sw/2;
  doc.setFontSize(8.5); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('HR / Payroll', lsx, y+6, {align:'center'});
  setStroke(NAVY); doc.setLineWidth(0.4);
  doc.line(lsx-26, y+16, lsx+26, y+16);
  doc.setFontSize(7.5); doc.setFont('helvetica','normal'); setFont(MUTED);
  doc.text('Sayash Vastu — HR Department', lsx, y+19.5, {align:'center'});
  setStroke(BORDER); doc.setLineWidth(0.3);
  doc.line(12+sw, y+3, 12+sw, y+sigH-3);
  const rsx = 12+sw+sw/2;
  doc.setFontSize(8.5); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('Authorized Signatory', rsx, y+6, {align:'center'});
  setStroke(NAVY); doc.setLineWidth(0.4);
  doc.line(rsx-26, y+16, rsx+26, y+16);
  doc.setFontSize(7.5); doc.setFont('helvetica','normal'); setFont(MUTED);
  doc.text('Sayash Vastu — Management', rsx, y+19.5, {align:'center'});

  // ---- Bottom page footer ----
  setStroke(BORDER); doc.setLineWidth(0.2); doc.line(12, H-12, W-12, H-12);
  doc.setFontSize(6.5); doc.setFont('helvetica','normal'); setFont(MUTED);
  doc.text('Sayash Vastu Consultancy — Netaji Subhash Place, Delhi', 12, H-8);
  doc.text('Page 1 of 1', W-12, H-8, { align: 'right' });

  doc.save(`SayashVastu_SalarySlip_${r.employee.name.replace(/ /g,'_')}_${monthName}_${r.year}.pdf`);
  showToast('✅ Salary slip PDF downloaded!', 'ok');
}
async function loadSalaryStructure() {
  const { data: _emps } = await sb.from('employees').select(EMP_COLS).eq('is_active', true).not('role', 'in', '(ceo,hr)').order('employee_code', { ascending: true });
  const _salMap = (await fetchSalaryMap(true)) || {};
  const data = (_emps || []).map(e => ({ ...e, ...(_salMap[e.id] || {}) }));
  const tbody = document.getElementById('salaryStructureBody');
  if (!data || !data.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:30px">No employees</td></tr>';
    return;
  }
  tbody.innerHTML = data.map(e => `<tr>
    <td style="font-weight:700;color:var(--navy)">${esc(e.employee_code)}</td>
    <td>
      <div style="display:flex;align-items:center;gap:10px">
        <div class="av" style="background:var(--navy)">${esc(e.name).substring(0,2).toUpperCase()}</div>
        <span style="font-weight:600">${esc(e.name)}</span>
      </div>
    </td>
    <td><input type="number" id="basic-${e.id}" value="${e.basic_salary || 0}" oninput="updateGrossDisplay('${e.id}')" style="width:100px;padding:6px 8px;border:1.5px solid var(--border);border-radius:6px;font-size:12px"></td>
    <td><input type="number" id="hra-${e.id}" value="${e.hra || 0}" oninput="updateGrossDisplay('${e.id}')" style="width:100px;padding:6px 8px;border:1.5px solid var(--border);border-radius:6px;font-size:12px"></td>
    <td><input type="number" id="spec-${e.id}" value="${e.special_allowance || 0}" oninput="updateGrossDisplay('${e.id}')" style="width:100px;padding:6px 8px;border:1.5px solid var(--border);border-radius:6px;font-size:12px"></td>
    <td>
      <div style="display:flex;align-items:center;gap:10px">
        <span id="gross-${e.id}" style="font-weight:700;color:var(--green)">₹${((Number(e.basic_salary)||0)+(Number(e.hra)||0)+(Number(e.special_allowance)||0)).toLocaleString('en-IN')}</span>
        <button class="btn btn-gold btn-sm" onclick="updateSalary('${e.id}','${esc(e.name)}')">💾 Save</button>
      </div>
    </td>
  </tr>`).join('');
}

function updateGrossDisplay(empId) {
  const basic = parseFloat(document.getElementById('basic-'+empId).value) || 0;
  const hra = parseFloat(document.getElementById('hra-'+empId).value) || 0;
  const spec = parseFloat(document.getElementById('spec-'+empId).value) || 0;
  document.getElementById('gross-'+empId).textContent = '₹' + (basic+hra+spec).toLocaleString('en-IN');
}

async function updateSalary(empId, empName) {
  const basic = parseFloat(document.getElementById('basic-'+empId).value) || 0;
  const hra = parseFloat(document.getElementById('hra-'+empId).value) || 0;
  const spec = parseFloat(document.getElementById('spec-'+empId).value) || 0;
  const gross = basic + hra + spec;
  const { error } = await sb.rpc('save_salary', {
    p_token: sessionToken(), p_employee_id: empId, p_basic: basic, p_hra: hra, p_special: spec
  });
  if (error) { handleSessionError(error); showToast('❌ ' + error.message, 'err'); return; }
  window._salaryCache = null;
  showToast(`✅ Salary updated for ${empName}: ₹${gross.toLocaleString('en-IN')}`, 'ok');
}
// ═══════════════════════════════════════════
//  ATT REPORT CEO
// ═══════════════════════════════════════════
// Attendance report (2027 onwards): expected EL encashment on 31 December for every employee
async function _renderEncashPanel(is27, tbody, emps, empCalc, yr) {
  const host = tbody && tbody.closest('.panel');
  let box = document.getElementById('att-encash-panel');
  if (!is27) { if (box) box.remove(); return; }
  if (!box && host) { box = document.createElement('div'); box.id = 'att-encash-panel'; box.className = 'panel'; box.style.marginTop = '16px'; host.parentElement.insertBefore(box, host.nextSibling); }
  if (!box) return;
  const showPay = canUsePayroll();
  let sal = {};
  if (showPay) sal = (await fetchSalaryMap()) || {};
  const inr = n => '₹' + Math.round(n || 0).toLocaleString('en-IN');
  const rows = (emps || []).map(e => ({ e, s: (empCalc[e.email] || {}).s27 })).filter(r => r.s);
  let total = 0;
  box.innerHTML = `<div class="panel-head"><div class="panel-title">💰 EL encashment estimate — 31 Dec ${yr}</div></div>
    <div class="tbl-wrap"><table><thead><tr><th>Employee</th><th>EL left now</th><th>Expected on 31 Dec</th><th>Encash (max 10)</th><th>Lapse</th>${showPay ? '<th>Amount (gross ÷ 30)</th>' : ''}</tr></thead><tbody>
    ${rows.map(({ e, s }) => {
      const g = showPay ? (Number((sal[e.id] || {}).monthly_salary) || ((Number((sal[e.id] || {}).basic_salary) || 0) + (Number((sal[e.id] || {}).hra) || 0) + (Number((sal[e.id] || {}).special_allowance) || 0))) : 0;
      const amt = g / 30 * s.encash; total += amt;
      return `<tr><td style="font-weight:600">${esc(e.name)}</td><td>${s.elLeft}</td><td>${s.elYearEnd}</td>
        <td><span class="badge b-green">${s.encash}</span></td><td>${s.lapse ? `<span class="badge b-red">${s.lapse}</span>` : '0'}</td>${showPay ? `<td>${inr(amt)}</td>` : ''}</tr>`;
    }).join('')}
    </tbody></table></div>
    <div style="font-size:11.5px;color:var(--muted);padding:10px 16px">Estimate if no more EL is used this year (approved leave ahead is already taken out). Paid with the January salary.${showPay ? ` Total: <b style="color:var(--navy)">${inr(total)}</b>.` : ''}</div>`;
}
async function loadAttReport() {
  const monthVal=document.getElementById('att-month-filter').value;
  if (!monthVal) return;
  const [yr,mo]=monthVal.split('-');
  const start=`${yr}-${mo}-01`;
const lastDay = new Date(yr, mo, 0).getDate();
const end = `${yr}-${String(mo).padStart(2,'0')}-${String(lastDay).padStart(2,'0')}`;
const { data: emps } = await sb.from('employees').select('name,email,weekly_off_pattern,joining_date').eq('is_active',true).not('role','in','(ceo,hr)').order('name', { ascending: true });
  const { data: attData } = await sb.from('attendance').select('*').eq('is_archived',false).gte('date',start).lte('date',end);

  function isOffPatternDay(pattern, dateObj) {
    const day = dateObj.getDay();
    if (!pattern || pattern === 'sunday_only') return day === 0;
    if (pattern === 'sat_sun_both') return day === 0 || day === 6;
    if (pattern === 'alternate_saturday') {
      if (day === 0) return true;
      if (day === 6) {
        const nth = Math.ceil(dateObj.getDate() / 7);
        return nth === 2 || nth === 4;
      }
      return false;
    }
    return day === 0;
  }
  const { data: leaveDataReport } = await sb.from('leaves').select('*').eq('status','Approved').lte('from_date',end).gte('to_date',start);
  const { data: holidaysReport } = await sb.from('holidays').select('date').gte('date',start).lte('date',end);
  const tbody=document.getElementById('attReportBody');
  if (!emps) { tbody.innerHTML='<tr><td colspan="11" style="text-align:center;padding:30px">No data</td></tr>'; return; }
  const totalCalendarDays=new Date(yr,mo,0).getDate();
  const holidayDatesSet = new Set((holidaysReport||[]).map(h => h.date));
  let totalDays = 0;
  const dCountIter = new Date(yr, mo-1, 1);
  while (dCountIter.getMonth() === mo-1) {
    const dsCount = dCountIter.getFullYear() + '-' + String(dCountIter.getMonth()+1).padStart(2,'0') + '-' + String(dCountIter.getDate()).padStart(2,'0');
    const isSunCount = dCountIter.getDay() === 0;
    const isHolidayCount = holidayDatesSet.has(dsCount);
    if (!isSunCount && !isHolidayCount) totalDays++;
    dCountIter.setDate(dCountIter.getDate()+1);
  }
  const todayForReport = new Date(); todayForReport.setHours(0,0,0,0);

  // Leave hamesha priority leti hai — chahe attendance record ho ya na ho
  const empCalc = {};
  await ensureShiftMap();
  emps.forEach(e => {
    const attMapR = {};
    (attData||[]).filter(a=>a.employee_email===e.email).forEach(a => { attMapR[a.date] = a; });
    const empLeavesR = (leaveDataReport||[]).filter(l=>l.employee_email===e.email);
let absentR = 0, leaveR = 0, presentR = 0, halfR = 0, lateR = 0, workingDaysR = 0;
    let paidLeaveR = 0, lopLeaveR = 0, probLeaveR = 0, otherLeaveR = 0, regLeaveR = 0;
    let _probEnd = null;
    if (e.joining_date) { const _j = new Date(e.joining_date); if (!isNaN(_j)) { const _p = new Date(_j); _p.setMonth(_p.getMonth()+3); _probEnd = _p.toISOString().split('T')[0]; } }
    const halfDatesR = [], leaveDatesR = [], lateDatesR = [], absentDatesR = [];
    const dIter = new Date(yr, mo-1, 1);
    while (dIter.getMonth() === mo-1) {
      const dsIter = dIter.getFullYear() + '-' + String(dIter.getMonth()+1).padStart(2,'0') + '-' + String(dIter.getDate()).padStart(2,'0');
      const isOffIter = isOffPatternDay(e.weekly_off_pattern, dIter);
      const isHolidayIter = holidayDatesSet.has(dsIter);
      const isFutureIter = dIter > todayForReport;
      const onLeaveIter = empLeavesR.find(l => dsIter >= l.from_date && dsIter <= l.to_date);
      const attRec = attMapR[dsIter];
      if (!isOffIter && !isHolidayIter) workingDaysR++;
      if (onLeaveIter && !isOffIter && !isHolidayIter) {
        leaveR++; leaveDatesR.push(dsIter);
        // Classify: probation & 'Other' leaves are unpaid; the rest counts against the 12/year quota
        const _lt = onLeaveIter.leave_type;
        const _per = (_lt === 'Half Day') ? 0.5 : 1;
        if (_probEnd && dsIter < _probEnd) { probLeaveR += _per; }
        else if (_isUnpaidLeaveType(_lt)) { otherLeaveR += _per; }
        else { regLeaveR += _per; }
      } else if (attRec) {
        if (attRec.status === 'Present') presentR++;
        else if (attRec.status === 'Half Day') { halfR++; halfDatesR.push(dsIter); }
        else if (attRec.status === 'Absent') { absentR++; absentDatesR.push(dsIter); }
        if (attRec.check_in) {
          if (isLateCheckin(attRec.check_in, e.email)) { lateR++; lateDatesR.push(dsIter); }
        }
      } else if (!isOffIter && !isHolidayIter && !isFutureIter) {
        absentR++; absentDatesR.push(dsIter);
      }
      dIter.setDate(dIter.getDate()+1);
    }
    empCalc[e.email] = { absent: absentR, leave: leaveR, present: presentR, half: halfR, late: lateR, workingDays: workingDaysR, paidLeave: paidLeaveR, lopLeave: lopLeaveR, probLeave: probLeaveR, otherLeave: otherLeaveR, regLeave: regLeaveR, halfDates: halfDatesR, leaveDates: leaveDatesR, lateDates: lateDatesR, absentDates: absentDatesR };
  });

// Year-to-date paid leaves used (Jan → selected month) → remaining balance out of annual quota
  const ANNUAL_LEAVE_QUOTA = 12;
  const _yearStart = `${yr}-01-01`;
  const { data: _yearLeaves } = await sb.from('leaves').select('employee_email, from_date, to_date, specific_dates, leave_type')
    .eq('status','Approved').lte('from_date', end).gte('to_date', _yearStart);
  const _normD = (s)=>{ const t=(s||'').trim(); if(/^\d{4}-\d{2}-\d{2}$/.test(t)) return t; const p=t.split('-'); if(p.length===3) return p[2]+'-'+p[1].padStart(2,'0')+'-'+p[0].padStart(2,'0'); return null; };
  // Probation end (joining + 3 months) per employee — probation leaves are unpaid & don't consume the 12-pool
  const _probEndByEmail = {};
  (emps||[]).forEach(e=>{
    if (e.joining_date) { const j = new Date(e.joining_date); if(!isNaN(j)){ const p=new Date(j); p.setMonth(p.getMonth()+3); _probEndByEmail[e.email] = p.toISOString().split('T')[0]; } }
  });
  const { data: _ytdHol } = await sb.from('holidays').select('date').gte('date', _yearStart).lte('date', end);
  const _ytdHolSet = new Set((_ytdHol || []).map(h => String(h.date).slice(0,10)));
  const _patByEmail = {}; (emps||[]).forEach(e => { _patByEmail[e.email] = e.weekly_off_pattern || 'sunday_only'; });
  const _usedByEmail = {};
  (_yearLeaves||[]).forEach(l=>{
    if (_isUnpaidLeaveType(l.leave_type)) return;   // Unpaid leave is not from the paid quota
    const _pe = _probEndByEmail[l.employee_email] || null;
    let days=[];
    if (l.specific_dates && l.specific_dates.trim()) days = l.specific_dates.split(',').map(_normD).filter(Boolean);
    else { let d=new Date(l.from_date); const e2=new Date(l.to_date); while(d<=e2){ days.push(d.toISOString().split('T')[0]); d.setDate(d.getDate()+1);} }
    const per = l.leave_type==='Half Day'?0.5:1;
    const cnt = days.filter(ds=> ds>=_yearStart && ds<=end && !(_pe && ds < _pe)
                             && !_isNonWorkingDay(ds, _patByEmail[l.employee_email], _ytdHolSet)).length * per;   // skip probation, weekly offs & holidays
    _usedByEmail[l.employee_email] = (_usedByEmail[l.employee_email]||0) + cnt;
  });

  // From 2027: HR Policy 2027 (SL/CL, EL, 2 free half days a month) decides paid and unpaid days
  const _is27 = start >= POLICY_2027_FROM;
  const _priorAbsByEmail = {};
  if (_is27) {
    const _da27 = _lvDate(end); _da27.setDate(_da27.getDate() + 1);
    const _td27 = _ymd(new Date());
    let _asOf27 = _ymd(_da27) < _td27 ? _ymd(_da27) : _td27;
    if (_asOf27 < start) _asOf27 = start;
    await Promise.all((emps || []).map(async e => {
      const c = empCalc[e.email]; if (!c) return;
      const s = await leaveSummary2027(e.email, _asOf27);
      const mev = s.events.filter(x => x.date >= start && x.date <= end);
      c.s27 = s;
      c.lop27 = mev.reduce((t, x) => t + (x.lop || 0), 0);
      c.adjDates = mev.filter(x => x.kind === 'absent' && x.lop < x.amt).map(x => x.date);
      c.adjAbsent = c.adjDates.length;
      c.absentDates = mev.filter(x => x.kind === 'absent' && x.lop >= x.amt).map(x => x.date);
      c.absent = c.absentDates.length;
      c.nonProbAbsent = c.absent;
      c.leave = (c.leave || 0) + c.adjAbsent;
      c.halfQuota = mev.filter(x => x.kind === 'half').reduce((t, x) => t + (x.amt - x.lop), 0);
      c.halfLop = mev.filter(x => x.kind === 'half').reduce((t, x) => t + x.lop, 0);
    }));
  } else {
    // Absent days (without a leave applied) are adjusted against the remaining 12/year quota.
    // Probation-period absents are not adjusted (they stay LOP).
    await Promise.all((emps || []).map(async e => {
      _priorAbsByEmail[e.email] = (await getYearAbsentDates(e.email, e.joining_date, _patByEmail[e.email], yr, start)).length
        + (await getYearHalfDayDates(e.email, e.joining_date, _patByEmail[e.email], yr, start)).length * 0.5;   // earlier half days = 0.5 each
    }));
    emps.forEach(e => {
      const c = empCalc[e.email]; if (!c) return;
      const _pe2 = _probEndByEmail[e.email] || null;
      c.nonProbAbsent = (c.absentDates || []).filter(ds => !(_pe2 && ds < _pe2)).length;
      let _left = Math.max(0, ANNUAL_LEAVE_QUOTA - (_usedByEmail[e.email] || 0) - (_priorAbsByEmail[e.email] || 0));
      const _keepAbsent = [], _adjDates = [];
      (c.absentDates || []).forEach(ds => {
        if (_left >= 1 && !(_pe2 && ds < _pe2)) { _left -= 1; _adjDates.push(ds); }
        else _keepAbsent.push(ds);
      });
      // Half days from HALF_DAY_RULE_FROM (no leave that day, after probation): 0.5 from quota, else 0.5 unpaid
      c.halfQuota = 0; c.halfLop = 0;
      (c.halfDates || []).forEach(ds => {
        if (ds < HALF_DAY_RULE_FROM || ds >= HALF_DAY_NO_DEDUCT_FROM) return;
        if (_pe2 && ds < _pe2) { c.halfLop += 0.5; return; }
        if (_left >= 0.5) { _left -= 0.5; c.halfQuota += 0.5; } else c.halfLop += 0.5;
      });
      c.adjAbsent = _adjDates.length;
      c.adjDates = _adjDates;
      c.absentDates = _keepAbsent;
      c.absent = _keepAbsent.length;
      c.leave = (c.leave || 0) + _adjDates.length;
    });
  }

  const totalPresent = Object.values(empCalc).reduce((s,v)=>s+v.present,0);
  const totalAbsent = Object.values(empCalc).reduce((s,v)=>s+v.absent,0);
  const totalHalf = Object.values(empCalc).reduce((s,v)=>s+v.half,0);
  const totalLeave = Object.values(empCalc).reduce((s,v)=>s+v.leave,0);
  const totalLate = Object.values(empCalc).reduce((s,v)=>s+v.late,0);
  const avgAtt = emps.length > 0 ? Math.round((totalPresent / (emps.length * totalDays)) * 100) : 0;

  const summaryEl = document.getElementById('att-report-summary');
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:12px;margin-bottom:20px">
        <div style="background:#fff;border-radius:10px;border:1px solid var(--border);border-top:3px solid var(--green);padding:14px;text-align:center">
          <div style="font-size:22px;font-weight:800;color:var(--green)">${totalPresent}</div>
          <div style="font-size:10px;color:var(--muted);margin-top:4px;font-weight:700;text-transform:uppercase">Total Present</div>
        </div>
        <div style="background:#fff;border-radius:10px;border:1px solid var(--border);border-top:3px solid var(--red);padding:14px;text-align:center">
          <div style="font-size:22px;font-weight:800;color:var(--red)">${totalAbsent}</div>
          <div style="font-size:10px;color:var(--muted);margin-top:4px;font-weight:700;text-transform:uppercase">Total Absent</div>
        </div>
        <div style="background:#fff;border-radius:10px;border:1px solid var(--border);border-top:3px solid var(--amber);padding:14px;text-align:center">
          <div style="font-size:22px;font-weight:800;color:var(--amber)">${totalHalf}</div>
          <div style="font-size:10px;color:var(--muted);margin-top:4px;font-weight:700;text-transform:uppercase">Half Day</div>
        </div>
        <div style="background:#fff;border-radius:10px;border:1px solid var(--border);border-top:3px solid var(--blue);padding:14px;text-align:center">
          <div style="font-size:22px;font-weight:800;color:var(--blue)">${totalLeave}</div>
          <div style="font-size:10px;color:var(--muted);margin-top:4px;font-weight:700;text-transform:uppercase">Total Leave</div>
        </div>
        <div style="background:#fff;border-radius:10px;border:1px solid var(--border);border-top:3px solid var(--red);padding:14px;text-align:center">
          <div style="font-size:22px;font-weight:800;color:var(--red)">${totalLate}</div>
          <div style="font-size:10px;color:var(--muted);margin-top:4px;font-weight:700;text-transform:uppercase">Late Marks</div>
        </div>
        <div style="background:var(--navy);border-radius:10px;padding:14px;text-align:center">
          <div style="font-size:22px;font-weight:800;color:#fff">${avgAtt}%</div>
          <div style="font-size:10px;color:rgba(255,255,255,0.5);margin-top:4px;font-weight:700;text-transform:uppercase">Avg Attendance</div>
        </div>
      </div>
    `;
  }

  tbody.innerHTML=emps.map(e=>{
    const c = empCalc[e.email] || {present:0,absent:0,half:0,leave:0,late:0,workingDays:totalDays,halfDates:[],leaveDates:[],lateDates:[],absentDates:[]};
    const empWorkingDays = c.workingDays || totalDays;
    const pct=empWorkingDays>0?Math.round((c.present/empWorkingDays)*100):0;
    const usedYTD = _usedByEmail[e.email] || 0;
    const _nonProbHalf = (c.halfDates || []).filter(ds => ds >= HALF_DAY_RULE_FROM && ds < HALF_DAY_NO_DEDUCT_FROM && !(_probEndByEmail[e.email] && ds < _probEndByEmail[e.email])).length * 0.5;
    const leavesLeft = c.s27 ? (c.s27.slLeft + c.s27.elLeft) : ANNUAL_LEAVE_QUOTA - usedYTD - (_priorAbsByEmail[e.email] || 0) - (c.nonProbAbsent || 0) - _nonProbHalf;
    const llColor = leavesLeft <= 0 ? 'var(--red)' : leavesLeft <= 3 ? '#b7791f' : 'var(--green)';
    // Days to pay = working days − unpaid days. Unpaid = absents + probation/'Other' leaves + regular leaves beyond the 12/year quota.
    // Paid leaves (within 12/year) and half-days are PAID — NOT deducted.
    const _regLeave = c.regLeave || 0;
    const _usedBefore = usedYTD - _regLeave;                         // regular quota-leaves used before this month
    const _quotaLeft = Math.max(0, ANNUAL_LEAVE_QUOTA - _usedBefore);
    const _regUnpaid = Math.max(0, _regLeave - _quotaLeft);          // this month's regular leaves beyond quota
    const _lopDays = c.s27 ? c.lop27 : (c.absent||0) + (c.probLeave||0) + (c.otherLeave||0) + _regUnpaid + (c.halfLop||0);   // Loss of Pay days
    // MNC-standard: Paid Days = total month days − LOP (weekends, holidays & paid leaves are all paid)
    const _paid = totalCalendarDays - _lopDays;
    const paidDays = Number.isInteger(_paid) ? _paid : _paid.toFixed(1);
    const lopTxt = Number.isInteger(_lopDays) ? _lopDays : _lopDays.toFixed(1);
    const _pe = _probEndByEmail[e.email];
    const _todayStr = new Date().toISOString().split('T')[0];
    const isProb = _pe && _todayStr < _pe;
    return `<tr>
      <td style="font-weight:600">${esc(e.name)}${isProb?` <span class="badge b-amber" style="font-size:9px" title="On probation till ${fmtDate(_pe)} — all leaves are unpaid (deducted)">Probation</span>`:''}</td>
      <td><span class="badge b-green">${c.present}</span></td>
      <td><span class="badge b-red">${c.absent}</span></td>
      <td>${c.half > 0 ? `<span class="badge b-amber" title="${c.halfDates.join(', ')}" style="cursor:help">${c.half}</span>` : `<span class="badge b-amber">0</span>`}</td>
      <td><span class="badge b-blue">${c.leave}</span></td>
      <td title="Days Worked = Present + (Half Day × 0.5). Working days exclude weekly offs and holidays."><span style="font-weight:800;color:var(--navy);font-size:15px">${(c.present + c.half*0.5) % 1 === 0 ? (c.present + c.half*0.5) : (c.present + c.half*0.5).toFixed(1)}</span><span style="font-size:11px;color:var(--muted)"> / ${empWorkingDays}</span></td>
      <td><span style="font-weight:800;font-size:14px;color:${llColor}">${leavesLeft < 0 ? 0 : leavesLeft}</span><span style="font-size:10px;color:var(--muted)"> / ${c.s27 ? (c.s27.slCreditedNow + c.s27.elCreditedNow) : ANNUAL_LEAVE_QUOTA}</span>${leavesLeft<0?`<div style="font-size:9.5px;color:var(--red);font-weight:700">${Math.abs(leavesLeft)} over</div>`:''}</td>
      <td title="Paid Days = total month days − LOP (Loss of Pay). Weekends, holidays & paid leaves are all paid. Salary = monthly × Paid Days ÷ month days."><span style="font-weight:800;color:var(--green);font-size:17px">${paidDays}</span><span style="font-size:12px;color:var(--muted)"> / ${totalCalendarDays}</span>${_lopDays>0?`<div style="font-size:11px;color:var(--red);font-weight:800">LOP: ${lopTxt}</div>`:''}</td>
      <td><span class="badge ${c.late===0?'b-green':'b-red'}">${c.late}</span></td>
      <td style="font-size:11px">
        ${c.half > 0 ? `<span class="badge b-amber">Half day: ${c.halfDates.map(d=>fmtDate(d)).join(', ')}${c.halfQuota ? ` — ${c.halfQuota} day from leave balance` : ''}${c.halfLop ? ` — ${c.halfLop} day unpaid` : ''}</span>` : ''}
        ${(c.leaveDates || []).length ? `<span class="badge b-blue">Leave: ${c.leaveDates.map(d=>fmtDate(d)).join(', ')}</span>` : ''}
        ${c.adjAbsent > 0 ? `<span class="badge" style="background:#fff4e0;color:#8a5200" title="No check-in and no leave applied on these days. They were counted as paid leave from the yearly balance, so no salary cut.">Absent (no check-in) — counted as paid leave: ${c.adjDates.map(d=>fmtDate(d)).join(', ')}</span>` : ''}
        ${(c.absentDates || []).length ? `<span class="badge b-red" title="No check-in and no leave applied on these days. ${isProb ? 'On probation, so these are unpaid.' : 'Leave balance is used up, so these are unpaid.'}">Absent (no check-in) — ${isProb ? 'unpaid, probation' : 'unpaid, no leave balance'}: ${c.absentDates.map(d=>fmtDate(d)).join(', ')}</span>` : ''}
        ${!c.half && !(c.leaveDates || []).length && !c.adjAbsent && !(c.absentDates || []).length ? '—' : ''}
      </td>
      <td style="white-space:nowrap">
        <button class="btn btn-sm" title="Download ${esc(e.name)}'s attendance PDF" onclick="exportMyAttPDF({email:'${e.email}'}, '${monthVal}')" style="background:#eef4ff;color:var(--navy);border-color:var(--border)">📄</button>
        <button class="btn btn-sm" onclick="deleteEmpAttendance('${e.email}','${monthVal}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg);margin-left:4px">🗑️</button>
      </td>
    </tr>`;
  }).join('');

  // ── 2027+: year-end EL encashment estimate (CEO / HR / Alisha) ──
  _renderEncashPanel(_is27, tbody, emps, empCalc, yr);

  // ── CEO-only (Yash): Late check-in reasons submitted this month ──
  const _lrEl = document.getElementById('att-late-reasons');
  if (_lrEl) {
    const _isYash = (currentUser.email || '').toLowerCase() === CEO_EMAIL;
    if (!_isYash) {
      _lrEl.innerHTML = '';
    } else {
      const _lrRows = (attData || [])
        .filter(a => a.late_reason && String(a.late_reason).trim())
        .sort((a,b) => (b.date || '').localeCompare(a.date || ''));
      const _fmtT = ci => { try { return new Date(ci).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}); } catch(e) { return '—'; } };
      _lrEl.innerHTML = `
        <div class="panel">
          <div class="panel-head">
            <div class="panel-title">⏰ Late Check-in Reasons <span class="badge b-red" style="margin-left:6px">${_lrRows.length}</span></div>
          </div>
          ${_lrRows.length ? `<div class="tbl-wrap"><table>
            <thead><tr><th>Employee</th><th>Date</th><th>Check-in</th><th>Reason</th></tr></thead>
            <tbody>${_lrRows.map(a => `<tr>
              <td style="font-weight:600;white-space:nowrap">${esc(a.employee_name || a.employee_email || '—')}</td>
              <td style="white-space:nowrap">${fmtDate(a.date)}</td>
              <td style="white-space:nowrap;color:var(--red);font-weight:600">${_fmtT(a.check_in)}</td>
              <td style="font-size:12px;color:var(--text);line-height:1.5">${esc(a.late_reason)}</td>
            </tr>`).join('')}</tbody>
          </table></div>`
          : `<div style="padding:22px;text-align:center;color:var(--muted);font-size:13px">No late-coming reasons submitted this month. 🎉</div>`}
        </div>`;
    }
  }
}
// ═══════════════════════════════════════════
//  LEAVE APPROVALS CEO
// ═══════════════════════════════════════════
let _allLeaveApprovals = [];

async function loadLeaveApprovals() {
  const { data } = await sb.from('leaves').select('*').eq('is_archived',false).order('created_at',{ascending:false});
  _allLeaveApprovals = data || [];

  // Build probation-end map (joining + 3 months) so leaves taken during probation can be marked
  const { data: _empsLv } = await sb.from('employees').select('email, joining_date, weekly_off_pattern');
  window._empPatLv = {}; (_empsLv || []).forEach(e => { window._empPatLv[e.email] = e.weekly_off_pattern || 'sunday_only'; });
  window._empProbEnd = {};
  (_empsLv||[]).forEach(e=>{ if(e.joining_date){ const j=new Date(e.joining_date); if(!isNaN(j)){ const p=new Date(j); p.setMonth(p.getMonth()+3); window._empProbEnd[e.email]=p.toISOString().split('T')[0]; } } });

  const pending = _allLeaveApprovals.filter(l=>l.status==='Pending');
  const approved = _allLeaveApprovals.filter(l=>l.status==='Approved');
  const rejected = _allLeaveApprovals.filter(l=>l.status==='Rejected');

  document.getElementById('la-pending').textContent = pending.length;
  document.getElementById('la-approved').textContent = approved.length;
  document.getElementById('la-rejected').textContent = rejected.length;
  document.getElementById('la-total').textContent = _allLeaveApprovals.length;

  document.getElementById('nb-leave-approve').textContent = pending.length;
  document.getElementById('nb-leave-approve').style.display = pending.length>0?'inline-block':'none';

  const pendingEl = document.getElementById('pendingLeaveSection');
  if (!pending.length) {
    pendingEl.innerHTML = '';
  } else {
    pendingEl.innerHTML = `
      <div style="font-size:13px;font-weight:700;color:var(--navy);margin-bottom:10px;display:flex;align-items:center;gap:8px">
        ⏳ Pending Requests <span class="badge b-amber">${pending.length}</span>
      </div>
      ${pending.map(l=>leaveCard(l)).join('')}
    `;
    pending.filter(l => String(l.to_date || '') >= POLICY_2027_FROM).forEach(l => _fillLeaveBalanceCheck(l));
  }

  renderLeaveHistory();
}

// Leave approvals (2027 policy): what approving this request would take from SL/CL, EL, or loss of pay
async function _fillLeaveBalanceCheck(l) {
  const box = document.getElementById('lvchk-' + l.id); if (!box) return;
  try {
    const from = String(l.from_date).slice(0, 10) < POLICY_2027_FROM ? POLICY_2027_FROM : String(l.from_date).slice(0, 10);
    const s = await leaveSummary2027(l.employee_email, from);
    const use = await _monthUsage2027(l.employee_email, from.slice(0, 7), (window._empPatLv || {})[l.employee_email] || 'sunday_only');
    const mon = _lvDate(from).toLocaleString('en-IN', { month: 'long' });
    const b = (t, c) => `<span class="badge" style="background:${c[0]};color:${c[1]};margin-right:6px">${t}</span>`;
    let html = `<b style="color:var(--navy)">Balance on ${fmtDate(from)}:</b> ${s.slLeft} SL/CL · ${s.elLeft} EL${s.onProbation ? ' · on probation' : ''}<div style="margin-top:6px">`;
    if (l.leave_type === 'Half Day') {
      const prior = Math.max(0, use.half - 1);   // this request is already counted in the month
      html += prior < FREE_HALF_DAYS_PER_MONTH
        ? b(`Free half day (${prior + 1} of ${FREE_HALF_DAYS_PER_MONTH} in ${mon})`, ['#e6f6ee', '#0F6E56'])
        : (s.slLeft + s.elLeft >= 0.5 ? b(`0.5 day from ${s.slLeft >= 0.5 ? 'SL/CL' : 'EL'} (${prior + 1} half days in ${mon})`, ['#fff4e0', '#8a5200']) : b('0.5 day loss of pay', ['#fdecea', '#A32D2D']));
    } else if (_isUnpaidLeaveType(l.leave_type) || s.onProbation) {
      html += b(`${l.total_days} day(s) loss of pay${s.onProbation ? ' (probation)' : ''}`, ['#fdecea', '#A32D2D']);
    } else {
      let rem = Number(l.total_days) || 0;
      const sl = Math.min(rem, s.slLeft); rem -= sl;
      const el = Math.min(rem, s.elLeft); rem -= el;
      if (sl) html += b(`${sl} from SL/CL`, ['#e6f6ee', '#0F6E56']);
      if (el) html += b(`${el} from EL`, ['#e8f1fb', '#185FA5']);
      if (rem) html += b(`${rem} loss of pay`, ['#fdecea', '#A32D2D']);
      html += use.full > MAX_LEAVES_PER_MONTH
        ? b(`${use.full} leave days in ${mon}: over ${MAX_LEAVES_PER_MONTH}, needs CEO approval`, ['#fdecea', '#A32D2D'])
        : `<span style="font-size:11px">${use.full} of ${MAX_LEAVES_PER_MONTH} leave days in ${mon}</span>`;
    }
    box.innerHTML = html + '</div>';
  } catch (e) { console.warn('leave balance check', e); box.textContent = 'Could not check the leave balance.'; }
}
function _probBadge(l){
  const pe = (window._empProbEnd||{})[l.employee_email];
  if (pe && String(l.from_date).slice(0,10) < pe) return `<span class="badge b-amber" style="font-size:9px;margin-left:6px" title="Taken during probation — unpaid (deducted)">🟡 Probation · unpaid</span>`;
  return '';
}
function leaveCard(l) {
  return `<div class="leave-action-card" style="margin-bottom:12px">
    <div class="leave-action-head">
      <div>
        <div style="font-size:14px;font-weight:700;color:var(--navy)">${esc(l.employee_name)}${_probBadge(l)}</div>
        <div style="font-size:12px;color:var(--muted);margin-top:3px">
          <span class="badge b-blue" style="margin-right:6px">${esc(l.leave_type)}</span>
          ${fmtDate(l.from_date)} → ${fmtDate(l.to_date)} · <strong>${l.total_days}</strong> day(s)
        </div>
        <div style="font-size:12px;margin-top:6px;color:var(--text)">${esc(l.reason||'—')}</div>
        ${l.specific_dates ? `<div style="font-size:11.5px;color:var(--amber);font-weight:600;margin-top:5px">📅 ${esc(l.specific_dates)}</div>` : ''}
        ${l.attachment_url ? `<div style="margin-top:6px">${l.attachment_url.split(',').map((url,idx)=>`<a href="${url.trim()}" target="_blank" style="font-size:11px;color:var(--blue);margin-right:10px">📎 File ${idx+1}</a>`).join('')}</div>` : ''}
      </div>
      <div>${leaveBadge(l.status)}</div>
    </div>
    ${String(l.to_date || '') >= POLICY_2027_FROM ? `<div id="lvchk-${l.id}" style="margin:2px 0 10px;padding:9px 12px;background:#f7f8fb;border-radius:8px;font-size:12px;color:var(--muted)">Checking leave balance…</div>` : ''}
<div class="leave-action-actions">
      <button class="btn btn-green btn-sm" onclick="approveLeave('${l.id}','Approved')">✅ Approve</button>
      <button class="btn btn-red btn-sm" onclick="approveLeave('${l.id}','Rejected')">❌ Reject</button>
      <button class="btn btn-sm" onclick="deleteLeaveRecord('${l.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg);margin-left:auto">🗑️ Delete</button>
    </div>
  </div>`;
}

function renderLeaveHistory() {
  const search = (document.getElementById('la-search')?.value || '').toLowerCase();
  const typeFilter = document.getElementById('la-type-filter')?.value || 'all';
  const statusFilter = document.getElementById('la-status-filter')?.value || 'all';

  let history = _allLeaveApprovals.filter(l => l.status !== 'Pending');
  if (search) history = history.filter(l => l.employee_name.toLowerCase().includes(search));
  if (typeFilter !== 'all') history = history.filter(l => l.leave_type === typeFilter);
  if (statusFilter !== 'all') history = history.filter(l => l.status === statusFilter);

  const tbody = document.getElementById('leaveHistoryBody');
  if (!history.length) {
    tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;color:var(--muted);padding:30px">No records found</td></tr>';
    return;
  }

  tbody.innerHTML = history.map(l => `<tr>
    <td style="font-weight:600;color:var(--navy)">${esc(l.employee_name)}${_probBadge(l)}</td>
    <td><span class="badge b-blue">${esc(l.leave_type)}</span></td>
    <td style="font-size:12px">${fmtDate(l.from_date)}</td>
    <td style="font-size:12px">${fmtDate(l.to_date)}</td>
    <td style="font-weight:700;text-align:center">${l.total_days||1}</td>
<td style="font-size:12px;color:var(--muted);max-width:160px">${esc((l.reason||'—').substring(0,40))}${l.specific_dates ? `<div style="font-size:10px;color:var(--amber);font-weight:600;margin-top:2px">📅 ${esc(l.specific_dates.substring(0,30))}</div>` : ''}</td>
    <td>${l.attachment_url ? l.attachment_url.split(',').map((url,idx)=>`<a href="${url.trim()}" target="_blank" style="font-size:11px;color:var(--blue);display:block">📎 ${idx+1}</a>`).join('') : '<span style="color:var(--muted);font-size:11px">—</span>'}</td>
    <td>${leaveBadge(l.status)}</td>
    <td style="font-size:12px;color:var(--muted)">${esc(l.approved_by||'—')}</td>
    <td><button class="btn btn-sm" onclick="deleteLeaveRecord('${l.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button></td>
  </tr>`).join('');
}
async function approveLeave(id, status) {
  const { data: leave } = await sb.from('leaves').select('*').eq('id',id).single();
  const { error } = await sb.from('leaves').update({
    status, approved_by: currentUser.name, approved_at: new Date().toISOString()
  }).eq('id',id);
  if (error) { showToast('❌ '+error.message,'err'); return; }
  showToast(`✅ Leave ${status}!`,'ok');
  loadNotifications();
  if (leave) {
    // Create notification for employee
    await createNotification(
      leave.employee_email,
      `${status==='Approved'?'✅':'❌'} Leave ${status} by ${currentUser.name}`,
      `Your ${leave.leave_type} leave (${leave.from_date} to ${leave.to_date}) has been ${status}.`,
      'leave', 'leaves'
    );
    const icon=status==='Approved'?'✅':'❌';
    await sendEmail(leave.employee_email, leave.employee_name,
      `${icon} Leave ${status} — Sayash Vastu`,
      `Dear ${leave.employee_name},\n\nYour ${leave.leave_type} leave has been ${status} by ${currentUser.name}.\n\nPeriod: ${leave.from_date} to ${leave.to_date}\nDays: ${leave.total_days}\n\nLogin for details:\nsayash-vastu-portal.vercel.app`
    );
  }
  loadLeaveApprovals();
}

// ═══════════════════════════════════════════
//  DELETE / TOGGLE HELPERS
// ═══════════════════════════════════════════
// Photo preview in add modal
function previewEmpPhoto(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById('ae-photo-preview').innerHTML = `
      <img src="${e.target.result}" style="width:50px;height:50px;border-radius:50%;object-fit:cover;border:2px solid var(--gold)"/>
      <div>
        <div style="font-size:12px;font-weight:600;color:var(--navy)">${file.name.substring(0,20)}</div>
        <div style="font-size:11px;color:var(--muted)">${(file.size/1024).toFixed(0)} KB</div>
      </div>
    `;
  };
  reader.readAsDataURL(file);
}

// Photo modal
let currentPhotoEmpId = null;
function openPhotoModal(empId, empName, empEmail) {
  currentPhotoEmpId = empId;
  document.getElementById('photoModalName').textContent = empName;
  document.getElementById('photoModalEmail').textContent = empEmail;
  document.getElementById('photoModalAv').textContent = empName.substring(0,2).toUpperCase();
  document.getElementById('photo-file').value = '';
  document.getElementById('photo-modal-preview').innerHTML = `
    <div class="upload-zone-icon">📷</div>
    <div class="upload-zone-text">Click to select photo</div>
    <div class="upload-zone-hint">JPG, PNG — max 2MB</div>`;
  document.getElementById('photoMsg').textContent = '';
  document.getElementById('photoModal').classList.add('open');
}

function previewModalPhoto(input) {
  const file = input.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById('photo-modal-preview').innerHTML = `
      <img src="${e.target.result}" style="width:60px;height:60px;border-radius:50%;object-fit:cover;border:2px solid var(--gold);margin:0 auto;display:block"/>
      <div style="text-align:center;margin-top:8px;font-size:12px;color:var(--muted)">${file.name}</div>`;
  };
  reader.readAsDataURL(file);
}

async function saveEmpPhoto() {
  const file = document.getElementById('photo-file').files[0];
  const msgEl = document.getElementById('photoMsg');
  if (!file) { msgEl.textContent = '⚠️ Please select a photo'; msgEl.style.color = 'var(--red)'; return; }
  if (file.size > 2 * 1024 * 1024) { msgEl.textContent = '❌ File too large (max 2MB)'; msgEl.style.color = 'var(--red)'; return; }
  msgEl.textContent = '⏳ Uploading...'; msgEl.style.color = 'var(--muted)';
  const ext = file.name.split('.').pop();
  const path = `${currentPhotoEmpId}/profile.${ext}`;
  const { error: uploadErr } = await sb.storage.from('employee-photos').upload(path, file, {upsert: true});
  if (uploadErr) { msgEl.textContent = '❌ Upload failed: '+uploadErr.message; msgEl.style.color = 'var(--red)'; return; }
  const { data: urlData } = sb.storage.from('employee-photos').getPublicUrl(path);
  const { error: updateErr } = await sb.from('employees').update({photo_url: urlData.publicUrl}).eq('id', currentPhotoEmpId);
  if (updateErr) { msgEl.textContent = '❌ '+updateErr.message; msgEl.style.color = 'var(--red)'; return; }
  showToast('✅ Photo updated!', 'ok');
  closeModal('photoModal');
  loadEmployees();
  // Update current user if own photo
  if (currentUser && currentUser.id === currentPhotoEmpId) {
    currentUser.photo_url = urlData.publicUrl;
    localStorage.setItem('sv_user', JSON.stringify(currentUser));
    // Update sidebar photo
    const sidebarAvEl2 = document.getElementById('sidebarAv');
    if (sidebarAvEl2) {
      sidebarAvEl2.innerHTML = `<img src="${urlData.publicUrl}?t=${Date.now()}" style="width:36px;height:36px;object-fit:cover;border-radius:50%"/>`;
      sidebarAvEl2.style.background = 'transparent';
    }
    loadEmpDashboard();
  }
}

// Edit Employee
let currentEditEmpId = null;
function openEditEmpModal(empId, empName, empCode, empDept, empDesig, empJoining, empRole) {
  currentEditEmpId = empId;
  document.getElementById('editEmpModalName').textContent = empName;
  document.getElementById('edit-code').value = empCode || '';
  document.getElementById('edit-dept').value = empDept || '';
  document.getElementById('edit-desig').value = empDesig || '';
  document.getElementById('edit-joining').value = empJoining || '';
  document.getElementById('edit-role').value = empRole || 'employee';
  document.getElementById('editEmpMsg').textContent = '';
  document.getElementById('editEmpModal').classList.add('open');
}

async function saveEditEmp() {
  const code = document.getElementById('edit-code').value.trim();
  const dept = document.getElementById('edit-dept').value.trim();
  const desig = document.getElementById('edit-desig').value.trim();
  const joining = document.getElementById('edit-joining').value;
  const role = document.getElementById('edit-role').value;
  const msgEl = document.getElementById('editEmpMsg');

  const { error } = await sb.from('employees').update({
    employee_code: code,
    department: dept,
    designation: desig,
    joining_date: joining || null,
    role: role
  }).eq('id', currentEditEmpId);

  if (error) { msgEl.textContent = '❌ '+error.message; msgEl.style.color = 'var(--red)'; return; }
  showToast('✅ Employee updated!', 'ok');
  closeModal('editEmpModal');
  loadEmployees();
}

// Password change
let currentPassEmpId = null;
function openPassModal(empId, empName, empEmail) {
  currentPassEmpId = empId;
  document.getElementById('passEmpName').textContent = empName;
  document.getElementById('passEmpEmail').textContent = empEmail;
  document.getElementById('new-pass').value = '';
  document.getElementById('passMsg').textContent = '';
  document.getElementById('passModal').classList.add('open');
}

async function savePassword() {
  const newPass = document.getElementById('new-pass').value.trim();
  const msgEl = document.getElementById('passMsg');
  if (!newPass) { msgEl.textContent = '⚠️ Enter a password'; msgEl.style.color = 'var(--red)'; return; }
  if (newPass.length < 6) { msgEl.textContent = '⚠️ Min 6 characters'; msgEl.style.color = 'var(--red)'; return; }
  const { data: hashedPass } = await sb.rpc('hash_password', { p_password: newPass });
  if (!hashedPass) { msgEl.textContent = '❌ Could not secure the password. Please try again.'; msgEl.style.color = 'var(--red)'; return; }
  const { error } = await sb.from('employees').update({ password_hash: hashedPass }).eq('id', currentPassEmpId);
  if (error) { msgEl.textContent = '❌ ' + error.message; msgEl.style.color = 'var(--red)'; return; }
  showToast('✅ Password updated!', 'ok');
  closeModal('passModal');
}

// ═══════════════════════════════════════════
//  TICKETS
// ═══════════════════════════════════════════
let allTickets = [];
let ticketsFilter = 'all';

const SLA_HOURS = { 'Urgent': 4, 'High': 24, 'Medium': 48, 'Low': 72 };

function updateSLAInfo(priority) {
  const slaMap = {
    'Urgent': 'Response in <strong>1hr</strong>, Resolution in <strong>4hrs</strong>',
    'High': 'Response in <strong>4hrs</strong>, Resolution in <strong>24hrs</strong>',
    'Medium': 'Response in <strong>8hrs</strong>, Resolution in <strong>48hrs</strong>',
    'Low': 'Response in <strong>24hrs</strong>, Resolution in <strong>72hrs</strong>'
  };
  const el = document.getElementById('sla-info-box');
  if (el) el.innerHTML = '⏱️ SLA: ' + (slaMap[priority] || slaMap['Medium']);
}

async function loadTickets() {
  const { data: emps } = await sb.from('employees').select('name,email').eq('is_active',true);
  const assignList = document.getElementById('tkAssignList');
  if (assignList && emps) {
    assignList.innerHTML = emps.map(e=>`<option value="${esc(e.name)}">`).join('');
  }

  const isCEO = currentUser.role === 'ceo' || currentUser.role === 'manager';
  let query = sb.from('tickets').select('*').eq('is_archived',false).order('created_at',{ascending:false});
  if (!isCEO) query = query.eq('created_by_email', currentUser.email);
  const { data: tickets } = await query;
  allTickets = tickets || [];

  // Calculate SLA overdue
  const now = new Date();
  allTickets.forEach(t => {
    if (t.status === 'Resolved' || t.status === 'Closed') { t._overdue = false; return; }
    const created = new Date(t.created_at);
    const hrs = (now - created) / 3600000;
    const slaHrs = SLA_HOURS[t.priority] || 48;
    t._overdue = hrs > slaHrs;
    t._hrsOpen = Math.round(hrs);
    t._slaHrs = slaHrs;
  });

  const total = allTickets.length;
  const open = allTickets.filter(t=>t.status==='Open').length;
  const inProg = allTickets.filter(t=>t.status==='In Progress').length;
  const resolved = allTickets.filter(t=>t.status==='Resolved'||t.status==='Closed').length;
  const overdue = allTickets.filter(t=>t._overdue).length;

  document.getElementById('tk-total').textContent = total;
  document.getElementById('tk-open').textContent = open;
  document.getElementById('tk-progress').textContent = inProg;
  document.getElementById('tk-resolved').textContent = resolved;
  document.getElementById('tk-overdue').textContent = overdue;

  const badge = document.getElementById('nb-tickets');
  if (badge) {
    const pending = isCEO ? (open + overdue) : allTickets.filter(t=>t.status==='Open'||t.status==='In Progress').length;
    badge.textContent = pending;
    badge.style.display = pending > 0 ? 'inline-block' : 'none';
  }

  renderTickets();
}

function filterTickets(status) {
  ticketsFilter = status;
  const sel = document.getElementById('tk-filter');
  if (sel && status !== 'overdue') sel.value = status;
  renderTickets();
}

function renderTickets() {
  let filtered = allTickets;
  if (ticketsFilter === 'overdue') filtered = allTickets.filter(t=>t._overdue);
  else if (ticketsFilter !== 'all') filtered = allTickets.filter(t=>t.status===ticketsFilter);

  const el = document.getElementById('ticketsList');
  const isCEO = currentUser.role === 'ceo' || currentUser.role === 'manager';

  if (!filtered.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">🎫</div><div class="empty-title">No tickets found</div><p>All caught up!</p></div>';
    return;
  }

  const priorityColors = {'Low':'b-gray','Medium':'b-blue','High':'b-amber','Urgent':'b-red'};
  const statusColors = {'Open':'b-gold','In Progress':'b-blue','Resolved':'b-green','Closed':'b-gray'};

  el.innerHTML = filtered.map(t => {
    const isOverdue = t._overdue;
    const slaWarning = isOverdue ? `<span class="badge b-red" style="font-size:10px">⚠️ SLA Breached ${t._hrsOpen}h/${t._slaHrs}h</span>` :
      (t.status !== 'Resolved' && t.status !== 'Closed') ? `<span style="font-size:10px;color:var(--muted)">⏱️ ${t._hrsOpen}h / ${t._slaHrs}h SLA</span>` : '';

    return `<div style="padding:14px 18px;border-bottom:1px solid var(--border);${isOverdue?'background:#fdf0ee;':''}${t.status==='Resolved'||t.status==='Closed'?'opacity:0.7':''}">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px">
        <div style="flex:1;cursor:pointer" onclick="openTicketDetail('${t.id}')">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap">
            <span style="font-size:11px;font-weight:700;color:var(--muted)">#${t.ticket_number}</span>
            <span style="font-size:13px;font-weight:700;color:var(--navy)">${esc(t.title)}</span>
            <span class="badge ${priorityColors[t.priority]||'b-gray'}" style="font-size:10px">${t.priority}</span>
            <span class="badge ${statusColors[t.status]||'b-gray'}" style="font-size:10px">${t.status}</span>
            ${slaWarning}
          </div>
          <div style="font-size:12px;color:var(--muted);margin-bottom:6px">${esc(t.description||'').substring(0,100)}${(t.description||'').length>100?'...':''}</div>
          <div style="display:flex;gap:12px;flex-wrap:wrap;font-size:11px;color:var(--muted)">
            <span>📂 ${esc(t.category)}</span>
            <span>👤 By: ${esc(t.created_by_name)}</span>
            ${t.assigned_to_name?`<span>→ Assigned: ${esc(t.assigned_to_name)}</span>`:''}
            <span>🕐 ${new Date(t.created_at).toLocaleDateString('en-IN')}</span>
          </div>
          ${t.resolution_note?`<div style="margin-top:8px;padding:8px;background:var(--green-bg);border-radius:6px;font-size:12px;color:var(--green)">✅ Resolution: ${esc(t.resolution_note)}</div>`:''}
          ${t.rating?`<div style="margin-top:6px;font-size:12px">${'⭐'.repeat(t.rating)} <span style="color:var(--muted);font-size:11px">${esc(t.employee_feedback||'')}</span></div>`:''}
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;flex-shrink:0">
          ${isCEO && t.status==='Open'?`<button class="btn btn-primary btn-sm" onclick="updateTicketStatus('${t.id}','In Progress')">⚡ Start</button>`:''}
          ${isCEO && (t.status==='Open'||t.status==='In Progress')?`<button class="btn btn-green btn-sm" onclick="resolveTicket('${t.id}')">✅ Resolve</button>`:''}
          ${isCEO && t.status==='Resolved'?`<button class="btn btn-outline btn-sm" onclick="updateTicketStatus('${t.id}','Closed')">🔒 Close</button>`:''}
          ${!isCEO && t.status==='Resolved' && !t.rating?`<button class="btn btn-gold btn-sm" onclick="rateTicket('${t.id}')">⭐ Rate</button>`:''}
          ${!isCEO && (t.status==='Open'||t.status==='In Progress')?`<button class="btn btn-outline btn-sm" onclick="openTicketDetail('${t.id}')">💬 View</button>`:''}
          ${isCEO?`<button class="btn btn-sm" onclick="deleteTicket('${t.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>`:''}
        </div>
      </div>
    </div>`;
  }).join('');
}

async function openTicketDetail(ticketId) {
  const t = allTickets.find(x=>x.id===ticketId);
  if (!t) return;
  const isCEO = currentUser.role === 'ceo' || currentUser.role === 'manager';

  // Load comments
  const { data: comments } = await sb.from('ticket_comments').select('*')
    .eq('ticket_id', ticketId).order('created_at',{ascending:true});

  const priorityColors = {'Low':'b-gray','Medium':'b-blue','High':'b-amber','Urgent':'b-red'};
  const statusColors = {'Open':'b-gold','In Progress':'b-blue','Resolved':'b-green','Closed':'b-gray'};

  document.getElementById('ticketDetailContent').innerHTML = `
    <div style="padding:14px;background:#f8f9fc;border-radius:10px;margin-bottom:16px">
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px">
        <span style="font-size:12px;font-weight:700;color:var(--muted)">#${t.ticket_number}</span>
        <span style="font-size:15px;font-weight:700;color:var(--navy)">${esc(t.title)}</span>
        <span class="badge ${priorityColors[t.priority]||'b-gray'}">${t.priority}</span>
        <span class="badge ${statusColors[t.status]||'b-gray'}">${t.status}</span>
        ${t._overdue?'<span class="badge b-red">⚠️ SLA Breached</span>':''}
      </div>
      <div style="font-size:13px;color:var(--text);line-height:1.6;margin-bottom:10px">${esc(t.description||'')}</div>
      <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:var(--muted)">
        <span>📂 ${esc(t.category)}</span>
        <span>👤 ${esc(t.created_by_name)}</span>
        ${t.assigned_to_name?`<span>→ ${esc(t.assigned_to_name)}</span>`:''}
        <span>🕐 ${new Date(t.created_at).toLocaleDateString('en-IN')}</span>
      </div>
      ${t.resolution_note?`<div style="margin-top:10px;padding:10px;background:var(--green-bg);border-radius:8px;font-size:12px;color:var(--green)">✅ <strong>Resolution:</strong> ${esc(t.resolution_note)}</div>`:''}
    </div>

    <!-- Comments Thread -->
    <div style="margin-bottom:14px">
      <div style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:10px">💬 Comments</div>
      <div id="commentThread" style="display:flex;flex-direction:column;gap:10px;max-height:250px;overflow-y:auto;margin-bottom:12px">
        ${(!comments||!comments.length)?'<div style="text-align:center;color:var(--muted);font-size:12px;padding:16px">No comments yet</div>':
          comments.map(c=>`
            <div style="display:flex;gap:10px;${c.is_internal?'opacity:0.7':''}">
              <div class="av" style="background:var(--navy);width:28px;height:28px;font-size:10px;flex-shrink:0">${esc(c.commented_by_name||'?').substring(0,2).toUpperCase()}</div>
              <div style="flex:1">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
                  <span style="font-size:12px;font-weight:700;color:var(--navy)">${esc(c.commented_by_name)}</span>
                  ${c.is_internal?'<span class="badge b-gray" style="font-size:9px">Internal</span>':''}
                  <span style="font-size:10px;color:var(--muted)">${new Date(c.created_at).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</span>
                </div>
                <div style="font-size:13px;color:var(--text);background:var(--bg);padding:8px 12px;border-radius:8px;line-height:1.5">${esc(c.comment)}</div>
              </div>
            </div>
          `).join('')
        }
      </div>

      <!-- Add Comment -->
      ${t.status!=='Closed'?`
      <div>
        <textarea id="new-comment" placeholder="Add a comment..." style="width:100%;padding:10px;border:1.5px solid var(--border);border-radius:8px;font-family:Manrope,sans-serif;font-size:13px;resize:vertical;min-height:70px;outline:none"></textarea>
        <div style="display:flex;gap:8px;margin-top:8px;align-items:center">
          <button class="btn btn-gold btn-sm" onclick="addTicketComment('${t.id}', false)">💬 Add Comment</button>
          ${isCEO?`<button class="btn btn-outline btn-sm" onclick="addTicketComment('${t.id}', true)">🔒 Internal Note</button>`:''}
          <span id="commentMsg" style="font-size:11px;font-weight:600"></span>
        </div>
      </div>`:'<div style="text-align:center;color:var(--muted);font-size:12px;padding:10px">Ticket is closed</div>'}
    </div>

    <!-- CEO Actions -->
    ${isCEO?`
    <div style="border-top:1px solid var(--border);padding-top:14px;display:flex;gap:8px;flex-wrap:wrap">
      ${t.status==='Open'?`<button class="btn btn-primary btn-sm" onclick="updateTicketStatus('${t.id}','In Progress');closeModal('ticketDetailModal');loadTickets()">⚡ Start Working</button>`:''}
      ${(t.status==='Open'||t.status==='In Progress')?`<button class="btn btn-green btn-sm" onclick="resolveTicketFromModal('${t.id}')">✅ Mark Resolved</button>`:''}
      ${t.status==='Resolved'?`<button class="btn btn-outline btn-sm" onclick="updateTicketStatus('${t.id}','Closed');closeModal('ticketDetailModal');loadTickets()">🔒 Close Ticket</button>`:''}
    </div>`:''}
  `;

  document.getElementById('ticketDetailModal').classList.add('open');
}

async function addTicketComment(ticketId, isInternal) {
  const comment = document.getElementById('new-comment').value.trim();
  const msgEl = document.getElementById('commentMsg');
  if (!comment) { msgEl.textContent = '⚠️ Enter a comment'; msgEl.style.color = 'var(--red)'; return; }

  const { error } = await sb.from('ticket_comments').insert({
    ticket_id: ticketId,
    comment,
    commented_by_name: currentUser.name,
    commented_by_email: currentUser.email,
    is_internal: isInternal
  });

  if (error) { msgEl.textContent = '❌ ' + error.message; msgEl.style.color = 'var(--red)'; return; }
  msgEl.textContent = '✅ Added!'; msgEl.style.color = 'var(--green)';
  document.getElementById('new-comment').value = '';
  setTimeout(() => msgEl.textContent = '', 2000);
  openTicketDetail(ticketId); // Refresh
}

async function resolveTicketFromModal(ticketId) {
  const note = prompt('Resolution note (what was done):');
  if (note === null) return;
  const ticket = allTickets.find(t=>t.id===ticketId);
  await sb.from('tickets').update({
    status: 'Resolved',
    resolution_note: note,
    resolved_by_name: currentUser.name,
    resolved_at: new Date().toISOString()
  }).eq('id', ticketId);
  if (ticket && ticket.created_by_email !== currentUser.email) {
    await sendEmail(ticket.created_by_email, ticket.created_by_name,
      'Your Ticket Has Been Resolved — Sayash Vastu',
      `Dear ${ticket.created_by_name},

Your ticket "${ticket.title}" has been resolved.

Resolution: ${note}
Resolved by: ${currentUser.name}

Please login to rate your experience.`,
      'Ticket Resolved', 'https://sayash-vastu-portal.vercel.app', 'Rate & View →'
    );
  }
  closeModal('ticketDetailModal');
  showToast('✅ Ticket resolved!', 'ok');
  loadTickets();
}

async function rateTicket(ticketId) {
  const rating = prompt('Rate this resolution (1-5 stars):');
  if (!rating || isNaN(rating) || rating < 1 || rating > 5) { showToast('⚠️ Enter 1-5', 'err'); return; }
  const feedback = prompt('Any feedback? (optional):');
  await sb.from('tickets').update({
    rating: parseInt(rating),
    employee_feedback: feedback || ''
  }).eq('id', ticketId);
  showToast('✅ Thank you for your feedback!', 'ok');
  loadTickets();
}

async function createTicket() {
  const title = document.getElementById('tk-title').value.trim();
  const category = document.getElementById('tk-category').value;
  const priority = document.getElementById('tk-priority').value;
  const assignName = document.getElementById('tk-assign-name').value.trim();
  const desc = document.getElementById('tk-desc').value.trim();
  const msgEl = document.getElementById('tkMsg');

  if (!title || !desc) { msgEl.textContent='⚠️ Title aur description required'; msgEl.style.color='var(--red)'; return; }

  let assignEmail = null;
  if (assignName) {
    const { data: emp } = await sb.from('employees').select('email').eq('name', assignName).single();
    if (emp) assignEmail = emp.email;
  }

  const slaHrs = SLA_HOURS[priority] || 48;

  const { data: newTicket, error } = await sb.from('tickets').insert({
    title, description: desc, category, priority,
    status: 'Open',
    sla_hours: slaHrs,
    created_by_email: currentUser.email,
    created_by_name: currentUser.name,
    assigned_to_email: assignEmail || CEO_EMAIL,
    assigned_to_name: assignName || 'CEO Admin'
  }).select().single();

  if (error) { msgEl.textContent='❌ '+error.message; msgEl.style.color='var(--red)'; return; }

  // Email notification
  const notifyEmail = assignEmail || CEO_EMAIL;
  const notifyName = assignName || 'CEO Admin';
  await sendEmail(notifyEmail, notifyName,
    `🎫 New Ticket #${newTicket?.ticket_number||''} — ${priority} Priority`,
    `Dear ${notifyName},

A new ticket has been raised.

Title: ${title}
Category: ${category}
Priority: ${priority}
Raised by: ${currentUser.name}
SLA: Resolve within ${slaHrs} hours

Description: ${desc}

Please login to view and respond.`,
    'Ticket', 'https://sayash-vastu-portal.vercel.app', 'View Ticket →'
  );

  msgEl.textContent='✅ Ticket submitted!'; msgEl.style.color='var(--green)';
  showToast('✅ Ticket created!','ok');
  document.getElementById('tk-title').value='';
  document.getElementById('tk-desc').value='';
  document.getElementById('tk-assign-name').value='';
  loadTickets();
  setTimeout(()=>msgEl.textContent='',4000);
}

async function updateTicketStatus(ticketId, status) {
  await sb.from('tickets').update({ status }).eq('id', ticketId);
  showToast('✅ Ticket updated!','ok');
  loadTickets();
}

async function resolveTicket(ticketId) {
  const note = prompt('Resolution note (what was done):');
  if (note === null) return;
  const ticket = allTickets.find(t=>t.id===ticketId);
  await sb.from('tickets').update({
    status: 'Resolved', resolution_note: note,
    resolved_by_name: currentUser.name,
    resolved_at: new Date().toISOString()
  }).eq('id', ticketId);
  if (ticket && ticket.created_by_email !== currentUser.email) {
    await sendEmail(ticket.created_by_email, ticket.created_by_name,
      'Your Ticket Has Been Resolved — Sayash Vastu',
      `Dear ${ticket.created_by_name},

Your ticket "${ticket.title}" has been resolved.

Resolution: ${note}
Resolved by: ${currentUser.name}

Please login to rate your experience.`,
      'Ticket Resolved', 'https://sayash-vastu-portal.vercel.app', 'Rate & View →'
    );
  }
  if (ticket && ticket.created_by_email !== currentUser.email) {
    await createNotification(
      ticket.created_by_email,
      `✅ Ticket resolved — ${ticket.title}`,
      `Your ticket has been resolved by ${currentUser.name}. Please rate your experience.`,
      'ticket', 'tickets'
    );
  }
  showToast('✅ Ticket resolved!','ok');
  loadTickets();
}

async function deleteTicket(ticketId) {
  if (!confirm('Delete this ticket?')) return;
  const { error } = await sb.from('tickets').update({is_archived: true}).eq('id', ticketId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Ticket archived!', 'ok');
  loadTickets();
}

async function exportTicketsPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const list = allTickets || [];
  const cnt = f => list.filter(f).length;
  let y = await _pdfHeader(doc, 'TICKETS REPORT', {
    left: [['Total Tickets', String(list.length)]],
    right: [['Generated On', new Date().toLocaleDateString('en-IN')]]
  });
  y = _pdfSummary(doc, y, ['TOTAL', 'OPEN', 'RESOLVED', 'SLA BREACHED'],
    [list.length, cnt(t => !/resolved|closed/i.test(t.status || '')), cnt(t => /resolved|closed/i.test(t.status || '')), cnt(t => t._overdue)],
    [_PDF.NAVY, _PDF.AMBER, _PDF.GREEN, _PDF.RED]);
  const rows = list.map(t => [String(t.ticket_number || ''), t.title || '', t.category || '', t.priority || '', t.status || '', t._overdue ? 'BREACHED' : 'OK']);
  y = _pdfTable(doc, y, 'TICKET DETAILS', ['#', 'Title', 'Category', 'Priority', 'Status', 'SLA'], [10, 70, 30, 20, 25, 20], rows,
    (i, v) => i === 5 ? (v === 'BREACHED' ? _PDF.RED : _PDF.GREEN) : null);
  _pdfFinish(doc, y);
  doc.save('SayashVastu_Tickets.pdf');
  showToast('✅ Tickets PDF exported!', 'ok');
}

// ═══════════════════════════════════════════
//  PROJECTS
// ═══════════════════════════════════════════
async function loadProjects() {
  const isCEO = currentUser.role === 'ceo' || currentUser.role === 'manager';
  const addPanel = document.getElementById('addProjectPanel');
  if (addPanel) addPanel.style.display = isCEO ? 'block' : 'none';

  // Load employees for member selection (CEO only)
  if (isCEO) {
    const { data: emps } = await sb.from('employees').select('name,email').eq('is_active',true);
    const membersList = document.getElementById('proj-members-list');
    if (membersList && emps) {
      membersList.innerHTML = emps.map(e => `
        <label style="display:flex;align-items:center;gap:6px;padding:6px 10px;background:var(--bg);border-radius:6px;cursor:pointer;font-size:12px">
          <input type="checkbox" value="${esc(e.email)}" data-name="${esc(e.name)}" style="cursor:pointer"/>
          ${esc(e.name)}
        </label>
      `).join('');
    }
  }

  const { data: projects } = await sb.from('projects').select('*').order('created_at',{ascending:false});
  const el = document.getElementById('projectsList');

  if (!projects || !projects.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">🗂️</div><div class="empty-title">No projects yet</div><p>CEO will add projects here</p></div>';
    return;
  }

  const statusColors = {
    'In Progress': 'b-blue',
    'Not Started': 'b-gray',
    'On Hold': 'b-amber',
    'Completed': 'b-green'
  };

  el.innerHTML = projects.map(p => {
    const members = Array.isArray(p.assigned_to) ? p.assigned_to : [];
    const today = new Date(); today.setHours(0,0,0,0);
    const endDate = p.end_date ? new Date(p.end_date) : null;
    const isOverdue = endDate && today > endDate && p.status !== 'Completed';
    return `<div class="panel" style="margin-bottom:14px;${isOverdue?'border-left:3px solid var(--red)':''}">
      <div class="panel-head">
        <div>
          <div style="display:flex;align-items:center;gap:10px">
            <div class="panel-title">🗂️ ${esc(p.project_name)}</div>
            <span class="badge ${statusColors[p.status]||'b-gray'}">${esc(p.status)}</span>
            ${isOverdue?'<span class="badge b-red">⚠️ Overdue</span>':''}
          </div>
          ${p.description?`<div style="font-size:12px;color:var(--muted);margin-top:4px">${esc(p.description)}</div>`:''}
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          ${(isCEO || members.some(m=>m.email===currentUser.email))?`<button class="btn btn-primary btn-sm" onclick="openProjectUpdate('${p.id}','${esc(p.project_name)}','${esc(p.description||'')}','${esc(p.status)}')">✏️ Update</button>`:''}
          ${isCEO?`<button class="btn btn-sm" onclick="deleteProject('${p.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>`:''}
        </div>
      </div>
      <div class="panel-body" style="padding-top:10px">
        <div style="display:flex;align-items:center;gap:20px;flex-wrap:wrap;margin-bottom:8px">
          <div style="font-size:12px;color:var(--muted)">
            📅 <strong>Start:</strong> ${fmtDate(p.start_date)} &nbsp;|&nbsp; 
            🏁 <strong>End:</strong> <span style="color:${isOverdue?'var(--red)':'var(--text)'};font-weight:${isOverdue?'700':'400'}">${fmtDate(p.end_date)}</span>
          </div>
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span style="font-size:11px;color:var(--muted);font-weight:600">TEAM:</span>
            ${members.length ? members.map(m=>`
              <div style="display:flex;align-items:center;gap:5px;background:var(--bg);padding:3px 8px;border-radius:20px;${m.email===currentUser.email?'border:1px solid var(--gold)':''}">
                <div class="av" style="width:20px;height:20px;font-size:8px;background:${m.email===currentUser.email?'var(--gold)':'var(--navy)'};color:${m.email===currentUser.email?'var(--navy)':'#fff'}">${esc(m.name||'').substring(0,2).toUpperCase()}</div>
                <span style="font-size:11px;color:var(--navy);font-weight:600">${esc(m.name||'')}${m.email===currentUser.email?' (You)':''}</span>
              </div>
            `).join('') : '<span style="font-size:11px;color:var(--muted)">No members assigned</span>'}
          </div>
        </div>
        ${p.file_url ? `<div style="margin-bottom:8px"><a href="${p.file_url}" target="_blank" class="file-chip">📎 ${esc(p.file_name||'Attached File')}</a></div>` : ''}
        ${p.last_update ? `<div style="padding:8px 12px;background:var(--bg);border-radius:8px;font-size:12px;border-left:3px solid var(--blue)"><span style="font-weight:700;color:var(--navy)">Latest Update: </span><span style="color:var(--muted)">${esc(p.last_update)}</span>${p.updated_by?`<span style="font-size:10px;color:var(--muted)"> — ${esc(p.updated_by)}</span>`:''}</div>` : ''}
      </div>
    </div>`;
  }).join('');
}

async function addProject() {
  const name = document.getElementById('proj-name').value.trim();
  const status = document.getElementById('proj-status').value;
  const start = document.getElementById('proj-start').value;
  const end = document.getElementById('proj-end').value;
  const desc = document.getElementById('proj-desc').value.trim();
  const msgEl = document.getElementById('projMsg');

  if (!name) { msgEl.textContent='⚠️ Project name required'; msgEl.style.color='var(--red)'; return; }

  // Get selected members
  const checkboxes = document.querySelectorAll('#proj-members-list input[type=checkbox]:checked');
  const members = Array.from(checkboxes).map(cb => ({ email: cb.value, name: cb.dataset.name }));

  // Upload file if selected
  const projFile = document.getElementById('proj-file');
  let projFileUrl = null; let projFileName = null;
  if (projFile && projFile.files[0]) {
    const f = projFile.files[0];
    msgEl.textContent='⏳ Uploading file...'; msgEl.style.color='var(--muted)';
    const path = `projects/${Date.now()}_${f.name.replace(/[^a-z0-9.]/gi,'_')}`;
    const { error: uploadErr } = await sb.storage.from('Task-Files').upload(path, f, {upsert: false});
    if (!uploadErr) {
const { data: urlData } = sb.storage.from('Task-Files').getPublicUrl(path);
      projFileUrl = urlData.publicUrl;
      projFileName = f.name;
    }
  }

  const { error } = await sb.from('projects').insert({
    project_name: name, status, start_date: start||null, end_date: end||null,
    description: desc, assigned_to: members,
    file_url: projFileUrl, file_name: projFileName,
    created_by_name: currentUser.name, created_by_email: currentUser.email
  });

  if (error) { msgEl.textContent='❌ '+error.message; msgEl.style.color='var(--red)'; return; }
  msgEl.textContent='✅ Project added!'; msgEl.style.color='var(--green)';
  showToast('✅ Project added!','ok');
  document.getElementById('proj-name').value='';
  document.getElementById('proj-desc').value='';
  if (projFile) { projFile.value=''; }
  document.getElementById('proj-file-preview').innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;justify-content:center">
      <span style="font-size:20px">📎</span>
      <div><div class="upload-zone-text">Click to attach file</div><div class="upload-zone-hint">PDF, Image, Excel, DWG — max 10MB</div></div>
    </div>`;
  loadProjects();
  setTimeout(()=>msgEl.textContent='',3000);
}

async function deleteProject(id) {
  if (!confirm('Delete this project?')) return;
  await sb.from('projects').delete().eq('id',id);
  showToast('✅ Project deleted!','ok');
  loadProjects();
}

let currentProjectId = null;
function openProjectUpdate(projId, projName, projDesc, projStatus) {
  currentProjectId = projId;
  document.getElementById('puProjectName').textContent = projName;
  document.getElementById('puProjectDesc').textContent = projDesc || 'No description';
  document.getElementById('pu-status').value = projStatus || 'In Progress';
  document.getElementById('pu-comment').value = '';
  document.getElementById('puMsg').textContent = '';
  document.getElementById('projectUpdateModal').classList.add('open');
}

async function saveProjectUpdate() {
  const status = document.getElementById('pu-status').value;
  const comment = document.getElementById('pu-comment').value.trim();
  const msgEl = document.getElementById('puMsg');
  if (!comment) { msgEl.textContent = '⚠️ Please add a comment'; msgEl.style.color = 'var(--red)'; return; }
  
  const { error } = await sb.from('projects').update({
    status: status,
    last_update: comment,
    updated_by: currentUser.name,
    updated_at: new Date().toISOString()
  }).eq('id', currentProjectId);
  
  if (error) { msgEl.textContent = '❌ ' + error.message; msgEl.style.color = 'var(--red)'; return; }
  showToast('✅ Project updated!', 'ok');
  closeModal('projectUpdateModal');
  loadProjects();
}

// ═══════════════════════════════════════════
//  HELP REQUESTS
// ═══════════════════════════════════════════
async function loadHelpRequests() {
  // Load employee names for autocomplete
  const { data: emps } = await sb.from('employees').select('name,email').eq('is_active',true);
  const helpList = document.getElementById('helpNameList');
  if (helpList && emps) {
    helpList.innerHTML = emps.filter(e=>e.email!==currentUser.email).map(e=>`<option value="${esc(e.name)}" data-email="${esc(e.email)}">`).join('');
  }

  // Load projects for autocomplete
  const { data: projs } = await sb.from('projects').select('project_name');
  const projList = document.getElementById('helpProjectList');
  if (projList && projs) {
    projList.innerHTML = projs.map(p=>`<option value="${esc(p.project_name)}">`).join('');
  }

  // Help badge count
  const { data: incoming } = await sb.from('help_requests').select('*')
    .eq('to_email', currentUser.email).eq('is_resolved', false);
  const badge = document.getElementById('nb-help');
  if (badge) {
    const count = (incoming||[]).length;
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-block' : 'none';
  }

  // Render incoming requests
  const inEl = document.getElementById('incomingHelp');
  if (!incoming || !incoming.length) {
    inEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px">No pending help requests</div>';
  } else {
    inEl.innerHTML = incoming.map(h => `
      <div style="padding:12px;background:var(--bg);border-radius:10px;margin-bottom:10px;border-left:3px solid var(--gold)">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:10px">
          <div>
            <div style="font-size:13px;font-weight:600;color:var(--navy)">📌 ${esc(h.from_name)} needs your help</div>
            ${h.project_name?`<div style="font-size:11px;color:var(--muted);margin-top:3px">Project: ${esc(h.project_name)}</div>`:''}
            <div style="font-size:12px;color:var(--text);margin-top:6px;padding:8px;background:#fff;border-radius:6px">${esc(h.message||'')}</div>
            <div style="font-size:10px;color:var(--muted);margin-top:6px">${new Date(h.created_at).toLocaleDateString('en-IN')}</div>
          </div>
          <button class="btn btn-green btn-sm" onclick="resolveHelp('${h.id}')">✅ Done</button>
        </div>
      </div>
    `).join('');
  }

  // My sent requests
  const { data: sent } = await sb.from('help_requests').select('*')
    .eq('from_email', currentUser.email).order('created_at',{ascending:false}).limit(10);
  const sentEl = document.getElementById('sentHelp');
  if (!sent || !sent.length) {
    sentEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px">No requests sent yet</div>';
  } else {
    sentEl.innerHTML = sent.map(h => `
      <div style="padding:12px;background:var(--bg);border-radius:10px;margin-bottom:10px;border-left:3px solid ${h.is_resolved?'var(--green)':'var(--blue)'}">
        <div style="display:flex;align-items:flex-start;justify-content:space-between">
          <div>
            <div style="font-size:13px;font-weight:600;color:var(--navy)">To: ${esc(h.to_name)}</div>
            ${h.project_name?`<div style="font-size:11px;color:var(--muted);margin-top:2px">Project: ${esc(h.project_name)}</div>`:''}
            <div style="font-size:12px;color:var(--text);margin-top:6px">${esc(h.message||'')}</div>
          </div>
          <span class="badge ${h.is_resolved?'b-green':'b-blue'}">${h.is_resolved?'✅ Resolved':'⏳ Pending'}</span>
        </div>
      </div>
    `).join('');
  }
}

function previewProjFile(input) {
  const file = input.files[0];
  if (!file) return;
  document.getElementById('proj-file-preview').innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;justify-content:center">
      <span style="font-size:20px">📎</span>
      <div>
        <div style="font-size:12px;font-weight:600;color:var(--navy)">${file.name}</div>
        <div style="font-size:11px;color:var(--muted)">${(file.size/1024).toFixed(0)} KB</div>
      </div>
    </div>`;
}

function previewHelpFile(input) {
  const file = input.files[0];
  if (!file) return;
  document.getElementById('help-file-preview').innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;justify-content:center">
      <span style="font-size:20px">📎</span>
      <div>
        <div style="font-size:12px;font-weight:600;color:var(--navy)">${file.name}</div>
        <div style="font-size:11px;color:var(--muted)">${(file.size/1024).toFixed(0)} KB</div>
      </div>
    </div>`;
}

async function sendHelpRequest() {
  const toName = document.getElementById('help-to-name').value.trim();
  const project = document.getElementById('help-project').value.trim();
  const message = document.getElementById('help-message').value.trim();
  const msgEl = document.getElementById('helpMsg');
  const fileInput = document.getElementById('help-file');
  const file = fileInput ? fileInput.files[0] : null;

  if (!toName || !message) { msgEl.textContent='⚠️ Fill all fields'; msgEl.style.color='var(--red)'; return; }

  // Find email from name
  const { data: emp } = await sb.from('employees').select('name,email').eq('name',toName).single();
  if (!emp) { msgEl.textContent='⚠️ Employee not found'; msgEl.style.color='var(--red)'; return; }

  // Upload file if selected
  let fileUrl = null; let fileName = null;
  if (file) {
    if (file.size > 10 * 1024 * 1024) { msgEl.textContent='❌ File too large (max 10MB)'; msgEl.style.color='var(--red)'; return; }
    msgEl.textContent='⏳ Uploading file...'; msgEl.style.color='var(--muted)';
    const path = `help-requests/${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi,'_')}`;
    const { error: uploadErr } = await sb.storage.from('Task-Files').upload(path, file, {upsert: false});
    if (!uploadErr) {
      const { data: urlData } = sb.storage.from('Task-Files').getPublicUrl(path);
      fileUrl = urlData.publicUrl;
      fileName = file.name;
    }
  }

  const { error } = await sb.from('help_requests').insert({
    from_email: currentUser.email, from_name: currentUser.name,
    to_email: emp.email, to_name: emp.name,
    project_name: project, message,
    file_url: fileUrl, file_name: fileName
  });

  if (error) { msgEl.textContent='❌ '+error.message; msgEl.style.color='var(--red)'; return; }

  // Send email notification
  await sendEmail(emp.email, emp.name,
    'Help Request from ' + currentUser.name + ' — Sayash Vastu',
    `Dear ${emp.name},

${currentUser.name} has requested your help.

Project: ${project||'—'}
Message: ${message}

Please login to view and respond.

Regards,
Sayash Vastu Portal`,
    'Help Request', 'https://sayash-vastu-portal.vercel.app', 'View Request →'
  );

  msgEl.textContent='✅ Help request sent!'; msgEl.style.color='var(--green)';
  showToast('✅ Help request pinned!','ok');
  document.getElementById('help-to-name').value='';
  document.getElementById('help-project').value='';
  document.getElementById('help-message').value='';
  if (fileInput) fileInput.value='';
  document.getElementById('help-file-preview').innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;justify-content:center">
      <span style="font-size:20px">📎</span>
      <div>
        <div class="upload-zone-text">Click to attach file</div>
        <div class="upload-zone-hint">PDF, Image, Excel, Word, DWG — max 10MB</div>
      </div>
    </div>`;
  loadHelpRequests();
  setTimeout(()=>msgEl.textContent='',4000);
}

async function resolveHelp(id) {
  await sb.from('help_requests').update({is_resolved:true}).eq('id',id);
  showToast('✅ Marked as resolved!','ok');
  loadHelpRequests();
}

// ═══════════════════════════════════════════
//  HOLIDAYS
// ═══════════════════════════════════════════
async function loadHolidays() {
  // Show add panel for CEO
  const addPanel = document.getElementById('addHolidayPanel');
  if (addPanel) addPanel.style.display = (currentUser.role==='ceo'||currentUser.role==='manager') ? 'block' : 'none';

  // Show only the current year's holidays (older years stay in the database for attendance and payroll history)
  const _yr = new Date().getFullYear();
  const { data } = await sb.from('holidays').select('*').gte('date', _yr + '-01-01').lte('date', _yr + '-12-31').order('date', {ascending: true});
  document.querySelectorAll('.panel-title').forEach(el => { if (/Holiday List/.test(el.textContent)) el.textContent = '🗓️ Holiday List — ' + _yr; });
  document.querySelectorAll('p').forEach(el => { if (/^Company holiday calendar/.test(el.textContent.trim())) el.textContent = 'Company holiday calendar for ' + _yr; });
  const tbody = document.getElementById('holidaysBody');
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const today = new Date(); today.setHours(0,0,0,0);

  if (!data || !data.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:30px;color:var(--muted)">No holidays found</td></tr>';
    return;
  }

  tbody.innerHTML = data.map((h, i) => {
    const hDate = new Date(h.date);
    const isPast = hDate < today;
    const isToday = hDate.toDateString() === today.toDateString();
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `<tr style="${isToday?'background:#fdf6e3':isPast?'opacity:0.5':''}">
      <td style="font-size:11px;color:var(--muted)">${i+1}</td>
      <td style="font-weight:600;color:var(--navy)">${esc(h.title)}${isToday?' 🎉':''}</td>
      <td style="font-size:12px">${hDate.getDate()} ${months[hDate.getMonth()]} ${hDate.getFullYear()}</td>
      <td style="font-size:12px">${days[hDate.getDay()]}</td>
      <td><span class="badge ${h.type==='National'?'b-blue':h.type==='Festival'?'b-gold':'b-gray'}">${h.type}</span></td>
    </tr>`;
  }).join('');

  // Summary
  const national = data.filter(h=>h.type==='National').length;
  const festival = data.filter(h=>h.type==='Festival').length;
  const remaining = data.filter(h=>new Date(h.date)>=today).length;
  document.getElementById('holidaySummary').innerHTML = `
    <div style="display:flex;justify-content:space-between;padding:10px;background:var(--bg);border-radius:8px">
      <span style="font-size:12px;color:var(--muted)">Total Holidays</span>
      <span style="font-size:13px;font-weight:700;color:var(--navy)">${data.length}</span>
    </div>
    <div style="display:flex;justify-content:space-between;padding:10px;background:var(--bg);border-radius:8px">
      <span style="font-size:12px;color:var(--muted)">National</span>
      <span style="font-size:13px;font-weight:700;color:var(--blue)">${national}</span>
    </div>
    <div style="display:flex;justify-content:space-between;padding:10px;background:var(--bg);border-radius:8px">
      <span style="font-size:12px;color:var(--muted)">Festival</span>
      <span style="font-size:13px;font-weight:700;color:var(--amber)">${festival}</span>
    </div>
    <div style="display:flex;justify-content:space-between;padding:10px;background:#e6f5ee;border-radius:8px">
      <span style="font-size:12px;color:var(--green);font-weight:600">Remaining</span>
      <span style="font-size:13px;font-weight:700;color:var(--green)">${remaining}</span>
    </div>
  `;

  // Upcoming holidays
  const upcoming = data.filter(h=>new Date(h.date)>=today).slice(0,3);
  const upEl = document.getElementById('upcomingHolidays');
  if (!upcoming.length) {
    upEl.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:12px;padding:16px">No upcoming holidays</div>';
  } else {
    const months2 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    upEl.innerHTML = upcoming.map(h => {
      const hDate = new Date(h.date);
      const diff = Math.ceil((hDate-today)/(1000*60*60*24));
      return `<div style="display:flex;align-items:center;gap:10px;padding:10px 16px;border-bottom:1px solid #f5f6fa">
        <div style="width:40px;height:40px;border-radius:8px;background:${h.type==='National'?'var(--blue-bg)':'var(--amber-bg)'};display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0">
          <div style="font-size:14px;font-weight:800;color:${h.type==='National'?'var(--blue)':'var(--amber)'}">${hDate.getDate()}</div>
          <div style="font-size:8px;color:${h.type==='National'?'var(--blue)':'var(--amber)'}">${months2[hDate.getMonth()]}</div>
        </div>
        <div style="flex:1">
          <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(h.title)}</div>
          <div style="font-size:11px;color:var(--muted)">${diff===0?'Today!':diff===1?'Tomorrow':diff+' days away'}</div>
        </div>
      </div>`;
    }).join('');
  }
}

async function addHoliday() {
  const title = document.getElementById('h-title').value.trim();
  const date = document.getElementById('h-date').value;
  const type = document.getElementById('h-type').value;
  const msg = document.getElementById('holidayMsg');
  if (!title || !date) { msg.textContent='⚠️ Fill all fields'; msg.style.color='var(--red)'; return; }
  const { error } = await sb.from('holidays').insert({ title, date, type });
  if (error) { msg.textContent='❌ '+error.message; msg.style.color='var(--red)'; return; }
  msg.textContent='✅ Holiday added!'; msg.style.color='var(--green)';
  document.getElementById('h-title').value='';
  document.getElementById('h-date').value='';
  loadHolidays();
  setTimeout(()=>msg.textContent='',3000);
}

async function exportHolidaysPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const rows = [...document.querySelectorAll('#holidaysBody tr')].map(tr => [...tr.querySelectorAll('td')].map(td => td.textContent.replace(/\s+/g, ' ').trim()))
    .filter(c => c.length >= 5).map(c => [c[0], c[1], c[2], c[3], c[4]]);
  const yr = new Date().getFullYear();
  let y = await _pdfHeader(doc, 'HOLIDAY LIST ' + yr, {
    left: [['Total Holidays', String(rows.length)]],
    right: [['Generated On', new Date().toLocaleDateString('en-IN')]]
  });
  y = _pdfTable(doc, y, 'HOLIDAYS', ['#', 'Holiday', 'Date', 'Day', 'Type'], [8, 70, 30, 20, 30], rows);
  _pdfFinish(doc, y);
  doc.save('SayashVastu_Holidays_' + yr + '.pdf');
  showToast('✅ Holidays PDF exported!', 'ok');
}

// ═══════════════════════════════════════════
//  HR POLICIES
// ═══════════════════════════════════════════
async function loadHRPolicies() {
  const isCEO = currentUser.role === 'ceo';
  const ceoPanel = document.getElementById('ceo-policy-panel');
  if (ceoPanel) ceoPanel.style.display = isCEO ? 'block' : 'none';

  const { data: policies } = await sb.from('hr_policies').select('*').eq('is_active', true).order('created_at', {ascending: false});
  const el = document.getElementById('policiesList');

  if (!policies || !policies.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">📜</div><div class="empty-title">No policies uploaded yet</div><p>CEO will upload company policies here</p></div>';
    return;
  }

  // Get acknowledgements for current user
  const { data: acks } = await sb.from('policy_acknowledgements').select('policy_id').eq('employee_email', currentUser.email);
  const ackedIds = (acks || []).map(a => a.policy_id);

  // Get acknowledgement counts for each policy
  const { data: allAcks } = await sb.from('policy_acknowledgements').select('policy_id, employee_email, employee_name, acknowledged_at');
  const { data: totalEmps } = await sb.from('employees').select('id').eq('is_active',true);
  const totalEmpCount = (totalEmps||[]).length;

  el.innerHTML = policies.map(p => {
    const isAcked = ackedIds.includes(p.id);
    const policyAcks = (allAcks||[]).filter(a=>a.policy_id===p.id);
    const ackCount = policyAcks.length;
    const ackPct = totalEmpCount > 0 ? Math.round((ackCount/totalEmpCount)*100) : 0;

    if (isCEO) {
      // CEO view - tracker only
      return `<div class="panel" style="margin-bottom:14px">
        <div class="panel-head">
          <div>
            <div class="panel-title">📜 ${esc(p.title)}</div>
            <div style="font-size:11px;color:var(--muted);margin-top:3px">${esc(p.description||'')} · Uploaded: ${new Date(p.created_at).toLocaleDateString('en-IN')}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="badge ${ackPct===100?'b-green':ackPct>50?'b-amber':'b-red'}">${ackPct}% Acknowledged</span>
            ${p.file_url?`<a href="${p.file_url}" target="_blank" class="btn btn-outline btn-sm">👁️ View</a>`:''}
            <button class="btn btn-sm" onclick="deletePolicy('${p.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>
          </div>
        </div>
        <div class="panel-body">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
            <div style="flex:1">
              <div class="progress-bar" style="height:8px">
                <div class="progress-fill" style="width:${ackPct}%;background:${ackPct===100?'var(--green)':ackPct>50?'var(--amber)':'var(--red)'}"></div>
              </div>
            </div>
            <span style="font-size:12px;font-weight:700;color:var(--navy)">${ackCount}/${totalEmpCount} employees</span>
          </div>
          ${ackCount > 0 ? `<div style="display:flex;flex-wrap:wrap;gap:6px">
            ${policyAcks.map(a=>`<div style="display:flex;align-items:center;gap:5px;background:var(--green-bg);padding:4px 8px;border-radius:20px">
              <span style="font-size:10px">✅</span>
              <span style="font-size:11px;font-weight:600;color:var(--green)">${esc(a.employee_name)}</span>
            </div>`).join('')}
          </div>` : '<div style="font-size:12px;color:var(--muted)">No acknowledgements yet</div>'}
        </div>
      </div>`;
    } else {
      // Employee view - full with acknowledge
      return `<div class="panel" style="margin-bottom:14px">
        <div class="panel-head">
          <div>
            <div class="panel-title">📜 ${esc(p.title)}</div>
            <div style="font-size:11px;color:var(--muted);margin-top:3px">${esc(p.description||'')} · Uploaded: ${new Date(p.created_at).toLocaleDateString('en-IN')}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px">
            ${isAcked ? '<span class="badge b-green">✅ Acknowledged</span>' : 
              p.mandatory_acknowledge ? '<span class="badge b-red">⚠️ Action Required</span>' : '<span class="badge b-gray">Optional</span>'}
          </div>
        </div>
        <div class="panel-body" style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:24px">📄</span>
            <div>
              <div style="font-size:13px;font-weight:600;color:var(--navy)">${esc(p.file_name||'Policy Document')}</div>
              ${p.mandatory_acknowledge && !isAcked ? '<div style="font-size:11px;color:var(--red);font-weight:600;margin-top:2px">⚠️ Please read and acknowledge this policy</div>' : ''}
            </div>
          </div>
          <div style="display:flex;gap:8px">
            ${p.file_url ? `<a href="${p.file_url}" target="_blank" class="btn btn-outline btn-sm">👁️ View PDF</a>` : ''}
            ${!isAcked ? `<button class="btn btn-gold btn-sm" onclick="acknowledgePolicy('${p.id}')">✅ I have read this policy</button>` : ''}
          </div>
        </div>
      </div>`;
    }
  }).join('');
}

async function acknowledgePolicy(policyId) {
  const { error } = await sb.from('policy_acknowledgements').insert({
    policy_id: policyId,
    employee_email: currentUser.email,
    employee_name: currentUser.name
  });
  if (error) { showToast('❌ '+error.message, 'err'); return; }
  showToast('✅ Policy acknowledged!', 'ok');
  loadHRPolicies();
}

async function deletePolicy(policyId) {
  if (!confirm('Delete this policy?')) return;
  await sb.from('hr_policies').update({is_active: false}).eq('id', policyId);
  showToast('✅ Policy removed!', 'ok');
  loadHRPolicies();
}

function previewPolicyFile(input) {
  const file = input.files[0];
  if (!file) return;
  document.getElementById('pol-preview').innerHTML = `
    <div style="display:flex;align-items:center;gap:10px">
      <span style="font-size:24px">📄</span>
      <div>
        <div style="font-size:12px;font-weight:600;color:var(--navy)">${file.name}</div>
        <div style="font-size:11px;color:var(--muted)">${(file.size/1024).toFixed(0)} KB</div>
      </div>
    </div>`;
}

async function uploadPolicy() {
  const title = document.getElementById('pol-title').value.trim();
  const desc = document.getElementById('pol-desc').value.trim();
  const file = document.getElementById('pol-file').files[0];
  const msgEl = document.getElementById('policyUploadMsg');
  if (!title) { msgEl.textContent='⚠️ Enter policy title'; msgEl.style.color='var(--red)'; return; }
  if (!file) { msgEl.textContent='⚠️ Select a PDF file'; msgEl.style.color='var(--red)'; return; }
  msgEl.textContent='⏳ Uploading...'; msgEl.style.color='var(--muted)';
  const path = `policies/${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi,'_')}`;
  // Try task-files first, fallback to employee-photos bucket
  let uploadErr, urlData;
  const uploadResult = await sb.storage.from('Task-Files').upload(path, file, {upsert: true});
  if (uploadResult.error) {
    const uploadResult2 = await sb.storage.from('employee-photos').upload(path, file, {upsert: true});
    if (uploadResult2.error) { msgEl.textContent='❌ Upload failed: '+uploadResult2.error.message; msgEl.style.color='var(--red)'; return; }
    urlData = sb.storage.from('employee-photos').getPublicUrl(path).data;
  } else {
    urlData = sb.storage.from('Task-Files').getPublicUrl(path).data;
  }
const { error } = await sb.from('hr_policies').insert({
    title, description: desc,
    file_url: urlData.publicUrl,
    file_name: file.name,
    mandatory_acknowledge: true,
    created_by_name: currentUser.name,
    created_by_email: currentUser.email
  });
  if (error) { msgEl.textContent='❌ '+error.message; msgEl.style.color='var(--red)'; return; }
  msgEl.textContent='✅ Policy uploaded!'; msgEl.style.color='var(--green)';

  // Notify all active employees
  const { data: allEmpsForPolicy } = await sb.from('employees').select('email').eq('is_active', true);
  for (const emp of (allEmpsForPolicy || [])) {
    if (emp.email !== currentUser.email) {
      await createNotification(emp.email, `📜 New Policy: ${title}`, desc || 'Please read and acknowledge this policy.', 'policy', 'hrPolicy');
    }
  }

  document.getElementById('pol-title').value='';
  document.getElementById('pol-desc').value='';
  document.getElementById('pol-file').value='';
  document.getElementById('pol-preview').innerHTML='<div class="upload-zone-icon">📄</div><div class="upload-zone-text">Click to upload PDF</div>';
  loadHRPolicies();
  setTimeout(()=>msgEl.textContent='',4000);
}
  
// ═══════════════════════════════════════════
//  ATTENDANCE - ENHANCED
// ═══════════════════════════════════════════
async function loadMyAttendance() {
  const monthVal = document.getElementById('att-my-month').value;
  if (!monthVal) return;
  const { data: empPattern } = await sb.from('employees').select('weekly_off_pattern').eq('email', currentUser.email).single();
  const pattern = empPattern?.weekly_off_pattern || 'sunday_only';
  const [yr, mo] = monthVal.split('-');
  const start = `${yr}-${mo}-01`;
const end = `${yr}-${mo}-${String(new Date(yr, mo, 0).getDate()).padStart(2,'0')}`;
  const totalDays = new Date(yr, mo, 0).getDate();

  const { data: attData } = await sb.from('attendance').select('*')
    .eq('employee_email', currentUser.email)
    .eq('is_archived', false)
    .gte('date', start).lte('date', end)
    .order('date', { ascending: true });
  
const { data: holidayDataMy } = await sb.from('holidays').select('*').gte('date', start).lte('date', end);
  const holidayMapMy = {};
  (holidayDataMy || []).forEach(h => { holidayMapMy[h.date] = h; });
  const { data: leaveDataMy } = await sb.from('leaves').select('*')
    .eq('employee_email', currentUser.email)
    .eq('status', 'Approved')
    .lte('from_date', end).gte('to_date', start);

  const attMapMy = {};
  (attData || []).forEach(a => { attMapMy[a.date] = a; });
  const todayCheckMy = new Date(); todayCheckMy.setHours(0, 0, 0, 0);

  let present = 0, absent = 0, half = 0, leave = 0, weekOff = 0, future = 0;
  const days2 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const rowsHtml = [];

for (let d = 1; d <= totalDays; d++) {
    const dateObj = new Date(yr, mo - 1, d);
    const dateStr = `${yr}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isWeekend = isWeeklyOff(dateObj, pattern);
    const a = attMapMy[dateStr];
    const holidayMy = holidayMapMy[dateStr];
    const onLeave = (isWeekend || holidayMy) ? null : (leaveDataMy || []).find(l => leaveCoversDate(l, dateStr));
    const isFuture = dateObj > todayCheckMy;
  
if (a && !onLeave) {
      if (a.status === 'Present') present++;
      else if (a.status === 'Half Day') half++;
      else if (a.status === 'Absent') absent++;
  rowsHtml.push(`<tr style="${isWeekend ? 'background:#f8f9fc' : ''}">
        <td style="font-weight:600">${fmtDate(a.date)}</td>
        <td style="font-size:11px;color:${isWeekend ? 'var(--muted)' : 'var(--text)'}">${days2[dateObj.getDay()]}</td>
        <td>${a.check_in ? new Date(a.check_in).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
        <td>${a.check_out ? new Date(a.check_out).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
        <td style="font-weight:600">${a.working_hours ? parseFloat(a.working_hours).toFixed(1) + 'h' : '—'}</td>
        <td>${attBadge(a.status)}</td>
        <td><button class="btn btn-sm" onclick="deleteAttendance('${a.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button></td>
      </tr>`);
} else if (onLeave) {
      const isHalfDayLeave = onLeave.leave_type === 'Half Day';
      if (isHalfDayLeave) half++; else leave++;
      rowsHtml.push(`<tr style="${isWeekend ? 'background:#f8f9fc' : ''}">
        <td style="font-weight:600">${fmtDate(dateStr)}</td>
        <td style="font-size:11px;color:${isWeekend ? 'var(--muted)' : 'var(--text)'}">${days2[dateObj.getDay()]}</td>
        <td>${a && a.check_in ? new Date(a.check_in).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
        <td>${a && a.check_out ? new Date(a.check_out).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '—'}</td>
        <td>${a && a.working_hours ? parseFloat(a.working_hours).toFixed(1) + 'h' : '—'}</td>
        <td>${attBadge(isHalfDayLeave ? 'Half Day' : 'Leave')}</td>
        <td>${a ? `<button class="btn btn-sm" onclick="deleteAttendance('${a.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>` : '—'}</td>
      </tr>`);
} else if (holidayMy && !a) {
      weekOff++;
      rowsHtml.push(`<tr style="background:#fffaf0">
        <td style="font-weight:600">${fmtDate(dateStr)}</td>
        <td style="font-size:11px;color:var(--muted)">${days2[dateObj.getDay()]}</td>
        <td>—</td><td>—</td><td>—</td>
        <td><span class="badge" style="background:#fdf6e6;color:#8a6d2f">🎉 ${esc(holidayMy.title || 'Holiday')}</span></td>
        <td>—</td>
      </tr>`);
    } else if (isWeekend) {
  weekOff++;
      rowsHtml.push(`<tr style="background:#f8f9fc">
        <td style="font-weight:600">${fmtDate(dateStr)}</td>
        <td style="font-size:11px;color:var(--muted)">${days2[dateObj.getDay()]}</td>
        <td>—</td><td>—</td><td>—</td>
        <td>${attBadge('Week Off')}</td>
        <td>—</td>
      </tr>`);
    } else if (isFuture) {
      future++;
      rowsHtml.push(`<tr>
        <td style="font-weight:600;color:var(--muted)">${fmtDate(dateStr)}</td>
        <td style="font-size:11px;color:var(--muted)">${days2[dateObj.getDay()]}</td>
        <td>—</td><td>—</td><td>—</td>
        <td>—</td>
        <td>—</td>
      </tr>`);
    } else {
      absent++;
      rowsHtml.push(`<tr>
        <td style="font-weight:600">${fmtDate(dateStr)}</td>
        <td style="font-size:11px">${days2[dateObj.getDay()]}</td>
        <td>—</td><td>—</td><td>—</td>
        <td>${attBadge('Absent')}</td>
        <td>—</td>
      </tr>`);
    }
  }

const denom = totalDays - weekOff;   // full-month working days (grows to 100% by month end)
  const pct = denom > 0 ? Math.min(100, Math.round(((present + half*0.5) / denom) * 100)) : 0;

  document.getElementById('att-present').textContent = present;
  document.getElementById('att-absent').textContent = absent;
  document.getElementById('att-half').textContent = half;
  document.getElementById('att-leave').textContent = leave;
  document.getElementById('att-pct').textContent = pct + '%';
  const _sub = document.getElementById('att-pct-sub');
  if (_sub) _sub.textContent = (present + (half ? half*0.5 : 0)) + ' of ' + denom + ' working days this month';
  const totalHrs = (attData || []).reduce((s, a) => s + parseFloat(a.working_hours || 0), 0);
  const _hrDays = (attData || []).filter(a => parseFloat(a.working_hours || 0) > 0).length;   // completed days only (today excluded until check-out)
  const avgHrs = _hrDays > 0 ? (totalHrs / _hrDays).toFixed(1) : 0;
  document.getElementById('attSummary').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--bg);border-radius:8px">
        <span style="font-size:12px;color:var(--muted)">Working Days (full month)</span>
        <span style="font-size:13px;font-weight:700;color:var(--navy)">${denom}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--bg);border-radius:8px">
        <span style="font-size:12px;color:var(--muted)">Days elapsed</span>
        <span style="font-size:13px;font-weight:700;color:var(--muted)">${totalDays - weekOff - future}</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--green-bg);border-radius:8px">
        <span style="font-size:12px;color:var(--green)">Attendance %</span>
        <span style="font-size:13px;font-weight:700;color:var(--green)">${pct}%</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--bg);border-radius:8px">
        <span style="font-size:12px;color:var(--muted)">Total Hours</span>
        <span style="font-size:13px;font-weight:700;color:var(--navy)">${totalHrs.toFixed(1)}h</span>
      </div>
      <div style="display:flex;justify-content:space-between;padding:8px 10px;background:var(--bg);border-radius:8px">
        <span style="font-size:12px;color:var(--muted)">Avg Hours/Day</span>
        <span style="font-size:13px;font-weight:700;color:var(--navy)">${avgHrs}h</span>
      </div>
    </div>
  `;

  const tbody = document.getElementById('attBody');
  tbody.innerHTML = rowsHtml.join('') || '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:30px">No data</td></tr>';
}
async function exportMyAttPDF(empObj, monthValArg) {
  const _emp = empObj || currentUser;
  const _email = _emp.email;
  await ensureShiftMap();
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const W = 210; const H = 297;

  const monthVal = monthValArg || document.getElementById('att-my-month')?.value;
  if (!monthVal) { showToast('⚠️ Please select a month', 'err'); return; }
  const [yr, mo] = monthVal.split('-').map(Number);
  const monthName = new Date(yr, mo - 1, 1).toLocaleString('en', { month: 'long' });
  const lastDay = new Date(yr, mo, 0).getDate();
  const fromDate = `01-${String(mo).padStart(2,'0')}-${yr}`;
  const toDate = `${lastDay}-${String(mo).padStart(2,'0')}-${yr}`;
  const totalDays = lastDay;

  const start = `${yr}-${String(mo).padStart(2,'0')}-01`;
  const end   = `${yr}-${String(mo).padStart(2,'0')}-${String(lastDay).padStart(2,'0')}`;
const { data: empPatternPdf } = await sb.from('employees').select(EMP_COLS).eq('email', _email).single();
  const patternPdf = empPatternPdf?.weekly_off_pattern || 'sunday_only';
  const _empInfo = empPatternPdf || _emp;
  const { data: attData } = await sb.from('attendance')
    .select('*').eq('employee_email', _email)
    .eq('is_archived', false).gte('date', start).lte('date', end)
    .order('date', { ascending: true });

  const { data: leaveDataMyPdf } = await sb.from('leaves').select('*')
    .eq('employee_email', _email)
    .eq('status', 'Approved')
    .lte('from_date', end).gte('to_date', start);

  const { data: holidayDataPdf } = await sb.from('holidays').select('*').gte('date', start).lte('date', end);
  const holidayMapPdf = {};
  (holidayDataPdf || []).forEach(h => { holidayMapPdf[h.date] = h; });
  
  const rows = attData || [];

  const days3   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const months3 = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const attMap  = {};
  rows.forEach(a => { attMap[a.date] = a; });

  const dailyRows = [];
  for (let d = 1; d <= lastDay; d++) {
    const dateObj  = new Date(yr, mo - 1, d);
    const dateStr  = `${yr}-${String(mo).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const dayName  = days3[dateObj.getDay()];
    const dispDate = `${String(d).padStart(2,'0')}-${months3[mo-1]}-${yr}`;
    const a        = attMap[dateStr];
const isWeekend = isWeeklyOff(dateObj, patternPdf);
    const onLeave = (isWeekend || holidayMapPdf[dateStr]) ? null : (leaveDataMyPdf||[]).find(l => leaveCoversDate(l, dateStr))
    const todayCheckPdf = new Date(); todayCheckPdf.setHours(0,0,0,0);
    const isFuturePdf = dateObj > todayCheckPdf;
    if (a) {
      const ci  = a.check_in  ? new Date(a.check_in).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) : '—';
      const co  = a.check_out ? new Date(a.check_out).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}) : '—';
      const hrs = a.working_hours ? parseFloat(a.working_hours).toFixed(2) : '—';
const isLate = isLateCheckin(a.check_in, _email);
      dailyRows.push([dispDate, dayName, a.status || 'Present', ci, co, hrs, isLate ? 'Yes' : 'No', a.work_type || '']);
    } else if (onLeave) {
      dailyRows.push([dispDate, dayName, 'Leave', '—', '—', '—', '—', onLeave.leave_type || '']);
    } else if (isWeekend) {
      dailyRows.push([dispDate, dayName, 'Week Off', '—', '—', '—', '—', 'Week Off']);
    } else if (holidayMapPdf[dateStr]) {
      dailyRows.push([dispDate, dayName, 'Week Off', '—', '—', '—', '—', holidayMapPdf[dateStr].title || 'Holiday']);
    } else if (isFuturePdf) {
      dailyRows.push([dispDate, dayName, '—', '—', '—', '—', '—', '']);
    } else {
      dailyRows.push([dispDate, dayName, 'Absent', '—', '—', '—', '—', '']);
    }
  }

  const present = dailyRows.filter(r => r[2] === 'Present').length;
  const absent  = dailyRows.filter(r => r[2] === 'Absent').length;
  const leave   = dailyRows.filter(r => r[2] === 'Leave').length;
  const weekOff = dailyRows.filter(r => r[2] === 'Week Off').length;
  const futureDaysPdf = dailyRows.filter(r => r[2] === '—').length;
  const late    = dailyRows.filter(r => r[6] === 'Yes').length;
const halfDayPdf = dailyRows.filter(r => r[2] === 'Half Day').length;
const attPct = (totalDays - weekOff) > 0 ? Math.min(100, (((present + halfDayPdf*0.5) / (totalDays - weekOff)) * 100)).toFixed(2) + '%' : '0%'
  const ORANGE = [232,101,26]; const NAVY = [26,58,92]; const DARK = [34,34,34];
  const MUTED  = [85,85,85];  const BORDER= [200,213,229]; const LIGHT = [245,248,252];
  const GREEN  = [26,110,60]; const RED   = [163,45,45];  const AMBER = [133,79,11];
  const PURPLE = [83,58,183]; const BLUE  = [24,95,165];

  const setFill   = (rgb) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  const setStroke = (rgb) => doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
  const setFont   = (c)   => doc.setTextColor(c[0], c[1], c[2]);

  // ── HEADER ──────────────────────────────────────────
  setFill([255,255,255]); doc.rect(0, 0, W, 28, 'F');

  try {
const logoUrl = 'https://rgoujuvdqqddqeqnryfg.supabase.co/storage/v1/object/public/Task-Files/Sayash%20logo.png';
    const logoRes = await fetch(logoUrl);
    if (logoRes.ok) {
      const logoBlob = await logoRes.blob();
      const logoBase64 = await new Promise(res => {
        const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(logoBlob);
      });
      doc.addImage(logoBase64, 'PNG', 10, 3, 32, 22);
    }
  } catch(e) { console.log('Logo skip:', e.message); }

  doc.setFontSize(13); doc.setFont('helvetica','bold'); setFont(ORANGE);
  doc.text('SAYASH VASTU', W/2, 11, { align: 'center' });
  doc.setFontSize(8); doc.setFont('helvetica','normal'); setFont(DARK);
  doc.text('Vastu Shastra Consultancy Services', W/2, 16, { align: 'center' });
  doc.text('Netaji Subhash Place, New Delhi', W/2, 20.5, { align: 'center' });

  setStroke(ORANGE); doc.setLineWidth(0.5);
  doc.line(0, 28, W, 28);

  // ── TITLE ───────────────────────────────────────────
  let y = 35;
  doc.setFontSize(17); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('ATTENDANCE REPORT', W/2, y, { align: 'center' });
  y += 3.5;
  setStroke(ORANGE); doc.setLineWidth(0.4);
  doc.line(10, y, W-10, y);

// ── EMPLOYEE INFO BOX ────────────────────────────────
  y += 3;
  const boxH = 42;
  setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.3);
  doc.roundedRect(12, y, W-24, boxH, 2, 2, 'FD');
  setFill(NAVY); doc.rect(12, y, 1.5, boxH, 'F');
  const leftInfo = [['Employee Code', _empInfo.employee_code||'—'],['Employee Name', _empInfo.name||'—'],['Designation', _empInfo.designation||'—'],['Department', _empInfo.department||'—']];
  const rightInfo = [['Report Period', monthName+' '+yr],['Total Days in Month', String(totalDays)],['Present Days', String(present)],['Absent Days', String(absent)]];
  const rowH = 9; const sy = y + 8;
  leftInfo.forEach(([lbl,val],i) => {
    const iy = sy + i*rowH;
    doc.setFontSize(6.8); doc.setFont('helvetica','bold'); setFont(MUTED); doc.text(lbl.toUpperCase(), 17, iy);
    doc.setFontSize(9.5); doc.setFont('helvetica','bold'); setFont(DARK); doc.text(String(val), 17, iy+4.5);
  });
  rightInfo.forEach(([lbl,val],i) => {
    const iy = sy + i*rowH;
    doc.setFontSize(6.8); doc.setFont('helvetica','bold'); setFont(MUTED); doc.text(lbl.toUpperCase(), W/2+8, iy);
    doc.setFontSize(9.5); doc.setFont('helvetica','bold'); setFont(DARK); doc.text(String(val), W/2+8, iy+4.5);
  });
  y += boxH + 10;
  // ── SUMMARY ─────────────────────────────────────────
  doc.setFontSize(9); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('SUMMARY', W/2, y, { align: 'center' });
  y += 4;
const halfDay = rows.filter(a => a.status === 'Half Day').length;
  const sumCols = ['PRESENT','HALF DAY','ABSENT','LEAVE','LATE MARKS','ATTENDANCE %'];
const sumVals = [String(present), String(halfDay), String(absent), String(leave), String(late), attPct];
const sumClrs = [GREEN, AMBER, RED, PURPLE, RED, GREEN];
  const cw = (W - 20) / 6;
  const hdrH = 6; const valH = 10;

  setFill(NAVY); doc.rect(10, y, W-20, hdrH, 'F');
  doc.setFontSize(6.5); doc.setFont('helvetica','bold'); setFont([255,255,255]);
  sumCols.forEach((col, i) => doc.text(col, 10 + i*cw + cw/2, y + 4, { align: 'center' }));
  y += hdrH;

  setFill([235,242,251]); setStroke(BORDER); doc.setLineWidth(0.3);
  doc.rect(10, y, W-20, valH, 'FD');
  for (let i=1; i<6; i++) doc.line(10+i*cw, y, 10+i*cw, y+valH);
  doc.setFontSize(15); doc.setFont('helvetica','bold');
  sumVals.forEach((v, i) => { setFont(sumClrs[i]); doc.text(v, 10+i*cw+cw/2, y+7, { align: 'center' }); });
  y += valH + 6;

  // ── DAILY ATTENDANCE DETAILS ─────────────────────────
  doc.setFontSize(9); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('DAILY ATTENDANCE DETAILS', W/2, y, { align: 'center' });
  y += 4;

  const halfW   = (W - 24) / 2;
  const gap     = 4;
  const tCols   = ['Date','Day','Status','Check In','Check Out','Hours','Late','Remarks'];
  const rawW    = [23, 9, 15, 20, 20, 14, 8, 21];
  const totalW  = rawW.reduce((s,x) => s+x, 0);
  const tWidths = rawW.map(x => (x / totalW) * halfW);
  const trh     = 5;
  const sColors = { 'Present':GREEN,'Absent':RED,'Leave':PURPLE,'Week Off':BLUE,'Half Day':AMBER };

  const drawHalfHeader = (cx, ty) => {
    setFill(NAVY); doc.rect(cx, ty, halfW, trh, 'F');
    doc.setFontSize(6); doc.setFont('helvetica','bold'); setFont([255,255,255]);
    let tx = cx;
    tCols.forEach((col, i) => { doc.text(col, tx + 0.8, ty + 3.5); tx += tWidths[i]; });
    return ty + trh;
  };

  const drawHalfRows = (cx, startY, rowsData) => {
    let cy = startY;
    rowsData.forEach((row, idx) => {
      const [date,day,status,ci,co,hrs,lateVal,rem] = row;
      const isWO = status === 'Week Off';
      const bg = isWO ? [238,234,248] : (idx%2===0 ? [248,249,252] : [255,255,255]);
      setFill(bg); setStroke([221,229,239]); doc.setLineWidth(0.15);
      doc.rect(cx, cy, halfW, trh, 'FD');
      const vals = [date,day,status,ci,co,hrs,lateVal,rem];
      let tx = cx;
      vals.forEach((val, ci2) => {
        if (ci2 === 2) {
          doc.setFontSize(6); doc.setFont('helvetica','bold');
          setFont(sColors[val] || DARK);
        } else if (ci2 === 6 && val === 'Yes') {
          doc.setFontSize(6); doc.setFont('helvetica','bold'); setFont(RED);
        } else {
          doc.setFontSize(6); doc.setFont('helvetica','normal');
          setFont(isWO ? MUTED : [51,51,51]);
        }
        doc.text(String(val || ''), tx + 0.8, cy + 3.5);
        tx += tWidths[ci2];
      });
      cy += trh;
    });
    return cy;
  };

  const half      = Math.ceil(dailyRows.length / 2);
  const leftRows  = dailyRows.slice(0, half);
  const rightRows = dailyRows.slice(half);
  const lx = 10; const rx = 10 + halfW + gap;

  let yl  = drawHalfHeader(lx, y);
  let yr2 = drawHalfHeader(rx, y);
  yl  = drawHalfRows(lx, yl, leftRows);
  yr2 = drawHalfRows(rx, yr2, rightRows);
  y = Math.max(yl, yr2) + 5;

  // ── LEGEND ───────────────────────────────────────────
  doc.setFontSize(7); doc.setFont('helvetica','bold'); setFont(MUTED);
  doc.text('LEGEND:', 10, y);
  const legs = [['P','Present',GREEN],['A','Absent',RED],['L','Late',AMBER],['CL','Casual Leave',PURPLE],['WO','Week Off',BLUE]];
  let lx2 = 27;
  legs.forEach(([code, label, color]) => {
    doc.setFontSize(7); doc.setFont('helvetica','bold'); setFont(color); doc.text(code, lx2, y);
    doc.setFont('helvetica','normal'); setFont(DARK); doc.text('= ' + label, lx2 + code.length * 2.5 + 0.5, y);
    lx2 += 33;
  });
  y += 6;

  // ── SIGNATURE ────────────────────────────────────────
  const sigH = 20;
  setFill(LIGHT); setStroke(BORDER); doc.setLineWidth(0.3);
  doc.rect(10, y, W-20, sigH, 'FD');
  const sw = (W-20)/2;

  const lsx = 10 + sw/2;
  doc.setFontSize(8.5); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('HR Manager Signature', lsx, y + 5, { align: 'center' });
  setStroke(NAVY); doc.setLineWidth(0.4);
  doc.line(lsx - 25, y + 14, lsx + 25, y + 14);
  doc.setFontSize(7.5); doc.setFont('helvetica','normal'); setFont(MUTED);
  doc.text('Sayash Vastu — HR Department', lsx, y + 17.5, { align: 'center' });

  setStroke(BORDER); doc.setLineWidth(0.3);
  doc.line(10 + sw, y + 2, 10 + sw, y + sigH - 2);

  const rsx = 10 + sw + sw/2;
  doc.setFontSize(8.5); doc.setFont('helvetica','bold'); setFont(NAVY);
  doc.text('Authorized Signatory', rsx, y + 5, { align: 'center' });
  setStroke(NAVY); doc.setLineWidth(0.4);
  doc.line(rsx - 25, y + 14, rsx + 25, y + 14);
  doc.setFontSize(7.5); doc.setFont('helvetica','normal'); setFont(MUTED);
  doc.text('Sayash Vastu — Management', rsx, y + 17.5, { align: 'center' });

  doc.save(`SayashVastu_Attendance_${(_empInfo.name||'Employee').replace(/ /g,'_')}_${monthName}_${yr}.pdf`);
  showToast('✅ Attendance PDF exported!', 'ok');
}
// ═══════════════════════════════════════════
//  LEAVES - ENHANCED
// ═══════════════════════════════════════════
async function exportLeavesPDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const { data: me } = await sb.from('employees').select('employee_code, name, designation, department').eq('email', currentUser.email).single();
  const bal = document.getElementById('lv-balance')?.textContent || '—';
  const taken = document.getElementById('lv-taken')?.textContent || '—';
  const pend = document.getElementById('lv-pending')?.textContent || '0';
  const s27 = new Date().getFullYear() >= 2027 ? window._lv27 : null;   // HR Policy 2027 balances
  let y = await _pdfHeader(doc, 'LEAVE REPORT', {
    left: [['Employee ID', me?.employee_code], ['Employee Name', me?.name || currentUser.name], ['Designation', me?.designation], ['Department', me?.department]],
    right: s27
      ? [['Report For', 'Year ' + s27.year], ['Generated On', new Date().toLocaleDateString('en-IN')], ['SL / CL Left', String(s27.slLeft)], ['EL Left', String(s27.elLeft)]]
      : [['Report For', 'Year ' + new Date().getFullYear()], ['Generated On', new Date().toLocaleDateString('en-IN')], ['Leave Quota', '12 / year'], ['Leave Balance', bal]]
  });
  y = s27
    ? _pdfSummary(doc, y, ['SL / CL LEFT', 'EL LEFT', 'LOSS OF PAY', 'PENDING'], [String(s27.slLeft), String(s27.elLeft), String(s27.lopNow), pend], [_PDF.GREEN, _PDF.BLUE, _PDF.RED, _PDF.AMBER])
    : _pdfSummary(doc, y, ['LEAVE BALANCE', 'TAKEN THIS YEAR', 'PENDING'], [bal, taken, pend], [_PDF.GREEN, _PDF.BLUE, _PDF.AMBER]);
  const rows = [...document.querySelectorAll('#leaveBody tr')].map(tr => [...tr.querySelectorAll('td')].map(td => td.textContent.replace(/\s+/g, ' ').trim()))
    .filter(c => c.length >= 7).map(c => [c[0], c[1], c[2], c[3], c[4], c[6]]);
  y = _pdfTable(doc, y, 'LEAVE HISTORY', ['Type', 'From', 'To', 'Days', 'Reason', 'Status'], [16, 20, 20, 9, 80, 25], rows,
    (i, v) => i === 5 ? (/Approved|Counted/i.test(v) ? _PDF.GREEN : /Rejected|Unpaid|LOP/i.test(v) ? _PDF.RED : /Pending/i.test(v) ? _PDF.AMBER : null) : (i === 0 && v === 'Absent' ? _PDF.AMBER : null));
  _pdfFinish(doc, y);
  doc.save(`SayashVastu_Leaves_${currentUser.name}.pdf`);
  showToast('✅ Leave PDF exported!', 'ok');
}

// ═══════════════════════════════════════════
//  MY PROFILE
// ═══════════════════════════════════════════
async function loadMyProfile() {
  const { data: emp } = await sb.from('employees').select(EMP_COLS).eq('email', currentUser.email).single();
  if (!emp) return;

  // Photo
  const photoEl = document.getElementById('profilePhotoWrap');
  if (emp.photo_url) {
    photoEl.innerHTML = `<img src="${emp.photo_url}" style="width:90px;height:90px;object-fit:cover;border-radius:50%"/>`;
  } else {
    photoEl.textContent = emp.name.substring(0,2).toUpperCase();
  }

  // Work info (read only)
  document.getElementById('pi-code').textContent = emp.employee_code || '—';
  document.getElementById('pi-dept').textContent = emp.department || '—';
  document.getElementById('pi-desig').textContent = emp.designation || '—';
document.getElementById('pi-joining').textContent = emp.joining_date ? fmtDate(emp.joining_date) : '—';
  const offerLetterEl = document.getElementById('myOfferLetter');
  if (offerLetterEl) {
    offerLetterEl.innerHTML = emp.offer_letter_url 
      ? `<a href="${emp.offer_letter_url}" target="_blank" class="btn btn-gold btn-sm">📄 View / Download Offer Letter</a>`
      : `<span style="color:var(--muted);font-size:12px">Offer letter not uploaded yet by HR</span>`;
  }
  loadMyDocs();
  // Editable fields
  document.getElementById('pi-name').value = emp.name || '';
  document.getElementById('pi-email').value = emp.email || '';
  document.getElementById('pi-phone').value = emp.phone || '';
  document.getElementById('pi-dob').value = emp.date_of_birth || '';
  document.getElementById('pi-gender').value = emp.gender || '';
  document.getElementById('pi-address').value = emp.address || '';
}
async function loadMyDocs() {
  const { data } = await sb.from('employee_documents')
    .select('*').eq('employee_email', currentUser.email)
    .order('uploaded_at', {ascending: false});
  const el = document.getElementById('myDocsList');
  if (!el) return;
  if (!data || !data.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px">No documents uploaded yet</div>';
    return;
  }
  el.innerHTML = data.map(d => `
    <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid #f5f6fa">
      <div style="display:flex;align-items:center;gap:10px">
        <span style="font-size:20px">🪪</span>
        <div>
          <div style="font-size:13px;font-weight:600;color:var(--navy)">${esc(d.document_type)}</div>
          <div style="font-size:11px;color:var(--muted)">${esc(d.file_name||'—')} · ${new Date(d.uploaded_at).toLocaleDateString('en-IN')}</div>
        </div>
      </div>
      <div style="display:flex;gap:8px">
        <a href="${d.file_url}" target="_blank" class="btn btn-outline btn-sm">👁️ View</a>
        <button class="btn btn-sm" onclick="deleteDoc('${d.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>
      </div>
    </div>
  `).join('');
}

function previewDocFile(input) {
  const file = input.files[0];
  if (!file) return;
  document.getElementById('doc-preview').innerHTML = `
    <div style="font-size:12px;font-weight:600;color:var(--navy)">${file.name}</div>
    <div style="font-size:11px;color:var(--muted)">${(file.size/1024).toFixed(0)} KB</div>`;
}

async function uploadDocument() {
  const type = document.getElementById('doc-type').value;
  const file = document.getElementById('doc-file').files[0];
  const msgEl = document.getElementById('docMsg');
  if (!file) { msgEl.textContent='⚠️ Please select a file'; msgEl.style.color='var(--red)'; return; }
  if (file.size > 5*1024*1024) { msgEl.textContent='❌ Max 5MB allowed'; msgEl.style.color='var(--red)'; return; }
  msgEl.textContent='⏳ Uploading...'; msgEl.style.color='var(--muted)';
  const path = `documents/${currentUser.id}/${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi,'_')}`;
const { error: uploadErr } = await sb.storage.from('employee-docs').upload(path, file, {upsert: false});
  if (uploadErr) { msgEl.textContent='❌ '+uploadErr.message; msgEl.style.color='var(--red)'; return; }
const { data: urlData } = sb.storage.from('employee-docs').getPublicUrl(path);
  const { error } = await sb.from('employee_documents').insert({
    employee_email: currentUser.email,
    employee_name: currentUser.name,
    document_type: type,
    file_url: urlData.publicUrl,
    file_name: file.name
  });
  if (error) { msgEl.textContent='❌ '+error.message; msgEl.style.color='var(--red)'; return; }
  msgEl.textContent='✅ Document uploaded!'; msgEl.style.color='var(--green)';
  document.getElementById('doc-file').value='';
  document.getElementById('doc-preview').innerHTML='<div class="upload-zone-text">Click to upload</div><div class="upload-zone-hint">PDF, JPG, PNG — max 5MB</div>';
  loadMyDocs();
  setTimeout(()=>msgEl.textContent='',4000);
}

async function deleteDoc(docId) {
  if (!confirm('Delete this document?')) return;
  await sb.from('employee_documents').delete().eq('id', docId);
  showToast('✅ Document deleted!','ok');
  loadMyDocs();
}
async function saveProfile() {
  const name = document.getElementById('pi-name').value.trim();
  const phone = document.getElementById('pi-phone').value.trim();
  const dob = document.getElementById('pi-dob').value;
  const gender = document.getElementById('pi-gender').value;
  const address = document.getElementById('pi-address').value.trim();
  const msgEl = document.getElementById('profileMsg');

  if (!name) { msgEl.textContent = '⚠️ Name required'; msgEl.style.color = 'var(--red)'; return; }

  const { error } = await sb.from('employees').update({
    name, phone, date_of_birth: dob || null, gender, address
  }).eq('email', currentUser.email);

  if (error) { msgEl.textContent = '❌ '+error.message; msgEl.style.color = 'var(--red)'; return; }

  // Update session
  currentUser.name = name;
  currentUser.phone = phone;
  localStorage.setItem('sv_user', JSON.stringify(currentUser));

  msgEl.textContent = '✅ Profile saved!'; msgEl.style.color = 'var(--green)';
  showToast('✅ Profile updated!', 'ok');
  document.getElementById('sidebarName').textContent = name;
  document.getElementById('sidebarAv').textContent = name.substring(0,2).toUpperCase();
  setTimeout(() => msgEl.textContent = '', 4000);
}

async function changeOwnPassword() {
  const newPass = document.getElementById('pi-newpass').value.trim();
  const confirmPass = document.getElementById('pi-confirmpass').value.trim();
  const msgEl = document.getElementById('passChangeMsg');

  if (!newPass) { msgEl.textContent = '⚠️ Enter new password'; msgEl.style.color = 'var(--red)'; return; }
  if (newPass.length < 6) { msgEl.textContent = '⚠️ Min 6 characters'; msgEl.style.color = 'var(--red)'; return; }
  if (newPass !== confirmPass) { msgEl.textContent = '❌ Passwords do not match'; msgEl.style.color = 'var(--red)'; return; }

  const { data: hashedPass } = await sb.rpc('hash_password', { p_password: newPass });
  if (!hashedPass) { msgEl.textContent = '❌ Could not secure the password. Please try again.'; msgEl.style.color = 'var(--red)'; return; }
  const { error } = await sb.from('employees').update({ password_hash: hashedPass }).eq('email', currentUser.email);
  if (error) { msgEl.textContent = '❌ '+error.message; msgEl.style.color = 'var(--red)'; return; }

  msgEl.textContent = '✅ Password updated!'; msgEl.style.color = 'var(--green)';
  showToast('✅ Password changed!', 'ok');
  document.getElementById('pi-newpass').value = '';
  document.getElementById('pi-confirmpass').value = '';
  setTimeout(() => msgEl.textContent = '', 4000);
}

async function uploadProfilePhoto(input) {
  const file = input.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) { showToast('❌ File too large (max 5MB)', 'err'); return; }

  // Show preview immediately
  const reader = new FileReader();
  reader.onload = function(e) {
    const photoEl = document.getElementById('profilePhotoWrap');
    if (photoEl) photoEl.innerHTML = `<img src="${e.target.result}" style="width:90px;height:90px;object-fit:cover;border-radius:50%"/>`;
  };
  reader.readAsDataURL(file);

  showToast('⏳ Uploading photo...', '');
  const ext = file.name.split('.').pop().toLowerCase();
  const path = `${currentUser.id}/profile_${Date.now()}.${ext}`;

  // Try employee-photos bucket
  const { error: uploadErr } = await sb.storage.from('employee-photos').upload(path, file, {upsert: true});
  if (uploadErr) {
    // Try task-files bucket as fallback
    const { error: uploadErr2 } = await sb.storage.from('Task-Files').upload(path, file, {upsert: true});
    if (uploadErr2) { showToast('❌ Upload failed: '+uploadErr2.message, 'err'); return; }
    var urlData = sb.storage.from('Task-Files').getPublicUrl(path).data;
  } else {
    var urlData = sb.storage.from('employee-photos').getPublicUrl(path).data;
  }

  // Add cache buster to URL
  const photoUrl = urlData.publicUrl + '?t=' + Date.now();
  const { error: updateErr } = await sb.from('employees').update({photo_url: urlData.publicUrl}).eq('email', currentUser.email);
  if (updateErr) { showToast('❌ '+updateErr.message, 'err'); return; }
  currentUser.photo_url = urlData.publicUrl;
  localStorage.setItem('sv_user', JSON.stringify(currentUser));
  showToast('✅ Photo updated!', 'ok');

  // Update sidebar photo
  const sidebarAvEl = document.getElementById('sidebarAv');
  if (sidebarAvEl) {
    sidebarAvEl.innerHTML = `<img src="${photoUrl}" style="width:36px;height:36px;object-fit:cover;border-radius:50%"/>`;
    sidebarAvEl.style.background = 'transparent';
  }
  // Update profile photo wrap
  const photoWrap = document.getElementById('profilePhotoWrap');
  if (photoWrap) photoWrap.innerHTML = `<img src="${photoUrl}" style="width:90px;height:90px;object-fit:cover;border-radius:50%"/>`;
  // Update emp dashboard avatar
  const empAv = document.getElementById('empPhotoAv');
  if (empAv) { empAv.innerHTML = `<img src="${photoUrl}" style="width:64px;height:64px;object-fit:cover;border-radius:50%"/>`; empAv.style.background='transparent'; }
}

// Birthday check
async function checkBirthdays() {
  const today = new Date();
  const mm = String(today.getMonth()+1).padStart(2,'0');
  const dd = String(today.getDate()).padStart(2,'0');
  const { data: emps } = await sb.from('employees').select('name,email,date_of_birth').eq('is_active',true);
  if (!emps) return;
  const bdays = emps.filter(e => {
    if (!e.date_of_birth) return false;
    const dob = new Date(e.date_of_birth);
    return String(dob.getMonth()+1).padStart(2,'0') === mm && String(dob.getDate()).padStart(2,'0') === dd;
  });
  return bdays;
}

async function loadBirthdaySection() {
  const bdays = await checkBirthdays();
  if (!bdays || !bdays.length) return;
  
  // Show birthday banner for ALL users
  const bdayEl = document.getElementById('birthdayBanner');
  if (bdayEl) {
    bdayEl.style.display = 'block';
    bdayEl.innerHTML = bdays.map(e => `
      <div style="display:flex;align-items:center;gap:12px;padding:14px 18px;background:linear-gradient(135deg,#fdf6e3,#fff8e7);border-radius:12px;border:1px solid #f0c96a;margin-bottom:8px;box-shadow:0 2px 8px rgba(201,168,76,0.15)">
        <span style="font-size:32px">🎂</span>
        <div style="flex:1">
          <div style="font-size:14px;font-weight:700;color:var(--navy)">Happy Birthday, ${esc(e.name)}! 🎉</div>
          <div style="font-size:12px;color:var(--muted);margin-top:2px">Wishing you a wonderful day from the entire Sayash Vastu family!</div>
        </div>
        <div style="font-size:24px">🎊</div>
      </div>
    `).join('');
  }

  // Send birthday wish (email + notification) ONCE per day globally.
  // Guard via the notifications table (NOT localStorage) — else it repeats for every user who opens the dashboard.
  const _bToday = new Date().toISOString().split('T')[0];
  {
    for (const emp of bdays) {
      const _bTitle = `🎂 Happy Birthday, ${emp.name}!`;
      // Claim today's wish in the database: only the first browser gets true, so it is sent exactly once (India date)
      const { data: _bClaim, error: _bErr } = await sb.rpc('claim_birthday_wish', { p_email: emp.email });
      if (_bErr || _bClaim !== true) continue;   // already wished today (or the check failed) — skip email + notification
      await sendEmail(
        emp.email,
        emp.name,
        'Happy Birthday! - Sayash Vastu',
        `Dear ${emp.name},

Wishing you a very Happy Birthday! 🎉🎂

May this special day bring you lots of joy, happiness and success.

Your hard work and dedication inspire us all. Have a fantastic day!

With warm wishes,
Sayash Vastu Family

P.S. Your team is lucky to have you!`,
        'Birthday',
        'https://sayash-vastu-portal.vercel.app',
        'Visit Portal →'
      );
// Also notify CEO
      if (emp.email !== CEO_EMAIL) {
        await sendEmail(
          CEO_EMAIL,
          'CEO Admin',
          'Birthday Reminder - ' + emp.name,
          `Today is ${emp.name}'s birthday!
Don't forget to wish them! A birthday wish from the CEO means a lot to the team.
Employee: ${emp.name}
Designation: ${emp.designation||'—'}`,
          'Birthday Reminder',
          'https://sayash-vastu-portal.vercel.app',
          'View Portal →'
        );
      }
      // Notify the birthday person themselves
      await createNotification(
        emp.email,
        _bTitle,
        `Wishing you a wonderful birthday from the entire Sayash Vastu family! 🎉`,
        'birthday', 'home'
      );
    }
  }
}
async function deleteAttendance(attId) {
  if (!confirm('Delete this attendance record?')) return;
  const { error } = await sb.from('attendance').update({is_archived: true}).eq('id', attId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Attendance archived!', 'ok');
  loadAttendance();
  loadMyAttendance();
}

async function deleteEmpAttendance(empEmail, monthVal) {
  if (!confirm('Delete all attendance records for this employee this month?')) return;
  const [yr, mo] = monthVal.split('-');
  const start = `${yr}-${mo}-01`;
  const end = new Date(yr, mo, 0).toISOString().split('T')[0];
  const { error } = await sb.from('attendance').delete().eq('employee_email', empEmail).gte('date', start).lte('date', end);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Records deleted!', 'ok');
  loadAttReport();
}

async function toggleEmployee(empId, isActive) {
  const action = isActive ? 'deactivate' : 'activate';
  if (!confirm(`Are you sure you want to ${action} this employee?`)) return;
  const { error } = await sb.from('employees').update({ is_active: !isActive }).eq('id', empId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast(`✅ Employee ${action}d!`, 'ok');
  loadEmployees();
}

async function deleteNotice(noticeId) {
  if (!confirm('Delete this notice?')) return;
  const { error } = await sb.from('notices').update({ is_active: false }).eq('id', noticeId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Notice deleted!', 'ok');
  loadNotices();
}

async function cancelLeave(leaveId) {
  if (!confirm('Cancel this leave request?')) return;
  const { error } = await sb.from('leaves').delete().eq('id', leaveId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Leave cancelled!', 'ok');
  loadLeaves();
}

async function deleteLeaveRecord(leaveId) {
  if (!confirm('Delete this leave record?')) return;
  const { error } = await sb.from('leaves').update({is_archived: true}).eq('id', leaveId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Leave archived!', 'ok');
  loadLeaveApprovals();
}

// ═══════════════════════════════════════════
//  SENIOR REVIEW
// ═══════════════════════════════════════════
async function loadSeniorBadge() {
  const { data } = await sb.from('tasks').select('id').eq('is_archived',false).eq('work_status','Sent to Senior').eq('senior_approval','Pending');
  const count = (data||[]).length;
  const badge = document.getElementById('nb-senior');
  if (badge) { badge.textContent = count; badge.style.display = count > 0 ? 'inline-block' : 'none'; }
}

async function loadSeniorReview() {
  const { data } = await sb.from('tasks').select('*').eq('is_archived',false).eq('work_status','Sent to Senior').order('created_at',{ascending:false});
  const el = document.getElementById('seniorReviewList');
  if (!data || !data.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">🎉</div><div class="empty-title">No pending reviews</div><p>All tasks reviewed!</p></div>';
    return;
  }
  el.innerHTML = data.map(t => `
    <div class="leave-action-card" style="margin-bottom:12px">
      <div class="leave-action-head">
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
            <span style="background:#e8ecf5;color:var(--navy);padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700">${esc(t.project)}</span>
            ${statusBadge(t.work_status)}
          </div>
          <div style="font-size:13px;font-weight:600;color:var(--navy)">${esc(t.task_detail)}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:4px">
            👤 Assigned to: ${esc(t.assigned_to_name)} · End: ${fmtDate(t.end_date)}
          </div>
          ${t.comments ? `<div style="font-size:12px;color:var(--muted);margin-top:6px;padding:8px;background:#f8f9fc;border-radius:6px">💬 ${esc(t.comments)}</div>` : ''}
        </div>
        <div>${t.senior_approval==='Approved'?'<span class="badge b-green">✓ Approved</span>':'<span class="badge b-amber">Pending Review</span>'}</div>
      </div>
      ${t.senior_approval!=='Approved'?`
      <div class="leave-action-actions">
        <button class="btn btn-green btn-sm" onclick="approveSeniorTask('${t.id}')">✅ Approve — Send to CEO</button>
        <button class="btn btn-red btn-sm" onclick="rejectSeniorTask('${t.id}')">↩️ Send Back</button>
      </div>`:''}
    </div>
  `).join('');
}

async function approveSeniorTask(taskId) {
  const { error } = await sb.from('tasks').update({
    senior_approval: 'Approved',
    senior_approved_by: currentUser.name,
    work_status: 'Senior Approved',
    updated_at: new Date().toISOString()
  }).eq('id', taskId);
  if (error) { showToast('❌ '+error.message,'err'); return; }
  showToast('✅ Approved! Sent to CEO.','ok');
  loadSeniorReview();
  loadSeniorBadge();
}

async function rejectSeniorTask(taskId) {
  const reason = prompt('Reason for sending back:');
  if (reason === null) return;
  const { error } = await sb.from('tasks').update({
    work_status: 'In Progress',
    senior_approval: 'Pending',
    comments: (reason ? 'Senior feedback: ' + reason : ''),
    updated_at: new Date().toISOString()
  }).eq('id', taskId);
  if (error) { showToast('❌ '+error.message,'err'); return; }
  showToast('↩️ Task sent back to employee','ok');
  loadSeniorReview();
}

function handleStatusChange(val) {
  const sendToField = document.getElementById('send-to-field');
  if (sendToField) sendToField.style.display = (val==='Completed'||val==='Sent for Review') ? 'block' : 'block';
  const approvalField = document.getElementById('approval-field');
  if (approvalField) approvalField.style.display = val==='Sent for Review' ? 'block' : 'none';
}

// ═══════════════════════════════════════════
//  DELETE TASK
// ═══════════════════════════════════════════
async function ceoFinalizeTask(taskId, decision) {
  if (!decision) return;
  const { error } = await sb.from('tasks').update({
    ceo_approval: decision,
work_status: 'Report Ready',
    report_status: 'Ready',
    completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }).eq('id', taskId);
  if (error) { showToast('❌ '+error.message,'err'); return; }
  showToast('✅ '+decision+' — Report Ready!','ok');
  loadAllTasks();
}

async function openTaskViewModal(taskId) {
  // Always fetch fresh from DB for CEO tasks
  const { data: taskData } = await sb.from('tasks').select('*').eq('id', taskId).maybeSingle();
  let t = taskData || allTasksData.find(x => x.id === taskId);
  if (!t) return;

  const files = await getTaskFiles(taskId);
  const { data: taskUpdates } = await sb.from('task_updates').select('*').eq('task_id', taskId).order('created_at', { ascending: true });
  const today = new Date();
  const endD = t.end_date ? new Date(t.end_date) : null;
  const isLate = endD && today > endD && t.work_status !== 'Completed';

  // Status color
  const sMap = {
    'Not Started': 'background:#f1f3f7;color:var(--muted)',
    'In Progress': 'background:var(--blue-bg);color:var(--blue)',
    'Sent for Review': 'background:var(--amber-bg);color:var(--amber)',
    'Completed': 'background:var(--green-bg);color:var(--green)',
    'Report Ready': 'background:var(--green-bg);color:var(--green)'
  };
  const sStyle = sMap[t.work_status] || 'background:#f1f3f7;color:var(--muted)';

  // Approval section
  let approvalHtml = '';
  if (t.approval_status && t.approval_type) {
    const bg = t.approval_status === 'Approved' ? 'var(--green-bg)' : t.approval_status === 'Rejected' ? 'var(--red-bg)' : 'var(--amber-bg)';
    const col = t.approval_status === 'Approved' ? 'var(--green)' : t.approval_status === 'Rejected' ? 'var(--red)' : 'var(--amber)';
    const icon = t.approval_status === 'Approved' ? '✅' : t.approval_status === 'Rejected' ? '❌' : '⏳';
    approvalHtml = '<div style="background:' + bg + ';border-radius:10px;padding:12px 16px;margin-bottom:14px">'
      + '<div style="font-size:11px;font-weight:700;color:' + col + ';margin-bottom:4px">' + icon + ' APPROVAL: ' + esc(t.approval_type) + ' — ' + esc(t.approval_status) + '</div>'
      + (t.approval_note ? '<div style="font-size:12px;color:var(--text)">' + esc(t.approval_note) + '</div>' : '')
      + '</div>';
  }

  // Files section
  let filesHtml = '';
  if (files.length) {
    filesHtml = '<div style="margin-bottom:14px">'
      + '<div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:8px">📎 Attached Files</div>'
      + '<div style="display:flex;flex-wrap:wrap;gap:6px">' + renderFileChips(files) + '</div>'
      + '</div>';
  }

  // Pending with section
  let pendingHtml = '';
  if (t.pending_with_name) {
    pendingHtml = '<div style="background:var(--purple-bg);border-radius:10px;padding:12px 16px;margin-bottom:14px;border-left:3px solid var(--purple)">'
      + '<div style="font-size:11px;color:var(--purple);font-weight:700;margin-bottom:4px">📌 CURRENTLY WITH</div>'
      + '<div style="font-size:13px;font-weight:700;color:var(--purple)">' + esc(t.pending_with_name) + '</div>'
      + '</div>';
  }

  // Comments section
  let commentsHtml = '';
  if (t.comments) {
    commentsHtml = '<div style="background:#f8f9fc;border-radius:10px;padding:14px;margin-bottom:14px">'
      + '<div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:8px">💬 Latest Comments</div>'
      + '<div style="font-size:13px;color:var(--text);line-height:1.6">' + esc(t.comments) + '</div>'
      + '</div>';
  }

  // Updates thread section
  let updatesHtml = '<div style="background:#f8f9fc;border-radius:10px;padding:14px;margin-bottom:14px">'
    + '<div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:10px">🔄 Updates & Follow-ups (' + (taskUpdates?.length || 0) + ')</div>';
  if (taskUpdates && taskUpdates.length) {
    updatesHtml += taskUpdates.map(u => 
      '<div style="border-left:3px solid var(--gold);padding:8px 12px;margin-bottom:8px;background:#fff;border-radius:0 8px 8px 0">'
      + '<div style="font-size:11px;color:var(--muted);margin-bottom:3px"><strong style="color:var(--navy)">' + esc(u.updated_by_name || '-') + '</strong> · ' + new Date(u.created_at).toLocaleString('en-IN', {day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}) + '</div>'
      + '<div style="font-size:13px;color:var(--text);line-height:1.5;white-space:pre-wrap">' + esc(u.update_text) + '</div>'
      + '</div>'
    ).join('');
  } else {
    updatesHtml += '<div style="font-size:12px;color:var(--muted);margin-bottom:8px">No updates yet</div>';
  }
  updatesHtml += '<div style="display:flex;gap:8px;margin-top:10px">'
    + '<textarea id="tu-new-' + taskId + '" placeholder="Naya update / change / follow-up likho..." style="flex:1;min-height:44px;padding:8px 12px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;font-family:inherit;resize:vertical"></textarea>'
    + '<button class="btn btn-gold btn-sm" onclick="addTaskUpdate(\'' + taskId + '\')" style="align-self:flex-end">➕ Add</button>'
    + '</div></div>';
  const endColor = isLate ? 'var(--red)' : 'var(--navy)';
  const endWeight = isLate ? '700' : '400';

  document.getElementById('taskViewModalContent').innerHTML =
    '<div style="background:linear-gradient(135deg,var(--navy),var(--navy2));border-radius:12px;padding:18px 20px;margin-bottom:18px;color:#fff">'
    + '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap">'
    + '<span style="background:rgba(201,168,76,0.2);color:var(--gold);padding:3px 10px;border-radius:4px;font-size:12px;font-weight:700">' + esc(t.project) + '</span>'
    + '<span style="padding:3px 10px;border-radius:20px;font-size:11px;font-weight:700;' + sStyle + '">' + esc(t.work_status) + '</span>'
    + (t.approval_type ? '<span style="background:rgba(255,255,255,0.1);color:rgba(255,255,255,0.8);padding:3px 10px;border-radius:20px;font-size:11px">' + esc(t.approval_type) + '</span>' : '')
    + '</div>'
    + '<div style="font-size:16px;font-weight:700;color:#fff;line-height:1.4">' + esc(t.task_detail) + '</div>'
    + '</div>'

    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px">'
    + '<div style="background:#f8f9fc;border-radius:10px;padding:14px">'
    + '<div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:8px">Assignment</div>'
    + '<div style="font-size:13px;font-weight:600;color:var(--navy);margin-bottom:4px">👤 ' + esc(t.assigned_to_name) + '</div>'
    + '<div style="font-size:12px;color:var(--muted)">' + esc(t.assigned_to_email) + '</div>'
    + (t.assigned_by_name ? '<div style="font-size:11px;color:var(--muted);margin-top:6px">Assigned by: <strong>' + esc(t.assigned_by_name) + '</strong></div>' : '')
    + '</div>'
    + '<div style="background:#f8f9fc;border-radius:10px;padding:14px">'
    + '<div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;letter-spacing:0.8px;margin-bottom:8px">Timeline</div>'
    + '<div style="font-size:12px;color:var(--muted);margin-bottom:4px">📅 Start: <strong style="color:var(--navy)">' + fmtDate(t.start_date) + '</strong></div>'
    + '<div style="font-size:12px;color:var(--muted)">🏁 End: <strong style="color:' + endColor + ';font-weight:' + endWeight + '">' + fmtDate(t.end_date) + (isLate ? ' ⚠️' : '') + '</strong></div>'
    + '<div style="font-size:11px;color:var(--muted);margin-top:6px">Created: ' + new Date(t.created_at).toLocaleDateString('en-IN') + '</div>'
    + '</div>'
    + '</div>'

+ pendingHtml
    + commentsHtml
    + updatesHtml
    + approvalHtml
    + filesHtml;
  
  document.getElementById('taskViewModal').classList.add('open');
}

async function addTaskUpdate(taskId) {
  const ta = document.getElementById('tu-new-' + taskId);
  const text = ta?.value.trim();
  if (!text) { showToast('⚠️ Write an update first', 'warn'); return; }

  const { error } = await sb.from('task_updates').insert({
    task_id: taskId,
    update_text: text,
    updated_by_name: currentUser.name,
    updated_by_email: currentUser.email
  });
  if (error) { showToast('❌ ' + error.message, 'err'); return; }

  // Task ko reopen karo agar completed tha
  const { data: t } = await sb.from('tasks').select('assigned_to_email, assigned_to_name, assigned_by_email, work_status, task_detail').eq('id', taskId).maybeSingle();
  if (t && (t.work_status === 'Completed' || t.work_status === 'Report Ready')) {
    await sb.from('tasks').update({ work_status: 'In Progress' }).eq('id', taskId);
  }

  // Notification bhejo (khud ko chhodke)
  if (t) {
    const notifyTo = [];
    if (t.assigned_to_email && t.assigned_to_email !== currentUser.email) notifyTo.push(t.assigned_to_email);
    if (t.assigned_by_email && t.assigned_by_email !== currentUser.email && !notifyTo.includes(t.assigned_by_email)) notifyTo.push(t.assigned_by_email);
    for (const em of notifyTo) {
      await createNotification(em, '🔄 Task Update — ' + currentUser.name,
        currentUser.name + ' ne task pe update dala: "' + text.substring(0, 80) + (text.length > 80 ? '...' : '') + '"',
        'info', 'tasks');
    }
  }

  showToast('✅ Update added!', 'ok');
  openTaskViewModal(taskId); // Modal refresh — naya update dikhega
}
async function openCeoTaskUpdateModal(taskId) {
  let t = allTasksData.find(x => x.id === taskId);
  if (!t) {
    const { data } = await sb.from('tasks').select('*').eq('id', taskId).single();
    t = data;
  }
  if (!t) return;

  // Reuse taskModal for CEO too
  currentTaskRow = t;
  const locked = t.work_status === 'Completed';

  document.getElementById('taskModalContent').innerHTML =
    '<div style="margin-bottom:16px;padding:14px;background:#f8f9fc;border-radius:10px;border:1px solid var(--border)">'
    + '<div style="font-size:13px;font-weight:700;color:var(--navy)">' + esc(t.project) + '</div>'
    + '<div style="font-size:12px;color:var(--muted);margin-top:4px;line-height:1.5">' + esc(t.task_detail) + '</div>'
    + '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">'
    + statusBadge(t.work_status)
    + '<span style="font-size:11px;color:var(--muted)">Assigned by: ' + esc(t.assigned_by_name || '—') + '</span>'
    + '<span style="font-size:11px;color:var(--muted)">End: ' + fmtDate(t.end_date) + '</span>'
    + '</div>'
    + '</div>'
    + (locked ? '<div class="badge b-green" style="margin-bottom:12px">✅ Task Completed</div>' :
      '<div class="field" style="margin-bottom:14px">'
      + '<label>Update Status</label>'
      + '<select id="modal-status" onchange="handleStatusChange(this.value)">'
      + ['Not Started','In Progress','Sent for Review','Completed'].map(s => '<option' + (s === t.work_status ? ' selected' : '') + '>' + s + '</option>').join('')
      + '</select>'
      + '</div>'
      + '<div id="approval-field" style="margin-bottom:14px;display:none">'
      + '<label style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);margin-bottom:5px">Approval Type</label>'
      + '<select id="modal-approval" style="width:100%;padding:9px 12px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;font-family:Manrope,sans-serif;outline:none">'
      + '<option value="">— Select Approval —</option>'
      + '<option value="Approval for SG">Approval for SG</option>'
      + '<option value="Approval for YG">Approval for YG</option>'
      + '</select>'
      + '</div>'
    )
    + '<div class="field" style="margin-bottom:14px">'
    + '<label>Comments / Notes</label>'
    + '<textarea id="modal-comments">' + esc(t.comments || '') + '</textarea>'
    + '</div>'
    + '<div class="field">'
    + '<label>Upload File (Optional)</label>'
    + '<div class="upload-zone" onclick="document.getElementById(&quot;modal-file&quot;).click()" ondragover="event.preventDefault();this.classList.add(&quot;drag&quot;)" ondragleave="this.classList.remove(&quot;drag&quot;)" ondrop="event.preventDefault();this.classList.remove(&quot;drag&quot;);handleFileDrop(event)">'
    + '<input type="file" id="modal-file" accept=".pdf,.jpg,.jpeg,.png,.xlsx,.docx,.dwg,.zip" onchange="previewFile(this)"/>'
    + '<div class="upload-zone-icon">📎</div>'
    + '<div class="upload-zone-text">Click or drag file here</div>'
    + '</div>'
    + '<div id="file-preview" style="margin-top:8px"></div>'
    + '</div>'
    + '<div id="modalMsg" style="font-size:12px;font-weight:600;margin-top:8px"></div>';

  // Load employees for send-to dropdown (hidden for CEO tasks, but needed by saveTaskUpdate)
  const sendToHtml = '<div id="send-to-field" style="display:none"><select id="modal-send-to"><option value="">—</option></select></div>';
  document.getElementById('taskModalContent').innerHTML += sendToHtml;

  document.getElementById('taskModal').classList.add('open');
}

async function deleteTask(taskId, reload=false) {
  if (!confirm('Delete this task?')) return;
  const { error } = await sb.from('tasks').update({is_archived: true}).eq('id', taskId);
  if (error) { showToast('❌ Failed: ' + error.message, 'err'); return; }
  showToast('✅ Task archived!', 'ok');
  if (reload) { loadAllTasks(); } else { loadMyTasks(); }
}

// ═══════════════════════════════════════════
//  PERFORMANCE
// ═══════════════════════════════════════════
async function loadPerformance() {
const isCEO = currentUser.role === 'ceo';
  const subtitle = document.getElementById('perfSubtitle');
  if (subtitle) subtitle.textContent = isCEO ? 'Team performance overview for this month' : 'Your performance overview for this month';

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const monthEnd = new Date(now.getFullYear(), now.getMonth()+1, 0).toISOString().split('T')[0];
  const totalDays = new Date(now.getFullYear(), now.getMonth()+1, 0).getDate();
  const today = new Date(); today.setHours(0,0,0,0);

  if (isCEO) {
    document.getElementById('allPerfSection').style.display = 'block';
    document.getElementById('myPerfCard').style.display = 'none';
let { data: emps } = await sb.from('employees').select(EMP_COLS).eq('is_active', true);
    emps = (emps || []).filter(e => !['ceo','hr'].includes(String(e.role||'').toLowerCase()));   // hide CEO & HR from team report
    const { data: allTasks } = await sb.from('tasks').select('*').eq('is_archived',false);
const { data: allAtt } = await sb.from('attendance').select('*').eq('is_archived',false).gte('date', monthStart).lte('date', monthEnd);
    // Site visits — same source & logic as the "Site Visit / MOM" page summary:
    // every site_visits entry counts, combined names ("Ashmit, Rajendra Lal") credit each person.
    const { data: svRows } = await sbClient.from('site_visits').select('visited_by');
    const visitCounts = {};
    (emps || []).forEach(emp => {
      const full = String(emp.name || '').trim().toLowerCase();
      const first = full.split(/\s+/)[0];
      if (!first) return;
      let n = 0;
      (svRows || []).forEach(v => {
        const parts = String(v.visited_by || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
        if (parts.some(pt => pt === full || pt === first || pt.startsWith(first + ' ') || full.startsWith(pt + ' '))) n++;
      });
      visitCounts[emp.name] = n;
    });
const { data: allLeadsForPerf } = await sbClient.from('clients').select('assigned_to_name, status, lead_converted_at').not('assigned_to_name', 'is', null);
    const leadCounts = {};
    const convertedCounts = {};
    (allLeadsForPerf || []).forEach(l => {
      leadCounts[l.assigned_to_name] = (leadCounts[l.assigned_to_name] || 0) + 1;
      if (l.lead_converted_at) convertedCounts[l.assigned_to_name] = (convertedCounts[l.assigned_to_name] || 0) + 1;
    });
    const tbody = document.getElementById('perfTableBody');
    if (!emps || !emps.length) {
      tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:30px;color:var(--muted)">No employees found</td></tr>';
      return;
    }
    tbody.innerHTML = emps.map((emp, i) => {
      const empTasks = (allTasks||[]).filter(t => t.assigned_to_email === emp.email);
      const total = empTasks.length;
      const completed = empTasks.filter(t => t.work_status === 'Completed' || t.work_status === 'Report Ready').length;
      const pending = empTasks.filter(t => t.work_status === 'Not Started' || t.work_status === 'In Progress').length;
      const delayed = empTasks.filter(t => {
        const ed = t.end_date ? new Date(t.end_date) : null;
        return ed && today > ed && t.work_status !== 'Completed' && t.work_status !== 'Report Ready';
      }).length;
      const completionPct = total > 0 ? Math.round((completed/total)*100) : 0;
      const empAtt = (allAtt||[]).filter(a => a.employee_email === emp.email);
      const presentDays = empAtt.filter(a => a.status === 'Present').length;
      const _nw = new Date(); let _wd = 0; const _dim = new Date(_nw.getFullYear(), _nw.getMonth()+1, 0).getDate();
      for (let _d = 1; _d <= _dim; _d++) { const _dt = new Date(_nw.getFullYear(), _nw.getMonth(), _d); if (_dt > _nw || _dt.getDay() === 0) continue; _wd++; }
      const _halfC = empAtt.filter(a => a.status === 'Half Day').length;
    const attPct = Math.min(100, Math.round(((presentDays + _halfC*0.5) / Math.max(1, _wd - empAtt.filter(a => a.status === 'Leave').length)) * 100));
      let status, statusClass;
      const score = (completionPct * 0.6) + (attPct * 0.4);
      if (score >= 90) { status = '🟢 Excellent'; statusClass = 'b-green'; }
      else if (score >= 75) { status = '🔵 Good'; statusClass = 'b-blue'; }
      else if (score >= 60) { status = '🟡 Average'; statusClass = 'b-amber'; }
      else { status = '🔴 Needs Improvement'; statusClass = 'b-red'; }
      const compColor = completionPct >= 75 ? 'var(--green)' : completionPct >= 50 ? 'var(--amber)' : 'var(--red)';
      const attColor = attPct >= 75 ? 'var(--green)' : attPct >= 50 ? 'var(--amber)' : 'var(--red)';
      return `<tr>
        <td style="color:var(--muted);font-size:11px">${i+1}</td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="av" style="background:var(--navy);width:28px;height:28px;font-size:10px">${esc(emp.name).substring(0,2).toUpperCase()}</div>
<div>
<div style="font-weight:600;font-size:13px;cursor:pointer;color:var(--blue);text-decoration:underline" onclick="openEmpPerfReport('${emp.email}','${esc(emp.name)}')">${esc(getDisplayName(emp.name, emps))}</div>
              <div style="font-size:10px;color:var(--muted)">${esc(emp.designation||'')}</div>
            </div>
          </div>
        </td>
        <td style="font-size:12px">${esc(emp.department||'—')}</td>
        <td style="font-weight:700;text-align:center">${total}</td>
        <td style="color:var(--green);font-weight:700;text-align:center">${completed}</td>
        <td style="color:var(--amber);font-weight:700;text-align:center">${pending}</td>
        <td style="color:var(--red);font-weight:700;text-align:center">${delayed}</td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="progress-bar" style="width:60px"><div class="progress-fill" style="width:${completionPct}%;background:${compColor}"></div></div>
            <span style="font-size:12px;font-weight:700;color:${compColor}">${completionPct}%</span>
          </div>
        </td>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <div class="progress-bar" style="width:60px"><div class="progress-fill" style="width:${attPct}%;background:${attColor}"></div></div>
            <span style="font-size:12px;font-weight:700;color:${attColor}">${attPct}%</span>
          </div>
</td>
<td style="text-align:center;font-weight:700;color:var(--navy)">${visitCounts[emp.name] || '—'}</td>
        <td style="text-align:center;font-weight:700;color:var(--amber)">${leadCounts[emp.name] || '—'}</td>
        <td style="text-align:center;font-weight:700;color:var(--green)">${convertedCounts[emp.name] || '—'}</td>
        <td><span class="badge ${statusClass}" style="font-size:10px;white-space:nowrap">${status}</span></td>
      </tr>`;
    }).join('');
  } else {

    // Employee view
    document.getElementById('myPerfCard').style.display = 'none';   // hidden — new performance panel above replaces it
    document.getElementById('allPerfSection').style.display = 'none';
    const { data: myTasksData } = await sb.from('tasks').select('*').eq('assigned_to_email', currentUser.email).eq('is_archived',false);
    const { data: myAtt } = await sb.from('attendance').select('*').eq('employee_email', currentUser.email).eq('is_archived',false).gte('date', monthStart).lte('date', monthEnd);
    const total = (myTasksData||[]).length;
    const completed = (myTasksData||[]).filter(t => t.work_status==='Completed'||t.work_status==='Report Ready').length;
    const pending = (myTasksData||[]).filter(t => t.work_status==='Not Started'||t.work_status==='In Progress').length;
    const delayed = (myTasksData||[]).filter(t => { const ed = t.end_date ? new Date(t.end_date) : null; return ed && today > ed && t.work_status !== 'Completed'; }).length;
    const completionPct = total > 0 ? Math.round((completed/total)*100) : 0;
const presentDays = (myAtt||[]).filter(a => a.status==='Present').length;
    const _nw = new Date(); let _wd = 0; const _dim = new Date(_nw.getFullYear(), _nw.getMonth()+1, 0).getDate();
    for (let _d = 1; _d <= _dim; _d++) { const _dt = new Date(_nw.getFullYear(), _nw.getMonth(), _d); if (_dt > _nw || _dt.getDay() === 0) continue; _wd++; }
    const _halfM = (myAtt||[]).filter(a => a.status==='Half Day').length;
    const attPct = Math.min(100, Math.round(((presentDays + _halfM*0.5) / Math.max(1, _wd - (myAtt||[]).filter(a => a.status==='Leave').length)) * 100));
    const totalHrs = (myAtt||[]).reduce((s,a) => s + parseFloat(a.working_hours||0), 0);
    const _hrDaysM = (myAtt||[]).filter(a => parseFloat(a.working_hours||0) > 0).length;   // completed days only
    const avgHrs = _hrDaysM > 0 ? (totalHrs/_hrDaysM).toFixed(1) : '0.0';
    const { data: myVisits } = await sbClient.from('site_visits').select('id').eq('visited_by', currentUser.name);
    const mySiteVisitCount = (myVisits || []).length;
    let status, statusColor;
    const score = (completionPct * 0.6) + (attPct * 0.4);
    if (score >= 90) { status = '🟢 Excellent'; statusColor = 'var(--green)'; }
    else if (score >= 75) { status = '🔵 Good'; statusColor = 'var(--blue)'; }
    else if (score >= 60) { status = '🟡 Average'; statusColor = 'var(--amber)'; }
    else { status = '🔴 Needs Improvement'; statusColor = 'var(--red)'; }
   document.getElementById('myPerfContent').innerHTML = `
  <div style="padding:16px;max-width:100%;width:100%">
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px">
        <div style="background:var(--bg);border-radius:10px;padding:16px;text-align:center;border-top:3px solid var(--navy)">
          <div style="font-size:28px;font-weight:800;color:var(--navy)">${total}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:4px;text-transform:uppercase;font-weight:700">Total Tasks</div>
        </div>
        <div style="background:var(--green-bg);border-radius:10px;padding:16px;text-align:center;border-top:3px solid var(--green)">
          <div style="font-size:28px;font-weight:800;color:var(--green)">${completed}</div>
          <div style="font-size:11px;color:var(--green);margin-top:4px;text-transform:uppercase;font-weight:700">Completed</div>
        </div>
        <div style="background:var(--amber-bg);border-radius:10px;padding:16px;text-align:center;border-top:3px solid var(--amber)">
          <div style="font-size:28px;font-weight:800;color:var(--amber)">${pending}</div>
          <div style="font-size:11px;color:var(--amber);margin-top:4px;text-transform:uppercase;font-weight:700">Pending</div>
        </div>
        <div style="background:var(--red-bg);border-radius:10px;padding:16px;text-align:center;border-top:3px solid var(--red)">
          <div style="font-size:28px;font-weight:800;color:var(--red)">${delayed}</div>
          <div style="font-size:11px;color:var(--red);margin-top:4px;text-transform:uppercase;font-weight:700">Delayed</div>
        </div>
      </div>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:14px">
        <div style="background:var(--bg);border-radius:10px;padding:16px">
          <div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:8px">Task Completion</div>
          <div style="font-size:28px;font-weight:800;color:${completionPct>=75?'var(--green)':completionPct>=50?'var(--amber)':'var(--red)'}">${completionPct}%</div>
          <div class="progress-bar" style="margin-top:8px"><div class="progress-fill" style="width:${completionPct}%;background:${completionPct>=75?'var(--green)':completionPct>=50?'var(--amber)':'var(--red)'}"></div></div>
        </div>
        <div style="background:var(--bg);border-radius:10px;padding:16px">
          <div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:8px">Attendance</div>
          <div style="font-size:28px;font-weight:800;color:${attPct>=75?'var(--green)':attPct>=50?'var(--amber)':'var(--red)'}">${attPct}%</div>
          <div class="progress-bar" style="margin-top:8px"><div class="progress-fill" style="width:${attPct}%;background:${attPct>=75?'var(--green)':attPct>=50?'var(--amber)':'var(--red)'}"></div></div>
          <div style="font-size:11px;color:var(--muted);margin-top:6px">⏱️ Avg ${avgHrs}h/day</div>
        </div>
        <div style="background:var(--bg);border-radius:10px;padding:16px">
          <div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:8px">Overall Status</div>
          <div style="font-size:20px;font-weight:800;color:${statusColor};margin-top:8px">${status}</div>
          <div style="font-size:11px;color:var(--muted);margin-top:8px">Score: ${Math.round(score)}%</div>
        </div>
      </div>
      </div>
    `;
  }
}

async function openEmpPerfReport(empEmail, empName) {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const monthEnd = new Date(now.getFullYear(), now.getMonth()+1, 0).toISOString().split('T')[0];
  const today = new Date(); today.setHours(0,0,0,0);

  const { data: tasks } = await sb.from('tasks').select('*').eq('assigned_to_email', empEmail).eq('is_archived', false).order('created_at', {ascending: false});
  const { data: attData } = await sb.from('attendance').select('*').eq('employee_email', empEmail).eq('is_archived', false).gte('date', monthStart).lte('date', monthEnd);

  const total = (tasks||[]).length;
  const completed = (tasks||[]).filter(t => t.work_status==='Completed'||t.work_status==='Report Ready').length;
  const inProgress = (tasks||[]).filter(t => t.work_status==='In Progress').length;
  const pending = (tasks||[]).filter(t => t.work_status==='Not Started').length;
  const delayed = (tasks||[]).filter(t => {
    const ed = t.end_date ? new Date(t.end_date) : null;
    return ed && today > ed && t.work_status !== 'Completed';
  }).length;
  const completionPct = total > 0 ? Math.round((completed/total)*100) : 0;
const presentDays = (attData||[]).filter(a => a.status==='Present').length;
  const halfDays = (attData||[]).filter(a => a.status==='Half Day').length;
  const { data: hlds } = await sb.from('holidays').select('date').gte('date', monthStart).lte('date', monthEnd);
  const holidaySet = new Set((hlds||[]).map(h => h.date));
  let workingDays = 0;
  const lastDay = Math.min(now.getDate(), new Date(now.getFullYear(), now.getMonth()+1, 0).getDate());
  for (let d = 1; d <= lastDay; d++) {
    const dt = new Date(now.getFullYear(), now.getMonth(), d);
    const ds = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    if (dt.getDay() === 0) continue;              // Sunday
    if (holidaySet.has(ds)) continue;             // Holiday
    workingDays++;
  }
  const attPct = workingDays > 0 ? Math.min(100, Math.round(((presentDays + halfDays*0.5)/workingDays)*100)) : 0;
  const totalHrs = (attData||[]).reduce((s,a) => s + parseFloat(a.working_hours||0), 0);
  const score = (completionPct * 0.6) + (attPct * 0.4);
  let status, statusColor;
  if (score >= 90) { status = '🟢 Excellent'; statusColor = 'var(--green)'; }
  else if (score >= 75) { status = '🔵 Good'; statusColor = 'var(--blue)'; }
  else if (score >= 60) { status = '🟡 Average'; statusColor = 'var(--amber)'; }
  else { status = '🔴 Needs Improvement'; statusColor = 'var(--red)'; }

  document.getElementById('compModalContent').innerHTML = `
    <div style="background:linear-gradient(135deg,var(--navy),var(--navy2));border-radius:12px;padding:18px;margin-bottom:16px;color:#fff">
      <div style="font-size:18px;font-weight:800">${esc(empName)}</div>
      <div style="font-size:13px;color:rgba(255,255,255,0.6);margin-top:4px">Performance Report — ${now.toLocaleString('en',{month:'long',year:'numeric'})}</div>
      <div style="font-size:22px;font-weight:800;color:var(--gold);margin-top:8px">${status}</div>
      <div style="font-size:12px;color:rgba(255,255,255,0.5)">Score: ${Math.round(score)}%</div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:16px">
      <div style="background:var(--bg);border-radius:10px;padding:14px;text-align:center;border-top:3px solid var(--navy)">
        <div style="font-size:24px;font-weight:800;color:var(--navy)">${total}</div>
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-top:4px">Total Tasks</div>
      </div>
      <div style="background:var(--green-bg);border-radius:10px;padding:14px;text-align:center;border-top:3px solid var(--green)">
        <div style="font-size:24px;font-weight:800;color:var(--green)">${completed}</div>
        <div style="font-size:10px;color:var(--green);font-weight:700;text-transform:uppercase;margin-top:4px">Completed</div>
      </div>
      <div style="background:var(--red-bg);border-radius:10px;padding:14px;text-align:center;border-top:3px solid var(--red)">
        <div style="font-size:24px;font-weight:800;color:var(--red)">${delayed}</div>
        <div style="font-size:10px;color:var(--red);font-weight:700;text-transform:uppercase;margin-top:4px">Delayed</div>
      </div>
      <div style="background:var(--blue-bg);border-radius:10px;padding:14px;text-align:center;border-top:3px solid var(--blue)">
        <div style="font-size:24px;font-weight:800;color:var(--blue)">${inProgress}</div>
        <div style="font-size:10px;color:var(--blue);font-weight:700;text-transform:uppercase;margin-top:4px">In Progress</div>
      </div>
      <div style="background:var(--amber-bg);border-radius:10px;padding:14px;text-align:center;border-top:3px solid var(--amber)">
        <div style="font-size:24px;font-weight:800;color:var(--amber)">${pending}</div>
        <div style="font-size:10px;color:var(--amber);font-weight:700;text-transform:uppercase;margin-top:4px">Not Started</div>
      </div>
      <div style="background:var(--bg);border-radius:10px;padding:14px;text-align:center;border-top:3px solid var(--navy)">
        <div style="font-size:24px;font-weight:800;color:var(--navy)">${presentDays}d</div>
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-top:4px">Present Days</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:16px">
      <div style="background:var(--bg);border-radius:10px;padding:14px">
        <div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:8px">Task Completion</div>
        <div style="font-size:26px;font-weight:800;color:${completionPct>=75?'var(--green)':completionPct>=50?'var(--amber)':'var(--red)'}">${completionPct}%</div>
        <div class="progress-bar" style="margin-top:8px"><div class="progress-fill" style="width:${completionPct}%;background:${completionPct>=75?'var(--green)':completionPct>=50?'var(--amber)':'var(--red)'}"></div></div>
      </div>
      <div style="background:var(--bg);border-radius:10px;padding:14px">
        <div style="font-size:11px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:8px">Attendance</div>
        <div style="font-size:26px;font-weight:800;color:${attPct>=75?'var(--green)':attPct>=50?'var(--amber)':'var(--red)'}">${attPct}%</div>
        <div class="progress-bar" style="margin-top:8px"><div class="progress-fill" style="width:${attPct}%;background:${attPct>=75?'var(--green)':attPct>=50?'var(--amber)':'var(--red)'}"></div></div>
        <div style="font-size:11px;color:var(--muted);margin-top:6px">⏱️ Total: ${totalHrs.toFixed(1)}h</div>
      </div>
    </div>
    <div style="font-size:12px;font-weight:700;color:var(--muted);text-transform:uppercase;margin-bottom:8px">All Tasks (${total})</div>
    ${(tasks||[]).length ? (tasks||[]).map(t => {
const isLate = t.end_date && today > new Date(t.end_date) && t.work_status !== 'Completed' && t.work_status !== 'Report Ready';
      const isDone = t.work_status==='Completed'||t.work_status==='Report Ready';
      return '<div style="display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #f5f6fa;' + (isDone?'opacity:0.6':'') + (isLate?'background:#fdf0ee;padding:10px 8px;border-radius:6px;margin-bottom:4px':'') + '">'
        + '<div style="flex:1">'
        + '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">'
        + '<span style="background:#e8ecf5;color:var(--navy);padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700">' + esc(t.project) + '</span>'
        + statusBadge(t.work_status)
        + (isLate?'<span class="badge b-red" style="font-size:9px">⚠️ Late</span>':'')
        + '</div>'
        + '<div style="font-size:12px;color:var(--navy);font-weight:600">' + esc(t.task_detail.substring(0,60)) + (t.task_detail.length>60?'...':'') + '</div>'
+ '<div style="display:flex;align-items:center;gap:8px;margin-top:4px">'
+ '<div style="font-size:11px;color:var(--muted)">📅 End: ' + fmtDate(t.end_date) + '</div>'
+ '<button class="btn btn-outline btn-sm" onclick="openTaskViewModal(\'' + t.id + '\');"> 👁️ View</button>'
+ '</div>'
        + '</div>'
        + '</div>';
    }).join('') : '<div style="font-size:12px;color:var(--muted);text-align:center;padding:16px">No tasks found</div>'}
    `;
  document.getElementById('complianceModal').classList.add('open');
}

async function exportPerformancePDF() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const trs = [...document.querySelectorAll('#perfTableBody tr')].filter(tr => tr.querySelectorAll('td').length >= 13);
  const cell = (tr, i) => (tr.querySelectorAll('td')[i]?.textContent || '').replace(/\s+/g, ' ').trim();
  const statusOf = tr => { const t = cell(tr, 12); return t.includes('Excellent') ? 'Excellent' : t.includes('Good') ? 'Good' : t.includes('Average') ? 'Average' : t.includes('Needs') ? 'Needs Improvement' : t; };
  const cnt = k => trs.filter(tr => statusOf(tr) === k).length;
  const monthName = new Date().toLocaleString('en', { month: 'long', year: 'numeric' });
  let y = await _pdfHeader(doc, 'PERFORMANCE REPORT', {
    left: [['Report For', monthName], ['Employees', String(trs.length)]],
    right: [['Generated On', new Date().toLocaleDateString('en-IN')], ['Generated By', currentUser.name]]
  });
  y = _pdfSummary(doc, y, ['TOTAL EMPLOYEES', 'EXCELLENT', 'GOOD', 'AVERAGE', 'NEEDS IMPROVEMENT'],
    [trs.length, cnt('Excellent'), cnt('Good'), cnt('Average'), cnt('Needs Improvement')],
    [_PDF.NAVY, _PDF.GREEN, _PDF.BLUE, _PDF.AMBER, _PDF.RED]);
  const rows = trs.map((tr, i) => [String(i + 1), cell(tr, 1), cell(tr, 2), cell(tr, 3), cell(tr, 4), cell(tr, 5), cell(tr, 6),
    cell(tr, 7).replace(/[^\d.%]/g, ''), cell(tr, 8).replace(/[^\d.%]/g, ''), cell(tr, 9), cell(tr, 10), cell(tr, 11), statusOf(tr)]);
  const sc = { 'Excellent': _PDF.GREEN, 'Good': _PDF.BLUE, 'Average': _PDF.AMBER, 'Needs Improvement': _PDF.RED };
  y = _pdfTable(doc, y, 'EMPLOYEE PERFORMANCE DETAILS',
    ['#', 'Name', 'Dept', 'Total Tasks', 'Completed', 'Pending', 'Delayed', 'Completion %', 'Attendance %', 'Site Visits', 'Leads', 'Converted', 'Status'],
    [6, 30, 20, 13, 13, 12, 12, 16, 16, 13, 10, 13, 24], rows,
    (i, v) => i === 12 ? (sc[v] || _PDF.MUTED) : i === 4 ? _PDF.GREEN : (i === 6 && v !== '0') ? _PDF.RED : null);
  _pdfFinish(doc, y);
  doc.save('SayashVastu_Performance_' + new Date().toISOString().split('T')[0] + '.pdf');
  showToast('✅ Performance PDF exported!', 'ok');
}

// ═══════════════════════════════════════════
//  FOLLOW-UP TASKS (Tasks assigned BY me to others)
// ═══════════════════════════════════════════
async function loadFollowUp() {
  const { data: tasks } = await sb.from('tasks')
    .select('*')
    .eq('assigned_by_email', currentUser.email)
    .neq('assigned_to_email', currentUser.email)
    .eq('is_archived', false)
    .order('created_at', {ascending: false});
  
 const followTasks = tasks || [];
  const total = followTasks.length;
  const active = followTasks.filter(t => t.work_status !== 'Completed' && t.work_status !== 'Report Ready').length;
  const done = followTasks.filter(t => t.work_status === 'Completed' || t.work_status === 'Report Ready').length;

  document.getElementById('fu-total').textContent = total;
  document.getElementById('fu-active').textContent = active;
  document.getElementById('fu-done').textContent = done;

  // Update badge
  const badge = document.getElementById('nb-followup');
  if (badge) {
    badge.textContent = active;
    badge.style.display = active > 0 ? 'inline-block' : 'none';
  }

  const el = document.getElementById('followUpList');
  if (!followTasks.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">👁️</div><div class="empty-title">No follow-up tasks</div><p>Tasks you assign to others will appear here</p></div>';
    return;
  }

  const today = new Date(); today.setHours(0,0,0,0);

  el.innerHTML = followTasks.map(t => {
    const endD = t.end_date ? new Date(t.end_date) : null;
    const isLate = endD && today > endD && t.work_status !== 'Completed';
    let statusColor = 'var(--blue)';
    if (t.work_status === 'Completed' || t.work_status === 'Report Ready') statusColor = 'var(--green)';
    else if (isLate) statusColor = 'var(--red)';
    else if (t.work_status === 'Sent for Review') statusColor = 'var(--amber)';

    return '<div class="panel" style="margin-bottom:12px;border-left:3px solid ' + statusColor + ';' + (isLate ? 'background:linear-gradient(90deg,#fdf0ee,#fff)' : '') + '">'
      + '<div class="panel-head">'
      + '<div style="flex:1">'
      + '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">'
      + '<span style="background:#e8ecf5;color:var(--navy);padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700">' + esc(t.project) + '</span>'
      + statusBadge(t.work_status)
      + (isLate ? '<span class="badge b-red">⚠️ Delayed</span>' : '')
      + '</div>'
      + '<div style="font-size:13px;font-weight:600;color:var(--navy);margin-bottom:6px">' + esc(t.task_detail.substring(0,80)) + (t.task_detail.length > 80 ? '...' : '') + '</div>'
      + '<div style="display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:var(--muted)">'
      + '<span>👤 Assigned to: <strong style="color:var(--navy)">' + esc(t.assigned_to_name) + '</strong></span>'
      + '<span>📅 End: <span style="color:' + (isLate ? 'var(--red)' : 'var(--muted)') + ';font-weight:' + (isLate ? '700' : '400') + '">' + fmtDate(t.end_date) + '</span></span>'
      + (t.pending_with_name ? '<span>📌 With: <strong style="color:var(--purple)">' + esc(t.pending_with_name) + '</strong></span>' : '')
      + '</div>'
+ (t.comments ? '<div style="margin-top:8px;padding:8px 12px;background:var(--bg);border-radius:8px;font-size:12px;color:var(--muted)">💬 ' + esc(t.comments) + '</div>' : '')
+ (t.file_url ? '<div style="margin-top:8px"><a href="' + t.file_url + '" target="_blank" class="btn btn-outline btn-sm">📎 ' + esc(t.file_name || 'View Attachment') + '</a></div>' : '')
      + '</div>'
+ '<div style="padding:10px 18px;border-top:1px solid var(--border);background:#fafbff;display:flex;gap:8px">'
      + '<button class="btn btn-primary btn-sm" onclick="openTaskViewModal(\'' + t.id + '\')">👁️ View Details</button>'
      + '<button class="btn btn-gold btn-sm" onclick="openFollowUpEditModal(\'' + t.id + '\')">✏️ Edit</button>'
      + '<button class="btn btn-sm" onclick="deleteFollowUpTask(\'' + t.id + '\')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️ Delete</button>'
      + '</div>'
      + '</div>'
      + '</div>';
  }).join('');
  }

  async function deleteFollowUpTask(id) {
  if (!confirm('Delete this task permanently?')) return;
  const { error } = await sb.from('tasks').update({ is_archived: true }).eq('id', id);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Task deleted!', 'ok');
  loadFollowUp();
}
async function openFollowUpEditModal(taskId) {
  const { data: t } = await sb.from('tasks').select('*').eq('id', taskId).single();
  if (!t) return;
  currentTaskRow = t;

  document.getElementById('taskModalContent').innerHTML = `
    <div style="margin-bottom:16px;padding:14px;background:#f8f9fc;border-radius:10px;border:1px solid var(--border)">
      <div style="font-size:13px;font-weight:700;color:var(--navy)">${esc(t.project)}</div>
      <div style="margin-top:8px">
        ${statusBadge(t.work_status)}
        <span style="font-size:11px;color:var(--muted);margin-left:8px">👤 Assigned to: ${esc(t.assigned_to_name)}</span>
      </div>
    </div>
    <div class="field" style="margin-bottom:14px">
      <label>Task Detail</label>
      <textarea id="modal-task-detail">${esc(t.task_detail)}</textarea>
    </div>
    <div class="form-grid cols-2" style="margin-bottom:14px">
      <div class="field">
        <label>Start Date</label>
        <input type="date" id="modal-start-date" value="${t.start_date||''}"/>
      </div>
      <div class="field">
        <label>End Date</label>
        <input type="date" id="modal-end-date" value="${t.end_date||''}"/>
      </div>
    </div>
    <div id="modalMsg" style="font-size:12px;font-weight:600;margin-top:8px"></div>
  `;
  document.getElementById('taskModal').classList.add('open');
  document.getElementById('taskModalSaveBtn').setAttribute('onclick', 'saveFollowUpEdit()');
}

async function saveFollowUpEdit() {
  if (!currentTaskRow) return;
  const newTaskDetail = document.getElementById('modal-task-detail')?.value?.trim();
  const newStartDate = document.getElementById('modal-start-date')?.value;
  const newEndDate = document.getElementById('modal-end-date')?.value;

  const updates = { updated_at: new Date().toISOString() };
  if (newTaskDetail) updates.task_detail = newTaskDetail;
  if (newStartDate) updates.start_date = newStartDate;
  if (newEndDate) updates.end_date = newEndDate;

  const { error } = await sb.from('tasks').update(updates).eq('id', currentTaskRow.id);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }

  showToast('✅ Task updated!', 'ok');
  closeModal('taskModal');
  document.getElementById('taskModalSaveBtn').setAttribute('onclick', 'saveTaskUpdate()');
  loadFollowUp();
}
async function loadFollowUpBadge() {
  try {
    const { count } = await sb.from('tasks').select('*', {count: 'exact'})
      .eq('assigned_by_email', currentUser.email)
      .neq('assigned_to_email', currentUser.email)
      .eq('is_archived', false)
      .neq('work_status', 'Completed')
      .neq('work_status', 'Report Ready');
    const badge = document.getElementById('nb-followup');
    if (badge) {
      badge.textContent = count || 0;
      badge.style.display = (count && count > 0) ? 'inline-block' : 'none';
    }
  } catch(e) {}
}

// ═══════════════════════════════════════════
//  MY REPORTS (Employee)
// ═══════════════════════════════════════════
async function loadMyReports() {
  const { data: reports } = await sb.from('tasks')
    .select('*')
    .eq('assigned_to_email', currentUser.email)
    .eq('is_archived', false)
    .not('approval_type', 'is', null)
    .order('updated_at', {ascending: false});

  const myReports = reports || [];

  const pending = myReports.filter(r => r.approval_status === 'Pending').length;
  const approved = myReports.filter(r => r.approval_status === 'Approved').length;
  const rejected = myReports.filter(r => r.approval_status === 'Rejected').length;

  document.getElementById('mr-pending').textContent = pending;
  document.getElementById('mr-approved').textContent = approved;
  document.getElementById('mr-rejected').textContent = rejected;

  // Update badge
  const badge = document.getElementById('nb-my-reports');
  if (badge) {
    badge.textContent = pending;
    badge.style.display = pending > 0 ? 'inline-block' : 'none';
  }

  const el = document.getElementById('myReportsList');
  if (!myReports.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">📑</div><div class="empty-title">No reports submitted yet</div><p>Submit a task for review to see it here</p></div>';
    return;
  }

  el.innerHTML = myReports.map(r => {
    const statusColor = r.approval_status === 'Approved' ? 'var(--green)' : r.approval_status === 'Rejected' ? 'var(--red)' : 'var(--amber)';
    const statusIcon = r.approval_status === 'Approved' ? '✅' : r.approval_status === 'Rejected' ? '❌' : '⏳';
    const statusClass = r.approval_status === 'Approved' ? 'b-green' : r.approval_status === 'Rejected' ? 'b-red' : 'b-amber';

    return `<div class="panel" style="margin-bottom:14px;border-left:3px solid ${statusColor}">
      <div class="panel-head">
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span style="background:#e8ecf5;color:var(--navy);padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700">${esc(r.project)}</span>
            <span class="badge ${r.approval_type==='Approval for SG'?'b-navy':'b-blue'}">${esc(r.approval_type||'—')}</span>
            <span class="badge ${statusClass}">${statusIcon} ${esc(r.approval_status||'Pending')}</span>
          </div>
          <div style="font-size:13px;font-weight:600;color:var(--navy);margin-top:8px">${esc(r.task_detail.substring(0,80))}${r.task_detail.length>80?'...':''}</div>
        </div>
      </div>
      <div class="panel-body">
        <div style="display:flex;gap:16px;flex-wrap:wrap;font-size:12px;color:var(--muted)">
          <span>📅 End Date: ${fmtDate(r.end_date)}</span>
          <span>🕐 Submitted: ${new Date(r.updated_at||r.created_at).toLocaleDateString('en-IN')}</span>
        </div>
        ${r.comments ? `<div style="margin-top:8px;padding:8px 12px;background:var(--bg);border-radius:8px;font-size:12px;color:var(--muted)">💬 ${esc(r.comments)}</div>` : ''}
        ${r.approval_status === 'Rejected' && r.approval_note ? `
          <div style="margin-top:10px;padding:10px 14px;background:var(--red-bg);border-radius:8px;border-left:3px solid var(--red)">
            <div style="font-size:11px;font-weight:700;color:var(--red);margin-bottom:4px">❌ Rejection Reason:</div>
            <div style="font-size:12px;color:var(--text)">${esc(r.approval_note)}</div>
          </div>` : ''}
${r.approval_status === 'Approved' ? `
          <div style="margin-top:10px;padding:10px 14px;background:var(--green-bg);border-radius:8px">
            <div style="font-size:12px;font-weight:600;color:var(--green)">✅ Approved by ${esc((r.approval_type||'').replace('Approval for ','')) || 'CEO'} — Task Completed!</div>
          </div>` : ''}
        ${r.approval_status === 'Pending' ? `
          <div style="margin-top:10px;padding:10px 14px;background:var(--amber-bg);border-radius:8px">
            <div style="font-size:12px;font-weight:600;color:var(--amber)">⏳ Waiting for ${esc((r.approval_type||'').replace('Approval for ','')) || 'CEO'}'s approval...</div>
          </div>` : ''}
      </div>
    </div>`;
  }).join('');
}

async function loadMyReportsBadge() {
  try {
    const { count } = await sb.from('tasks').select('*', {count: 'exact'})
      .eq('assigned_to_email', currentUser.email)
      .eq('is_archived', false)
      .eq('approval_status', 'Pending')
      .not('approval_type', 'is', null);
    const badge = document.getElementById('nb-my-reports');
    if (badge) {
      badge.textContent = count || 0;
      badge.style.display = (count && count > 0) ? 'inline-block' : 'none';
    }
  } catch(e) {}
}

// ═══════════════════════════════════════════
//  LEADS MANAGEMENT (Harshita/Ritika)
// ═══════════════════════════════════════════
async function loadLeadsManagement() {
  const el = document.getElementById('view-leadsManagement');
  el.innerHTML = `
    <div class="page-header"><h2>🎯 Leads</h2><p>Manage and track incoming leads</p></div>
    <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
      <button class="btn btn-gold" onclick="openAddLeadModal()">➕ Add Lead</button>
    </div>
    <div id="leadsStats" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px"></div>
    <div id="leadsListWrap"></div>
  `;

  const { data: leads } = await sbClient.from('clients').select('*').eq('status', 'Lead').order('created_at', { ascending: false });
  const { data: convertedLeads } = await sbClient.from('clients').select('*').not('lead_converted_at', 'is', null).order('lead_converted_at', { ascending: false });

  const allLeads = leads || [];
  const allConverted = convertedLeads || [];
  const myLeads = allLeads.filter(l => l.assigned_to_email === currentUser.email);

  window._allLeadsData = allLeads;
  window._allConvertedLeadsData = allConverted;

  document.getElementById('leadsStats').innerHTML = `
    <div class="stat-card sc-amber"><div class="stat-icon">🎯</div><div class="stat-num">${allLeads.length}</div><div class="stat-lbl">Total Active Leads</div></div>
    <div class="stat-card sc-blue"><div class="stat-icon">👤</div><div class="stat-num">${myLeads.length}</div><div class="stat-lbl">Assigned to Me</div></div>
    <div class="stat-card sc-green"><div class="stat-icon">✅</div><div class="stat-num">${allConverted.length}</div><div class="stat-lbl">Converted</div></div>
    <div class="stat-card sc-navy"><div class="stat-icon">📊</div><div class="stat-num">${allLeads.length + allConverted.length > 0 ? Math.round(allConverted.length / (allLeads.length + allConverted.length) * 100) : 0}%</div><div class="stat-lbl">Conversion Rate</div></div>
  `;

  renderLeadsList(allLeads);
}

function renderLeadsList(leads) {
  const el = document.getElementById('leadsListWrap');
  if (!leads.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">🎯</div><div class="empty-title">No leads yet</div></div>';
    return;
  }
  el.innerHTML = `
    <div class="tbl-wrap">
      <table>
        <thead><tr><th>Name</th><th>Phone</th><th>Property Type</th><th>Source</th><th>Assigned To</th><th>Added</th><th>Action</th></tr></thead>
        <tbody>
          ${leads.map(l => `<tr>
            <td><strong>${esc(l.name)}</strong></td>
            <td>${esc(l.phone) || '-'}</td>
            <td>${esc(l.property_type) || '-'}</td>
            <td><span class="badge b-amber">${esc(l.source) || '-'}</span></td>
            <td>${l.assigned_to_name ? `<span class="badge b-blue">${esc(l.assigned_to_name)}</span>` : '<span style="color:var(--muted);font-size:11px">Unassigned</span>'}</td>
            <td style="font-size:11px">${fmtDate(l.created_at)}</td>
            <td>
              <button class="btn btn-outline btn-sm" onclick="openEditLeadModal('${l.id}')">✏️ Edit</button>
              <button class="btn btn-green btn-sm" onclick="markLeadConverted('${l.id}','${esc(l.name).replace(/'/g,"\\'")}')">✅ Convert</button>
            </td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;
}
function openAddLeadModal() {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="addLeadModal">
      <div class="modal">
        <div class="modal-title">🎯 Add New Lead</div>
        <div class="form-grid cols-2">
          <div class="field"><label>Full Name *</label><input id="lead-name" placeholder="Client name"></div>
          <div class="field"><label>Phone</label><input id="lead-phone" placeholder="Phone number"></div>
          <div class="field"><label>Email</label><input id="lead-email" placeholder="Email address"></div>
          <div class="field"><label>Birthday</label><input type="date" id="lead-birthday"></div>
          <div class="field"><label>State</label><input id="lead-state" placeholder="State"></div>
          <div class="field"><label>City</label><input id="lead-city" placeholder="City"></div>
          <div class="field"><label>Property Type</label>
            <select id="lead-property">
              <option value="">Select</option>
              <option>Residential</option><option>Commercial</option><option>Plot</option><option>Office</option><option>Villa</option><option>Other</option>
            </select>
          </div>
          <div class="field"><label>Source</label>
            <select id="lead-source">
              <option value="">Select</option>
              <option>Google</option><option>Referral</option><option>Walk-in</option><option>Social Media</option><option>Phone</option><option>Other</option>
            </select>
          </div>
          <div class="field"><label>Assigned To *</label>
            <select id="lead-assigned"><option value="">Select Employee</option></select>
          </div>
          <div class="field" style="grid-column:1/-1"><label>📍 Location</label><input id="lead-location" placeholder="Site address or Google Maps link"></div>
        </div>
        <div class="field" style="margin-top:14px">
          <label>Upload File (Optional)</label>
          <div class="upload-zone" onclick="document.getElementById('leadFile').click()">
            <input type="file" id="leadFile" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onchange="document.getElementById('leadFileName').textContent = this.files[0] ? '✅ ' + this.files[0].name : ''">
            <div style="font-size:24px;margin-bottom:6px">📎</div>
            <div style="font-size:13px;color:var(--muted)">Click to upload file</div>
            <div id="leadFileName" style="font-size:12px;color:var(--green);font-weight:600;margin-top:6px"></div>
          </div>
        </div>
        <div class="field" style="margin-top:14px"><label>Or OneDrive / SharePoint Link (Optional)</label>
          <input id="lead-onedrive" placeholder="https://sayashvastucorp-my.sharepoint.com/...">
        </div>
        <div class="section-div"><div class="sd-line"></div><div class="sd-label">🎂 BIRTHDAYS & ANNIVERSARIES</div><div class="sd-line"></div></div>
        <div class="form-grid cols-2">
          <div class="field"><label>Spouse Birthday</label><input type="date" id="lead-spouse-bday"></div>
          <div class="field"><label>Anniversary</label><input type="date" id="lead-anniversary"></div>
          <div class="field"><label>Child 1 Name</label><input id="lead-child1-name" placeholder="Child name"></div>
          <div class="field"><label>Child 1 Birthday</label><input type="date" id="lead-child1-bday"></div>
          <div class="field"><label>Child 2 Name</label><input id="lead-child2-name" placeholder="Child name"></div>
          <div class="field"><label>Child 2 Birthday</label><input type="date" id="lead-child2-bday"></div>
          <div class="field"><label>Child 3 Name</label><input id="lead-child3-name" placeholder="Child name"></div>
          <div class="field"><label>Child 3 Birthday</label><input type="date" id="lead-child3-bday"></div>
        </div>
        <div class="field" style="margin-top:14px"><label>Notes</label><textarea id="lead-notes" placeholder="Any notes..."></textarea></div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('addLeadModal')">Cancel</button>
          <button class="btn btn-gold" onclick="saveLead()">💾 Save Lead</button>
        </div>
      </div>
    </div>
  `);

  sb.from('employees').select('name,email').eq('is_active', true).order('name').then(({ data }) => {
    const sel = document.getElementById('lead-assigned');
    if (sel && data) {
      sel.innerHTML = '<option value="">Select Employee</option>' + data.map(e => `<option value="${esc(e.email)}" data-name="${esc(e.name)}">${esc(e.name)}</option>`).join('');
    }
  });
}
async function openEditLeadModal(leadId) {
  const { data: l, error } = await sbClient.from('clients').select('*').eq('id', leadId).single();
  if (error || !l) { showToast('❌ Lead not found', 'err'); return; }
  const v = x => (x === null || x === undefined) ? '' : String(x);
  const opts = (list, cur) => ['<option value="">Select</option>']
    .concat(list.map(o => `<option ${o===cur?'selected':''}>${o}</option>`)).join('');

  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="editLeadModal">
      <div class="modal">
        <div class="modal-title">✏️ Edit Lead</div>
        <div class="form-grid cols-2">
          <div class="field"><label>Full Name *</label><input id="el-name" value="${esc(v(l.name))}"></div>
          <div class="field"><label>Phone</label><input id="el-phone" value="${esc(v(l.phone))}"></div>
          <div class="field"><label>Email</label><input id="el-email" value="${esc(v(l.email))}"></div>
          <div class="field"><label>Added Date</label><input type="date" id="el-added" value="${v(l.created_at).slice(0,10)}"></div>
          <div class="field"><label>State</label><input id="el-state" value="${esc(v(l.state))}"></div>
          <div class="field"><label>City</label><input id="el-city" value="${esc(v(l.city))}"></div>
          <div class="field"><label>Property Type</label>
            <select id="el-property">${opts(['Residential','Commercial','Plot','Office','Villa','Other'], v(l.property_type))}</select>
          </div>
          <div class="field"><label>Source</label>
            <select id="el-source">${opts(['Google','Referral','Walk-in','Social Media','Phone','Other'], v(l.source))}</select>
          </div>
          <div class="field"><label>Assigned To</label>
            <select id="el-assigned"><option value="">Select Employee</option></select>
          </div>
          <div class="field" style="grid-column:1/-1"><label>📍 Location</label><input id="el-location" value="${esc(v(l.location_link))}" placeholder="Site address or Google Maps link"></div>
        </div>
        <div class="field" style="margin-top:14px"><label>OneDrive / SharePoint Link</label>
          <input id="el-onedrive" value="${esc(v(l.onedrive_link || l.file_url))}" placeholder="https://sayashvastucorp-my.sharepoint.com/...">
        </div>
        <div class="section-div"><div class="sd-line"></div><div class="sd-label">🎂 BIRTHDAYS & ANNIVERSARIES</div><div class="sd-line"></div></div>
        <div class="form-grid cols-2">
          <div class="field"><label>Spouse Birthday</label><input type="date" id="el-spouse-bday" value="${v(l.spouse_birthday)}"></div>
          <div class="field"><label>Anniversary</label><input type="date" id="el-anniversary" value="${v(l.anniversary)}"></div>
          <div class="field"><label>Child 1 Name</label><input id="el-child1-name" value="${esc(v(l.child1_name))}"></div>
          <div class="field"><label>Child 1 Birthday</label><input type="date" id="el-child1-bday" value="${v(l.child1_birthday)}"></div>
          <div class="field"><label>Child 2 Name</label><input id="el-child2-name" value="${esc(v(l.child2_name))}"></div>
          <div class="field"><label>Child 2 Birthday</label><input type="date" id="el-child2-bday" value="${v(l.child2_birthday)}"></div>
          <div class="field"><label>Child 3 Name</label><input id="el-child3-name" value="${esc(v(l.child3_name))}"></div>
          <div class="field"><label>Child 3 Birthday</label><input type="date" id="el-child3-bday" value="${v(l.child3_birthday)}"></div>
        </div>
        <div class="field" style="margin-top:14px"><label>Notes</label><textarea id="el-notes">${esc(v(l.notes))}</textarea></div>
        <div id="editLeadMsg" style="font-size:12px;font-weight:600;margin-top:8px"></div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('editLeadModal')">Cancel</button>
          <button class="btn btn-gold" onclick="updateLead('${l.id}')">💾 Update Lead</button>
        </div>
      </div>
    </div>
  `);

  // fill employee dropdown
  const { data: emps } = await sb.from('employees').select('name,email').eq('is_active', true).order('name');
  const sel = document.getElementById('el-assigned');
  (emps || []).forEach(e => {
    const o = document.createElement('option');
    o.value = e.email; o.textContent = e.name; o.dataset.name = e.name;
    if ((l.assigned_to_email || '').toLowerCase() === (e.email || '').toLowerCase()) o.selected = true;
    sel.appendChild(o);
  });
}

async function updateLead(leadId) {
  const name = document.getElementById('el-name').value.trim();
  if (!name) { showToast('⚠️ Name required', 'warn'); return; }
  const sel = document.getElementById('el-assigned');
  const assignedEmail = sel.value;
  const assignedName = sel.options[sel.selectedIndex]?.dataset.name || '';
  const msg = document.getElementById('editLeadMsg');
  if (msg) { msg.textContent = 'Saving...'; msg.style.color = 'var(--muted)'; }

  const payload = {
    name,
    phone: document.getElementById('el-phone').value.trim() || null,
    email: document.getElementById('el-email').value.trim() || null,
    state: document.getElementById('el-state').value.trim() || null,
    city: document.getElementById('el-city').value.trim() || null,
    property_type: document.getElementById('el-property').value || null,
    source: document.getElementById('el-source').value || null,
    location_link: document.getElementById('el-location').value.trim() || null,
    onedrive_link: document.getElementById('el-onedrive').value.trim() || null,
    spouse_birthday: document.getElementById('el-spouse-bday').value || null,
    anniversary: document.getElementById('el-anniversary').value || null,
    child1_name: document.getElementById('el-child1-name').value.trim() || null,
    child1_birthday: document.getElementById('el-child1-bday').value || null,
    child2_name: document.getElementById('el-child2-name').value.trim() || null,
    child2_birthday: document.getElementById('el-child2-bday').value || null,
    child3_name: document.getElementById('el-child3-name').value.trim() || null,
    child3_birthday: document.getElementById('el-child3-bday').value || null,
    notes: document.getElementById('el-notes').value.trim() || null,
  };
  if (assignedEmail) { payload.assigned_to_email = assignedEmail; payload.assigned_to_name = assignedName; }
  const addedVal = document.getElementById('el-added').value;
  if (addedVal) payload.created_at = addedVal;

  const { error } = await sbClient.from('clients').update(payload).eq('id', leadId);
  if (error) { if (msg) { msg.textContent = '❌ ' + error.message; msg.style.color = 'var(--red)'; } return; }
  showToast('✅ Lead updated', 'ok');
  closeModal('editLeadModal');
  if (typeof loadLeadsManagement === 'function') loadLeadsManagement();
}

async function saveLead() {
  const name = document.getElementById('lead-name').value.trim();
  const assignedSel = document.getElementById('lead-assigned');
  const assignedEmail = assignedSel.value;
  const assignedName = assignedSel.options[assignedSel.selectedIndex]?.dataset.name || '';

  if (!name) { showToast('⚠️ Name required', 'warn'); return; }
  if (!assignedEmail) { showToast('⚠️ Assign to someone', 'warn'); return; }

  let leadFileUrl = document.getElementById('lead-onedrive')?.value?.trim() || null;
  const leadFile = document.getElementById('leadFile')?.files[0];
  if (leadFile) {
    const path = `leads/${Date.now()}_${leadFile.name}`;
    const { error: uploadErr } = await sbClient.storage.from('client-documents').upload(path, leadFile);
    if (!uploadErr) {
      const { data: urlData } = sbClient.storage.from('client-documents').getPublicUrl(path);
      leadFileUrl = urlData.publicUrl;
    }
  }

  const { data: newLead, error } = await sbClient.from('clients').insert({
    name,
    phone: document.getElementById('lead-phone').value.trim(),
    email: document.getElementById('lead-email').value.trim(),
    birthday: document.getElementById('lead-birthday').value || null,
    state: document.getElementById('lead-state').value.trim(),
    city: document.getElementById('lead-city').value.trim(),
    property_type: document.getElementById('lead-property').value,
    source: document.getElementById('lead-source').value,
    status: 'Lead',
    assigned_to_name: assignedName,
    assigned_to_email: assignedEmail,
    location_link: document.getElementById('lead-location')?.value?.trim() || null,
    file_url: leadFileUrl,
    spouse_birthday: document.getElementById('lead-spouse-bday').value || null,
    anniversary: document.getElementById('lead-anniversary').value || null,
    child1_name: document.getElementById('lead-child1-name').value.trim(),
    child1_birthday: document.getElementById('lead-child1-bday').value || null,
    child2_name: document.getElementById('lead-child2-name').value.trim(),
    child2_birthday: document.getElementById('lead-child2-bday').value || null,
    child3_name: document.getElementById('lead-child3-name').value.trim(),
    child3_birthday: document.getElementById('lead-child3-bday').value || null,
    notes: document.getElementById('lead-notes').value.trim(),
  }).select().single();
  if (error) { showToast('❌ ' + error.message, 'err'); return; }

  // Auto-create a follow-up task for the assigned employee
  await sb.from('tasks').insert({
    project: name,
    task_detail: `Follow up with lead: ${name}${document.getElementById('lead-phone').value.trim() ? ' (📞 ' + document.getElementById('lead-phone').value.trim() + ')' : ''}`,
    assigned_to_email: assignedEmail.toLowerCase(),
    assigned_to_name: assignedName,
    assigned_by_email: currentUser.email,
    assigned_by_name: currentUser.name,
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date().toISOString().split('T')[0],
    work_status: 'Not Started',
    ceo_approval: 'Pending',
    linked_client_id: newLead.id,
  });

  await createNotification(assignedEmail.toLowerCase(), `🎯 New lead assigned — ${name}`, `Follow up with this lead as soon as possible.`, 'task', 'tasks');

  showToast('✅ Lead added & task assigned!', 'ok');
  closeModal('addLeadModal');
  loadLeadsManagement();
}
// ═══════════════════════════════════════════
//  CEO MY TASKS
// ═══════════════════════════════════════════
async function loadCeoMyTasks() {
  const { data: tasks } = await sb.from('tasks')
    .select('*')
    .eq('assigned_to_email', currentUser.email)
    .eq('is_archived', false)
    .order('created_at', {ascending: false});

  const ceoTasks = tasks || [];
  const today = new Date(); today.setHours(0,0,0,0);

  const total = ceoTasks.length;
  const active = ceoTasks.filter(t => t.work_status !== 'Completed' && t.work_status !== 'Report Ready').length;
  const done = ceoTasks.filter(t => t.work_status === 'Completed' || t.work_status === 'Report Ready').length;
  const delayed = ceoTasks.filter(t => {
    const ed = t.end_date ? new Date(t.end_date) : null;
    return ed && today > ed && t.work_status !== 'Completed';
  }).length;

  document.getElementById('cmt-total').textContent = total;
  document.getElementById('cmt-active').textContent = active;
  document.getElementById('cmt-delayed').textContent = delayed;
  document.getElementById('cmt-done').textContent = done;

  const badge = document.getElementById('nb-ceo-tasks');
  if (badge) {
    badge.textContent = active;
    badge.style.display = active > 0 ? 'inline-block' : 'none';
  }

  const tbody = document.getElementById('ceoMyTasksBody');
  if (!ceoTasks.length) {
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:30px">No tasks assigned to you yet</td></tr>';
    return;
  }

  const fileMap = {};
  await Promise.all(ceoTasks.slice(0,20).map(async t => {
    fileMap[t.id] = await getTaskFiles(t.id);
  }));

  tbody.innerHTML = ceoTasks.map(t => {
    const endD = t.end_date ? new Date(t.end_date) : null;
    const isLate = endD && today > endD && t.work_status !== 'Completed';
    const files = fileMap[t.id] || [];
    const rowStyle = isLate ? 'background:#fdf0ee' : '';
    const endStyle = isLate ? 'color:var(--red);font-weight:700' : '';
    return `<tr style="${rowStyle}">
      <td><span style="background:#e8ecf5;color:var(--navy);padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700">${esc(t.project)}</span></td>
      <td style="font-weight:600;max-width:180px;font-size:12px">${esc(t.task_detail.substring(0,50))}${t.task_detail.length>50?'...':''}</td>
      <td style="font-size:12px;color:var(--navy);font-weight:600">${esc(t.assigned_by_name||'—')}</td>
      <td style="font-size:11px">${fmtDate(t.start_date)}</td>
      <td style="font-size:11px;${endStyle}">${fmtDate(t.end_date)}${isLate?' ⚠️':''}</td>
      <td>${statusBadge(t.work_status)}</td>
      <td>${files.length ? renderFileChips(files) : '<span style="color:var(--muted);font-size:11px">—</span>'}</td>
      <td style="display:flex;gap:5px">
        <button class="btn btn-outline btn-sm" onclick="openTaskViewModal('${t.id}')">👁️</button>
        <button class="btn btn-gold btn-sm" onclick="openCeoTaskUpdateModal('${t.id}')">✏️ Update</button>
      </td>
    </tr>`;
  }).join('');
}

async function loadCeoTasksBadge() {
  try {
    const { count } = await sb.from('tasks').select('*', {count:'exact'})
      .eq('assigned_to_email', currentUser.email)
      .eq('is_archived', false)
      .neq('work_status', 'Completed')
      .neq('work_status', 'Report Ready');
    const badge = document.getElementById('nb-ceo-tasks');
    if (badge) {
      badge.textContent = count || 0;
      badge.style.display = (count && count > 0) ? 'inline-block' : 'none';
    }
  } catch(e) {}
}

// ═══════════════════════════════════════════
//  REPORTS APPROVAL
// ═══════════════════════════════════════════
let allReports = [];
let reportsFilter = 'all';

async function loadReportsApproval() {
  // Load tasks that are Sent for Review with pending approval
  const { data: tasks } = await sb.from('tasks')
    .select('*')
    .eq('is_archived', false)
    .eq('work_status', 'Sent for Review')
    .eq('approval_status', 'Pending')
    .order('updated_at', {ascending: false});

let myApprovalType = null;
  if (currentUser.email === 'alisha@sayashvastu.com') myApprovalType = 'Approval for Alisha';
  else if (currentUser.email === 'rajendra@sayashvastu.com') myApprovalType = 'Approval for Rajendra';

allReports = myApprovalType
    ? (tasks || []).filter(t => t.approval_type === myApprovalType)
    : (tasks || []).filter(t => t.approval_type === 'Approval for SG' || t.approval_type === 'Approval for YG');
  const titleEl = document.getElementById('ra-page-title');
  const subtitleEl = document.getElementById('ra-page-subtitle');
  if (myApprovalType) {
    if (titleEl) titleEl.textContent = 'Your Pending Approvals';
    if (subtitleEl) subtitleEl.textContent = 'Tasks waiting for your review';
  } else {
    if (titleEl) titleEl.textContent = 'Reports Approval';
    if (subtitleEl) subtitleEl.textContent = 'Tasks pending approval — SG & YG';
  }
  const total = allReports.length;
  document.getElementById('ra-total').textContent = total;

  if (myApprovalType) {
    // Alisha/Rajendra view — hide SG/YG specific cards, just show total
    const sgCard = document.getElementById('ra-sg')?.closest('.stat-card');
    const ygCard = document.getElementById('ra-yg')?.closest('.stat-card');
    if (sgCard) sgCard.style.display = 'none';
    if (ygCard) ygCard.style.display = 'none';
  } else {
    const sg = allReports.filter(t => t.approval_type === 'Approval for SG').length;
    const yg = allReports.filter(t => t.approval_type === 'Approval for YG').length;
    document.getElementById('ra-sg').textContent = sg;
    document.getElementById('ra-yg').textContent = yg;
  }
  // Update badge
  const badge = document.getElementById('nb-reports');
  if (badge) {
    badge.textContent = total;
    badge.style.display = total > 0 ? 'inline-block' : 'none';
  }

  renderReportsApproval();
}

function filterReports(type) {
  reportsFilter = type;
  renderReportsApproval();
}

function renderReportsApproval() {
  const filtered = reportsFilter === 'all' ? allReports : allReports.filter(t => t.approval_type === reportsFilter);
  const el = document.getElementById('reportsApprovalList');

  if (!filtered.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">📑</div><div class="empty-title">No pending approvals</div><p>All reports reviewed!</p></div>';
    return;
  }

  el.innerHTML = filtered.map(t => `
    <div class="leave-action-card" style="margin-bottom:12px">
      <div class="leave-action-head">
        <div style="flex:1">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap">
            <span style="background:#e8ecf5;color:var(--navy);padding:2px 8px;border-radius:4px;font-size:11px;font-weight:700">${esc(t.project)}</span>
            <span class="badge ${t.approval_type==='Approval for SG'?'b-navy':'b-blue'}">${esc(t.approval_type||'—')}</span>
            <span class="badge b-amber">⏳ Pending</span>
          </div>
          <div style="font-size:13px;font-weight:600;color:var(--navy);margin-bottom:6px">${esc(t.task_detail.substring(0,80))}${t.task_detail.length>80?'...':''}</div>
          <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:var(--muted)">
            <span>👤 By: <strong>${esc(t.assigned_to_name)}</strong></span>
            <span>📅 End: ${fmtDate(t.end_date)}</span>
            <span>🕐 Submitted: ${new Date(t.updated_at||t.created_at).toLocaleDateString('en-IN')}</span>
          </div>
          ${t.comments ? `<div style="margin-top:8px;padding:8px 12px;background:var(--bg);border-radius:8px;font-size:12px;color:var(--muted)">💬 ${esc(t.comments)}</div>` : ''}
        </div>
      </div>
      <div class="leave-action-actions">
        <button class="btn btn-green btn-sm" onclick="approveReport('${t.id}','${esc(t.assigned_to_email)}','${esc(t.assigned_to_name)}','${esc(t.project)}')">✅ Approve</button>
        <button class="btn btn-red btn-sm" onclick="rejectReport('${t.id}','${esc(t.assigned_to_email)}','${esc(t.assigned_to_name)}','${esc(t.project)}')">❌ Reject</button>
      </div>
    </div>
  `).join('');
}

async function approveReport(taskId, empEmail, empName, project) {
  const { error } = await sb.from('tasks').update({
    approval_status: 'Approved',
work_status: 'Completed',
    ceo_approval: 'Approved',
    completed_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }).eq('id', taskId);

  if (error) { showToast('❌ ' + error.message, 'err'); return; }

  // Notify employee
  await createNotification(
    empEmail,
    `✅ Report Approved — ${project}`,
    `Your report for project "${project}" has been approved by ${currentUser.name}.`,
    'task', 'tasks'
  );
  await sendEmail(empEmail, empName,
    `✅ Report Approved — ${project}`,
    `Dear ${empName},

Your report for project "${project}" has been approved by ${currentUser.name}.

Great work!

Regards,
Sayash Vastu Portal`,
    'Report Approved', 'https://sayash-vastu-portal.vercel.app', 'View Tasks →'
  );

  showToast('✅ Report Approved!', 'ok');
  loadNotifications();
  loadReportsApproval();
  // Update badge
  const badge = document.getElementById('nb-reports');
  const count = allReports.length;
  if (badge) { badge.textContent = count; badge.style.display = count > 0 ? 'inline-block' : 'none'; }
}

async function rejectReport(taskId, empEmail, empName, project) {
  const note = prompt('Reason for rejection (will be sent to employee):');
  if (note === null) return;

  const { error } = await sb.from('tasks').update({
    approval_status: 'Rejected',
    work_status: 'In Progress',
    approval_note: note,
    updated_at: new Date().toISOString()
  }).eq('id', taskId);

  if (error) { showToast('❌ ' + error.message, 'err'); return; }

  // Notify employee
  await createNotification(
    empEmail,
    `❌ Report Rejected — ${project}`,
    `Your report for "${project}" was rejected. Reason: ${note}`,
    'task', 'tasks'
  );
  await sendEmail(empEmail, empName,
    `❌ Report Needs Revision — ${project}`,
    `Dear ${empName},

Your report for project "${project}" needs revision.

Reason: ${note}

Please update and resubmit.

Regards,
Sayash Vastu Portal`,
    'Report Revision', 'https://sayash-vastu-portal.vercel.app', 'View Tasks →'
  );

  showToast('↩️ Report sent back!', 'ok');
  loadNotifications();
  loadReportsApproval();
}

async function loadReportsBadge() {
  try {
    const { count } = await sb.from('tasks').select('*', {count: 'exact'})
      .eq('is_archived', false)
      .eq('work_status', 'Sent for Review')
      .eq('approval_status', 'Pending');
    const badge = document.getElementById('nb-reports');
    if (badge) {
      badge.textContent = count || 0;
      badge.style.display = (count && count > 0) ? 'inline-block' : 'none';
    }
  } catch(e) {}
}

// ═══════════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════════
function toggleSideMenu(menuId) {
  const menu = document.getElementById(menuId);
  if (!menu) return;
  const isOpen = menu.style.display !== 'none';
  menu.style.display = isOpen ? 'none' : 'block';
  const arrowMap = {'workMenu':'work-arrow','hrMenu':'hr-arrow','ceoMenu':'ceo-arrow','companyMenu':'company-arrow','hrPayrollMenu':'hr-payroll-arrow','payrollMenu':'payroll-arrow'};
  const arrowEl = document.getElementById(arrowMap[menuId]);
  if (arrowEl) arrowEl.style.transform = isOpen ? '' : 'rotate(90deg)';
}

function esc(s) { return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function mapsHref(v) {
  if (!v) return '';
  const s = String(v).trim();
  if (/^https?:\/\//i.test(s)) return s;
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s);
}

function getDisplayName(empName, allEmployees) {
  if (!empName) return '';
  const firstName = empName.trim().split(' ')[0];
  const initials = empName.trim().split(' ').filter(Boolean).map(w => w[0]).join('').toUpperCase();
  return `${firstName} (${initials})`;
}

function fmtDate(d) {
  if (!d) return '—';
  const dt=new Date(d);
  const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return dt.getDate()+'-'+months[dt.getMonth()]+'-'+dt.getFullYear();
}

function statusBadge(s) {
  const map={
    'Not Started':'b-gray',
    'In Progress':'b-blue',
    'Sent for Review':'b-amber',
    'Completed':'b-green',
    'Senior Approved':'b-blue',
    'Report Ready':'b-green'
  };
  return `<span class="badge ${map[s]||'b-gray'}">${esc(s)}</span>`;
}

function ceoBadge(v) {
  if (v==='Finalize with SG') return '<span class="badge b-green">✓ Finalized SG</span>';
  if (v==='Finalize with YG') return '<span class="badge b-green">✓ Finalized YG</span>';
  if (v==='Report Ready') return '<span class="badge b-green">📄 Report Ready</span>';
  return '<span class="badge b-amber">Pending</span>';
}

function attBadge(s) {
  const map={'Present':'b-green','Absent':'b-red','Half Day':'b-amber','Leave':'b-blue','Holiday':'b-purple'};
  return `<span class="badge ${map[s]||'b-gray'}">${esc(s)}</span>`;
}

function leaveBadge(s) {
  const map={'Pending':'b-amber','Approved':'b-green','Rejected':'b-red'};
  return `<span class="badge ${map[s]||'b-gray'}">${esc(s)}</span>`;
}

function closeModal(id) { 
  const el = document.getElementById(id);
  if (el) {
    el.classList.remove('open');
    // Dynamically added modals remove karo
if (['addClientEmpModal','editClientEmpModal','addProjEmpModal','addVisitEmpModal','addVisitGlobalModal','addPendingPaymentModal','editPendingPaymentModal','paymentHistoryModal','addPaymentFollowupRecordModal','postQuoteModal','editLeadModal','addLeadModal','auditGalleryModal','addOfficeExpModal','editOfficeExpModal'].includes(id)) {
    el.remove();
    }
  }
}
function showToast(msg, type) {
  const t=document.getElementById('toast');
  t.textContent=msg; t.className='toast show '+(type||'');
  setTimeout(()=>t.className='toast',10000);
}
document.querySelectorAll('.modal-overlay').forEach(el=>{
  el.addEventListener('click',function(e){ if(e.target===this) this.classList.remove('open'); });
});
// Hide Vercel badge
function hideVercelBadge() {
  ['vercel-live-feedback','nextjs-portal','[data-vercel-toolbar]'].forEach(s => {
    try { document.querySelectorAll(s).forEach(el => el.style.cssText = 'display:none!important;opacity:0!important;width:0!important;height:0!important'); } catch(e){}
  });
  document.querySelectorAll('*').forEach(el => {
    try { if(parseInt(window.getComputedStyle(el).zIndex) > 9999999 && !['BODY','HTML'].includes(el.tagName) && el.id !== 'toast') el.style.display='none'; } catch(e){}
  });
}
setTimeout(hideVercelBadge, 500);
setTimeout(hideVercelBadge, 2000);
new MutationObserver(hideVercelBadge).observe(document.body, {childList:true, subtree:true});
async function loadAllDocuments() {
  const { data: docs } = await sb.from('employee_documents')
    .select('*').order('uploaded_at', {ascending: false});
  const { data: emps } = await sb.from('employees')
    .select('name,email').eq('is_active', true);

  // Populate filter dropdown
  const filterEl = document.getElementById('doc-emp-filter');
  if (filterEl && emps) {
    const currentVal = filterEl.value;
    filterEl.innerHTML = '<option value="all">All Employees</option>' +
      emps.map(e => `<option value="${esc(e.email)}" ${currentVal===e.email?'selected':''}>${esc(e.name)}</option>`).join('');
  }

  const filterVal = filterEl ? filterEl.value : 'all';
  const filtered = filterVal === 'all' ? (docs||[]) : (docs||[]).filter(d => d.employee_email === filterVal);

  const el = document.getElementById('allDocsList');
  if (!el) return;

  if (!filtered.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:24px">No documents uploaded yet</div>';
    return;
  }

  // Group by employee
  const grouped = {};
  filtered.forEach(d => {
    if (!grouped[d.employee_email]) grouped[d.employee_email] = { name: d.employee_name, docs: [] };
    grouped[d.employee_email].docs.push(d);
  });

  el.innerHTML = Object.values(grouped).map(emp => `
    <div style="margin-bottom:20px;padding:14px;background:var(--bg);border-radius:10px">
      <div style="font-size:13px;font-weight:700;color:var(--navy);margin-bottom:10px">
        👤 ${esc(emp.name)}
        <span class="badge b-navy" style="margin-left:8px">${emp.docs.length} document${emp.docs.length>1?'s':''}</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px">
        ${emp.docs.map(d => `
          <div style="background:#fff;border:1px solid var(--border);border-radius:8px;padding:10px 14px;display:flex;align-items:center;gap:10px;min-width:200px">
            <span style="font-size:20px">🪪</span>
            <div style="flex:1">
              <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(d.document_type)}</div>
              <div style="font-size:10px;color:var(--muted)">${new Date(d.uploaded_at).toLocaleDateString('en-IN')}</div>
            </div>
            <a href="${d.file_url}" target="_blank" class="btn btn-outline btn-sm">👁️ View</a>
          </div>
        `).join('')}
      </div>
    </div>
  `).join('');
}
// ═══════════════════════════════════════════
//  ATTENDANCE REGULARIZATION
// ═══════════════════════════════════════════
async function submitRegularization() {
  const date = document.getElementById('reg-date').value;
  const reason = document.getElementById('reg-reason').value.trim();
  const checkin = document.getElementById('reg-checkin').value;
  const checkout = document.getElementById('reg-checkout').value;
  const workType = document.getElementById('reg-work-type').value;
  const msgEl = document.getElementById('regMsg');

  if (!date || !reason || !checkin) {
    msgEl.textContent = '⚠️ Date, Check In time and Reason are required';
    msgEl.style.color = 'var(--red)'; return;
  }

  const { error } = await sb.from('attendance_regularization').insert({
    employee_email: currentUser.email,
    employee_name: currentUser.name,
    date, reason,
    requested_check_in: checkin,
    requested_check_out: checkout || null,
    work_type: workType,
    status: 'Pending'
  });

  if (error) { msgEl.textContent = '❌ ' + error.message; msgEl.style.color = 'var(--red)'; return; }

  msgEl.textContent = '✅ Request submitted!'; msgEl.style.color = 'var(--green)';
  showToast('✅ Regularization request submitted!', 'ok');

  // Notify CEO
  await createNotification(
    CEO_EMAIL,
    `📋 Attendance Regularization — ${currentUser.name}`,
    `${currentUser.name} requested attendance regularization for ${date}. Reason: ${reason}`,
    'attendance', 'leaveApprove'
  );

  document.getElementById('reg-date').value = '';
  document.getElementById('reg-reason').value = '';
  document.getElementById('reg-checkin').value = '';
  document.getElementById('reg-checkout').value = '';
  loadMyRegularizations();
  setTimeout(() => msgEl.textContent = '', 4000);
}

async function loadMyRegularizations() {
  const { data } = await sb.from('attendance_regularization')
    .select('*').eq('employee_email', currentUser.email)
    .order('created_at', {ascending: false}).limit(10);

  const el = document.getElementById('myRegList');
  if (!el) return;

  if (!data || !data.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px">No requests submitted yet</div>';
    return;
  }

  el.innerHTML = data.map(r => {
    const statusClass = r.status==='Approved'?'b-green':r.status==='Rejected'?'b-red':'b-amber';
    const statusIcon = r.status==='Approved'?'✅':r.status==='Rejected'?'❌':'⏳';
    return `<div style="padding:12px;background:var(--bg);border-radius:10px;margin-bottom:10px;border-left:3px solid ${r.status==='Approved'?'var(--green)':r.status==='Rejected'?'var(--red)':'var(--amber)'}">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
        <div>
          <div style="font-size:13px;font-weight:600;color:var(--navy)">📅 ${fmtDate(r.date)} — ${esc(r.work_type)}</div>
          <div style="font-size:12px;color:var(--muted);margin-top:3px">⏰ ${r.requested_check_in||'—'} → ${r.requested_check_out||'—'}</div>
          <div style="font-size:12px;color:var(--text);margin-top:4px">💬 ${esc(r.reason)}</div>
          ${r.status!=='Pending'?`<div style="font-size:11px;color:var(--muted);margin-top:4px">By: ${esc(r.approved_by||'—')}</div>`:''}
        </div>
        <span class="badge ${statusClass}">${statusIcon} ${r.status}</span>
      </div>
    </div>`;
  }).join('');
}

// CEO — Load all regularization requests
async function loadAllRegularizations() {
  const { data } = await sb.from('attendance_regularization')
    .select('*').eq('status','Pending')
    .order('created_at', {ascending: false});

  const el = document.getElementById('regularizationApproveList');
  if (!el) return;

  if (!data || !data.length) {
    el.innerHTML = '<div class="empty-state"><div class="empty-icon">✅</div><div class="empty-title">No pending requests</div></div>';
    return;
  }

  el.innerHTML = data.map(r => `
    <div class="leave-action-card" style="margin-bottom:12px">
      <div class="leave-action-head">
        <div>
          <div style="font-size:14px;font-weight:700;color:var(--navy)">${esc(r.employee_name)}</div>
          <div style="font-size:12px;color:var(--muted);margin-top:3px">
            📅 ${fmtDate(r.date)} &nbsp;|&nbsp; ⏰ ${r.requested_check_in} → ${r.requested_check_out||'—'} &nbsp;|&nbsp; ${esc(r.work_type)}
          </div>
          <div style="font-size:12px;color:var(--text);margin-top:6px">💬 ${esc(r.reason)}</div>
        </div>
        <span class="badge b-amber">⏳ Pending</span>
      </div>
      <div class="leave-action-actions">
        <button class="btn btn-green btn-sm" onclick="approveRegularization('${r.id}','${esc(r.employee_email)}','${esc(r.employee_name)}','${r.date}','${r.requested_check_in}','${r.requested_check_out||''}','${esc(r.work_type)}')">✅ Approve</button>
        <button class="btn btn-red btn-sm" onclick="rejectRegularization('${r.id}','${esc(r.employee_email)}','${esc(r.employee_name)}')">❌ Reject</button>
      </div>
    </div>
  `).join('');
}

async function approveRegularization(id, empEmail, empName, date, checkIn, checkOut, workType) {
  // Create attendance record
  const { data: emp } = await sb.from('employees').select('id').eq('email', empEmail).single();
  const checkInDT = new Date(`${date}T${checkIn}`);
  const checkOutDT = checkOut ? new Date(`${date}T${checkOut}`) : null;
  const hrs = checkOutDT ? ((checkOutDT - checkInDT)/3600000).toFixed(2) : null;
  const status = checkOutDT ? await _attDayStatus(empEmail, date, checkInDT, checkOutDT) : 'Present';

  await sb.from('attendance').insert({
    employee_id: emp?.id,
    employee_email: empEmail,
    employee_name: empName,
    date, check_in: checkInDT.toISOString(),
    check_out: checkOutDT ? checkOutDT.toISOString() : null,
    working_hours: hrs, status, work_type: workType,
    is_archived: false
  });

  await sb.from('attendance_regularization').update({
    status: 'Approved',
    approved_by: currentUser.name,
    approved_at: new Date().toISOString()
  }).eq('id', id);

  await createNotification(empEmail,
    '✅ Attendance Regularization Approved',
    `Your attendance for ${date} has been approved by ${currentUser.name}.`,
    'attendance', 'attendance'
  );

  showToast('✅ Regularization approved!', 'ok');
  loadAllRegularizations();
}

async function rejectRegularization(id, empEmail, empName) {
  const reason = prompt('Reason for rejection:');
  if (reason === null) return;

  await sb.from('attendance_regularization').update({
    status: 'Rejected',
    approved_by: currentUser.name,
    approved_at: new Date().toISOString()
  }).eq('id', id);

  await createNotification(empEmail,
    '❌ Attendance Regularization Rejected',
    `Your regularization request was rejected. Reason: ${reason}`,
    'attendance', 'attendance'
  );

  showToast('↩️ Request rejected!', 'ok');
  loadAllRegularizations();
}
// ═══════════════════════════════════════════
//  CEO CALENDAR
// ═══════════════════════════════════════════
let calCurrentDate = new Date();

async function loadCalendar() {
  renderCalendar();
  loadUpcomingEvents();
}

async function renderCalendar() {
  const year = calCurrentDate.getFullYear();
  const month = calCurrentDate.getMonth();
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  document.getElementById('calMonthLabel').textContent = months[month] + ' ' + year;

  const { data: events } = await sb.from('ceo_events').select('*')
    .gte('event_date', new Date(year, month, 1).toISOString().split('T')[0])
    .lte('event_date', new Date(year, month+1, 0).toISOString().split('T')[0]);

  const eventMap = {};
  (events||[]).forEach(e => {
    if (!eventMap[e.event_date]) eventMap[e.event_date] = [];
    eventMap[e.event_date].push(e);
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month+1, 0).getDate();
  const today = new Date().toISOString().split('T')[0];
  const typeColors = {'Meeting':'var(--blue)','Deadline':'var(--red)','Site Visit':'var(--green)','Call':'var(--amber)','Other':'var(--muted)'};

  let html = `<div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px;margin-bottom:8px">
    ${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=>`<div style="text-align:center;font-size:10px;font-weight:700;color:var(--muted);padding:4px">${d}</div>`).join('')}
  </div>
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:4px">`;

  for (let i=0; i<firstDay; i++) html += `<div></div>`;

  for (let d=1; d<=daysInMonth; d++) {
    const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const isToday = dateStr === today;
    const dayEvents = eventMap[dateStr] || [];
    html += `<div onclick="openCalDay('${dateStr}')" style="min-height:60px;border:1px solid ${isToday?'var(--gold)':'var(--border)'};border-radius:8px;padding:6px;cursor:pointer;background:${isToday?'#fdf9ef':'#fff'};transition:all 0.15s" onmouseover="this.style.background='#f8f9fc'" onmouseout="this.style.background='${isToday?'#fdf9ef':'#fff'}'">
      <div style="font-size:12px;font-weight:${isToday?'800':'600'};color:${isToday?'var(--gold)':'var(--navy)'};margin-bottom:4px">${d}</div>
      ${dayEvents.slice(0,2).map(e=>`<div style="font-size:9px;background:${typeColors[e.event_type]||'var(--muted)'};color:#fff;border-radius:4px;padding:1px 5px;margin-bottom:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(e.title)}</div>`).join('')}
      ${dayEvents.length>2?`<div style="font-size:9px;color:var(--muted)">+${dayEvents.length-2} more</div>`:''}
    </div>`;
  }
  html += '</div>';
  document.getElementById('calGrid').innerHTML = html;
}

async function loadUpcomingEvents() {
  const today = new Date().toISOString().split('T')[0];
  const { data: events } = await sb.from('ceo_events').select('*')
    .gte('event_date', today).order('event_date',{ascending:true}).limit(10);
  const el = document.getElementById('upcomingEvents');
  if (!el) return;
  if (!events||!events.length) {
    el.innerHTML='<div style="text-align:center;color:var(--muted);font-size:13px;padding:16px">No upcoming events</div>';
    return;
  }
  const typeColors = {'Meeting':'var(--blue)','Deadline':'var(--red)','Site Visit':'var(--green)','Call':'var(--amber)','Other':'var(--muted)'};
  const typeIcons = {'Meeting':'🔵','Deadline':'🔴','Site Visit':'🟢','Call':'🟡','Other':'⚪'};
  el.innerHTML = events.map(e=>`
    <div style="padding:10px 0;border-bottom:1px solid #f5f6fa;display:flex;gap:10px;align-items:flex-start">
      <div style="width:36px;height:36px;border-radius:8px;background:${typeColors[e.event_type]||'var(--muted)'};display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0">${typeIcons[e.event_type]||'⚪'}</div>
      <div style="flex:1">
        <div style="font-size:12px;font-weight:600;color:var(--navy)">${esc(e.title)}</div>
        <div style="font-size:11px;color:var(--muted);margin-top:2px">${fmtDate(e.event_date)}${e.event_time?' · '+e.event_time.substring(0,5):''}</div>
        ${e.description?`<div style="font-size:11px;color:var(--muted);margin-top:2px">${esc(e.description.substring(0,40))}...</div>`:''}
      </div>
      <button onclick="deleteCalEvent('${e.id}')" style="background:#fdf0ee;color:var(--red);border:1px solid var(--red-bg);border-radius:6px;padding:3px 8px;font-size:11px;cursor:pointer">🗑️</button>
    </div>
  `).join('');
}

function calPrevMonth() {
  calCurrentDate = new Date(calCurrentDate.getFullYear(), calCurrentDate.getMonth()-1, 1);
  renderCalendar();
}

function calNextMonth() {
  calCurrentDate = new Date(calCurrentDate.getFullYear(), calCurrentDate.getMonth()+1, 1);
  renderCalendar();
}

function openCalDay(dateStr) {
  document.getElementById('cal-date').value = dateStr;
  document.getElementById('cal-title').focus();
  showToast('📅 Date selected: ' + dateStr, '');
}

async function addCalEvent() {
  const title = document.getElementById('cal-title').value.trim();
  const type = document.getElementById('cal-type').value;
  const date = document.getElementById('cal-date').value;
  const time = document.getElementById('cal-time').value;
  const desc = document.getElementById('cal-desc').value.trim();
  const msgEl = document.getElementById('calMsg');
  if (!title||!date) { msgEl.textContent='⚠️ Title aur Date required'; msgEl.style.color='var(--red)'; return; }
  const { error } = await sb.from('ceo_events').insert({
    title, event_type: type, event_date: date,
    event_time: time||null, description: desc||null
  });
  if (error) { msgEl.textContent='❌ '+error.message; msgEl.style.color='var(--red)'; return; }
  msgEl.textContent='✅ Event added!'; msgEl.style.color='var(--green)';
  document.getElementById('cal-title').value='';
  document.getElementById('cal-date').value='';
  document.getElementById('cal-time').value='';
  document.getElementById('cal-desc').value='';
  showToast('✅ Event added!','ok');
  renderCalendar();
  loadUpcomingEvents();
  setTimeout(()=>msgEl.textContent='',3000);
}

async function deleteCalEvent(id) {
  if (!confirm('Delete this event?')) return;
  await sb.from('ceo_events').delete().eq('id',id);
  showToast('✅ Event deleted!','ok');
  renderCalendar();
  loadUpcomingEvents();
}
// ═══════════════════════════════════════════
//  EXPENSE CLAIMS
// ═══════════════════════════════════════════
// ═══════════════════════════════════════════
//  COMPLIANCE / FINANCE CHECKLIST
// ═══════════════════════════════════════════
let currentComplianceId = null;

async function ensureComplianceRollover(targetMonthYear) {
  // Check if any task already exists for target month — if so, skip (already rolled over)
  const { data: existing } = await sb.from('compliance_tasks').select('id').eq('month_year', targetMonthYear).limit(1);
  if (existing && existing.length > 0) return; // already done

  const [tYear, tMonth] = targetMonthYear.split('-').map(Number);

  // Get most recent prior month's tasks as template (any frequency)
  const { data: allPast } = await sb.from('compliance_tasks').select('*').order('month_year', { ascending: false });
  if (!allPast || !allPast.length) return;

  // Group by particulars+frequency+category+assigned_to_name, take latest record of each as template
  const templates = {};
  allPast.forEach(t => {
    const key = t.particulars + '|' + t.frequency + '|' + t.category + '|' + t.assigned_to_name;
    if (!templates[key] || t.month_year > templates[key].month_year) {
      templates[key] = t;
    }
  });

  const newRecords = [];
  Object.values(templates).forEach(t => {
    const freq = (t.frequency || '').toUpperCase();
    let shouldRoll = false;
    let newDate = null;

    if (t.last_date) {
      const origDate = new Date(t.last_date);
      const day = origDate.getDate();

      if (freq === 'M') {
        // Monthly: roll every month
        shouldRoll = true;
        newDate = new Date(tYear, tMonth - 1, day);
      } else if (freq === 'Q') {
        // Quarterly: roll every 3 months from original
        const monthsDiff = (tYear - origDate.getFullYear()) * 12 + (tMonth - 1 - origDate.getMonth());
        if (monthsDiff > 0 && monthsDiff % 3 === 0) {
          shouldRoll = true;
          newDate = new Date(tYear, tMonth - 1, day);
        }
      } else if (freq === 'Y') {
        // Yearly: roll every 12 months from original
        const monthsDiff = (tYear - origDate.getFullYear()) * 12 + (tMonth - 1 - origDate.getMonth());
        if (monthsDiff > 0 && monthsDiff % 12 === 0) {
          shouldRoll = true;
          newDate = new Date(tYear, tMonth - 1, day);
        }
      }
    } else {
      // No date — still roll monthly tasks forward so they don't disappear
      if (freq === 'M') shouldRoll = true;
    }

    if (shouldRoll && t.month_year !== targetMonthYear) {
      newRecords.push({
        particulars: t.particulars,
        frequency: t.frequency,
        last_date: newDate ? newDate.toISOString().split('T')[0] : null,
        assigned_to_name: t.assigned_to_name,
        category: t.category,
        month_year: targetMonthYear,
        status: 'Pending'
      });
    }
  });

if (newRecords.length > 0) {
    await sb.from('compliance_tasks').insert(newRecords);
  }
}


// ── Contract period helpers for Compliance (invoice contracts, renewals) ──
function _contractState(end) {
  if (!end) return { key: 'none', label: '' };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const e = new Date(String(end).slice(0, 10) + 'T00:00:00');
  const days = Math.round((e - today) / 86400000);
  if (days < 0) return { key: 'expired', label: 'Expired', cls: 'b-red', days };
  if (days <= 60) return { key: 'ending', label: days === 0 ? 'Ends today' : 'Ends in ' + days + ' days', cls: 'b-amber', days };   // alert starts 2 months before the end
  return { key: 'active', label: 'Active', cls: 'b-green', days };
}
function _contractCell(start, end) {
  if (!start && !end) return '<span style="color:var(--muted)">—</span>';
  const f = d => d ? new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '?';
  const st = _contractState(end);
  return `<div style="font-weight:600;color:var(--navy)">${f(start)} – ${f(end)}</div>` +
         (st.label ? `<span class="badge ${st.cls}" style="font-size:9px;margin-top:2px">${st.label}</span>` : '');
}

// Banner above the Compliance list: contracts expired or ending in the next 2 months (always shown, filters don't hide it)
function _renderContractAlert(masters) {
  const el = document.getElementById('comp-contract-alert');
  if (!el) return;
  const f = d => new Date(String(d).slice(0, 10) + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  const list = (masters || []).filter(m => m.contract_end)
    .map(m => ({ m, st: _contractState(m.contract_end) }))
    .filter(x => x.st.key === 'expired' || x.st.key === 'ending')
    .sort((a, b) => a.st.days - b.st.days);
  if (!list.length) { el.style.display = 'none'; el.innerHTML = ''; return; }
  const expired = list.some(x => x.st.key === 'expired');
  el.style.display = '';
  el.style.cssText = `margin-bottom:14px;padding:12px 16px;border-radius:10px;font-size:12px;border:1px solid ${expired ? '#f5c6cb' : '#f6d58e'};background:${expired ? '#fdf0ee' : '#fef7e6'}`;
  el.innerHTML = `<div style="font-weight:700;color:${expired ? 'var(--red)' : 'var(--amber)'};margin-bottom:6px">${expired ? '🔴' : '⚠️'} Contract renewal needed (${list.length})</div>` +
    list.map(x => `<div style="margin:2px 0">• <b>${esc(x.m.particulars)}</b> — ends ${f(x.m.contract_end)} · <span class="badge ${x.st.cls}" style="font-size:9px">${x.st.label}</span></div>`).join('');
}

async function loadCompliance() {
const now = new Date();
  const defaultMonth = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0');
  const monthEl = document.getElementById('comp-month-filter');
if (!monthEl.value) monthEl.value = defaultMonth;
const personEl = document.getElementById('comp-person-filter');
if (!personEl.value) personEl.value = 'all';  
const monthVal = monthEl ? monthEl.value : defaultMonth;
  const personVal = document.getElementById('comp-person-filter')?.value || 'all';
  const freqVal = document.getElementById('comp-freq-filter')?.value || 'all';
const catVal = document.getElementById('comp-cat-filter')?.value || 'all';
  const statusVal = document.getElementById('comp-status-filter')?.value || 'all';


// Live-calculate tasks for selected month from June master template
  const isAlisha = currentUser.email === 'alisha@sayashvastu.com';
  const isCEO = currentUser.role === 'ceo';

  // both lists load together (faster than one after the other)
  const [{ data: masterTasks }, { data: monthOverrides }] = await Promise.all([
    sb.from('compliance_tasks').select('*').eq('is_master', true).order('particulars', { ascending: true }),
    sb.from('compliance_tasks').select('*').eq('month_year', monthVal).eq('is_master', false)
  ]);
  const overrideMap = {};
  (monthOverrides || []).forEach(o => { if (o.master_id) overrideMap[o.master_id] = o; });

const [tYear, tMonth] = monthVal.split('-').map(Number);
  let allTasks = (masterTasks || []).map(m => {
    // If this IS the master's own month, show its real saved data directly
    if (m.month_year === monthVal) return { ...m, _isVirtual: false };

    const override = overrideMap[m.id];
    if (override) return { ...override, _isVirtual: false };
let calcDate = null;
    if (m.last_date) {
      const masterDate = new Date(m.last_date);
      const freq = ({ m: 'monthly', q: 'quarterly', y: 'yearly' })[(m.frequency || '').toLowerCase()] || (m.frequency || '').toLowerCase();
      const today = new Date();
      if (freq === 'monthly') {
        calcDate = new Date(tYear, tMonth - 1, masterDate.getDate());
      } else if (freq === 'quarterly') {
        calcDate = new Date(masterDate);
        while (calcDate < today) calcDate.setMonth(calcDate.getMonth() + 3);
      } else if (freq === 'yearly') {
        calcDate = new Date(masterDate);
        while (calcDate < today) calcDate.setFullYear(calcDate.getFullYear() + 1);
      } else {
        calcDate = masterDate;
      }
    }
    return {
      id: m.id, master_id: m.id, is_master: false,
      particulars: m.particulars, frequency: m.frequency,
last_date: calcDate ? (calcDate.getFullYear() + '-' + String(calcDate.getMonth()+1).padStart(2,'0') + '-' + String(calcDate.getDate()).padStart(2,'0')) : null,
assigned_to_name: m.assigned_to_name, category: m.category,
      month_year: monthVal, status: 'Pending', done_by_name: null, done_at: null, remarks: null,
      _isVirtual: true
    };
  }).filter(Boolean);

  // Contract dates live on the master task; show them on every month's row
  const _masterById = {};
  (masterTasks || []).forEach(m => { _masterById[m.id] = m; });
  allTasks = allTasks.map(t => {
    const m = _masterById[t.master_id] || _masterById[t.id] || {};
    return { ...t, contract_start: m.contract_start || null, contract_end: m.contract_end || null,
             contract_file_url: m.contract_file_url || null, contract_file_name: m.contract_file_name || null,
             _masterId: m.id || t.master_id || t.id };
  });
  _renderContractAlert(masterTasks || []);
  const contractVal = document.getElementById('comp-contract-filter')?.value || 'all';
  if (contractVal !== 'all') allTasks = allTasks.filter(t => _contractState(t.contract_end).key === contractVal);

  if (personVal !== 'all') allTasks = allTasks.filter(t => t.assigned_to_name === personVal);
  if (freqVal !== 'all') {
    const freqFullMap = { 'M': 'Monthly', 'Q': 'Quarterly', 'Y': 'Yearly' };
    const freqFull = freqFullMap[freqVal] || freqVal;
    allTasks = allTasks.filter(t => t.frequency === freqFull);
  }
  if (catVal !== 'all') allTasks = allTasks.filter(t => t.category === catVal);
  if (statusVal !== 'all') allTasks = allTasks.filter(t => t.status === statusVal);
  const _cs = document.getElementById('comp-search');
  // the browser sometimes fills the saved login email into this box, which hides every task
  if (_cs && /@/.test(_cs.value) && _cs.value.trim().toLowerCase() === String(currentUser.email || '').toLowerCase()) _cs.value = '';
  const searchVal = (_cs?.value || '').trim().toLowerCase();
  if (searchVal) allTasks = allTasks.filter(t =>
    [t.particulars, t.category, t.assigned_to_name, t.remarks].some(v => String(v || '').toLowerCase().includes(searchVal)));
const done = allTasks.filter(t => t.status === 'Done').length;
  const pending = allTasks.filter(t => t.status !== 'Done').length;
  document.getElementById('comp-done').textContent = done;
  document.getElementById('comp-pending').textContent = pending;
  document.getElementById('comp-total').textContent = allTasks.length;
  
 const tbody = document.getElementById('complianceBody');
  if (!allTasks.length) {
    tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;padding:30px;color:var(--muted)">No tasks found for this month</td></tr>';
    return;
  }
  const catColors = {
    'Tax':'b-red','GST':'b-blue','PF':'b-navy','ESI':'b-purple',
    'Accounts':'b-green','Bank':'b-amber','Invoice':'b-gold','Bills':'b-gray',
    'Insurance':'b-purple','Other':'b-navy'
  };
  const freqLabels = {'M':'Monthly','Q':'Quarterly','Y':'Yearly'};

  tbody.innerHTML = allTasks.map((t, i) => {
    const isDone = t.status === 'Done';
const today = new Date(); today.setHours(0,0,0,0);
const dueDate = t.last_date ? new Date(t.last_date) : null;
const daysLeft = dueDate ? Math.ceil((dueDate - today) / 86400000) : null;
const isDueSoon = !isDone && daysLeft !== null && daysLeft <= 5 && daysLeft >= 0;
const freq = (t.frequency||'').toLowerCase();
const isYearly = freq === 'y' || freq === 'yearly';
const isOverdue = !isDone && daysLeft !== null && daysLeft < 0 && !isYearly;
    const rowBg = isDone ? 'background:#f0faf5' : isOverdue ? 'background:#fdf0ee' : isDueSoon ? 'background:#fef3e2' : '';
const canUpdate = currentUser.email === 'alisha@sayashvastu.com' || currentUser.role === 'ceo';
    return `<tr style="${rowBg}">
      <td style="font-size:11px;color:var(--muted)">${i+1}</td>
      <td style="font-weight:600;font-size:12px;max-width:200px">${esc(t.particulars)}</td>
      <td style="font-size:11px;white-space:nowrap">${_contractCell(t.contract_start, t.contract_end)}${t.contract_file_url ? `<div style="margin-top:3px"><a href="${esc(t.contract_file_url)}" target="_blank" style="font-size:10px;color:#185FA5;text-decoration:none">📄 View contract</a></div>` : ''}</td>
      <td><span class="badge b-blue" style="font-size:10px">${freqLabels[t.frequency]||t.frequency||'—'}</span></td>
<td style="font-size:12px;font-weight:700;color:${isOverdue?'var(--red)':isDueSoon?'var(--amber)':'var(--navy)'}">
${t.last_date ? fmtDate(t.last_date) : '—'}
${isOverdue?'<span style="color:var(--red);">●</span>':''}
  ${isDueSoon?`<span class="badge b-amber" style="font-size:9px;margin-left:4px">${daysLeft}d left</span>`:''}
</td>
      <td><span style="font-size:11px;font-weight:600;color:var(--navy)">${esc(t.assigned_to_name||'—')}</span></td>
      <td><span class="badge ${catColors[t.category]||'b-gray'}" style="font-size:10px">${esc(t.category||'—')}</span></td>
      <td>
        ${isDone
          ? '<span class="badge b-green">✅ Done</span>'
          : '<span class="badge b-amber">⏳ Pending</span>'}
      </td>
      <td style="font-size:11px;color:var(--muted)">${esc(t.done_by_name||'—')}</td>
      <td style="font-size:11px;color:var(--muted);max-width:120px">${esc((t.remarks||'').substring(0,30))}${(t.remarks||'').length>30?'...':''}</td>
<td>
        <div style="display:flex;gap:5px">
  <button class="btn btn-outline btn-sm" onclick="openComplianceView('${t.id}','${esc(t.particulars)}','${esc(t.remarks||'')}','${esc(t.done_by_name||'')}','${t.done_at||''}')">👁️</button>
${!isDone && currentUser.email === 'alisha@sayashvastu.com'
    ? `<button class="btn btn-green btn-sm" onclick="openComplianceDone('${t.id}','${esc(t.particulars)}','${t._isVirtual?'true':'false'}','${t.master_id||''}','${t.month_year}','${t.last_date||''}')">✅ Mark Done</button>`
    : isDone && currentUser.role === 'ceo'
? `<button class="btn btn-sm" onclick="resetCompliance('${t.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">↩️ Reset</button>`
    : '—'}
      ${(currentUser.role === 'ceo' || currentUser.email === 'alisha@sayashvastu.com') ? `
        <button class="btn btn-outline btn-sm" onclick="window._compContract={s:'${(t.contract_start||'').slice(0,7)}',e:'${(t.contract_end||'').slice(0,7)}',f:'${esc(t.contract_file_url||'')}',n:'${esc(t.contract_file_name||'')}'};openComplianceEdit('${t.id}','${esc(t.particulars)}','${t.last_date||''}','${esc(t.assigned_to_name||'')}','${esc(t.category||'')}','${t.frequency||''}','${t._isVirtual?'true':'false'}','${t.master_id||''}','${t.month_year}')">✏️</button>
        <button class="btn btn-sm" onclick="deleteComplianceTask('${t.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>
      ` : ''}
</div>
      </td>
    </tr>`;
  }).join('');

  const compAddPanel = document.getElementById('comp-add-panel');
  if (compAddPanel) compAddPanel.style.display = (currentUser.role === 'ceo' || currentUser.email === 'alisha@sayashvastu.com') ? 'block' : 'none';
  // Due soon notifications
  if (currentUser.role === 'ceo' || currentUser.email === 'alisha@sayashvastu.com') {
    const dueSoonTasks = allTasks.filter(t => {
      if (t.status === 'Done') return false;
      const due = t.last_date ? new Date(t.last_date) : null;
      const today2 = new Date(); today2.setHours(0,0,0,0);
      const diff = due ? Math.ceil((due - today2) / 86400000) : null;
      return diff !== null && diff <= 5 && diff >= 0;
    });
    if (dueSoonTasks.length > 0) {
      const notifKey = 'sv_compliance_due_' + new Date().toDateString();
      if (!localStorage.getItem(notifKey)) {
        localStorage.setItem(notifKey, 'true');
        await createNotification(
          currentUser.email,
          `⚠️ ${dueSoonTasks.length} Compliance task(s) due soon!`,
          dueSoonTasks.map(t => `${t.particulars} — ${t.last_date}`).join(', '),
          'General', 'compliance'
        );
      }
    }
  }
}

let currentComplianceMasterId = null;
let currentComplianceIsVirtual = false;
let currentComplianceMonthYear = null;
let currentComplianceLastDate = null;

function openComplianceDone(taskId, taskName, isVirtual, masterId, monthYear, lastDate) {
  const _ttl = document.querySelector('#complianceModal .modal-title');
  if (_ttl) _ttl.textContent = '✅ Mark Task Done';
  const _btn = document.querySelector('#complianceModal .btn-gold');
  if (_btn) { _btn.setAttribute('onclick', 'saveComplianceDone()'); _btn.textContent = '✅ Mark as Done'; }
  currentComplianceId = taskId;
  currentComplianceMasterId = masterId;
  currentComplianceIsVirtual = isVirtual === 'true' || isVirtual === true;
  currentComplianceMonthYear = monthYear;
  currentComplianceLastDate = lastDate;
  document.getElementById('compModalContent').innerHTML = `
    <div style="padding:12px;background:#f8f9fc;border-radius:8px;margin-bottom:16px">
      <div style="font-size:13px;font-weight:700;color:var(--navy)">${esc(taskName)}</div>
    </div>
    <div class="field" style="margin-bottom:14px">
      <label>Remarks (Optional)</label>
      <textarea id="comp-remarks" placeholder="Any notes or reference number..." style="min-height:80px"></textarea>
    </div>
  `;
  document.getElementById('complianceModal').classList.add('open');
}

async function saveComplianceDone() {
  if (window._compSaving) return;            // ignore a second click while saving
  window._compSaving = true;
  try { await _saveComplianceDone(); } finally { window._compSaving = false; }
}
async function _saveComplianceDone() {
  const remarks = document.getElementById('comp-remarks')?.value?.trim() || '';

  if (currentComplianceIsVirtual) {
    // This month's record doesn't exist in DB yet — create it now as a non-master override
    const { data: master } = await sb.from('compliance_tasks').select('*').eq('id', currentComplianceMasterId).single();
    if (!master) { showToast('❌ Master record not found', 'err'); return; }
    const { error } = await sb.from('compliance_tasks').insert({
      particulars: master.particulars,
      frequency: master.frequency,
      last_date: currentComplianceLastDate,
      assigned_to_name: master.assigned_to_name,
      category: master.category,
      month_year: currentComplianceMonthYear,
      status: 'Done',
      done_by_name: currentUser.name,
      done_at: new Date().toISOString(),
      remarks: remarks || null,
      master_id: currentComplianceMasterId,
      is_master: false
    });
    if (error) { showToast('❌ ' + error.message, 'err'); return; }
  } else {
    const { error } = await sb.from('compliance_tasks').update({
      status: 'Done',
      done_by_name: currentUser.name,
      done_at: new Date().toISOString(),
      remarks: remarks || null
    }).eq('id', currentComplianceId);
    if (error) { showToast('❌ ' + error.message, 'err'); return; }
  }

  showToast('✅ Task marked as done!', 'ok');
  closeModal('complianceModal');
  loadCompliance();

  // CEO ko notify karo (in the background, the page does not wait for it)
  if (currentUser.email !== CEO_EMAIL) {
    createNotification(
      CEO_EMAIL,
      `✅ Compliance task done — ${currentUser.name}`,
      `${currentUser.name} marked a compliance task as done.`,
      'General', 'compliance'
    );
  }
}
async function deleteComplianceTask(id) {
  if (!confirm('Delete this compliance task?')) return;
  const { error } = await sb.from('compliance_tasks').delete().eq('id', id);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Task deleted!', 'ok');
  loadCompliance();
}
function openComplianceEdit(id, particulars, lastDate, assignedTo, category, frequency, isVirtual, masterId, monthYear) {
  currentComplianceId = id;
  currentComplianceMasterId = masterId;
  currentComplianceIsVirtual = isVirtual === 'true';
  currentComplianceMonthYear = monthYear;
  const _ttl = document.querySelector('#complianceModal .modal-title');
  if (_ttl) _ttl.textContent = '✏️ Edit Task';
  window._compRemoveFile = false;

  document.getElementById('compModalContent').innerHTML = `
    <div class="form-grid cols-2">
      <div class="field" style="grid-column:1/-1">
        <label>Task Name</label>
        <input id="ce-particulars" value="${esc(particulars)}" placeholder="Task name">
      </div>
      <div class="field" style="grid-column:1/-1">
        <label>Due Date</label>
        <input type="date" id="ce-date" value="${lastDate}">
      </div>
      <div class="field">
        <label>Assigned To</label>
        <input id="ce-assigned" value="${esc(assignedTo)}" placeholder="Employee name">
      </div>
      <div class="field">
        <label>Category</label>
        <select id="ce-category">
          ${['Tax','GST','PF','ESI','Accounts','Bank','Invoice','Bills','Insurance','Other'].map(c =>
            `<option ${c === category ? 'selected' : ''}>${c}</option>`
          ).join('')}
        </select>
      </div>
      <div class="field" style="grid-column:1/-1">
        <label>Frequency</label>
        <select id="ce-frequency">
          <option ${frequency==='Monthly'?'selected':''}>Monthly</option>
          <option ${frequency==='Quarterly'?'selected':''}>Quarterly</option>
          <option ${frequency==='Yearly'?'selected':''}>Yearly</option>
        </select>
      </div>
      <div class="field">
        <label>Contract Start (month)</label>
        <input type="month" id="ce-cstart" value="${(window._compContract && window._compContract.s) || ''}">
      </div>
      <div class="field">
        <label>Contract End (month)</label>
        <input type="month" id="ce-cend" value="${(window._compContract && window._compContract.e) || ''}">
      </div>
      <div class="field" style="grid-column:1/-1">
        <label>Contract Document (PDF / image)</label>
        ${(window._compContract && window._compContract.f) ? `<div id="ce-cfile-current" style="font-size:11px;margin-bottom:6px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">Current: <a href="${window._compContract.f}" target="_blank" style="color:#185FA5">📄 ${window._compContract.n || 'View contract'}</a>
          <button type="button" class="btn btn-sm" style="font-size:10px;padding:2px 8px;background:#fdf0ee;color:var(--red);border:1px solid var(--red)" onclick="window._compRemoveFile=true;document.getElementById('ce-cfile-current').innerHTML='<span style=&quot;color:var(--red)&quot;>File will be removed when you save. Upload a new file below if needed.</span>'">🗑️ Remove file</button></div>` : ''}
        <div style="display:flex;align-items:center;gap:6px">
          <input type="file" id="ce-cfile" accept=".pdf,.jpg,.jpeg,.png" style="flex:1"
            onchange="document.getElementById('ce-cfile-clear').style.display = this.files.length ? '' : 'none'">
          <button type="button" id="ce-cfile-clear" title="Remove selected file" style="display:none;background:#fdf0ee;color:var(--red);border:1px solid var(--red);border-radius:6px;width:30px;height:30px;font-size:14px;font-weight:700;cursor:pointer;flex-shrink:0"
            onclick="const i=document.getElementById('ce-cfile'); i.value=''; this.style.display='none';">✕</button>
        </div>
      </div>
      <div class="field" style="grid-column:1/-1">
        <label style="display:flex;align-items:center;gap:8px;text-transform:none;font-size:12px;font-weight:600;cursor:pointer">
          <input type="checkbox" id="ce-all" checked style="width:auto">
          Apply to all months (uncheck to change only ${esc(monthYear || 'this month')})
        </label>
      </div>
    </div>
    <div id="ce-msg" style="font-size:12px;font-weight:600;margin-top:8px"></div>
  `;
  document.getElementById('complianceModal').classList.add('open');
  document.querySelector('#complianceModal .btn-gold').setAttribute('onclick', 'saveComplianceEdit()');
  document.querySelector('#complianceModal .btn-gold').textContent = '💾 Save Changes';
}

async function saveComplianceEdit() {
  const newDate = document.getElementById('ce-date').value;
  const assignedTo = document.getElementById('ce-assigned').value.trim();
  const category = document.getElementById('ce-category').value;
  const frequency = document.getElementById('ce-frequency').value;
  const particulars = (document.getElementById('ce-particulars')?.value || '').trim();
  const applyAll = document.getElementById('ce-all')?.checked;
  const msgEl = document.getElementById('ce-msg');

  if (!particulars) { msgEl.textContent = '⚠️ Task name required'; msgEl.style.color = 'var(--red)'; return; }
  if (!assignedTo) { msgEl.textContent = '⚠️ Assigned To required'; msgEl.style.color = 'var(--red)'; return; }

  // Contract period (month accuracy): start = 1st of start month, end = last day of end month. Always saved on the master.
  const _cs = document.getElementById('ce-cstart')?.value || '';
  const _ce = document.getElementById('ce-cend')?.value || '';
  if (_cs && _ce && _ce < _cs) { msgEl.textContent = '⚠️ Contract end must be after contract start'; msgEl.style.color = 'var(--red)'; return; }
  const _lastDay = ym => { const [y, m] = ym.split('-').map(Number); return ym + '-' + String(new Date(y, m, 0).getDate()).padStart(2, '0'); };
  {
    const _cUpd = { contract_start: _cs ? _cs + '-01' : null, contract_end: _ce ? _lastDay(_ce) : null };
    const _cf = document.getElementById('ce-cfile')?.files?.[0];
    // Remove the current file (wrong upload) — also removed from storage when possible
    if (window._compRemoveFile || _cf) {
      const _old = (window._compContract && window._compContract.f) || '';
      const _mark = '/compliance-docs/';
      if (_old.includes(_mark)) {
        try { await sb.storage.from('compliance-docs').remove([decodeURIComponent(_old.split(_mark)[1])]); } catch (e) {}
      }
      if (window._compRemoveFile && !_cf) { _cUpd.contract_file_url = null; _cUpd.contract_file_name = null; }
    }
    if (_cf) {
      if (_cf.size > 10 * 1024 * 1024) { msgEl.textContent = '⚠️ File is too large (max 10 MB)'; msgEl.style.color = 'var(--red)'; return; }
      msgEl.textContent = '⏳ Uploading contract...'; msgEl.style.color = 'var(--muted)';
      const _path = `compliance-contracts/${Date.now()}_${_cf.name.replace(/[^a-z0-9.]/gi, '_')}`;
      const { error: upErr } = await sb.storage.from('compliance-docs').upload(_path, _cf, { upsert: false });
      if (upErr) { msgEl.textContent = '❌ Upload failed: ' + upErr.message; msgEl.style.color = 'var(--red)'; return; }
      _cUpd.contract_file_url = sb.storage.from('compliance-docs').getPublicUrl(_path).data.publicUrl;
      _cUpd.contract_file_name = _cf.name;
    }
    const { error: cErr } = await sb.from('compliance_tasks').update(_cUpd).eq('id', currentComplianceMasterId || currentComplianceId);
    if (cErr) { msgEl.textContent = '❌ ' + cErr.message; msgEl.style.color = 'var(--red)'; return; }
  }

  if (applyAll) {
    // Change the master (all months) + this month's saved copy, if there is one
    const masterId = currentComplianceMasterId || currentComplianceId;
    const fields = { particulars, assigned_to_name: assignedTo, category, frequency };
    const { error } = await sb.from('compliance_tasks').update({ ...fields, last_date: newDate || null }).eq('id', masterId);
    if (error) { msgEl.textContent = '❌ ' + error.message; msgEl.style.color = 'var(--red)'; return; }
    if (!currentComplianceIsVirtual && currentComplianceId !== masterId) {
      await sb.from('compliance_tasks').update({ ...fields, last_date: newDate || null }).eq('id', currentComplianceId);
    }
    // Keep the name the same on every month's saved copy (history)
    await sb.from('compliance_tasks').update({ particulars }).eq('master_id', masterId);
  } else if (currentComplianceIsVirtual) {
    const { data: master } = await sb.from('compliance_tasks').select('*').eq('id', currentComplianceMasterId).single();
    if (!master) { showToast('❌ Master not found', 'err'); return; }
    const { error } = await sb.from('compliance_tasks').insert({
      particulars,
      frequency, last_date: newDate || null,
      assigned_to_name: assignedTo, category,
      month_year: currentComplianceMonthYear,
      status: 'Pending',
      master_id: currentComplianceMasterId,
      is_master: false
    });
    if (error) { msgEl.textContent = '❌ ' + error.message; msgEl.style.color = 'var(--red)'; return; }
  } else {
    const { error } = await sb.from('compliance_tasks').update({
      particulars,
      last_date: newDate || null,
      assigned_to_name: assignedTo,
      category, frequency
    }).eq('id', currentComplianceId);
    if (error) { msgEl.textContent = '❌ ' + error.message; msgEl.style.color = 'var(--red)'; return; }
  }

  showToast('✅ Task updated!', 'ok');
  closeModal('complianceModal');
  document.querySelector('#complianceModal .btn-gold')?.setAttribute('onclick', 'saveComplianceDone()');
  document.querySelector('#complianceModal .btn-gold') && (document.querySelector('#complianceModal .btn-gold').textContent = '✅ Mark as Done');
  const _ttl = document.querySelector('#complianceModal .modal-title');
  if (_ttl) _ttl.textContent = '✅ Mark Task Done';
  loadCompliance();
}

function openComplianceView(id, particulars, remarks, doneBy, doneAt) {
document.getElementById('compModalContent').innerHTML = `
    <div style="padding:12px;background:#f8f9fc;border-radius:8px;margin-bottom:16px">
      <div style="font-size:13px;font-weight:700;color:var(--navy)">${esc(particulars)}</div>
    </div>
    <div style="font-size:12px;color:var(--muted);margin-bottom:8px">
      ${doneBy ? `✅ Done by: <strong>${esc(doneBy)}</strong>` : '⏳ Not completed yet'}
    </div>
    ${doneAt ? `<div style="font-size:11px;color:var(--muted)">🕐 ${new Date(doneAt).toLocaleString('en-IN')}</div>` : ''}
    ${remarks ? `<div style="margin-top:10px;padding:10px;background:var(--bg);border-radius:8px;font-size:12px">💬 Remarks: ${esc(remarks)}</div>` : ''}
  `;
  document.getElementById('complianceModal').classList.add('open');
}
async function openEmpQuickView(empEmail) {
  const { data: emp } = await sb.from('employees').select(EMP_COLS).eq('email', empEmail).single();
  const { data: todayAtt } = await sb.from('attendance').select('*').eq('employee_email', empEmail).eq('date', new Date().toISOString().split('T')[0]).eq('is_archived', false).maybeSingle();
  const { data: tasks } = await sb.from('tasks').select('*').eq('assigned_to_email', empEmail).eq('is_archived', false).neq('work_status', 'Completed');
  if (!emp) return;
  const today = new Date(); today.setHours(0,0,0,0);
  document.getElementById('compModalContent').innerHTML = `
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;padding:14px;background:linear-gradient(135deg,var(--navy),var(--navy2));border-radius:10px">
      <div class="av" style="background:var(--gold);width:48px;height:48px;font-size:16px;color:var(--navy)">${esc(emp.name).substring(0,2).toUpperCase()}</div>
      <div>
        <div style="font-size:15px;font-weight:700;color:#fff">${esc(emp.name)}</div>
        <div style="font-size:12px;color:rgba(255,255,255,0.6)">${esc(emp.designation||'—')} · ${esc(emp.department||'—')}</div>
        <div style="font-size:11px;color:rgba(255,255,255,0.5);margin-top:2px">${esc(emp.employee_code||'—')}</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
      <div style="padding:10px;background:var(--bg);border-radius:8px">
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:4px">📧 Email</div>
        <div style="font-size:12px;color:var(--navy);font-weight:600">${esc(emp.email)}</div>
      </div>
      <div style="padding:10px;background:var(--bg);border-radius:8px">
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:4px">📱 Phone</div>
        <div style="font-size:12px;color:var(--navy);font-weight:600">${esc(emp.phone||'—')}</div>
      </div>
      <div style="padding:10px;background:var(--bg);border-radius:8px">
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:4px">📅 Joining Date</div>
        <div style="font-size:12px;color:var(--navy);font-weight:600">${emp.joining_date?fmtDate(emp.joining_date):'—'}</div>
      </div>
      <div style="padding:10px;background:var(--bg);border-radius:8px">
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-bottom:4px">🎂 Birthday</div>
<div style="font-size:12px;color:var(--navy);font-weight:600">${emp.date_of_birth?new Date(emp.date_of_birth).toLocaleDateString('en-IN',{day:'2-digit',month:'long'}):'—'}</div>
      </div>
    </div>
    <div style="padding:10px;background:${todayAtt?'var(--green-bg)':'var(--red-bg)'};border-radius:8px;margin-bottom:14px">
      <div style="font-size:11px;font-weight:700;color:${todayAtt?'var(--green)':'var(--red)'};margin-bottom:4px">Today's Attendance</div>
      <div style="font-size:12px;color:var(--text)">
        ${todayAtt ? `✅ ${todayAtt.status} | In: ${todayAtt.check_in?new Date(todayAtt.check_in).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—'} | Out: ${todayAtt.check_out?new Date(todayAtt.check_out).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}):'—'} | ${todayAtt.working_hours?parseFloat(todayAtt.working_hours).toFixed(1)+'h':'—'}` : '❌ Not checked in today'}
      </div>
    </div>
    <div style="padding:10px;background:var(--bg);border-radius:8px">
      <div style="font-size:11px;font-weight:700;color:var(--muted);margin-bottom:8px">Active Tasks (${(tasks||[]).length})</div>
      ${(tasks||[]).length ? (tasks||[]).slice(0,3).map(t => {
const isLate = t.end_date && today > new Date(t.end_date) && t.work_status !== 'Completed' && t.work_status !== 'Report Ready';
        return `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #f5f6fa">
          <span style="background:#e8ecf5;color:var(--navy);padding:1px 6px;border-radius:4px;font-size:10px;font-weight:700">${esc(t.project)}</span>
          <span style="font-size:11px;flex:1">${esc(t.task_detail.substring(0,35))}...</span>
          ${isLate?'<span class="badge b-red" style="font-size:9px">Late</span>':statusBadge(t.work_status)}
        </div>`;
      }).join('') : '<div style="font-size:12px;color:var(--muted)">No active tasks</div>'}
    </div>
  `;
  document.getElementById('complianceModal').classList.add('open');
}
async function loadExpenses() {
  const isCEO = currentUser.role === 'ceo';
  const isManager = currentUser.role === 'manager';
  const formPanel = document.getElementById('expense-form-panel');
  const allPanel = document.getElementById('allExpensesPanel');
  if (isCEO || isManager) {
    if (allPanel) allPanel.style.display = 'block';
    loadAllExpenses();
  } else {
    if (allPanel) allPanel.style.display = 'none';
  }
  loadMyExpenses();
}

async function loadMyExpenses() {
  const { data } = await sb.from('expense_claims')
    .select('*').eq('employee_email', currentUser.email)
    .eq('is_archived', false)
    .order('created_at', {ascending: false});
  const el = document.getElementById('myExpenseList');
  if (!el) return;
  if (!data || !data.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:20px">No expense claims submitted yet</div>';
    return;
  }
  const today = new Date(); today.setHours(0,0,0,0);
  el.innerHTML = data.map(e => {
    const statusClass = e.status==='Approved'?'b-green':e.status==='Rejected'?'b-red':'b-amber';
    const statusIcon = e.status==='Approved'?'✅':e.status==='Rejected'?'❌':'⏳';
    const typeIcons = {'Travel':'✈️','Food':'🍽️','Accommodation':'🏨','Fuel':'⛽','Other':'📦'};
    const expDate = new Date(e.expense_date);
    const daysDiff = Math.floor((today - expDate) / 86400000);
    const daysLeft = 7 - daysDiff;
    return `<div style="padding:14px;background:var(--bg);border-radius:10px;margin-bottom:12px;border-left:3px solid ${e.status==='Approved'?'var(--green)':e.status==='Rejected'?'var(--red)':'var(--amber)'}">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px">
        <div style="flex:1">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap">
            <span style="font-size:18px">${typeIcons[e.expense_type]||'📦'}</span>
            <span style="font-size:14px;font-weight:700;color:var(--navy)">${esc(e.expense_type)}</span>
            <span class="badge ${statusClass}">${statusIcon} ${e.status}</span>
            ${e.is_paid?'<span class="badge b-green">💰 Paid</span>':''}
          </div>
          <div style="font-size:13px;color:var(--text);margin-bottom:6px">💬 ${esc(e.description||'—')}</div>
          <div style="display:flex;gap:14px;font-size:11px;color:var(--muted);flex-wrap:wrap;margin-bottom:6px">
            <span>📅 Expense Date: <strong>${fmtDate(e.expense_date)}</strong></span>
            <span>🕐 Submitted: ${fmtDate(e.created_at)}</span>
          </div>
          ${e.status==='Approved'?`
            <div style="background:var(--green-bg);border-radius:8px;padding:8px 12px;font-size:12px;color:var(--green);font-weight:600">
              ✅ Approved by: <strong>${esc(e.approved_by||'—')}</strong>
              ${e.is_paid?`&nbsp;|&nbsp; 💰 Paid by: <strong>${esc(e.paid_by||'—')}</strong>`:'<span style="color:var(--amber)"> &nbsp;|&nbsp; ⏳ Payment Pending</span>'}
            </div>
          `:''}
          ${e.status==='Rejected'?`
            <div style="background:var(--red-bg);border-radius:8px;padding:8px 12px;font-size:12px;color:var(--red);font-weight:600">
              ❌ Rejected by: <strong>${esc(e.approved_by||'—')}</strong>
            </div>
          `:''}
          ${e.status==='Pending' && daysLeft > 0?`
            <div style="font-size:11px;color:var(--amber);font-weight:600;margin-top:4px">
              ⏰ ${daysLeft} day${daysLeft>1?'s':''} left to process
            </div>
          `:''}
        </div>
        <div style="text-align:right">
<div style="font-size:22px;font-weight:800;color:var(--navy)">₹${parseFloat(e.amount).toLocaleString('en-IN')}</div>
          ${e.receipt_url ? `<div style="margin-top:6px">${e.receipt_url.split(',').map((url,idx) => `<a href="${url.trim()}" target="_blank" class="btn btn-outline btn-sm" style="font-size:10px;margin:2px 0">📄 View ${e.receipt_url.split(',').length > 1 ? (idx+1) : ''}</a>`).join('')}</div>` : ''}
<button onclick="deleteExpense('${e.id}')" class="btn btn-sm" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg);margin-top:6px">🗑️ Delete</button>
        </div>
      </div>
    </div>`;
  }).join('');
}
async function loadAllExpenses() {
  const filterVal = document.getElementById('exp-status-filter')?.value || 'all';
let query = sb.from('expense_claims').select('*').eq('is_archived', false).order('created_at', {ascending: false});
  if (filterVal !== 'all') query = query.eq('status', filterVal);
  const { data } = await query;
  const el = document.getElementById('allExpenseList');
  if (!el) return;
  if (!data || !data.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:20px">No claims found</div>';
    return;
  }
  const isCEO = currentUser.role === 'ceo';
  const isManager = currentUser.role === 'manager';
  const typeIcons = {'Travel':'✈️','Food':'🍽️','Accommodation':'🏨','Fuel':'⛽','Other':'📦'};

  // Total summary
  const totalPending = data.filter(e=>e.status==='Pending').length;
  const totalApproved = data.filter(e=>e.status==='Approved').length;
  const totalAmount = data.filter(e=>e.status==='Approved').reduce((s,e)=>s+parseFloat(e.amount||0),0);
  const totalPaid = data.filter(e=>e.is_paid).reduce((s,e)=>s+parseFloat(e.amount||0),0);

  let html = `
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px">
      <div style="background:#fdf6e3;border-radius:8px;padding:12px;text-align:center;border-top:3px solid var(--amber)">
        <div style="font-size:18px;font-weight:800;color:var(--amber)">${totalPending}</div>
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-top:3px">Pending</div>
      </div>
      <div style="background:var(--green-bg);border-radius:8px;padding:12px;text-align:center;border-top:3px solid var(--green)">
        <div style="font-size:18px;font-weight:800;color:var(--green)">${totalApproved}</div>
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-top:3px">Approved</div>
      </div>
      <div style="background:var(--blue-bg);border-radius:8px;padding:12px;text-align:center;border-top:3px solid var(--blue)">
        <div style="font-size:18px;font-weight:800;color:var(--blue)">₹${totalAmount.toLocaleString('en-IN')}</div>
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-top:3px">Total Approved</div>
      </div>
      <div style="background:var(--green-bg);border-radius:8px;padding:12px;text-align:center;border-top:3px solid var(--green)">
        <div style="font-size:18px;font-weight:800;color:var(--green)">₹${totalPaid.toLocaleString('en-IN')}</div>
        <div style="font-size:10px;color:var(--muted);font-weight:700;text-transform:uppercase;margin-top:3px">Total Paid</div>
      </div>
    </div>
    <div class="tbl-wrap">
      <table>
        <thead>
          <tr style="background:#f8f9fc">
            <th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Employee</th>
            <th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Type</th>
            <th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Amount</th>
            <th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Date</th>
            <th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Description</th>
            <th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Status</th>
            <th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Approved By</th>
            <th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Paid By</th>
            <th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Receipt</th>
<th style="padding:10px 14px;text-align:left;color:var(--muted);font-size:10px;font-weight:700;text-transform:uppercase">Action</th>
          </tr>
        </thead>
        <tbody>
          ${data.map(e=>`<tr style="border-bottom:1px solid #f5f6fa">
            <td style="padding:10px 14px;font-weight:600;color:var(--navy)">${esc(e.employee_name)}</td>
            <td style="padding:10px 14px">${typeIcons[e.expense_type]||'📦'} ${esc(e.expense_type)}</td>
            <td style="padding:10px 14px;font-weight:700;color:var(--navy)">₹${parseFloat(e.amount).toLocaleString('en-IN')}</td>
            <td style="padding:10px 14px;font-size:12px">${fmtDate(e.expense_date)}</td>
            <td style="padding:10px 14px;font-size:12px;color:var(--muted);max-width:150px">${esc((e.description||'—').substring(0,40))}</td>
            <td style="padding:10px 14px">
              <span class="badge ${e.status==='Approved'?'b-green':e.status==='Rejected'?'b-red':'b-amber'}">
                ${e.status==='Approved'?'✅':e.status==='Rejected'?'❌':'⏳'} ${e.status}
              </span>
              ${e.is_paid?'<span class="badge b-green" style="margin-left:4px">💰 Paid</span>':''}
            </td>
            <td style="padding:10px 14px;font-size:12px;font-weight:600;color:var(--green)">${e.approved_by?esc(e.approved_by):'—'}</td>
            <td style="padding:10px 14px;font-size:12px;font-weight:600;color:var(--blue)">${e.paid_by?esc(e.paid_by):'—'}</td>
<td style="padding:10px 14px">${e.receipt_url ? e.receipt_url.split(',').map((url,idx) => `<a href="${url.trim()}" target="_blank" class="btn btn-outline btn-sm" style="margin:2px">📄 View ${e.receipt_url.split(',').length > 1 ? (idx+1) : ''}</a>`).join('') : '—'}</td>
<td style="padding:10px 14px">
  <div style="display:flex;gap:6px;flex-wrap:wrap">
    ${isManager && e.status==='Pending'?`
      <button class="btn btn-green btn-sm" onclick="approveExpense('${e.id}','${esc(e.employee_email)}','${esc(e.employee_name)}')">✅ Approve</button>
      <button class="btn btn-red btn-sm" onclick="rejectExpense('${e.id}','${esc(e.employee_email)}','${esc(e.employee_name)}')">❌ Reject</button>
    `:''}
    ${isManager && e.status==='Approved' && !e.is_paid?`
      <button class="btn btn-gold btn-sm" onclick="markExpensePaid('${e.id}','${esc(e.employee_email)}','${esc(e.employee_name)}')">💰 Mark Paid</button>
    `:''}
    ${e.status==='Approved' && e.is_paid?'<span class="badge b-green">Done ✅</span>':''}
<button class="btn btn-sm" onclick="deleteExpense('${e.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg)">🗑️</button>
  </div>
</td>
          </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
  el.innerHTML = html;
}
function previewExpFile(input) {
  const files = input.files;
  if (!files.length) return;
  document.getElementById('exp-preview').innerHTML = Array.from(files).map(file => `
    <div style="display:flex;align-items:center;gap:8px;padding:4px 0;border-bottom:1px solid #f5f6fa">
      <span style="font-size:16px">📄</span>
      <div>
        <div style="font-size:12px;font-weight:600;color:var(--navy)">${file.name}</div>
        <div style="font-size:11px;color:var(--muted)">${(file.size/1024).toFixed(0)} KB</div>
      </div>
    </div>
  `).join('');
}

window._expenseFiles = [];

function addExpenseFiles(input) {
  for (const f of input.files) {
    if (!window._expenseFiles.some(x => x.name === f.name && x.size === f.size)) {
      window._expenseFiles.push(f);
    }
  }
  input.value = '';
  renderExpenseFileList();
}

function removeExpenseFile(idx) {
  window._expenseFiles.splice(idx, 1);
  renderExpenseFileList();
}

function renderExpenseFileList() {
  const el = document.getElementById('exp-preview');
  if (!el) return;
  if (!window._expenseFiles.length) {
    el.innerHTML = '<div class="upload-zone-text">Click to upload receipt</div><div class="upload-zone-hint">PDF, JPG, PNG — max 5MB</div>';
    return;
  }
  el.innerHTML = window._expenseFiles.map((f, i) => `
    <div style="display:flex;align-items:center;justify-content:space-between;background:#fff;border:1px solid var(--border);border-radius:8px;padding:6px 12px;margin-bottom:6px" onclick="event.stopPropagation()">
      <span style="font-size:12px;color:var(--navy)">📎 ${f.name} <span style="color:var(--muted)">(${(f.size/1024).toFixed(0)} KB)</span></span>
      <button onclick="event.stopPropagation();removeExpenseFile(${i})" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:14px">❌</button>
    </div>
`).join('') + '<div class="upload-zone-hint" style="margin-top:4px;font-size:16px">+</div>';
}
async function submitExpense() {
  const btn = document.querySelector('[onclick="submitExpense()"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.textContent = 'Submitting...'; }

  const type = document.getElementById('exp-type').value;
  const amount = document.getElementById('exp-amount').value;
  const date = document.getElementById('exp-date').value;
  const desc = document.getElementById('exp-desc').value.trim();
const files = window._expenseFiles;
  const msgEl = document.getElementById('expMsg');

  if (!amount || !date) { 
    msgEl.textContent='⚠️ Amount aur Date required'; 
    msgEl.style.color='var(--red)'; 
    if (btn) { btn.disabled = false; btn.textContent = '📤 Submit Claim'; }
    return; 
  }

  const expDate = new Date(date);
  const today = new Date(); today.setHours(0,0,0,0);
  const diffDays = Math.floor((today - expDate) / 86400000);
  if (diffDays > 7) { 
    msgEl.textContent='❌ Expenses older than one week cannot be claimed'; 
    msgEl.style.color='var(--red)'; 
    if (btn) { btn.disabled = false; btn.textContent = '📤 Submit Claim'; }
    return; 
  }

  const onedriveLink = document.getElementById('exp-onedrive-link') ? document.getElementById('exp-onedrive-link').value.trim() : '';
  let receiptUrls = []; let receiptNames = [];
  if (onedriveLink) {
    receiptUrls.push(onedriveLink);
    receiptNames.push('OneDrive Link');
  }
  if (files && files.length) {
    msgEl.textContent='⏳ Uploading files...'; msgEl.style.color='var(--muted)';
    for (const file of files) {
      if (file.size > 5*1024*1024) { 
        msgEl.textContent='❌ Max 5MB per file allowed'; 
        msgEl.style.color='var(--red)'; 
        if (btn) { btn.disabled = false; btn.textContent = '📤 Submit Claim'; }
        return; 
      }
const path = `expenses/${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi,'_').toLowerCase()}`;
const { error: uploadErr } = await sb.storage.from('Task-Files').upload(path, file, {upsert: true});
      if (uploadErr) {
        msgEl.textContent='❌ Upload failed: '+uploadErr.message;
        msgEl.style.color='var(--red)';
        if (btn) { btn.disabled = false; btn.textContent = '📤 Submit Claim'; }
        return;
      }
      const { data: urlData } = sb.storage.from('Task-Files').getPublicUrl(path);
      receiptUrls.push(urlData.publicUrl);
      receiptNames.push(file.name);
    }
  }

const { error } = await sb.from('expense_claims').insert({
    employee_email: currentUser.email,
    employee_name: currentUser.name,
    expense_type: type, amount: parseFloat(amount),
    expense_date: date, description: desc,
    receipt_url: receiptUrls.join(', ') || null,
    receipt_name: receiptNames.join(', ') || null
  });
  if (error) { 
    msgEl.textContent='❌ '+error.message; 
    msgEl.style.color='var(--red)'; 
    if (btn) { btn.disabled = false; btn.textContent = '📤 Submit Claim'; }
    return; 
  }

  msgEl.textContent='✅ Claim submitted!'; msgEl.style.color='var(--green)';
  showToast('✅ Expense claim submitted!','ok');
  if (btn) { btn.disabled = false; btn.textContent = '📤 Submit Claim'; }

  await createNotification(CEO_EMAIL,
    `💰 Expense Claim — ${currentUser.name}`,
    `${currentUser.name} submitted a ${type} expense claim of ₹${amount}.`,
    'info', 'expenses'
  );

  document.getElementById('exp-amount').value='';
  document.getElementById('exp-date').value='';
  document.getElementById('exp-desc').value='';
document.getElementById('exp-file').value='';
  window._expenseFiles = [];
  if (document.getElementById('exp-onedrive-link')) document.getElementById('exp-onedrive-link').value='';
  document.getElementById('exp-preview').innerHTML='<div class="upload-zone-text">Click to upload receipt</div><div class="upload-zone-hint">PDF, JPG, PNG — max 5MB</div>';
  loadMyExpenses();
  setTimeout(()=>msgEl.textContent='',4000);
}

async function approveExpense(id, empEmail, empName) {
  const approver = prompt('Approved by:\n1. Neha\n2. Yash\n\nType name:');
  if (!approver) return;
  const approverName = approver.toLowerCase().includes('neha') ? 'Neha' : 
                       approver.toLowerCase().includes('yash') ? 'Yash' : approver;
  await sb.from('expense_claims').update({
    status: 'Approved',
    approved_by: approverName,
    approved_at: new Date().toISOString()
  }).eq('id', id);
  await createNotification(empEmail,
    '✅ Expense Claim Approved',
    `Your expense claim has been approved by ${approverName}.`,
    'info', 'expenses'
  );
  showToast('✅ Expense approved by '+approverName+'!','ok');
  loadAllExpenses();
}
async function rejectExpense(id, empEmail, empName) {
  const reason = prompt('Reason for rejection:');
  if (reason === null) return;
  await sb.from('expense_claims').update({
    status: 'Rejected',
    approved_by: currentUser.name,
    approved_at: new Date().toISOString()
  }).eq('id', id);
  await createNotification(empEmail,
    '❌ Expense Claim Rejected',
    `Your expense claim was rejected by ${currentUser.name}. Reason: ${reason}`,
    'info', 'expenses'
  );
  showToast('↩️ Expense rejected!','ok');
  loadAllExpenses();
}

async function markExpensePaid(id, empEmail, empName) {
  await sb.from('expense_claims').update({
    is_paid: true,
    paid_by: currentUser.name,
    paid_at: new Date().toISOString()
  }).eq('id', id);
  await createNotification(empEmail,
    '💰 Expense Payment Done',
    `Your approved expense has been paid by ${currentUser.name}.`,
    'info', 'expenses'
  );
  showToast('💰 Marked as paid!','ok');
  loadAllExpenses();
}
async function deleteExpense(id) {
  if (!confirm('Delete this expense claim?')) return;
  await sb.from('expense_claims').update({is_archived: true}).eq('id', id);
  showToast('✅ Expense archived!','ok');
  loadAllExpenses();
}
// ═══════════════════════════════════════════
//  INVOICES
// ═══════════════════════════════════════════
// ═══════════════════════════════════════════
//  OFFICE EXPENSES (daily office spending) — Harshita & Yash only
// ═══════════════════════════════════════════
function _canOfficeExp() {
  return currentUser && (currentUser.role === 'ceo' || ['harshita@sayashvastu.com','yash@sayashvastu.com'].includes((currentUser.email||'').toLowerCase()));
}
const OFFICE_EXP_CATEGORIES = ['Stationery','Printing','Tea / Snacks','Pantry / Groceries','Food / Refreshments','Cleaning','Electricity / Utilities','Water','Internet / Phone','Software / Subscriptions','Repairs & Maintenance','Furniture / Equipment','Travel / Conveyance','Fuel','Courier / Postage','Marketing / Ads','Gifts','Puja / Festival','Rent','Salary / Wages','Client','Misc / Other'];
const OFFICE_EXP_PAID_BY = ['Harshita','Damodar','Other'];

async function loadOfficeExpenses() {
  const el = document.getElementById('view-officeExpenses');
  if (!el) return;
  if (!_canOfficeExp()) { el.innerHTML = '<div class="empty-state"><div class="empty-icon">🔒</div><div class="empty-title">Not available</div></div>'; return; }
  el.innerHTML = `
    <div class="page-header"><h2>🏢 Office Expenses</h2><p>Daily office expense tracking</p></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:16px">
      <select id="oexpPeriod" onchange="renderOfficeExpenses()" style="padding:9px 14px;border:1px solid var(--border);border-radius:9px;font:inherit;font-size:13px;background:#fff">
        <option value="month">This Month</option>
        <option value="quarter">This Quarter</option>
        <option value="year">This Year</option>
        <option value="all">All Time</option>
        <option value="pickmonth">📅 By Month</option>
      </select>
      <input type="month" id="oexpMonth" title="Pick a month to filter" onchange="document.getElementById('oexpPeriod').value='pickmonth';renderOfficeExpenses()" style="padding:8px 12px;border:1px solid var(--border);border-radius:9px;font:inherit;font-size:13px;background:#fff">
      <select id="oexpCategory" onchange="renderOfficeExpenses()" style="padding:9px 14px;border:1px solid var(--border);border-radius:9px;font:inherit;font-size:13px;background:#fff"><option value="">All Categories</option></select>
      <input id="oexpSearch" placeholder="🔍 Search…" oninput="renderOfficeExpenses()" style="flex:1;min-width:140px;padding:9px 14px;border:1px solid var(--border);border-radius:9px;font:inherit;font-size:13px;background:#fff">
      <button class="btn btn-outline" onclick="exportOfficeExpensesCSV()">📥 Export</button>
      <button class="btn btn-gold" onclick="openAddOfficeExpense()">➕ Add Expense</button>
    </div>
    <div id="oexpStats" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:16px"></div>
    <div style="display:grid;grid-template-columns:3fr 2fr;gap:16px;margin-bottom:16px">
      <div class="panel"><div class="panel-head"><div class="panel-title">📈 Last 6 Months</div></div><div class="panel-body"><div style="position:relative;height:180px"><canvas id="oexpTrendChart"></canvas></div></div></div>
      <div class="panel"><div class="panel-head"><div class="panel-title">🗂️ By Category</div></div><div class="panel-body" id="oexpBreakdown" style="max-height:210px;overflow:auto"></div></div>
    </div>
    <div id="oexpList"></div>
  `;
  const { data } = await sb.from('office_expenses').select('*').eq('is_archived', false).order('expense_date', { ascending: false });
  window._officeExp = data || [];
  const catSel = document.getElementById('oexpCategory');
  if (catSel) { const cats = [...new Set((data||[]).map(e=>e.category).filter(Boolean))].sort(); catSel.innerHTML = '<option value="">All Categories</option>' + cats.map(c=>`<option>${esc(c)}</option>`).join(''); }
  renderOexpTrend();
  renderOfficeExpenses();
}

function renderOexpTrend() {
  const cv = document.getElementById('oexpTrendChart');
  if (!cv || typeof Chart === 'undefined') return;
  const all = window._officeExp || [];
  const now = new Date(); const labels=[]; const vals=[];
  for (let i=5;i>=0;i--){ const d=new Date(now.getFullYear(), now.getMonth()-i, 1); labels.push(d.toLocaleString('en',{month:'short'})); vals.push( all.filter(e=>{const x=new Date(e.expense_date); return x.getFullYear()===d.getFullYear() && x.getMonth()===d.getMonth();}).reduce((s,e)=>s+(parseFloat(e.amount)||0),0) ); }
  try { if (window._oexpChart) window._oexpChart.destroy(); } catch(e){}
  window._oexpChart = new Chart(cv, { type:'bar', data:{ labels, datasets:[{ label:'Spend', data:vals, backgroundColor:'#0b1629', borderRadius:5 }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{ticks:{color:'#6b7280',font:{size:11}},grid:{display:false}}, y:{beginAtZero:true,ticks:{color:'#6b7280',font:{size:11},callback:v=>'₹'+v},grid:{color:'rgba(0,0,0,0.06)'}} } } });
}

function exportOfficeExpensesCSV() {
  const list = window._oexpFiltered || [];
  if (!list.length) { showToast('⚠️ Nothing to export', 'warn'); return; }
  const csvQ = v => `"${(v==null?'':String(v)).replace(/"/g,'""')}"`;
  const header = ['Date','Category','Description','Amount','Mode','Paid By','By','Bill URL'];
  const rows = list.map(e => [e.expense_date, e.category, e.description, e.amount, e.payment_mode, e.paid_by, e.created_by_name, e.bill_url].map(csvQ).join(','));
  const csv = [header.join(','), ...rows].join('\n');
  const blob = new Blob([csv], {type:'text/csv;charset=utf-8'});
  const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='office_expenses_'+new Date().toISOString().slice(0,10)+'.csv'; document.body.appendChild(a); a.click(); a.remove();
}

function _oexpInPeriod(dateStr) {
  const period = document.getElementById('oexpPeriod')?.value || 'month';
  if (period === 'all') return true;
  const d = new Date(dateStr); if (isNaN(d)) return false;
  const now = new Date();
  if (period === 'year') return d.getFullYear() === now.getFullYear();
  if (period === 'quarter') return d.getFullYear() === now.getFullYear() && Math.floor(d.getMonth()/3) === Math.floor(now.getMonth()/3);
  if (period === 'pickmonth') { const m = document.getElementById('oexpMonth')?.value; if (!m) return true; const [y,mo] = m.split('-').map(Number); return d.getFullYear()===y && (d.getMonth()+1)===mo; }
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

function renderOfficeExpenses() {
  const q = (document.getElementById('oexpSearch')?.value || '').toLowerCase().trim();
  const catF = document.getElementById('oexpCategory')?.value || '';
  const all = window._officeExp || [];
  let list = all.filter(e => _oexpInPeriod(e.expense_date));
  if (catF) list = list.filter(e => (e.category||'') === catF);
  if (q) list = list.filter(e => `${e.category||''} ${e.description||''} ${e.created_by_name||''} ${e.payment_mode||''} ${e.paid_by||''}`.toLowerCase().includes(q));
  window._oexpFiltered = list;

  const now = new Date();
  const sumIf = fn => all.filter(fn).reduce((s,e)=>s+(parseFloat(e.amount)||0),0);
  const monthTotal = sumIf(e => { const d=new Date(e.expense_date); return d.getFullYear()===now.getFullYear() && d.getMonth()===now.getMonth(); });
  const lm = new Date(now.getFullYear(), now.getMonth()-1, 1);
  const lastMonthTotal = sumIf(e => { const d=new Date(e.expense_date); return d.getFullYear()===lm.getFullYear() && d.getMonth()===lm.getMonth(); });
  const qStart = Math.floor(now.getMonth()/3)*3;
  const qtrTotal = sumIf(e => { const d=new Date(e.expense_date); return d.getFullYear()===now.getFullYear() && d.getMonth()>=qStart && d.getMonth()<qStart+3; });
  const yearTotal = sumIf(e => new Date(e.expense_date).getFullYear()===now.getFullYear());
  const avgDay = now.getDate()>0 ? Math.round(monthTotal/now.getDate()) : 0;

  let cmp = '';
  if (lastMonthTotal > 0) { const diff = Math.round((monthTotal-lastMonthTotal)/lastMonthTotal*100); const up = diff>=0; cmp = `<div style="font-size:11px;margin-top:5px;color:${up?'var(--red)':'var(--green)'}">${up?'↑':'↓'} ${Math.abs(diff)}% vs last month</div>`; }
  else if (monthTotal > 0) { cmp = `<div style="font-size:11px;margin-top:5px;color:var(--muted)">First month tracked</div>`; }

  const statsEl = document.getElementById('oexpStats');
  if (statsEl) statsEl.innerHTML = `
    <div class="stat-card sc-blue" style="padding:16px 18px"><div class="stat-num" style="font-size:20px">₹${monthTotal.toLocaleString('en-IN')}</div><div class="stat-lbl">This Month</div>${cmp}</div>
    <div class="stat-card sc-green" style="padding:16px 18px"><div class="stat-num" style="font-size:20px">₹${qtrTotal.toLocaleString('en-IN')}</div><div class="stat-lbl">This Quarter</div></div>
    <div class="stat-card sc-navy" style="padding:16px 18px"><div class="stat-num" style="font-size:20px">₹${yearTotal.toLocaleString('en-IN')}</div><div class="stat-lbl">This Year</div></div>
    <div class="stat-card sc-gold" style="padding:16px 18px"><div class="stat-num" style="font-size:20px">₹${avgDay.toLocaleString('en-IN')}</div><div class="stat-lbl">Avg / Day (month)</div></div>`;

  // Category breakdown for the selected period
  const byCat = {}; list.forEach(e => { const c = e.category || 'Other'; byCat[c] = (byCat[c]||0) + (parseFloat(e.amount)||0); });
  const cats = Object.entries(byCat).sort((a,b)=>b[1]-a[1]);
  const selTotal = cats.reduce((s,c)=>s+c[1],0);
  const bdEl = document.getElementById('oexpBreakdown');
  if (bdEl) bdEl.innerHTML = cats.length ? cats.map(([c,v]) => { const pct = selTotal>0?Math.round(v/selTotal*100):0; return `<div style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:3px"><span style="color:var(--navy);font-weight:600">${esc(c)}</span><span style="color:var(--muted)">₹${v.toLocaleString('en-IN')} · ${pct}%</span></div><div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:var(--navy)"></div></div></div>`; }).join('') : '<div style="text-align:center;color:var(--muted);font-size:12px;padding:20px">No data for this period</div>';

  const listEl = document.getElementById('oexpList');
  if (!listEl) return;
  if (!list.length) { listEl.innerHTML = '<div class="empty-state"><div class="empty-icon">🧾</div><div class="empty-title">No expenses in this period</div></div>'; return; }
  listEl.innerHTML = `
    <div class="panel"><div class="panel-body" style="padding:0;overflow-x:auto">
    <table style="width:100%;border-collapse:collapse;font-size:13px">
      <thead><tr style="background:#f8f9fc;border-bottom:1px solid var(--border)">
        ${['Date','Category','Description','Amount','Mode','Paid By','By','Bill','Action'].map(h=>`<th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;white-space:nowrap">${h}</th>`).join('')}
      </tr></thead>
      <tbody>
        ${list.map(e => `<tr style="border-bottom:1px solid #f5f6fa">
          <td style="padding:9px 14px;white-space:nowrap">${fmtDate(e.expense_date)}</td>
          <td style="padding:9px 14px"><span class="badge b-gray">${esc(e.category)||'—'}</span></td>
          <td style="padding:9px 14px;max-width:260px">${esc(e.description)||'—'}</td>
          <td style="padding:9px 14px;font-weight:700;color:var(--navy);white-space:nowrap">₹${(parseFloat(e.amount)||0).toLocaleString('en-IN')}</td>
          <td style="padding:9px 14px;font-size:12px">${esc(e.payment_mode)||'—'}</td>
          <td style="padding:9px 14px;font-size:12px">${esc(e.paid_by)||'—'}</td>
          <td style="padding:9px 14px;font-size:12px">${esc(e.created_by_name)||'—'}</td>
          <td style="padding:9px 14px;white-space:nowrap">${e.bill_url ? `<a href="${esc(e.bill_url)}" target="_blank" class="btn btn-sm btn-outline" style="font-size:11px;color:var(--blue)">📎 View</a>` : '<span style="color:var(--muted)">—</span>'}</td>
          <td style="padding:9px 14px;white-space:nowrap">
            <button class="btn btn-sm btn-outline" onclick="openEditOfficeExpense('${e.id}')" style="font-size:11px">✏️</button>
            <button class="btn btn-sm" onclick="deleteOfficeExpense('${e.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg);margin-left:4px">🗑️</button>
          </td>
        </tr>`).join('')}
      </tbody>
    </table></div></div>`;
}

function openAddOfficeExpense() {
  const today = new Date().toISOString().split('T')[0];
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="addOfficeExpModal">
      <div class="modal">
        <div class="modal-title">➕ Add Office Expense</div>
        <div class="form-grid cols-2">
          <div class="field"><label>Date *</label><input type="date" id="oe-date" value="${today}"></div>
          <div class="field"><label>Amount (₹) *</label><input type="number" id="oe-amount" placeholder="e.g. 500"></div>
          <div class="field"><label>Category</label>
            <select id="oe-category">${OFFICE_EXP_CATEGORIES.map(c=>`<option>${c}</option>`).join('')}</select>
          </div>
          <div class="field"><label>Payment Mode</label>
            <select id="oe-mode"><option>Cash</option><option>UPI</option><option>Card</option><option>Bank Transfer</option><option>Other</option></select>
          </div>
          <div class="field"><label>Paid By</label>
            <select id="oe-paidby">${OFFICE_EXP_PAID_BY.map(p=>`<option>${p}</option>`).join('')}</select>
          </div>
          <div class="field" style="grid-column:1/-1"><label>Description</label><input id="oe-desc" placeholder="What was this expense for?"></div>
          <div class="field" style="grid-column:1/-1"><label>Invoice / Bill (optional)</label><input type="file" id="oe-bill" accept="image/*,application/pdf,.pdf,.jpg,.jpeg,.png,.webp"></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('addOfficeExpModal')">Cancel</button>
          <button class="btn btn-gold" id="oe-save-btn" onclick="saveOfficeExpense()">💾 Save</button>
        </div>
      </div>
    </div>`);
}

async function _uploadOfficeExpBill(fileEl) {
  const file = fileEl && fileEl.files && fileEl.files[0];
  if (!file) return null;
  const ext = (file.name.split('.').pop() || 'dat').toLowerCase();
  const path = 'office-expenses/' + Date.now() + '_' + Math.random().toString(36).slice(2, 8) + '.' + ext;
  const { error } = await sb.storage.from(STORAGE_BUCKET).upload(path, file, { upsert: false });
  if (error) { showToast('⚠️ Bill upload failed: ' + error.message, 'warn'); return null; }
  const { data: urlData } = sb.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return (urlData && urlData.publicUrl) || null;
}

async function saveOfficeExpense() {
  const date = document.getElementById('oe-date').value;
  const amount = parseFloat(document.getElementById('oe-amount').value);
  if (!date) { showToast('⚠️ Date required', 'warn'); return; }
  if (!amount || amount <= 0) { showToast('⚠️ Valid amount required', 'warn'); return; }
  const btn = document.getElementById('oe-save-btn');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Saving...'; }
  const bill_url = await _uploadOfficeExpBill(document.getElementById('oe-bill'));
  const { error } = await sb.from('office_expenses').insert({
    expense_date: date,
    amount: amount,
    category: document.getElementById('oe-category').value,
    payment_mode: document.getElementById('oe-mode').value,
    paid_by: document.getElementById('oe-paidby').value,
    description: document.getElementById('oe-desc').value.trim() || null,
    bill_url: bill_url,
    created_by: currentUser.email,
    created_by_name: currentUser.name,
  });
  if (btn) { btn.disabled = false; btn.textContent = '💾 Save'; }
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Expense added!', 'ok');
  closeModal('addOfficeExpModal');
  loadOfficeExpenses();
}

function openEditOfficeExpense(id) {
  const e = (window._officeExp || []).find(x => x.id === id);
  if (!e) { showToast('⚠️ Entry not found', 'warn'); return; }
  const v = s => (s == null ? '' : String(s).replace(/"/g,'&quot;'));
  const modes = ['Cash','UPI','Card','Bank Transfer','Other'];
  const catOpts = OFFICE_EXP_CATEGORIES.map(c=>`<option ${c===e.category?'selected':''}>${c}</option>`).join('') + (OFFICE_EXP_CATEGORIES.includes(e.category)?'':`<option selected>${esc(e.category)||''}</option>`);
  const paidByOpts = OFFICE_EXP_PAID_BY.map(p=>`<option ${p===e.paid_by?'selected':''}>${p}</option>`).join('') + ((e.paid_by && !OFFICE_EXP_PAID_BY.includes(e.paid_by))?`<option selected>${esc(e.paid_by)}</option>`:'');
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="editOfficeExpModal">
      <div class="modal">
        <div class="modal-title">✏️ Edit Office Expense</div>
        <div class="form-grid cols-2">
          <div class="field"><label>Date *</label><input type="date" id="eoe-date" value="${e.expense_date || ''}"></div>
          <div class="field"><label>Amount (₹) *</label><input type="number" id="eoe-amount" value="${e.amount != null ? e.amount : ''}"></div>
          <div class="field"><label>Category</label><select id="eoe-category">${catOpts}</select></div>
          <div class="field"><label>Payment Mode</label><select id="eoe-mode">${modes.map(m=>`<option ${m===e.payment_mode?'selected':''}>${m}</option>`).join('')}</select></div>
          <div class="field"><label>Paid By</label><select id="eoe-paidby">${paidByOpts}</select></div>
          <div class="field" style="grid-column:1/-1"><label>Description</label><input id="eoe-desc" value="${v(e.description)}"></div>
          <div class="field" style="grid-column:1/-1">
            <label>Invoice / Bill ${e.bill_url ? `— <a href="${v(e.bill_url)}" target="_blank" style="color:var(--blue);font-weight:600">📎 View current</a>` : '(optional)'}</label>
            <input type="file" id="eoe-bill" accept="image/*,application/pdf,.pdf,.jpg,.jpeg,.png,.webp">
            ${e.bill_url ? '<div style="font-size:11px;color:var(--muted);margin-top:3px">Choose a new file only to replace the current bill.</div>' : ''}
          </div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('editOfficeExpModal')">Cancel</button>
          <button class="btn btn-gold" id="eoe-save-btn" onclick="saveEditOfficeExpense('${id}')">💾 Save</button>
        </div>
      </div>
    </div>`);
}

async function saveEditOfficeExpense(id) {
  const date = document.getElementById('eoe-date').value;
  const amount = parseFloat(document.getElementById('eoe-amount').value);
  if (!date) { showToast('⚠️ Date required', 'warn'); return; }
  if (!amount || amount <= 0) { showToast('⚠️ Valid amount required', 'warn'); return; }
  const btn = document.getElementById('eoe-save-btn');
  if (btn) { btn.disabled = true; btn.textContent = '⏳ Saving...'; }
  const upd = {
    expense_date: date,
    amount: amount,
    category: document.getElementById('eoe-category').value,
    payment_mode: document.getElementById('eoe-mode').value,
    paid_by: document.getElementById('eoe-paidby').value,
    description: document.getElementById('eoe-desc').value.trim() || null,
  };
  const newBill = await _uploadOfficeExpBill(document.getElementById('eoe-bill'));
  if (newBill) upd.bill_url = newBill;   // only replace when a new file is chosen
  const { error } = await sb.from('office_expenses').update(upd).eq('id', id);
  if (btn) { btn.disabled = false; btn.textContent = '💾 Save'; }
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Expense updated!', 'ok');
  closeModal('editOfficeExpModal');
  loadOfficeExpenses();
}

async function deleteOfficeExpense(id) {
  if (!confirm('Delete this expense entry?')) return;
  const { error } = await sb.from('office_expenses').update({ is_archived: true }).eq('id', id);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Deleted', 'ok');
  loadOfficeExpenses();
}

function isInvoiceFinance() {
  return currentUser.role === 'ceo' || currentUser.email === 'alisha@sayashvastu.com';
}

async function loadInvoices() {
  const allPanel = document.getElementById('allInvoicesPanel');
  if (isInvoiceFinance()) {
    if (allPanel) allPanel.style.display = 'block';
    loadAllInvoices();
  } else {
    if (allPanel) allPanel.style.display = 'none';
  }
  loadMyInvoices();
}

async function loadMyInvoices() {
  const { data } = await sb.from('invoices')
    .select('*').eq('employee_email', currentUser.email)
    .eq('is_archived', false)
    .order('created_at', {ascending: false});
  const el = document.getElementById('myInvoiceList');
  if (!el) return;
  if (!data || !data.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:20px">No invoices submitted yet</div>';
    return;
  }
  el.innerHTML = data.map(inv => {
    const isPaid = inv.payment_status === 'Paid';
    return `<div style="padding:14px;background:var(--bg);border-radius:10px;margin-bottom:12px;border-left:3px solid ${isPaid?'var(--green)':'var(--amber)'}">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:10px">
        <div style="flex:1">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap">
            <span style="font-size:14px;font-weight:700;color:var(--navy)">${esc(inv.vendor_name)}</span>
            <span class="badge ${isPaid?'b-green':'b-amber'}">${isPaid?'✅ Paid':'⏳ Not Paid'}</span>
          </div>
          ${inv.invoice_number?`<div style="font-size:11px;color:var(--muted);margin-bottom:4px">Invoice #: ${esc(inv.invoice_number)}</div>`:''}
          <div style="display:flex;gap:14px;font-size:11px;color:var(--muted);flex-wrap:wrap">
            <span>📅 Invoice Date: <strong>${fmtDate(inv.invoice_date)}</strong></span>
            ${inv.due_date?`<span>⏰ Due: <strong>${fmtDate(inv.due_date)}</strong></span>`:''}
          </div>
          ${inv.remarks?`<div style="font-size:12px;color:var(--text);margin-top:6px">💬 ${esc(inv.remarks)}</div>`:''}
        </div>
<div style="text-align:right">
          <div style="font-size:22px;font-weight:800;color:var(--navy)">₹${parseFloat(inv.amount).toLocaleString('en-IN')}</div>
          ${inv.file_url ? `<div style="margin-top:6px">${inv.file_url.split(',').map((url,idx) => `<a href="${url.trim()}" target="_blank" class="btn btn-outline btn-sm" style="font-size:10px;margin:2px 0">📄 View ${inv.file_url.split(',').length > 1 ? (idx+1) : ''}</a>`).join('')}</div>` : ''}
          ${!isPaid ? `<button onclick="deleteInvoice('${inv.id}')" class="btn btn-sm" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg);margin-top:6px;font-size:10px">🗑️ Delete</button>` : ''}
        </div>
      </div>
    </div>`;
  }).join('');
}

async function loadAllInvoices() {
  if (!isInvoiceFinance()) return;
  const statusVal = document.getElementById('inv-status-filter')?.value || 'all';
  const monthVal = document.getElementById('inv-month-filter')?.value || '';
  let query = sb.from('invoices').select('*').eq('is_archived', false).order('invoice_date', {ascending: false});
  if (statusVal !== 'all') query = query.eq('payment_status', statusVal);
  if (monthVal) {
    const [yr, mo] = monthVal.split('-');
    const start = `${yr}-${mo}-01`;
    const lastDay = new Date(yr, mo, 0).getDate();
    const end = `${yr}-${mo}-${String(lastDay).padStart(2,'0')}`;
    query = query.gte('invoice_date', start).lte('invoice_date', end);
  }
  const { data } = await query;
  const el = document.getElementById('allInvoiceList');
  const summaryEl = document.getElementById('inv-summary');
  if (!el) return;

  const totalCount = (data||[]).length;
  const paidAmt = (data||[]).filter(i=>i.payment_status==='Paid').reduce((s,i)=>s+parseFloat(i.amount||0),0);
  const pendingAmt = (data||[]).filter(i=>i.payment_status!=='Paid').reduce((s,i)=>s+parseFloat(i.amount||0),0);
  const pendingCount = (data||[]).filter(i=>i.payment_status!=='Paid').length;
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div><div style="font-size:20px;font-weight:800;color:var(--navy)">${totalCount}</div><div style="font-size:11px;color:var(--muted)">Total Invoices</div></div>
      <div><div style="font-size:20px;font-weight:800;color:var(--amber)">${pendingCount}</div><div style="font-size:11px;color:var(--muted)">Pending</div></div>
      <div><div style="font-size:20px;font-weight:800;color:var(--green)">₹${paidAmt.toLocaleString('en-IN')}</div><div style="font-size:11px;color:var(--muted)">Paid Amount</div></div>
      <div><div style="font-size:20px;font-weight:800;color:var(--red)">₹${pendingAmt.toLocaleString('en-IN')}</div><div style="font-size:11px;color:var(--muted)">Pending Amount</div></div>
    `;
  }

  if (!data || !data.length) {
    el.innerHTML = '<div style="text-align:center;color:var(--muted);font-size:13px;padding:20px">No invoices found</div>';
    return;
  }
  el.innerHTML = `<div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:12px">
    <thead><tr style="background:#f8f9fc;border-bottom:1px solid var(--border)">
      <th style="padding:10px;text-align:left">Vendor</th>
      <th style="padding:10px;text-align:left">Amount</th>
      <th style="padding:10px;text-align:left">Invoice Date</th>
      <th style="padding:10px;text-align:left">Due Date</th>
      <th style="padding:10px;text-align:left">Submitted By</th>
      <th style="padding:10px;text-align:left">File</th>
      <th style="padding:10px;text-align:left">Status</th>
      <th style="padding:10px;text-align:left">Action</th>
    </tr></thead>
    <tbody>
    ${data.map(inv => {
      const isPaid = inv.payment_status === 'Paid';
      return `<tr style="border-bottom:1px solid #f5f6fa">
        <td style="padding:9px 10px;font-weight:600">${esc(inv.vendor_name)}${inv.invoice_number?`<div style="font-size:10px;color:var(--muted)">#${esc(inv.invoice_number)}</div>`:''}</td>
        <td style="padding:9px 10px;font-weight:700">₹${parseFloat(inv.amount).toLocaleString('en-IN')}</td>
        <td style="padding:9px 10px">${fmtDate(inv.invoice_date)}</td>
        <td style="padding:9px 10px">${inv.due_date?fmtDate(inv.due_date):'—'}</td>
        <td style="padding:9px 10px">${esc(inv.employee_name)}</td>
        <td style="padding:9px 10px">${inv.file_url ? inv.file_url.split(',').map((url,idx) => `<a href="${url.trim()}" target="_blank" class="btn btn-outline btn-sm" style="margin:2px;font-size:10px">📄 ${idx+1}</a>`).join('') : '—'}</td>
<td style="padding:9px 10px"><span class="badge ${isPaid?'b-green':'b-amber'}">${isPaid?'✅ Paid':'⏳ Not Paid'}</span></td>
        <td style="padding:9px 10px">
<button class="btn btn-sm ${isPaid?'btn-outline':'btn-gold'}" onclick="toggleInvoiceStatus('${inv.id}','${isPaid?'Not Paid':'Paid'}','${inv.employee_email}','${esc(inv.vendor_name).replace(/'/g,"\\'")}')" style="font-size:10px">${isPaid?'Mark Unpaid':'Mark Paid'}</button>
          <button class="btn btn-sm" onclick="deleteInvoiceAdmin('${inv.id}')" style="background:#fdf0ee;color:var(--red);border-color:var(--red-bg);font-size:10px;margin-left:4px">🗑️</button>
        </td>
      </tr>`;
    }).join('')}
    </tbody>
  </table></div>`;
}

async function toggleInvoiceStatus(id, newStatus, empEmail, vendorName) {
  const payload = { payment_status: newStatus };
  if (newStatus === 'Paid') { payload.paid_date = new Date().toISOString().split('T')[0]; payload.paid_by = currentUser.name; }
  else { payload.paid_date = null; payload.paid_by = null; }
  await sb.from('invoices').update(payload).eq('id', id);
  if (newStatus === 'Paid' && empEmail) {
    await createNotification(empEmail,
      '💰 Invoice Paid',
      `Your invoice from ${vendorName || 'vendor'} has been marked as paid by ${currentUser.name}.`,
      'General', 'invoices'
    );
  }
  showToast('✅ Status updated!','ok');
  loadAllInvoices();
}
async function deleteInvoiceAdmin(id) {
  if (!confirm('Delete this invoice? This cannot be undone.')) return;
  await sb.from('invoices').delete().eq('id', id);
  showToast('✅ Invoice deleted!','ok');
  loadAllInvoices();
}

window._invoiceFiles = [];
function addInvoiceFiles(input) {
  for (const f of input.files) {
    if (!window._invoiceFiles.some(x => x.name === f.name && x.size === f.size)) {
      window._invoiceFiles.push(f);
    }
  }
  input.value = '';
  renderInvoiceFileList();
}
function removeInvoiceFile(idx) {
  window._invoiceFiles.splice(idx, 1);
  renderInvoiceFileList();
}
function renderInvoiceFileList() {
  const el = document.getElementById('inv-preview');
  if (!el) return;
  if (!window._invoiceFiles.length) {
    el.innerHTML = '<div class="upload-zone-text">Click to upload invoice</div><div class="upload-zone-hint">PDF, JPG, PNG — max 5MB</div>';
    return;
  }
  el.innerHTML = window._invoiceFiles.map((f, i) => `
    <div style="display:flex;align-items:center;justify-content:space-between;background:#fff;border:1px solid var(--border);border-radius:8px;padding:6px 12px;margin-bottom:6px" onclick="event.stopPropagation()">
      <span style="font-size:12px;color:var(--navy)">📎 ${f.name} <span style="color:var(--muted)">(${(f.size/1024).toFixed(0)} KB)</span></span>
      <button onclick="event.stopPropagation();removeInvoiceFile(${i})" style="background:none;border:none;color:var(--red);cursor:pointer;font-size:14px">❌</button>
    </div>
`).join('') + '<div class="upload-zone-hint" style="margin-top:4px;font-size:16px">+</div>';
}

async function submitInvoice() {
  const btn = document.querySelector('[onclick="submitInvoice()"]');
  if (btn && btn.disabled) return;
  if (btn) { btn.disabled = true; btn.textContent = 'Submitting...'; }

  const vendor = document.getElementById('inv-vendor').value.trim();
  const number = document.getElementById('inv-number').value.trim();
  const amount = document.getElementById('inv-amount').value;
  const date = document.getElementById('inv-date').value;
  const dueDate = document.getElementById('inv-duedate').value;
  const remarks = document.getElementById('inv-remarks').value.trim();
  const files = window._invoiceFiles;
  const msgEl = document.getElementById('invMsg');

  if (!vendor || !amount || !date) {
    msgEl.textContent='⚠️ Vendor, Amount aur Date required';
    msgEl.style.color='var(--red)';
    if (btn) { btn.disabled = false; btn.textContent = '🧾 Submit Invoice'; }
    return;
  }

  const onedriveLink = document.getElementById('inv-onedrive-link') ? document.getElementById('inv-onedrive-link').value.trim() : '';
  let fileUrls = []; let fileNames = [];
  if (onedriveLink) {
    fileUrls.push(onedriveLink);
    fileNames.push('OneDrive Link');
  }
  if (files && files.length) {
    msgEl.textContent='⏳ Uploading files...'; msgEl.style.color='var(--muted)';
    for (const file of files) {
      if (file.size > 5*1024*1024) {
        msgEl.textContent='❌ Max 5MB per file allowed';
        msgEl.style.color='var(--red)';
        if (btn) { btn.disabled = false; btn.textContent = '🧾 Submit Invoice'; }
        return;
      }
      const path = `invoices/${Date.now()}_${file.name.replace(/[^a-z0-9.]/gi,'_').toLowerCase()}`;
      const { error: uploadErr } = await sb.storage.from('Task-Files').upload(path, file, {upsert: true});
      if (uploadErr) {
        msgEl.textContent='❌ Upload failed: '+uploadErr.message;
        msgEl.style.color='var(--red)';
        if (btn) { btn.disabled = false; btn.textContent = '🧾 Submit Invoice'; }
        return;
      }
      const { data: urlData } = sb.storage.from('Task-Files').getPublicUrl(path);
      fileUrls.push(urlData.publicUrl);
      fileNames.push(file.name);
    }
  }

  const { error } = await sb.from('invoices').insert({
    employee_email: currentUser.email,
    employee_name: currentUser.name,
    vendor_name: vendor,
    invoice_number: number || null,
    amount: parseFloat(amount),
    invoice_date: date,
    due_date: dueDate || null,
    file_url: fileUrls.join(', ') || null,
    file_name: fileNames.join(', ') || null,
    remarks: remarks || null,
    payment_status: 'Not Paid'
  });
  if (error) {
    msgEl.textContent='❌ '+error.message;
    msgEl.style.color='var(--red)';
    if (btn) { btn.disabled = false; btn.textContent = '🧾 Submit Invoice'; }
    return;
  }

msgEl.textContent='✅ Invoice submitted!'; msgEl.style.color='var(--green)';
  await createNotification(CEO_EMAIL,
    `🧾 New Invoice — ${currentUser.name}`,
    `${currentUser.name} submitted an invoice from ${vendor} of ₹${amount}.`,
    'info', 'invoices'
  );
  if ('alisha@sayashvastu.com' !== CEO_EMAIL) {
    await createNotification('alisha@sayashvastu.com',
      `🧾 New Invoice — ${currentUser.name}`,
      `${currentUser.name} submitted an invoice from ${vendor} of ₹${amount}.`,
      'info', 'invoices'
    );
  }
  document.getElementById('inv-vendor').value='';  
  document.getElementById('inv-number').value='';
  document.getElementById('inv-amount').value='';
  document.getElementById('inv-date').value='';
  document.getElementById('inv-duedate').value='';
  document.getElementById('inv-remarks').value='';
  document.getElementById('inv-onedrive-link').value='';
  window._invoiceFiles = [];
  renderInvoiceFileList();
  loadMyInvoices();
  if (isInvoiceFinance()) loadAllInvoices();
  if (btn) { btn.disabled = false; btn.textContent = '🧾 Submit Invoice'; }
}
async function deleteInvoice(id) {
  if (!confirm('Delete this invoice?')) return;
  await sb.from('invoices').delete().eq('id', id);
  showToast('✅ Invoice deleted!','ok');
  loadMyInvoices();
}
// ═══════════════════════════════════════════
//  MOBILE SIDEBAR TOGGLE
// ═══════════════════════════════════════════
function toggleMobileSidebar() {
  const sidebar = document.querySelector('.sidebar');
  sidebar.classList.toggle('open');
}

// Close sidebar when nav item clicked on mobile
document.addEventListener('DOMContentLoaded', function() {
  if (window.innerWidth <= 600) {
    document.getElementById('hamburgerBtn').style.display = 'inline-block';
  }
});

window.addEventListener('resize', function() {
  const btn = document.getElementById('hamburgerBtn');
  if (btn) btn.style.display = window.innerWidth <= 600 ? 'inline-block' : 'none';
  if (window.innerWidth > 600) {
    document.querySelector('.sidebar').classList.remove('open');
  }
});

// Close sidebar on nav click (mobile)
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    if (window.innerWidth <= 600) {
      document.querySelector('.sidebar').classList.remove('open');
    }
  });
});
async function updateWorkType(attId, workType) {
  if (!workType) return;
  const { error } = await sb.from('attendance').update({ work_type: workType }).eq('id', attId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Work type updated!', 'ok');
  loadCeoDashboard();
}
// ═══════════════════════════════════════════
//  COMPLIANCE - MISSING FUNCTIONS
// ═══════════════════════════════════════════
async function resetCompliance(id) {
  if (!confirm('Reset this task back to Pending?')) return;
  const { error } = await sb.from('compliance_tasks').update({
    status: 'Pending',
    done_by_name: null,
    done_at: null,
    remarks: null
  }).eq('id', id);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Task reset to Pending!', 'ok');
  loadCompliance();
}

async function addComplianceTask() {
  const particulars = document.getElementById('comp-add-particulars').value.trim();
  const frequency = document.getElementById('comp-add-frequency').value;
  const lastDate = document.getElementById('comp-add-date').value;
  const assignedTo = document.getElementById('comp-add-person').value.trim();
  const category = document.getElementById('comp-add-category').value;
  const monthYear = document.getElementById('comp-month-filter').value;
  const msgEl = document.getElementById('comp-add-msg');
  if (!particulars || !assignedTo) { msgEl.textContent='⚠️ Fill required fields'; msgEl.style.color='var(--red)'; return; }
const { error } = await sb.from('compliance_tasks').insert({
    particulars, frequency, last_date: lastDate||null,
    assigned_to_name: assignedTo, category,
    month_year: monthYear, status: 'Pending',
    is_master: true
  });
  if (error) { msgEl.textContent='❌ '+error.message; msgEl.style.color='var(--red)'; return; }
  msgEl.textContent='✅ Task added!'; msgEl.style.color='var(--green)';
  showToast('✅ Compliance task added!','ok');
document.getElementById('comp-add-particulars').value='';
  document.getElementById('comp-add-date').value='';
  document.getElementById('comp-add-person').value='';
  loadCompliance();
  setTimeout(()=>msgEl.textContent='',3000);
}
// ═══════════════════════════════════════════
//  WEB PUSH NOTIFICATIONS
// ═══════════════════════════════════════════
const VAPID_PUBLIC_KEY = 'BBvCN_dZeiKoX1wcY7qPnaO4Tk2UQS6V9TzsfCuK3UEGa6ydIYl2HTHRm28EbiwBJvWRRzCidr_I0Wojr9l6Eis';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const arr = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
  return arr;
}

async function subscribeToPush() {
  try {
    if (!currentUser || !('serviceWorker' in navigator) || !('PushManager' in window)) return;
    if (Notification.permission === 'denied') return;
    if (Notification.permission === 'default') {
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') return;
    }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });
    }
    const j = sub.toJSON();
    await sb.from('push_subscriptions').upsert({
      user_email: currentUser.email,
      endpoint: sub.endpoint,
      p256dh: j.keys.p256dh,
      auth: j.keys.auth,
      user_agent: navigator.userAgent
    }, { onConflict: 'endpoint' });
    console.log('✅ Push subscribed:', currentUser.email);
  } catch (e) { console.error('Push subscribe failed:', e); }
}

// ═══════════════════════════════════════════
//  PWA SERVICE WORKER
// ═══════════════════════════════════════════
if ('serviceWorker' in navigator) {
window.addEventListener('load', function() {
    navigator.serviceWorker.register('/sw.js')
      .then(function(reg) {
        console.log('✅ Service Worker registered!', reg.scope);
      })
      .catch(function(err) {
        console.log('❌ Service Worker failed:', err);
      });
  });
}
// ═══════════════════════════════════════════
// CLIENT CRM CONNECTION
// ═══════════════════════════════════════════
const CLIENT_SUPABASE_URL = 'https://cyfqyhrwxtxwbcolbuny.supabase.co';
const CLIENT_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImN5ZnF5aHJ3eHR4d2Jjb2xidW55Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2MzM4NjQsImV4cCI6MjA5NjIwOTg2NH0.vHZwo2QxrnTOIU4gurM7kU9ALeDQfaNatielfUh56aI';
// lock: run auth steps directly. The default browser lock can get stuck after the tab sleeps,
// which made Client CRM queries wait forever until the user signed out and in again.
const sbClient = supabase.createClient(CLIENT_SUPABASE_URL, CLIENT_SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, lock: async (_name, _timeout, fn) => await fn() }
});
// Gives up on a Client CRM call that hangs, so the page can offer Reconnect instead of staying blank
function _crmTimeout(p, ms) {
  return Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('Client CRM did not respond')), ms))]);
}

async function loadClientsList() {
  const el = document.getElementById('view-clientsList');
  el.innerHTML = `
    <div class="page-header">
      <h2>👥 Clients</h2>
      <p>All client details</p>
    </div>
    <div style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap">
      <input type="text" id="empClientSearch" placeholder="🔍 Search clients..." 
        style="padding:8px 14px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;outline:none;width:250px" 
        oninput="filterEmpClients()">
      <select id="empClientStatus" style="padding:8px 14px;border:1.5px solid var(--border);border-radius:8px;font-size:13px;outline:none" onchange="filterEmpClients()">
        <option value="">All Status</option>
        <option>Lead</option><option>Active</option><option>Completed</option><option>Inactive</option>
      </select>
      <button class="btn btn-gold" onclick="openAddClientEmp()">➕ Add Client</button>
    </div>
    <div id="empClientGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px"></div>
  `;
  const { data } = await sbClient.from('clients').select('*').order('created_at', { ascending: false });
  window._empClients = data || [];
  filterEmpClients();
}

function filterEmpClients() {
  const search = document.getElementById('empClientSearch')?.value.toLowerCase() || '';
  const status = document.getElementById('empClientStatus')?.value || '';
  const filtered = (window._empClients || []).filter(c => {
    const matchSearch = !search || c.name?.toLowerCase().includes(search) || c.phone?.includes(search);
    const matchStatus = !status || c.status === status;
    return matchSearch && matchStatus;
  });
  const grid = document.getElementById('empClientGrid');
  if (!grid) return;
  if (!filtered.length) {
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;color:var(--muted);padding:30px">No clients found</div>';
    return;
  }
  const statusColors = { Lead: 'b-amber', Active: 'b-green', Completed: 'b-blue', Inactive: 'b-gray' };
  grid.innerHTML = filtered.map(c => `
    <div style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:16px;cursor:pointer" onclick="openEmpClientDetail('${c.id}')">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
        <div class="av" style="background:var(--navy)">${c.name.charAt(0)}</div>
        <div style="flex:1">
          <div style="font-weight:700;color:var(--navy);font-size:13px">${esc(c.name)}</div>
          <div style="font-size:11px;color:var(--muted)">${esc(c.city||'')}${c.city&&c.state?', ':''}${esc(c.state||'')}</div>
        </div>
        <span class="badge ${statusColors[c.status]||'b-gray'}">${c.status}</span>
      </div>
      <div style="font-size:12px;color:var(--muted);display:flex;flex-direction:column;gap:4px">
        ${c.phone ? `<div style="display:flex;align-items:center;gap:8px">📞 ${esc(c.phone)} 
          <a href="https://wa.me/91${c.phone.replace(/\D/g,'')}" target="_blank" 
            style="background:#25D366;color:#fff;padding:2px 8px;border-radius:4px;font-size:10px;text-decoration:none;font-weight:600">WhatsApp</a>
        </div>` : ''}
        ${c.property_type ? `<div>🏠 ${esc(c.property_type)}</div>` : ''}
        ${c.source ? `<div>📌 ${esc(c.source)}</div>` : ''}
      </div>
    </div>
  `).join('');
}

async function openEmpClientDetail(clientId) {
  const { data: c } = await sbClient.from('clients').select('*').eq('id', clientId).single();
  const { data: projects } = await sbClient.from('projects').select('*').eq('client_id', clientId);
  const { data: payments } = await sbClient.from('payments').select('*').eq('client_id', clientId).order('date', { ascending: false });
  const { data: followups } = await sbClient.from('followups').select('*').eq('client_id', clientId).order('created_at', { ascending: false });
  const { data: visits } = await sbClient.from('site_visits').select('*').eq('client_id', clientId).order('visit_date', { ascending: false });
  if (!c) return;

  const totalPaid = (payments||[]).reduce((s,p) => s+(p.amount||0), 0);
  const totalProject = (projects||[]).reduce((s,p) => s+(p.total_amount||0), 0);
  const pending = totalProject - totalPaid;

  const el = document.getElementById('view-clientsList');
  el.innerHTML = `
    <button class="btn btn-outline btn-sm" onclick="loadClientsList()" style="margin-bottom:16px">← Back to Clients</button>
    <div style="background:linear-gradient(135deg,var(--navy),#1a3a5c);border-radius:14px;padding:20px;margin-bottom:20px;color:#fff">
      <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
        <div class="av" style="background:var(--gold);width:50px;height:50px;font-size:18px;color:var(--navy)">${c.name.charAt(0)}</div>
        <div style="flex:1">
          <div style="font-size:20px;font-weight:800">${esc(c.name)}</div>
          <div style="font-size:13px;color:rgba(255,255,255,0.6);margin-top:4px">
            ${c.phone?`📞 ${esc(c.phone)}`:''}
            ${c.email?` · ✉️ ${esc(c.email)}`:''}
            ${c.city?` · 📍 ${esc(c.city)}, ${esc(c.state)}`:''}
          </div>
          <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">
            <span class="badge b-green">${c.status}</span>
            ${c.property_type?`<span class="badge b-gold">${esc(c.property_type)}</span>`:''}
          </div>
        </div>
        <div style="display:flex;gap:8px">
          ${c.phone?`<a href="https://wa.me/91${c.phone.replace(/\D/g,'')}" target="_blank" style="background:#25D366;color:#fff;padding:8px 14px;border-radius:8px;text-decoration:none;font-size:12px;font-weight:700">💬 WhatsApp</a>`:''}
          <button class="btn btn-outline btn-sm" style="color:#fff;border-color:rgba(255,255,255,0.3)" onclick="openEditClientEmp('${c.id}')">✏️ Edit</button>
        </div>
      </div>
    </div>

    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px">
      <div class="stat-card sc-blue"><div class="stat-icon">📋</div><div class="stat-num">${(projects||[]).length}</div><div class="stat-lbl">Projects</div></div>
      <div class="stat-card sc-green"><div class="stat-icon">💰</div><div class="stat-num">₹${(totalPaid/1000).toFixed(0)}K</div><div class="stat-lbl">Paid</div></div>
      <div class="stat-card sc-red"><div class="stat-icon">⏳</div><div class="stat-num">₹${(pending/1000).toFixed(0)}K</div><div class="stat-lbl">Pending</div></div>
    </div>

    ${(projects||[]).length ? `
    <div class="panel" style="margin-bottom:16px">
      <div class="panel-head"><div class="panel-title">📋 Projects</div><button class="btn btn-gold btn-sm" onclick="openAddProjectEmp('${c.id}')">➕ Add</button></div>
      <div class="panel-body">
        ${projects.map(p => {
          const pct = p.total_amount > 0 ? Math.round((p.paid_amount||0)/p.total_amount*100) : 0;
          return `<div style="padding:10px 0;border-bottom:1px solid #f5f6fa">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div style="font-weight:600;color:var(--navy)">${esc(p.title)}</div>
              <span class="badge ${p.status==='Completed'?'b-green':p.status==='In Progress'?'b-blue':'b-amber'}">${p.status}</span>
            </div>
            <div style="font-size:12px;color:var(--muted);margin-top:4px">Total: ₹${(p.total_amount||0).toLocaleString()} · Paid: ₹${(p.paid_amount||0).toLocaleString()}</div>
            <div class="progress-bar" style="margin-top:6px"><div class="progress-fill" style="width:${pct}%;background:var(--green)"></div></div>
          </div>`;
        }).join('')}
      </div>
    </div>` : `<div class="panel" style="margin-bottom:16px">
      <div class="panel-head"><div class="panel-title">📋 Projects</div><button class="btn btn-gold btn-sm" onclick="openAddProjectEmp('${c.id}')">➕ Add</button></div>
      <div class="panel-body"><div style="text-align:center;color:var(--muted);padding:20px">No projects yet</div></div>
    </div>`}

    ${(visits||[]).length ? `
    <div class="panel" style="margin-bottom:16px">
      <div class="panel-head"><div class="panel-title">🏗️ Site Visits</div><button class="btn btn-gold btn-sm" onclick="openAddVisitEmp('${c.id}')">➕ Add</button></div>
      <div class="panel-body">
        ${visits.map(v => `
          <div style="padding:10px 0;border-bottom:1px solid #f5f6fa">
            <div style="font-weight:600;color:var(--navy)">📅 ${fmtDate(v.visit_date)} · ${esc(v.visited_by||'—')}</div>
${v.location?locLinksHtml(v.location, false):''}
            ${v.discussion?`<div style="font-size:12px;color:var(--muted);margin-top:3px">💬 ${esc(v.discussion.substring(0,80))}...</div>`:''}
          </div>
        `).join('')}
      </div>
    </div>` : `<div class="panel" style="margin-bottom:16px">
      <div class="panel-head"><div class="panel-title">🏗️ Site Visits</div><button class="btn btn-gold btn-sm" onclick="openAddVisitEmp('${c.id}')">➕ Add</button></div>
      <div class="panel-body"><div style="text-align:center;color:var(--muted);padding:20px">No site visits yet</div></div>
    </div>`}

    ${(followups||[]).length ? `
    <div class="panel" style="margin-bottom:16px">
      <div class="panel-head"><div class="panel-title">📞 Follow Ups</div></div>
      <div class="panel-body">
        ${followups.slice(0,5).map(f => `
          <div style="padding:8px 0;border-bottom:1px solid #f5f6fa">
            <div style="font-weight:600;color:var(--navy)">${esc(f.type||'Follow Up')}</div>
            <div style="font-size:12px;color:var(--muted)">${esc(f.notes||'')} · ${fmtDate(f.next_followup)}</div>
          </div>
        `).join('')}
      </div>
    </div>` : ''}

    ${(currentUser.role === 'ceo' || currentUser.email === 'alisha@sayashvastu.com') ? `
    <div class="panel">
      <div class="panel-head"><div class="panel-title">💰 Payments</div></div>
      <div class="panel-body">
        <div style="margin-bottom:12px;font-size:16px;font-weight:700;color:var(--green)">Total Received: ₹${totalPaid.toLocaleString()}</div>
        ${(payments||[]).length ? payments.map(p => `
          <div style="padding:8px 0;border-bottom:1px solid #f5f6fa;display:flex;justify-content:space-between">
            <div>
              <div style="font-weight:700;color:var(--green)">₹${(p.amount||0).toLocaleString()}</div>
              <div style="font-size:11px;color:var(--muted)">${fmtDate(p.date)} · ${esc(p.mode||'')}</div>
            </div>
            <span class="badge b-green">Received</span>
          </div>
        `).join('') : '<div style="text-align:center;color:var(--muted);padding:16px">No payments yet</div>'}
        <div style="margin-top:12px">
          <a href="https://crm.sayashvastu.com" target="_blank" class="btn btn-gold" style="display:block;text-align:center">💰 Full Payment Management → Client CRM</a>
        </div>
      </div>
    </div>` : ''}
  `;
}

function openAddClientEmp() {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="addClientEmpModal">
      <div class="modal">
        <div class="modal-title">➕ Add New Client</div>
        <div class="form-grid cols-2">
          <div class="field"><label>Full Name *</label><input id="ace-name" placeholder="Client name"></div>
          <div class="field"><label>Phone</label><input id="ace-phone" placeholder="Phone number"></div>
          <div class="field"><label>Email</label><input id="ace-email" placeholder="Email address"></div>
          <div class="field"><label>Birthday</label><input type="date" id="ace-birthday"></div>
          <div class="field"><label>State</label><input id="ace-state" placeholder="State"></div>
          <div class="field"><label>City</label><input id="ace-city" placeholder="City"></div>
          <div class="field"><label>Property Type</label>
            <select id="ace-property">
              <option value="">Select</option>
              <option>Residential</option><option>Commercial</option><option>Plot</option><option>Office</option><option>Villa</option><option>Other</option>
            </select>
          </div>
          <div class="field"><label>Source</label>
            <select id="ace-source">
              <option value="">Select</option>
              <option>Google</option><option>Referral</option><option>Walk-in</option><option>Social Media</option><option>Phone</option><option>Other</option>
            </select>
          </div>
          <div class="field"><label>Status</label>
            <select id="ace-status"><option>Lead</option><option>Active</option><option>Completed</option><option>Inactive</option></select>
          </div>
        </div>
        <div class="field" style="margin-top:14px"><label>Notes</label><textarea id="ace-notes" placeholder="Any notes..."></textarea></div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('addClientEmpModal')">Cancel</button>
          <button class="btn btn-gold" onclick="saveClientEmp()">💾 Save Client</button>
        </div>
      </div>
    </div>
  `);
}

async function saveClientEmp() {
  const name = document.getElementById('ace-name').value.trim();
  if (!name) { showToast('⚠️ Name required', 'warn'); return; }
  const { error } = await sbClient.from('clients').insert({
    name,
    phone: document.getElementById('ace-phone').value.trim(),
    email: document.getElementById('ace-email').value.trim(),
    birthday: document.getElementById('ace-birthday').value || null,
    state: document.getElementById('ace-state').value.trim(),
    city: document.getElementById('ace-city').value.trim(),
    property_type: document.getElementById('ace-property').value,
    source: document.getElementById('ace-source').value,
    status: document.getElementById('ace-status').value,
    notes: document.getElementById('ace-notes').value.trim(),
  });
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Client added!', 'ok');
  closeModal('addClientEmpModal');
  loadClientsList();
}

async function openEditClientEmp(clientId) {
  const { data: c } = await sbClient.from('clients').select('*').eq('id', clientId).single();
  if (!c) return;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="editClientEmpModal">
      <div class="modal">
        <div class="modal-title">✏️ Edit Client</div>
        <div class="form-grid cols-2">
          <div class="field"><label>Full Name *</label><input id="ece-name" value="${esc(c.name||'')}"></div>
          <div class="field"><label>Phone</label><input id="ece-phone" value="${esc(c.phone||'')}"></div>
          <div class="field"><label>Email</label><input id="ece-email" value="${esc(c.email||'')}"></div>
          <div class="field"><label>State</label><input id="ece-state" value="${esc(c.state||'')}"></div>
          <div class="field"><label>City</label><input id="ece-city" value="${esc(c.city||'')}"></div>
          <div class="field"><label>Property Type</label>
            <select id="ece-property">
              <option ${c.property_type==='Residential'?'selected':''}>Residential</option>
              <option ${c.property_type==='Commercial'?'selected':''}>Commercial</option>
              <option ${c.property_type==='Plot'?'selected':''}>Plot</option>
              <option ${c.property_type==='Office'?'selected':''}>Office</option>
              <option ${c.property_type==='Villa'?'selected':''}>Villa</option>
              <option ${c.property_type==='Other'?'selected':''}>Other</option>
            </select>
          </div>
          <div class="field"><label>Status</label>
            <select id="ece-status">
              <option ${c.status==='Lead'?'selected':''}>Lead</option>
              <option ${c.status==='Active'?'selected':''}>Active</option>
              <option ${c.status==='Completed'?'selected':''}>Completed</option>
              <option ${c.status==='Inactive'?'selected':''}>Inactive</option>
            </select>
          </div>
        </div>
        <div class="field" style="margin-top:14px"><label>Notes</label><textarea id="ece-notes">${esc(c.notes||'')}</textarea></div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('editClientEmpModal')">Cancel</button>
          <button class="btn btn-gold" onclick="updateClientEmp('${c.id}')">💾 Update</button>
        </div>
      </div>
    </div>
  `);
}

async function updateClientEmp(clientId) {
  const { error } = await sbClient.from('clients').update({
    name: document.getElementById('ece-name').value.trim(),
    phone: document.getElementById('ece-phone').value.trim(),
    email: document.getElementById('ece-email').value.trim(),
    state: document.getElementById('ece-state').value.trim(),
    city: document.getElementById('ece-city').value.trim(),
    property_type: document.getElementById('ece-property').value,
    status: document.getElementById('ece-status').value,
    notes: document.getElementById('ece-notes').value.trim(),
  }).eq('id', clientId);
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Client updated!', 'ok');
  closeModal('editClientEmpModal');
  openEmpClientDetail(clientId);
}

function openAddProjectEmp(clientId) {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="addProjEmpModal">
      <div class="modal">
        <div class="modal-title">📋 Add Project</div>
        <div class="form-grid cols-2">
          <div class="field" style="grid-column:1/-1"><label>Project Title *</label><input id="ape-title" placeholder="Project title"></div>
          <div class="field"><label>Status</label>
            <select id="ape-status"><option>In Progress</option><option>Completed</option><option>On Hold</option></select>
          </div>
          <div class="field"><label>Start Date</label><input type="date" id="ape-start"></div>
          <div class="field"><label>Total Amount (₹)</label><input type="number" id="ape-total" placeholder="0"></div>
          <div class="field"><label>Paid Amount (₹)</label><input type="number" id="ape-paid" placeholder="0"></div>
        </div>
        <div class="field" style="margin-top:14px"><label>Notes</label><textarea id="ape-notes" placeholder="Project notes..."></textarea></div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('addProjEmpModal')">Cancel</button>
          <button class="btn btn-gold" onclick="saveProjEmp('${clientId}')">💾 Save</button>
        </div>
      </div>
    </div>
  `);
}

async function saveProjEmp(clientId) {
  const title = document.getElementById('ape-title').value.trim();
  if (!title) { showToast('⚠️ Title required', 'warn'); return; }
  const { error } = await sbClient.from('projects').insert({
    client_id: clientId, title,
    status: document.getElementById('ape-status').value,
    start_date: document.getElementById('ape-start').value || null,
    total_amount: parseFloat(document.getElementById('ape-total').value) || 0,
    paid_amount: parseFloat(document.getElementById('ape-paid').value) || 0,
    notes: document.getElementById('ape-notes').value.trim(),
  });
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Project added!', 'ok');
  closeModal('addProjEmpModal');
  openEmpClientDetail(clientId);
}

function openAddVisitEmp(clientId) {
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="addVisitEmpModal">
      <div class="modal">
        <div class="modal-title">🏗️ Add Site Visit</div>
        <div class="form-grid cols-2">
          <div class="field"><label>Visit Date</label><input type="date" id="ave-date" value="${new Date().toISOString().split('T')[0]}"></div>
          <div class="field"><label>Visited By</label><input id="ave-by" value="${currentUser.name}"></div>
          <div class="field" style="grid-column:1/-1"><label>Location</label><input id="ave-location" placeholder="Site address"></div>
          <div class="field" style="grid-column:1/-1"><label>Discussion</label><textarea id="ave-discussion" placeholder="What was discussed..."></textarea></div>
          <div class="field" style="grid-column:1/-1"><label>Vastu Suggestions</label><textarea id="ave-suggestions" placeholder="Suggestions given..."></textarea></div>
          <div class="field" style="grid-column:1/-1"><label>Next Steps</label><textarea id="ave-nextsteps" placeholder="What needs to be done next..."></textarea></div>
        </div>
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('addVisitEmpModal')">Cancel</button>
          <button class="btn btn-gold" onclick="saveVisitEmp('${clientId}')">💾 Save Visit</button>
        </div>
      </div>
    </div>
  `);
}

async function saveVisitEmp(clientId) {
  const { error } = await sbClient.from('site_visits').insert({
    client_id: clientId,
    visit_date: document.getElementById('ave-date').value || null,
    visited_by: document.getElementById('ave-by').value.trim(),
    location: document.getElementById('ave-location').value.trim(),
    discussion: document.getElementById('ave-discussion').value.trim(),
    suggestions: document.getElementById('ave-suggestions').value.trim(),
    next_steps: document.getElementById('ave-nextsteps').value.trim(),
  });
  if (error) { showToast('❌ ' + error.message, 'err'); return; }
  showToast('✅ Site visit saved!', 'ok');
  closeModal('addVisitEmpModal');
  openEmpClientDetail(clientId);
}
async function loadClientProjectsAll() {
  const el = document.getElementById('view-clientProjects');
  el.innerHTML = `
    <div class="page-header"><h2>📋 All Projects</h2><p>Select a client to view projects</p></div>
    <div id="clientProjectsList"></div>
  `;

  // Load all clients
  const { data: clients } = await sbClient.from('clients').select('*').order('name');
  
  if (!clients?.length) {
    document.getElementById('clientProjectsList').innerHTML = '<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-title">No clients found</div></div>';
    return;
  }

  const statusColors = { Lead: 'b-amber', Active: 'b-green', Completed: 'b-blue', Inactive: 'b-gray' };

  document.getElementById('clientProjectsList').innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:14px">
      ${clients.map(c => `
        <div onclick="openClientProjects('${c.id}','${esc(c.name)}')" 
          style="background:#fff;border:1px solid var(--border);border-radius:12px;padding:18px;cursor:pointer;transition:all 0.15s;border-left:4px solid var(--gold)"
          onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 8px 24px rgba(0,0,0,0.08)'"
          onmouseout="this.style.transform='';this.style.boxShadow=''">
          <div style="display:flex;align-items:center;gap:12px">
            <div class="av" style="background:var(--navy);width:40px;height:40px;font-size:14px">${esc(c.name).charAt(0).toUpperCase()}</div>
            <div style="flex:1">
              <div style="font-size:14px;font-weight:700;color:var(--navy)">${esc(c.name)}</div>
              <div style="font-size:11px;color:var(--muted);margin-top:3px">${esc(c.city||'')}${c.city&&c.state?', ':''}${esc(c.state||'')}</div>
            </div>
            <span class="badge ${statusColors[c.status]||'b-gray'}" style="font-size:10px">${c.status||'—'}</span>
          </div>
          <div style="margin-top:12px;font-size:11px;color:var(--muted);display:flex;align-items:center;gap:6px">
            <span>📋 Click to view projects →</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

async function openClientProjects(clientId, clientName) {
  const el = document.getElementById('view-clientProjects');
  el.innerHTML = `
    <button class="btn btn-outline btn-sm" onclick="loadClientProjectsAll()" style="margin-bottom:16px">← Back to Clients</button>
    <div class="page-header">
      <h2>📋 ${esc(clientName)}</h2>
      <p>All projects for this client</p>
    </div>
    <div style="display:flex;justify-content:flex-end;margin-bottom:16px">
      <button class="btn btn-gold" onclick="openAddProjectEmp('${clientId}')">➕ Add Project</button>
    </div>
    <div id="clientSubProjectsList">
      <div style="text-align:center;color:var(--muted);padding:30px">Loading...</div>
    </div>
  `;

  const { data: projects } = await sbClient.from('projects').select('*').eq('client_id', clientId).order('created_at', { ascending: false });

  if (!projects?.length) {
    document.getElementById('clientSubProjectsList').innerHTML = '<div class="empty-state"><div class="empty-icon">📋</div><div class="empty-title">No projects yet</div><p>Add a project to get started</p></div>';
    return;
  }

  const statusColors = { 'In Progress': 'b-blue', 'Completed': 'b-green', 'On Hold': 'b-amber', 'Not Started': 'b-gray' };

  document.getElementById('clientSubProjectsList').innerHTML = projects.map(p => {
    const pct = p.total_amount > 0 ? Math.round((p.paid_amount||0)/p.total_amount*100) : 0;
    const pending = (p.total_amount||0) - (p.paid_amount||0);
    return `
      <div class="panel" style="margin-bottom:14px;border-left:4px solid var(--blue);cursor:pointer"
        onclick="openSubProjectDetail('${p.id}','${esc(p.title)}','${clientId}','${esc(clientName)}')">
        <div class="panel-head">
          <div>
            <div style="font-size:15px;font-weight:700;color:var(--navy)">${esc(p.title)}</div>
            ${p.description?`<div style="font-size:12px;color:var(--muted);margin-top:3px">${esc(p.description)}</div>`:''}
          </div>
          <span class="badge ${statusColors[p.status]||'b-gray'}">${p.status||'—'}</span>
        </div>
        <div class="panel-body">
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:10px">
            <div style="text-align:center;padding:10px;background:var(--bg);border-radius:8px">
              <div style="font-size:16px;font-weight:800;color:var(--navy)">₹${((p.total_amount||0)/1000).toFixed(0)}K</div>
              <div style="font-size:10px;color:var(--muted);margin-top:3px">Total</div>
            </div>
            <div style="text-align:center;padding:10px;background:var(--green-bg);border-radius:8px">
              <div style="font-size:16px;font-weight:800;color:var(--green)">₹${((p.paid_amount||0)/1000).toFixed(0)}K</div>
              <div style="font-size:10px;color:var(--muted);margin-top:3px">Paid</div>
            </div>
            <div style="text-align:center;padding:10px;background:var(--red-bg);border-radius:8px">
              <div style="font-size:16px;font-weight:800;color:var(--red)">₹${(pending/1000).toFixed(0)}K</div>
              <div style="font-size:10px;color:var(--muted);margin-top:3px">Pending</div>
            </div>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%;background:var(--green)"></div></div>
          <div style="font-size:11px;color:var(--muted);margin-top:4px">${pct}% complete · Click to view details →</div>
        </div>
      </div>
    `;
  }).join('');
}

async function openSubProjectDetail(projectId, projectName, clientId, clientName) {
  const el = document.getElementById('view-clientProjects');
  el.innerHTML = `
    <button class="btn btn-outline btn-sm" onclick="openClientProjects('${clientId}','${esc(clientName)}')" style="margin-bottom:16px">← Back to ${esc(clientName)}</button>
    <div class="page-header">
      <h2>📋 ${esc(projectName)}</h2>
      <p>${esc(clientName)}</p>
    </div>
    <div id="subProjectDetailContent">
      <div style="text-align:center;color:var(--muted);padding:30px">Loading...</div>
    </div>
  `;

  const [{ data: project }, { data: visits }, { data: payments }, { data: followups }] = await Promise.all([
    sbClient.from('projects').select('*').eq('id', projectId).single(),
    sbClient.from('site_visits').select('*').eq('client_id', clientId).order('visit_date', { ascending: false }),
    sbClient.from('payments').select('*').eq('client_id', clientId).order('date', { ascending: false }),
    sbClient.from('followups').select('*').eq('client_id', clientId).order('created_at', { ascending: false })
  ]);

  const totalPaid = (payments||[]).reduce((s,p) => s+(p.amount||0), 0);
  const totalAmt = project?.total_amount || 0;
  const pct = totalAmt > 0 ? Math.round((totalPaid/totalAmt)*100) : 0;

  document.getElementById('subProjectDetailContent').innerHTML = `
    <!-- Stats -->
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:20px">
      <div class="stat-card sc-blue"><div class="stat-icon">🏗️</div><div class="stat-num">${(visits||[]).length}</div><div class="stat-lbl">Site Visits</div></div>
      <div class="stat-card sc-green"><div class="stat-icon">💰</div><div class="stat-num">₹${(totalPaid/1000).toFixed(0)}K</div><div class="stat-lbl">Paid</div></div>
      <div class="stat-card sc-red"><div class="stat-icon">⏳</div><div class="stat-num">₹${((totalAmt-totalPaid)/1000).toFixed(0)}K</div><div class="stat-lbl">Pending</div></div>
      <div class="stat-card sc-gold"><div class="stat-icon">📊</div><div class="stat-num">${pct}%</div><div class="stat-lbl">Complete</div></div>
    </div>

    <!-- Site Visits -->
    <div class="panel" style="margin-bottom:16px">
      <div class="panel-head">
        <div class="panel-title">🏗️ Site Visits</div>
        <button class="btn btn-gold btn-sm" onclick="openAddVisitEmp('${clientId}')">➕ Add Visit</button>
      </div>
      <div class="panel-body">
        ${(visits||[]).length ? visits.map(v => `
          <div style="padding:10px 0;border-bottom:1px solid #f5f6fa">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <div style="font-weight:600;color:var(--navy)">📅 ${fmtDate(v.visit_date)}</div>
              <span class="badge b-blue">${esc(v.visited_by||'—')}</span>
            </div>
${v.location?`<div style="margin-top:3px">${locLinksHtml(v.location, false)}</div>`:''}
            ${v.discussion?`<div style="font-size:12px;color:var(--muted);margin-top:3px">💬 ${esc(v.discussion.substring(0,80))}...</div>`:''}
            ${v.suggestions?`<div style="font-size:12px;color:var(--muted);margin-top:3px">✨ ${esc(v.suggestions.substring(0,80))}...</div>`:''}
          </div>
        `).join('') : '<div style="text-align:center;color:var(--muted);padding:20px">No site visits yet</div>'}
      </div>
    </div>

    <!-- Payments -->
    ${(currentUser.role === 'ceo' || currentUser.email === 'alisha@sayashvastu.com') ? `
    <div class="panel" style="margin-bottom:16px">
      <div class="panel-head">
        <div class="panel-title">💰 Payments</div>
        <a href="https://crm.sayashvastu.com" target="_blank" class="btn btn-gold btn-sm">Full View →</a>
      </div>
      <div class="panel-body">
        ${(payments||[]).length ? `
          <div class="progress-bar" style="margin-bottom:12px"><div class="progress-fill" style="width:${pct}%;background:var(--green)"></div></div>
          ${payments.map(p => `
            <div style="padding:8px 0;border-bottom:1px solid #f5f6fa;display:flex;justify-content:space-between">
              <div>
                <div style="font-weight:700;color:var(--green)">₹${(p.amount||0).toLocaleString()}</div>
                <div style="font-size:11px;color:var(--muted)">${fmtDate(p.date)} · ${esc(p.mode||'')}</div>
              </div>
              <span class="badge b-green">Received</span>
            </div>
          `).join('')}
        ` : '<div style="text-align:center;color:var(--muted);padding:16px">No payments yet</div>'}
      </div>
    </div>` : ''}

    <!-- Follow Ups -->
    <div class="panel">
      <div class="panel-head"><div class="panel-title">📞 Follow Ups</div></div>
      <div class="panel-body">
        ${(followups||[]).length ? followups.slice(0,5).map(f => `
          <div style="padding:8px 0;border-bottom:1px solid #f5f6fa">
            <div style="font-weight:600;color:var(--navy)">${esc(f.type||'Follow Up')}</div>
            <div style="font-size:12px;color:var(--muted)">${esc(f.notes||'')} · ${fmtDate(f.next_followup)}</div>
          </div>
        `).join('') : '<div style="text-align:center;color:var(--muted);padding:16px">No follow ups yet</div>'}
      </div>
    </div>
  `;
}
// ═══════════════════════════════════════════
// AUTO REFRESH SYSTEM
// ═══════════════════════════════════════════
let autoRefreshInterval = null;

function startAutoRefresh() {
  if (autoRefreshInterval) clearInterval(autoRefreshInterval);
  autoRefreshInterval = setInterval(async () => {
    if (!currentUser || !localStorage.getItem('sv_user')) {
      clearInterval(autoRefreshInterval);
      return;
    }
    if (!currentUser) currentUser = JSON.parse(localStorage.getItem('sv_user'));
    const activeView = document.querySelector('.view.active');
    if (!activeView) return;
    const viewId = activeView.id.replace('view-', '');
    try {
      if (viewId === 'home') {
        if (currentUser.role === 'ceo') await loadCeoDashboard();
        else await loadEmpDashboard();
      }
      if (viewId === 'tasks') await loadMyTasks();
      if (viewId === 'allTasks') await loadAllTasks();
      if (viewId === 'attendance') await loadAttendance();
      if (viewId === 'leaves') await loadLeaves();
      if (viewId === 'notices') await loadNotices();
      if (viewId === 'leaveApprove') await loadLeaveApprovals();
      if (viewId === 'clientsList') await loadClientsList();
      if (viewId === 'clientProjects') await loadClientProjectsAll();
      // clientVisits: auto-refresh disabled to preserve scroll position
    } catch(e) {
      console.log('Auto refresh error:', e);
    }
  }, 30000);
}

// Tab visibility change — jab user wapas aaye
document.addEventListener('visibilitychange', async function() {
if (document.visibilityState === 'visible') {
    if (!currentUser) currentUser = JSON.parse(localStorage.getItem('sv_user'));
    if (!currentUser) return;
  console.log('Tab active — refreshing data...');
    const activeView = document.querySelector('.view.active');
    if (!activeView) return;
    const viewId = activeView.id.replace('view-', '');
    try {
if (viewId === 'home') {
  if (currentUser.role === 'ceo') await loadCeoDashboard();
  else await loadEmpDashboard();
}
      if (viewId === 'tasks') await loadMyTasks();
      if (viewId === 'allTasks') await loadAllTasks();
      if (viewId === 'clientsList') await loadClientsList();
    } catch(e) {}
  }
});

// Network wapas aane par refresh
window.addEventListener('online', async function() {
 if (currentUser) {
    showToast('🌐 Connection restored!', 'ok');
    const activeView = document.querySelector('.view.active');
    if (!activeView) return;
    const viewId = activeView.id.replace('view-', '');
    if (viewId === 'home') {
      if (currentUser.role === 'ceo') await loadCeoDashboard();
      else await loadEmpDashboard();
    }
  }
});
// ═══════════════════════════════════════════
//  AUDIT REPORTS (Vastu Audit Form submissions)
// ═══════════════════════════════════════════
let _auditsAll = null;

async function loadAuditReports() {
  const el = document.getElementById('view-auditReports');
  el.innerHTML = `
<div class="page-header" style="display:flex;justify-content:space-between;align-items:flex-start"><div><h2>🕉 Audit Reports</h2><p>Vastu audit form submissions — site inspection reports</p></div><button class="btn btn-sm btn-outline" style="color:#8a6d2f;border-color:#e0d0a8" onclick="openTemplateManager()">＋ Add Template</button></div>
    <div class="panel" style="margin-bottom:14px">
      <div class="panel-body" style="display:flex;gap:12px;align-items:end;flex-wrap:wrap">
        <div class="field" style="flex:2;min-width:200px"><label>Search Client / Property / Inspector</label>
          <input id="ar-search" placeholder="e.g. Signature, Narela, Rajendra..." oninput="filterAudits()">
        </div>
        <div class="field" style="flex:1;min-width:160px"><label>Verdict</label>
          <select id="ar-verdict" onchange="filterAudits()">
            <option value="">All Verdicts</option>
            <option value="Suitable">✅ Suitable</option>
            <option value="Conditional">⚠️ Conditional</option>
            <option value="Major Issues">🔶 Major Issues</option>
            <option value="Not Recommended">🚫 Not Recommended</option>
          </select>
        </div>
        <div id="ar-count" style="font-size:12px;color:var(--muted);padding-bottom:10px;white-space:nowrap"></div>
      </div>
    </div>
    <div id="ar-results"><div style="text-align:center;padding:30px;color:var(--muted)">⏳ Loading audits...</div></div>
  `;
  const { data, error } = await sb.from('vastu_audits').select('*').order('created_at', { ascending: false });
  if (error) { document.getElementById('ar-results').innerHTML = '<div style="text-align:center;padding:30px;color:var(--red)">❌ ' + error.message + '</div>'; return; }
  _auditsAll = data || [];
  filterAudits();
}

function filterAudits() {
  const q = (document.getElementById('ar-search')?.value || '').trim().toLowerCase();
  const vd = document.getElementById('ar-verdict')?.value || '';
  let rows = _auditsAll || [];
  if (vd) rows = rows.filter(r => (r.verdict || '').includes(vd));
  if (q) rows = rows.filter(r =>
    (r.client_name || '').toLowerCase().includes(q) ||
    (r.property_name || '').toLowerCase().includes(q) ||
    (r.property_city || '').toLowerCase().includes(q) ||
    (r.inspector_name || '').toLowerCase().includes(q) ||
    (r.ref_id || '').toLowerCase().includes(q)
  );
  document.getElementById('ar-count').textContent = rows.length + ' report' + (rows.length !== 1 ? 's' : '');
  const resEl = document.getElementById('ar-results');
  if (!rows.length) { resEl.innerHTML = '<div class="panel"><div class="panel-body" style="text-align:center;color:var(--muted);padding:30px">No audit reports found</div></div>'; return; }

  resEl.innerHTML = `
    <div class="panel"><div class="panel-body" style="padding:0;overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:12px">
        <thead><tr style="background:#f8f9fc;border-bottom:1px solid var(--border)">
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;white-space:nowrap">Date</th>
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">Ref</th>
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">Client</th>
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">Property</th>
          <th style="padding:10px 14px;text-align:center;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">SVR Score</th>
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">Verdict</th>
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">Inspector</th>
          <th style="padding:10px 14px;text-align:left;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase">Action</th>
        </tr></thead>
        <tbody>
          ${rows.map(r => {
            const scoreCl = r.svr_score >= 80 ? 'var(--green)' : r.svr_score >= 55 ? 'var(--amber)' : 'var(--red)';
            const vBadge = (r.verdict||'').includes('Suitable') ? 'b-green' : (r.verdict||'').includes('Not Rec') ? 'b-red' : 'b-amber';
            return `
            <tr style="border-bottom:1px solid #f5f6fa" onmouseover="this.style.background='#f8f9fc'" onmouseout="this.style.background=''">
              <td style="padding:9px 14px;white-space:nowrap">${fmtDate(r.audit_date)}</td>
              <td style="padding:9px 14px;font-size:11px;color:var(--muted)">${esc(r.ref_id)||'-'}</td>
              <td style="padding:9px 14px;font-weight:600;color:var(--navy)">${esc(r.client_name)||'-'}</td>
              <td style="padding:9px 14px">${esc(r.property_name)||'-'}<div style="font-size:10px;color:var(--muted)">${esc(r.property_city)||''}</div></td>
              <td style="padding:9px 14px;text-align:center;font-weight:800;color:${scoreCl}">${r.svr_score ?? '-'}</td>
              <td style="padding:9px 14px"><span class="badge ${vBadge}" style="font-size:10px">${esc((r.verdict||'-').split(' — ')[0])}</span></td>
              <td style="padding:9px 14px;font-size:11px">${esc(r.inspector_name)||'-'}</td>
<td style="padding:9px 14px;white-space:nowrap"><button class="btn btn-sm btn-outline" onclick="viewAuditReport('${r.id}')">👁 View</button> <button class="btn btn-sm btn-outline" style="color:#1E6B40;border-color:#bfe0cd" onclick="openAuditGallery('${r.id}')">📷 Photos</button> <button class="btn btn-sm btn-outline" style="color:#8a6d2f;border-color:#e0d0a8" onclick="openPptPicker('${r.id}')">📊 PPT</button> <button class="btn btn-sm btn-outline" style="color:#185FA5;border-color:#bcd6ef" onclick="generateAuditPDF('${r.id}')">📄 PDF</button> <button class="btn btn-sm btn-outline" style="color:var(--red);border-color:#f3c9c9" onclick="deleteAuditReport('${r.id}')">🗑</button></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div></div>
  `;
}
async function downloadPhoto(url, name) {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const ext = (url.split('.').pop() || 'jpg').split('?')[0];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (name || 'photo').replace(/[^a-zA-Z0-9-_ ]/g, '') + '.' + ext;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  } catch (e) {
    window.open(url, '_blank');
  }
}

async function downloadAllPhotos(id) {
  const { data: r } = await sb.from('vastu_audits').select('*').eq('id', id).single();
  if (!r) return;
  const photos = (r.form_data || {}).pointer_photos || {};
  const site = (r.property_name || r.client_name || 'site').replace(/[^a-zA-Z0-9-_ ]/g, '');
  let n = 0;
  for (const k of Object.keys(photos)) {
    const arr = Array.isArray(photos[k]) ? photos[k].filter(Boolean) : [];
    for (let i = 0; i < arr.length; i++) {
      await downloadPhoto(arr[i], `${site}-${k}-${i + 1}`);
      n++;
      await new Promise(res => setTimeout(res, 350));
    }
  }
  showToast(`⬇ ${n} photo${n === 1 ? '' : 's'} downloaded`, 'ok');
}
async function openAuditGallery(id) {
  const { data: r, error } = await sb.from('vastu_audits').select('*').eq('id', id).single();
  if (error || !r) { showToast('❌ Audit not found', 'err'); return; }

  const fd = r.form_data || {};
  const photos = fd.pointer_photos || {};
  const notes  = fd.pointer_notes  || {};

  const blocks = [];
  Object.keys(photos).forEach(k => {
    const arr = Array.isArray(photos[k]) ? photos[k].filter(Boolean) : [];
    if (arr.length) blocks.push({ key: k, urls: arr, note: notes[k] || '' });
  });
  const totalPhotos = blocks.reduce((a, b) => a + b.urls.length, 0);

  const pretty = k => k.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="auditGalleryModal">
      <div class="modal" style="max-width:900px">
        <div class="modal-title">📷 Site Photos</div>
        <div style="font-size:12px;color:var(--muted);margin-bottom:14px">
          ${esc(r.client_name) || '-'} &nbsp;·&nbsp; ${esc(r.property_name) || '-'}
          &nbsp;·&nbsp; ${r.visit_date ? fmtDate(r.visit_date) : ''}
          &nbsp;·&nbsp; <b>${totalPhotos}</b> photo${totalPhotos === 1 ? '' : 's'}
          ${totalPhotos ? `<button class="btn btn-sm btn-outline" style="margin-left:10px;font-size:11px" onclick="downloadAllPhotos('${id}')">⬇ Download all</button>` : ''}
        </div>
        ${totalPhotos === 0 ? `
          <div style="text-align:center;padding:40px;color:var(--muted)">
            <div style="font-size:34px;margin-bottom:8px">📷</div>
            No photos were uploaded for this visit
          </div>` : blocks.map(b => `
          <div style="margin-bottom:18px">
            <div style="font-size:12.5px;font-weight:700;color:var(--navy);margin-bottom:2px">${esc(pretty(b.key))}</div>
            ${b.note ? `<div style="font-size:11px;color:var(--muted);margin-bottom:7px">${esc(b.note)}</div>` : '<div style="margin-bottom:7px"></div>'}
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">
              ${b.urls.map((u, ui) => `
                <div style="position:relative;border:1px solid var(--border);border-radius:8px;overflow:hidden">
                  <a href="${u}" target="_blank" title="Open full size">
                    <img src="${u}" loading="lazy" style="width:100%;height:118px;object-fit:cover;display:block">
                  </a>
                  <button onclick="downloadPhoto('${u}','${esc(pretty(b.key))}-${ui + 1}')" title="Download"
                    style="position:absolute;top:6px;right:6px;background:rgba(0,0,0,.62);color:#fff;border:none;border-radius:6px;width:26px;height:26px;font-size:13px;cursor:pointer;line-height:1;display:flex;align-items:center;justify-content:center">⬇</button>
                </div>`).join('')}
            </div>
          </div>`).join('')}
        <div class="modal-actions">
          <button class="btn btn-outline" onclick="closeModal('auditGalleryModal')">Close</button>
        </div>
      </div>
    </div>
  `);
}
function viewAuditReport(id) {
  const r = (_auditsAll || []).find(x => x.id === id);
  if (!r) return;
  const fd = r.form_data || {};
  const sec = (title, obj) => {
    if (!obj) return '';
    const rows = Object.entries(obj)
      .filter(([k, v]) => v && typeof v !== 'object')
      .map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:10px;padding:4px 0;border-bottom:1px dashed #eee;font-size:12px"><span style="color:var(--muted)">${esc(k.replace(/_/g,' '))}</span><span style="font-weight:600;text-align:right">${esc(String(v))}</span></div>`)
      .join('');
    if (!rows) return '';
    return `<div style="margin-bottom:16px"><div style="font-size:11px;font-weight:700;color:var(--gold);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:6px">${title}</div>${rows}</div>`;
  };
  const scoreCl = r.svr_score >= 80 ? 'var(--green)' : r.svr_score >= 55 ? 'var(--amber)' : 'var(--red)';
  document.body.insertAdjacentHTML('beforeend', `
    <div class="modal-overlay open" id="auditViewModal">
      <div class="modal" style="width:700px;max-width:95vw;max-height:90vh;overflow-y:auto">
        <div class="modal-title" style="display:flex;justify-content:space-between;align-items:center">
          <span>🕉 ${esc(r.client_name)||'-'} — ${esc(r.property_name)||'-'}</span>
          <span style="font-size:22px;font-weight:800;color:${scoreCl}">${r.svr_score ?? '-'}<span style="font-size:11px;color:var(--muted)">/100</span></span>
        </div>
        <div style="font-size:11px;color:var(--muted);margin-bottom:14px">Ref: ${esc(r.ref_id)} · ${fmtDate(r.audit_date)} · Inspector: ${esc(r.inspector_name)||'-'}</div>
        <div style="padding:10px 14px;border-radius:8px;margin-bottom:16px;font-weight:700;font-size:13px;text-align:center;background:${(r.verdict||'').includes('Suitable')?'var(--green-bg)':(r.verdict||'').includes('Not Rec')?'var(--red-bg)':'var(--amber-bg)'};color:${(r.verdict||'').includes('Suitable')?'var(--green)':(r.verdict||'').includes('Not Rec')?'var(--red)':'var(--amber)'}">${esc(r.verdict)||'No verdict'}</div>
        ${sec('Client Details', fd.client)}
        ${sec('Property', fd.property)}
        ${sec('Site Facing', fd.facing)}
        ${sec('Building & Setbacks', fd.building)}
        ${sec('Cores — Stairs, Lifts, Toilets', fd.cores)}
        ${sec('Utilities', fd.utilities)}
        ${sec('Entry & Parking', fd.access)}
        ${sec('Surroundings', fd.surroundings)}
        ${r.key_positives ? `<div style="margin-bottom:12px"><div style="font-size:11px;font-weight:700;color:var(--green);margin-bottom:4px">✅ KEY POSITIVES</div><div style="font-size:12.5px;white-space:pre-wrap">${esc(r.key_positives)}</div></div>` : ''}
        ${r.key_issues ? `<div style="margin-bottom:12px"><div style="font-size:11px;font-weight:700;color:var(--amber);margin-bottom:4px">⚠️ KEY ISSUES</div><div style="font-size:12.5px;white-space:pre-wrap">${esc(r.key_issues)}</div></div>` : ''}
        ${r.critical_issues ? `<div style="margin-bottom:12px"><div style="font-size:11px;font-weight:700;color:var(--red);margin-bottom:4px">🚨 CRITICAL</div><div style="font-size:12.5px;white-space:pre-wrap">${esc(r.critical_issues)}</div></div>` : ''}
        ${r.overall_remarks ? `<div style="margin-bottom:12px"><div style="font-size:11px;font-weight:700;color:var(--navy);margin-bottom:4px">📝 OVERALL REMARKS</div><div style="font-size:12.5px;white-space:pre-wrap">${esc(r.overall_remarks)}</div></div>` : ''}
        <div class="modal-actions">
        <button class="btn btn-primary" onclick="printAuditReport('${r.id}')">📄 Download PDF</button>
          <button class="btn btn-outline" onclick="document.getElementById('auditViewModal').remove()">Close</button>
        </div>
      </div>
    </div>
  `);
}
async function deleteAuditReport(id) {
  const r = (_auditsAll || []).find(x => x.id === id);
  if (!r) return;
  const label = (r.client_name || r.property_name || r.ref_id || 'this report');
  if (!confirm('Delete audit report "' + label + '"?\n\nThis will be permanently deleted.')) return;
  const { error } = await sb.from('vastu_audits').delete().eq('id', id);
  if (error) { showToast('❌ Delete failed: ' + error.message, 'err'); return; }
  _auditsAll = (_auditsAll || []).filter(x => x.id !== id);
  filterAudits();
  showToast('✅ Report deleted', 'ok');
}
function printAuditReport(id) {
  const r = (_auditsAll || []).find(x => x.id === id);
  if (!r) return;
  const fd = r.form_data || {};
  const e2 = s => String(s ?? '').replace(/</g, '&lt;');
  const cap = k => k.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const secTbl = (title, obj) => {
    if (!obj) return '';
    const rows = Object.entries(obj)
      .filter(([k, v]) => v && typeof v !== 'object')
      .map(([k, v]) => `<tr><td class="k">${e2(cap(k))}</td><td class="v">${e2(v)}</td></tr>`)
      .join('');
    return rows ? `<div class="sec"><div class="sec-t">${title}</div><table>${rows}</table></div>` : '';
  };
  const sc = r.svr_score;
  const scCl = sc >= 80 ? '#1e9e5a' : sc >= 55 ? '#d98a00' : '#d64545';
  const scTxt = sc == null ? '' : sc >= 80 ? 'Strong Vastu Compliance' : sc >= 55 ? 'Moderate — Rectifications Needed' : 'Weak Vastu Compliance';
  const vd = r.verdict || 'No verdict recorded';
  const vdCl = vd.includes('Suitable') ? '#1e9e5a' : vd.includes('Not Rec') ? '#d64545' : '#d98a00';
  const vdBg = vd.includes('Suitable') ? '#e8f7ef' : vd.includes('Not Rec') ? '#fdeaea' : '#fdf3e3';
  const note = (t, cl, v) => v ? `<div class="sec"><div class="sec-t" style="color:${cl}">${t}</div><div class="txt">${e2(v)}</div></div>` : '';

  const w = window.open('', '_blank');
  w.document.write(`<!DOCTYPE html><html><head><title>Vastu Audit — ${e2(r.ref_id || '')}</title>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,500&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
  <style>
    @page{margin:14mm}
    *{box-sizing:border-box}
    body{font-family:Manrope,'Segoe UI',Arial,sans-serif;color:#1a2340;max-width:760px;margin:auto;padding:10px;font-size:12px}
    .hdr{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #c9a227;padding-bottom:12px;margin-bottom:6px}
    .brand{font-size:22px;font-weight:800;color:#1a2340;letter-spacing:0.5px}
    .brand span{color:#c9a227}
    .sub{font-size:10px;color:#8a90a3;letter-spacing:2px;text-transform:uppercase;margin-top:2px}
    .lotus{font-size:34px;color:#e07b39}
    .rpt-title{background:#1a2340;color:#fff;padding:8px 14px;font-size:13px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin:14px 0}
    .meta{display:flex;justify-content:space-between;font-size:11px;color:#555;margin-bottom:14px}
    .score-box{text-align:center;border:2px solid ${scCl};border-radius:12px;padding:14px;margin:14px 0}
    .score-num{font-size:42px;font-weight:800;color:${scCl};line-height:1}
    .score-lbl{font-size:12px;font-weight:700;color:${scCl};margin-top:4px}
    .sec{margin-bottom:14px;page-break-inside:avoid}
    .sec-t{font-size:11px;font-weight:800;color:#c9a227;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #eee;padding-bottom:4px;margin-bottom:6px}
    table{width:100%;border-collapse:collapse}
    td{padding:4px 6px;border-bottom:1px dashed #eee;vertical-align:top}
    td.k{color:#8a90a3;width:42%}
    td.v{font-weight:600}
    .verdict{background:${vdBg};color:${vdCl};font-weight:800;text-align:center;padding:12px;border-radius:10px;font-size:14px;margin:16px 0}
    .txt{white-space:pre-wrap;font-size:12px}
    .ftr{border-top:2px solid #c9a227;margin-top:20px;padding-top:8px;font-size:10px;color:#8a90a3;text-align:center}
  </style></head><body>
  <div class="hdr">
    <div>
      <div class="brand">Sayash <span>Vastu</span></div>
      <div class="sub">Built-Up Property Vastu Audit</div>
    </div>
    <div class="lotus">🕉</div>
  </div>
  <div class="rpt-title">Site Inspection Report</div>
  <div class="meta">
    <span><b>Ref:</b> ${e2(r.ref_id) || '—'}</span>
    <span><b>Date:</b> ${fmtDate(r.audit_date)}</span>
    <span><b>Inspector:</b> ${e2(r.inspector_name) || '—'}</span>
  </div>
  ${sc != null ? `<div class="score-box"><div style="font-size:11px;color:#8a90a3;letter-spacing:1px">🕉 SVR™ INSTANT VASTU SCORE</div><div class="score-num">${sc}<span style="font-size:16px;color:#8a90a3">/100</span></div><div class="score-lbl">${scTxt}</div></div>` : ''}
  ${secTbl('Client Details', fd.client)}
  ${secTbl('Property Details', fd.property)}
  ${secTbl('Site Facing & Land', fd.facing)}
  ${secTbl('Building Shape & Setbacks', fd.building)}
  ${secTbl('Cores — Stairs, Lifts, Toilets', fd.cores)}
  ${secTbl('Utilities', fd.utilities)}
  ${secTbl('Ramp, Entry & Parking', fd.access)}
  ${secTbl('Site Surroundings', fd.surroundings)}
  ${note('✅ Key Positives', '#1e9e5a', r.key_positives)}
  ${note('⚠️ Key Issues', '#d98a00', r.key_issues)}
  ${note('🚨 Critical Issues', '#d64545', r.critical_issues)}
  ${note('📝 Overall Remarks', '#1a2340', r.overall_remarks)}
  <div class="verdict">Final Recommendation: ${e2(vd)}</div>
  <div class="ftr">This report has been prepared by Sayash Vastu certified inspector <b>${e2(r.inspector_name) || '—'}</b> for internal &amp; client Vastu assessment purposes.<br>Sayash Vastu · Big Jo's Tower, Netaji Subhash Place, Delhi</div>
  </body></html>`);
  w.document.close();
  setTimeout(() => { w.print(); }, 400);
}
function leaveCoversDate(l, dateStr) {
  // Agar specific_dates hain to SIRF wahi dates leave count hongi
  if (l.specific_dates && l.specific_dates.trim()) {
    return l.specific_dates.split(',').map(s => s.trim()).some(s => {
      const p = s.split('-');
      if (p.length !== 3) return false;
      // D-M-YYYY ya YYYY-MM-DD dono handle
      const norm = p[0].length === 4
        ? `${p[0]}-${String(p[1]).padStart(2,'0')}-${String(p[2]).padStart(2,'0')}`
        : `${p[2]}-${String(p[1]).padStart(2,'0')}-${String(p[0]).padStart(2,'0')}`;
      return norm === dateStr;
    });
  }
  return dateStr >= l.from_date && dateStr <= l.to_date;
}
