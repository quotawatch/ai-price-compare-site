/* ==========================================================================
   AI价差 — 价格历史折线图 & 变更日志共享脚本（原生 ES6 + 手写 SVG，零外部依赖）
   支持两种页面模式：
   - data-page="history"   (index.html 价格历史折线图)
   - data-page="changelog" (changelog.html 价格变更日志)
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEYS = {
    theme: 'aijiacha-theme',
    showCny: 'aijiacha-show-cny'
  };

  var state = {
    page: document.body ? document.body.getAttribute('data-page') : 'history',
    data: null,
    showCny: false,
    // history page state
    category: 'all',
    search: '',
    planId: '',
    channel: 'both',      // 'both' | 'web' | 'apple'
    range: 'all',         // 'all' | '30d' | '90d' | '180d' | '365d'
    showExamples: true,
    activeDate: '',
    // changelog page state
    clSearch: '',
    clPlanId: 'all',
    clChannel: 'all',     // 'all' | 'web' | 'apple'
    clDirection: 'all',   // 'all' | 'drop' | 'hike' | 'flat'
    clScope: 'all'        // 'all' | 'real' | 'example'
  };

  /* -------------------- 通用工具函数 -------------------- */

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '#';
    var s = url.trim();
    return /^(https?:\/\/|\/|\.\/|\.\.\/|#)/i.test(s) ? s : '#';
  }

  function fmtUsd(amount) {
    if (amount === null || amount === undefined || amount === '') return '未公开';
    var n = Number(amount);
    if (!Number.isFinite(n)) return '未公开';
    var sign = n < 0 ? '-' : '';
    var abs = Math.abs(n);
    var isInt = Math.abs(abs - Math.round(abs)) < 0.001;
    return sign + '$' + abs.toLocaleString('en-US', {
      minimumFractionDigits: isInt ? 0 : 2,
      maximumFractionDigits: isInt ? 0 : 2
    });
  }

  function fmtCny(usd, rate) {
    if (usd === null || usd === undefined) return '';
    var n = Number(usd);
    if (!Number.isFinite(n)) return '';
    return '≈ ¥' + Math.round(n * (Number(rate) || 7.25)).toLocaleString('zh-CN');
  }

  function parseDateMs(dateStr) {
    if (!dateStr) return NaN;
    return Date.parse(dateStr + 'T00:00:00Z');
  }

  function getAnchorMs() {
    var vDate = (state.data && state.data.meta && state.data.meta.verified_date) || '2026-12-29';
    var ms = parseDateMs(vDate);
    return Number.isNaN(ms) ? Date.now() : ms;
  }

  function filterByRangeAndExample(points) {
    var list = Array.isArray(points) ? points.slice() : [];
    if (!state.showExamples) {
      list = list.filter(function (pt) { return !pt.is_example; });
    }
    if (state.range !== 'all') {
      var daysMap = { '30d': 30, '90d': 90, '180d': 180, '365d': 365 };
      var days = daysMap[state.range] || 3650;
      var anchor = getAnchorMs();
      var cutoff = anchor - days * 86400 * 1000;
      list = list.filter(function (pt) {
        var ms = parseDateMs(pt.date);
        return !Number.isNaN(ms) && ms >= cutoff;
      });
    }
    list.sort(function (a, b) {
      return parseDateMs(a.date) - parseDateMs(b.date);
    });
    return list;
  }

  function getRecord(planId, channel) {
    var records = (state.data && state.data.records) || [];
    return records.find(function (r) {
      return r.plan_id === planId && r.channel === channel;
    }) || null;
  }

  function getPlanMeta(planId) {
    var list = (state.data && state.data.plans_index) || [];
    return list.find(function (p) { return p.plan_id === planId; }) || null;
  }

  function readUrlParams() {
    try {
      var params = new URLSearchParams(window.location.search);
      var p = params.get('plan');
      var ch = params.get('channel');
      if (p) state.planId = p;
      if (ch === 'web' || ch === 'apple' || ch === 'both') state.channel = ch;
    } catch (e) {
      // 忽略旧环境解析异常
    }
  }

  /* -------------------- 主题与汇率切换 -------------------- */

  function syncThemeUI() {
    var cur = document.documentElement.getAttribute('data-theme') || 'light';
    var label = document.getElementById('theme-toggle-text');
    if (label) label.textContent = cur === 'dark' ? '深色' : '浅色';
  }

  function syncCurrencyUI() {
    var btn = document.getElementById('currency-toggle');
    if (!btn) return;
    btn.setAttribute('aria-pressed', state.showCny ? 'true' : 'false');
    var label = btn.querySelector('.icon-pill__label');
    if (label) label.textContent = state.showCny ? 'USD + ¥' : 'USD';
  }

  function initPreferences() {
    try {
      state.showCny = localStorage.getItem(STORAGE_KEYS.showCny) === '1';
    } catch (e) {
      state.showCny = false;
    }
    syncThemeUI();
    syncCurrencyUI();
  }

  /* ==========================================================================
     页面 1：价格历史折线图 (index.html)
     ========================================================================== */

  function getFilteredPlansIndex() {
    var all = (state.data && state.data.plans_index) || [];
    var q = state.search.trim().toLowerCase();
    return all.filter(function (p) {
      if (state.category !== 'all' && p.category !== state.category) return false;
      if (q) {
        var hay = (p.plan_name + ' ' + p.category + ' ' + p.service + ' ' + p.plan_id).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function renderHistoryControls() {
    var all = (state.data && state.data.plans_index) || [];
    var catCounts = { all: all.length };
    var catOrder = ['all', 'ChatGPT', 'Claude', 'Gemini', 'Grok', 'Cursor', 'Perplexity', 'Copilot', 'Kimi'];
    all.forEach(function (p) {
      catCounts[p.category] = (catCounts[p.category] || 0) + 1;
    });

    var tabsEl = document.getElementById('category-tabs');
    if (tabsEl) {
      tabsEl.innerHTML = catOrder.map(function (c) {
        var label = c === 'all' ? '全部' : c;
        return (
          '<button type="button" role="tab" class="cat-tab" data-category="' + esc(c) + '" aria-selected="' +
          (state.category === c ? 'true' : 'false') + '">' +
          '<span>' + esc(label) + '</span>' +
          '<span class="tabular" style="opacity:0.78;font-size:11.5px;">' + (catCounts[c] || 0) + '</span>' +
          '</button>'
        );
      }).join('');
    }

    var filtered = getFilteredPlansIndex();
    var selectEl = document.getElementById('plan-select');
    var countEl = document.getElementById('plan-match-count');

    if (filtered.length) {
      var exists = filtered.some(function (p) { return p.plan_id === state.planId; });
      if (!exists) {
        // 默认优先展示价差代表性最强的 Claude Max（5x），若不在筛选内则取首项
        var preferred = filtered.find(function (p) { return p.plan_id === 'claude-max-5x'; });
        state.planId = preferred ? preferred.plan_id : filtered[0].plan_id;
        state.activeDate = '';
      }
    }

    if (selectEl) {
      if (!filtered.length) {
        selectEl.innerHTML = '<option value="">没有匹配的套餐，请清空搜索词</option>';
      } else {
        selectEl.innerHTML = filtered.map(function (p) {
          var appleText = p.apple_status === 'unlisted' ? '苹果未公开' : '苹果 ' + fmtUsd(p.apple_current_price);
          var text = p.plan_name + '（' + p.category + ' · 网页 ' + fmtUsd(p.web_current_price) + ' / ' + appleText + '）';
          return '<option value="' + esc(p.plan_id) + '"' + (p.plan_id === state.planId ? ' selected' : '') + '>' + esc(text) + '</option>';
        }).join('');
      }
    }

    if (countEl) {
      countEl.textContent = '已匹配 ' + filtered.length + ' / ' + all.length + ' 个官方套餐';
    }

    // 同步渠道、时间范围与示例开关按钮状态
    document.querySelectorAll('[data-channel-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-channel-btn') === state.channel ? 'true' : 'false');
    });
    document.querySelectorAll('[data-range-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-range-btn') === state.range ? 'true' : 'false');
    });
    var exCheck = document.getElementById('toggle-examples');
    if (exCheck) exCheck.checked = state.showExamples;
  }

  function renderHistoryChart() {
    var plan = getPlanMeta(state.planId);
    var rate = (state.data && state.data.meta && state.data.meta.usd_to_cny_rate) || 7.25;
    var exampleBanner = document.getElementById('example-banner');
    var chartStage = document.getElementById('chart-stage');
    var chartEmpty = document.getElementById('chart-empty');
    var detailStrip = document.getElementById('point-detail-strip');
    var tbody = document.getElementById('points-tbody');

    if (!plan) {
      if (chartStage) chartStage.hidden = true;
      if (chartEmpty) {
        chartEmpty.hidden = false;
        chartEmpty.innerHTML =
          '<h3 class="chart-empty__title">未找到匹配的官方套餐</h3>' +
          '<p class="chart-empty__desc">请清空搜索关键词或切换至「全部」品类重新选择。</p>' +
          '<button type="button" class="btn btn--outline" id="empty-reset-plan">重置套餐筛选</button>';
      }
      if (tbody) tbody.innerHTML = '';
      return;
    }

    var webRec = getRecord(plan.plan_id, 'web');
    var appleRec = getRecord(plan.plan_id, 'apple');

    var showWeb = state.channel === 'both' || state.channel === 'web';
    var showApple = state.channel === 'both' || state.channel === 'apple';

    var webPts = showWeb && webRec ? filterByRangeAndExample(webRec.points) : [];
    var applePts = showApple && appleRec ? filterByRangeAndExample(appleRec.points) : [];

    var combinedPoints = webPts.concat(applePts);
    var hasExampleVisible = combinedPoints.some(function (pt) { return pt.is_example; });

    if (exampleBanner) {
      exampleBanner.hidden = !hasExampleVisible;
    }

    // 标题与来源信息
    var titleEl = document.getElementById('chart-title');
    var metaEl = document.getElementById('chart-meta');
    if (titleEl) {
      var chTitle = state.channel === 'both' ? '网页版 vs 苹果 App 版走势' : state.channel === 'web' ? '网页版官方走势' : '苹果 App 版走势';
      titleEl.textContent = plan.plan_name + ' — ' + chTitle;
    }
    if (metaEl) {
      metaEl.innerHTML =
        esc(plan.service) + ' ｜ 核验日期：<strong class="tabular">' + esc(plan.verified_at) + '</strong> ｜ ' +
        '<a href="' + esc(safeUrl(plan.source_url)) + '" target="_blank" rel="noopener noreferrer">查看官方定价来源 ↗</a>';
    }

    // 计算统计 KPI（最高 / 最低 / 当前价 / 价差）
    renderHistoryKpis(plan, webPts, applePts, rate);

    // 若当前渠道无任何可绘制点（例如在 5 个苹果价未公开套餐上切换「仅苹果 App 版」）
    if (!combinedPoints.length) {
      if (chartStage) chartStage.hidden = true;
      if (detailStrip) detailStrip.hidden = true;
      if (chartEmpty) {
        chartEmpty.hidden = false;
        var isAppleUnlisted = state.channel === 'apple' && appleRec && appleRec.unlisted_note;
        chartEmpty.innerHTML =
          '<h3 class="chart-empty__title">' +
          (isAppleUnlisted ? '该套餐苹果 App Store 内购价「未公开」' : '当前筛选条件下暂无可展示的历史数据点') +
          '</h3>' +
          '<p class="chart-empty__desc">' +
          esc(isAppleUnlisted
            ? appleRec.unlisted_note
            : '请尝试放宽时间范围、勾选「包含示例演示点」，或切换至「双渠道对比 / 网页版」。') +
          '</p>' +
          '<button type="button" class="btn btn--primary" id="switch-to-web-btn">切换查看网页版价格走势</button>';
      }
      if (tbody) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:24px;">当前筛选下暂无数据点</td></tr>';
      }
      return;
    }

    if (chartStage) chartStage.hidden = false;
    if (chartEmpty) chartEmpty.hidden = true;
    if (detailStrip) detailStrip.hidden = false;

    // 汇总所有日期并升序去重
    var dateSet = {};
    combinedPoints.forEach(function (pt) { dateSet[pt.date] = true; });
    var allDates = Object.keys(dateSet).sort(function (a, b) { return parseDateMs(a) - parseDateMs(b); });

    if (!state.activeDate || !dateSet[state.activeDate]) {
      state.activeDate = allDates[allDates.length - 1];
    }

    // 索引 map
    var webByDate = {};
    webPts.forEach(function (pt) { webByDate[pt.date] = pt; });
    var appleByDate = {};
    applePts.forEach(function (pt) { appleByDate[pt.date] = pt; });

    drawSvgChart(allDates, webByDate, appleByDate, appleRec, rate);
    renderPointDetailAndTable(plan, allDates, webByDate, appleByDate, rate);
  }

  function renderHistoryKpis(plan, webPts, applePts, rate) {
    var kpiCurrent = document.getElementById('kpi-current');
    var kpiCurrentSub = document.getElementById('kpi-current-sub');
    var kpiMax = document.getElementById('kpi-max');
    var kpiMaxSub = document.getElementById('kpi-max-sub');
    var kpiMin = document.getElementById('kpi-min');
    var kpiMinSub = document.getElementById('kpi-min-sub');
    var kpiSpread = document.getElementById('kpi-spread');
    var kpiSpreadSub = document.getElementById('kpi-spread-sub');

    // 当前价
    if (state.channel === 'apple') {
      kpiCurrent.textContent = plan.apple_status === 'unlisted' ? '未公开' : fmtUsd(plan.apple_current_price) + '/月';
      kpiCurrentSub.textContent = plan.apple_status === 'unlisted'
        ? '美区 App Store 未公开独立价'
        : '美区苹果现价 ' + (state.showCny ? fmtCny(plan.apple_current_price, rate) : '· 核验 ' + plan.verified_at);
    } else if (state.channel === 'web') {
      kpiCurrent.textContent = fmtUsd(plan.web_current_price) + '/月';
      kpiCurrentSub.textContent = '官网网页现价 ' + (state.showCny ? fmtCny(plan.web_current_price, rate) : '· 核验 ' + plan.verified_at);
    } else {
      var apStr = plan.apple_status === 'unlisted' ? '未公开' : fmtUsd(plan.apple_current_price);
      kpiCurrent.textContent = fmtUsd(plan.web_current_price) + ' / ' + apStr;
      kpiCurrentSub.textContent = '网页版 / 苹果版现价' + (state.showCny ? '（网页 ' + fmtCny(plan.web_current_price, rate) + '）' : '');
    }

    // 区间最高与最低（基于当前可见渠道与时间窗口内的全部点）
    var allEntries = [];
    webPts.forEach(function (pt) { allEntries.push({ pt: pt, ch: '网页版' }); });
    applePts.forEach(function (pt) { allEntries.push({ pt: pt, ch: '苹果版' }); });

    if (!allEntries.length) {
      kpiMax.textContent = '--';
      kpiMaxSub.textContent = '当前筛选无记录';
      kpiMin.textContent = '--';
      kpiMinSub.textContent = '当前筛选无记录';
    } else {
      var maxEntry = allEntries[0];
      var minEntry = allEntries[0];
      allEntries.forEach(function (e) {
        if (Number(e.pt.price) > Number(maxEntry.pt.price)) maxEntry = e;
        if (Number(e.pt.price) < Number(minEntry.pt.price)) minEntry = e;
      });
      kpiMax.textContent = fmtUsd(maxEntry.pt.price) + '/月';
      kpiMaxSub.textContent =
        maxEntry.ch + ' · ' + maxEntry.pt.date + (maxEntry.pt.is_example ? '（示例点）' : '（核验点）');
      kpiMin.textContent = fmtUsd(minEntry.pt.price) + '/月';
      kpiMinSub.textContent =
        minEntry.ch + ' · ' + minEntry.pt.date + (minEntry.pt.is_example ? '（示例点）' : '（核验点）');
    }

    // 当前价差
    if (plan.apple_status === 'unlisted' || plan.apple_current_price === null) {
      kpiSpread.textContent = '未公开';
      kpiSpread.className = 'kpi-card__value tabular';
      kpiSpreadSub.textContent = '苹果内购未公开，推荐官网直购';
    } else {
      var diff = plan.apple_current_price - plan.web_current_price;
      var pct = plan.web_current_price > 0 ? (diff / plan.web_current_price) * 100 : 0;
      if (diff > 0.05) {
        kpiSpread.textContent = '苹果贵 +' + pct.toFixed(1) + '%';
        kpiSpread.className = 'kpi-card__value kpi-card__value--rose tabular';
        kpiSpreadSub.textContent = '网页版月省 ' + fmtUsd(diff) + ' / 年省 ' + fmtUsd(diff * 12);
      } else if (diff < -0.05) {
        kpiSpread.textContent = '苹果省 ' + Math.abs(pct).toFixed(1) + '%';
        kpiSpread.className = 'kpi-card__value kpi-card__value--emerald tabular';
        kpiSpreadSub.textContent = '苹果版月省 ' + fmtUsd(Math.abs(diff));
      } else if (Math.abs(diff) < 0.001) {
        kpiSpread.textContent = '0%（同价）';
        kpiSpread.className = 'kpi-card__value kpi-card__value--emerald tabular';
        kpiSpreadSub.textContent = '美区同价，非美区建议官网';
      } else {
        kpiSpread.textContent = pct.toFixed(2) + '%';
        kpiSpread.className = 'kpi-card__value kpi-card__value--emerald tabular';
        kpiSpreadSub.textContent = '美区基本同价（差 ' + fmtUsd(Math.abs(diff)) + '）';
      }
    }
  }

  function drawSvgChart(allDates, webByDate, appleByDate, appleRec, rate) {
    var svg = document.getElementById('history-svg');
    if (!svg) return;

    var prices = [];
    allDates.forEach(function (d) {
      if (webByDate[d]) prices.push(Number(webByDate[d].price));
      if (appleByDate[d]) prices.push(Number(appleByDate[d].price));
    });

    var rawMin = Math.min.apply(null, prices);
    var rawMax = Math.max.apply(null, prices);
    var span = rawMax - rawMin;
    var pad = Math.max(span * 0.25, rawMax * 0.14, 4);
    var stepUnit = rawMax >= 100 ? 10 : rawMax >= 20 ? 5 : 1;
    var yMin = Math.max(0, Math.floor((rawMin - pad) / stepUnit) * stepUnit);
    var yMax = Math.ceil((rawMax + pad) / stepUnit) * stepUnit;
    if (yMax <= yMin) yMax = yMin + stepUnit * 2;

    var W = 820, H = 330;
    var M = { top: 30, right: 36, bottom: 48, left: 68 };
    var plotW = W - M.left - M.right;
    var plotH = H - M.top - M.bottom;

    function xPos(idx) {
      if (allDates.length <= 1) return M.left + plotW / 2;
      return M.left + (plotW * idx) / (allDates.length - 1);
    }

    function yPos(val) {
      return M.top + plotH - ((val - yMin) / (yMax - yMin)) * plotH;
    }

    var parts = [];
    parts.push(
      '<defs><linearGradient id="webFillGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="var(--brand)" stop-opacity="0.22"/>' +
      '<stop offset="100%" stop-color="var(--brand)" stop-opacity="0.01"/>' +
      '</linearGradient></defs>'
    );

    // 水平网格线 & Y 轴刻度
    var yTicks = 4;
    for (var t = 0; t <= yTicks; t++) {
      var val = yMin + ((yMax - yMin) * t) / yTicks;
      var y = yPos(val);
      parts.push('<line x1="' + M.left + '" y1="' + y.toFixed(1) + '" x2="' + (W - M.right) + '" y2="' + y.toFixed(1) + '" stroke="var(--grid-line)" stroke-width="1"/>');
      parts.push('<text x="' + (M.left - 10) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" fill="var(--text-muted)" font-size="11.5" font-family="var(--font-mono)">' + fmtUsd(val) + '</text>');
    }

    // 若苹果通道未公开但在双渠道模式下，右上角给出轻量说明
    if (state.channel === 'both' && appleRec && appleRec.unlisted_note) {
      parts.push(
        '<text x="' + (W - M.right) + '" y="' + (M.top - 10) + '" text-anchor="end" fill="var(--rose)" font-size="11.5" font-weight="600">' +
        '注：该套餐苹果 App 内购价未公开，仅绘网页版折线</text>'
      );
    }

    // 单点模式友好提示（例如关闭示例点仅剩 2026-12-29 实测点）
    if (allDates.length === 1) {
      parts.push(
        '<text x="' + (M.left + plotW / 2) + '" y="' + (M.top + 14) + '" text-anchor="middle" fill="var(--text-muted)" font-size="12">' +
        '当前仅展示单日实测核验基准点（后续追加真实历史记录后将自动连线）</text>'
      );
    }

    // 选中日期的垂直参考线
    var activeIdx = Math.max(0, allDates.indexOf(state.activeDate));
    var guideX = xPos(activeIdx);
    parts.push('<line x1="' + guideX.toFixed(1) + '" y1="' + M.top + '" x2="' + guideX.toFixed(1) + '" y2="' + (H - M.bottom) + '" stroke="var(--border-strong)" stroke-width="1.5" stroke-dasharray="4 4"/>');

    // 网页版折线 + 面积渐变
    var webCoords = [];
    allDates.forEach(function (d, i) {
      if (webByDate[d]) webCoords.push({ x: xPos(i), y: yPos(webByDate[d].price), pt: webByDate[d], date: d });
    });
    if (webCoords.length >= 2) {
      var webPath = webCoords.map(function (c, idx) { return (idx === 0 ? 'M' : 'L') + c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
      var areaPath = webPath + ' L' + webCoords[webCoords.length - 1].x.toFixed(1) + ',' + (H - M.bottom) + ' L' + webCoords[0].x.toFixed(1) + ',' + (H - M.bottom) + ' Z';
      parts.push('<path d="' + areaPath + '" fill="url(#webFillGrad)"/>');
      parts.push('<path d="' + webPath + '" fill="none" stroke="var(--brand)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>');
    }

    // 苹果版折线（虚线，避免遮挡）
    var appleCoords = [];
    allDates.forEach(function (d, i) {
      if (appleByDate[d]) appleCoords.push({ x: xPos(i), y: yPos(appleByDate[d].price), pt: appleByDate[d], date: d });
    });
    if (appleCoords.length >= 2) {
      var applePath = appleCoords.map(function (c, idx) { return (idx === 0 ? 'M' : 'L') + c.x.toFixed(1) + ',' + c.y.toFixed(1); }).join(' ');
      parts.push('<path d="' + applePath + '" fill="none" stroke="var(--rose)" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round" stroke-linejoin="round"/>');
    }

    // X 轴日期刻度 + 节点标记 + 透明交互热区
    allDates.forEach(function (d, i) {
      var cx = xPos(i);
      var isAct = d === state.activeDate;
      var wPt = webByDate[d];
      var aPt = appleByDate[d];
      var hasRealOnDate = (wPt && !wPt.is_example) || (aPt && !aPt.is_example);
      var hasExOnDate = (wPt && wPt.is_example) || (aPt && aPt.is_example);
      var dateTagText = hasExOnDate ? (hasRealOnDate ? '含示例' : '示例') : '核验';

      parts.push(
        '<text x="' + cx.toFixed(1) + '" y="' + (H - M.bottom + 20) + '" text-anchor="middle" fill="' +
        (isAct ? 'var(--text-primary)' : 'var(--text-muted)') + '" font-size="11.5" font-weight="' +
        (isAct ? '700' : '500') + '" font-family="var(--font-mono)">' + esc(d) + '</text>'
      );
      parts.push(
        '<text x="' + cx.toFixed(1) + '" y="' + (H - M.bottom + 35) + '" text-anchor="middle" fill="' +
        (hasExOnDate ? 'var(--amber)' : 'var(--emerald)') + '" font-size="10" font-weight="700">' +
        dateTagText + '</text>'
      );

      // 网页版圆点（实测点实心带光环，示例点空心虚线边框）
      if (wPt) {
        var wy = yPos(wPt.price);
        var wr = isAct ? 6.5 : 5;
        if (!wPt.is_example) {
          parts.push('<circle cx="' + cx.toFixed(1) + '" cy="' + wy.toFixed(1) + '" r="' + (wr + 4) + '" fill="var(--brand)" opacity="0.18"/>');
          parts.push('<circle cx="' + cx.toFixed(1) + '" cy="' + wy.toFixed(1) + '" r="' + wr + '" fill="var(--brand)" stroke="var(--bg-surface)" stroke-width="2"/>');
        } else {
          parts.push('<circle cx="' + cx.toFixed(1) + '" cy="' + wy.toFixed(1) + '" r="' + wr + '" fill="var(--bg-surface)" stroke="var(--brand)" stroke-width="2.5" stroke-dasharray="3 2"/>');
        }
        var wOff = (aPt && aPt.price >= wPt.price) ? 19 : -12;
        parts.push('<text x="' + cx.toFixed(1) + '" y="' + (wy + wOff).toFixed(1) + '" text-anchor="middle" fill="var(--brand)" font-size="11" font-weight="700" font-family="var(--font-mono)">' + fmtUsd(wPt.price) + '</text>');
      }

      // 苹果版菱形点
      if (aPt) {
        var ay = yPos(aPt.price);
        var ar = isAct ? 7 : 5.5;
        var diamond =
          cx.toFixed(1) + ',' + (ay - ar).toFixed(1) + ' ' +
          (cx + ar).toFixed(1) + ',' + ay.toFixed(1) + ' ' +
          cx.toFixed(1) + ',' + (ay + ar).toFixed(1) + ' ' +
          (cx - ar).toFixed(1) + ',' + ay.toFixed(1);
        parts.push(
          '<polygon points="' + diamond + '" fill="' + (aPt.is_example ? 'var(--bg-surface)' : 'var(--rose)') +
          '" stroke="var(--rose)" stroke-width="2.4"/>'
        );
        if (!wPt || Math.abs(aPt.price - wPt.price) > 0.05) {
          var aOff = (!wPt || aPt.price > wPt.price) ? -12 : 19;
          parts.push('<text x="' + cx.toFixed(1) + '" y="' + (ay + aOff).toFixed(1) + '" text-anchor="middle" fill="var(--rose)" font-size="11" font-weight="700" font-family="var(--font-mono)">' + fmtUsd(aPt.price) + '</text>');
        }
      }

      // 宽交互热区（支持 hover 与点击）
      var hitW = allDates.length > 1 ? Math.max(54, plotW / allDates.length) : plotW;
      parts.push(
        '<rect x="' + (cx - hitW / 2).toFixed(1) + '" y="' + M.top + '" width="' + hitW.toFixed(1) +
        '" height="' + plotH + '" fill="transparent" style="cursor:pointer;" data-date-hit="' + esc(d) +
        '" data-hit-x="' + cx.toFixed(1) + '"/>'
      );
    });

    svg.innerHTML = parts.join('');
    // 把当前渲染上下文挂在 svg 上供 hover tooltip 读取
    svg._chartContext = { allDates: allDates, webByDate: webByDate, appleByDate: appleByDate, rate: rate, viewW: W };
  }

  function renderHoverTooltip(dateStr, hitXRatio) {
    var tooltip = document.getElementById('chart-tooltip');
    var svg = document.getElementById('history-svg');
    if (!tooltip || !svg || !svg._chartContext) return;
    var ctx = svg._chartContext;
    var wPt = ctx.webByDate[dateStr];
    var aPt = ctx.appleByDate[dateStr];
    if (!wPt && !aPt) {
      tooltip.hidden = true;
      return;
    }

    var isEx = (wPt && wPt.is_example) || (aPt && aPt.is_example);
    var badge = isEx
      ? '<span class="pill pill--amber">示例数据，非真实历史价格</span>'
      : '<span class="pill pill--emerald">实测核验</span>';

    var rowsHtml = '';
    if (wPt) {
      rowsHtml +=
        '<div class="chart-tooltip__row tabular">' +
        '  <span style="color:var(--brand);font-weight:700;">网页版</span>' +
        '  <strong>' + fmtUsd(wPt.price) + '/月 ' + (state.showCny ? '(' + fmtCny(wPt.price, ctx.rate) + ')' : '') + '</strong>' +
        '</div>';
    }
    if (aPt) {
      rowsHtml +=
        '<div class="chart-tooltip__row tabular">' +
        '  <span style="color:var(--rose);font-weight:700;">苹果 App 版</span>' +
        '  <strong>' + fmtUsd(aPt.price) + '/月 ' + (state.showCny ? '(' + fmtCny(aPt.price, ctx.rate) + ')' : '') + '</strong>' +
        '</div>';
    }

    var noteText = (wPt && wPt.note) || (aPt && aPt.note) || '';
    var srcUrl = (wPt && wPt.source_url) || (aPt && aPt.source_url) || '';

    tooltip.innerHTML =
      '<div class="chart-tooltip__date"><span class="tabular">' + esc(dateStr) + '</span>' + badge + '</div>' +
      rowsHtml +
      '<div class="chart-tooltip__note">' + esc(noteText) +
      (srcUrl ? '<div style="margin-top:4px;color:var(--brand);word-break:break-all;">来源：' + esc(srcUrl) + '</div>' : '') +
      '</div>';

    tooltip.hidden = false;
    // 智能防溢定位
    var stageW = tooltip.parentElement ? tooltip.parentElement.clientWidth : 600;
    var tipW = tooltip.offsetWidth || 280;
    var leftPx = Math.round(hitXRatio * stageW - tipW / 2);
    leftPx = Math.max(8, Math.min(stageW - tipW - 8, leftPx));
    tooltip.style.left = leftPx + 'px';
  }

  function renderPointDetailAndTable(plan, allDates, webByDate, appleByDate, rate) {
    var d = state.activeDate;
    var wPt = webByDate[d];
    var aPt = appleByDate[d];
    var strip = document.getElementById('point-detail-strip');

    if (strip && (wPt || aPt)) {
      var isEx = (wPt && wPt.is_example) || (aPt && aPt.is_example);
      var badge = isEx
        ? '<span class="pill pill--amber">示例数据，非真实历史价格</span>'
        : '<span class="pill pill--emerald">实测核验 · ' + esc((wPt || aPt).verified_at || d) + '</span>';
      var priceSummary = [];
      if (wPt) priceSummary.push('网页版 ' + fmtUsd(wPt.price) + '/月');
      if (aPt) priceSummary.push('苹果版 ' + fmtUsd(aPt.price) + '/月');
      var src = safeUrl((wPt && wPt.source_url) || (aPt && aPt.source_url) || plan.source_url);
      var note = (wPt && wPt.note) || (aPt && aPt.note) || '';

      strip.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">' +
        '  <strong class="tabular">' + esc(d) + '</strong>' +
        badge +
        '  <span class="tabular" style="font-weight:700;">' + esc(priceSummary.join(' ｜ ')) + '</span>' +
        '  <span style="color:var(--text-secondary);">' + esc(note) + '</span>' +
        '</div>' +
        '<a href="' + esc(src) + '" target="_blank" rel="noopener noreferrer">官方来源链接 ↗</a>';
    }

    // 明细表按日期倒序展示
    var tbody = document.getElementById('points-tbody');
    if (!tbody) return;
    var rows = [];
    allDates.slice().reverse().forEach(function (dt) {
      if (webByDate[dt]) rows.push({ channel: 'web', label: '网页版', pt: webByDate[dt] });
      if (appleByDate[dt]) rows.push({ channel: 'apple', label: '苹果 App 版', pt: appleByDate[dt] });
    });

    tbody.innerHTML = rows.map(function (r) {
      var pt = r.pt;
      var chPill = r.channel === 'web'
        ? '<span class="pill pill--brand">网页版</span>'
        : '<span class="pill pill--rose">苹果 App 版</span>';
      var typePill = pt.is_example
        ? '<span class="pill pill--amber">示例数据，非真实历史价格</span>'
        : '<span class="pill pill--emerald">实测核验</span>';
      var priceStr = fmtUsd(pt.price) + '/月' + (state.showCny ? ' (' + fmtCny(pt.price, rate) + ')' : '');

      return (
        '<tr data-row-date="' + esc(pt.date) + '" class="' + (pt.date === state.activeDate ? 'is-selected' : '') + '" style="cursor:pointer;">' +
        '  <td class="tabular"><strong>' + esc(pt.date) + '</strong></td>' +
        '  <td>' + chPill + '</td>' +
        '  <td class="tabular" style="font-weight:800;">' + esc(priceStr) + '</td>' +
        '  <td>' + typePill + '</td>' +
        '  <td class="tabular">' + esc(pt.verified_at || '—（示例点）') + '</td>' +
        '  <td><a href="' + esc(safeUrl(pt.source_url)) + '" target="_blank" rel="noopener noreferrer" class="source-link">官方来源 ↗</a><div style="font-size:12px;color:var(--text-muted);margin-top:2px;">' + esc(pt.note || '') + '</div></td>' +
        '</tr>'
      );
    }).join('');
  }

  /* ==========================================================================
     页面 2：价格变更日志 (changelog.html)
     ========================================================================== */

  function buildChangelogEvents() {
    var records = (state.data && state.data.records) || [];
    var events = [];

    records.forEach(function (rec) {
      var pts = (rec.points || []).slice().sort(function (a, b) {
        return parseDateMs(a.date) - parseDateMs(b.date);
      });
      if (!pts.length) return;

      // 1. 生成相邻节点的价格变化条目（降价 / 涨价 / 持平）
      for (var i = 1; i < pts.length; i++) {
        var prev = pts[i - 1];
        var curr = pts[i];
        var oldP = Number(prev.price);
        var newP = Number(curr.price);
        var diff = newP - oldP;
        var pct = oldP > 0 ? (diff / oldP) * 100 : 0;
        var direction = Math.abs(diff) < 0.001 ? 'flat' : diff < 0 ? 'drop' : 'hike';
        var isExampleEntry = Boolean(prev.is_example || curr.is_example);

        // 对于完全相同的持平点，只保留「最近核验节点 2026-12-29」避免刷屏；价格有变化的示例/真实点全部保留！
        if (direction === 'flat' && curr.is_example) {
          continue;
        }

        events.push({
          date: curr.date,
          prev_date: prev.date,
          plan_id: rec.plan_id,
          plan_name: rec.plan_name,
          category: rec.category,
          service: rec.service,
          channel: rec.channel,
          old_price: oldP,
          new_price: newP,
          diff: diff,
          pct: pct,
          direction: direction,
          is_example: isExampleEntry,
          source_url: curr.source_url,
          verified_at: curr.verified_at || '示例点',
          note: isExampleEntry
            ? (direction === 'flat'
                ? '2026-12-29 实测现价确认（前序对比点为示例数据，非真实历史价格）'
                : '示例数据，非真实历史价格 — ' + (curr.note || '').replace(/^示例数据，非真实历史价格\s*[—-]\s*/, ''))
            : (curr.note || '实测核验官方价格变更')
        });
      }
    });

    // 严格按日期倒序，同日期按涨跌幅绝对值降序
    events.sort(function (a, b) {
      var dDiff = parseDateMs(b.date) - parseDateMs(a.date);
      if (dDiff !== 0) return dDiff;
      return Math.abs(b.pct) - Math.abs(a.pct) || a.plan_name.localeCompare(b.plan_name);
    });
    return events;
  }

  function renderChangelogControls() {
    var plans = (state.data && state.data.plans_index) || [];
    var sel = document.getElementById('cl-plan-select');
    if (sel) {
      var opts = '<option value="all">全部 26 个官方套餐</option>' +
        plans.map(function (p) {
          return '<option value="' + esc(p.plan_id) + '"' + (state.clPlanId === p.plan_id ? ' selected' : '') + '>' +
            esc(p.plan_name + '（' + p.category + '）') + '</option>';
        }).join('');
      sel.innerHTML = opts;
    }
  }

  function renderChangelog() {
    var rate = (state.data && state.data.meta && state.data.meta.usd_to_cny_rate) || 7.25;
    var allEvents = buildChangelogEvents();

    // 全局统计 KPI（独立于局部筛选，且在实测数据替换示例后自动切换口径文案）
    var priceChanges = allEvents.filter(function (e) { return e.direction !== 'flat'; });
    var realChanges = priceChanges.filter(function (e) { return !e.is_example; }).length;
    var exampleChanges = priceChanges.length - realChanges;
    var hasAnyExample = allEvents.some(function (e) { return e.is_example; });
    var dropCount = allEvents.filter(function (e) { return e.direction === 'drop'; }).length;
    var hikeCount = allEvents.filter(function (e) { return e.direction === 'hike'; }).length;
    var plansCount = ((state.data && state.data.plans_index) || []).length;

    var clBanner = document.getElementById('cl-example-banner');
    if (clBanner) clBanner.hidden = !hasAnyExample;

    var elTotal = document.getElementById('cl-kpi-total');
    var elTotalLabel = document.getElementById('cl-kpi-total-label');
    var elTotalSub = document.getElementById('cl-kpi-total-sub');
    var elDrop = document.getElementById('cl-kpi-drop');
    var elDropLabel = document.getElementById('cl-kpi-drop-label');
    var elHike = document.getElementById('cl-kpi-hike');
    var elHikeLabel = document.getElementById('cl-kpi-hike-label');
    var elPlans = document.getElementById('cl-kpi-plans');
    if (elTotal) elTotal.textContent = String(priceChanges.length);
    if (elTotalLabel) {
      elTotalLabel.textContent = !hasAnyExample
        ? '实测调价变动条数'
        : realChanges > 0
          ? '调价变动条数（含示例）'
          : '示例调价变动条数';
    }
    if (elTotalSub) {
      elTotalSub.textContent = !hasAnyExample
        ? '全部为官方实测调价记录'
        : '实测 ' + realChanges + ' 条 / 示例 ' + exampleChanges + ' 条';
    }
    if (elDrop) elDrop.textContent = String(dropCount);
    if (elDropLabel) elDropLabel.textContent = hasAnyExample ? '降价条目数（含示例）' : '实测降价条目数';
    if (elHike) elHike.textContent = String(hikeCount);
    if (elHikeLabel) elHikeLabel.textContent = hasAnyExample ? '涨价条目数（含示例）' : '实测涨价条目数';
    if (elPlans) elPlans.textContent = String(plansCount);

    var q = state.clSearch.trim().toLowerCase();
    var filtered = allEvents.filter(function (e) {
      if (state.clPlanId !== 'all' && e.plan_id !== state.clPlanId) return false;
      if (state.clChannel !== 'all' && e.channel !== state.clChannel) return false;
      if (state.clDirection !== 'all' && e.direction !== state.clDirection) return false;
      if (state.clScope === 'real' && e.is_example) return false;
      if (state.clScope === 'example' && !e.is_example) return false;
      if (q) {
        var hay = (e.plan_name + ' ' + e.category + ' ' + e.service + ' ' + e.note + ' ' + e.date).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var summaryEl = document.getElementById('cl-summary');
    if (summaryEl) {
      summaryEl.textContent = '共匹配 ' + filtered.length + ' 条记录（按日期倒序，与 history-data.json 实时同步）';
    }

    var tbody = document.getElementById('cl-tbody');
    if (!tbody) return;

    if (!filtered.length) {
      tbody.innerHTML =
        '<tr><td colspan="7" style="text-align:center;padding:30px;color:var(--text-muted);">' +
        '当前筛选条件下无匹配变更记录（说明：实测真实调价需等待 2026-12-29 之后追加新快照；切换「含示例数据」可查看完整演示条目）。' +
        '</td></tr>';
      return;
    }

    tbody.innerHTML = filtered.map(function (e) {
      var chPill = e.channel === 'web'
        ? '<span class="pill pill--brand">网页版</span>'
        : '<span class="pill pill--rose">苹果 App 版</span>';

      var dirHtml = '';
      if (e.direction === 'drop') {
        dirHtml = '<span class="pill pill--emerald tabular">↓ 降价 ' + e.pct.toFixed(1) + '%</span>' +
          '<div style="font-size:11.5px;color:var(--emerald);margin-top:3px;" class="tabular">' + fmtUsd(e.diff) + '/月</div>';
      } else if (e.direction === 'hike') {
        dirHtml = '<span class="pill pill--rose tabular">↑ 涨价 +' + e.pct.toFixed(1) + '%</span>' +
          '<div style="font-size:11.5px;color:var(--rose);margin-top:3px;" class="tabular">+' + fmtUsd(e.diff) + '/月</div>';
      } else {
        dirHtml = '<span class="pill pill--neutral tabular">0.0% 持平核验</span>';
      }

      var scopeBadge = e.is_example
        ? '<span class="pill pill--amber">示例数据，非真实历史价格</span>'
        : '<span class="pill pill--emerald">实测核验</span>';

      var priceArrow =
        '<span class="tabular" style="color:var(--text-muted);">' + fmtUsd(e.old_price) + '</span>' +
        ' <span style="opacity:0.5;">→</span> ' +
        '<strong class="tabular">' + fmtUsd(e.new_price) + '</strong>' +
        (state.showCny ? '<div style="font-size:11.5px;color:var(--text-muted);" class="tabular">现价 ' + fmtCny(e.new_price, rate) + '</div>' : '');

      var chartHref = './index.html?plan=' + encodeURIComponent(e.plan_id) + '&channel=' + encodeURIComponent(e.channel);

      return (
        '<tr>' +
        '  <td class="tabular"><strong>' + esc(e.date) + '</strong><div style="font-size:11.5px;color:var(--text-muted);">对比 ' + esc(e.prev_date) + '</div></td>' +
        '  <td><strong>' + esc(e.plan_name) + '</strong><div style="margin-top:3px;"><span class="pill pill--neutral">' + esc(e.category) + '</span></div></td>' +
        '  <td>' + chPill + '</td>' +
        '  <td>' + priceArrow + '</td>' +
        '  <td>' + dirHtml + '</td>' +
        '  <td>' + scopeBadge + '<div style="font-size:12px;color:var(--text-secondary);margin-top:4px;max-width:280px;">' + esc(e.note) + '</div></td>' +
        '  <td>' +
        '    <div style="display:flex;flex-direction:column;gap:5px;">' +
        '      <a href="' + esc(safeUrl(e.source_url)) + '" target="_blank" rel="noopener noreferrer" class="source-link">官方来源 ↗</a>' +
        '      <span class="tabular" style="font-size:11.5px;color:var(--text-muted);">核验：' + esc(e.verified_at) + '</span>' +
        '      <a href="' + chartHref + '" class="source-link" style="font-size:12px;">查看折线 →</a>' +
        '    </div>' +
        '  </td>' +
        '</tr>'
      );
    }).join('');
  }

  /* -------------------- 全局渲染与事件绑定 -------------------- */

  function renderPage() {
    if (!state.data) return;
    var meta = state.data.meta || {};
    var vEl = document.getElementById('meta-verified-date');
    var fEl = document.getElementById('footer-verified-date');
    if (vEl && meta.verified_date) vEl.textContent = meta.verified_date;
    if (fEl && meta.verified_date) fEl.textContent = meta.verified_date;

    if (state.page === 'changelog') {
      renderChangelogControls();
      renderChangelog();
    } else {
      renderHistoryControls();
      renderHistoryChart();
    }
  }

  function bindGlobalEvents() {
    var themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var cur = document.documentElement.getAttribute('data-theme') || 'light';
        var next = cur === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem(STORAGE_KEYS.theme, next); } catch (e) {}
        syncThemeUI();
      });
    }

    var cnyBtn = document.getElementById('currency-toggle');
    if (cnyBtn) {
      cnyBtn.addEventListener('click', function () {
        state.showCny = !state.showCny;
        try { localStorage.setItem(STORAGE_KEYS.showCny, state.showCny ? '1' : '0'); } catch (e) {}
        syncCurrencyUI();
        renderPage();
      });
    }

    // file:// 离线提示栏
    var dismissLocal = document.getElementById('dismiss-local-banner');
    var localBanner = document.getElementById('local-file-banner');
    if (dismissLocal && localBanner) {
      dismissLocal.addEventListener('click', function () { localBanner.hidden = true; });
    }
    var manualInput = document.getElementById('manual-json-input');
    if (manualInput) {
      manualInput.addEventListener('change', function (evt) {
        var file = evt.target.files && evt.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var parsed = JSON.parse(String(reader.result || '{}'));
            if (!Array.isArray(parsed.records)) throw new Error('缺少 records 数组');
            state.data = parsed;
            if (localBanner) localBanner.hidden = true;
            renderPage();
          } catch (err) {
            alert('history-data.json 格式无效：' + err.message);
          }
        };
        reader.readAsText(file, 'utf-8');
      });
    }

    if (state.page === 'history') {
      bindHistoryEvents();
    } else if (state.page === 'changelog') {
      bindChangelogEvents();
    }
  }

  function bindHistoryEvents() {
    var tabsEl = document.getElementById('category-tabs');
    if (tabsEl) {
      tabsEl.addEventListener('click', function (evt) {
        var btn = evt.target.closest('[data-category]');
        if (!btn) return;
        state.category = btn.getAttribute('data-category') || 'all';
        renderHistoryControls();
        renderHistoryChart();
      });
    }

    var searchEl = document.getElementById('plan-search');
    if (searchEl) {
      searchEl.addEventListener('input', function (evt) {
        state.search = evt.target.value || '';
        renderHistoryControls();
        renderHistoryChart();
      });
    }

    var selectEl = document.getElementById('plan-select');
    if (selectEl) {
      selectEl.addEventListener('change', function (evt) {
        state.planId = evt.target.value;
        state.activeDate = '';
        renderHistoryChart();
      });
    }

    document.addEventListener('click', function (evt) {
      var chBtn = evt.target.closest('[data-channel-btn]');
      if (chBtn) {
        state.channel = chBtn.getAttribute('data-channel-btn');
        renderHistoryControls();
        renderHistoryChart();
        return;
      }
      var rgBtn = evt.target.closest('[data-range-btn]');
      if (rgBtn) {
        state.range = rgBtn.getAttribute('data-range-btn');
        renderHistoryControls();
        renderHistoryChart();
        return;
      }
      if (evt.target.closest('#only-real-quick-btn')) {
        state.showExamples = false;
        renderHistoryControls();
        renderHistoryChart();
        return;
      }
      if (evt.target.closest('#switch-to-web-btn')) {
        state.channel = 'web';
        renderHistoryControls();
        renderHistoryChart();
        return;
      }
      if (evt.target.closest('#empty-reset-plan')) {
        state.category = 'all';
        state.search = '';
        if (searchEl) searchEl.value = '';
        renderHistoryControls();
        renderHistoryChart();
        return;
      }
      var row = evt.target.closest('[data-row-date]');
      if (row) {
        state.activeDate = row.getAttribute('data-row-date');
        renderHistoryChart();
      }
    });

    var exCheck = document.getElementById('toggle-examples');
    if (exCheck) {
      exCheck.addEventListener('change', function (evt) {
        state.showExamples = Boolean(evt.target.checked);
        renderHistoryChart();
      });
    }

    // SVG hover & click 交互
    var svg = document.getElementById('history-svg');
    var tooltip = document.getElementById('chart-tooltip');
    if (svg) {
      svg.addEventListener('mousemove', function (evt) {
        var hit = evt.target.closest('[data-date-hit]');
        if (!hit) return;
        var dt = hit.getAttribute('data-date-hit');
        var hitX = Number(hit.getAttribute('data-hit-x')) || 410;
        var viewW = (svg._chartContext && svg._chartContext.viewW) || 820;
        if (dt !== state.activeDate) {
          state.activeDate = dt;
          renderHistoryChart();
        }
        renderHoverTooltip(dt, hitX / viewW);
      });

      svg.addEventListener('click', function (evt) {
        var hit = evt.target.closest('[data-date-hit]');
        if (!hit) return;
        var dt = hit.getAttribute('data-date-hit');
        var hitX = Number(hit.getAttribute('data-hit-x')) || 410;
        var viewW = (svg._chartContext && svg._chartContext.viewW) || 820;
        state.activeDate = dt;
        renderHistoryChart();
        renderHoverTooltip(dt, hitX / viewW);
      });

      svg.addEventListener('mouseleave', function () {
        if (tooltip) tooltip.hidden = true;
      });
    }
  }

  function bindChangelogEvents() {
    var searchEl = document.getElementById('cl-search');
    if (searchEl) {
      searchEl.addEventListener('input', function (evt) {
        state.clSearch = evt.target.value || '';
        renderChangelog();
      });
    }
    var planSel = document.getElementById('cl-plan-select');
    if (planSel) {
      planSel.addEventListener('change', function (evt) {
        state.clPlanId = evt.target.value || 'all';
        renderChangelog();
      });
    }
    var chSel = document.getElementById('cl-channel-select');
    if (chSel) {
      chSel.addEventListener('change', function (evt) {
        state.clChannel = evt.target.value || 'all';
        renderChangelog();
      });
    }
    var dirSel = document.getElementById('cl-direction-select');
    if (dirSel) {
      dirSel.addEventListener('change', function (evt) {
        state.clDirection = evt.target.value || 'all';
        renderChangelog();
      });
    }
    var scopeSel = document.getElementById('cl-scope-select');
    if (scopeSel) {
      scopeSel.addEventListener('change', function (evt) {
        state.clScope = evt.target.value || 'all';
        renderChangelog();
      });
    }
    var resetBtn = document.getElementById('cl-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.clSearch = '';
        state.clPlanId = 'all';
        state.clChannel = 'all';
        state.clDirection = 'all';
        state.clScope = 'all';
        if (searchEl) searchEl.value = '';
        if (planSel) planSel.value = 'all';
        if (chSel) chSel.value = 'all';
        if (dirSel) dirSel.value = 'all';
        if (scopeSel) scopeSel.value = 'all';
        renderChangelog();
      });
    }
  }

  /* -------------------- 数据加载（fetch 优先，file:// 自动兜底） -------------------- */

  async function loadHistoryData() {
    var localBanner = document.getElementById('local-file-banner');
    try {
      var resp = await fetch('./history-data.json', { cache: 'no-store' });
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      state.data = await resp.json();
      if (localBanner) localBanner.hidden = true;
      renderPage();
    } catch (err) {
      if (window.__AIJC_HISTORY_FALLBACK__) {
        state.data = window.__AIJC_HISTORY_FALLBACK__;
        if (localBanner) localBanner.hidden = false;
        renderPage();
      } else {
        var empty = document.getElementById('chart-empty');
        if (empty) {
          empty.hidden = false;
          empty.innerHTML =
            '<h3 class="chart-empty__title">无法加载 history-data.json</h3>' +
            '<p class="chart-empty__desc">请确认 history-data.json 与 fallback-data.js 位于同一目录，或通过本地静态服务器打开。</p>';
        }
        var clTbody = document.getElementById('cl-tbody');
        if (clTbody) {
          clTbody.innerHTML =
            '<tr><td colspan="7" style="text-align:center;padding:28px;color:var(--rose);">' +
            '无法加载 history-data.json 与 fallback-data.js，请确认两文件与 changelog.html 位于同一目录。' +
            '</td></tr>';
        }
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    readUrlParams();
    initPreferences();
    bindGlobalEvents();
    loadHistoryData();
  });

  // 暴露只读方法供离线自动化校验使用
  window.__AIJC_HISTORY_DEBUG__ = {
    fmtUsd: fmtUsd,
    buildChangelogEvents: buildChangelogEvents
  };
})();
