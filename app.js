(function () {
  "use strict";

  // Personal accounting SPA. Loaded as a plain script on GitHub Pages
  // (no bundler). Talks to Supabase with the publishable key in config.js.
  // After login, data loading is always deferred (see queueRefreshAll)
  // because awaiting other Supabase calls inside onAuthStateChange can
  // deadlock supabase-js.
  const APP_VERSION = "7.1";
  const ADVANCE_TYPES = ["我代墊", "對方代墊", "對方還我", "我還對方"];
  const LOGIN_TIMEOUT_MS = 25000;

  console.log("[app] version " + APP_VERSION + " loaded");

  // Hide/show with both the hidden attribute and an inline style, so a stale or
  // overriding stylesheet can never leave the wrong view on screen.
  function setVisible(el, visible) {
    if (!el) return;
    el.hidden = !visible;
    el.style.display = visible ? "" : "none";
  }

  const els = {
    loginView: document.getElementById("login-view"),
    appView: document.getElementById("app-view"),
    loginForm: document.getElementById("login-form"),
    loginEmail: document.getElementById("login-email"),
    loginPassword: document.getElementById("login-password"),
    loginError: document.getElementById("login-error"),
    loginSubmit: document.getElementById("login-submit"),
    logoutBtn: document.getElementById("logout-btn"),
    userEmail: document.getElementById("user-email"),
    banner: document.getElementById("app-banner"),
    tabButtons: Array.from(document.querySelectorAll(".tab-btn")),
    panels: {
      new: document.getElementById("view-new"),
      list: document.getElementById("view-list"),
      advances: document.getElementById("view-advances"),
      invest: document.getElementById("view-invest"),
    },
    formTitle: document.getElementById("form-title"),
    txForm: document.getElementById("tx-form"),
    txDate: document.getElementById("tx-date"),
    txAmount: document.getElementById("tx-amount"),
    txCategory: document.getElementById("tx-category"),
    categoryLabel: document.getElementById("tx-category-label"),
    typeButtons: Array.from(document.querySelectorAll(".type-btn")),
    advanceHint: document.getElementById("advance-hint"),
    monthSummaryLabel: document.getElementById("month-summary-label"),
    sumIncome: document.getElementById("sum-income"),
    sumExpense: document.getElementById("sum-expense"),
    sumBalance: document.getElementById("sum-balance"),
    txPayment: document.getElementById("tx-payment"),
    txPerson: document.getElementById("tx-person"),
    personSuggestions: document.getElementById("person-suggestions"),
    txAdvance: document.getElementById("tx-advance"),
    txNote1: document.getElementById("tx-note1"),
    txNote2: document.getElementById("tx-note2"),
    txError: document.getElementById("tx-error"),
    txSubmit: document.getElementById("tx-submit"),
    txCancel: document.getElementById("tx-cancel"),
    monthFilter: document.getElementById("month-filter"),
    monthAll: document.getElementById("month-all"),
    listEmpty: document.getElementById("list-empty"),
    txList: document.getElementById("tx-list"),
    advanceEmpty: document.getElementById("advance-empty"),
    advanceList: document.getElementById("advance-list"),
    checklistMonth: document.getElementById("checklist-month"),
    checklistToday: document.getElementById("checklist-today"),
    checklistSummary: document.getElementById("checklist-summary"),
    checklistEmpty: document.getElementById("checklist-empty"),
    checklistList: document.getElementById("checklist-list"),
    recurringManageToggle: document.getElementById("recurring-manage-toggle"),
    recurringManage: document.getElementById("recurring-manage"),
    recurringAddBtn: document.getElementById("recurring-add-btn"),
    recurringList: document.getElementById("recurring-list"),
    riForm: document.getElementById("recurring-form"),
    riFormTitle: document.getElementById("recurring-form-title"),
    riName: document.getElementById("ri-name"),
    riType: document.getElementById("ri-type"),
    riCategory: document.getElementById("ri-category"),
    riPayment: document.getElementById("ri-payment"),
    riAmount: document.getElementById("ri-amount"),
    riDueDay: document.getElementById("ri-due-day"),
    riEvery: document.getElementById("ri-every"),
    riAnchorField: document.getElementById("ri-anchor-field"),
    riAnchor: document.getElementById("ri-anchor"),
    riKeywords: document.getElementById("ri-keywords"),
    riExclude: document.getElementById("ri-exclude"),
    riMatchCategory: document.getElementById("ri-match-category"),
    riFallbackMin: document.getElementById("ri-fallback-min"),
    riFallbackMax: document.getElementById("ri-fallback-max"),
    riSort: document.getElementById("ri-sort"),
    riActive: document.getElementById("ri-active"),
    riError: document.getElementById("ri-error"),
    riSubmit: document.getElementById("ri-submit"),
    riCancel: document.getElementById("ri-cancel"),
    sumInvest: document.getElementById("sum-invest"),
    invCost: document.getElementById("inv-cost"),
    invValue: document.getElementById("inv-value"),
    invUnrealized: document.getElementById("inv-unrealized"),
    invRealized: document.getElementById("inv-realized"),
    invDividends: document.getElementById("inv-dividends"),
    holdingsEmpty: document.getElementById("holdings-empty"),
    holdingsTable: document.getElementById("holdings-table"),
    holdingsBody: document.getElementById("holdings-body"),
    tradeForm: document.getElementById("trade-form"),
    tradeFormTitle: document.getElementById("trade-form-title"),
    stAction: document.getElementById("st-action"),
    stDate: document.getElementById("st-date"),
    stSymbol: document.getElementById("st-symbol"),
    symbolSuggestions: document.getElementById("symbol-suggestions"),
    stName: document.getElementById("st-name"),
    stShares: document.getElementById("st-shares"),
    stSharesLabel: document.getElementById("st-shares-label"),
    stPrice: document.getElementById("st-price"),
    stPriceLabel: document.getElementById("st-price-label"),
    stFee: document.getElementById("st-fee"),
    stFeeField: document.getElementById("st-fee-field"),
    stFeeMode: document.getElementById("st-fee-mode"),
    stTax: document.getElementById("st-tax"),
    stTaxField: document.getElementById("st-tax-field"),
    stTaxMode: document.getElementById("st-tax-mode"),
    stAmount: document.getElementById("st-amount"),
    stAmountLabel: document.getElementById("st-amount-label"),
    stAmountMode: document.getElementById("st-amount-mode"),
    stAmountHint: document.getElementById("st-amount-hint"),
    stPeriodic: document.getElementById("st-periodic"),
    stPeriodicField: document.getElementById("st-periodic-field"),
    stNote: document.getElementById("st-note"),
    stError: document.getElementById("st-error"),
    stSubmit: document.getElementById("st-submit"),
    stCancel: document.getElementById("st-cancel"),
    tradeEmpty: document.getElementById("trade-empty"),
    tradeList: document.getElementById("trade-list"),
  };

  const state = {
    client: null,
    session: null,
    view: "new",
    month: currentMonth(),
    editingId: null,
    categories: [],
    paymentMethods: [],
    personNames: [],
    transactionPersonNames: [],
    transactions: [],
    summary: [],
    txType: "expense",
    monthly: { income: 0, expense: 0, balance: 0 },
    checklistMonth: currentMonth(),
    checklistTx: [],
    recurring: [],
    editingRecurringId: null,
    trades: [],
    holdings: [],
    editingTradeId: null,
    tradeAmountDirty: false,
    tradeFeeDirty: false,
    tradeTaxDirty: false,
    tradeEditFrozen: false,
  };

  function currentMonth() {
    return formatYearMonth(new Date());
  }

  function todayISO() {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  }

  function formatYearMonth(date) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
    }).format(date);
  }

  function formatTWD(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "NT$0";
    const abs = Math.abs(num);
    const formatted = abs.toLocaleString("zh-TW", {
      minimumFractionDigits: Number.isInteger(abs) ? 0 : 2,
      maximumFractionDigits: 2,
    });
    return (num < 0 ? "-NT$" : "NT$") + formatted;
  }

  function formatDateLabel(isoDate) {
    if (!isoDate) return "";
    const parts = String(isoDate).slice(0, 10).split("-");
    if (parts.length !== 3) return isoDate;
    return parts[0] + "/" + parts[1] + "/" + parts[2];
  }

  function monthBounds(yearMonth) {
    const [year, month] = yearMonth.split("-").map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    return {
      start: yearMonth + "-01",
      end: yearMonth + "-" + String(lastDay).padStart(2, "0"),
    };
  }

  function showError(el, message) {
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = message;
  }

  function showBanner(message, isError) {
    if (!message) {
      els.banner.hidden = true;
      els.banner.textContent = "";
      els.banner.classList.remove("is-error");
      return;
    }
    els.banner.hidden = false;
    els.banner.textContent = message;
    els.banner.classList.toggle("is-error", Boolean(isError));
  }

  function authErrorMessage(error) {
    const message = String(error && error.message ? error.message : "").toLowerCase();
    if (message.includes("invalid login")) return "電子郵件或密碼錯誤。";
    if (message.includes("email not confirmed")) return "此帳號尚未完成電子郵件驗證。";
    if (message.includes("failed to fetch") || message.includes("network")) {
      return "網路連線失敗，請稍後再試。";
    }
    return "登入失敗，請稍後再試。";
  }

  function blankToNull(value) {
    const trimmed = String(value || "").trim();
    return trimmed === "" ? null : trimmed;
  }

  function createClient() {
    const config = window.APP_CONFIG;
    if (!config || !config.supabaseUrl || !config.supabaseKey) {
      throw new Error("Missing APP_CONFIG");
    }
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      throw new Error("supabase-js failed to load");
    }
    return window.supabase.createClient(config.supabaseUrl, config.supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  function setLoggedIn(session) {
    state.session = session;
    setVisible(els.loginView, false);
    setVisible(els.appView, true);
    els.userEmail.textContent = session.user && session.user.email ? session.user.email : "";
    els.txDate.value = els.txDate.value || todayISO();
    els.monthFilter.value = state.month;
  }

  function setLoggedOut() {
    state.session = null;
    state.editingId = null;
    state.categories = [];
    state.paymentMethods = [];
    state.transactions = [];
    state.summary = [];
    state.recurring = [];
    state.trades = [];
    state.holdings = [];
    resetTradeForm();
    els.sumInvest.textContent = "NT$0";
    state.checklistTx = [];
    state.checklistMonth = currentMonth();
    els.checklistMonth.value = state.checklistMonth;
    setManageOpen(false);
    setVisible(els.appView, false);
    setVisible(els.loginView, true);
    els.userEmail.textContent = "";
    els.loginForm.reset();
    resetTransactionForm();
    showBanner("");
    showError(els.loginError, "");
  }

  function setView(view) {
    state.view = view;
    Object.keys(els.panels).forEach(function (key) {
      setVisible(els.panels[key], key === view);
    });
    els.tabButtons.forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.view === view);
    });
  }

  function fillSelect(select, rows, valueKey, labelKey, placeholder) {
    const current = select.value;
    const options = [placeholder];
    rows.forEach(function (row) {
      const value = row[valueKey];
      const label = row[labelKey];
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      options.push(option);
    });
    select.innerHTML = "";
    options.forEach(function (option) {
      select.appendChild(option);
    });
    if (current && rows.some(function (row) { return row[valueKey] === current; })) {
      select.value = current;
    }
  }

  function placeholderOption(value, label) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    return option;
  }

  function categoryType(name) {
    const found = state.categories.find(function (c) { return c.name === name; });
    return found ? found.type : null;
  }

  function isAdvanceSelected() {
    return Boolean(els.txAdvance.value);
  }

  function renderCategoryOptions() {
    const filtered = state.categories.filter(function (c) { return c.type === state.txType; });
    fillSelect(
      els.txCategory,
      filtered,
      "name",
      "name",
      placeholderOption("", isAdvanceSelected() ? "不填" : "請選擇")
    );
  }

  function setTxType(type) {
    state.txType = type === "income" ? "income" : "expense";
    els.typeButtons.forEach(function (btn) {
      const active = btn.dataset.type === state.txType;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    renderCategoryOptions();
  }

  function updateAdvanceMode() {
    const advance = isAdvanceSelected();
    setVisible(els.advanceHint, advance);
    els.categoryLabel.textContent = advance ? "分類（選填）" : "分類";
    renderCategoryOptions();
  }

  function renderLookups() {
    renderCategoryOptions();
    fillSelect(
      els.txPayment,
      state.paymentMethods,
      "name",
      "name",
      placeholderOption("", "未指定")
    );
  }

  function uniquePeople() {
    const names = new Set();
    state.personNames.forEach(function (name) {
      if (name) names.add(name);
    });
    state.transactionPersonNames.forEach(function (name) {
      if (name) names.add(name);
    });
    return Array.from(names).sort(function (a, b) {
      return a.localeCompare(b, "zh-Hant");
    });
  }

  function renderPersonSuggestions() {
    const names = uniquePeople();
    els.personSuggestions.innerHTML = "";
    names.forEach(function (name) {
      const option = document.createElement("option");
      option.value = name;
      els.personSuggestions.appendChild(option);
    });
  }

  function renderTransactions() {
    els.txList.innerHTML = "";
    const rows = state.transactions;
    els.listEmpty.hidden = rows.length > 0;
    rows.forEach(function (row) {
      const item = document.createElement("li");
      item.className = "tx-item";

      const dateEl = document.createElement("div");
      dateEl.className = "tx-date";
      dateEl.textContent = formatDateLabel(row.date);

      const isAdvance = Boolean(row.advance_type);
      const isIncome = !isAdvance && categoryType(row.category) === "income";
      item.classList.add(isAdvance ? "is-advance" : isIncome ? "is-income" : "is-expense");

      const amountEl = document.createElement("div");
      amountEl.className = "tx-amount" + (isIncome ? " is-income" : "") + (isAdvance ? " is-advance" : "");
      amountEl.textContent = (isIncome ? "+" : "") + formatTWD(row.amount);

      const meta = document.createElement("div");
      meta.className = "tx-meta";
      if (isAdvance) {
        const tag = document.createElement("span");
        tag.className = "tag-advance";
        tag.textContent = "代墊";
        meta.appendChild(tag);
      } else if (isIncome) {
        const tag = document.createElement("span");
        tag.className = "tag-income";
        tag.textContent = "收入";
        meta.appendChild(tag);
      }
      const bits = [row.advance_type, row.person, row.category, row.payment_method].filter(Boolean);
      meta.appendChild(document.createTextNode((isAdvance || isIncome ? " " : "") + bits.join(" · ")));

      const notes = document.createElement("div");
      notes.className = "tx-notes";
      const noteBits = [row.note1, row.note2].filter(Boolean);
      if (noteBits.length) notes.textContent = noteBits.join(" ／ ");

      const actions = document.createElement("div");
      actions.className = "tx-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-edit";
      editBtn.textContent = "編輯";
      editBtn.addEventListener("click", function () {
        startEdit(row);
      });

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn-danger";
      deleteBtn.textContent = "刪除";
      deleteBtn.addEventListener("click", function () {
        deleteTransaction(row);
      });

      actions.appendChild(editBtn);
      actions.appendChild(deleteBtn);

      item.appendChild(dateEl);
      item.appendChild(meta);
      item.appendChild(amountEl);
      if (noteBits.length) item.appendChild(notes);
      item.appendChild(actions);
      els.txList.appendChild(item);
    });
  }

  function renderSummary() {
    els.advanceList.innerHTML = "";
    const rows = state.summary || [];
    els.advanceEmpty.hidden = rows.length > 0;
    rows.forEach(function (row) {
      const card = document.createElement("article");
      card.className = "advance-card";

      const title = document.createElement("h3");
      title.textContent = row.person || "未命名";

      const list = document.createElement("div");
      list.className = "advance-rows";

      function addRow(label, value, extraClass) {
        const div = document.createElement("div");
        if (extraClass) div.className = extraClass;
        const dt = document.createElement("span");
        dt.textContent = label;
        const dd = document.createElement("span");
        dd.textContent = formatTWD(value);
        div.appendChild(dt);
        div.appendChild(dd);
        list.appendChild(div);
      }

      addRow("對方欠我", row.they_owe_me);
      addRow("我欠對方", row.i_owe_them);
      const net = Number(row.net) || 0;
      const netClass = "net" + (net > 0 ? " is-positive" : net < 0 ? " is-negative" : "");
      addRow("淨額", row.net, netClass);

      card.appendChild(title);
      card.appendChild(list);
      els.advanceList.appendChild(card);
    });
  }

  async function loadLookups() {
    const [categoriesRes, methodsRes, peopleRes, txPeopleRes] = await Promise.all([
      state.client.from("categories").select("name,type").order("name"),
      state.client.from("payment_methods").select("name").order("name"),
      state.client.from("people").select("name").order("name"),
      state.client.from("transactions").select("person"),
    ]);
    if (categoriesRes.error) throw categoriesRes.error;
    if (methodsRes.error) throw methodsRes.error;
    if (peopleRes.error) throw peopleRes.error;
    if (txPeopleRes.error) throw txPeopleRes.error;
    state.categories = categoriesRes.data || [];
    state.paymentMethods = methodsRes.data || [];
    state.personNames = (peopleRes.data || []).map(function (row) { return row.name; });
    state.transactionPersonNames = (txPeopleRes.data || []).map(function (row) { return row.person; });
    renderLookups();
    renderPersonSuggestions();
  }

  async function loadTransactions() {
    let query = state.client
      .from("transactions")
      .select("*")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false });

    if (state.month) {
      const bounds = monthBounds(state.month);
      query = query.gte("date", bounds.start).lte("date", bounds.end);
    }

    const { data, error } = await query;
    if (error) throw error;
    state.transactions = data || [];
    renderTransactions();
    renderPersonSuggestions();
  }

  async function loadSummary() {
    const { data, error } = await state.client
      .from("advance_summary")
      .select("person,they_owe_me,i_owe_them,net")
      .order("person");
    if (error) throw error;
    state.summary = data || [];
    renderSummary();
  }

  function renderMonthly() {
    const m = state.monthly;
    els.sumIncome.textContent = formatTWD(m.income);
    els.sumExpense.textContent = formatTWD(m.expense);
    els.sumBalance.textContent = formatTWD(m.balance);
    els.sumBalance.classList.toggle("is-positive", m.balance > 0);
    els.sumBalance.classList.toggle("is-negative", m.balance < 0);
    els.monthSummaryLabel.textContent = state.month
      ? state.month.replace("-", " 年 ") + " 月（不含代墊）"
      : "全部期間（不含代墊）";
  }

  async function loadMonthly() {
    let query = state.client.from("monthly_summary").select("month,income,expense,balance");
    if (state.month) query = query.eq("month", state.month + "-01");
    const { data, error } = await query;
    if (error) throw error;
    const total = { income: 0, expense: 0, balance: 0 };
    (data || []).forEach(function (row) {
      total.income += Number(row.income) || 0;
      total.expense += Number(row.expense) || 0;
      total.balance += Number(row.balance) || 0;
    });
    state.monthly = total;
    renderMonthly();
    try {
      await loadInvestMonth();
    } catch (investError) {
      console.error("[data] failed: 本月投入投資", investError);
    }
  }

  // ---------------------------------------------------------------------------
  // 本月固定項目 (monthly recurring-items checklist)
  // ---------------------------------------------------------------------------

  // ----- Monthly fixed-item checklist ------------------------------------
  // Statuses: 已記 (a matching transaction exists), 未記 (due later this
  // month), 已過期 (due day has passed with no match), 本月不用 (every_n_months
  // says this month is skipped). Matching is explained on findMatches().

  function parseYearMonth(ym) {
    const parts = String(ym || "").split("-").map(Number);
    return { year: parts[0], month: parts[1] };
  }

  function daysInMonth(ym) {
    const p = parseYearMonth(ym);
    return new Date(p.year, p.month, 0).getDate();
  }

  // Is the item due in this month? Monthly items always are; every-N-month items
  // are due in the anchor month and every N months from it (before and after).
  function isDueMonth(item, ym) {
    const n = Number(item.every_n_months) || 1;
    if (n <= 1) return true;
    if (!item.anchor_month) return true;
    const a = parseYearMonth(String(item.anchor_month).slice(0, 7));
    const p = parseYearMonth(ym);
    const diff = (p.year * 12 + p.month) - (a.year * 12 + a.month);
    return ((diff % n) + n) % n === 0;
  }

  function noteText(tx) {
    return ((tx.note1 || "") + " " + (tx.note2 || "")).toLowerCase();
  }

  function hasKeyword(text, keywords) {
    return (keywords || []).some(function (k) {
      const key = String(k || "").trim().toLowerCase();
      return key !== "" && text.indexOf(key) >= 0;
    });
  }

  // Returns every transaction (already limited to the month) that counts as this item.
  // A row matches if any one of these is true (exclude_keywords always win):
  //   1. note1 or note2 contains a match_keyword (case-insensitive);
  //   2. the category equals match_category (used for 薪資);
  //   3. fallback: notes are empty, category (and payment method, if set)
  //      match the item, and the amount is within fallback_amount_min/max.
  // Advance rows are ignored. One match is enough to mark the item 已記.
  function findMatches(item, txs) {
    const found = [];
    const hasFallback = item.fallback_amount_min != null || item.fallback_amount_max != null;
    (txs || []).forEach(function (tx) {
      if (tx.advance_type) return;
      const text = noteText(tx);
      if (hasKeyword(text, item.exclude_keywords)) return;
      let ok = false;
      if (hasKeyword(text, item.match_keywords)) ok = true;
      if (!ok && item.match_category && tx.category === item.match_category) ok = true;
      if (!ok && hasFallback && text.trim() === "") {
        const amount = Number(tx.amount);
        const min = item.fallback_amount_min != null ? Number(item.fallback_amount_min) : -Infinity;
        const max = item.fallback_amount_max != null ? Number(item.fallback_amount_max) : Infinity;
        const sameCategory = !item.category || tx.category === item.category;
        const samePayment = !item.payment_method || tx.payment_method === item.payment_method;
        if (sameCategory && samePayment && amount >= min && amount <= max) ok = true;
      }
      if (ok) found.push(tx);
    });
    found.sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    return found;
  }

  // status: "done" | "pending" | "overdue" | "skip"
  function itemStatus(item, ym, txs, today) {
    const matches = findMatches(item, txs);
    const due = isDueMonth(item, ym);
    if (matches.length > 0) return { status: "done", matches: matches, due: due };
    if (!due) return { status: "skip", matches: [], due: false };
    const t = parseYearMonth(String(today).slice(0, 7));
    const todayDay = Number(String(today).slice(8, 10));
    const p = parseYearMonth(ym);
    const dueDay = Math.min(Number(item.due_day) || 1, daysInMonth(ym));
    const monthsApart = (p.year * 12 + p.month) - (t.year * 12 + t.month);
    const overdue = monthsApart < 0 || (monthsApart === 0 && todayDay > dueDay);
    return { status: overdue ? "overdue" : "pending", matches: [], due: true };
  }

  function frequencyLabel(item) {
    const n = Number(item.every_n_months) || 1;
    return (n === 1 ? "每月" : "每 " + n + " 個月") + " " + item.due_day + " 日";
  }

  function shortDate(iso) {
    const parts = String(iso).slice(0, 10).split("-");
    return parts[1] + "/" + parts[2];
  }

  const STATUS_LABEL = { done: "已記", pending: "未記", overdue: "已過期", skip: "本月不用" };

  function renderChecklist() {
    const ym = state.checklistMonth;
    const today = todayISO();
    const items = state.recurring.filter(function (it) { return it.active; });
    els.checklistList.innerHTML = "";
    els.checklistEmpty.hidden = items.length > 0;
    const counts = { done: 0, pending: 0, overdue: 0, skip: 0 };

    items.forEach(function (item) {
      const res = itemStatus(item, ym, state.checklistTx, today);
      counts[res.status] += 1;

      const li = document.createElement("li");
      li.className = "check-item is-" + res.status;
      li.dataset.itemName = item.name;
      li.dataset.status = res.status;

      const main = document.createElement("div");
      main.className = "check-main";
      const name = document.createElement("span");
      name.className = "check-name";
      name.textContent = item.name;
      const badge = document.createElement("span");
      badge.className = "check-badge is-" + res.status;
      badge.textContent = STATUS_LABEL[res.status];
      main.appendChild(name);
      main.appendChild(badge);

      const detail = document.createElement("div");
      detail.className = "check-detail";
      if (res.status === "done") {
        const m = res.matches[0];
        let text = shortDate(m.date) + " · " + formatTWD(m.amount);
        if (res.matches.length > 1) text += "（共 " + res.matches.length + " 筆）";
        detail.textContent = text;
      } else if (res.status === "skip") {
        detail.textContent = frequencyLabel(item) + " · 這個月不用繳";
      } else {
        const bits = [frequencyLabel(item)];
        if (item.expected_amount != null) bits.push("約 " + formatTWD(item.expected_amount));
        detail.textContent = bits.join(" · ");
      }

      const actions = document.createElement("div");
      actions.className = "check-actions";
      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn-edit check-add";
      addBtn.textContent = "記一筆";
      addBtn.addEventListener("click", function () { prefillFromItem(item); });
      actions.appendChild(addBtn);

      li.appendChild(main);
      li.appendChild(detail);
      li.appendChild(actions);
      els.checklistList.appendChild(li);
    });

    els.checklistSummary.textContent = "";
    if (items.length > 0) {
      const bits = [["共 " + items.length + " 項", ""], ["已記 " + counts.done, ""]];
      if (counts.pending) bits.push(["未記 " + counts.pending, ""]);
      if (counts.overdue) bits.push(["已過期 " + counts.overdue, "is-overdue"]);
      if (counts.skip) bits.push(["本月不用 " + counts.skip, ""]);
      bits.forEach(function (bit, i) {
        const span = document.createElement("span");
        span.textContent = bit[0];
        if (bit[1]) span.className = bit[1];
        if (i > 0) els.checklistSummary.appendChild(document.createTextNode("　"));
        els.checklistSummary.appendChild(span);
      });
    }
  }

  function scrollFormIntoView() {
    const form = document.getElementById("form-panel");
    if (!form) return;
    const header = document.querySelector(".app-header");
    const headerH = header ? header.getBoundingClientRect().height : 0;
    const top = form.getBoundingClientRect().top + window.scrollY - headerH - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    els.txAmount.focus({ preventScroll: true });
  }

  function prefillFromItem(item) {
    resetTransactionForm();
    setTxType(item.type === "income" ? "income" : "expense");
    updateAdvanceMode();
    els.txDate.value = todayISO();
    els.txAmount.value = item.expected_amount != null ? Number(item.expected_amount) : "";
    els.txCategory.value = item.category || "";
    els.txPayment.value = item.payment_method || "";
    els.txNote1.value = item.name;
    setView("new");
    scrollFormIntoView();
  }

  async function loadRecurring() {
    const { data, error } = await state.client
      .from("recurring_items")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });
    if (error) throw error;
    state.recurring = data || [];
    renderChecklist();
    renderRecurringList();
  }

  async function loadChecklistTx() {
    const bounds = monthBounds(state.checklistMonth);
    const { data, error } = await state.client
      .from("transactions")
      .select("id,date,amount,category,payment_method,advance_type,note1,note2")
      .gte("date", bounds.start)
      .lte("date", bounds.end)
      .order("date", { ascending: true });
    if (error) throw error;
    state.checklistTx = data || [];
    renderChecklist();
  }

  async function loadChecklist() {
    await Promise.all([loadRecurring(), loadChecklistTx()]);
  }

  async function changeChecklistMonth(ym) {
    if (!/^\d{4}-\d{2}$/.test(ym)) return;
    state.checklistMonth = ym;
    els.checklistMonth.value = ym;
    try {
      await loadChecklistTx();
    } catch (error) {
      console.error(error);
      showBanner("固定項目載入失敗，請稍後再試。", true);
    }
  }

  // ----- manage UI -----

  function splitKeywords(text) {
    return String(text || "")
      .split(/[,，、;；\n]/)
      .map(function (k) { return k.trim(); })
      .filter(Boolean);
  }

  function fillRecurringSelects(selectedCategory, selectedPayment, selectedMatchCategory) {
    const type = els.riType.value;
    fillSelect(
      els.riCategory,
      state.categories.filter(function (c) { return c.type === type; }),
      "name",
      "name",
      placeholderOption("", "不指定")
    );
    els.riCategory.value = selectedCategory || "";
    fillSelect(els.riPayment, state.paymentMethods, "name", "name", placeholderOption("", "未指定"));
    els.riPayment.value = selectedPayment || "";
    fillSelect(els.riMatchCategory, state.categories, "name", "name", placeholderOption("", "不用"));
    els.riMatchCategory.value = selectedMatchCategory || "";
  }

  function updateAnchorField() {
    const n = Number(els.riEvery.value) || 1;
    setVisible(els.riAnchorField, n > 1);
  }

  function openRecurringForm(item) {
    state.editingRecurringId = item ? item.id : null;
    els.riFormTitle.textContent = item ? "編輯固定項目" : "新增固定項目";
    els.riName.value = item ? item.name : "";
    els.riType.value = item ? item.type : "expense";
    fillRecurringSelects(
      item ? item.category : "",
      item ? item.payment_method : "",
      item ? item.match_category : ""
    );
    els.riAmount.value = item && item.expected_amount != null ? Number(item.expected_amount) : "";
    els.riDueDay.value = item ? item.due_day : "";
    els.riEvery.value = item ? item.every_n_months : 1;
    els.riAnchor.value = item && item.anchor_month ? String(item.anchor_month).slice(0, 7) : "";
    els.riKeywords.value = item ? (item.match_keywords || []).join("，") : "";
    els.riExclude.value = item ? (item.exclude_keywords || []).join("，") : "";
    els.riFallbackMin.value = item && item.fallback_amount_min != null ? Number(item.fallback_amount_min) : "";
    els.riFallbackMax.value = item && item.fallback_amount_max != null ? Number(item.fallback_amount_max) : "";
    const maxSort = state.recurring.reduce(function (m, it) { return Math.max(m, it.sort_order || 0); }, 0);
    els.riSort.value = item ? item.sort_order : maxSort + 10;
    els.riActive.checked = item ? Boolean(item.active) : true;
    updateAnchorField();
    showError(els.riError, "");
    setVisible(els.riForm, true);
    els.riName.focus({ preventScroll: true });
    els.riForm.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function closeRecurringForm() {
    state.editingRecurringId = null;
    showError(els.riError, "");
    setVisible(els.riForm, false);
  }

  function setManageOpen(open) {
    setVisible(els.recurringManage, open);
    els.recurringManageToggle.setAttribute("aria-expanded", open ? "true" : "false");
    els.recurringManageToggle.textContent = open ? "收起管理" : "管理固定項目";
    if (!open) closeRecurringForm();
  }

  function renderRecurringList() {
    els.recurringList.innerHTML = "";
    state.recurring.forEach(function (item) {
      const li = document.createElement("li");
      li.className = "recurring-row" + (item.active ? "" : " is-inactive");
      li.dataset.itemName = item.name;

      const info = document.createElement("div");
      info.className = "recurring-info";
      const title = document.createElement("strong");
      title.textContent = item.name + (item.active ? "" : "（已停用）");
      const sub = document.createElement("span");
      const bits = [
        item.type === "income" ? "收入" : "支出",
        frequencyLabel(item),
        item.expected_amount != null ? formatTWD(item.expected_amount) : null,
        item.category,
      ].filter(Boolean);
      sub.textContent = bits.join(" · ");
      info.appendChild(title);
      info.appendChild(sub);

      const actions = document.createElement("div");
      actions.className = "recurring-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-edit ri-edit";
      editBtn.textContent = "編輯";
      editBtn.addEventListener("click", function () { openRecurringForm(item); });

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "btn-edit ri-toggle";
      toggleBtn.textContent = item.active ? "停用" : "啟用";
      toggleBtn.addEventListener("click", function () { toggleRecurringActive(item); });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-danger ri-delete";
      delBtn.textContent = "刪除";
      delBtn.addEventListener("click", function () { deleteRecurring(item); });

      actions.appendChild(editBtn);
      actions.appendChild(toggleBtn);
      actions.appendChild(delBtn);
      li.appendChild(info);
      li.appendChild(actions);
      els.recurringList.appendChild(li);
    });
  }

  function readRecurringPayload() {
    const name = els.riName.value.trim();
    const dueDay = Number(els.riDueDay.value);
    const every = Number(els.riEvery.value);
    const keywords = splitKeywords(els.riKeywords.value);
    const matchCategory = blankToNull(els.riMatchCategory.value);
    const fallbackMin = els.riFallbackMin.value === "" ? null : Number(els.riFallbackMin.value);
    const fallbackMax = els.riFallbackMax.value === "" ? null : Number(els.riFallbackMax.value);
    const amount = els.riAmount.value === "" ? null : Number(els.riAmount.value);
    if (!name) return { error: "請輸入項目名稱。" };
    if (!Number.isInteger(dueDay) || dueDay < 1 || dueDay > 31) return { error: "每月幾號請填 1 到 31。" };
    if (!Number.isInteger(every) || every < 1 || every > 12) return { error: "多久一次請填 1 到 12 個月。" };
    if (every > 1 && !els.riAnchor.value) return { error: "每隔幾個月的項目，請選擇哪個月要繳。" };
    if (amount !== null && !(amount > 0)) return { error: "預計金額要大於 0，或留空。" };
    if (keywords.length === 0 && !matchCategory) return { error: "請至少填一個比對關鍵字，或選擇只用分類比對。" };
    if (fallbackMin !== null && fallbackMax !== null && fallbackMin > fallbackMax) {
      return { error: "備用金額的下限不能大於上限。" };
    }
    return {
      payload: {
        name: name,
        type: els.riType.value === "income" ? "income" : "expense",
        category: blankToNull(els.riCategory.value),
        payment_method: blankToNull(els.riPayment.value),
        due_day: dueDay,
        every_n_months: every,
        anchor_month: every > 1 ? els.riAnchor.value + "-01" : null,
        expected_amount: amount,
        match_keywords: keywords,
        exclude_keywords: splitKeywords(els.riExclude.value),
        match_category: matchCategory,
        fallback_amount_min: fallbackMin,
        fallback_amount_max: fallbackMax,
        sort_order: Number.isFinite(Number(els.riSort.value)) ? Math.trunc(Number(els.riSort.value)) : 100,
        active: els.riActive.checked,
      },
    };
  }

  async function submitRecurring(event) {
    event.preventDefault();
    const result = readRecurringPayload();
    if (result.error) {
      showError(els.riError, result.error);
      return;
    }
    showError(els.riError, "");
    els.riSubmit.disabled = true;
    try {
      let error;
      if (state.editingRecurringId) {
        const res = await state.client
          .from("recurring_items")
          .update(result.payload)
          .eq("id", state.editingRecurringId);
        error = res.error;
      } else {
        const res = await state.client.from("recurring_items").insert(result.payload);
        error = res.error;
      }
      if (error) throw error;
      const message = state.editingRecurringId ? "已更新固定項目。" : "已新增固定項目。";
      closeRecurringForm();
      await loadRecurring();
      showBanner(message, false);
    } catch (error) {
      console.error(error);
      showError(els.riError, "儲存失敗，請稍後再試。");
    } finally {
      els.riSubmit.disabled = false;
    }
  }

  async function toggleRecurringActive(item) {
    try {
      const { error } = await state.client
        .from("recurring_items")
        .update({ active: !item.active })
        .eq("id", item.id);
      if (error) throw error;
      await loadRecurring();
      showBanner(item.active ? "已停用「" + item.name + "」。" : "已啟用「" + item.name + "」。", false);
    } catch (error) {
      console.error(error);
      showBanner("更新失敗，請稍後再試。", true);
    }
  }

  async function deleteRecurring(item) {
    const ok = window.confirm("確定要刪除固定項目「" + item.name + "」嗎？\n只會刪除這個清單項目，不會動到任何記帳紀錄。");
    if (!ok) return;
    try {
      const { error } = await state.client.from("recurring_items").delete().eq("id", item.id);
      if (error) throw error;
      if (state.editingRecurringId === item.id) closeRecurringForm();
      await loadRecurring();
      showBanner("已刪除固定項目。", false);
    } catch (error) {
      console.error(error);
      showBanner("刪除失敗，請稍後再試。", true);
    }
  }

  // ---------------------------------------------------------------------------
  // 投資 (stock investment tracking)
  // Stock buys are not expenses and dividends are not income; they never touch
  // the transactions table or the monthly income/expense totals.
  // ---------------------------------------------------------------------------

  // ----- Investment tab ---------------------------------------------------
  // Stock buys are not expenses and dividends are not income; they live in
  // stock_trades, not transactions. Holdings use the moving-average cost
  // method (see the stock_holdings view). "本月投入投資" is buys minus sells.

  const ACTION_LABEL = { buy: "買進", sell: "賣出", dividend: "股利" };

  function round2(value) {
    return Math.round(value * 100) / 100;
  }

  function numOrNull(text) {
    const trimmed = String(text === undefined || text === null ? "" : text).trim();
    if (trimmed === "") return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : NaN;
  }

  function formatShares(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "0";
    return n.toLocaleString("zh-TW", { maximumFractionDigits: 6 });
  }

  function formatPrice(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return "—";
    return n.toLocaleString("zh-TW", { minimumFractionDigits: 2, maximumFractionDigits: 4 });
  }

  function signedTWD(value) {
    const n = Number(value) || 0;
    return (n > 0 ? "+" : "") + formatTWD(n);
  }

  function plClass(value) {
    const n = Number(value) || 0;
    return n > 0 ? "is-positive" : n < 0 ? "is-negative" : "";
  }

  // Mega Securities (兆豐證券) fee and tax estimates used by the trade form.
  // Edit these constants if the broker schedule changes; then bump APP_VERSION
  // and the ?v= query / <meta name="app-version"> in index.html.
  // Fee: floor(price × shares × FEE_RATE), then at least ODD_LOT_MIN_FEE when
  // shares < 1000, or BOARD_LOT_MIN_FEE when shares >= 1000.
  // Sell tax: floor(price × shares × rate); rate is ETF_TAX_RATE when the
  // symbol starts with "00", otherwise STOCK_TAX_RATE. Buys and dividends
  // have no tax. Amount: buy = floor(price×shares)+fee; sell = floor(price×
  // shares)−fee−tax. Clearing a field restores auto-fill (試算); a typed
  // value is kept (手動). While editing a saved trade, stored numbers stay
  // until shares or price change (see tradeEditFrozen).
  const FEE_RATE = 0.001425;
  const ODD_LOT_MIN_FEE = 1;
  const BOARD_LOT_MIN_FEE = 20;
  const ETF_TAX_RATE = 0.001;
  const STOCK_TAX_RATE = 0.003;

  function floorNum(value) {
    if (!Number.isFinite(value) || value <= 0) return 0;
    return Math.floor(value + 1e-9);
  }

  function isEtfSymbol(symbol) {
    return /^00/.test(String(symbol || "").trim());
  }

  function estimateGross(shares, price) {
    if (!Number.isFinite(shares) || !Number.isFinite(price) || shares <= 0 || price < 0) return null;
    return floorNum(shares * price);
  }

  function estimateFee(shares, price) {
    if (!Number.isFinite(shares) || !Number.isFinite(price) || shares <= 0 || price < 0) return null;
    const raw = floorNum(shares * price * FEE_RATE);
    const min = shares < 1000 ? ODD_LOT_MIN_FEE : BOARD_LOT_MIN_FEE;
    return Math.max(min, raw);
  }

  function estimateTax(action, symbol, shares, price) {
    if (action !== "sell") return 0;
    if (!Number.isFinite(shares) || !Number.isFinite(price) || shares <= 0 || price < 0) return null;
    const rate = isEtfSymbol(symbol) ? ETF_TAX_RATE : STOCK_TAX_RATE;
    return floorNum(shares * price * rate);
  }

  // Suggested total cash for a trade; null when it cannot be computed yet.
  // Buy = floor(price×shares) + fee; sell = floor(price×shares) − fee − tax.
  function computeTradeAmount(action, shares, price, fee, tax) {
    if (action === "dividend") return null;
    const gross = estimateGross(shares, price);
    if (gross === null) return null;
    const f = Number.isFinite(fee) ? fee : 0;
    const t = Number.isFinite(tax) ? tax : 0;
    const amount = action === "sell" ? gross - f - t : gross + f;
    return amount >= 0 ? amount : 0;
  }

  // Labels next to fee / tax / amount: 試算 means the value was auto-filled;
  // 手動 means the user typed (or cleared then typed) a value.
  function setEstimateMode(el, dirty) {
    if (!el) return;
    el.textContent = dirty ? "手動" : "試算";
    el.classList.toggle("is-auto", !dirty);
    el.classList.toggle("is-manual", dirty);
  }

  function updateEstimateLabels() {
    setEstimateMode(els.stFeeMode, state.tradeFeeDirty);
    setEstimateMode(els.stTaxMode, state.tradeTaxDirty);
    setEstimateMode(els.stAmountMode, state.tradeAmountDirty);
  }

  function updateTradeFormMode() {
    const action = els.stAction.value;
    const dividend = action === "dividend";
    els.stSharesLabel.textContent = dividend ? "股數（選填）" : "股數";
    const amountKind = dividend ? "收到的股利金額" : action === "sell" ? "實收金額" : "實付金額";
    const mode = els.stAmountMode;
    els.stAmountLabel.textContent = amountKind + " ";
    if (mode) els.stAmountLabel.appendChild(mode);
    setVisible(els.stFeeField, !dividend);
    setVisible(els.stTaxField, action === "sell");
    setVisible(els.stPeriodicField, action === "buy");
    setVisible(els.stAmountHint, !dividend);
    if (dividend) els.stPeriodic.checked = false;
    if (action !== "sell" && !state.tradeEditFrozen) els.stTax.value = "";
    if (dividend && !state.tradeEditFrozen) els.stFee.value = "";
  }

  // Fill fee, tax and amount from the estimator unless the field is dirty
  // (user-edited) or tradeEditFrozen (editing an existing trade and shares /
  // price have not changed yet).
  function autoFillTradeEstimates() {
    const action = els.stAction.value;
    const shares = numOrNull(els.stShares.value);
    const price = numOrNull(els.stPrice.value);
    const symbol = els.stSymbol.value;
    if (!state.tradeEditFrozen && !state.tradeFeeDirty) {
      if (action === "dividend") {
        els.stFee.value = "";
      } else {
        const fee = estimateFee(shares, price);
        els.stFee.value = fee === null ? "" : String(fee);
      }
    }
    if (!state.tradeEditFrozen && !state.tradeTaxDirty) {
      if (action !== "sell") {
        els.stTax.value = "";
      } else {
        const tax = estimateTax(action, symbol, shares, price);
        els.stTax.value = tax === null ? "" : String(tax);
      }
    }
    if (!state.tradeEditFrozen && !state.tradeAmountDirty) {
      const amount = computeTradeAmount(
        action,
        shares,
        price,
        numOrNull(els.stFee.value),
        numOrNull(els.stTax.value)
      );
      els.stAmount.value = amount === null || !(amount >= 0) ? "" : String(amount);
    }
    updateEstimateLabels();
  }

  function resetTradeForm() {
    state.editingTradeId = null;
    state.tradeAmountDirty = false;
    state.tradeFeeDirty = false;
    state.tradeTaxDirty = false;
    state.tradeEditFrozen = false;
    els.tradeForm.reset();
    els.stDate.value = todayISO();
    els.stAction.value = "buy";
    els.stPeriodic.checked = false;
    updateTradeFormMode();
    autoFillTradeEstimates();
    els.tradeFormTitle.textContent = "新增交易";
    els.stSubmit.textContent = "儲存交易";
    els.stCancel.hidden = true;
    showError(els.stError, "");
  }

  function renderSymbolSuggestions() {
    const symbols = new Set();
    state.holdings.forEach(function (h) { symbols.add(h.symbol); });
    state.trades.forEach(function (t) { symbols.add(t.symbol); });
    els.symbolSuggestions.innerHTML = "";
    Array.from(symbols).sort().forEach(function (symbol) {
      const option = document.createElement("option");
      option.value = symbol;
      els.symbolSuggestions.appendChild(option);
    });
  }

  function knownName(symbol) {
    const key = String(symbol || "").trim().toUpperCase();
    const h = state.holdings.find(function (x) { return String(x.symbol).toUpperCase() === key; });
    if (h && h.name) return h.name;
    const t = state.trades.find(function (x) { return String(x.symbol).toUpperCase() === key && x.name; });
    return t ? t.name : "";
  }

  function renderInvestSummary() {
    let cost = 0, value = 0, realized = 0, dividends = 0, unrealized = 0;
    state.holdings.forEach(function (h) {
      cost += Number(h.total_cost) || 0;
      realized += Number(h.realized_pl) || 0;
      dividends += Number(h.total_dividends) || 0;
      if (h.market_value !== null && h.market_value !== undefined) {
        value += Number(h.market_value) || 0;
        unrealized += Number(h.unrealized_pl) || 0;
      }
    });
    els.invCost.textContent = formatTWD(cost);
    els.invValue.textContent = formatTWD(value);
    els.invUnrealized.textContent = signedTWD(unrealized);
    els.invUnrealized.className = "stat-value " + plClass(unrealized);
    els.invRealized.textContent = signedTWD(realized);
    els.invRealized.className = "stat-value " + plClass(realized);
    els.invDividends.textContent = formatTWD(dividends);
  }

  function addCell(row, label, node, className) {
    const td = document.createElement("td");
    td.dataset.label = label;
    if (className) td.className = className;
    if (typeof node === "string") td.textContent = node;
    else td.appendChild(node);
    row.appendChild(td);
    return td;
  }

  function renderHoldings() {
    els.holdingsBody.innerHTML = "";
    const rows = state.holdings;
    els.holdingsEmpty.hidden = rows.length > 0;
    els.holdingsTable.hidden = rows.length === 0;
    rows.forEach(function (h) {
      const tr = document.createElement("tr");
      tr.dataset.symbol = h.symbol;

      const stock = document.createElement("div");
      stock.className = "holding-stock";
      const sym = document.createElement("strong");
      sym.textContent = h.symbol;
      stock.appendChild(sym);
      if (h.name) {
        const nm = document.createElement("span");
        nm.textContent = h.name;
        stock.appendChild(nm);
      }
      addCell(tr, "股票", stock, "col-stock");
      addCell(tr, "持有股數", formatShares(h.shares), "col-num");
      addCell(tr, "平均成本", h.avg_cost === null || h.avg_cost === undefined ? "—" : formatPrice(h.avg_cost), "col-num");

      const priceBox = document.createElement("div");
      priceBox.className = "price-edit";
      const input = document.createElement("input");
      input.type = "number";
      input.inputMode = "decimal";
      input.min = "0";
      input.step = "any";
      input.className = "price-input";
      input.setAttribute("aria-label", h.symbol + " 現價");
      input.value = h.current_price === null || h.current_price === undefined ? "" : String(Number(h.current_price));
      const save = document.createElement("button");
      save.type = "button";
      save.className = "btn-edit price-save";
      save.textContent = "更新";
      save.addEventListener("click", function () { savePrice(h.symbol, input.value); });
      input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          savePrice(h.symbol, input.value);
        }
      });
      priceBox.appendChild(input);
      priceBox.appendChild(save);
      if (h.price_updated_at) {
        const when = document.createElement("small");
        when.className = "price-when";
        when.textContent = "更新於 " + new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Taipei", month: "2-digit", day: "2-digit" })
          .format(new Date(h.price_updated_at)).replace("-", "/");
        priceBox.appendChild(when);
      }
      addCell(tr, "現價", priceBox, "col-price");

      addCell(tr, "總成本", formatTWD(h.total_cost), "col-num");
      addCell(tr, "市值", h.market_value === null || h.market_value === undefined ? "請輸入現價" : formatTWD(h.market_value), "col-num");

      const plBox = document.createElement("div");
      if (h.unrealized_pl === null || h.unrealized_pl === undefined) {
        plBox.textContent = "—";
      } else {
        const amt = document.createElement("span");
        amt.textContent = signedTWD(h.unrealized_pl);
        const pct = document.createElement("small");
        const pctNum = Number(h.unrealized_pl_pct);
        pct.textContent = Number.isFinite(pctNum) ? "（" + (pctNum > 0 ? "+" : "") + pctNum.toFixed(2) + "%）" : "";
        plBox.appendChild(amt);
        plBox.appendChild(pct);
        plBox.className = plClass(h.unrealized_pl);
      }
      addCell(tr, "未實現損益", plBox, "col-num col-pl");

      const realized = document.createElement("span");
      realized.textContent = signedTWD(h.realized_pl);
      realized.className = plClass(h.realized_pl);
      addCell(tr, "已實現損益", realized, "col-num");
      addCell(tr, "累計股利", formatTWD(h.total_dividends), "col-num");
      els.holdingsBody.appendChild(tr);
    });
  }

  function renderTrades() {
    els.tradeList.innerHTML = "";
    const rows = state.trades;
    els.tradeEmpty.hidden = rows.length > 0;
    rows.forEach(function (t) {
      const li = document.createElement("li");
      li.className = "trade-item is-" + t.action;
      li.dataset.tradeId = t.id;

      const head = document.createElement("div");
      head.className = "trade-head";
      const date = document.createElement("span");
      date.className = "trade-date";
      date.textContent = formatDateLabel(t.date);
      const tag = document.createElement("span");
      tag.className = "tag-trade is-" + t.action;
      tag.textContent = ACTION_LABEL[t.action] || t.action;
      const sym = document.createElement("strong");
      sym.textContent = t.symbol + (t.name ? " " + t.name : "");
      head.appendChild(date);
      head.appendChild(tag);
      head.appendChild(sym);
      if (t.is_periodic) {
        const per = document.createElement("span");
        per.className = "tag-periodic";
        per.textContent = "定期定額";
        head.appendChild(per);
      }

      const amount = document.createElement("div");
      amount.className = "trade-amount";
      amount.textContent = (t.action === "buy" ? "-" : "+") + formatTWD(t.amount);

      const detail = document.createElement("div");
      detail.className = "trade-detail";
      const bits = [];
      if (t.shares !== null && t.shares !== undefined) {
        bits.push(formatShares(t.shares) + " 股" + (t.price !== null && t.price !== undefined ? " × " + formatPrice(t.price) : ""));
      }
      if (Number(t.fee)) bits.push("手續費 " + formatTWD(t.fee));
      if (Number(t.tax)) bits.push("交易稅 " + formatTWD(t.tax));
      if (t.note) bits.push(t.note);
      detail.textContent = bits.join(" · ");

      const actions = document.createElement("div");
      actions.className = "tx-actions";
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn-edit trade-edit";
      editBtn.textContent = "編輯";
      editBtn.addEventListener("click", function () { startEditTrade(t); });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-danger trade-delete";
      delBtn.textContent = "刪除";
      delBtn.addEventListener("click", function () { deleteTrade(t); });
      actions.appendChild(editBtn);
      actions.appendChild(delBtn);

      li.appendChild(head);
      li.appendChild(amount);
      if (bits.length) li.appendChild(detail);
      li.appendChild(actions);
      els.tradeList.appendChild(li);
    });
  }

  async function loadInvestMonth() {
    let query = state.client.from("stock_monthly_invested").select("month,net_invested");
    if (state.month) query = query.eq("month", state.month + "-01");
    const { data, error } = await query;
    if (error) throw error;
    let total = 0;
    (data || []).forEach(function (row) { total += Number(row.net_invested) || 0; });
    els.sumInvest.textContent = formatTWD(total);
  }

  async function loadInvest() {
    const [tradesRes, holdingsRes] = await Promise.all([
      state.client
        .from("stock_trades")
        .select("*")
        .order("date", { ascending: false })
        .order("created_at", { ascending: false }),
      state.client.from("stock_holdings").select("*").order("symbol"),
    ]);
    if (tradesRes.error) throw tradesRes.error;
    if (holdingsRes.error) throw holdingsRes.error;
    state.trades = tradesRes.data || [];
    state.holdings = holdingsRes.data || [];
    renderInvestSummary();
    renderHoldings();
    renderTrades();
    renderSymbolSuggestions();
    await loadInvestMonth();
  }

  async function savePrice(symbol, rawValue) {
    const price = numOrNull(rawValue);
    if (price === null || Number.isNaN(price) || price < 0) {
      showBanner("請輸入正確的現價（數字，不能是負數）。", true);
      return;
    }
    try {
      const { error } = await state.client.from("stock_prices").upsert(
        {
          user_id: state.session.user.id,
          symbol: symbol,
          current_price: price,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,symbol" }
      );
      if (error) throw error;
      await loadInvest();
      showBanner("已更新 " + symbol + " 的現價。", false);
    } catch (error) {
      console.error(error);
      showBanner("現價更新失敗，請稍後再試。", true);
    }
  }

  function readTradePayload() {
    const action = els.stAction.value;
    const symbol = els.stSymbol.value.trim().toUpperCase();
    const date = els.stDate.value;
    const shares = numOrNull(els.stShares.value);
    const price = numOrNull(els.stPrice.value);
    const fee = numOrNull(els.stFee.value);
    const tax = numOrNull(els.stTax.value);
    const amount = numOrNull(els.stAmount.value);
    if (!date) return { error: "請選擇日期。" };
    if (!symbol) return { error: "請輸入股票代號。" };
    if ([shares, price, fee, tax, amount].some(function (v) { return Number.isNaN(v); })) {
      return { error: "請檢查數字欄位，只能填數字。" };
    }
    if (action !== "dividend") {
      if (shares === null || !(shares > 0)) return { error: "請輸入大於 0 的股數。" };
      if (price === null || price < 0) return { error: "請輸入單價。" };
    } else if (shares !== null && !(shares > 0)) {
      return { error: "股數要大於 0，或留空。" };
    }
    if ((fee !== null && fee < 0) || (tax !== null && tax < 0)) return { error: "手續費和交易稅不能是負數。" };
    if (amount === null || !(amount > 0)) return { error: "請輸入大於 0 的總金額。" };
    return {
      payload: {
        date: date,
        symbol: symbol,
        name: blankToNull(els.stName.value),
        action: action,
        shares: shares,
        price: price,
        fee: action === "dividend" ? 0 : fee === null ? 0 : fee,
        tax: action === "sell" ? (tax === null ? 0 : tax) : 0,
        amount: amount,
        is_periodic: action === "buy" && els.stPeriodic.checked,
        note: blankToNull(els.stNote.value),
      },
    };
  }

  async function submitTrade(event) {
    event.preventDefault();
    const result = readTradePayload();
    if (result.error) {
      showError(els.stError, result.error);
      return;
    }
    showError(els.stError, "");
    els.stSubmit.disabled = true;
    try {
      let error;
      const wasEditing = Boolean(state.editingTradeId);
      if (wasEditing) {
        const res = await state.client.from("stock_trades").update(result.payload).eq("id", state.editingTradeId);
        error = res.error;
      } else {
        const res = await state.client.from("stock_trades").insert(result.payload);
        error = res.error;
      }
      if (error) throw error;
      resetTradeForm();
      await loadInvest();
      showBanner(wasEditing ? "已更新這筆交易。" : "已新增一筆交易。", false);
    } catch (error) {
      console.error(error);
      showError(els.stError, "儲存失敗，請稍後再試。");
    } finally {
      els.stSubmit.disabled = false;
    }
  }

  function startEditTrade(t) {
    state.editingTradeId = t.id;
    // Keep stored fee, tax and amount until the user changes shares or price.
    state.tradeEditFrozen = true;
    state.tradeFeeDirty = true;
    state.tradeTaxDirty = true;
    state.tradeAmountDirty = true;
    els.stAction.value = t.action;
    updateTradeFormMode();
    els.stDate.value = t.date;
    els.stSymbol.value = t.symbol;
    els.stName.value = t.name || "";
    els.stShares.value = t.shares === null || t.shares === undefined ? "" : Number(t.shares);
    els.stPrice.value = t.price === null || t.price === undefined ? "" : Number(t.price);
    els.stFee.value = t.fee === null || t.fee === undefined ? "" : String(Number(t.fee));
    els.stTax.value = t.tax === null || t.tax === undefined ? "" : String(Number(t.tax));
    els.stAmount.value = Number(t.amount);
    els.stPeriodic.checked = Boolean(t.is_periodic);
    els.stNote.value = t.note || "";
    updateEstimateLabels();
    els.tradeFormTitle.textContent = "編輯交易";
    els.stSubmit.textContent = "儲存變更";
    els.stCancel.hidden = false;
    showError(els.stError, "");
    els.tradeForm.scrollIntoView({ behavior: "smooth", block: "start" });
    els.stShares.focus({ preventScroll: true });
  }

  async function deleteTrade(t) {
    const label = formatDateLabel(t.date) + " " + (ACTION_LABEL[t.action] || "") + " " + t.symbol + " " + formatTWD(t.amount);
    const ok = window.confirm("確定要刪除這筆交易嗎？\n" + label + "\n此動作無法復原。");
    if (!ok) return;
    try {
      const { error } = await state.client.from("stock_trades").delete().eq("id", t.id);
      if (error) throw error;
      if (state.editingTradeId === t.id) resetTradeForm();
      await loadInvest();
      showBanner("已刪除這筆交易。", false);
    } catch (error) {
      console.error(error);
      showBanner("刪除失敗，請稍後再試。", true);
    }
  }

  async function refreshAll() {
    const parts = [
      ["分類與支付方式", loadLookups],
      ["記帳紀錄", loadTransactions],
      ["月結算", loadMonthly],
      ["代墊結算", loadSummary],
      ["固定項目", loadChecklist],
      ["投資", loadInvest],
    ];
    const settled = await Promise.allSettled(parts.map(function (part) { return part[1](); }));
    const failed = [];
    settled.forEach(function (res, i) {
      if (res.status === "rejected") {
        console.error("[data] failed: " + parts[i][0], res.reason);
        failed.push(parts[i][0]);
      }
    });
    if (failed.length === 0) {
      console.log("[data] loaded");
      return;
    }
    // Keep the signed-in view; a data problem is not a login failure.
    if (state.session) setLoggedIn(state.session);
    showBanner("你已登入，但「" + failed.join("、") + "」載入失敗，請重新整理頁面再試。", true);
  }

  // supabase-js can deadlock if other Supabase calls run inside onAuthStateChange.
  // Defer data loading so the auth callback can finish first.
  let refreshTimer = null;
  function queueRefreshAll() {
    if (refreshTimer !== null) {
      window.clearTimeout(refreshTimer);
    }
    refreshTimer = window.setTimeout(function () {
      refreshTimer = null;
      refreshAll();
    }, 0);
  }

  function resetTransactionForm() {
    state.editingId = null;
    els.txForm.reset();
    els.txDate.value = todayISO();
    state.txType = "expense";
    setTxType("expense");
    updateAdvanceMode();
    els.formTitle.textContent = "新增紀錄";
    els.txSubmit.textContent = "儲存";
    els.txCancel.hidden = true;
    showError(els.txError, "");
  }

  function startEdit(row) {
    state.editingId = row.id;
    els.txDate.value = row.date || todayISO();
    els.txAmount.value = row.amount;
    els.txAdvance.value = ADVANCE_TYPES.indexOf(row.advance_type) >= 0 ? row.advance_type : "";
    setTxType(categoryType(row.category) === "income" ? "income" : "expense");
    updateAdvanceMode();
    els.txCategory.value = row.category || "";
    els.txPayment.value = row.payment_method || "";
    els.txPerson.value = row.person || "";
    els.txNote1.value = row.note1 || "";
    els.txNote2.value = row.note2 || "";
    els.formTitle.textContent = "編輯紀錄";
    els.txSubmit.textContent = "儲存變更";
    els.txCancel.hidden = false;
    showError(els.txError, "");
    setView("new");
    els.txAmount.focus();
  }

  function readFormPayload() {
    const date = els.txDate.value;
    const amount = Number(els.txAmount.value);
    const category = blankToNull(els.txCategory.value);
    const advanceType = blankToNull(els.txAdvance.value);
    const person = blankToNull(els.txPerson.value);
    if (!date) return { error: "請選擇日期。" };
    if (!Number.isFinite(amount) || amount <= 0) return { error: "請輸入大於 0 的金額。" };
    if (advanceType && !person) return { error: "代墊需要填寫對象（例如公司、朋友的名字）。" };
    if (!advanceType && !category) return { error: "請選擇分類。" };
    return {
      payload: {
        date: date,
        amount: amount,
        category: category,
        payment_method: blankToNull(els.txPayment.value),
        person: person,
        advance_type: advanceType,
        note1: blankToNull(els.txNote1.value),
        note2: blankToNull(els.txNote2.value),
      },
    };
  }

  async function submitTransaction(event) {
    event.preventDefault();
    const result = readFormPayload();
    if (result.error) {
      showError(els.txError, result.error);
      return;
    }
    showError(els.txError, "");
    showBanner("");
    els.txSubmit.disabled = true;
    try {
      let error;
      if (state.editingId) {
        const res = await state.client
          .from("transactions")
          .update(result.payload)
          .eq("id", state.editingId);
        error = res.error;
      } else {
        const res = await state.client.from("transactions").insert(result.payload);
        error = res.error;
      }
      if (error) throw error;
      const savedMessage = state.editingId ? "已更新這筆紀錄。" : "已新增一筆紀錄。";
      resetTransactionForm();
      await Promise.all([loadLookups(), loadTransactions(), loadMonthly(), loadSummary(), loadChecklistTx()]);
      showBanner(savedMessage, false);
      setView("list");
    } catch (error) {
      console.error(error);
      showError(els.txError, "儲存失敗，請稍後再試。");
    } finally {
      els.txSubmit.disabled = false;
    }
  }

  async function deleteTransaction(row) {
    const label = formatDateLabel(row.date) + " " + formatTWD(row.amount);
    const ok = window.confirm("確定要刪除這筆紀錄嗎？\n" + label + "\n此動作無法復原。");
    if (!ok) return;
    try {
      const { error } = await state.client.from("transactions").delete().eq("id", row.id);
      if (error) throw error;
      if (state.editingId === row.id) resetTransactionForm();
      await Promise.all([loadLookups(), loadTransactions(), loadMonthly(), loadSummary(), loadChecklistTx()]);
      showBanner("已刪除這筆紀錄。", false);
    } catch (error) {
      console.error(error);
      showBanner("刪除失敗，請稍後再試。", true);
    }
  }

  function withTimeout(promise, ms) {
    return new Promise(function (resolve, reject) {
      const timer = window.setTimeout(function () {
        reject(new Error("login timeout"));
      }, ms);
      promise.then(
        function (value) { window.clearTimeout(timer); resolve(value); },
        function (error) { window.clearTimeout(timer); reject(error); }
      );
    });
  }

  async function handleLogin(event) {
    event.preventDefault();
    showError(els.loginError, "");
    const email = els.loginEmail.value.trim();
    const password = els.loginPassword.value;
    if (!email || !password) {
      showError(els.loginError, "請輸入電子郵件和密碼。");
      return;
    }
    els.loginSubmit.disabled = true;
    els.loginSubmit.textContent = "登入中…";
    console.log("[auth] signing in");
    try {
      const { data, error } = await withTimeout(
        state.client.auth.signInWithPassword({ email: email, password: password }),
        LOGIN_TIMEOUT_MS
      );
      if (error) throw error;
      if (!data || !data.session) {
        showError(els.loginError, "登入已送出，但尚未取得登入狀態，請再試一次。");
        return;
      }
      console.log("[auth] signed in");
      // Switch views from the sign-in result itself, not only from the auth callback.
      setLoggedIn(data.session);
      setView("new");
      window.scrollTo(0, 0);
      console.log("[view] app shown");
      queueRefreshAll();
    } catch (error) {
      console.error("[auth] sign-in failed", error);
      if (error && error.message === "login timeout") {
        showError(els.loginError, "登入逾時，請檢查網路連線後再試一次。");
      } else {
        showError(els.loginError, authErrorMessage(error));
      }
    } finally {
      els.loginSubmit.disabled = false;
      els.loginSubmit.textContent = "登入";
    }
  }

  async function handleLogout() {
    try {
      const { error } = await state.client.auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.error(error);
      showBanner("登出失敗，請稍後再試。", true);
    }
  }

  function bindEvents() {
    els.loginForm.addEventListener("submit", handleLogin);
    els.logoutBtn.addEventListener("click", handleLogout);
    els.txForm.addEventListener("submit", submitTransaction);
    els.typeButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTxType(btn.dataset.type);
      });
    });
    els.txAdvance.addEventListener("change", updateAdvanceMode);
    els.tradeForm.addEventListener("submit", submitTrade);
    els.stCancel.addEventListener("click", resetTradeForm);
    els.stAction.addEventListener("change", function () {
      updateTradeFormMode();
      autoFillTradeEstimates();
    });
    [els.stShares, els.stPrice].forEach(function (input) {
      input.addEventListener("input", function () {
        // Changing shares or price re-enables estimates, including in edit mode.
        state.tradeEditFrozen = false;
        state.tradeFeeDirty = false;
        state.tradeTaxDirty = false;
        state.tradeAmountDirty = false;
        autoFillTradeEstimates();
      });
    });
    els.stFee.addEventListener("input", function () {
      state.tradeFeeDirty = els.stFee.value.trim() !== "";
      if (!state.tradeFeeDirty) autoFillTradeEstimates();
      else {
        if (!state.tradeAmountDirty && !state.tradeEditFrozen) {
          const amount = computeTradeAmount(
            els.stAction.value,
            numOrNull(els.stShares.value),
            numOrNull(els.stPrice.value),
            numOrNull(els.stFee.value),
            numOrNull(els.stTax.value)
          );
          els.stAmount.value = amount === null || !(amount >= 0) ? "" : String(amount);
        }
        updateEstimateLabels();
      }
    });
    els.stTax.addEventListener("input", function () {
      state.tradeTaxDirty = els.stTax.value.trim() !== "";
      if (!state.tradeTaxDirty) autoFillTradeEstimates();
      else {
        if (!state.tradeAmountDirty && !state.tradeEditFrozen) {
          const amount = computeTradeAmount(
            els.stAction.value,
            numOrNull(els.stShares.value),
            numOrNull(els.stPrice.value),
            numOrNull(els.stFee.value),
            numOrNull(els.stTax.value)
          );
          els.stAmount.value = amount === null || !(amount >= 0) ? "" : String(amount);
        }
        updateEstimateLabels();
      }
    });
    els.stAmount.addEventListener("input", function () {
      // A typed amount stops auto-calculation; clearing the field turns it back on.
      state.tradeAmountDirty = els.stAmount.value.trim() !== "";
      if (!state.tradeAmountDirty) autoFillTradeEstimates();
      else updateEstimateLabels();
    });
    els.stSymbol.addEventListener("change", function () {
      if (!els.stName.value.trim()) els.stName.value = knownName(els.stSymbol.value);
    });
    els.stSymbol.addEventListener("input", function () {
      autoFillTradeEstimates();
    });
    els.checklistMonth.addEventListener("change", function () {
      changeChecklistMonth(els.checklistMonth.value);
    });
    els.checklistToday.addEventListener("click", function () {
      changeChecklistMonth(currentMonth());
    });
    els.recurringManageToggle.addEventListener("click", function () {
      setManageOpen(els.recurringManage.hidden);
    });
    els.recurringAddBtn.addEventListener("click", function () { openRecurringForm(null); });
    els.riForm.addEventListener("submit", submitRecurring);
    els.riCancel.addEventListener("click", closeRecurringForm);
    els.riEvery.addEventListener("input", updateAnchorField);
    els.riType.addEventListener("change", function () {
      fillRecurringSelects(els.riCategory.value, els.riPayment.value, els.riMatchCategory.value);
    });
    els.txCancel.addEventListener("click", function () {
      resetTransactionForm();
    });
    els.tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setView(btn.dataset.view);
      });
    });
    els.monthFilter.addEventListener("change", async function () {
      state.month = els.monthFilter.value || "";
      try {
        await Promise.all([loadTransactions(), loadMonthly()]);
      } catch (error) {
        console.error(error);
        showBanner("紀錄載入失敗，請稍後再試。", true);
      }
    });
    els.monthAll.addEventListener("click", async function () {
      state.month = "";
      els.monthFilter.value = "";
      try {
        await Promise.all([loadTransactions(), loadMonthly()]);
      } catch (error) {
        console.error(error);
        showBanner("紀錄載入失敗，請稍後再試。", true);
      }
    });
  }

  async function start() {
    state.personNames = [];
    try {
      state.client = createClient();
    } catch (error) {
      console.error(error);
      document.body.innerHTML = "<p style=\"padding:2rem;font-family:sans-serif;\">無法載入記帳頁面，請稍後再試。</p>";
      return;
    }

    bindEvents();
    checkForNewVersion();
    els.txDate.value = todayISO();
    els.monthFilter.value = state.month;
    els.checklistMonth.value = state.checklistMonth;
    resetTradeForm();
    setManageOpen(false);
    setView("new");

    state.client.auth.onAuthStateChange(function (event, session) {
      console.log("[auth] event " + event + (session ? " (session)" : " (no session)"));
      if (session) {
        const wasLoggedOut = !els.appView || els.appView.hidden;
        setLoggedIn(session);
        if (event === "SIGNED_IN" || event === "INITIAL_SESSION" || wasLoggedOut) {
          queueRefreshAll();
        }
      } else {
        setLoggedOut();
      }
    });
  }

  // GitHub Pages may cache index.html (Cache-Control max-age=600). Compare
  // a no-store fetch of index.html against the in-memory <meta name="app-version">
  // and offer a hard reload when they differ. Assets are cache-busted with ?v=.
  async function checkForNewVersion() {
    try {
      const res = await fetch("index.html?t=" + Date.now(), { cache: "no-store" });
      if (!res.ok) return;
      const html = await res.text();
      const match = html.match(/<meta name="app-version" content="([^"]+)"/);
      const loaded = document.querySelector('meta[name="app-version"]');
      if (match && (!loaded || match[1] !== loaded.content)) {
        showBanner("網站有新版本，請按這裡重新載入。", true);
        els.banner.style.cursor = "pointer";
        els.banner.addEventListener("click", function () {
          window.location.href = window.location.pathname + "?r=" + Date.now();
        });
      }
    } catch (error) {
      console.warn("[app] version check skipped", error);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }

  // Expose a few helpers for sanity checks without affecting the UI.
  window.__accountingApp = {
    formatTWD: formatTWD,
    formatDateLabel: formatDateLabel,
    monthBounds: monthBounds,
    todayISO: todayISO,
    blankToNull: blankToNull,
    authErrorMessage: authErrorMessage,
    ADVANCE_TYPES: ADVANCE_TYPES,
    isDueMonth: isDueMonth,
    findMatches: findMatches,
    itemStatus: itemStatus,
    computeTradeAmount: computeTradeAmount,
    estimateFee: estimateFee,
    estimateTax: estimateTax,
    estimateGross: estimateGross,
    FEE_RATE: FEE_RATE,
    ODD_LOT_MIN_FEE: ODD_LOT_MIN_FEE,
    BOARD_LOT_MIN_FEE: BOARD_LOT_MIN_FEE,
  };
})();
