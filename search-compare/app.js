/* ==========================================================================
   AI价差 — 站内搜索与套餐对比工具主逻辑 (app.js)
   原生 ES6 零依赖，支持离线兜底、多维筛选排序、最多 4 套餐并排对比、
   文本/Markdown 导出与 URL 参数分享 (?compare=id1,id2)
   ========================================================================== */

(function () {
  'use strict';

  // ========================================================================
  // 数据源对接配置区（并入主站后按目录层级调整 fetchUrls 即可）
  // ========================================================================
  var DATA_CONFIG = {
    // 优先读取主站同口径 data.json（并入 AI比价站/search-compare/ 时 ../data.json 即指向主站根）
    fetchUrls: ['../data.json', './data.json'],
    maxCompare: 4,
    severeSpreadPct: 20.0
  };

  var STORAGE_KEYS = {
    theme: 'aijiacha-theme',
    showCny: 'aijiacha-show-cny'
  };

  var state = {
    meta: null,
    plans: [],
    dataMode: 'fallback', // 'live' | 'fallback' | 'manual'
    loadedFrom: '',
    showCny: false,
    // search & filter state
    query: '',
    vendor: 'all',
    useCase: 'all',
    priceRange: 'all',    // 'all' | '0-10' | '10-30' | '31-100' | '100+'
    channelAvail: 'all',  // 'all' | 'has-apple' | 'web-only' | 'has-premium'
    billingCycle: 'all',  // 'all' | 'monthly_and_annual' | 'monthly_only'
    sortBy: 'web-asc',    // 'web-asc' | 'web-desc' | 'apple-asc' | 'apple-desc' | 'spread-usd-desc' | 'spread-pct-desc'
    viewMode: 'cards',    // 'cards' | 'table'
    compareIds: [],
    toastTimer: null
  };

  /* -------------------- 工具函数 -------------------- */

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

  function fmtUsd(val) {
    if (val === null || val === undefined || val === '' || val === '未公开') return '未公开';
    var n = Number(val);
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

  function showToast(msg, isWarn) {
    var el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.className = 'toast' + (isWarn ? ' toast--warn' : '');
    el.hidden = false;
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(function () { el.hidden = true; }, 2900);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  /* -------------------- 数据标准化与价差计算 -------------------- */

  function getFallbackMap() {
    var fb = window.__AIJC_SEARCH_FALLBACK__;
    var map = {};
    if (fb && Array.isArray(fb.plans)) {
      fb.plans.forEach(function (p) { map[p.id] = p; });
    }
    return map;
  }

  function normalizePlans(rawPlans) {
    var fbMap = getFallbackMap();
    return (Array.isArray(rawPlans) ? rawPlans : []).map(function (raw) {
      var fb = fbMap[raw.id] || {};
      var web = Number(raw.webMonthlyUsd);
      var rawApple = raw.appleMonthlyUsd;
      var apple = (rawApple === null || rawApple === undefined || rawApple === '' || rawApple === '未公开')
        ? null
        : Number(rawApple);
      if (apple !== null && !Number.isFinite(apple)) apple = null;

      var annualTotal = (raw.annualTotalUsd === null || raw.annualTotalUsd === undefined || raw.annualTotalUsd === '')
        ? null
        : Number(raw.annualTotalUsd);
      var annualMonthly = raw.annualMonthlyUsd != null
        ? Number(raw.annualMonthlyUsd)
        : raw.annualMonthlyDisplay != null
          ? Number(raw.annualMonthlyDisplay)
          : annualTotal != null
            ? Number((annualTotal / 12).toFixed(2))
            : null;

      var billingCycle = raw.billingCycle || (annualTotal != null ? 'monthly_and_annual' : 'monthly_only');
      var useCases = Array.isArray(raw.useCases) && raw.useCases.length
        ? raw.useCases
        : fb.useCases || ['对话'];
      var highlights = Array.isArray(raw.highlights) && raw.highlights.length
        ? raw.highlights
        : Array.isArray(raw.promoTags) && raw.promoTags.length
          ? raw.promoTags
          : fb.highlights || [];

      var normalized = {
        id: raw.id,
        category: raw.category || fb.category || '其他',
        service: raw.service || fb.service || raw.category || '',
        planName: raw.planName || raw.id,
        webMonthlyUsd: web,
        appleMonthlyUsd: apple,
        annualTotalUsd: annualTotal,
        annualMonthlyUsd: annualMonthly,
        billingCycle: billingCycle,
        useCases: useCases,
        audience: raw.audience || fb.audience || '官方个人订阅用户',
        highlights: highlights,
        promoTags: raw.promoTags || fb.promoTags || [],
        pinyin: raw.pinyin || fb.pinyin || '',
        sourceName: raw.sourceName || fb.sourceName || '官网定价页',
        sourceUrl: raw.sourceUrl || fb.sourceUrl || '#',
        verifiedAt: raw.verifiedAt || '2026-12-29'
      };
      normalized.metrics = computeMetrics(normalized);
      return normalized;
    });
  }

  function computeMetrics(plan) {
    var web = plan.webMonthlyUsd;
    var apple = plan.appleMonthlyUsd;
    var hasApple = apple !== null && Number.isFinite(apple);

    var spreadUsd = hasApple ? Number((apple - web).toFixed(2)) : null;
    var spreadPct = hasApple && web > 0 ? Number((((apple - web) / web) * 100).toFixed(2)) : null;

    var annualSaveUsd = plan.annualTotalUsd != null ? Math.max(0, Number((web * 12 - plan.annualTotalUsd).toFixed(2))) : 0;
    var annualSavePct = annualSaveUsd > 0 && web > 0 ? Number(((annualSaveUsd / (web * 12)) * 100).toFixed(1)) : 0;

    var severity = 'unlisted'; // 'severe' | 'moderate' | 'parity' | 'apple-cheaper' | 'unlisted'
    var spreadBadgeText = '未公开 / 无内购';
    var spreadPillClass = 'pill--unlisted';
    var cheaperChannel = '官网网页版（苹果未公开）';
    var webWins = false;
    var appleSevere = false;
    var savingAdvice = '';

    if (!hasApple) {
      savingAdvice = '苹果 App 内购价未公开，建议直接前往官网订购 ' + fmtUsd(web) + '/月' +
        (annualSaveUsd > 0 ? '；选官网年付可再省 ' + fmtUsd(annualSaveUsd) + '/年（' + annualSavePct + '%）。' : '。');
    } else if (spreadPct > DATA_CONFIG.severeSpreadPct) {
      severity = 'severe';
      spreadBadgeText = '苹果贵 +' + spreadPct.toFixed(1) + '%（强提醒）';
      spreadPillClass = 'pill--severe';
      cheaperChannel = '网页版更便宜（月省 ' + fmtUsd(spreadUsd) + '）';
      webWins = true;
      appleSevere = true;
      savingAdvice = '别在 iPhone 内购！选网页版立省 ' + fmtUsd(spreadUsd) + '/月（年省 ' + fmtUsd(spreadUsd * 12) + '）' +
        (annualSaveUsd > 0 ? '，官网年付还可再省 ' + fmtUsd(annualSaveUsd) + '/年。' : '。');
    } else if (spreadPct > 0.5) {
      severity = 'moderate';
      spreadBadgeText = '苹果贵 +' + spreadPct.toFixed(1) + '%';
      spreadPillClass = 'pill--amber';
      cheaperChannel = '网页版更便宜（月省 ' + fmtUsd(spreadUsd) + '）';
      webWins = true;
      savingAdvice = '选网页版更划算，比苹果每月省 ' + fmtUsd(spreadUsd) + '（年省 ' + fmtUsd(spreadUsd * 12) + '）。';
    } else if (spreadPct < -0.5) {
      severity = 'apple-cheaper';
      spreadBadgeText = '苹果省 ' + Math.abs(spreadPct).toFixed(1) + '%';
      spreadPillClass = 'pill--emerald';
      cheaperChannel = '美区苹果版更便宜（月省 ' + fmtUsd(Math.abs(spreadUsd)) + '）';
      savingAdvice = '美区苹果版略省 ' + fmtUsd(Math.abs(spreadUsd)) + '/月，非美区仍建议先核对官网原价。';
    } else {
      severity = 'parity';
      if (Math.abs(spreadUsd) < 0.005) {
        spreadBadgeText = '美区同价 0%';
        cheaperChannel = '美区同价（推荐网页管理账单）';
      } else {
        spreadBadgeText = '基本同价 (' + (spreadPct > 0 ? '+' : '') + spreadPct.toFixed(2) + '%)';
        cheaperChannel = '美区基本同价（非美区优先网页）';
      }
      spreadPillClass = 'pill--emerald';

      if (plan.category === 'Copilot') {
        savingAdvice = '美区同价，但 iOS 内购不能加购超额 Credits，推荐 GitHub 官网订购（认证学生可免费用 Pro）。';
      } else if (plan.id === 'claude-pro') {
        savingAdvice = '美区月付同价，建议官网开年付 $200/年（折合约 $17/月），比月付省 $40 且避开苹果年付 +7.5% 溢价。';
      } else if (annualSaveUsd > 0) {
        savingAdvice = '美区月付同价，建议官网直购并切换年付 ' + fmtUsd(plan.annualTotalUsd) + '/年，立省 ' + fmtUsd(annualSaveUsd) + '（' + annualSavePct + '%）。';
      } else {
        savingAdvice = '美区双端标价基本一致；非美区苹果端常有汇率税差，优先官网结算更稳妥。';
      }
    }

    return {
      hasApple: hasApple,
      spreadUsd: spreadUsd,
      spreadPct: spreadPct,
      annualSaveUsd: annualSaveUsd,
      annualSavePct: annualSavePct,
      severity: severity,
      spreadBadgeText: spreadBadgeText,
      spreadPillClass: spreadPillClass,
      cheaperChannel: cheaperChannel,
      webWins: webWins,
      appleSevere: appleSevere,
      savingAdvice: savingAdvice
    };
  }

  /* -------------------- 筛选、搜索与排序 -------------------- */

  function getFilteredAndSortedPlans() {
    var tokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);

    var list = state.plans.filter(function (p) {
      var m = p.metrics;

      if (state.vendor !== 'all' && p.category !== state.vendor) return false;
      if (state.useCase !== 'all' && p.useCases.indexOf(state.useCase) === -1) return false;

      if (state.priceRange === '0-10' && p.webMonthlyUsd > 10) return false;
      if (state.priceRange === '10-30' && (p.webMonthlyUsd < 10 || p.webMonthlyUsd > 30)) return false;
      if (state.priceRange === '31-100' && (p.webMonthlyUsd <= 30 || p.webMonthlyUsd > 100)) return false;
      if (state.priceRange === '100+' && p.webMonthlyUsd <= 100) return false;

      if (state.channelAvail === 'has-apple' && !m.hasApple) return false;
      if (state.channelAvail === 'web-only' && m.hasApple) return false;
      if (state.channelAvail === 'has-premium' && !(m.hasApple && m.spreadPct > 0.5)) return false;

      if (state.billingCycle !== 'all' && p.billingCycle !== state.billingCycle) return false;

      if (tokens.length) {
        var hay = [
          p.planName,
          p.id,
          p.category,
          p.service,
          p.useCases.join(' '),
          p.audience,
          p.highlights.join(' '),
          p.promoTags.join(' '),
          p.pinyin,
          m.spreadBadgeText,
          m.savingAdvice
        ].join(' ').toLowerCase();
        for (var i = 0; i < tokens.length; i++) {
          if (hay.indexOf(tokens[i]) === -1) return false;
        }
      }
      return true;
    });

    list.sort(function (a, b) {
      var ma = a.metrics, mb = b.metrics;
      switch (state.sortBy) {
        case 'web-desc':
          return b.webMonthlyUsd - a.webMonthlyUsd || a.planName.localeCompare(b.planName);
        case 'apple-asc': {
          var aa = ma.hasApple ? a.appleMonthlyUsd : Number.POSITIVE_INFINITY;
          var ab = mb.hasApple ? b.appleMonthlyUsd : Number.POSITIVE_INFINITY;
          return aa - ab || a.webMonthlyUsd - b.webMonthlyUsd;
        }
        case 'apple-desc': {
          var da = ma.hasApple ? a.appleMonthlyUsd : -1;
          var db = mb.hasApple ? b.appleMonthlyUsd : -1;
          return db - da || b.webMonthlyUsd - a.webMonthlyUsd;
        }
        case 'spread-usd-desc': {
          var sa = ma.hasApple ? ma.spreadUsd : -9999;
          var sb = mb.hasApple ? mb.spreadUsd : -9999;
          return sb - sa || a.webMonthlyUsd - b.webMonthlyUsd;
        }
        case 'spread-pct-desc': {
          var pa = ma.hasApple ? ma.spreadPct : -9999;
          var pb = mb.hasApple ? mb.spreadPct : -9999;
          return pb - pa || a.webMonthlyUsd - b.webMonthlyUsd;
        }
        case 'web-asc':
        default:
          return a.webMonthlyUsd - b.webMonthlyUsd || a.planName.localeCompare(b.planName);
      }
    });

    return list;
  }

  /* -------------------- URL 参数同步与对比管理（上限 4 个） -------------------- */

  function readCompareFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      var raw = params.get('compare');
      if (!raw) return;
      var ids = raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
      var validMap = {};
      state.plans.forEach(function (p) { validMap[p.id] = true; });
      var restored = [];
      ids.forEach(function (id) {
        if (validMap[id] && restored.indexOf(id) === -1 && restored.length < DATA_CONFIG.maxCompare) {
          restored.push(id);
        }
      });
      state.compareIds = restored;
    } catch (e) {}
  }

  function syncCompareToUrl() {
    try {
      var url = new URL(window.location.href);
      if (state.compareIds.length) {
        url.searchParams.set('compare', state.compareIds.join(','));
      } else {
        url.searchParams.delete('compare');
      }
      window.history.replaceState(null, '', url.toString());
    } catch (e) {
      // file:// 部分旧浏览器可能限制 replaceState，静默忽略
    }
  }

  function buildShareUrl() {
    try {
      var url = new URL(window.location.href);
      if (state.compareIds.length) {
        url.searchParams.set('compare', state.compareIds.join(','));
      } else {
        url.searchParams.delete('compare');
      }
      return url.toString();
    } catch (e) {
      var base = window.location.href.split('?')[0];
      return state.compareIds.length ? base + '?compare=' + state.compareIds.join(',') : base;
    }
  }

  function toggleCompare(planId) {
    var idx = state.compareIds.indexOf(planId);
    if (idx !== -1) {
      state.compareIds.splice(idx, 1);
      syncCompareToUrl();
      renderCompareStudio();
      renderResults();
      return;
    }
    if (state.compareIds.length >= DATA_CONFIG.maxCompare) {
      showToast('最多同时对比 ' + DATA_CONFIG.maxCompare + ' 个套餐，请先移除一个已选套餐后再添加！', true);
      return;
    }
    state.compareIds.push(planId);
    syncCompareToUrl();
    renderCompareStudio();
    renderResults();
    var p = state.plans.find(function (x) { return x.id === planId; });
    if (p) showToast('已加入对比（' + state.compareIds.length + '/' + DATA_CONFIG.maxCompare + '）：' + p.planName);
  }

  function removeCompare(planId) {
    var idx = state.compareIds.indexOf(planId);
    if (idx !== -1) {
      state.compareIds.splice(idx, 1);
      syncCompareToUrl();
      renderCompareStudio();
      renderResults();
    }
  }

  function clearCompare() {
    state.compareIds = [];
    syncCompareToUrl();
    renderCompareStudio();
    renderResults();
    showToast('已清空对比列表');
  }

  function applyComparePreset(ids) {
    var validMap = {};
    state.plans.forEach(function (p) { validMap[p.id] = true; });
    state.compareIds = ids.filter(function (id) { return validMap[id]; }).slice(0, DATA_CONFIG.maxCompare);
    syncCompareToUrl();
    renderCompareStudio();
    renderResults();
    var sec = document.getElementById('compare-section');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function exportCompareAsText() {
    var plans = state.compareIds.map(function (id) {
      return state.plans.find(function (p) { return p.id === id; });
    }).filter(Boolean);
    if (!plans.length) return '';

    var lines = [
      '【AI价差 — 官方套餐对比结果（核验日期：' + ((state.meta && state.meta.verifiedAt) || '2026-12-29') + '）】',
      '口径：官方网页直购 vs 美区 Apple App Store 公开价（不含代充/成品号）',
      ''
    ];
    plans.forEach(function (p, i) {
      var m = p.metrics;
      var appleStr = m.hasApple ? fmtUsd(p.appleMonthlyUsd) + '/月' : '未公开 / 无内购';
      var spreadStr = m.hasApple
        ? (m.spreadUsd > 0 ? '+' : '') + fmtUsd(m.spreadUsd) + ' / ' + m.spreadBadgeText
        : '未公开';
      var annualStr = p.annualTotalUsd != null ? fmtUsd(p.annualTotalUsd) + '/年（折合 ' + fmtUsd(p.annualMonthlyUsd) + '/月）' : '仅按月付';
      lines.push(
        (i + 1) + '. ' + p.planName + '（' + p.service + '）\n' +
        '   - 网页版：' + fmtUsd(p.webMonthlyUsd) + '/月 ｜ 苹果 App 版：' + appleStr + '\n' +
        '   - 价差：' + spreadStr + ' ｜ 计费周期：' + annualStr + '\n' +
        '   - 省钱建议：' + m.savingAdvice + '\n' +
        '   - 官方链接：' + p.sourceUrl + '（核验 ' + p.verifiedAt + '）'
      );
    });
    return lines.join('\n');
  }

  function exportCompareAsMarkdown() {
    var plans = state.compareIds.map(function (id) {
      return state.plans.find(function (p) { return p.id === id; });
    }).filter(Boolean);
    if (!plans.length) return '';

    var header = '| 对比项 | ' + plans.map(function (p) { return p.planName; }).join(' | ') + ' |';
    var sep = '| --- | ' + plans.map(function () { return '---'; }).join(' | ') + ' |';
    var rows = [
      '| 所属厂商 | ' + plans.map(function (p) { return p.service; }).join(' | ') + ' |',
      '| 网页版月价 | ' + plans.map(function (p) { return fmtUsd(p.webMonthlyUsd) + '/月'; }).join(' | ') + ' |',
      '| 苹果 App 月价（美区） | ' + plans.map(function (p) { return p.metrics.hasApple ? fmtUsd(p.appleMonthlyUsd) + '/月' : '未公开 / 无内购'; }).join(' | ') + ' |',
      '| 价差（金额 / 百分比） | ' + plans.map(function (p) {
        return p.metrics.hasApple ? (p.metrics.spreadUsd > 0 ? '+' : '') + fmtUsd(p.metrics.spreadUsd) + ' / ' + p.metrics.spreadBadgeText : '未公开';
      }).join(' | ') + ' |',
      '| 更便宜渠道 & 省钱建议 | ' + plans.map(function (p) { return p.metrics.savingAdvice; }).join(' | ') + ' |',
      '| 计费周期与年付 | ' + plans.map(function (p) {
        return p.annualTotalUsd != null ? '月付/年付（' + fmtUsd(p.annualTotalUsd) + '/年，折合 ' + fmtUsd(p.annualMonthlyUsd) + '/月）' : '仅按月付';
      }).join(' | ') + ' |',
      '| 适合人群 | ' + plans.map(function (p) { return p.audience; }).join(' | ') + ' |',
      '| 官方链接 | ' + plans.map(function (p) { return '[官网](' + p.sourceUrl + ')'; }).join(' | ') + ' |',
      '| 核验日期 | ' + plans.map(function (p) { return p.verifiedAt; }).join(' | ') + ' |'
    ];
    return [header, sep].concat(rows).join('\n');
  }

  /* -------------------- 渲染函数 -------------------- */

  function renderFilterPills() {
    var vendorOrder = ['all', 'ChatGPT', 'Claude', 'Gemini', 'Grok', 'Cursor', 'Perplexity', 'Copilot', 'Kimi'];
    var vCounts = { all: state.plans.length };
    state.plans.forEach(function (p) { vCounts[p.category] = (vCounts[p.category] || 0) + 1; });

    var vStrip = document.getElementById('vendor-pills');
    if (vStrip) {
      vStrip.innerHTML = '<span class="pill-strip__label">厂商：</span>' + vendorOrder.map(function (v) {
        var label = v === 'all' ? '全部' : v;
        return '<button type="button" class="filter-pill" data-vendor="' + esc(v) + '" aria-pressed="' +
          (state.vendor === v ? 'true' : 'false') + '">' + esc(label) +
          ' <span class="tabular" style="opacity:0.75;font-size:11.5px;">' + (vCounts[v] || 0) + '</span></button>';
      }).join('');
    }

    var ucOrder = ['all', '对话', '编程', '搜索', '办公'];
    var ucStrip = document.getElementById('usecase-pills');
    if (ucStrip) {
      ucStrip.innerHTML = '<span class="pill-strip__label">类别：</span>' + ucOrder.map(function (u) {
        var label = u === 'all' ? '全部用途' : u;
        return '<button type="button" class="filter-pill" data-usecase="' + esc(u) + '" aria-pressed="' +
          (state.useCase === u ? 'true' : 'false') + '">' + esc(label) + '</button>';
      }).join('');
    }

    document.querySelectorAll('[data-view-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-view-btn') === state.viewMode ? 'true' : 'false');
    });
  }

  function renderCompareStudio() {
    var rate = (state.meta && state.meta.usdToCnyRate) || 7.25;
    var selected = state.compareIds.map(function (id) {
      return state.plans.find(function (p) { return p.id === id; });
    }).filter(Boolean);

    var countBadge = document.getElementById('compare-count-badge');
    if (countBadge) countBadge.textContent = selected.length + ' / ' + DATA_CONFIG.maxCompare;

    var actionsEl = document.getElementById('compare-actions');
    var bodyEl = document.getElementById('compare-body');

    if (actionsEl) actionsEl.hidden = selected.length === 0;

    if (bodyEl) {
      if (!selected.length) {
        bodyEl.innerHTML =
          '<div class="compare-empty">' +
          '  <span>在下方列表中勾选最多 <strong>4 个套餐</strong> 即可展开并排对比（支持导出文本 / Markdown 与链接分享）。也可试试一键对比：</span>' +
          '  <div class="preset-btns">' +
          '    <button type="button" class="btn btn--xs btn--outline" data-preset="apple-tax">4 大苹果税重灾区（+25%~+30%）</button>' +
          '    <button type="button" class="btn btn--xs btn--outline" data-preset="20-tier">4 大 $20 主力套餐横评</button>' +
          '    <button type="button" class="btn btn--xs btn--outline" data-preset="coding">4 大 AI 编程工具对比</button>' +
          '  </div>' +
          '</div>';
      } else {
        var headCols = selected.map(function (p) {
          return (
            '<th>' +
            '  <div class="compare-col-head">' +
            '    <div>' +
            '      <span class="pill pill--neutral" style="margin-bottom:4px;">' + esc(p.category) + '</span>' +
            '      <div style="font-size:15px;font-weight:800;">' + esc(p.planName) + '</div>' +
            '      <div style="font-size:11.5px;color:var(--text-muted);font-weight:500;">' + esc(p.service) + '</div>' +
            '    </div>' +
            '    <button type="button" class="compare-remove" data-remove-compare="' + esc(p.id) + '" title="从对比中移除" aria-label="移除 ' + esc(p.planName) + '">×</button>' +
            '  </div>' +
            '</th>'
          );
        }).join('');

        var webRow = selected.map(function (p) {
          return '<td class="tabular"><strong style="font-size:17px;color:var(--brand);">' + fmtUsd(p.webMonthlyUsd) + '/月</strong>' +
            (state.showCny ? '<div style="font-size:11.5px;color:var(--text-muted);">' + fmtCny(p.webMonthlyUsd, rate) + '</div>' : '') + '</td>';
        }).join('');

        var appleRow = selected.map(function (p) {
          if (!p.metrics.hasApple) {
            return '<td><span class="pill pill--unlisted">未公开 / 无内购</span><div style="font-size:11.5px;color:var(--text-muted);margin-top:4px;">美区 App Store 未查实独立价</div></td>';
          }
          var colorStyle = p.metrics.appleSevere ? 'color:var(--rose);' : '';
          return '<td class="tabular"><strong style="font-size:17px;' + colorStyle + '">' + fmtUsd(p.appleMonthlyUsd) + '/月</strong>' +
            (state.showCny ? '<div style="font-size:11.5px;color:var(--text-muted);">' + fmtCny(p.appleMonthlyUsd, rate) + '</div>' : '') + '</td>';
        }).join('');

        var spreadRow = selected.map(function (p) {
          var m = p.metrics;
          if (!m.hasApple) {
            return '<td><span class="pill pill--unlisted">未公开</span></td>';
          }
          var usdTxt = (m.spreadUsd > 0 ? '+' : '') + fmtUsd(m.spreadUsd) + '/月';
          return '<td class="tabular"><span class="pill ' + m.spreadPillClass + '">' + esc(m.spreadBadgeText) + '</span>' +
            '<div style="font-size:12px;color:var(--text-secondary);margin-top:5px;">月差：' + esc(usdTxt) +
            (m.spreadUsd > 0.05 ? '（年差 ' + fmtUsd(m.spreadUsd * 12) + '）' : '') + '</div></td>';
        }).join('');

        var cheaperRow = selected.map(function (p) {
          var m = p.metrics;
          var cls = 'cheaper-callout' + (m.severity === 'severe' ? ' cheaper-callout--warn' : '');
          return '<td><div class="' + cls + '"><strong>' + esc(m.cheaperChannel) + '</strong>' + esc(m.savingAdvice) + '</div></td>';
        }).join('');

        var cycleRow = selected.map(function (p) {
          var m = p.metrics;
          if (p.annualTotalUsd != null) {
            return '<td class="tabular"><span class="pill pill--emerald">支持月付 / 年付</span>' +
              '<div style="margin-top:5px;font-weight:700;">年付 ' + fmtUsd(p.annualTotalUsd) + '（折合 ' + fmtUsd(p.annualMonthlyUsd) + '/月）</div>' +
              '<div style="font-size:12px;color:var(--emerald);">年省 ' + fmtUsd(m.annualSaveUsd) + '（' + m.annualSavePct + '%）</div></td>';
          }
          return '<td><span class="pill pill--neutral">仅按月付</span><div style="font-size:12px;color:var(--text-muted);margin-top:4px;">暂无常规官网年付折扣</div></td>';
        }).join('');

        var audienceRow = selected.map(function (p) {
          return '<td><div style="margin-bottom:5px;">' +
            p.useCases.map(function (u) { return '<span class="pill pill--neutral" style="margin-right:4px;">' + esc(u) + '</span>'; }).join('') +
            '</div><div style="font-size:12.5px;color:var(--text-secondary);">' + esc(p.audience) + '</div></td>';
        }).join('');

        var highlightsRow = selected.map(function (p) {
          return '<td><ul style="margin:0;padding-left:16px;font-size:12.5px;color:var(--text-secondary);">' +
            p.highlights.map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul></td>';
        }).join('');

        var linkRow = selected.map(function (p) {
          return '<td><a href="' + esc(safeUrl(p.sourceUrl)) + '" target="_blank" rel="noopener noreferrer" class="btn btn--xs btn--outline">前往官方定价页 ↗</a>' +
            '<div class="tabular" style="font-size:11.5px;color:var(--text-muted);margin-top:5px;">核验：' + esc(p.verifiedAt) + '</div></td>';
        }).join('');

        bodyEl.innerHTML =
          '<div class="compare-scroll"><table class="compare-table">' +
          '<thead><tr><th>对比维度</th>' + headCols + '</tr></thead>' +
          '<tbody>' +
          '  <tr><th>网页版月价</th>' + webRow + '</tr>' +
          '  <tr><th>苹果 App 月价（美区）</th>' + appleRow + '</tr>' +
          '  <tr><th>渠道价差</th>' + spreadRow + '</tr>' +
          '  <tr><th>更便宜渠道与省钱建议</th>' + cheaperRow + '</tr>' +
          '  <tr><th>计费周期与年付</th>' + cycleRow + '</tr>' +
          '  <tr><th>类别与适合人群</th>' + audienceRow + '</tr>' +
          '  <tr><th>核心权益</th>' + highlightsRow + '</tr>' +
          '  <tr><th>官方链接与核验</th>' + linkRow + '</tr>' +
          '</tbody></table></div>';
      }
    }

    // 底部悬浮对比栏
    var dock = document.getElementById('compare-dock');
    var dockChips = document.getElementById('dock-chips');
    if (dock && dockChips) {
      dock.hidden = selected.length === 0;
      dockChips.innerHTML =
        '<strong class="tabular" style="font-size:13px;margin-right:4px;">已选对比 (' + selected.length + '/' + DATA_CONFIG.maxCompare + ')：</strong>' +
        selected.map(function (p) {
          return '<span class="dock-chip">' + esc(p.planName) +
            '<button type="button" data-remove-compare="' + esc(p.id) + '" aria-label="移除 ' + esc(p.planName) + '">×</button></span>';
        }).join('');
    }
  }

  function renderResults() {
    var rate = (state.meta && state.meta.usdToCnyRate) || 7.25;
    var filtered = getFilteredAndSortedPlans();
    var summaryEl = document.getElementById('results-summary');
    var resetBtn = document.getElementById('reset-filters-btn');
    var containerEl = document.getElementById('results-container');
    var emptyEl = document.getElementById('empty-state');

    var isFiltered = Boolean(
      state.query.trim() ||
      state.vendor !== 'all' ||
      state.useCase !== 'all' ||
      state.priceRange !== 'all' ||
      state.channelAvail !== 'all' ||
      state.billingCycle !== 'all'
    );

    if (resetBtn) resetBtn.hidden = !isFiltered;
    if (summaryEl) {
      summaryEl.textContent = '共匹配 ' + filtered.length + ' / ' + state.plans.length + ' 个官方套餐' +
        (state.showCny ? '（含人民币参考：1 USD ≈ ¥' + rate + '）' : '');
    }

    if (!filtered.length) {
      if (containerEl) containerEl.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;

    if (state.viewMode === 'table') {
      renderTableView(containerEl, filtered, rate);
    } else {
      renderCardView(containerEl, filtered, rate);
    }
  }

  function renderCardView(container, list, rate) {
    container.innerHTML = '<div class="plans-grid">' + list.map(function (p) {
      var m = p.metrics;
      var isCompared = state.compareIds.indexOf(p.id) !== -1;
      var cardCls = 'plan-card' + (isCompared ? ' plan-card--compared' : '') + (m.severity === 'severe' ? ' plan-card--severe' : '');
      var webBoxCls = 'price-box' + (m.webWins ? ' price-box--winner' : '');
      var appleBoxCls = 'price-box' + (!m.hasApple ? ' price-box--unlisted' : m.appleSevere ? ' price-box--severe' : '');

      var appleInner = m.hasApple
        ? '<div class="price-box__num tabular">' + fmtUsd(p.appleMonthlyUsd) + '<span style="font-size:12px;font-weight:500;color:var(--text-muted);">/月</span></div>' +
          '<div class="price-box__sub tabular">' + (state.showCny ? fmtCny(p.appleMonthlyUsd, rate) + '/月' : '美区 App Store') + '</div>'
        : '<div class="price-box__num" style="font-size:14.5px;color:var(--text-muted);">未公开 / 无内购</div>' +
          '<div class="price-box__sub">不编造苹果价</div>';

      var cycleText = p.annualTotalUsd != null
        ? '年付 ' + fmtUsd(p.annualTotalUsd) + '（省 ' + m.annualSavePct + '%）'
        : '仅按月付';

      return (
        '<article class="' + cardCls + '">' +
        '  <div class="plan-card__head">' +
        '    <div>' +
        '      <div class="plan-card__meta">' +
        '        <span class="pill pill--neutral">' + esc(p.category) + '</span>' +
        '        <span class="pill pill--neutral">' + esc(cycleText) + '</span>' +
        '      </div>' +
        '      <h3 class="plan-card__name">' + esc(p.planName) + '</h3>' +
        '    </div>' +
        '    <span class="pill ' + m.spreadPillClass + ' tabular">' + esc(m.spreadBadgeText) + '</span>' +
        '  </div>' +
        '  <div class="price-pair">' +
        '    <div class="' + webBoxCls + '">' +
        '      <div class="price-box__top"><span>网页版</span>' + (m.webWins ? '<span class="pill pill--emerald" style="padding:1px 6px;font-size:10.5px;">更便宜</span>' : '') + '</div>' +
        '      <div class="price-box__num tabular">' + fmtUsd(p.webMonthlyUsd) + '<span style="font-size:12px;font-weight:500;color:var(--text-muted);">/月</span></div>' +
        '      <div class="price-box__sub tabular">' + (state.showCny ? fmtCny(p.webMonthlyUsd, rate) + '/月' : '官方网页直购') + '</div>' +
        '    </div>' +
        '    <div class="' + appleBoxCls + '">' +
        '      <div class="price-box__top"><span>苹果 App 版</span></div>' +
        appleInner +
        '    </div>' +
        '  </div>' +
        '  <div class="saving-tip' + (m.severity === 'severe' ? ' saving-tip--severe' : '') + '">' +
        '    <strong>省钱建议：</strong>' + esc(m.savingAdvice) +
        '  </div>' +
        '  <ul class="plan-tags">' +
        p.useCases.map(function (u) { return '<li>#' + esc(u) + '</li>'; }).join('') +
        p.highlights.slice(0, 2).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') +
        '  </ul>' +
        '  <p class="plan-card__audience">适合人群：' + esc(p.audience) + '</p>' +
        '  <div class="plan-card__foot">' +
        '    <div class="source-meta">' +
        '      <a href="' + esc(safeUrl(p.sourceUrl)) + '" target="_blank" rel="noopener noreferrer">官网来源 ↗</a>' +
        '      <div class="tabular">核验 ' + esc(p.verifiedAt) + '</div>' +
        '    </div>' +
        '    <button type="button" class="btn btn--sm ' + (isCompared ? 'btn--selected' : 'btn--outline') + '" data-toggle-compare="' + esc(p.id) + '">' +
        (isCompared ? '✓ 已加入对比' : '+ 加入对比') +
        '    </button>' +
        '  </div>' +
        '</article>'
      );
    }).join('') + '</div>';
  }

  function renderTableView(container, list, rate) {
    var rows = list.map(function (p) {
      var m = p.metrics;
      var isCompared = state.compareIds.indexOf(p.id) !== -1;
      var appleCell = m.hasApple
        ? '<strong class="tabular"' + (m.appleSevere ? ' style="color:var(--rose);"' : '') + '>' + fmtUsd(p.appleMonthlyUsd) + '/月</strong>' +
          (state.showCny ? '<div class="tabular" style="font-size:11.5px;color:var(--text-muted);">' + fmtCny(p.appleMonthlyUsd, rate) + '</div>' : '')
        : '<span class="pill pill--unlisted">未公开 / 无内购</span>';
      var spreadCell = m.hasApple
        ? '<span class="pill ' + m.spreadPillClass + ' tabular">' + esc(m.spreadBadgeText) + '</span>' +
          '<div class="tabular" style="font-size:11.5px;color:var(--text-muted);margin-top:3px;">' + (m.spreadUsd > 0 ? '+' : '') + fmtUsd(m.spreadUsd) + '/月</div>'
        : '<span class="pill pill--unlisted">未公开</span>';
      var cycleCell = p.annualTotalUsd != null
        ? '<span class="tabular">月/年付（' + fmtUsd(p.annualMonthlyUsd) + '/月）</span>'
        : '<span style="color:var(--text-muted);">仅月付</span>';

      return (
        '<tr class="' + (isCompared ? 'is-compared' : '') + '">' +
        '  <td><button type="button" class="btn btn--xs ' + (isCompared ? 'btn--selected' : 'btn--outline') + '" data-toggle-compare="' + esc(p.id) + '">' + (isCompared ? '✓ 已选' : '+ 对比') + '</button></td>' +
        '  <td><strong>' + esc(p.planName) + '</strong><div style="font-size:11.5px;color:var(--text-muted);">' + esc(p.category) + ' · ' + esc(p.useCases.join('/')) + '</div></td>' +
        '  <td class="tabular"><strong style="color:var(--brand);">' + fmtUsd(p.webMonthlyUsd) + '/月</strong>' + (state.showCny ? '<div style="font-size:11.5px;color:var(--text-muted);">' + fmtCny(p.webMonthlyUsd, rate) + '</div>' : '') + '</td>' +
        '  <td>' + appleCell + '</td>' +
        '  <td>' + spreadCell + '</td>' +
        '  <td>' + cycleCell + '</td>' +
        '  <td style="font-size:12.5px;max-width:260px;">' + esc(m.savingAdvice) + '</td>' +
        '  <td style="white-space:nowrap;"><a href="' + esc(safeUrl(p.sourceUrl)) + '" target="_blank" rel="noopener noreferrer" style="color:var(--brand);font-weight:600;">官网 ↗</a><div class="tabular" style="font-size:11px;color:var(--text-muted);">' + esc(p.verifiedAt) + '</div></td>' +
        '</tr>'
      );
    }).join('');

    container.innerHTML =
      '<div class="table-card"><div class="compare-scroll"><table class="data-table">' +
      '<thead><tr><th>对比</th><th>套餐 / 类别</th><th>网页版</th><th>苹果 App（美区）</th><th>价差</th><th>计费周期</th><th>一句话省钱建议</th><th>来源/核验</th></tr></thead>' +
      '<tbody>' + rows + '</tbody></table></div></div>';
  }

  function renderSourceBanner() {
    var banner = document.getElementById('data-source-banner');
    var textEl = document.getElementById('data-source-text');
    if (!banner || !textEl) return;
    var vDate = (state.meta && state.meta.verifiedAt) || '2026-12-29';

    if (state.dataMode === 'live') {
      banner.className = 'source-banner source-banner--live';
      banner.hidden = false;
      textEl.innerHTML = '<strong>已实时接入主站数据：</strong>来源 <code>' + esc(state.loadedFrom) + '</code>（共 ' + state.plans.length + ' 个官方套餐 · 核验日期 ' + esc(vDate) + '）。';
    } else if (state.dataMode === 'manual') {
      banner.className = 'source-banner source-banner--live';
      banner.hidden = false;
      textEl.innerHTML = '<strong>已载入本地 JSON 文件：</strong><code>' + esc(state.loadedFrom) + '</code>（共 ' + state.plans.length + ' 个官方套餐 · 核验日期 ' + esc(vDate) + '）。';
    } else {
      banner.className = 'source-banner';
      banner.hidden = false;
      textEl.innerHTML = '<strong>当前为内置 26 套餐离线兜底数据（核验日期 ' + esc(vDate) + '）：</strong>未探测到可 fetch 的同源 <code>../data.json</code>（或处于 <code>file://</code> 本地双击模式）。并入主站仓库后将自动优先读取主站 <code>data.json</code>。';
    }
  }

  function renderAll() {
    var vDate = (state.meta && state.meta.verifiedAt) || '2026-12-29';
    var fDate = document.getElementById('footer-verified-date');
    if (fDate) fDate.textContent = vDate;
    renderSourceBanner();
    renderFilterPills();
    renderCompareStudio();
    renderResults();
  }

  /* -------------------- 偏好与事件绑定 -------------------- */

  function syncThemeUI() {
    var cur = document.documentElement.getAttribute('data-theme') || 'light';
    var lbl = document.getElementById('theme-toggle-text');
    if (lbl) lbl.textContent = cur === 'dark' ? '深色' : '浅色';
  }

  function syncCurrencyUI() {
    var btn = document.getElementById('currency-toggle');
    if (!btn) return;
    btn.setAttribute('aria-pressed', state.showCny ? 'true' : 'false');
    var lbl = btn.querySelector('.icon-pill__label');
    if (lbl) lbl.textContent = state.showCny ? 'USD + ¥' : 'USD';
  }

  function resetAllFilters() {
    state.query = '';
    state.vendor = 'all';
    state.useCase = 'all';
    state.priceRange = 'all';
    state.channelAvail = 'all';
    state.billingCycle = 'all';
    state.sortBy = 'web-asc';

    var sIn = document.getElementById('search-input');
    var clearBtn = document.getElementById('search-clear-btn');
    if (sIn) sIn.value = '';
    if (clearBtn) clearBtn.hidden = true;
    ['filter-price', 'filter-channel', 'filter-cycle', 'sort-select'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.value = id === 'sort-select' ? 'web-asc' : 'all';
    });
    renderFilterPills();
    renderResults();
  }

  function bindEvents() {
    document.getElementById('theme-toggle').addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') || 'light';
      var next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem(STORAGE_KEYS.theme, next); } catch (e) {}
      syncThemeUI();
    });

    document.getElementById('currency-toggle').addEventListener('click', function () {
      state.showCny = !state.showCny;
      try { localStorage.setItem(STORAGE_KEYS.showCny, state.showCny ? '1' : '0'); } catch (e) {}
      syncCurrencyUI();
      renderCompareStudio();
      renderResults();
    });

    // 搜索输入 + Esc 清空 + 全局 / 快捷键聚焦
    var searchInput = document.getElementById('search-input');
    var clearSearchBtn = document.getElementById('search-clear-btn');

    function syncClearBtn() {
      if (clearSearchBtn) clearSearchBtn.hidden = !searchInput.value;
    }

    searchInput.addEventListener('input', function () {
      state.query = searchInput.value || '';
      syncClearBtn();
      renderResults();
    });

    searchInput.addEventListener('keydown', function (evt) {
      if (evt.key === 'Escape') {
        if (searchInput.value) {
          evt.preventDefault();
          searchInput.value = '';
          state.query = '';
          syncClearBtn();
          renderResults();
          showToast('已清空搜索关键词');
        } else {
          searchInput.blur();
        }
      }
    });

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', function () {
        searchInput.value = '';
        state.query = '';
        syncClearBtn();
        renderResults();
        searchInput.focus();
      });
    }

    document.addEventListener('keydown', function (evt) {
      if (evt.key === '/' && !evt.ctrlKey && !evt.metaKey && !evt.altKey) {
        var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select') {
          evt.preventDefault();
          searchInput.focus();
          searchInput.select();
        }
      }
    });

    // 下拉筛选与排序
    document.getElementById('filter-price').addEventListener('change', function (e) { state.priceRange = e.target.value; renderResults(); });
    document.getElementById('filter-channel').addEventListener('change', function (e) { state.channelAvail = e.target.value; renderResults(); });
    document.getElementById('filter-cycle').addEventListener('change', function (e) { state.billingCycle = e.target.value; renderResults(); });
    document.getElementById('sort-select').addEventListener('change', function (e) { state.sortBy = e.target.value; renderResults(); });

    // 事件委托：厂商/类别/视图/对比按钮/预设
    document.addEventListener('click', async function (evt) {
      var vBtn = evt.target.closest('[data-vendor]');
      if (vBtn) { state.vendor = vBtn.getAttribute('data-vendor'); renderFilterPills(); renderResults(); return; }

      var uBtn = evt.target.closest('[data-usecase]');
      if (uBtn) { state.useCase = uBtn.getAttribute('data-usecase'); renderFilterPills(); renderResults(); return; }

      var viewBtn = evt.target.closest('[data-view-btn]');
      if (viewBtn) { state.viewMode = viewBtn.getAttribute('data-view-btn'); renderFilterPills(); renderResults(); return; }

      var cmpBtn = evt.target.closest('[data-toggle-compare]');
      if (cmpBtn) { toggleCompare(cmpBtn.getAttribute('data-toggle-compare')); return; }

      var rmBtn = evt.target.closest('[data-remove-compare]');
      if (rmBtn) { removeCompare(rmBtn.getAttribute('data-remove-compare')); return; }

      var presetBtn = evt.target.closest('[data-preset]');
      if (presetBtn) {
        var key = presetBtn.getAttribute('data-preset');
        if (key === 'apple-tax') applyComparePreset(['cursor-ultra', 'claude-ultra-20x', 'cursor-super', 'claude-max-5x']);
        else if (key === '20-tier') applyComparePreset(['chatgpt-plus', 'claude-pro', 'google-ai-pro', 'perplexity-pro']);
        else if (key === 'coding') applyComparePreset(['github-copilot-pro', 'cursor-premium', 'claude-max-5x', 'kimi-plus-global']);
        return;
      }

      var emptyPreset = evt.target.closest('[data-empty-preset]');
      if (emptyPreset) {
        resetAllFilters();
        var ep = emptyPreset.getAttribute('data-empty-preset');
        if (ep === 'premium') {
          state.channelAvail = 'has-premium';
          state.sortBy = 'spread-pct-desc';
          document.getElementById('filter-channel').value = 'has-premium';
          document.getElementById('sort-select').value = 'spread-pct-desc';
        } else if (ep === 'annual') {
          state.billingCycle = 'monthly_and_annual';
          document.getElementById('filter-cycle').value = 'monthly_and_annual';
        }
        renderFilterPills();
        renderResults();
        return;
      }

      if (evt.target.closest('#copy-compare-text')) {
        var txt = exportCompareAsText();
        var ok1 = await copyText(txt);
        showToast(ok1 ? '已复制对比纯文本到剪贴板！' : '复制失败，请检查浏览器剪贴板权限');
        return;
      }

      if (evt.target.closest('#copy-compare-md')) {
        var md = exportCompareAsMarkdown();
        var ok2 = await copyText(md);
        showToast(ok2 ? '已复制对比 Markdown 表格到剪贴板！' : '复制失败，请检查浏览器剪贴板权限');
        return;
      }

      if (evt.target.closest('#copy-share-url')) {
        var shareUrl = buildShareUrl();
        var ok3 = await copyText(shareUrl);
        showToast(ok3 ? '已复制对比分享链接（打开即可自动还原当前对比组合）' : '复制失败：' + shareUrl);
        return;
      }

      if (evt.target.closest('#clear-compare-btn') || evt.target.closest('#dock-clear-btn')) {
        clearCompare();
        return;
      }

      if (evt.target.closest('#dock-scroll-btn')) {
        var sec = document.getElementById('compare-section');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }

      if (evt.target.closest('#reset-filters-btn') || evt.target.closest('#empty-reset-btn')) {
        resetAllFilters();
        return;
      }
    });

    // 手动载入本地 JSON 文件（便于 file:// 下验证自定义 data.json）
    var manualInput = document.getElementById('manual-json-input');
    if (manualInput) {
      manualInput.addEventListener('change', function (evt) {
        var file = evt.target.files && evt.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          try {
            var parsed = JSON.parse(String(reader.result || '{}'));
            if (!Array.isArray(parsed.plans)) throw new Error('JSON 缺少 plans 数组');
            state.meta = parsed.meta || state.meta;
            state.plans = normalizePlans(parsed.plans);
            state.dataMode = 'manual';
            state.loadedFrom = file.name;
            renderAll();
            showToast('已载入本地数据：' + file.name + '（' + state.plans.length + ' 个套餐）');
          } catch (err) {
            showToast('JSON 解析失败：' + err.message, true);
          }
        };
        reader.readAsText(file, 'utf-8');
      });
    }
  }

  /* -------------------- 数据加载（fetch 优先，失败自动切 26 档兜底） -------------------- */

  async function loadData() {
    var fallback = window.__AIJC_SEARCH_FALLBACK__;

    for (var i = 0; i < DATA_CONFIG.fetchUrls.length; i++) {
      var candidate = DATA_CONFIG.fetchUrls[i];
      try {
        var resp = await fetch(candidate, { cache: 'no-store' });
        if (!resp.ok) continue;
        var json = await resp.json();
        if (json && Array.isArray(json.plans) && json.plans.length > 0) {
          state.meta = json.meta || (fallback && fallback.meta) || {};
          state.plans = normalizePlans(json.plans);
          state.dataMode = 'live';
          state.loadedFrom = candidate;
          readCompareFromUrl();
          renderAll();
          return;
        }
      } catch (e) {
        // 继续尝试下一路径或降级至离线兜底
      }
    }

    if (fallback && Array.isArray(fallback.plans)) {
      state.meta = fallback.meta || {};
      state.plans = normalizePlans(fallback.plans);
      state.dataMode = 'fallback';
      state.loadedFrom = 'fallback-plans.js';
      readCompareFromUrl();
      renderAll();
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    try { state.showCny = localStorage.getItem(STORAGE_KEYS.showCny) === '1'; } catch (e) {}
    syncThemeUI();
    syncCurrencyUI();
    bindEvents();
    loadData();
  });

  // 暴露只读计算方法供离线单元测试校验（不影响浏览器全局命名空间）
  window.__AIJC_SEARCH_DEBUG__ = {
    computeMetrics: computeMetrics,
    normalizePlans: normalizePlans,
    DATA_CONFIG: DATA_CONFIG
  };
})();
