(function () {
  "use strict";

  const APP_VERSION = "8.3-preview";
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
      dash: document.getElementById("view-dash"),
      trips: document.getElementById("view-trips"),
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
    txTrip: document.getElementById("tx-trip"),
    txTime: document.getElementById("tx-time"),
    tagInput: document.getElementById("tx-tag-input"),
    txOrig: document.getElementById("tx-orig"),
    splitOn: document.getElementById("split-on"),
    tplSave: document.getElementById("tpl-save"),
    searchQ: document.getElementById("search-q"),
    searchType: document.getElementById("search-type"),
    searchCategory: document.getElementById("search-category"),
    searchTrip: document.getElementById("search-trip"),
    searchResult: document.getElementById("search-result"),
    dashMonth: document.getElementById("dash-month"),
    dashKpis: document.getElementById("dash-kpis"),
    dashCats: document.getElementById("dash-cats"),
    dashTrend: document.getElementById("dash-trend"),
    tripList: document.getElementById("trip-list"),
    tripEmpty: document.getElementById("trip-empty"),
    tripDetail: document.getElementById("trip-detail"),
    tripForm: document.getElementById("trip-form"),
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
    allTx: [],
    trips: [],
    templates: [],
    noteStats: null,
    recentSaved: [],
    dashMonth: currentMonth(),
    tripDetailId: null,
    editingTripId: null,
    tripManual: false,
    timeManual: false,
    lastSplitInfo: null,
    splitMembers: [],
    membersByGroup: new Map(),
    tagStats: new Map(),
    formTags: [],
    tagFilter: "",
    expandedGroups: new Set(),
    editingGroup: null,
    catAuto: false,
    payAuto: false,
    amtAuto: false,
    amtManual: false,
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
    state.allTx = [];
    state.trips = [];
    state.templates = [];
    state.recentSaved = [];
    state.tripDetailId = null;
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
    if (view === "dash" && state.session) renderDashboard();
    if (view === "trips" && state.session) renderTrips();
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
    if (els.splitOn) updateSplitVisibility();
  }

  function updateAdvanceMode() {
    const advance = isAdvanceSelected();
    setVisible(els.advanceHint, advance);
    els.categoryLabel.textContent = advance ? "分類（選填）" : "分類";
    renderCategoryOptions();
    if (els.splitOn) updateSplitVisibility();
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
    const rows = visibleRows();
    state.transactions = rows;
    // A split group is shown as ONE main row (details expand on click).
    const entries = [];
    const seen = new Set();
    rows.forEach(function (r) {
      if (r.split_group) {
        if (seen.has(r.split_group)) return;
        seen.add(r.split_group);
        entries.push({ group: groupInfo(r.split_group) });
      } else {
        entries.push({ row: r });
      }
    });
    els.listEmpty.hidden = entries.length > 0;
    els.listEmpty.textContent = filtersActive() ? "找不到符合條件的紀錄。" : "這個期間還沒有紀錄。";
    renderSearchResult(rows, entries.length);
    renderTagBar();
    entries.forEach(function (e) {
      els.txList.appendChild(e.group ? groupItem(e.group) : rowItem(e.row));
    });
  }

  function timeEl(dateEl, row) {
    dateEl.textContent = formatDateLabel(row.date);
    if (row.entry_time) {
      const t = document.createElement("span");
      t.className = "tx-time";
      t.textContent = timeLabel(row.entry_time);
      dateEl.appendChild(t);
    }
  }

  function tagPills(tags) {
    const box = el("div", "tx-tags");
    (tags || []).forEach(function (t) {
      const b = el("button", "tag-pill", "#" + t);
      b.type = "button";
      b.dataset.tag = t;
      b.title = "只看這個標籤";
      b.addEventListener("click", function () { setTagFilter(t); });
      box.appendChild(b);
    });
    return box;
  }

  function actionButtons(onEdit, onDelete, extra) {
    const actions = document.createElement("div");
    actions.className = "tx-actions";
    if (extra) actions.appendChild(extra);
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-edit";
    editBtn.textContent = "編輯";
    editBtn.addEventListener("click", onEdit);
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-danger";
    deleteBtn.textContent = "刪除";
    deleteBtn.addEventListener("click", onDelete);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);
    return actions;
  }

  function rowItem(row) {
    const item = document.createElement("li");
    item.className = "tx-item";

    const dateEl = document.createElement("div");
    dateEl.className = "tx-date";
    timeEl(dateEl, row);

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
    const trip = row.trip_id ? tripById(row.trip_id) : null;
    if (trip) {
      const tag = document.createElement("span");
      tag.className = "tag-trip";
      tag.textContent = trip.name;
      meta.appendChild(tag);
      meta.appendChild(document.createTextNode(" "));
    }
    const bits = [row.advance_type, row.person, row.category, row.payment_method].filter(Boolean);
    if (row.orig_amount && row.orig_currency) bits.push(row.orig_currency + " " + Number(row.orig_amount).toLocaleString("zh-TW"));
    meta.appendChild(document.createTextNode((isAdvance || isIncome ? " " : "") + bits.join(" · ")));

    item.appendChild(dateEl);
    item.appendChild(meta);
    item.appendChild(amountEl);
    if (row.note1) item.appendChild(el("div", "tx-notes", row.note1));
    // Old 備註 2 content is kept and shown read-only.
    if (row.note2) item.appendChild(el("div", "tx-notes tx-note2", "舊備註 2：" + row.note2));
    if (row.tags && row.tags.length) item.appendChild(tagPills(row.tags));
    item.appendChild(actionButtons(function () { startEdit(row); }, function () { deleteTransaction(row); }));
    return item;
  }

  function groupItem(g) {
    const head = g.head;
    const item = document.createElement("li");
    item.className = "tx-item is-expense is-group";
    item.dataset.group = g.id;
    const open = state.expandedGroups.has(g.id);

    const dateEl = document.createElement("div");
    dateEl.className = "tx-date";
    timeEl(dateEl, head);

    const meta = document.createElement("div");
    meta.className = "tx-meta";
    const tag = document.createElement("span");
    tag.className = "tag-split";
    tag.textContent = "分攤";
    meta.appendChild(tag);
    meta.appendChild(document.createTextNode(" "));
    const trip = head.trip_id ? tripById(head.trip_id) : null;
    if (trip) {
      const t2 = document.createElement("span");
      t2.className = "tag-trip";
      t2.textContent = trip.name;
      meta.appendChild(t2);
      meta.appendChild(document.createTextNode(" "));
    }
    const cats = [];
    [g.own, g.treat].forEach(function (r) { if (r && r.category && cats.indexOf(r.category) < 0) cats.push(r.category); });
    meta.appendChild(document.createTextNode([cats.join("＋"), head.payment_method].filter(Boolean).join(" · ")));

    const amountEl = el("div", "tx-amount", formatTWD(g.mine));
    amountEl.title = "我的支出（含請客）";

    const summary = el("div", "tx-notes tx-group-summary",
      (head.note1 || cats[0] || "分攤") + "・分攤 " + g.people + " 人・總額 " + formatTWD(g.total) + "・我的支出 " + formatTWD(g.mine));

    const detail = el("div", "split-detail");
    detail.hidden = !open;
    if (g.own) detail.appendChild(el("div", "", "我的份（" + (g.own.category || "") + "）　" + formatTWD(g.own.amount)));
    if (g.treat) {
      const unpriced = g.members.filter(function (m) { return m.amount === null || m.amount === undefined; });
      detail.appendChild(el("div", "", "人情支出（" + (g.treat.category || "") + "）　" + formatTWD(g.treat.amount) +
        (unpriced.length ? "　含我的份和未計價的請客" : "")));
    }
    g.members.forEach(function (m) {
      const priced = m.amount !== null && m.amount !== undefined;
      detail.appendChild(el("div", "split-member", "請客・" + m.person + "　" + (priced ? formatTWD(m.amount) : "（沒有填金額）")));
    });
    g.advances.forEach(function (r) {
      detail.appendChild(el("div", "split-adv", "要還我・" + (r.person || "") + "　" + formatTWD(r.amount)));
    });
    if (head.note2) detail.appendChild(el("div", "tx-note2", "舊備註 2：" + head.note2));

    const toggle = el("button", "btn-link split-toggle", open ? "收合明細" : "展開明細");
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.addEventListener("click", function () {
      const nowOpen = detail.hidden;
      detail.hidden = !nowOpen;
      if (nowOpen) state.expandedGroups.add(g.id); else state.expandedGroups.delete(g.id);
      toggle.textContent = nowOpen ? "收合明細" : "展開明細";
      toggle.setAttribute("aria-expanded", nowOpen ? "true" : "false");
    });

    item.appendChild(dateEl);
    item.appendChild(meta);
    item.appendChild(amountEl);
    item.appendChild(summary);
    if (head.tags && head.tags.length) item.appendChild(tagPills(head.tags));
    item.appendChild(detail);
    item.appendChild(actionButtons(function () { startEditGroup(g); }, function () { deleteSplitGroup(g.id); }, toggle));
    return item;
  }

  // Everything that belongs to one split group (all rows share split_group).
  function groupInfo(gid) {
    const rows = (state.allTx || []).filter(function (r) { return r.split_group === gid; });
    const members = state.membersByGroup.get(gid) || [];
    const advances = rows.filter(function (r) { return r.advance_type; });
    const exp = rows.filter(function (r) { return !r.advance_type; });
    let own = exp.find(function (r) { return r.split_role === "own"; }) || null;
    const treat = exp.find(function (r) { return r.split_role === "treat"; }) || null;
    if (!own && !treat && exp.length) own = exp[0]; // groups saved by older preview builds
    const total = rows.reduce(function (sum, r) { return sum + Number(r.amount); }, 0);
    const mine = exp.reduce(function (sum, r) { return sum + Number(r.amount); }, 0);
    const people = new Set();
    advances.forEach(function (r) { people.add(r.person); });
    members.forEach(function (m) { people.add(m.person); });
    return { id: gid, rows: rows, members: members, advances: advances, own: own, treat: treat,
      total: round2(total), mine: round2(mine), head: own || treat || rows[0], people: people.size + 1 };
  }

  function renderSummary() {
    els.advanceList.innerHTML = "";
    const rows = state.summary || [];
    els.advanceEmpty.hidden = rows.length > 0;
    const open = rows.filter(function (r) { return Math.abs(Number(r.net) || 0) >= 0.005 || Number(r.they_owe_me) || Number(r.i_owe_them); });
    const settled = rows.filter(function (r) { return open.indexOf(r) < 0; });
    open.sort(function (a, b) { return Math.abs(Number(b.net)) - Math.abs(Number(a.net)); });
    open.forEach(function (row) {
      const card = document.createElement("article");
      card.className = "advance-card";
      card.dataset.person = row.person || "";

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
      addRow(net > 0 ? "淨額（他還要給你）" : net < 0 ? "淨額（你還要給他）" : "淨額", row.net, netClass);

      const actions = el("div", "advance-actions");
      const detailBtn = el("button", "btn btn-tiny", "明細");
      detailBtn.type = "button";
      const detail = el("ul", "advance-detail");
      detail.hidden = true;
      detailBtn.addEventListener("click", function () {
        if (detail.hidden) {
          detail.innerHTML = "";
          advanceRowsFor(row.person).slice(0, 30).forEach(function (r) {
            detail.appendChild(el("li", "", formatDateLabel(r.date) + "　" + r.advance_type + "　" + formatTWD(r.amount) + (r.note1 ? "　" + r.note1 : "")));
          });
        }
        detail.hidden = !detail.hidden;
      });
      actions.appendChild(detailBtn);
      if (Math.abs(net) >= 0.005) {
        const settleBtn = el("button", "btn btn-tiny btn-settle", "結清");
        settleBtn.type = "button";
        settleBtn.addEventListener("click", function () { settleUp(row.person, net); });
        actions.appendChild(settleBtn);
      }

      card.appendChild(title);
      card.appendChild(list);
      card.appendChild(actions);
      card.appendChild(detail);
      els.advanceList.appendChild(card);
    });
    if (settled.length) {
      els.advanceList.appendChild(el("p", "panel-help advance-settled", "已結清：" + settled.map(function (r) { return r.person; }).join("、")));
    }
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
    renderFilterOptions();
  }

  // v8: the list is filtered on the client from every record (search, filters, dashboard share it).
  async function loadTransactions() {
    await loadAllTx();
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

  // Mega Securities (兆豐證券) fee schedule, matching the user's four 0050 trades.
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
      ["旅行", loadTrips],
      ["常用", loadTemplates],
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
    state.editingGroup = null;
    els.txForm.reset();
    els.txDate.value = todayISO();
    els.txTime.value = nowTimeISO();
    state.timeManual = false;
    state.txType = "expense";
    setTxType("expense");
    updateAdvanceMode();
    els.formTitle.textContent = "新增紀錄";
    els.txSubmit.textContent = "儲存";
    els.txCancel.hidden = true;
    showError(els.txError, "");
    els.txOrig.value = "";
    $("note-hint").hidden = true;
    $("calc-preview").hidden = true;
    $("note2-ro").hidden = true;
    state.tripManual = false;
    state.catManual = false;
    state.payManual = false;
    state.catAuto = false;
    state.payAuto = false;
    state.amtAuto = false;
    state.amtManual = false;
    state.formTags = [];
    renderFormTags();
    resetSplit();
    autoPickTrip();
  }

  function showNote2ReadOnly(text) {
    const box = $("note2-ro");
    box.hidden = !text;
    box.textContent = text ? "舊備註 2（唯讀，這是以前輸入的內容）：" + text : "";
  }

  function startEdit(row) {
    if (row.split_group) { startEditGroup(groupInfo(row.split_group)); return; }
    state.editingId = row.id;
    state.editingGroup = null;
    els.txDate.value = row.date || todayISO();
    els.txTime.value = row.entry_time ? timeLabel(row.entry_time) : "";
    els.txAmount.value = row.amount;
    els.txAdvance.value = ADVANCE_TYPES.indexOf(row.advance_type) >= 0 ? row.advance_type : "";
    setTxType(categoryType(row.category) === "income" ? "income" : "expense");
    updateAdvanceMode();
    els.txCategory.value = row.category || "";
    els.txPayment.value = row.payment_method || "";
    els.txPerson.value = row.person || "";
    els.txNote1.value = row.note1 || "";
    showNote2ReadOnly(row.note2);
    state.formTags = (row.tags || []).slice();
    renderFormTags();
    els.txTrip.value = row.trip_id && tripById(row.trip_id) ? row.trip_id : "";
    onTripChanged(false);
    els.txOrig.value = row.orig_amount ? String(Number(row.orig_amount)) : "";
    updateSplitVisibility();
    els.formTitle.textContent = "編輯紀錄";
    els.txSubmit.textContent = "儲存變更";
    els.txCancel.hidden = false;
    showError(els.txError, "");
    setView("new");
    els.txAmount.focus();
  }

  // Edit a whole split group: the form opens prefilled with the total and every person.
  function startEditGroup(g) {
    const head = g.head;
    resetTransactionForm();
    state.editingId = head.id;
    state.editingGroup = g.id;
    els.txDate.value = head.date || todayISO();
    els.txTime.value = head.entry_time ? timeLabel(head.entry_time) : "";
    state.timeManual = true;
    els.txAmount.value = String(g.total);
    setTxType("expense");
    els.txAdvance.value = "";
    updateAdvanceMode();
    els.txCategory.value = g.own ? g.own.category : (treatCategory() || "");
    els.txPayment.value = head.payment_method || "";
    els.txNote1.value = head.note1 || "";
    showNote2ReadOnly(head.note2);
    state.formTags = (head.tags || []).slice();
    renderFormTags();
    els.txTrip.value = head.trip_id && tripById(head.trip_id) ? head.trip_id : "";
    state.tripManual = true;
    onTripChanged(false);
    els.splitOn.checked = true;
    $("split-rows").innerHTML = "";
    g.advances.forEach(function (r) { addSplitRow(r.person, String(Number(r.amount)), "repay"); });
    g.members.forEach(function (m) {
      const priced = m.amount !== null && m.amount !== undefined;
      addSplitRow(m.person, priced ? String(Number(m.amount)) : "", priced ? "treat" : "free");
    });
    updateSplitVisibility();
    els.formTitle.textContent = "編輯分攤（整組）";
    els.txSubmit.textContent = "儲存變更";
    els.txCancel.hidden = false;
    showError(els.txError, "");
    showBanner("正在編輯整組分攤：儲存後會用新的內容取代原本的整組紀錄。", false);
    setView("new");
    els.txAmount.focus();
  }

  function readFormPayload() {
    const date = els.txDate.value;
    const amount = evalAmount(els.txAmount.value);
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
        entry_time: normTime(els.txTime.value),
        amount: amount,
        category: category,
        payment_method: blankToNull(els.txPayment.value),
        person: person,
        advance_type: advanceType,
        note1: blankToNull(els.txNote1.value),
        tags: state.formTags.length ? state.formTags.slice() : null,
        trip_id: blankToNull(els.txTrip.value),
        orig_amount: origPayload().amount,
        orig_currency: origPayload().currency,
      },
    };
  }

  function origPayload() {
    const trip = tripById(els.txTrip.value);
    const v = evalAmount(els.txOrig.value);
    if (trip && trip.currency !== "TWD" && Number.isFinite(v) && v > 0) return { amount: v, currency: trip.currency };
    return { amount: null, currency: null };
  }

  function treatCategory() {
    const c = state.categories.find(function (x) { return x.type === "expense" && x.name.indexOf("人情") >= 0; });
    return c ? c.name : null;
  }

  // Turn the split form into rows. Treated people are never advances.
  function planSplit(base, sp, group) {
    const treatCat = treatCategory();
    if (!treatCat) return { error: "找不到「人情」分類，沒辦法記請客。" };
    for (let i = 0; i < sp.rows.length; i += 1) {
      const r = sp.rows[i];
      if (!r.person) return { error: "分攤的每一列都要填名字。" };
      if (r.mode === "repay" && !(r.amount > 0)) return { error: "「" + r.person + "」要還你的份要填大於 0 的金額。" };
      if (r.mode === "treat" && !(r.amount > 0)) return { error: "「" + r.person + "」選了「我請客・有金額」，請填金額；不想填金額請改選「不計價」。" };
    }
    if (sp.rest < 0) return { error: "要還你的份加上請客的金額超過總額了，請檢查金額。" };
    if (sp.freeRows.length && sp.rest <= 0) return { error: "「不計價」的請客需要有剩下的金額可以記成人情，但總額已經被其他人分完了。" };
    const common = Object.assign({}, base, { split_group: group, orig_amount: null, orig_currency: null, split_role: null });
    const rows = [];
    if (sp.own > 0) rows.push(Object.assign({}, common, { amount: sp.own, split_role: "own" }));
    if (sp.renqing > 0) rows.push(Object.assign({}, common, { amount: sp.renqing, category: treatCat, split_role: "treat" }));
    sp.repayRows.forEach(function (r) {
      rows.push(Object.assign({}, common, { amount: r.amount, category: null, person: r.person, advance_type: "我代墊" }));
    });
    const members = sp.treatRows.concat(sp.freeRows).map(function (r) {
      return { split_group: group, person: r.person, kind: "treat", amount: r.mode === "treat" ? r.amount : null };
    });
    return { rows: rows, members: members };
  }

  async function submitTransaction(event) {
    event.preventDefault();
    flushTagInput();
    const result = readFormPayload();
    if (result.error) {
      showError(els.txError, result.error);
      return;
    }
    // New record with an untouched time box: stamp the moment of saving, not when the form opened.
    if (!state.editingId && !state.timeManual) result.payload.entry_time = nowTimeISO();
    const oldGroup = state.editingGroup;
    let rows = [result.payload];
    let members = [];
    let isSplit = false;
    if (splitActive()) {
      const sp = readSplit();
      if (!sp.rows.length) return showError(els.txError, "分攤至少要填一個人，或取消勾選「分攤」。");
      const plan = planSplit(result.payload, sp, newUUID());
      if (plan.error) return showError(els.txError, plan.error);
      rows = plan.rows;
      members = plan.members;
      isSplit = true;
      state.lastSplitInfo = { own: sp.own > 0, renqing: sp.renqing > 0, advances: sp.repayRows.length, treats: sp.treatRows.length + sp.freeRows.length };
    }
    showError(els.txError, "");
    showBanner("");
    els.txSubmit.disabled = true;
    const wasEditing = Boolean(state.editingId);
    const saveTemplate = !wasEditing && els.tplSave.checked;
    try {
      let saved = [];
      if (oldGroup) {
        // Replace the whole group: insert the new rows first, then remove the old ones (never lose data).
        const ins = await state.client.from("transactions").insert(rows).select();
        if (ins.error) throw ins.error;
        saved = ins.data || [];
        if (members.length) {
          const mi = await state.client.from("split_members").insert(members);
          if (mi.error) { await state.client.from("transactions").delete().eq("split_group", rows[0].split_group || "00000000-0000-0000-0000-000000000000"); throw mi.error; }
        }
        const d1 = await state.client.from("transactions").delete().eq("split_group", oldGroup);
        if (d1.error) throw d1.error;
        const d2 = await state.client.from("split_members").delete().eq("split_group", oldGroup);
        if (d2.error) throw d2.error;
      } else if (wasEditing) {
        const res = await state.client.from("transactions").update(result.payload).eq("id", state.editingId);
        if (res.error) throw res.error;
      } else {
        const res = await state.client.from("transactions").insert(rows).select();
        if (res.error) throw res.error;
        saved = res.data || [];
        if (members.length) {
          const mi = await state.client.from("split_members").insert(members);
          if (mi.error) {
            await state.client.from("transactions").delete().eq("split_group", rows[0].split_group);
            throw mi.error;
          }
        }
      }
      if (saveTemplate) {
        const p = result.payload;
        const tpl = { label: p.note1 || p.category || (p.advance_type + " " + p.person), type: state.txType,
          category: p.category, amount: isSplit ? null : p.amount, payment_method: p.payment_method, note1: p.note1, tags: p.tags };
        const t = await state.client.from("entry_templates").insert(tpl);
        if (t.error) console.error("[template] save failed", t.error);
      }
      const si = state.lastSplitInfo;
      state.lastSplitInfo = null;
      let savedMessage = wasEditing ? "已更新這筆紀錄。" : "已新增一筆紀錄，可以繼續記下一筆。";
      if (oldGroup) savedMessage = "已更新整組分攤。";
      else if (!wasEditing && si) {
        const bits = [];
        if (si.own) bits.push("你的份");
        if (si.renqing) bits.push("人情支出");
        if (si.advances) bits.push(si.advances + " 筆代墊");
        savedMessage = "已新增分攤：" + bits.join("、") + (si.treats ? "，請客 " + si.treats + " 人" : "") + "。";
      }
      const keepDate = els.txDate.value;
      const keepTrip = state.tripManual ? els.txTrip.value : "";
      resetTransactionForm();
      if (!wasEditing) {
        // Fast entry: keep the date (and a manually chosen trip) for the next record.
        els.txDate.value = keepDate;
        if (keepTrip) { els.txTrip.value = keepTrip; state.tripManual = true; onTripChanged(false); } else autoPickTrip();
      }
      await Promise.all([loadLookups(), loadTransactions(), loadMonthly(), loadSummary(), loadChecklistTx(), saveTemplate ? loadTemplates() : null]);
      if (saved.length) pushRecent(saved);
      showBanner(savedMessage, false);
      if (wasEditing) setView("list");
    } catch (error) {
      console.error(error);
      showError(els.txError, "儲存失敗，請稍後再試。");
    } finally {
      els.txSubmit.disabled = false;
    }
  }

  async function deleteTransaction(row, fromUndo) {
    if (row.split_group) { await deleteSplitGroup(row.split_group, fromUndo); return; }
    const label = formatDateLabel(row.date) + " " + formatTWD(row.amount);
    const ok = window.confirm((fromUndo ? "要復原（刪除）剛剛記的這筆嗎？\n" : "確定要刪除這筆紀錄嗎？\n") + label + "\n此動作無法復原。");
    if (!ok) return;
    try {
      const { error } = await state.client.from("transactions").delete().eq("id", row.id);
      if (error) throw error;
      if (state.editingId === row.id) resetTransactionForm();
      await Promise.all([loadLookups(), loadTransactions(), loadMonthly(), loadSummary(), loadChecklistTx()]);
      renderRecent();
      showBanner("已刪除這筆紀錄。", false);
    } catch (error) {
      console.error(error);
      showBanner("刪除失敗，請稍後再試。", true);
    }
  }

  // Delete a whole split group (all its rows and the treat list). Always asks first.
  async function deleteSplitGroup(gid, fromUndo) {
    const g = groupInfo(gid);
    const ok = window.confirm((fromUndo ? "要復原（刪除）剛剛記的這筆分攤嗎？\n" : "要刪除整筆分攤嗎？\n") +
      (g.head ? formatDateLabel(g.head.date) + "　" + (g.head.note1 || "") + "\n" : "") +
      "總額 " + formatTWD(g.total) + "，共 " + g.rows.length + " 筆紀錄（你的支出、代墊" + (g.members.length ? "、請客名單" : "") + "）會一起刪掉。\n此動作無法復原。");
    if (!ok) return;
    try {
      const d1 = await state.client.from("transactions").delete().eq("split_group", gid);
      if (d1.error) throw d1.error;
      const d2 = await state.client.from("split_members").delete().eq("split_group", gid);
      if (d2.error) throw d2.error;
      if (state.editingGroup === gid) resetTransactionForm();
      state.expandedGroups.delete(gid);
      await Promise.all([loadLookups(), loadTransactions(), loadMonthly(), loadSummary(), loadChecklistTx()]);
      renderRecent();
      showBanner("已刪除整筆分攤（" + g.rows.length + " 筆）。", false);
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

  // ===========================================================================
  // v8 preview additions: all-records cache, search, quick entry, calculator,
  // split expenses, trips + foreign currency, dashboard, budgets, backup.
  // ===========================================================================

  const PAGE_SIZE = 1000;
  const SUGGEST_DAYS = 120;

  function $(id) { return document.getElementById(id); }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function isIncomeRow(row) {
    return !row.advance_type && categoryType(row.category) === "income";
  }

  function isExpenseRow(row) {
    return !row.advance_type && categoryType(row.category) === "expense";
  }

  function addDaysISO(iso, days) {
    const d = new Date(iso + "T00:00:00");
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + dd;
  }

  function shiftMonth(ym, delta) {
    const p = parseYearMonth(ym);
    const total = p.year * 12 + (p.month - 1) + delta;
    return Math.floor(total / 12) + "-" + String((total % 12) + 1).padStart(2, "0");
  }

  // Current local time in Taipei as hh:mm:ss.
  function nowTimeISO() {
    return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Taipei", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date());
  }

  function normTime(value) {
    const v = String(value || "").trim();
    if (!v) return null;
    return v.length === 5 ? v + ":00" : v.slice(0, 8);
  }

  function timeLabel(value) {
    return value ? String(value).slice(0, 8) : "";
  }

  // Newest first: date, then time (rows without a time go last within their date).
  function compareRows(a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    const ta = a.entry_time || "", tb = b.entry_time || "";
    if (ta !== tb) {
      if (!ta) return 1;
      if (!tb) return -1;
      return ta < tb ? 1 : -1;
    }
    return String(a.created_at) < String(b.created_at) ? 1 : -1;
  }

  function newUUID() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") return window.crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  // ----- calculator: "120+35*2" -> 190. Only digits, operators, dots, brackets. -----
  function evalAmount(text) {
    let s = String(text || "").trim();
    if (s === "") return NaN;
    s = s.replace(/[×xX＊]/g, "*").replace(/[÷／]/g, "/").replace(/[＋]/g, "+")
      .replace(/[－—–]/g, "-").replace(/[，,\s]/g, "").replace(/[（]/g, "(").replace(/[）]/g, ")");
    s = s.replace(/[+\-*/.]+$/, "");
    if (s === "" || !/^[0-9+\-*/().]+$/.test(s)) return NaN;
    if (/^[0-9.]+$/.test(s)) return Number(s);
    try {
      // Safe: the whitelist above allows only arithmetic characters.
      const value = Function('"use strict"; return (' + s + ");")();
      return Number.isFinite(value) ? Math.round(value * 100) / 100 : NaN;
    } catch (error) {
      return NaN;
    }
  }

  function updateCalcPreview() {
    const raw = els.txAmount.value;
    const hint = $("calc-preview");
    if (/[+\-*/×÷]/.test(raw.replace(/^-/, ""))) {
      const v = evalAmount(raw);
      hint.hidden = false;
      hint.textContent = Number.isFinite(v) ? "＝ " + formatTWD(v) : "算式還沒寫完";
    } else {
      hint.hidden = true;
    }
    renderSplitSummary();
  }

  function pressCalc(key) {
    if (key === "AC") {
      els.txAmount.value = "";
    } else if (key === "=") {
      const v = evalAmount(els.txAmount.value);
      if (Number.isFinite(v)) els.txAmount.value = String(v);
    } else {
      els.txAmount.value = els.txAmount.value.replace(/[+\-*/]$/, "") + key;
    }
    updateCalcPreview();
    els.txAmount.focus();
  }

  // ----- data loading -----
  async function fetchAllRows(table, columns, orderCols) {
    const out = [];
    for (let from = 0; ; from += PAGE_SIZE) {
      let q = state.client.from(table).select(columns || "*");
      (orderCols || []).forEach(function (o) { q = q.order(o[0], { ascending: o[1] }); });
      const { data, error } = await q.range(from, from + PAGE_SIZE - 1);
      if (error) throw error;
      out.push.apply(out, data || []);
      if (!data || data.length < PAGE_SIZE) break;
    }
    return out;
  }

  async function loadAllTx() {
    state.allTx = await fetchAllRows("transactions", "*", [["date", false], ["created_at", false], ["id", true]]);
    state.allTx.sort(compareRows);
    state.splitMembers = await fetchAllRows("split_members", "*", [["created_at", true]]);
    state.membersByGroup = new Map();
    state.splitMembers.forEach(function (m) {
      if (!state.membersByGroup.has(m.split_group)) state.membersByGroup.set(m.split_group, []);
      state.membersByGroup.get(m.split_group).push(m);
    });
    rebuildTagStats();
    state.transactionPersonNames = state.allTx.map(function (r) { return r.person; });
    renderPersonSuggestions();
    renderTransactions();
    renderNoteSuggestions();
    renderQuickChips();
    if (state.view === "dash") renderDashboard();
    if (state.view === "trips") renderTrips();
    renderSummary();
  }

  async function loadTrips() {
    const { data, error } = await state.client.from("trips").select("*")
      .order("start_date", { ascending: false, nullsFirst: false }).order("created_at", { ascending: false });
    if (error) throw error;
    state.trips = data || [];
    renderTripOptions();
    if (state.view === "trips") renderTrips();
  }

  async function loadTemplates() {
    const { data, error } = await state.client.from("entry_templates").select("*")
      .order("sort_order", { ascending: true }).order("created_at", { ascending: true });
    if (error) throw error;
    state.templates = data || [];
    rebuildTagStats();
    renderQuickChips();
    renderTemplateList();
  }

  function tripById(id) {
    return state.trips.find(function (t) { return t.id === id; }) || null;
  }

  // ----- search & filters on the records list -----
  function filtersActive() {
    return Boolean(els.searchQ.value.trim() || els.searchType.value || els.searchCategory.value || els.searchTrip.value || state.tagFilter);
  }

  function rowMatchesQuery(row, q) {
    if (!q) return true;
    const m = q.match(/^([<>]=?|=)\s*(\d+(?:\.\d+)?)$/);
    const amount = Number(row.amount);
    if (m) {
      const n = Number(m[2]);
      if (m[1] === ">") return amount > n;
      if (m[1] === ">=") return amount >= n;
      if (m[1] === "<") return amount < n;
      if (m[1] === "<=") return amount <= n;
      return amount === n;
    }
    if (/^\d+(\.\d+)?$/.test(q) && amount === Number(q)) return true;
    const trip = row.trip_id ? tripById(row.trip_id) : null;
    const treated = row.split_group ? (state.membersByGroup.get(row.split_group) || []).map(function (m) { return m.person; }) : [];
    const hay = [row.note1, row.note2, row.person, row.category, row.payment_method, row.advance_type, trip && trip.name]
      .concat(row.tags || []).concat(treated).filter(Boolean).join(" ").toLowerCase();
    return q.toLowerCase().split(/\s+/).every(function (word) { return hay.indexOf(word) >= 0; });
  }

  function visibleRows() {
    const rows = state.allTx || [];
    const q = els.searchQ.value.trim();
    const type = els.searchType.value;
    const cat = els.searchCategory.value;
    const trip = els.searchTrip.value;
    let bounds = null;
    if (state.month) bounds = monthBounds(state.month);
    return rows.filter(function (row) {
      if (bounds && (row.date < bounds.start || row.date > bounds.end)) return false;
      if (type === "expense" && !isExpenseRow(row)) return false;
      if (type === "income" && !isIncomeRow(row)) return false;
      if (type === "advance" && !row.advance_type) return false;
      if (type === "split" && !row.split_group) return false;
      if (cat && row.category !== cat) return false;
      if (trip && row.trip_id !== trip) return false;
      if (state.tagFilter && !(row.tags || []).some(function (t) { return tagKey(t) === state.tagFilter; })) return false;
      return rowMatchesQuery(row, q);
    });
  }

  function renderSearchResult(rows, entryCount) {
    if (!filtersActive()) {
      els.searchResult.hidden = true;
      return;
    }
    let exp = 0, inc = 0, adv = 0;
    rows.forEach(function (r) {
      if (isExpenseRow(r)) exp += Number(r.amount);
      else if (isIncomeRow(r)) inc += Number(r.amount);
      else if (r.advance_type) adv += Number(r.amount);
    });
    const scope = state.month ? state.month.replace("-", " 年 ") + " 月" : "全部期間";
    const tagName = state.tagFilter ? (state.tagStats.get(state.tagFilter) || { name: state.tagFilter }).name : "";
    const bits = [scope + (tagName ? "標籤 #" + tagName : "") + "找到 " + (entryCount === undefined ? rows.length : entryCount) + " 筆"];
    if (exp) bits.push("支出 " + formatTWD(exp));
    if (inc) bits.push("收入 " + formatTWD(inc));
    if (adv) bits.push("代墊 " + formatTWD(adv));
    let text = bits.join("，") + "。";
    if (rows.some(function (r) { return r.split_group; })) text += "（分攤合成一筆顯示，金額照符合的每一列加總，不會重複算。）";
    if (state.month) text += "要搜尋整年請按上面的「全部」。";
    els.searchResult.textContent = text;
    els.searchResult.hidden = false;
  }

  function renderFilterOptions() {
    const keepCat = els.searchCategory.value;
    els.searchCategory.innerHTML = "";
    els.searchCategory.appendChild(placeholderOption("", "全部分類"));
    state.categories.forEach(function (c) {
      els.searchCategory.appendChild(placeholderOption(c.name, c.name + (c.type === "income" ? "（收入）" : "")));
    });
    els.searchCategory.value = keepCat;
    const keepTrip = els.searchTrip.value;
    els.searchTrip.innerHTML = "";
    els.searchTrip.appendChild(placeholderOption("", "全部旅行"));
    state.trips.forEach(function (t) { els.searchTrip.appendChild(placeholderOption(t.id, t.name)); });
    els.searchTrip.value = keepTrip;
  }

  // ----- CSV / JSON export -----
  function csvCell(v) {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function downloadFile(name, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function transactionsCSV(rows) {
    const head = ["日期", "時間", "類型", "金額", "分類", "支付方式", "對象", "代墊方向", "備註1", "備註2", "標籤", "旅行", "外幣金額", "幣別", "分攤組", "分攤角色", "請客名單", "id"];
    const lines = [head.join(",")];
    rows.forEach(function (r) {
      const type = r.advance_type ? "代墊" : isIncomeRow(r) ? "收入" : "支出";
      const trip = r.trip_id ? tripById(r.trip_id) : null;
      const treated = r.split_role === "treat" && r.split_group
        ? (state.membersByGroup.get(r.split_group) || []).map(function (m) { return m.person + (m.amount ? ":" + m.amount : ""); }).join("|") : "";
      lines.push([r.date, timeLabel(r.entry_time), type, r.amount, r.category, r.payment_method, r.person, r.advance_type, r.note1, r.note2,
        (r.tags || []).join("|"), trip ? trip.name : "", r.orig_amount, r.orig_currency, r.split_group, r.split_role, treated, r.id].map(csvCell).join(","));
    });
    return "\uFEFF" + lines.join("\r\n");
  }

  function exportVisibleCSV() {
    const rows = visibleRows();
    const scope = state.month || "全部";
    downloadFile("記帳紀錄-" + scope + ".csv", transactionsCSV(rows), "text/csv;charset=utf-8");
    showBanner("已匯出 " + rows.length + " 筆紀錄。", false);
  }

  function exportAllCSV() {
    downloadFile("記帳備份-全部紀錄-" + todayISO() + ".csv", transactionsCSV(state.allTx || []), "text/csv;charset=utf-8");
    showBanner("已下載全部 " + (state.allTx || []).length + " 筆紀錄。", false);
  }

  async function exportAllJSON() {
    const tables = ["transactions", "categories", "payment_methods", "people", "recurring_items",
      "stock_trades", "stock_prices", "trips", "entry_templates", "split_members"];
    try {
      const dump = { exported_at: new Date().toISOString(), app_version: APP_VERSION, tables: {} };
      for (let i = 0; i < tables.length; i += 1) {
        dump.tables[tables[i]] = await fetchAllRows(tables[i], "*", []);
      }
      downloadFile("記帳完整備份-" + todayISO() + ".json", JSON.stringify(dump, null, 1), "application/json");
      showBanner("已下載完整備份（" + tables.length + " 張資料表）。", false);
    } catch (error) {
      console.error(error);
      showBanner("備份失敗，請稍後再試。", true);
    }
  }

  // ----- note suggestions + quick chips -----
  function noteStats() {
    const map = new Map();
    (state.allTx || []).forEach(function (r) {
      if (r.advance_type || !r.note1) return;
      const key = r.note1.trim();
      if (!key) return;
      let s = map.get(key);
      if (!s) { s = { note: key, count: 0, last: r, cats: {}, pays: {} }; map.set(key, s); }
      s.count += 1;
      s.cats[r.category] = (s.cats[r.category] || 0) + 1;
      if (r.payment_method) s.pays[r.payment_method] = (s.pays[r.payment_method] || 0) + 1;
      if (r.date > s.last.date) s.last = r;
    });
    return map;
  }

  function topKey(obj) {
    let best = null, n = -1;
    Object.keys(obj).forEach(function (k) { if (obj[k] > n) { n = obj[k]; best = k; } });
    return best;
  }

  function renderNoteSuggestions() {
    state.noteStats = noteStats();
    const list = Array.from(state.noteStats.values()).sort(function (a, b) { return b.count - a.count; }).slice(0, 400);
    const dl = $("note-suggestions");
    dl.innerHTML = "";
    list.forEach(function (s) {
      const o = document.createElement("option");
      o.value = s.note;
      dl.appendChild(o);
    });
  }

  // Autofill only fills fields that are still empty, or that an earlier autofill filled (and you did not touch).
  function applyNoteHint() {
    const hint = $("note-hint");
    const key = els.txNote1.value.trim();
    const s = state.noteStats && state.noteStats.get(key);
    if (!s || state.editingId) { hint.hidden = true; return; }
    const cat = topKey(s.cats);
    const pay = topKey(s.pays);
    const filled = [];
    if (cat && !els.txAdvance.value && (!els.txCategory.value || (state.catAuto && !state.catManual))) {
      const type = categoryType(cat);
      if (type && type !== state.txType) setTxType(type);
      els.txCategory.value = cat;
      state.catAuto = true;
      filled.push("分類");
    }
    if (pay && (!els.txPayment.value || (state.payAuto && !state.payManual))) {
      els.txPayment.value = pay;
      state.payAuto = true;
    }
    if (!els.txAmount.value.trim() || (state.amtAuto && !state.amtManual)) {
      els.txAmount.value = String(Number(s.last.amount));
      state.amtAuto = true;
      updateCalcPreview();
      filled.push("金額");
    }
    hint.hidden = false;
    hint.textContent = "記過 " + s.count + " 次，上次 " + shortDate(s.last.date) + " " + formatTWD(s.last.amount) +
      (filled.length ? "，已幫你帶入" + filled.join("和") + "（可以改）。" : "。你已經填好的欄位不會被改掉。");
  }

  function autoQuickItems() {
    const since = addDaysISO(todayISO(), -SUGGEST_DAYS);
    const map = new Map();
    (state.allTx || []).forEach(function (r) {
      if (r.advance_type || !r.note1 || r.date < since || r.split_group) return;
      const key = r.note1.trim() + "|" + r.category + "|" + (r.payment_method || "") + "|" + Number(r.amount);
      let s = map.get(key);
      if (!s) { s = { label: r.note1.trim(), category: r.category, payment_method: r.payment_method, amount: Number(r.amount), note1: r.note1.trim(), count: 0 }; map.set(key, s); }
      s.count += 1;
    });
    return Array.from(map.values()).filter(function (s) { return s.count >= 3; })
      .sort(function (a, b) { return b.count - a.count; })
      .map(function (s) { return Object.assign(s, { tags: tagsForNote(s.note1) }); });
  }

  // The tag set most often used with this note (a split group counts once).
  function tagsForNote(note) {
    const key = (note || "").trim();
    if (!key) return [];
    const counts = new Map();
    const seenG = new Set();
    (state.allTx || []).forEach(function (r) {
      if (r.advance_type || !r.note1 || r.note1.trim() !== key) return;
      if (r.split_group) {
        if (seenG.has(r.split_group)) return;
        seenG.add(r.split_group);
      }
      const tags = dedupeTags(r.tags || []);
      const k = JSON.stringify(tags.map(tagKey).sort());
      if (!counts.has(k)) counts.set(k, { tags: tags, n: 0 });
      counts.get(k).n += 1;
    });
    let best = [], n = -1;
    counts.forEach(function (v) { if (v.n > n) { n = v.n; best = v.tags; } });
    return best;
  }

  function renderQuickChips() {
    const wrap = $("quick-wrap");
    const box = $("quick-chips");
    if (!wrap || !box) return;
    box.innerHTML = "";
    const pinned = (state.templates || []).map(function (t) { return Object.assign({ pinned: true }, t); });
    const seen = new Set(pinned.map(function (t) { return (t.note1 || t.label) + "|" + Number(t.amount || 0); }));
    const autos = autoQuickItems().filter(function (a) { return !seen.has(a.note1 + "|" + a.amount); }).slice(0, 8);
    const items = pinned.concat(autos).slice(0, 12);
    wrap.hidden = items.length === 0;
    items.forEach(function (it) {
      const b = el("button", "quick-chip" + (it.pinned ? " is-pinned" : ""));
      b.type = "button";
      b.setAttribute("role", "listitem");
      b.appendChild(el("span", "quick-label", it.label));
      if (it.amount) b.appendChild(el("span", "quick-amt", formatTWD(it.amount)));
      b.title = [it.category, it.payment_method].filter(Boolean).join(" · ");
      b.addEventListener("click", function () { applyQuickItem(it); });
      box.appendChild(b);
    });
  }

  function applyQuickItem(it) {
    const keepDate = els.txDate.value;
    const keepTrip = els.txTrip.value;
    resetTransactionForm();
    els.txDate.value = keepDate || todayISO();
    const type = it.type || categoryType(it.category) || "expense";
    setTxType(type);
    updateAdvanceMode();
    els.txCategory.value = it.category || "";
    els.txPayment.value = it.payment_method || "";
    els.txNote1.value = it.note1 || it.label || "";
    state.formTags = (it.tags || []).slice();
    renderFormTags();
    els.txAmount.value = it.amount ? String(Number(it.amount)) : "";
    els.txTrip.value = keepTrip;
    onTripChanged(false);
    updateCalcPreview();
    els.txAmount.focus();
    els.txAmount.select();
  }

  function renderTemplateList() {
    const ul = $("tpl-list");
    if (!ul) return;
    ul.innerHTML = "";
    if (!(state.templates || []).length) {
      ul.appendChild(el("li", "empty-state", "還沒有存任何常用。記帳時勾「存成常用」就會出現在這裡。"));
      return;
    }
    state.templates.forEach(function (t) {
      const li = el("li", "tpl-item");
      li.appendChild(el("span", "", t.label + (t.amount ? " · " + formatTWD(t.amount) : "") + " · " + (t.category || "") + ((t.tags || []).length ? " · " + t.tags.map(function (x) { return "#" + x; }).join(" ") : "")));
      const del = el("button", "btn-danger", "刪除");
      del.type = "button";
      del.addEventListener("click", async function () {
        if (!window.confirm("要刪除常用「" + t.label + "」嗎？（不會影響任何記帳紀錄）")) return;
        const { error } = await state.client.from("entry_templates").delete().eq("id", t.id);
        if (error) { showBanner("刪除失敗，請稍後再試。", true); return; }
        await loadTemplates();
      });
      li.appendChild(del);
      ul.appendChild(li);
    });
  }

  // ----- trips in the form -----
  function renderTripOptions() {
    const keep = els.txTrip.value;
    els.txTrip.innerHTML = "";
    els.txTrip.appendChild(placeholderOption("", "無"));
    state.trips.filter(function (t) { return !t.archived || t.id === keep; }).forEach(function (t) {
      els.txTrip.appendChild(placeholderOption(t.id, t.name + (t.currency !== "TWD" ? "（" + t.currency + "）" : "")));
    });
    els.txTrip.value = keep && tripById(keep) ? keep : "";
    renderFilterOptions();
    if (!state.tripManual && !state.editingId) autoPickTrip();
    else onTripChanged(false);
  }

  function autoPickTrip() {
    if (state.tripManual || state.editingId) return;
    const d = els.txDate.value;
    const hit = state.trips.find(function (t) {
      return !t.archived && t.start_date && t.end_date && d >= t.start_date && d <= t.end_date;
    });
    els.txTrip.value = hit ? hit.id : "";
    onTripChanged(false);
  }

  function onTripChanged(fromUser) {
    if (fromUser) state.tripManual = true;
    const trip = tripById(els.txTrip.value);
    const showFx = Boolean(trip && trip.currency && trip.currency !== "TWD");
    setVisible($("fx-field"), showFx);
    if (showFx) {
      $("tx-orig-label").textContent = "外幣金額（" + trip.currency + "）";
      $("fx-hint").textContent = trip.fx_rate
        ? "匯率 1 " + trip.currency + " = " + Number(trip.fx_rate) + " 台幣，輸入後自動換算成上面的台幣金額。"
        : "這趟旅行還沒設定匯率，請到「旅行」頁設定，或直接在上面填台幣金額。";
    } else {
      els.txOrig.value = "";
    }
  }

  function onOrigInput() {
    const trip = tripById(els.txTrip.value);
    const v = evalAmount(els.txOrig.value);
    if (trip && trip.fx_rate && Number.isFinite(v) && v > 0) {
      els.txAmount.value = String(Math.round(v * Number(trip.fx_rate)));
      updateCalcPreview();
    }
  }

  // ----- tags -----
  // Normalize: trim, strip leading #, collapse spaces. Comparison is case-insensitive.
  function normTag(t) {
    return String(t || "").trim().replace(/^[#＃]+/, "").trim().replace(/\s+/g, " ");
  }

  function tagKey(t) {
    return normTag(t).toLowerCase();
  }

  function dedupeTags(list) {
    const seenK = new Set();
    const out = [];
    (list || []).forEach(function (t) {
      const n = normTag(t);
      const k = n.toLowerCase();
      if (!n || seenK.has(k)) return;
      seenK.add(k);
      out.push(n);
    });
    return out;
  }

  // key -> { name (most used spelling), count (records), tplCount }
  function rebuildTagStats() {
    const spell = new Map();
    const counts = new Map();
    function add(tags) {
      dedupeTags(tags).forEach(function (n) {
        const k = n.toLowerCase();
        counts.set(k, (counts.get(k) || 0) + 1);
        if (!spell.has(k)) spell.set(k, {});
        spell.get(k)[n] = (spell.get(k)[n] || 0) + 1;
      });
    }
    (state.allTx || []).forEach(function (r) { add(r.tags); });
    (state.templates || []).forEach(function (t) { add(t.tags); });
    const stats = new Map();
    counts.forEach(function (c, k) { stats.set(k, { name: topKey(spell.get(k)), count: c }); });
    state.tagStats = stats;
    renderTagSuggest();
    if (!$("tag-manage").hidden) renderTagManager();
    if (state.tagFilter && !stats.has(state.tagFilter)) state.tagFilter = "";
  }

  function canonicalTag(raw) {
    const n = normTag(raw);
    if (!n) return "";
    const known = state.tagStats.get(n.toLowerCase());
    return known ? known.name : n;
  }

  function addFormTags(raw) {
    String(raw || "").split(/[,，、;；]/).forEach(function (piece) {
      const n = canonicalTag(piece);
      if (!n) return;
      if (state.formTags.some(function (t) { return tagKey(t) === n.toLowerCase(); })) return;
      state.formTags.push(n);
    });
    renderFormTags();
  }

  function flushTagInput() {
    if (els.tagInput.value.trim()) addFormTags(els.tagInput.value);
    els.tagInput.value = "";
    renderTagSuggest();
  }

  function renderFormTags() {
    const box = $("tag-chips");
    if (!box) return;
    box.innerHTML = "";
    state.formTags.forEach(function (t) {
      const chip = el("span", "tag-chip", "#" + t);
      chip.dataset.tag = t;
      const x = el("button", "tag-x", "×");
      x.type = "button";
      x.setAttribute("aria-label", "移除標籤 " + t);
      x.addEventListener("click", function () {
        state.formTags = state.formTags.filter(function (v) { return v !== t; });
        renderFormTags();
        renderTagSuggest();
      });
      chip.appendChild(x);
      box.appendChild(chip);
    });
    renderTagSuggest();
  }

  // Suggest tags used before (most used first); typing narrows the list.
  function renderTagSuggest() {
    const box = $("tag-suggest");
    if (!box) return;
    box.innerHTML = "";
    const q = tagKey(els.tagInput.value);
    const chosen = new Set(state.formTags.map(tagKey));
    const list = Array.from(state.tagStats.entries()).filter(function (e) {
      return !chosen.has(e[0]) && (!q || e[0].indexOf(q) >= 0);
    }).sort(function (a, b) { return b[1].count - a[1].count; }).slice(0, 8);
    list.forEach(function (e) {
      const b = el("button", "tag-suggest-item", "#" + e[1].name);
      b.type = "button";
      b.dataset.tag = e[1].name;
      // keep focus in the input so the half-typed text is not saved as a tag by the blur handler
      b.addEventListener("mousedown", function (ev) { ev.preventDefault(); });
      b.addEventListener("click", function () {
        addFormTags(e[1].name);
        els.tagInput.value = "";
        renderTagSuggest();
      });
      box.appendChild(b);
    });
  }

  function setTagFilter(name) {
    state.tagFilter = name ? tagKey(name) : "";
    renderTransactions();
    setView("list");
  }

  function renderTagBar() {
    const bar = $("tag-bar");
    bar.innerHTML = "";
    if (!state.tagFilter) { bar.hidden = true; return; }
    bar.hidden = false;
    const st = state.tagStats.get(state.tagFilter);
    bar.appendChild(el("span", "", "只看標籤："));
    const chip = el("span", "tag-chip is-filter", "#" + (st ? st.name : state.tagFilter));
    const x = el("button", "tag-x", "×");
    x.type = "button";
    x.setAttribute("aria-label", "取消標籤篩選");
    x.addEventListener("click", function () { setTagFilter(""); });
    chip.appendChild(x);
    bar.appendChild(chip);
  }

  function renderTagManager() {
    const ul = $("tag-manage-list");
    ul.innerHTML = "";
    const list = Array.from(state.tagStats.entries()).sort(function (a, b) { return b[1].count - a[1].count; });
    if (!list.length) { ul.appendChild(el("li", "empty-state", "還沒有任何標籤。記帳時在「標籤」欄輸入就會出現在這裡。")); return; }
    list.forEach(function (e) {
      const li = el("li", "tag-manage-item");
      li.dataset.tag = e[1].name;
      const name = el("button", "tag-pill", "#" + e[1].name + "（" + e[1].count + "）");
      name.type = "button";
      name.addEventListener("click", function () { setTagFilter(e[1].name); });
      const input = document.createElement("input");
      input.type = "text"; input.className = "tag-rename-input"; input.value = e[1].name; input.maxLength = 40;
      input.setAttribute("aria-label", "新的標籤名稱");
      const btn = el("button", "btn btn-tiny tag-rename-btn", "改名／合併");
      btn.type = "button";
      btn.addEventListener("click", function () { renameTag(e[1].name, input.value); });
      const del = el("button", "btn-danger btn-tiny tag-delete-btn", "刪除標籤");
      del.type = "button";
      del.addEventListener("click", function () { deleteTag(e[1].name); });
      li.appendChild(name); li.appendChild(input); li.appendChild(btn); li.appendChild(del);
      ul.appendChild(li);
    });
  }

  // Rename a tag everywhere; if the new name already exists the two tags are merged.
  async function renameTag(oldName, newRaw) {
    const oldKey = tagKey(oldName);
    const nn = normTag(newRaw);
    if (!nn) { showBanner("請輸入新的標籤名稱。", true); return; }
    const existing = state.tagStats.get(nn.toLowerCase());
    const sameTag = nn.toLowerCase() === oldKey;
    const finalName = sameTag ? nn : (existing ? existing.name : nn);
    if (sameTag && finalName === oldName) { showBanner("名稱沒有變，不需要改。", false); return; }
    const mapTags = function (tags) {
      return dedupeTags((tags || []).map(function (t) { return tagKey(t) === oldKey ? finalName : t; }));
    };
    const hits = (state.allTx || []).filter(function (r) { return (r.tags || []).some(function (t) { return tagKey(t) === oldKey; }); });
    const tplHits = (state.templates || []).filter(function (t) { return (t.tags || []).some(function (x) { return tagKey(x) === oldKey; }); });
    const merging = !sameTag && Boolean(existing);
    if (!window.confirm((merging ? "把「#" + oldName + "」合併進「#" + finalName + "」" : "把「#" + oldName + "」改名成「#" + finalName + "」") +
      "？\n會更新 " + hits.length + " 筆紀錄" + (tplHits.length ? "和 " + tplHits.length + " 個常用" : "") + "。")) return;
    try {
      const groups = new Map();
      hits.forEach(function (r) {
        const arr = mapTags(r.tags);
        const key = JSON.stringify(arr);
        if (!groups.has(key)) groups.set(key, { tags: arr, ids: [] });
        groups.get(key).ids.push(r.id);
      });
      for (const g of groups.values()) {
        for (let i = 0; i < g.ids.length; i += 100) {
          const res = await state.client.from("transactions").update({ tags: g.tags.length ? g.tags : null }).in("id", g.ids.slice(i, i + 100));
          if (res.error) throw res.error;
        }
      }
      for (const t of tplHits) {
        const arr = mapTags(t.tags);
        const res = await state.client.from("entry_templates").update({ tags: arr.length ? arr : null }).eq("id", t.id);
        if (res.error) throw res.error;
      }
      if (state.tagFilter === oldKey) state.tagFilter = finalName.toLowerCase();
      await Promise.all([loadTransactions(), loadTemplates()]);
      showBanner(merging ? "已合併成「#" + finalName + "」。" : "已把標籤改成「#" + finalName + "」。", false);
    } catch (error) {
      console.error(error);
      showBanner("標籤更新失敗，請稍後再試（可能只改到一部分，請到標籤管理確認）。", true);
    }
  }

  // Remove a tag from every record and template. Transactions themselves are not deleted.
  async function deleteTag(name) {
    const oldKey = tagKey(name);
    if (!oldKey) return;
    const strip = function (tags) {
      return dedupeTags((tags || []).filter(function (t) { return tagKey(t) !== oldKey; }));
    };
    const hits = (state.allTx || []).filter(function (r) { return (r.tags || []).some(function (t) { return tagKey(t) === oldKey; }); });
    const tplHits = (state.templates || []).filter(function (t) { return (t.tags || []).some(function (x) { return tagKey(x) === oldKey; }); });
    if (!window.confirm("要刪除標籤「#" + name + "」嗎？\n會從 " + hits.length + " 筆紀錄" + (tplHits.length ? "和 " + tplHits.length + " 個常用" : "") + "拿掉這個標籤，紀錄本身不會被刪除。")) return;
    try {
      const groups = new Map();
      hits.forEach(function (r) {
        const arr = strip(r.tags);
        const k = JSON.stringify(arr);
        if (!groups.has(k)) groups.set(k, { tags: arr, ids: [] });
        groups.get(k).ids.push(r.id);
      });
      for (const g of groups.values()) {
        for (let i = 0; i < g.ids.length; i += 100) {
          const res = await state.client.from("transactions").update({ tags: g.tags.length ? g.tags : null }).in("id", g.ids.slice(i, i + 100));
          if (res.error) throw res.error;
        }
      }
      for (const t of tplHits) {
        const arr = strip(t.tags);
        const res = await state.client.from("entry_templates").update({ tags: arr.length ? arr : null }).eq("id", t.id);
        if (res.error) throw res.error;
      }
      if (state.tagFilter === oldKey) state.tagFilter = "";
      await Promise.all([loadTransactions(), loadTemplates()]);
      showBanner("已刪除標籤「#" + name + "」（紀錄都還在）。", false);
    } catch (error) {
      console.error(error);
      showBanner("標籤刪除失敗，請稍後再試（可能只改到一部分，請到標籤管理確認）。", true);
    }
  }

  // ----- split (shared expense) -----
  // Three states per person: 要還我 (advance row) / 我請客・有金額 (my 人情 expense) / 我請客・不計價 (name only).
  function addSplitRow(person, amount, mode) {
    const row = el("div", "split-row");
    const md = mode === "treat" || mode === "free" ? mode : "repay";
    row.dataset.mode = md;
    const p = document.createElement("input");
    p.type = "text"; p.placeholder = "名字"; p.className = "split-person"; p.setAttribute("list", "person-suggestions");
    p.value = person || "";
    const a = document.createElement("input");
    a.type = "text"; a.inputMode = "decimal"; a.placeholder = "金額"; a.className = "split-amount";
    a.value = amount || "";
    const m = document.createElement("select");
    m.className = "split-mode"; m.setAttribute("aria-label", "要還我、我請客或不計價");
    m.appendChild(placeholderOption("repay", "要還我"));
    m.appendChild(placeholderOption("treat", "我請客・有金額"));
    m.appendChild(placeholderOption("free", "我請客・不計價"));
    m.value = md;
    const del = el("button", "btn-danger split-del", "移除");
    del.type = "button";
    function syncMode() {
      row.dataset.mode = m.value;
      a.disabled = m.value === "free";
      a.placeholder = m.value === "free" ? "不計價" : m.value === "treat" ? "他的份" : "他欠我";
      if (m.value === "free") a.value = "";
      renderSplitSummary();
    }
    m.addEventListener("change", syncMode);
    del.addEventListener("click", function () { row.remove(); renderSplitSummary(); });
    [p, a].forEach(function (i) { i.addEventListener("input", renderSplitSummary); });
    row.appendChild(p); row.appendChild(m); row.appendChild(a); row.appendChild(del);
    $("split-rows").appendChild(row);
    syncMode();
    return row;
  }

  function readSplit() {
    const rows = Array.from(document.querySelectorAll("#split-rows .split-row")).map(function (r) {
      const mode = r.querySelector(".split-mode").value;
      return { person: r.querySelector(".split-person").value.trim(), mode: mode,
        amount: mode === "free" ? NaN : evalAmount(r.querySelector(".split-amount").value) };
    }).filter(function (r) { return r.person || Number.isFinite(r.amount) || r.mode === "free"; });
    const total = evalAmount(els.txAmount.value);
    const repayRows = rows.filter(function (r) { return r.mode === "repay"; });
    const treatRows = rows.filter(function (r) { return r.mode === "treat"; });
    const freeRows = rows.filter(function (r) { return r.mode === "free"; });
    const sum = function (list) { return list.reduce(function (a, r) { return a + (Number.isFinite(r.amount) ? r.amount : 0); }, 0); };
    const repay = round2(sum(repayRows));
    const priced = round2(sum(treatRows));
    const rest = round2(total - repay - priced);
    // With any unpriced treat, my own share cannot be separated: it goes into the 人情 expense together.
    const own = freeRows.length ? 0 : rest;
    const renqing = freeRows.length ? round2(priced + rest) : priced;
    return { rows: rows, repayRows: repayRows, treatRows: treatRows, freeRows: freeRows, total: total,
      repay: repay, priced: priced, rest: rest, own: own, renqing: renqing };
  }

  function splitActive() {
    return els.splitOn.checked && !els.txAdvance.value && state.txType === "expense" && (!state.editingId || Boolean(state.editingGroup));
  }

  function renderSplitSummary() {
    const box = $("split-summary");
    if (!box || !els.splitOn.checked) return;
    const s = readSplit();
    if (!Number.isFinite(s.total)) { box.textContent = "先在上面填總金額。"; return; }
    let text = "總額 " + formatTWD(s.total);
    if (s.repay) text += " − 要還我 " + formatTWD(s.repay);
    if (s.priced) text += " − 請客（有金額）" + formatTWD(s.priced);
    text += " ＝ 剩下 " + formatTWD(s.rest) + "。";
    if (s.freeRows.length) {
      text += "有「不計價」的請客，所以你的份分不出來：人情支出共 " + formatTWD(s.renqing) + "（含你的份和 " +
        s.freeRows.map(function (r) { return r.person || "?"; }).join("、") + "）。";
    } else {
      text += "你的支出 " + formatTWD(s.own) + "（分類照上面選的）";
      if (s.priced) text += "，另外人情支出 " + formatTWD(s.priced);
      text += "。";
    }
    box.textContent = text;
    box.classList.toggle("is-error", s.rest < 0);
  }

  function evenSplit() {
    const total = evalAmount(els.txAmount.value);
    let rows = Array.from(document.querySelectorAll("#split-rows .split-row"));
    if (!rows.length) { addSplitRow(); rows = Array.from(document.querySelectorAll("#split-rows .split-row")); }
    if (!Number.isFinite(total) || total <= 0) { renderSplitSummary(); return; }
    // Everyone (me included) shares equally; people with no amount (不計價) are only counted.
    const each = Math.floor(total / (rows.length + 1));
    rows.forEach(function (r) {
      if (r.querySelector(".split-mode").value !== "free") r.querySelector(".split-amount").value = String(each);
    });
    renderSplitSummary();
  }

  // 全部我請: nobody owes me; the whole amount becomes one 人情 expense and the people are only listed.
  function treatAll() {
    let rows = Array.from(document.querySelectorAll("#split-rows .split-row"));
    if (!rows.length) { addSplitRow(); rows = Array.from(document.querySelectorAll("#split-rows .split-row")); }
    rows.forEach(function (r) {
      const m = r.querySelector(".split-mode");
      m.value = "free";
      m.dispatchEvent(new Event("change"));
    });
    renderSplitSummary();
  }

  function updateSplitVisibility() {
    const allowed = !els.txAdvance.value && state.txType === "expense" && (!state.editingId || Boolean(state.editingGroup));
    setVisible($("split-box"), allowed);
    setVisible($("split-body"), allowed && els.splitOn.checked);
    if (allowed && els.splitOn.checked && !document.querySelector("#split-rows .split-row")) addSplitRow();
    renderSplitSummary();
  }

  function resetSplit() {
    els.splitOn.checked = false;
    $("split-rows").innerHTML = "";
    updateSplitVisibility();
  }

  // ----- recently saved (stay on the form for fast entry) -----
  function pushRecent(rows) {
    const seenG = new Set();
    const entries = [];
    rows.forEach(function (r) {
      if (r.split_group) {
        if (seenG.has(r.split_group)) return;
        seenG.add(r.split_group);
        const total = rows.filter(function (x) { return x.split_group === r.split_group; })
          .reduce(function (sum, x) { return sum + Number(x.amount); }, 0);
        entries.push(Object.assign({}, r, { amount: round2(total), _group: true }));
      } else entries.push(r);
    });
    state.recentSaved = entries.concat(state.recentSaved || []).slice(0, 6);
    renderRecent();
  }

  function renderRecent() {
    const box = $("recent-saved");
    const ul = $("recent-saved-list");
    ul.innerHTML = "";
    const list = (state.recentSaved || []).filter(function (r) {
      return (state.allTx || []).some(function (t) { return t.id === r.id; });
    });
    box.hidden = list.length === 0;
    list.forEach(function (r) {
      const li = el("li", "recent-item");
      const label = shortDate(r.date) + (r.entry_time ? " " + timeLabel(r.entry_time) : "") + " " + (r._group ? "分攤" : r.advance_type ? r.advance_type + " " + (r.person || "") : (r.category || "")) +
        (r.note1 ? " · " + r.note1 : "");
      li.appendChild(el("span", "recent-label", label));
      li.appendChild(el("span", "recent-amt", formatTWD(r.amount)));
      const undo = el("button", "btn-danger", "復原");
      undo.type = "button";
      undo.addEventListener("click", function () { deleteTransaction(r, true); });
      li.appendChild(undo);
      ul.appendChild(li);
    });
  }

  // ----- dashboard -----
  function monthRows(ym) {
    const b = monthBounds(ym);
    return (state.allTx || []).filter(function (r) { return r.date >= b.start && r.date <= b.end; });
  }

  function sumBy(rows, pred) {
    return rows.reduce(function (s, r) { return pred(r) ? s + Number(r.amount) : s; }, 0);
  }

  function kpi(label, value, sub, cls) {
    const box = el("div", "kpi" + (cls ? " " + cls : ""));
    box.appendChild(el("span", "kpi-label", label));
    box.appendChild(el("span", "kpi-value", value));
    if (sub) box.appendChild(el("span", "kpi-sub", sub));
    return box;
  }

  function renderDashboard() {
    if (!els.dashMonth.value) els.dashMonth.value = state.dashMonth;
    const ym = state.dashMonth;
    const rows = monthRows(ym);
    const prev = monthRows(shiftMonth(ym, -1));
    const income = sumBy(rows, isIncomeRow);
    const expense = sumBy(rows, isExpenseRow);
    const prevExpense = sumBy(prev, isExpenseRow);
    const balance = income - expense;
    const today = todayISO();
    const isCurrent = today.slice(0, 7) === ym;
    const days = isCurrent ? Number(today.slice(8, 10)) : daysInMonth(ym);
    const box = els.dashKpis;
    box.innerHTML = "";
    box.appendChild(kpi("收入", formatTWD(income), "", "is-income"));
    box.appendChild(kpi("支出", formatTWD(expense),
      prevExpense ? "比上月" + (expense >= prevExpense ? "多 " : "少 ") + formatTWD(Math.abs(expense - prevExpense)) : "", "is-expense"));
    box.appendChild(kpi("結餘", formatTWD(balance), income > 0 ? "儲蓄率 " + Math.round((balance / income) * 100) + "%" : "",
      balance >= 0 ? "is-positive" : "is-negative"));
    box.appendChild(kpi("日均支出", formatTWD(Math.round(expense / Math.max(days, 1))), isCurrent ? "到今天 " + days + " 天" : daysInMonth(ym) + " 天"));
    renderDashCats(rows);
    renderTrend(ym);
    renderRanks(rows);
  }

  function renderDashCats(rows) {
    const byCat = {};
    rows.forEach(function (r) { if (isExpenseRow(r)) byCat[r.category] = (byCat[r.category] || 0) + Number(r.amount); });
    const cats = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; });
    const total = cats.reduce(function (sum, c) { return sum + byCat[c]; }, 0);
    const max = Math.max.apply(null, cats.map(function (c) { return byCat[c]; }).concat([1]));
    const box = els.dashCats;
    box.innerHTML = "";
    if (!cats.length) { box.appendChild(el("p", "empty-state", "這個月還沒有支出。")); return; }
    cats.forEach(function (c) {
      const spent = byCat[c];
      const row = el("div", "cat-row");
      row.dataset.category = c;
      const head = el("div", "cat-head");
      head.appendChild(el("span", "cat-name", c));
      const pct = total > 0 ? Math.round((spent / total) * 100) : 0;
      head.appendChild(el("span", "cat-amt", formatTWD(spent) + (total ? "（" + pct + "%）" : "")));
      row.appendChild(head);
      const bar = el("div", "cat-bar");
      const fill = el("span", "cat-fill is-plain");
      fill.style.width = (spent / max) * 100 + "%";
      bar.appendChild(fill);
      row.appendChild(bar);
      box.appendChild(row);
    });
  }

  function renderTrend(ym) {
    const months = [];
    for (let i = 11; i >= 0; i -= 1) months.push(shiftMonth(ym, -i));
    const data = months.map(function (m) {
      const rows = monthRows(m);
      return { m: m, inc: sumBy(rows, isIncomeRow), exp: sumBy(rows, isExpenseRow) };
    });
    const max = Math.max.apply(null, data.map(function (d) { return Math.max(d.inc, d.exp); }).concat([1]));
    const W = Math.max(340, Math.min(720, (els.dashTrend.clientWidth || 720) - 16)), H = W < 500 ? 200 : 220, padL = 40, padB = 26, padT = 10;
    const slot = (W - padL) / data.length;
    const bw = Math.max(4, slot * 0.34);
    const y = function (v) { return padT + (H - padT - padB) * (1 - v / max); };
    let svg = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="近 12 個月收入與支出長條圖" class="trend-svg">';
    [0, 0.5, 1].forEach(function (f) {
      const v = max * f, yy = y(v);
      svg += '<line x1="' + padL + '" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" class="grid"/>';
      svg += '<text x="' + (padL - 6) + '" y="' + (yy + 4) + '" text-anchor="end" class="axis">' + (v >= 1000 ? Math.round(v / 1000) + "k" : Math.round(v)) + "</text>";
    });
    data.forEach(function (d, i) {
      const x = padL + i * slot + slot / 2;
      const active = d.m === ym ? " is-active" : "";
      svg += '<rect data-i="' + i + '" class="bar-inc' + active + '" x="' + (x - bw) + '" y="' + y(d.inc) + '" width="' + bw + '" height="' + (H - padB - y(d.inc)) + '"><title>' + d.m + " 收入 " + formatTWD(d.inc) + "</title></rect>";
      svg += '<rect data-i="' + i + '" class="bar-exp' + active + '" x="' + x + '" y="' + y(d.exp) + '" width="' + bw + '" height="' + (H - padB - y(d.exp)) + '"><title>' + d.m + " 支出 " + formatTWD(d.exp) + "</title></rect>";
      svg += '<text x="' + x + '" y="' + (H - 8) + '" text-anchor="middle" class="axis' + active + '">' + Number(d.m.slice(5)) + "月</text>";
    });
    svg += "</svg>";
    els.dashTrend.innerHTML = svg + '<p class="trend-legend"><span class="lg-inc"></span>收入　<span class="lg-exp"></span>支出（都不含代墊；點長條看金額）</p><p id="trend-detail" class="trend-detail"></p>';
    const detail = $("trend-detail");
    const show = function (d) { detail.textContent = d.m.replace("-", " 年 ") + " 月：收入 " + formatTWD(d.inc) + "，支出 " + formatTWD(d.exp) + "，結餘 " + formatTWD(d.inc - d.exp); };
    show(data[data.length - 1]);
    els.dashTrend.querySelectorAll("rect[data-i]").forEach(function (r) {
      r.style.cursor = "pointer";
      r.addEventListener("click", function () { show(data[Number(r.dataset.i)]); });
    });
  }

  // A split group counts as ONE item (my expense = my share + treats). Category totals stay per row elsewhere.
  function expenseItems(rows) {
    const inMonth = new Set(rows.map(function (r) { return r.id; }));
    const seen = new Set();
    const items = [];
    rows.forEach(function (r) {
      if (!isExpenseRow(r)) return;
      if (r.split_group) {
        if (seen.has(r.split_group)) return;
        seen.add(r.split_group);
        const g = groupInfo(r.split_group);
        const amount = g.rows.reduce(function (sum, x) {
          return sum + (isExpenseRow(x) && inMonth.has(x.id) ? Number(x.amount) : 0);
        }, 0);
        const head = g.head || r;
        items.push({ date: head.date, amount: amount, note: (head.note1 || "").trim(), category: head.category || "" });
      } else {
        items.push({ date: r.date, amount: Number(r.amount), note: (r.note1 || "").trim(), category: r.category || "" });
      }
    });
    return items;
  }

  function renderRanks(rows) {
    const items = expenseItems(rows);
    const notes = {};
    items.forEach(function (it) {
      if (!it.note) return;
      if (!notes[it.note]) notes[it.note] = { n: 0, s: 0 };
      notes[it.note].n += 1;
      notes[it.note].s += it.amount;
    });
    const top = Object.keys(notes).sort(function (a, b) { return notes[b].n - notes[a].n || notes[b].s - notes[a].s; }).slice(0, 5);
    const ol1 = $("dash-top-notes");
    ol1.innerHTML = "";
    if (!top.length) ol1.appendChild(el("li", "empty-state", "沒有資料"));
    top.forEach(function (k) { ol1.appendChild(el("li", "", k + "　" + notes[k].n + " 次，共 " + formatTWD(notes[k].s))); });
    const big = items.slice().sort(function (a, b) { return b.amount - a.amount; }).slice(0, 5);
    const ol2 = $("dash-top-big");
    ol2.innerHTML = "";
    if (!big.length) ol2.appendChild(el("li", "empty-state", "沒有資料"));
    big.forEach(function (it) { ol2.appendChild(el("li", "", shortDate(it.date) + " " + formatTWD(it.amount) + "　" + (it.note || it.category))); });
  }

  function changeDashMonth(ym) {
    if (!/^\d{4}-\d{2}$/.test(ym)) return;
    state.dashMonth = ym;
    els.dashMonth.value = ym;
    renderDashboard();
  }

  // ----- trips page -----
  function tripRows(id) {
    return (state.allTx || []).filter(function (r) { return r.trip_id === id; });
  }

  function tripTotals(id) {
    const rows = tripRows(id);
    return {
      rows: rows,
      spent: sumBy(rows, isExpenseRow),
      fronted: sumBy(rows, function (r) { return r.advance_type === "我代墊"; }) - sumBy(rows, function (r) { return r.advance_type === "對方還我"; }),
    };
  }

  function tripDays(t) {
    if (!t.start_date || !t.end_date) return null;
    return Math.round((new Date(t.end_date) - new Date(t.start_date)) / 86400000) + 1;
  }

  function renderTrips() {
    const list = els.tripList;
    list.innerHTML = "";
    els.tripEmpty.hidden = state.trips.length > 0;
    if (state.tripDetailId && tripById(state.tripDetailId)) {
      list.hidden = true;
      renderTripDetail(tripById(state.tripDetailId));
      return;
    }
    list.hidden = false;
    els.tripDetail.hidden = true;
    state.trips.forEach(function (t) {
      const tt = tripTotals(t.id);
      const card = el("button", "trip-card" + (t.archived ? " is-archived" : ""));
      card.type = "button";
      card.dataset.tripId = t.id;
      card.appendChild(el("span", "trip-name", t.name));
      const dates = t.start_date ? formatDateLabel(t.start_date) + (t.end_date ? " – " + formatDateLabel(t.end_date).slice(5) : "") : "未設定日期";
      card.appendChild(el("span", "trip-dates", dates + (t.currency !== "TWD" ? " · " + t.currency : "")));
      card.appendChild(el("span", "trip-total", formatTWD(tt.spent)));
      card.appendChild(el("span", "trip-sub", tt.rows.length + " 筆" + (t.budget ? " · 預算 " + formatTWD(t.budget) : "")));
      if (t.budget) {
        const bar = el("span", "cat-bar");
        const f = el("span", "cat-fill " + (tt.spent > t.budget ? "is-over" : tt.spent > t.budget * 0.8 ? "is-warn" : "is-ok"));
        f.style.width = Math.min(100, (tt.spent / t.budget) * 100) + "%";
        bar.appendChild(f);
        card.appendChild(bar);
      }
      card.addEventListener("click", function () { state.tripDetailId = t.id; renderTrips(); window.scrollTo(0, 0); });
      list.appendChild(card);
    });
  }

  function renderTripDetail(t) {
    const box = els.tripDetail;
    box.hidden = false;
    box.innerHTML = "";
    const tt = tripTotals(t.id);
    const back = el("button", "btn btn-tiny", "‹ 所有旅行"); back.type = "button";
    back.addEventListener("click", function () { state.tripDetailId = null; renderTrips(); });
    box.appendChild(back);
    const h = el("h3", "trip-detail-title", t.name);
    box.appendChild(h);
    const days = tripDays(t);
    const sub = [t.start_date ? formatDateLabel(t.start_date) + " – " + formatDateLabel(t.end_date || t.start_date) : "未設定日期"];
    if (days) sub.push(days + " 天");
    if (t.currency !== "TWD") sub.push(t.currency + (t.fx_rate ? " 匯率 " + Number(t.fx_rate) : ""));
    box.appendChild(el("p", "panel-help", sub.join(" · ") + (t.note ? "　" + t.note : "")));
    const k = el("div", "dash-kpis");
    k.appendChild(kpi("我的花費", formatTWD(tt.spent), t.budget ? "預算 " + formatTWD(t.budget) + "，" + (tt.spent > t.budget ? "超出 " + formatTWD(tt.spent - t.budget) : "還剩 " + formatTWD(t.budget - tt.spent)) : "", "is-expense"));
    k.appendChild(kpi("幫別人墊（未還）", formatTWD(tt.fronted), "", ""));
    k.appendChild(kpi("日均", days ? formatTWD(Math.round(tt.spent / days)) : "—", "", ""));
    k.appendChild(kpi("筆數", String(tt.rows.length), "", ""));
    box.appendChild(k);

    const actions = el("div", "trip-actions");
    const add = el("button", "btn btn-primary", "記一筆到這趟"); add.type = "button";
    add.addEventListener("click", function () {
      resetTransactionForm();
      els.txTrip.value = t.id; state.tripManual = true; onTripChanged(false);
      if (t.start_date && t.end_date && (todayISO() < t.start_date || todayISO() > t.end_date)) els.txDate.value = t.start_date;
      setView("new"); scrollFormIntoView();
    });
    const edit = el("button", "btn btn-ghost", "編輯旅行"); edit.type = "button";
    edit.addEventListener("click", function () { openTripForm(t); });
    const filter = el("button", "btn btn-ghost", "在紀錄頁看全部"); filter.type = "button";
    filter.addEventListener("click", function () {
      state.month = ""; els.monthFilter.value = "";
      els.searchTrip.value = t.id; renderTransactions(); loadMonthly().catch(function () {}); setView("list");
    });
    const del = el("button", "btn btn-danger", "刪除旅行"); del.type = "button";
    del.addEventListener("click", function () { deleteTrip(t); });
    [add, edit, filter, del].forEach(function (b) { actions.appendChild(b); });
    box.appendChild(actions);

    // by category
    const byCat = {};
    tt.rows.forEach(function (r) { if (isExpenseRow(r)) byCat[r.category] = (byCat[r.category] || 0) + Number(r.amount); });
    const cats = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; });
    box.appendChild(el("h3", "dash-h", "分類"));
    const cbox = el("div", "dash-cats");
    if (!cats.length) cbox.appendChild(el("p", "empty-state", "還沒有支出。"));
    cats.forEach(function (c) {
      const row = el("div", "cat-row");
      const head = el("div", "cat-head");
      head.appendChild(el("span", "cat-name", c));
      head.appendChild(el("span", "cat-amt", formatTWD(byCat[c]) + "（" + Math.round((byCat[c] / tt.spent) * 100) + "%）"));
      row.appendChild(head);
      const bar = el("div", "cat-bar"); const f = el("span", "cat-fill is-plain");
      f.style.width = (byCat[c] / byCat[cats[0]]) * 100 + "%"; bar.appendChild(f); row.appendChild(bar);
      cbox.appendChild(row);
    });
    box.appendChild(cbox);

    // per person (advances inside this trip)
    const people = {};
    tt.rows.forEach(function (r) {
      if (!r.advance_type || !r.person) return;
      const sign = r.advance_type === "我代墊" ? 1 : r.advance_type === "對方還我" ? -1 : r.advance_type === "對方代墊" ? -1 : 1;
      people[r.person] = (people[r.person] || 0) + sign * Number(r.amount);
    });
    const names = Object.keys(people);
    if (names.length) {
      box.appendChild(el("h3", "dash-h", "這趟的代墊"));
      const ul = el("ul", "dash-rank");
      names.forEach(function (n) {
        const v = people[n];
        ul.appendChild(el("li", "", n + "　" + (v > 0 ? "欠你 " + formatTWD(v) : v < 0 ? "你欠他 " + formatTWD(-v) : "已結清")));
      });
      box.appendChild(ul);
    }

    // by day
    const byDay = {};
    tt.rows.forEach(function (r) { if (isExpenseRow(r)) byDay[r.date] = (byDay[r.date] || 0) + Number(r.amount); });
    const daysList = Object.keys(byDay).sort();
    if (daysList.length) {
      box.appendChild(el("h3", "dash-h", "每天花費"));
      const ul = el("ul", "day-list");
      daysList.forEach(function (d) { ul.appendChild(el("li", "", formatDateLabel(d) + "　" + formatTWD(byDay[d]))); });
      box.appendChild(ul);
    }
  }

  function openTripForm(t) {
    state.editingTripId = t ? t.id : null;
    $("trip-form-title").textContent = t ? "編輯旅行" : "新增旅行";
    $("trip-name").value = t ? t.name : "";
    $("trip-start").value = t && t.start_date ? t.start_date : "";
    $("trip-end").value = t && t.end_date ? t.end_date : "";
    $("trip-currency").value = t ? t.currency : "TWD";
    $("trip-rate").value = t && t.fx_rate ? String(Number(t.fx_rate)) : "";
    $("trip-budget").value = t && t.budget ? String(Number(t.budget)) : "";
    $("trip-note").value = t && t.note ? t.note : "";
    showError($("trip-error"), "");
    els.tripForm.hidden = false;
    els.tripForm.scrollIntoView({ behavior: "smooth", block: "start" });
    $("trip-name").focus({ preventScroll: true });
  }

  async function submitTrip(event) {
    event.preventDefault();
    const name = $("trip-name").value.trim();
    const start = $("trip-start").value || null;
    const end = $("trip-end").value || null;
    const currency = $("trip-currency").value;
    const rateRaw = $("trip-rate").value.trim();
    const budgetRaw = $("trip-budget").value.trim();
    const rate = rateRaw ? evalAmount(rateRaw) : null;
    const budget = budgetRaw ? evalAmount(budgetRaw) : null;
    if (!name) return showError($("trip-error"), "請填旅行名稱。");
    if (start && end && start > end) return showError($("trip-error"), "結束日期不能早於開始日期。");
    if (rateRaw && !(rate > 0)) return showError($("trip-error"), "匯率要是大於 0 的數字。");
    if (budgetRaw && !(budget > 0)) return showError($("trip-error"), "預算要是大於 0 的數字。");
    const payload = { name: name, start_date: start, end_date: end, currency: currency,
      fx_rate: currency === "TWD" ? null : rate, budget: budget, note: blankToNull($("trip-note").value) };
    try {
      const res = state.editingTripId
        ? await state.client.from("trips").update(payload).eq("id", state.editingTripId)
        : await state.client.from("trips").insert(payload);
      if (res.error) throw res.error;
      els.tripForm.hidden = true;
      await loadTrips();
      renderTrips();
      showBanner(state.editingTripId ? "旅行已更新。" : "已新增旅行「" + name + "」。", false);
      state.editingTripId = null;
    } catch (error) {
      console.error(error);
      showError($("trip-error"), "儲存失敗，請稍後再試。");
    }
  }

  async function deleteTrip(t) {
    const n = tripRows(t.id).length;
    if (!window.confirm("要刪除旅行「" + t.name + "」嗎？\n底下的 " + n + " 筆紀錄不會被刪掉，只是不再掛在這趟旅行。")) return;
    const { error } = await state.client.from("trips").delete().eq("id", t.id);
    if (error) { showBanner("刪除失敗，請稍後再試。", true); return; }
    state.tripDetailId = null;
    await Promise.all([loadTrips(), loadAllTx()]);
    renderTrips();
    showBanner("已刪除旅行。", false);
  }

  async function fetchRate() {
    const cur = $("trip-currency").value;
    const hint = $("trip-rate-hint");
    if (cur === "TWD") { hint.textContent = "台幣不用匯率。"; return; }
    hint.textContent = "抓取中…";
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/" + cur);
      const data = await res.json();
      const rate = data && data.rates && data.rates.TWD;
      if (!rate) throw new Error("no rate");
      $("trip-rate").value = String(Math.round(rate * 10000) / 10000);
      hint.textContent = "參考匯率 1 " + cur + " = " + $("trip-rate").value + " 台幣（來源 open.er-api.com，" + (data.time_last_update_utc || "").slice(5, 16) + "）。實際換匯匯率可以自己改。";
    } catch (error) {
      hint.textContent = "抓不到匯率，請自己輸入。";
    }
  }

  // ----- advances: details + settle up -----
  function advanceRowsFor(person) {
    return (state.allTx || []).filter(function (r) { return r.advance_type && r.person === person; });
  }

  function settleUp(person, net) {
    resetTransactionForm();
    els.txAdvance.value = net > 0 ? "對方還我" : "我還對方";
    updateAdvanceMode();
    els.txPerson.value = person;
    els.txAmount.value = String(Math.abs(net));
    els.txNote1.value = "結清";
    setView("new");
    scrollFormIntoView();
    showBanner("已幫你填好「" + person + "」的結清金額，確認後按儲存。", false);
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
        renderTransactions();
        await loadMonthly();
      } catch (error) {
        console.error(error);
        showBanner("紀錄載入失敗，請稍後再試。", true);
      }
    });
    // ----- v8 bindings -----
    document.querySelectorAll("[data-day-offset]").forEach(function (b) {
      b.addEventListener("click", function () {
        els.txDate.value = addDaysISO(todayISO(), Number(b.dataset.dayOffset));
        autoPickTrip();
      });
    });
    document.querySelectorAll("[data-calc]").forEach(function (b) {
      b.addEventListener("click", function () { pressCalc(b.dataset.calc); });
    });
    els.txAmount.addEventListener("input", updateCalcPreview);
    els.txAmount.addEventListener("blur", function () {
      const raw = els.txAmount.value;
      if (/[+\-*/×÷]/.test(raw.replace(/^-/, ""))) {
        const v = evalAmount(raw);
        if (Number.isFinite(v)) { els.txAmount.value = String(v); updateCalcPreview(); }
      }
    });
    els.txNote1.addEventListener("change", applyNoteHint);
    els.txCategory.addEventListener("change", function () { state.catManual = true; });
    els.txPayment.addEventListener("change", function () { state.payManual = true; });
    els.txAmount.addEventListener("input", function () { state.amtManual = true; });
    els.tagInput.addEventListener("input", function () {
      // a comma ends the tag you are typing
      if (/[,，、]/.test(els.tagInput.value)) flushTagInput(); else renderTagSuggest();
    });
    els.tagInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { e.preventDefault(); flushTagInput(); }
      else if (e.key === "Backspace" && !els.tagInput.value && state.formTags.length) { state.formTags.pop(); renderFormTags(); }
    });
    els.tagInput.addEventListener("blur", function (ev) {
      const to = ev.relatedTarget;
      if (to && $("tag-suggest").contains(to)) return;
      if (els.tagInput.value.trim()) flushTagInput();
    });
    $("tag-manage-btn").addEventListener("click", function () {
      const box = $("tag-manage");
      box.hidden = !box.hidden;
      if (!box.hidden) renderTagManager();
    });
    els.txDate.addEventListener("change", autoPickTrip);
    els.txTime.addEventListener("input", function () { state.timeManual = true; });
    $("tx-time-now").addEventListener("click", function () { els.txTime.value = nowTimeISO(); state.timeManual = false; });
    $("split-treat-all").addEventListener("click", treatAll);
    els.txTrip.addEventListener("change", function () { onTripChanged(true); });
    els.txOrig.addEventListener("input", onOrigInput);
    els.splitOn.addEventListener("change", updateSplitVisibility);
    $("split-add").addEventListener("click", function () { addSplitRow().querySelector("input").focus(); });
    $("split-even").addEventListener("click", evenSplit);
    $("tpl-manage-btn").addEventListener("click", function () {
      const box = $("tpl-manage");
      box.hidden = !box.hidden;
      if (!box.hidden) box.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    let searchTimer = null;
    els.searchQ.addEventListener("input", function () {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(renderTransactions, 150);
    });
    [els.searchType, els.searchCategory, els.searchTrip].forEach(function (s2) { s2.addEventListener("change", renderTransactions); });
    $("export-csv").addEventListener("click", exportVisibleCSV);
    $("backup-csv").addEventListener("click", exportAllCSV);
    $("backup-json").addEventListener("click", exportAllJSON);
    els.dashMonth.addEventListener("change", function () { changeDashMonth(els.dashMonth.value); });
    $("dash-prev").addEventListener("click", function () { changeDashMonth(shiftMonth(state.dashMonth, -1)); });
    $("dash-next").addEventListener("click", function () { changeDashMonth(shiftMonth(state.dashMonth, 1)); });
    $("trip-new-btn").addEventListener("click", function () { state.tripDetailId = null; renderTrips(); openTripForm(null); });
    els.tripForm.addEventListener("submit", submitTrip);
    $("trip-cancel").addEventListener("click", function () { els.tripForm.hidden = true; });
    $("trip-rate-fetch").addEventListener("click", fetchRate);

    els.monthAll.addEventListener("click", async function () {
      state.month = "";
      els.monthFilter.value = "";
      try {
        renderTransactions();
        await loadMonthly();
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
    els.txTime.value = nowTimeISO();
    els.monthFilter.value = state.month;
    els.checklistMonth.value = state.checklistMonth;
    els.dashMonth.value = state.dashMonth;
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

  // If the browser served a stale page, tell the user and offer a clean reload.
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
    autoQuickItems: autoQuickItems,
    applyQuickItem: applyQuickItem,
    tagsForNote: tagsForNote,
    FEE_RATE: FEE_RATE,
    ODD_LOT_MIN_FEE: ODD_LOT_MIN_FEE,
    BOARD_LOT_MIN_FEE: BOARD_LOT_MIN_FEE,
  };
})();
