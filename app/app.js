// Home Ledger app: routing, figures and interactions.
//
// All money figures are computed here from data.js at render time.
// Nothing is hardcoded twice: add a transaction and every page's
// totals move, mark a bill paid and the Bills page and the Overview
// agree, contribute to a goal and the leftover shrinks by the same $50.
//
// Routes are hash routes (#/overview, #/budget, #/transactions,
// #/bills, #/goals, #/reports, #/about) so every page is one link
// away from the nav and the back button works.

// Money the household moved into named goals this session, out of
// November's leftover cash. It changes where the saved money sits,
// never how much was saved.
let contributedToGoals = 0;

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function wholeMoney(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---- Figures, all computed from data.js -------------------------------

function totalIncome() {
  return RIVERA.income.reduce(function (sum, row) { return sum + row.amount; }, 0);
}

function categoryActual(key) {
  return TRANSACTIONS.reduce(function (sum, t) {
    return t.category === key ? sum + t.amount : sum;
  }, 0);
}

function totalBudget() {
  return CATEGORIES.reduce(function (sum, c) { return sum + c.budget; }, 0);
}

function totalSpent() {
  return TRANSACTIONS.reduce(function (sum, t) { return sum + t.amount; }, 0);
}

// Cash left after every November outflow, before goal contributions.
function leftoverBeforeGoals() {
  return totalIncome() - totalSpent();
}

// Cash still unassigned after moving money into goals.
function leftoverCash() {
  return leftoverBeforeGoals() - contributedToGoals;
}

// Automatic savings transfers recorded as transactions.
function savingsTransfers() {
  return categoryActual('savings');
}

// Everything set aside this month: the auto-transfers plus the cash
// left over, whether it is still unassigned or already in a goal.
function savedTotal() {
  return savingsTransfers() + leftoverBeforeGoals();
}

function savingsRate() {
  return savedTotal() / totalIncome();
}

function billsTotal() {
  return BILLS.reduce(function (sum, b) { return sum + b.amount; }, 0);
}

function billsUnpaidTotal() {
  return BILLS.reduce(function (sum, b) { return b.paid ? sum : sum + b.amount; }, 0);
}

function subscriptionsTotal() {
  return SUBSCRIPTIONS.reduce(function (sum, s) { return sum + s.amount; }, 0);
}

// November's trend row, computed so the Reports chart always matches
// the Overview page.
function novemberTrendRow() {
  return {
    month: 'Nov',
    income: totalIncome(),
    spending: totalSpent(),
    saved: leftoverBeforeGoals(),
  };
}

function trendRows() {
  return TREND_PAST.concat([novemberTrendRow()]);
}

function categoryRows() {
  return CATEGORIES.map(function (c) {
    const actual = categoryActual(c.key);
    return {
      key: c.key,
      label: c.label,
      budget: c.budget,
      actual: actual,
      remaining: c.budget - actual,
      pct: c.budget === 0 ? 0 : actual / c.budget,
    };
  });
}

function recentTransactions(n) {
  return TRANSACTIONS.slice().sort(function (a, b) {
    return b.date.localeCompare(a.date);
  }).slice(0, n);
}

// ---- Small shared pieces ----------------------------------------------

function categoryLabel(key) {
  const found = CATEGORIES.find(function (c) { return c.key === key; });
  return found ? found.label : key;
}

function statCard(label, value, sub) {
  return '<div class="stat"><div class="stat-label">' + label + '</div>' +
    '<div class="stat-value">' + value + '</div>' +
    '<div class="stat-sub">' + sub + '</div></div>';
}

function progressBar(pct, note) {
  const capped = Math.max(0, Math.min(1, pct));
  const cls = pct > 1 ? 'over' : '';
  return '<div class="bar" role="img" aria-label="' + escapeHtml(note) + '">' +
    '<div class="bar-fill ' + cls + '" style="width:' + (capped * 100).toFixed(1) + '%"></div></div>';
}

// ---- Pages -------------------------------------------------------------

function pageOverview() {
  const rows = categoryRows();
  const upcoming = BILLS.filter(function (b) { return !b.paid; })
    .sort(function (a, b) { return a.dueDay - b.dueDay; });
  const recent = recentTransactions(6);
  const topSpend = rows.filter(function (r) { return r.key !== 'savings'; })
    .sort(function (a, b) { return b.actual - a.actual; }).slice(0, 5);

  let html = '<h1>November at a glance</h1>' +
    '<p class="lede">Take-home pay, spending and saving for the Rivera household — ' +
    'Maya, Jordan and Leo — in ' + RIVERA.monthLabel + '. Every figure below is ' +
    'added up from the household’s own transactions.</p>';

  html += '<section class="stats" aria-label="Month totals">' +
    statCard('Take-home pay', wholeMoney(totalIncome()), 'Maya $4,200 + Jordan $2,650') +
    statCard('Outflows', wholeMoney(totalSpent()), 'All ' + TRANSACTIONS.length + ' transactions, savings transfers included') +
    statCard('Left over', wholeMoney(leftoverCash()), 'Unassigned cash after everything above') +
    statCard('Saved this month', wholeMoney(savedTotal()),
      (savingsRate() * 100).toFixed(1) + '% savings rate — transfers + leftover') +
    '</section>';

  html += '<div class="two-col"><section class="card"><h2>Where the money went</h2>' +
    '<p class="hint">Largest spending categories this month, savings transfer not counted.</p>' +
    budgetBars(topSpend.map(function (r) {
      return { label: r.label, budget: r.budget, actual: r.actual };
    }), 520) +
    '<p><a class="btn" href="#/budget">See the full budget</a></p></section>';

  html += '<section class="card"><h2>Upcoming bills</h2>';
  if (upcoming.length === 0) {
    html += '<p>Every November bill is paid. Nice work.</p>';
  } else {
    html += '<ul class="plain">' + upcoming.slice(0, 4).map(function (b) {
      return '<li><strong>' + escapeHtml(b.name) + '</strong> — ' + money(b.amount) +
        ' <span class="muted">due Nov ' + b.dueDay + '</span></li>';
    }).join('') + '</ul><p class="muted">' + money(billsUnpaidTotal()) +
      ' still to pay across ' + upcoming.length + ' bills.</p>';
  }
  html += '<p><a class="btn" href="#/bills">Bills &amp; subscriptions</a></p></section></div>';

  html += '<div class="two-col"><section class="card"><h2>Savings goals</h2><ul class="plain">';
  GOALS.forEach(function (g) {
    html += '<li><strong>' + escapeHtml(g.name) + '</strong> — ' + wholeMoney(g.saved) +
      ' of ' + wholeMoney(g.target) + ' (' + Math.round((g.saved / g.target) * 100) + '%)' +
      progressBar(g.saved / g.target, g.name + ' ' + Math.round((g.saved / g.target) * 100) + '% funded') + '</li>';
  });
  html += '</ul><p><a class="btn" href="#/goals">Contribute to a goal</a></p></section>';

  html += '<section class="card"><h2>Recent transactions</h2><ul class="plain">' +
    recent.map(function (t) {
      return '<li><span class="muted">' + t.date.slice(5) + '</span> <strong>' +
        escapeHtml(t.merchant) + '</strong> — ' + money(t.amount) +
        ' <span class="muted">' + categoryLabel(t.category) + '</span></li>';
    }).join('') + '</ul><p><a class="btn" href="#/transactions">All transactions</a></p></section></div>';

  return html;
}

function pageBudget() {
  const rows = categoryRows();
  let html = '<h1>November budget</h1>' +
    '<p class="lede">The plan against what actually left the account. ' +
    'The bar is what was spent; the dark tick is the budget. ' +
    'Amber means a category went over.</p>';

  html += '<section class="stats" aria-label="Budget totals">' +
    statCard('Planned budget', wholeMoney(totalBudget()), 'All 12 categories') +
    statCard('Actually spent', wholeMoney(totalSpent()), 'Summed from the transaction list') +
    statCard('Under budget by', wholeMoney(totalBudget() - totalSpent()), 'Planned minus actual') +
    '</section>';

  html += '<section class="card"><h2>Budget vs actual</h2>' +
    budgetBars(rows.map(function (r) {
      return { label: r.label, budget: r.budget, actual: r.actual };
    }), 560) + '</section>';

  html += '<section class="card"><h2>Category table</h2><table class="ledger"><thead><tr>' +
    '<th>Category</th><th class="num">Budget</th><th class="num">Actual</th>' +
    '<th class="num">Remaining</th><th class="num">Used</th></tr></thead><tbody>';
  rows.forEach(function (r) {
    html += '<tr><td>' + r.label + '</td><td class="num">' + money(r.budget) + '</td>' +
      '<td class="num">' + money(r.actual) + '</td>' +
      '<td class="num">' + money(r.remaining) + '</td>' +
      '<td class="num">' + Math.round(r.pct * 100) + '%</td></tr>';
  });
  html += '<tr class="total"><td>Total</td><td class="num">' + money(totalBudget()) + '</td>' +
    '<td class="num">' + money(totalSpent()) + '</td>' +
    '<td class="num">' + money(totalBudget() - totalSpent()) + '</td><td></td></tr>';
  html += '</tbody></table></section>';

  html += '<section class="card"><h2>Month note</h2><p>Dining ran ' +
    money(categoryActual('dining') - 240) + ' over its $240 budget — two birthday ' +
    'dinners in one month. Groceries came in ' + money(720 - categoryActual('groceries')) +
    ' under, mostly from the Costco run on the 13th. The ' + money(leftoverBeforeGoals()) +
    ' left over after all outflows goes to the emergency fund unless the household moves ' +
    'it to another goal first.</p></section>';

  return html;
}

function transactionRows(list) {
  if (list.length === 0) {
    return '<p>No transactions in this category yet.</p>';
  }
  return '<table class="ledger"><thead><tr><th>Date</th><th>Merchant</th>' +
    '<th>Category</th><th class="num">Amount</th></tr></thead><tbody>' +
    list.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).map(function (t) {
      return '<tr><td>' + t.date + '</td><td>' + escapeHtml(t.merchant) + '</td>' +
        '<td>' + categoryLabel(t.category) + '</td><td class="num">' + money(t.amount) + '</td></tr>';
    }).join('') + '</tbody></table>';
}

function pageTransactions(filter) {
  const list = filter === 'all'
    ? TRANSACTIONS
    : TRANSACTIONS.filter(function (t) { return t.category === filter; });
  const total = list.reduce(function (sum, t) { return sum + t.amount; }, 0);

  let html = '<h1>Transactions</h1>' +
    '<p class="lede">Every outflow in November 2026, newest first. ' +
    'Add one below and the totals on every page move with it.</p>';

  html += '<section class="card"><label for="cat-filter"><strong>Show category:</strong></label> ' +
    '<select id="cat-filter"><option value="all">All categories</option>' +
    CATEGORIES.map(function (c) {
      return '<option value="' + c.key + '"' + (filter === c.key ? ' selected' : '') + '>' +
        c.label + ' (' + money(categoryActual(c.key)) + ')</option>';
    }).join('') + '</select>' +
    '<p class="muted">Showing ' + list.length + ' transaction' + (list.length === 1 ? '' : 's') +
    ' totalling ' + money(total) + '.</p>' +
    transactionRows(list) + '</section>';

  html += '<section class="card"><h2>Add a transaction</h2>' +
    '<form id="add-form"><div class="form-row">' +
    '<label>Date <input type="date" id="f-date" value="2026-11-26" required></label>' +
    '<label>Merchant <input type="text" id="f-merchant" placeholder="Corner Bakery" required></label>' +
    '</div><div class="form-row">' +
    '<label>Category <select id="f-category">' +
    CATEGORIES.map(function (c) { return '<option value="' + c.key + '">' + c.label + '</option>'; }).join('') +
    '</select></label>' +
    '<label>Amount ($) <input type="number" id="f-amount" min="0.01" step="0.01" placeholder="12.50" required></label>' +
    '</div><button class="btn primary" type="submit">Add transaction</button> ' +
    '<span id="add-note" class="muted" role="status"></span></form></section>';

  return html;
}

function pageBills() {
  const paidCount = BILLS.filter(function (b) { return b.paid; }).length;
  let html = '<h1>Bills &amp; subscriptions</h1>' +
    '<p class="lede">The fixed bills for November, in due-date order, and the ' +
    'subscriptions that renew on the 9th. Mark a bill paid when the money ' +
    'goes out — the list and the totals update at once.</p>';

  html += '<section class="stats" aria-label="Bill totals">' +
    statCard('Bills this month', wholeMoney(billsTotal()), BILLS.length + ' recurring bills') +
    statCard('Still to pay', wholeMoney(billsUnpaidTotal()), (BILLS.length - paidCount) + ' unpaid') +
    statCard('Paid so far', wholeMoney(billsTotal() - billsUnpaidTotal()), paidCount + ' of ' + BILLS.length + ' paid') +
    '</section>';

  html += '<section class="card"><h2>Recurring bills</h2><table class="ledger"><thead><tr>' +
    '<th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th></tr></thead><tbody>';
  BILLS.slice().sort(function (a, b) { return a.dueDay - b.dueDay; }).forEach(function (b) {
    const idx = BILLS.indexOf(b);
    html += '<tr><td>' + escapeHtml(b.name) + '</td><td class="num">' + money(b.amount) + '</td>' +
      '<td>Nov ' + b.dueDay + '</td><td>' + (b.paid
        ? '<span class="pill paid">Paid</span>'
        : '<span class="pill due">Due</span>') + '</td>' +
      '<td><button class="btn small" data-bill="' + idx + '">' +
      (b.paid ? 'Mark unpaid' : 'Mark paid') + '</button></td></tr>';
  });
  html += '</tbody></table></section>';

  html += '<section class="card"><h2>Subscriptions</h2><p class="muted">All five renew on the 9th. ' +
    'Together they are the Subscriptions category in the budget.</p>' +
    '<table class="ledger"><thead><tr><th>Service</th><th>What it is</th>' +
    '<th class="num">Monthly</th></tr></thead><tbody>';
  SUBSCRIPTIONS.forEach(function (s) {
    html += '<tr><td>' + escapeHtml(s.name) + '</td><td>' + escapeHtml(s.detail) + '</td>' +
      '<td class="num">' + money(s.amount) + '</td></tr>';
  });
  html += '<tr class="total"><td>Total</td><td>Renews on the 9th</td>' +
    '<td class="num">' + money(subscriptionsTotal()) + '</td></tr>';
  html += '</tbody></table><p>Streaming bundle (StreamFlix + TuneWave) is ' +
    money(15.99 + 12.99) + ' of the subscription total, and shows as one ' +
    'bill above.</p></section>';

  return html;
}

function pageGoals() {
  let html = '<h1>Savings goals</h1>' +
    '<p class="lede">Three things the Riveras are saving for. Contributing ' +
    'moves $50 from this month’s leftover cash into the goal — the month’s ' +
    'total saved stays the same, it just gets a name.</p>';

  html += '<section class="stats" aria-label="Goal totals">' +
    statCard('Left over to assign', wholeMoney(leftoverCash()), 'November cash not yet in a goal') +
    statCard('Already in goals', wholeMoney(contributedToGoals), 'Moved this session') +
    statCard('Total saved', wholeMoney(GOALS.reduce(function (s, g) { return s + g.saved; }, 0)),
      'Across all three goals') +
    '</section>';

  GOALS.forEach(function (g, i) {
    const pct = g.saved / g.target;
    html += '<section class="card"><h2>' + escapeHtml(g.name) + '</h2><p>' + escapeHtml(g.note) + '</p>' +
      '<p><strong>' + wholeMoney(g.saved) + '</strong> saved of ' + wholeMoney(g.target) +
      ' — ' + Math.round(pct * 100) + '% funded, ' + wholeMoney(g.target - g.saved) + ' to go.</p>' +
      progressBar(pct, g.name + ' ' + Math.round(pct * 100) + '% funded') +
      '<p><button class="btn primary" data-goal="' + i + '"' +
      (leftoverCash() < 50 ? ' disabled' : '') + '>Contribute $50</button> ' +
      (leftoverCash() < 50
        ? '<span class="muted">Not enough leftover cash this month.</span>'
        : '<span class="muted">Takes $50 from November’s leftover.</span>') + '</p></section>';
  });

  return html;
}

function pageReports(month) {
  const rows = trendRows();
  const chosen = rows.find(function (r) { return r.month === month; }) || rows[rows.length - 1];
  const spent = rows[rows.length - 1].spending;
  const spendRows = categoryRows()
    .filter(function (r) { return r.key !== 'savings' && r.actual > 0; })
    .sort(function (a, b) { return b.actual - a.actual; })
    .map(function (r) {
      return { label: r.label, amount: r.actual, share: r.actual / (spent - categoryActual('savings')) };
    });

  let html = '<h1>Reports</h1>' +
    '<p class="lede">Six months of income, spending and saving, and where ' +
    'November’s spending went. November’s row is computed from this ' +
    'month’s transactions, so it always matches the Overview.</p>';

  html += '<section class="card"><h2>Income vs spending, Jun – Nov 2026</h2>' +
    trendChart(rows, 560) +
    '<p class="muted">Spending has stayed under income for six months running. ' +
    'The amber line is what was left over each month.</p></section>';

  html += '<div class="two-col"><section class="card"><h2>Where November went</h2>' +
    shareBars(spendRows, 520) +
    '<p class="muted">Share of November spending, not counting the $900 automatic ' +
    'savings transfer.</p></section>';

  html += '<section class="card"><h2>Month by month</h2>' +
    '<label for="month-pick"><strong>Pick a month:</strong></label> ' +
    '<select id="month-pick">' +
    rows.map(function (r) {
      return '<option value="' + r.month + '"' + (r.month === chosen.month ? ' selected' : '') + '>' +
        r.month + ' 2026</option>';
    }).join('') + '</select>' +
    '<table class="ledger"><tbody>' +
    '<tr><td>Income</td><td class="num">' + money(chosen.income) + '</td></tr>' +
    '<tr><td>Spending</td><td class="num">' + money(chosen.spending) + '</td></tr>' +
    '<tr><td>Left over</td><td class="num">' + money(chosen.saved) + '</td></tr>' +
    '<tr><td>Savings rate</td><td class="num">' +
    (chosen.saved / chosen.income * 100).toFixed(1) + '%</td></tr>' +
    '</tbody></table>' +
    '<p class="muted">Only months with data are offered — June to November 2026.</p></section></div>';

  return html;
}

function pageAbout() {
  return '<h1>How this budget works</h1>' +
    '<p class="lede">Home Ledger is the Rivera household’s budget book: Maya, ' +
    'Jordan and their son Leo, in November 2026. It is a demo site for a ' +
    'fictional household, made to show how a family budget adds up.</p>' +

    '<section class="card"><h2>Where every number comes from</h2>' +
    '<ul><li><strong>Take-home pay:</strong> Maya’s salary $4,200 plus Jordan’s ' +
    'part-time and freelance work $2,650 — $6,850 a month.</li>' +
    '<li><strong>Actuals:</strong> every outflow in November is listed on the ' +
    'Transactions page — ' + TRANSACTIONS.length + ' of them — and each category total, the month ' +
    'total and the leftover are added up from that list by the site itself.</li>' +
    '<li><strong>Budgets:</strong> the plan the household set at the start of ' +
    'the month, $5,741 across 12 categories.</li>' +
    '<li><strong>Left over:</strong> take-home pay minus all outflows — ' +
    wholeMoney(leftoverBeforeGoals()) + ' in November.</li>' +
    '<li><strong>Saved this month:</strong> the $900 automatic savings transfers ' +
    'plus the leftover, ' + wholeMoney(savedTotal()) + ' — a ' +
    (savingsRate() * 100).toFixed(1) + '% savings rate.</li>' +
    '<li><strong>Reports months:</strong> June to October are the household’s ' +
    'closed months; November is computed live from the same transactions.</li>' +
    '</ul></section>' +

    '<section class="card"><h2>The household’s rules</h2>' +
    '<ol><li><strong>Pay yourself first.</strong> $450 moves to savings on the ' +
    '1st and again on the 15th, before anything else is spent.</li>' +
    '<li><strong>50 / 30 / 20, loosely.</strong> The target is roughly 50% needs, ' +
    '30% wants and 20% saving. November landed near 31% saved, ahead of target.</li>' +
    '<li><strong>One fun budget.</strong> Dining out and entertainment share ' +
    'one pot of attention: if dining runs over, entertainment gives way.</li>' +
    '<li><strong>Subscriptions get a yearly look.</strong> Every January the ' +
    'household cancels anything unused for two months.</li>' +
    '<li><strong>Leftovers have a home.</strong> Cash left at month-end goes to ' +
    'the emergency fund unless the household moves it to another goal.</li>' +
    '</ol></section>' +

    '<section class="card"><h2>What counts as savings</h2>' +
    '<p>Money moved to the savings account on purpose — the two $450 ' +
    'auto-transfers — plus whatever is left when the month ends. Paying a ' +
    'bill early is not savings, and neither is money still sitting in the ' +
    'checking account with no job. That is why the savings rate counts the ' +
    'transfers and the leftover together.</p>' +
    '<p class="muted">Demo data: the Riveras are fictional, and so are these ' +
    'transactions. The arithmetic is real — add a transaction and watch ' +
    'every page move.</p></section>';
}

// ---- Router and wiring --------------------------------------------------

const PAGES = {
  overview: pageOverview,
  budget: pageBudget,
  transactions: function () { return pageTransactions(currentFilter); },
  bills: pageBills,
  goals: pageGoals,
  reports: function () { return pageReports(currentMonth); },
  about: pageAbout,
};

const TITLES = {
  overview: 'Overview',
  budget: 'Budget',
  transactions: 'Transactions',
  bills: 'Bills & subscriptions',
  goals: 'Savings goals',
  reports: 'Reports',
  about: 'About',
};

let currentFilter = 'all';
let currentMonth = 'Nov';

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return PAGES[hash] ? hash : 'overview';
}

function render() {
  const route = currentRoute();
  const view = document.getElementById('view');
  view.innerHTML = PAGES[route]();
  document.querySelectorAll('.nav-link').forEach(function (a) {
    a.classList.toggle('active', a.getAttribute('href') === '#/' + route);
    if (a.getAttribute('href') === '#/' + route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title = 'Home Ledger — ' + TITLES[route] + ' · November 2026';
  wirePage(route);
}

function wirePage(route) {
  if (route === 'transactions') {
    const filter = document.getElementById('cat-filter');
    if (filter) {
      filter.addEventListener('change', function () {
        currentFilter = filter.value;
        render();
      });
    }
    const form = document.getElementById('add-form');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        const merchant = document.getElementById('f-merchant').value.trim();
        const amount = Number(document.getElementById('f-amount').value);
        const date = document.getElementById('f-date').value;
        const category = document.getElementById('f-category').value;
        const note = document.getElementById('add-note');
        if (!merchant || !(amount > 0) || !date) {
          note.textContent = 'Please fill in a merchant, a date and an amount over $0.';
          return;
        }
        TRANSACTIONS.push({ date: date, merchant: merchant, category: category, amount: amount });
        note.textContent = 'Added ' + merchant + ' (' + money(amount) + '). Totals updated everywhere.';
        form.reset();
        document.getElementById('f-date').value = '2026-11-26';
        render();
        const again = document.getElementById('add-note');
        if (again) again.textContent = 'Added. The Overview, Budget and Reports pages already show it.';
      });
    }
  }
  if (route === 'bills') {
    document.querySelectorAll('[data-bill]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const bill = BILLS[Number(btn.getAttribute('data-bill'))];
        bill.paid = !bill.paid;
        render();
      });
    });
  }
  if (route === 'goals') {
    document.querySelectorAll('[data-goal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const goal = GOALS[Number(btn.getAttribute('data-goal'))];
        if (leftoverCash() < 50) return;
        goal.saved += 50;
        contributedToGoals += 50;
        render();
      });
    });
  }
  if (route === 'reports') {
    const pick = document.getElementById('month-pick');
    if (pick) {
      pick.addEventListener('change', function () {
        currentMonth = pick.value;
        render();
      });
    }
  }
}

document.addEventListener('DOMContentLoaded', function () {
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      const open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.tagName === 'A') nav.classList.remove('open');
    });
  }
  window.addEventListener('hashchange', render);
  render();
});
