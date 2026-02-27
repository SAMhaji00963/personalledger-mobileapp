/* ==============================
   دفتر الحسابات الشخصي – script.js
   ============================== */

// ── State: يُقرأ من localStorage عند التحميل ──
let state = {
  debts:    [],   // المبالغ التي عليّ
  credits:  [],   // المبالغ التي لي
  expenses: []    // المصاريف
};

// نوع النموذج الحالي في المودال
let currentType     = null;
// العملة المختارة في النموذج (SYP | USD)
let selectedCurrency = 'SYP';

/* ── إعدادات العملات ── */
const CURRENCIES = {
  SYP: { label: 'ل.س',  symbol: 'ل.س',  locale: 'ar-SY', flag: '🇸🇾', name: 'ليرة سورية' },
  USD: { label: '$',     symbol: '$',     locale: 'en-US', flag: '🇺🇸', name: 'دولار أمريكي' }
};

/* =============================
   التهيئة عند تحميل الصفحة
   ============================= */
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  renderAll();
  initTabs();
  setCurrentDate();
});

/* ── تحديد التاريخ الحالي في الهيدر ── */
function setCurrentDate() {
  const now = new Date();
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  document.getElementById('currentDate').textContent =
    now.toLocaleDateString('ar-SA', options);
}

/* =============================
   التخزين المحلي (LocalStorage)
   ============================= */
function saveToStorage() {
  localStorage.setItem('hesabat_data', JSON.stringify(state));
}

function loadFromStorage() {
  const raw = localStorage.getItem('hesabat_data');
  if (raw) {
    try { state = JSON.parse(raw); }
    catch (e) { console.error('خطأ في قراءة البيانات', e); }
  }
}

/* =============================
   التبويبات (Tabs)
   ============================= */
function initTabs() {
  const tabs   = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.tab-content');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t  => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    });
  });
}

/* =============================
   اختيار العملة في المودال
   ============================= */
function selectCurrency(currency) {
  selectedCurrency = currency;

  // تحديث مظهر الأزرار
  document.querySelectorAll('.currency-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.currency === currency);
  });

  // تحديث التلميح بجانب حقل المبلغ
  const hint = document.getElementById('currencyHint');
  if (hint) {
    hint.textContent = CURRENCIES[currency].symbol;
    hint.style.background = currency === 'USD' ? '#dcfce7' : '#fef9c3';
    hint.style.color       = currency === 'USD' ? '#166534' : '#854d0e';
  }
}

/* =============================
   عرض السجلات (Render)
   ============================= */
function renderAll() {
  renderSection('debts',    state.debts,    renderDebtCreditCard);
  renderSection('credits',  state.credits,  renderDebtCreditCard);
  renderSection('expenses', state.expenses, renderExpenseCard);
  updateSummary();
}

function renderSection(type, records, cardFn) {
  const list  = document.getElementById(type + 'List');
  const empty = document.getElementById(type + 'Empty');
  list.innerHTML = '';

  if (records.length === 0) {
    empty.classList.add('visible');
    return;
  }
  empty.classList.remove('visible');

  // ترتيب من الأحدث للأقدم
  const sorted = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));
  sorted.forEach(rec => list.appendChild(cardFn(rec, type)));
}

/* ── بطاقة الدين / الدائن ── */
function renderDebtCreditCard(record, type) {
  const card      = document.createElement('div');
  const cardType  = type === 'debts' ? 'debt' : 'credit';
  card.className  = 'record-card type--' + cardType;

  const typeLabel = type === 'debts' ? 'عليّ' : 'لي';
  const currency  = record.currency || 'SYP';

  card.innerHTML =
    '<div class="record-card-top">' +
      '<div class="record-person">' +
        escHtml(record.person) +
        '<span class="record-badge">' + typeLabel + '</span>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;">' +
        '<span class="record-amount">' + formatAmount(record.amount, currency) + '</span>' +
        '<span class="currency-tag currency-tag--' + currency + '">' + CURRENCIES[currency].flag + ' ' + CURRENCIES[currency].name + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="record-meta">' +
      '<span class="record-meta-item">📅 ' + formatDate(record.date) + '</span>' +
    '</div>' +
    (record.notes ? '<div class="record-notes">' + escHtml(record.notes) + '</div>' : '') +
    '<div class="record-actions">' +
      '<button class="btn-delete" onclick="deleteRecord(\'' + type + '\', \'' + record.id + '\')">🗑 حذف</button>' +
    '</div>';

  return card;
}

/* ── بطاقة المصروف ── */
function renderExpenseCard(record) {
  const card     = document.createElement('div');
  card.className = 'record-card type--expense';

  const currency = record.currency || 'SYP';

  card.innerHTML =
    '<div class="record-card-top">' +
      '<div class="record-person">' +
        escHtml(record.name) +
        '<span class="record-badge">' + escHtml(record.category) + '</span>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px;">' +
        '<span class="record-amount">' + formatAmount(record.amount, currency) + '</span>' +
        '<span class="currency-tag currency-tag--' + currency + '">' + CURRENCIES[currency].flag + ' ' + CURRENCIES[currency].name + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="record-meta">' +
      '<span class="record-meta-item">📅 ' + formatDate(record.date) + '</span>' +
    '</div>' +
    '<div class="record-actions">' +
      '<button class="btn-delete" onclick="deleteRecord(\'expenses\', \'' + record.id + '\')">🗑 حذف</button>' +
    '</div>';

  return card;
}

/* =============================
   ملخص الأرقام (Summary) — مقسّم حسب العملة
   ============================= */
function updateSummary() {
  // حساب الإجماليات لكل قسم لكل عملة
  const totals = {
    debts:    { SYP: 0, USD: 0 },
    credits:  { SYP: 0, USD: 0 },
    expenses: { SYP: 0, USD: 0 }
  };

  ['debts', 'credits', 'expenses'].forEach(function(section) {
    state[section].forEach(function(r) {
      var cur = r.currency || 'SYP';
      totals[section][cur] += Number(r.amount);
    });
  });

  // تحديث عناصر الصفحة
  setSummaryEl('totalDebt',     totals.debts);
  setSummaryEl('totalCredit',   totals.credits);
  setSummaryEl('totalExpenses', totals.expenses);

  // صافي الرصيد لكل عملة
  var netSYP = totals.credits.SYP - totals.debts.SYP - totals.expenses.SYP;
  var netUSD = totals.credits.USD - totals.debts.USD - totals.expenses.USD;

  var sypEl = document.getElementById('netBalance-SYP');
  var usdEl = document.getElementById('netBalance-USD');

  sypEl.textContent = (netSYP < 0 ? '−' : '') + formatAmount(Math.abs(netSYP), 'SYP');
  usdEl.textContent = (netUSD < 0 ? '−' : '') + formatAmount(Math.abs(netUSD), 'USD');
  sypEl.style.color = netSYP >= 0 ? 'var(--credit-color)' : 'var(--debt-color)';
  usdEl.style.color = netUSD >= 0 ? 'var(--credit-color)' : 'var(--debt-color)';
}

/* مساعد: ضع قيمتَي العملتين في عنصرَي الملخص */
function setSummaryEl(id, obj) {
  document.getElementById(id + '-SYP').textContent = formatAmount(obj.SYP, 'SYP');
  document.getElementById(id + '-USD').textContent = formatAmount(obj.USD, 'USD');
}

/* =============================
   المودال (Modal)
   ============================= */
function openModal(type) {
  currentType      = type;
  selectedCurrency = 'SYP';
  resetForm();
  configureModal(type);

  // إعادة تهيئة زر العملة الافتراضي
  document.querySelectorAll('.currency-btn').forEach(function(btn) {
    btn.classList.toggle('active', btn.dataset.currency === 'SYP');
  });
  var hint = document.getElementById('currencyHint');
  if (hint) {
    hint.textContent      = 'ل.س';
    hint.style.background = '#fef9c3';
    hint.style.color      = '#854d0e';
  }

  document.getElementById('inputDate').valueAsDate = new Date();
  document.getElementById('modalBackdrop').classList.add('open');
}

function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
  currentType = null;
  resetForm();
}

function configureModal(type) {
  var titles = { debt: 'إضافة مبلغ عليّ', credit: 'إضافة مبلغ لي', expense: 'إضافة مصروف' };
  document.getElementById('modalTitle').textContent = titles[type];

  document.getElementById('fieldPerson').style.display      = type !== 'expense' ? 'block' : 'none';
  document.getElementById('fieldExpenseName').style.display = type === 'expense' ? 'block' : 'none';
  document.getElementById('fieldCategory').style.display    = type === 'expense' ? 'block' : 'none';
  document.getElementById('fieldNotes').style.display       = type !== 'expense' ? 'block' : 'none';
}

function resetForm() {
  document.getElementById('recordForm').reset();
}

/* =============================
   حفظ السجل (Save)
   ============================= */
function saveRecord(e) {
  e.preventDefault();

  var amount   = parseFloat(document.getElementById('inputAmount').value);
  var date     = document.getElementById('inputDate').value;
  var currency = selectedCurrency;

  if (!date || isNaN(amount) || amount <= 0) {
    showToast('⚠️ الرجاء ملء جميع الحقول المطلوبة');
    return;
  }

  if (currentType === 'debt' || currentType === 'credit') {
    var person = document.getElementById('inputPerson').value.trim();
    if (!person) { showToast('⚠️ الرجاء إدخال اسم الشخص'); return; }

    var rec = {
      id:       generateId(),
      person:   person,
      amount:   amount,
      currency: currency,
      date:     date,
      notes:    document.getElementById('inputNotes').value.trim()
    };

    if (currentType === 'debt')   state.debts.push(rec);
    if (currentType === 'credit') state.credits.push(rec);

  } else if (currentType === 'expense') {
    var name     = document.getElementById('inputExpenseName').value.trim();
    var category = document.getElementById('inputCategory').value;
    if (!name)     { showToast('⚠️ الرجاء إدخال اسم المصروف'); return; }
    if (!category) { showToast('⚠️ الرجاء اختيار التصنيف');    return; }

    state.expenses.push({
      id:       generateId(),
      name:     name,
      category: category,
      amount:   amount,
      currency: currency,
      date:     date
    });
  }

  saveToStorage();
  renderAll();
  closeModal();
  showToast('✅ تم حفظ السجل بنجاح');
}

/* =============================
   حذف سجل (Delete)
   ============================= */
function deleteRecord(type, id) {
  if (!confirm('هل أنت متأكد من حذف هذا السجل؟')) return;
  state[type] = state[type].filter(function(r) { return r.id !== id; });
  saveToStorage();
  renderAll();
  showToast('🗑 تم حذف السجل');
}

/* =============================
   دوال مساعدة (Helpers)
   ============================= */

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// تنسيق المبلغ حسب العملة
function formatAmount(val, currency) {
  var num = Number(val);
  if (!currency) currency = 'SYP';
  if (currency === 'USD') {
    return '$' + num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  // ليرة سورية — أرقام عربية بدون كسور
  return num.toLocaleString('ar-SY', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + ' ل.س';
}

function formatDate(dateStr) {
  if (!dateStr) return '—';
  var parts = dateStr.split('-');
  var date  = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' });
}

function escHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showToast(msg) {
  var toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(function() { toast.classList.remove('show'); }, 2800);
}
