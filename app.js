(function () {
  "use strict";

  const APP_VERSION = "5";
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
  }

  async function refreshAll() {
    const parts = [
      ["分類與支付方式", loadLookups],
      ["記帳紀錄", loadTransactions],
      ["月結算", loadMonthly],
      ["代墊結算", loadSummary],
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
      await Promise.all([loadLookups(), loadTransactions(), loadMonthly(), loadSummary()]);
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
      await Promise.all([loadLookups(), loadTransactions(), loadMonthly(), loadSummary()]);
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
  };
})();
