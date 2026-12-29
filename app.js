/* ==========================================================================
   AI价差 — 纯静态单页应用主逻辑（完全由 data.json 驱动）
   ========================================================================== */

(function () {
  'use strict';

  const STORAGE_KEYS = {
    theme: 'aijiacha-theme',
    showCny: 'aijiacha-show-cny',
    demoSub: 'aijiacha-demo-sub'
  };

  // 与根目录 data.json 保持一致的只读兜底快照：仅当用户通过 file:// 直接双击打开且浏览器拦截 fetch 时启用
  const FALLBACK_DATA = {
    meta: {
      siteName: 'AI价差',
      siteSubtitle: '海外 AI 会员官方比价站',
      tagline: '聚合海外 AI 会员官方价格、网页版 vs 苹果内购价差、官方优惠与额度重置动态',
      lastUpdated: '2026-12-29',
      usdToCnyRate: 7.25,
      officialOnlyNotice: '仅收录官方直购与正规应用商店价格，不出现代充、成品号、共享号、卡密。'
    },
    categories: [
      { id: 'all', label: '全部' },
      { id: 'ChatGPT', label: 'ChatGPT' },
      { id: 'Claude', label: 'Claude' },
      { id: 'Gemini', label: 'Gemini' },
      { id: 'Grok', label: 'Grok' },
      { id: 'Cursor', label: 'Cursor' },
      { id: 'Perplexity', label: 'Perplexity' },
      { id: 'Copilot', label: 'Copilot' },
      { id: 'Kimi', label: 'Kimi' }
    ],
    monetization: {
      musePromo: {
        enabled: true,
        badge: '官方邀请福利 · 站长推荐',
        title: 'Muse 邀请码 6PB1R2',
        code: '6PB1R2',
        rule: '加入 48 小时内在设置里兑换',
        description: '复制专属邀请码 6PB1R2，注册并加入 Muse 后 48 小时内前往「设置」页兑换，即可激活官方新成员邀请权益。',
        ctaText: '前往 Muse 官网（推广位占位）',
        url: 'https://example.com/partner/muse?invite=6PB1R2',
        isPlaceholderUrl: true
      },
      partnerSlots: [
        {
          id: 'partner-muse',
          badge: '已配置推荐',
          title: 'Muse 专属邀请码：6PB1R2',
          description: '加入 48 小时内在设置里兑换，一键复制直达设置页激活。',
          ctaText: '复制 6PB1R2',
          action: 'copy',
          copyValue: '6PB1R2',
          url: 'https://example.com/partner/muse?invite=6PB1R2'
        },
        {
          id: 'partner-official-tools',
          badge: '推广链接位占位',
          title: '正规海外订阅支付 / 云服务返佣位',
          description: '预留给合规银行外币卡、官方云平台或开发者工具 Affiliate 链接（严禁代充、黑卡与成品号）。',
          ctaText: '配置推广链接',
          action: 'link',
          url: 'https://example.com/partner/slot-payment-tools'
        },
        {
          id: 'partner-brand-collab',
          badge: '推广链接位占位',
          title: 'AI 厂商官方首发优惠 / 教育通道合作位',
          description: '预留给官方限时活动页、学生认证福利或年度订阅专属合作直链，可在 data.json 中一键替换。',
          ctaText: '查看合作说明',
          action: 'link',
          url: 'https://example.com/partner/slot-official-promo'
        }
      ]
    },
    quotaUpdates: [
      {
        id: 'quota-antigravity-gemini',
        type: 'reset',
        typeLabel: '额度重置',
        service: 'Antigravity / Gemini',
        category: 'Gemini',
        status: 'active',
        statusLabel: '已生效',
        title: 'Antigravity Gemini 额度重置',
        summary: 'Antigravity 内的 Gemini 模型配额已完成新一轮刷新重置，历史已用额度清零并恢复满额可用，适合集中处理复杂工程与长上下文任务。',
        effectiveWindow: '2026-12-28 起新一轮周期生效',
        sourceName: 'Google Antigravity 官方页面',
        sourceUrl: 'https://antigravity.google/',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'quota-claude-holiday-double',
        type: 'double',
        typeLabel: '用量翻倍',
        service: 'Claude',
        category: 'Claude',
        status: 'active',
        statusLabel: '翻倍进行中',
        title: 'Claude 假期用量翻倍',
        summary: 'Anthropic 年末假期期间为官方个人付费订阅（Pro / Max）开放限时用量翻倍，网页端、桌面端与 Claude Code 均同步受益。',
        effectiveWindow: '假期窗口截至 2027-01-02 23:59 (UTC+8)',
        sourceName: 'Anthropic 官方动态',
        sourceUrl: 'https://www.anthropic.com/news',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'quota-codex-holiday-reset',
        type: 'boost',
        typeLabel: '假期重置',
        service: 'OpenAI Codex',
        category: 'ChatGPT',
        status: 'active',
        statusLabel: '重置加量中',
        title: 'Codex 假期重置',
        summary: 'OpenAI 在年末假期面向 ChatGPT Plus 与 Pro 官方订阅用户触发 Codex 额度重置，清零周期已耗配额并补充临时任务窗口。',
        effectiveWindow: '2026-12-26 至 2027-01-03 假期窗口',
        sourceName: 'OpenAI 官方发布页',
        sourceUrl: 'https://openai.com/news/',
        verifiedAt: '2026-12-29'
      }
    ],
    deals: [
      {
        id: 'deal-claude-pro-annual',
        service: 'Claude',
        category: 'Claude',
        badge: '官方年付立省 17%',
        title: 'Claude Pro 官网年付折合 $17/月',
        description: '通过 claude.ai 官网选择年付方案，总价 $200/年（折合约 $17/月），相比月付 $20/月 全年立省 $40，避免 App Store 溢价与续费管理限制。',
        originalPrice: '$240/年',
        dealPrice: '$200/年',
        channel: 'Anthropic 官网直购',
        expiresAt: '2027-01-05T23:59:59+08:00',
        sourceName: 'Claude 官网价格页',
        sourceUrl: 'https://claude.ai/pricing',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'deal-cursor-pro-annual',
        service: 'Cursor',
        category: 'Cursor',
        badge: '年付省 20%',
        title: 'Cursor Pro 官方年付直降 $48/年',
        description: '在 Cursor 官网切换至年付计费，实付 $192/年（折合 $16/月），较按月订阅 $20/月 节省整整 20%，支持开发团队与个人合规开票。',
        originalPrice: '$240/年',
        dealPrice: '$192/年',
        channel: 'Cursor 官网直购',
        expiresAt: '2027-01-08T23:59:59+08:00',
        sourceName: 'Cursor 官网价格页',
        sourceUrl: 'https://cursor.com/pricing',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'deal-google-ai-pro-annual',
        service: 'Gemini',
        category: 'Gemini',
        badge: '年付省 $39.89',
        title: 'Google AI Pro 官方年付 $199.99/年',
        description: '通过 Google One 官网订购 Google AI Pro 年付档，折合 $16.67/月，打包高阶 Gemini 额度与大容量云端存储，适合长期重度 Google 生态用户。',
        originalPrice: '$239.88/年',
        dealPrice: '$199.99/年',
        channel: 'Google One 官网',
        expiresAt: '2027-01-12T23:59:59+08:00',
        sourceName: 'Google One AI 方案页',
        sourceUrl: 'https://one.google.com/about/google-ai-plans/',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'deal-kimi-plus-annual',
        service: 'Kimi',
        category: 'Kimi',
        badge: '年付省 21% + 避苹果税',
        title: 'Kimi Plus 国际版官网年付 $180/年',
        description: '网页端年付折合 $15/月，相比月付 $19 省 $48/年；相比 iOS App Store 月付 $21.99 全年最多可省 $83.88。',
        originalPrice: '$228/年',
        dealPrice: '$180/年',
        channel: 'Kimi 官网直购',
        expiresAt: '2027-01-15T23:59:59+08:00',
        sourceName: 'Kimi 官网会员页',
        sourceUrl: 'https://www.kimi.com/',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      }
    ],
    plans: [
      {
        id: 'google-ai-plus',
        service: 'Google Gemini',
        category: 'Gemini',
        planName: 'Google AI Plus',
        tierTag: '轻享入门',
        webMonthlyUsd: 4.99,
        appleMonthlyUsd: 4.99,
        annualTotalUsd: null,
        annualMonthlyDisplay: null,
        annualNote: '官方以按月订阅为主，暂无固定年付折扣',
        channelNote: '美区网页端与 App Store 同价；非美区建议优先核对 Google One 网页原价。',
        highlights: ['Gemini 2 倍进阶额度', '含 Google One 云存储', '低门槛官方主力入门档'],
        sourceName: 'Google One 官方价格页',
        sourceUrl: 'https://one.google.com/about/google-ai-plans/',
        affiliateUrl: '',
        verifiedAt: '2026-12-28'
      },
      {
        id: 'x-premium-grok',
        service: 'xAI / X',
        category: 'Grok',
        planName: 'X Premium（含 Grok）',
        tierTag: '苹果税显著',
        webMonthlyUsd: 8,
        appleMonthlyUsd: 11,
        annualTotalUsd: 84,
        annualMonthlyDisplay: 7,
        annualNote: '官网年付 $84/年（折合 $7/月），年省 $12',
        channelNote: '苹果 App Store 内购叠加约 37.5% 渠道溢价，网页直购立省 $3/月。',
        highlights: ['含 Grok 基础高配额访问', 'X 平台认证与长文功能', '网页端比苹果内购便宜 37.5%'],
        sourceName: 'X 官方订阅定价',
        sourceUrl: 'https://help.x.com/en/using-x/x-premium',
        affiliateUrl: '',
        verifiedAt: '2026-12-28'
      },
      {
        id: 'github-copilot-pro',
        service: 'GitHub Copilot',
        category: 'Copilot',
        planName: 'GitHub Copilot Pro',
        tierTag: '编程高性价比',
        webMonthlyUsd: 10,
        appleMonthlyUsd: null,
        annualTotalUsd: 100,
        annualMonthlyDisplay: 8.33,
        annualNote: '官网年付 $100/年（折合 $8.33/月），年省 $20',
        channelNote: '开发工具类订阅仅通过 GitHub 官网结算，无苹果 App Store 内购抽成。',
        highlights: ['无限代码补全与编辑建议', '含 1,500 月度 AI Credits', '认证学生可通过 GitHub Education 免费用'],
        sourceName: 'GitHub Copilot 官网定价',
        sourceUrl: 'https://github.com/features/copilot/plans',
        affiliateUrl: '',
        verifiedAt: '2026-12-28'
      },
      {
        id: 'kimi-plus-global',
        service: 'Kimi (Moonshot AI)',
        category: 'Kimi',
        planName: 'Kimi Plus（国际版）',
        tierTag: '网页更省',
        webMonthlyUsd: 19,
        appleMonthlyUsd: 21.99,
        annualTotalUsd: 180,
        annualMonthlyDisplay: 15,
        annualNote: '官网年付 $180/年（折合 $15/月），年省 $48',
        channelNote: '网页直购避开约 15.7% 苹果内购溢价；中国大陆官网另提供 ¥99/月（年付 ¥948）方案。',
        highlights: ['含 Kimi Code 与 Agent Swarm', '网页年付省幅高达 21.1%', '国内版官网支持人民币正规支付'],
        sourceName: 'Kimi 官网会员说明',
        sourceUrl: 'https://www.kimi.com/',
        affiliateUrl: '',
        verifiedAt: '2026-12-28'
      },
      {
        id: 'google-ai-pro',
        service: 'Google Gemini',
        category: 'Gemini',
        planName: 'Google AI Pro',
        tierTag: '全能主力',
        webMonthlyUsd: 19.99,
        appleMonthlyUsd: 19.99,
        annualTotalUsd: 199.99,
        annualMonthlyDisplay: 16.67,
        annualNote: '官网年付 $199.99/年（折合 $16.67/月），年省 $39.89',
        channelNote: '美区网页与 App Store 月付同价，选择 Google One 官网年付可享约 16.6% 折扣。',
        highlights: ['高阶 Gemini 旗舰模型配额', '含大容量 Google One 云存储', '深度集成 Gmail / Docs / NotebookLM'],
        sourceName: 'Google One 官方价格页',
        sourceUrl: 'https://one.google.com/about/google-ai-plans/',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'chatgpt-plus',
        service: 'OpenAI',
        category: 'ChatGPT',
        planName: 'ChatGPT Plus',
        tierTag: '大众首选',
        webMonthlyUsd: 20,
        appleMonthlyUsd: 19.99,
        annualTotalUsd: null,
        annualMonthlyDisplay: null,
        annualNote: 'OpenAI 官网个人 Plus 暂未提供常规年付折扣',
        channelNote: '美区官网 $20（不含部分地区税）与美区 iOS $19.99 基本同价；非美区苹果内购常存在汇率溢价。',
        highlights: ['旗舰推理与多模态对话模型', '含 Codex 编程与实时语音模式', '支持网页、桌面端与移动端同步'],
        sourceName: 'OpenAI ChatGPT 官网定价',
        sourceUrl: 'https://openai.com/chatgpt/pricing/',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'claude-pro',
        service: 'Anthropic',
        category: 'Claude',
        planName: 'Claude Pro',
        tierTag: '年付推荐',
        webMonthlyUsd: 20,
        appleMonthlyUsd: 20,
        annualTotalUsd: 200,
        annualMonthlyDisplay: 17,
        annualNote: '官网年付 $200/年（折合约 $17/月），年省 $40',
        channelNote: '美区月付同价，但官网直购可享 $17/月 年付优惠且续费管理更灵活。',
        highlights: ['旗舰 Claude 模型与长文本分析', '支持 Claude Code 与 Projects', '假期享官方限时用量翻倍'],
        sourceName: 'Anthropic Claude 官网定价',
        sourceUrl: 'https://claude.ai/pricing',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'cursor-pro',
        service: 'Cursor',
        category: 'Cursor',
        planName: 'Cursor Pro',
        tierTag: 'AI IDE 主力',
        webMonthlyUsd: 20,
        appleMonthlyUsd: null,
        annualTotalUsd: 192,
        annualMonthlyDisplay: 16,
        annualNote: '官网年付 $192/年（折合 $16/月），年省 $48',
        channelNote: '桌面端 IDE 订阅仅限官网购买，年付比月付立省 20%。',
        highlights: ['Tab 自动补全与 Agent 编程工作流', '支持主流前沿编程模型切换', '官网年付折合 $16/月 性价比突出'],
        sourceName: 'Cursor 官网价格页',
        sourceUrl: 'https://cursor.com/pricing',
        affiliateUrl: '',
        verifiedAt: '2026-12-28'
      },
      {
        id: 'perplexity-pro',
        service: 'Perplexity',
        category: 'Perplexity',
        planName: 'Perplexity Pro',
        tierTag: 'AI 搜索主力',
        webMonthlyUsd: 20,
        appleMonthlyUsd: 20,
        annualTotalUsd: 200,
        annualMonthlyDisplay: 16.67,
        annualNote: '官网年付 $200/年（折合 $16.67/月），年省 $40',
        channelNote: '美区基础价一致；网页端更方便叠加官方合作优惠码及管理账单。',
        highlights: ['深度研究模式与实时联网引用', '可切换多款主流推理与搜索模型', '含文件解析与专业报告生成'],
        sourceName: 'Perplexity 官网定价',
        sourceUrl: 'https://www.perplexity.ai/pro',
        affiliateUrl: '',
        verifiedAt: '2026-12-28'
      },
      {
        id: 'grok-premium',
        service: 'xAI',
        category: 'Grok',
        planName: 'Grok Premium (SuperGrok)',
        tierTag: '进阶算力',
        webMonthlyUsd: 30,
        appleMonthlyUsd: 30,
        annualTotalUsd: 300,
        annualMonthlyDisplay: 25,
        annualNote: '官网年付 $300/年（折合 $25/月），年省 $60',
        channelNote: '美区官网与 iOS App Store 基础月价均为 $30；非美区 App Store 常见汇率溢价，推荐官网订阅。',
        highlights: ['高配额 Grok 旗舰模型与深度搜索', '更快响应速度与实时热点检索', '官网年付相当于免费送 2 个月'],
        sourceName: 'Grok 官网订阅页',
        sourceUrl: 'https://grok.com/',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'github-copilot-pro-plus',
        service: 'GitHub Copilot',
        category: 'Copilot',
        planName: 'GitHub Copilot Pro+',
        tierTag: '重度开发',
        webMonthlyUsd: 39,
        appleMonthlyUsd: null,
        annualTotalUsd: 390,
        annualMonthlyDisplay: 32.5,
        annualNote: '按年付基准 $390/年（折合 $32.50/月），年省 $78',
        channelNote: '仅限 GitHub 官网账单订阅，无苹果内购通道。',
        highlights: ['7,000 月度 AI Credits 高额度', '解锁全系高阶代码与 Agent 模型', '适合全职高频工程开发团队'],
        sourceName: 'GitHub Copilot 官网定价',
        sourceUrl: 'https://github.com/features/copilot/plans',
        affiliateUrl: '',
        verifiedAt: '2026-12-28'
      },
      {
        id: 'kimi-pro-global',
        service: 'Kimi (Moonshot AI)',
        category: 'Kimi',
        planName: 'Kimi Pro（国际版）',
        tierTag: '网页更省',
        webMonthlyUsd: 39,
        appleMonthlyUsd: 44.99,
        annualTotalUsd: 372,
        annualMonthlyDisplay: 31,
        annualNote: '官网年付 $372/年（折合 $31/月），年省 $96',
        channelNote: '苹果 App Store 溢价约 15.4%，网页直购每月立省 $5.99；国内官网版为 ¥199/月。',
        highlights: ['更高月度额度池与 Goal Mode', '适合超长文档与多步 Agent 任务', '官网年付折合 $31/月 省 20.5%'],
        sourceName: 'Kimi 官网会员说明',
        sourceUrl: 'https://www.kimi.com/',
        affiliateUrl: '',
        verifiedAt: '2026-12-28'
      },
      {
        id: 'claude-max-5x',
        service: 'Anthropic',
        category: 'Claude',
        planName: 'Claude Max（5x）',
        tierTag: '苹果税 25%',
        webMonthlyUsd: 100,
        appleMonthlyUsd: 124.99,
        annualTotalUsd: null,
        annualMonthlyDisplay: null,
        annualNote: '高阶 Max 档目前仅按月计费，暂无年付折扣',
        channelNote: '苹果 App Store 内购贵 $24.99/月（+25.0% 苹果税），网页直购全年可少花近 $300！',
        highlights: ['Pro 套餐 5 倍用量额度上限', '高峰期优先访问新特性与模型', '强烈建议通过 claude.ai 网页订阅'],
        sourceName: 'Anthropic Claude Max 官方定价',
        sourceUrl: 'https://claude.ai/pricing',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'chatgpt-pro',
        service: 'OpenAI',
        category: 'ChatGPT',
        planName: 'ChatGPT Pro',
        tierTag: '旗舰不限量级',
        webMonthlyUsd: 200,
        appleMonthlyUsd: 200,
        annualTotalUsd: null,
        annualMonthlyDisplay: null,
        annualNote: '高阶 Pro 档仅按月计费，暂无官方年付折扣',
        channelNote: '美区网页与 iOS 同价 $200/月；大额月费建议官网直付以减少非美区换汇差价。',
        highlights: ['面向科研与重度工程的超高额度', '优先体验深度推理与 Codex 高阶算力', '更长上下文与并发任务能力'],
        sourceName: 'OpenAI ChatGPT 官网定价',
        sourceUrl: 'https://openai.com/chatgpt/pricing/',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'claude-max-20x',
        service: 'Anthropic',
        category: 'Claude',
        planName: 'Claude Max（20x）',
        tierTag: '苹果税 25%',
        webMonthlyUsd: 200,
        appleMonthlyUsd: 249.99,
        annualTotalUsd: null,
        annualMonthlyDisplay: null,
        annualNote: '高阶 Max 档目前仅按月计费，暂无年付折扣',
        channelNote: '苹果 App Store 内购贵 $49.99/月（+25.0% 苹果税），网页直购全年可省近 $600！',
        highlights: ['Pro 套餐 20 倍重度工作流额度', '重度 Claude Code 工程师主力档', '避开苹果抽成可省 $49.99/月'],
        sourceName: 'Anthropic Claude Max 官方定价',
        sourceUrl: 'https://claude.ai/pricing',
        affiliateUrl: '',
        verifiedAt: '2026-12-29'
      },
      {
        id: 'cursor-ultra',
        service: 'Cursor',
        category: 'Cursor',
        planName: 'Cursor Ultra',
        tierTag: '旗舰编程',
        webMonthlyUsd: 200,
        appleMonthlyUsd: null,
        annualTotalUsd: 2000,
        annualMonthlyDisplay: 166.67,
        annualNote: '官网年付 $2,000/年（折合 $166.67/月），年省 $400',
        channelNote: '仅限 Cursor 官网直购，选择年付方案全年立省 $400（相当于 2 个月免费）。',
        highlights: ['面向重度后台 Agent 与全天候代码生成', '最高优先级访问新模型与实验功能', '官网年付省幅达 $400/年'],
        sourceName: 'Cursor 官网价格页',
        sourceUrl: 'https://cursor.com/pricing',
        affiliateUrl: '',
        verifiedAt: '2026-12-28'
      }
    ]
  };

  const state = {
    data: null,
    selectedCategory: 'all',
    searchQuery: '',
    sortBy: 'price-asc',
    spreadOnly: false,
    showCny: false,
    countdownTimerId: null,
    toastTimerId: null
  };

  /* -------------------- 工具函数 -------------------- */

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '#';
    const trimmed = url.trim();
    if (/^(https?:\/\/|\/|\.\/|#)/i.test(trimmed)) {
      return trimmed;
    }
    return '#';
  }

  function formatUsd(amount) {
    const num = Number(amount);
    if (!Number.isFinite(num)) return '--';
    const isInt = Math.abs(num - Math.round(num)) < 0.001;
    return (
      '$' +
      num.toLocaleString('en-US', {
        minimumFractionDigits: isInt ? 0 : 2,
        maximumFractionDigits: isInt ? 0 : 2
      })
    );
  }

  function formatCnyApprox(usd, rate) {
    const num = Number(usd);
    const fx = Number(rate) || 7.25;
    if (!Number.isFinite(num)) return '';
    const cny = Math.round(num * fx);
    return '≈ ¥' + cny.toLocaleString('zh-CN');
  }

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(state.toastTimerId);
    state.toastTimerId = setTimeout(function () {
      toast.hidden = true;
    }, 2800);
  }

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (e) {
        // 回退至 textarea 方案
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) {
      return false;
    }
  }

  /* -------------------- 套餐价差与年付指标计算 -------------------- */

  function computePlanMetrics(plan) {
    const web = Number(plan.webMonthlyUsd);
    const hasApple = plan.appleMonthlyUsd !== null && plan.appleMonthlyUsd !== undefined && plan.appleMonthlyUsd !== '';
    const apple = hasApple ? Number(plan.appleMonthlyUsd) : null;

    let spreadPct = 0;
    let hasApplePremium = false;
    let spreadBadgeText = '仅网页版';
    let spreadBadgeTone = 'neutral';
    let cheaperChannelText = '官方网页直购（无苹果抽成）';
    let cheaperChannelHighlight = false;
    let webIsWinner = false;
    let appleIsHigher = false;
    let appleIsWinner = false;

    if (hasApple && Number.isFinite(apple)) {
      const diff = apple - web;
      spreadPct = web > 0 ? (diff / web) * 100 : 0;

      if (diff > 0.05) {
        hasApplePremium = true;
        spreadBadgeText = '苹果贵 +' + spreadPct.toFixed(1) + '%';
        spreadBadgeTone = 'rose';
        cheaperChannelText = '网页版更省（月省 ' + formatUsd(diff) + ' / 年省 ' + formatUsd(diff * 12) + '）';
        cheaperChannelHighlight = true;
        webIsWinner = true;
        appleIsHigher = true;
      } else if (diff < -0.05) {
        spreadBadgeText = '苹果便宜 ' + Math.abs(spreadPct).toFixed(1) + '%';
        spreadBadgeTone = 'emerald';
        cheaperChannelText = '苹果 App 更省（月省 ' + formatUsd(Math.abs(diff)) + '）';
        cheaperChannelHighlight = true;
        appleIsWinner = true;
      } else if (Math.abs(diff) < 0.001) {
        spreadBadgeText = '价差 0%';
        spreadBadgeTone = 'neutral';
        cheaperChannelText = '网页与苹果同价（建议网页直购）';
      } else {
        spreadBadgeText = '基本同价 (' + (spreadPct > 0 ? '+' : '') + spreadPct.toFixed(2) + '%)';
        spreadBadgeTone = 'neutral';
        cheaperChannelText = '美区基本同价（差 ' + formatUsd(Math.abs(diff)) + '，非美区网页常更低）';
      }
    }

    const hasAnnual = plan.annualTotalUsd !== null && plan.annualTotalUsd !== undefined && plan.annualTotalUsd !== '';
    let annualSaveUsd = 0;
    let annualSavePct = 0;
    let annualSummaryText = '暂无年付折扣（按月订阅）';

    if (hasAnnual) {
      const annualTotal = Number(plan.annualTotalUsd);
      const twelveMonthCost = web * 12;
      annualSaveUsd = Math.max(0, twelveMonthCost - annualTotal);
      annualSavePct = twelveMonthCost > 0 ? (annualSaveUsd / twelveMonthCost) * 100 : 0;
      const monthlyEquiv =
        plan.annualMonthlyDisplay !== null && plan.annualMonthlyDisplay !== undefined
          ? Number(plan.annualMonthlyDisplay)
          : annualTotal / 12;
      annualSummaryText =
        '年付 ' +
        formatUsd(annualTotal) +
        '（折合 ' +
        formatUsd(monthlyEquiv) +
        '/月）· 省 ' +
        formatUsd(annualSaveUsd) +
        ' (' +
        annualSavePct.toFixed(1) +
        '%)';
    }

    return {
      web: web,
      apple: apple,
      hasApple: hasApple,
      spreadPct: spreadPct,
      hasApplePremium: hasApplePremium,
      spreadBadgeText: spreadBadgeText,
      spreadBadgeTone: spreadBadgeTone,
      cheaperChannelText: cheaperChannelText,
      cheaperChannelHighlight: cheaperChannelHighlight,
      webIsWinner: webIsWinner,
      appleIsHigher: appleIsHigher,
      appleIsWinner: appleIsWinner,
      hasAnnual: hasAnnual,
      annualSaveUsd: annualSaveUsd,
      annualSavePct: annualSavePct,
      annualSummaryText: annualSummaryText
    };
  }

  /* -------------------- 渲染模块 -------------------- */

  function renderMetaAndStats(data) {
    const meta = data.meta || {};
    const plans = Array.isArray(data.plans) ? data.plans : [];
    const deals = Array.isArray(data.deals) ? data.deals : [];
    const quotas = Array.isArray(data.quotaUpdates) ? data.quotaUpdates : [];

    const officialNoticeEl = document.getElementById('official-only-notice');
    if (officialNoticeEl && meta.officialOnlyNotice) {
      officialNoticeEl.textContent = meta.officialOnlyNotice;
    }

    const updatedText = meta.lastUpdated || '--';
    const metaUpdatedEl = document.getElementById('meta-last-updated');
    const footerUpdatedEl = document.getElementById('footer-last-updated');
    if (metaUpdatedEl) metaUpdatedEl.textContent = updatedText;
    if (footerUpdatedEl) footerUpdatedEl.textContent = updatedText;

    const uniqueServices = new Set(plans.map(function (p) { return p.category || p.service; }));
    const now = Date.now();
    const activeDealsCount = deals.filter(function (d) {
      if (!d.expiresAt) return true;
      const t = Date.parse(d.expiresAt);
      return Number.isNaN(t) ? true : t > now;
    }).length;
    const activeQuotasCount = quotas.filter(function (q) {
      return q.status !== 'ended';
    }).length;

    const statPlans = document.getElementById('stat-total-plans');
    const statServices = document.getElementById('stat-total-services');
    const statDeals = document.getElementById('stat-total-deals');
    const statQuotas = document.getElementById('stat-total-quotas');

    if (statPlans) statPlans.textContent = String(plans.length);
    if (statServices) statServices.textContent = String(uniqueServices.size);
    if (statDeals) statDeals.textContent = String(activeDealsCount);
    if (statQuotas) statQuotas.textContent = String(activeQuotasCount);

    const quotaPill = document.getElementById('quota-count-pill');
    const dealsPill = document.getElementById('deals-count-pill');
    if (quotaPill) quotaPill.textContent = activeQuotasCount + ' 条生效中';
    if (dealsPill) dealsPill.textContent = activeDealsCount + ' 项进行中';
  }

  function renderMusePromo(data) {
    const container = document.getElementById('muse-promo-slot');
    const promo = data.monetization && data.monetization.musePromo;
    if (!container || !promo || promo.enabled === false) {
      if (container) container.hidden = true;
      return;
    }

    container.hidden = false;
    const code = escapeHtml(promo.code || '6PB1R2');
    const url = safeUrl(promo.url);

    container.innerHTML =
      '<div class="muse-banner__content">' +
      '  <div class="muse-banner__badges">' +
      '    <span class="pill pill--brand">' + escapeHtml(promo.badge || '官方合作福利') + '</span>' +
      '    <span class="pill pill--amber">' + escapeHtml(promo.rule || '加入 48 小时内在设置里兑换') + '</span>' +
      '  </div>' +
      '  <div class="muse-banner__headline">' +
      '    <h2 class="muse-banner__title">Muse 邀请码</h2>' +
      '    <button type="button" class="code-chip" data-copy-code="' + code + '" title="点击复制邀请码 ' + code + '">' +
      '      <span class="code-chip__val">' + code + '</span>' +
      '      <span class="code-chip__hint">点此复制</span>' +
      '    </button>' +
      '  </div>' +
      '  <p class="muse-banner__desc">' + escapeHtml(promo.description || '') + '</p>' +
      '</div>' +
      '<div class="muse-banner__actions">' +
      '  <button type="button" class="btn btn--primary" data-copy-code="' + code + '">复制邀请码 ' + code + '</button>' +
      '  <a href="' + escapeHtml(url) + '" target="_blank" rel="sponsored noopener noreferrer" class="btn btn--outline">' +
      escapeHtml(promo.ctaText || '前往 Muse 官网') + ' ↗</a>' +
      '</div>';
  }

  function renderQuotaUpdates(data) {
    const grid = document.getElementById('quota-grid');
    if (!grid) return;
    const list = Array.isArray(data.quotaUpdates) ? data.quotaUpdates : [];

    const typeToneMap = {
      reset: 'pill--cyan',
      double: 'pill--violet',
      boost: 'pill--emerald'
    };

    grid.innerHTML = list
      .map(function (item) {
        const pillClass = typeToneMap[item.type] || 'pill--brand';
        const srcUrl = safeUrl(item.sourceUrl);
        return (
          '<article class="quota-card">' +
          '  <div class="quota-card__top">' +
          '    <span class="pill ' + pillClass + '">' + escapeHtml(item.typeLabel || '额度动态') + '</span>' +
          '    <span class="quota-card__status">' + escapeHtml(item.statusLabel || '生效中') + '</span>' +
          '  </div>' +
          '  <div class="quota-card__service">' + escapeHtml(item.service || '') + '</div>' +
          '  <h3 class="quota-card__title">' + escapeHtml(item.title || '') + '</h3>' +
          '  <p class="quota-card__summary">' + escapeHtml(item.summary || '') + '</p>' +
          '  <div class="quota-card__window">' +
          '    <span aria-hidden="true">🕒</span>' +
          '    <span>' + escapeHtml(item.effectiveWindow || '') + '</span>' +
          '  </div>' +
          '  <div class="card-source-row">' +
          '    <a href="' + escapeHtml(srcUrl) + '" target="_blank" rel="noopener noreferrer" class="source-link">' +
          '      来源：' + escapeHtml(item.sourceName || '官方公告') + ' ↗' +
          '    </a>' +
          '    <span class="tabular">核验 ' + escapeHtml(item.verifiedAt || '') + '</span>' +
          '  </div>' +
          '</article>'
        );
      })
      .join('');
  }

  function formatCountdown(expiresAtIso) {
    const target = Date.parse(expiresAtIso);
    if (Number.isNaN(target)) {
      return { text: '限时进行中', expired: false };
    }
    const diffMs = target - Date.now();
    if (diffMs <= 0) {
      return { text: '优惠已截止', expired: true };
    }
    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    const hms = pad2(hours) + ':' + pad2(mins) + ':' + pad2(secs);
    return {
      text: days > 0 ? '距截止 ' + days + '天 ' + hms : '距截止 ' + hms,
      expired: false
    };
  }

  function renderDeals(data) {
    const grid = document.getElementById('deals-grid');
    if (!grid) return;
    const list = Array.isArray(data.deals) ? data.deals : [];

    grid.innerHTML = list
      .map(function (deal) {
        const cd = formatCountdown(deal.expiresAt);
        const ctaUrl = safeUrl(deal.affiliateUrl || deal.sourceUrl);
        const relAttr = deal.affiliateUrl ? 'sponsored noopener noreferrer' : 'noopener noreferrer';
        return (
          '<article class="deal-card">' +
          '  <div class="deal-card__top">' +
          '    <div class="deal-card__badges">' +
          '      <span class="pill pill--neutral">' + escapeHtml(deal.service || '') + '</span>' +
          '      <span class="pill pill--emerald">' + escapeHtml(deal.badge || '官方优惠') + '</span>' +
          '    </div>' +
          '    <span class="countdown-badge tabular' + (cd.expired ? ' countdown-badge--expired' : '') + '" data-expires-at="' + escapeHtml(deal.expiresAt || '') + '">' +
          escapeHtml(cd.text) +
          '    </span>' +
          '  </div>' +
          '  <h3 class="deal-card__title">' + escapeHtml(deal.title || '') + '</h3>' +
          '  <p class="deal-card__desc">' + escapeHtml(deal.description || '') + '</p>' +
          '  <div class="deal-card__price-row">' +
          '    <div class="deal-prices tabular">' +
          '      <span class="deal-prices__now">' + escapeHtml(deal.dealPrice || '') + '</span>' +
          '      <span class="deal-prices__orig">' + escapeHtml(deal.originalPrice || '') + '</span>' +
          '    </div>' +
          '    <span class="deal-channel">' + escapeHtml(deal.channel || '官网直购') + '</span>' +
          '  </div>' +
          '  <div class="deal-card__footer">' +
          '    <div class="plan-card__source-wrap">' +
          '      <a href="' + escapeHtml(safeUrl(deal.sourceUrl)) + '" target="_blank" rel="noopener noreferrer" class="source-link">' +
          '        来源：' + escapeHtml(deal.sourceName || '官方页面') + ' ↗' +
          '      </a>' +
          '      <span class="tabular">核验 ' + escapeHtml(deal.verifiedAt || '') + '</span>' +
          '    </div>' +
          '    <a href="' + escapeHtml(ctaUrl) + '" target="_blank" rel="' + relAttr + '" class="btn btn--sm btn--outline">' +
          '      直达官方 ↗' +
          '    </a>' +
          '  </div>' +
          '</article>'
        );
      })
      .join('');

    startCountdownTicker();
  }

  function startCountdownTicker() {
    if (state.countdownTimerId) {
      clearInterval(state.countdownTimerId);
    }
    state.countdownTimerId = setInterval(function () {
      const nodes = document.querySelectorAll('[data-expires-at]');
      if (!nodes.length) return;
      let activeCount = 0;
      nodes.forEach(function (node) {
        const cd = formatCountdown(node.getAttribute('data-expires-at'));
        node.textContent = cd.text;
        node.classList.toggle('countdown-badge--expired', cd.expired);
        if (!cd.expired) activeCount += 1;
      });
      const statDeals = document.getElementById('stat-total-deals');
      const dealsPill = document.getElementById('deals-count-pill');
      if (statDeals) statDeals.textContent = String(activeCount);
      if (dealsPill) dealsPill.textContent = activeCount + ' 项进行中';
    }, 1000);
  }

  function renderCategoryTabs(data) {
    const tabsEl = document.getElementById('category-tabs');
    if (!tabsEl) return;
    const plans = Array.isArray(data.plans) ? data.plans : [];
    const categories = Array.isArray(data.categories) ? data.categories : [{ id: 'all', label: '全部' }];

    const counts = { all: plans.length };
    plans.forEach(function (p) {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });

    tabsEl.innerHTML = categories
      .map(function (cat) {
        const isSelected = state.selectedCategory === cat.id;
        const count = counts[cat.id] || 0;
        return (
          '<button type="button" role="tab" class="cat-tab" data-category="' +
          escapeHtml(cat.id) +
          '" aria-selected="' +
          (isSelected ? 'true' : 'false') +
          '">' +
          '<span>' + escapeHtml(cat.label) + '</span>' +
          '<span class="cat-tab__count tabular">' + count + '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function renderPlans() {
    const data = state.data;
    if (!data) return;
    const grid = document.getElementById('plans-grid');
    const emptyEl = document.getElementById('plans-empty');
    const summaryEl = document.getElementById('results-summary');
    const resetBtn = document.getElementById('reset-filters-btn');
    if (!grid) return;

    const fxRate = (data.meta && data.meta.usdToCnyRate) || 7.25;
    const plans = Array.isArray(data.plans) ? data.plans : [];
    const query = state.searchQuery.trim().toLowerCase();

    const enriched = plans.map(function (plan) {
      return { plan: plan, metrics: computePlanMetrics(plan) };
    });

    const filtered = enriched.filter(function (entry) {
      const p = entry.plan;
      const m = entry.metrics;

      if (state.selectedCategory !== 'all' && p.category !== state.selectedCategory) {
        return false;
      }
      if (state.spreadOnly && !m.hasApplePremium) {
        return false;
      }
      if (query) {
        const haystack = [
          p.planName,
          p.service,
          p.category,
          p.tierTag,
          p.channelNote,
          p.annualNote,
          (p.highlights || []).join(' ')
        ]
          .join(' ')
          .toLowerCase();
        if (haystack.indexOf(query) === -1) {
          return false;
        }
      }
      return true;
    });

    filtered.sort(function (a, b) {
      if (state.sortBy === 'price-desc') {
        return b.metrics.web - a.metrics.web || a.plan.planName.localeCompare(b.plan.planName);
      }
      if (state.sortBy === 'spread-desc') {
        const spreadDiff = (b.metrics.hasApplePremium ? b.metrics.spreadPct : -1) - (a.metrics.hasApplePremium ? a.metrics.spreadPct : -1);
        if (Math.abs(spreadDiff) > 0.01) return spreadDiff;
        return a.metrics.web - b.metrics.web;
      }
      if (state.sortBy === 'annual-save-desc') {
        const saveDiff = b.metrics.annualSaveUsd - a.metrics.annualSaveUsd;
        if (Math.abs(saveDiff) > 0.01) return saveDiff;
        return a.metrics.web - b.metrics.web;
      }
      // 默认：月价升序
      if (a.metrics.web !== b.metrics.web) return a.metrics.web - b.metrics.web;
      return b.metrics.annualSaveUsd - a.metrics.annualSaveUsd || a.plan.planName.localeCompare(b.plan.planName);
    });

    const sortLabels = {
      'price-asc': '按月价升序',
      'price-desc': '按月价降序',
      'spread-desc': '按苹果溢价降序',
      'annual-save-desc': '按年付省最多'
    };

    const isFiltered = state.selectedCategory !== 'all' || Boolean(query) || state.spreadOnly;
    if (resetBtn) resetBtn.hidden = !isFiltered;
    if (summaryEl) {
      summaryEl.textContent =
        '当前展示 ' +
        filtered.length +
        ' / ' +
        plans.length +
        ' 个官方套餐 · ' +
        (sortLabels[state.sortBy] || '按月价升序') +
        (state.showCny ? ' · 含人民币参考（1 USD ≈ ¥' + fxRate + '）' : '');
    }

    if (!filtered.length) {
      grid.innerHTML = '';
      if (emptyEl) emptyEl.hidden = false;
      return;
    }

    if (emptyEl) emptyEl.hidden = true;

    grid.innerHTML = filtered
      .map(function (entry) {
        const p = entry.plan;
        const m = entry.metrics;
        const ctaUrl = safeUrl(p.affiliateUrl || p.sourceUrl);
        const relAttr = p.affiliateUrl ? 'sponsored noopener noreferrer' : 'noopener noreferrer';
        const ctaLabel = p.affiliateUrl ? '官方合作直达 ↗' : '官方价格页 ↗';

        const webBoxClass = 'price-box' + (m.webIsWinner ? ' price-box--winner' : '');
        const appleBoxClass =
          'price-box' +
          (m.appleIsHigher ? ' price-box--higher' : m.appleIsWinner ? ' price-box--winner' : '');

        const webCnyHtml = state.showCny
          ? '<span class="price-box__cny tabular">' + formatCnyApprox(m.web, fxRate) + '/月</span>'
          : '';

        const appleContentHtml = m.hasApple
          ? '<div class="price-box__amount tabular">' +
            '  <span class="price-box__num">' + formatUsd(m.apple) + '</span>' +
            '  <span class="price-box__unit">/月</span>' +
            '</div>' +
            (state.showCny
              ? '<span class="price-box__cny tabular">' + formatCnyApprox(m.apple, fxRate) + '/月</span>'
              : '')
          : '<div class="price-box__na">暂无 App 内购</div>' +
            '<div class="price-box__na-sub">仅官网订阅</div>';

        const highlightsHtml = (p.highlights || [])
          .map(function (item) {
            return '<li>' + escapeHtml(item) + '</li>';
          })
          .join('');

        return (
          '<article class="plan-card">' +
          '  <div class="plan-card__header">' +
          '    <div>' +
          '      <div class="plan-card__meta">' +
          '        <span class="plan-card__cat">' + escapeHtml(p.category) + '</span>' +
          (p.tierTag ? '<span class="plan-card__tier">' + escapeHtml(p.tierTag) + '</span>' : '') +
          '      </div>' +
          '      <h3 class="plan-card__name">' + escapeHtml(p.planName) + '</h3>' +
          '    </div>' +
          '    <span class="pill pill--' + m.spreadBadgeTone + ' tabular">' + escapeHtml(m.spreadBadgeText) + '</span>' +
          '  </div>' +
          '  <div class="price-compare" aria-label="网页版与苹果 App 版价格对比">' +
          '    <div class="' + webBoxClass + '">' +
          '      <div class="price-box__label">' +
          '        <span>网页版</span>' +
          (m.webIsWinner ? '<span class="price-box__win-tag">更省</span>' : '') +
          '      </div>' +
          '      <div class="price-box__amount tabular">' +
          '        <span class="price-box__num">' + formatUsd(m.web) + '</span>' +
          '        <span class="price-box__unit">/月</span>' +
          '      </div>' +
          webCnyHtml +
          '    </div>' +
          '    <div class="' + appleBoxClass + '">' +
          '      <div class="price-box__label">' +
          '        <span>苹果 App 版</span>' +
          (m.appleIsWinner ? '<span class="price-box__win-tag">更省</span>' : '') +
          '      </div>' +
          appleContentHtml +
          '    </div>' +
          '  </div>' +
          '  <div class="plan-metrics">' +
          '    <div class="metric-row">' +
          '      <span class="metric-row__key">更省渠道</span>' +
          '      <span class="metric-row__val tabular' + (m.cheaperChannelHighlight ? ' metric-row__val--save' : '') + '">' +
          escapeHtml(m.cheaperChannelText) +
          '      </span>' +
          '    </div>' +
          '    <div class="metric-row">' +
          '      <span class="metric-row__key">年付省多少</span>' +
          '      <span class="metric-row__val tabular' + (m.hasAnnual ? ' metric-row__val--save' : ' metric-row__val--muted') + '">' +
          escapeHtml(m.annualSummaryText) +
          '      </span>' +
          '    </div>' +
          '  </div>' +
          (p.channelNote ? '<p class="plan-card__note">' + escapeHtml(p.channelNote) + '</p>' : '') +
          (highlightsHtml ? '<ul class="plan-highlights">' + highlightsHtml + '</ul>' : '') +
          '  <div class="plan-card__footer">' +
          '    <div class="plan-card__cta-row">' +
          '      <div class="plan-card__source-wrap">' +
          '        <a href="' + escapeHtml(safeUrl(p.sourceUrl)) + '" target="_blank" rel="noopener noreferrer" class="source-link">' +
          '          来源：' + escapeHtml(p.sourceName || '官网定价页') + ' ↗' +
          '        </a>' +
          '        <span class="tabular">核验 ' + escapeHtml(p.verifiedAt || '') + '</span>' +
          '      </div>' +
          '      <a href="' + escapeHtml(ctaUrl) + '" target="_blank" rel="' + relAttr + '" class="btn btn--sm btn--outline">' +
          ctaLabel +
          '      </a>' +
          '    </div>' +
          '  </div>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderPartnerSlots(data) {
    const grid = document.getElementById('partners-grid');
    if (!grid) return;
    const slots = (data.monetization && data.monetization.partnerSlots) || [];

    grid.innerHTML = slots
      .map(function (slot, idx) {
        const isCopy = slot.action === 'copy' && slot.copyValue;
        const cardClass = 'partner-card' + (idx === 0 ? ' partner-card--featured' : '');
        const badgeTone = idx === 0 ? 'pill--brand' : 'pill--neutral';
        const actionHtml = isCopy
          ? '<button type="button" class="btn btn--sm btn--primary" data-copy-code="' +
            escapeHtml(slot.copyValue) +
            '">' +
            escapeHtml(slot.ctaText || '复制') +
            '</button>'
          : '<a href="' +
            escapeHtml(safeUrl(slot.url)) +
            '" target="_blank" rel="sponsored noopener noreferrer" class="btn btn--sm btn--outline">' +
            escapeHtml(slot.ctaText || '了解详情') +
            ' ↗</a>';

        return (
          '<article class="' + cardClass + '">' +
          '  <div><span class="pill ' + badgeTone + '">' + escapeHtml(slot.badge || '推广位占位') + '</span></div>' +
          '  <h3 class="partner-card__title">' + escapeHtml(slot.title || '') + '</h3>' +
          '  <p class="partner-card__desc">' + escapeHtml(slot.description || '') + '</p>' +
          '  <div>' + actionHtml + '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderAll(data) {
    state.data = data;
    renderMetaAndStats(data);
    renderMusePromo(data);
    renderQuotaUpdates(data);
    renderDeals(data);
    renderCategoryTabs(data);
    renderPlans();
    renderPartnerSlots(data);
  }

  /* -------------------- 主题与汇率偏好 -------------------- */

  function syncThemeUI() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const label = document.getElementById('theme-toggle-text');
    if (label) {
      label.textContent = current === 'dark' ? '深色' : '浅色';
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch (e) {
      // 忽略无痕存储异常
    }
    syncThemeUI();
  }

  function syncCurrencyUI() {
    const btn = document.getElementById('currency-toggle');
    if (!btn) return;
    btn.setAttribute('aria-pressed', state.showCny ? 'true' : 'false');
    const label = btn.querySelector('.icon-pill__label');
    if (label) {
      label.textContent = state.showCny ? 'USD + ¥' : 'USD';
    }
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

  /* -------------------- 事件绑定 -------------------- */

  function resetFilters() {
    state.selectedCategory = 'all';
    state.searchQuery = '';
    state.spreadOnly = false;
    state.sortBy = 'price-asc';

    const searchInput = document.getElementById('plan-search');
    const spreadCheck = document.getElementById('spread-only-checkbox');
    const sortSelect = document.getElementById('plan-sort');
    if (searchInput) searchInput.value = '';
    if (spreadCheck) spreadCheck.checked = false;
    if (sortSelect) sortSelect.value = 'price-asc';

    if (state.data) {
      renderCategoryTabs(state.data);
      renderPlans();
    }
  }

  function bindEvents() {
    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

    const currencyBtn = document.getElementById('currency-toggle');
    if (currencyBtn) {
      currencyBtn.addEventListener('click', function () {
        state.showCny = !state.showCny;
        try {
          localStorage.setItem(STORAGE_KEYS.showCny, state.showCny ? '1' : '0');
        } catch (e) {
          // 忽略
        }
        syncCurrencyUI();
        renderPlans();
      });
    }

    // 品类标签筛选（事件委托）
    const tabsEl = document.getElementById('category-tabs');
    if (tabsEl) {
      tabsEl.addEventListener('click', function (evt) {
        const btn = evt.target.closest('[data-category]');
        if (!btn) return;
        state.selectedCategory = btn.getAttribute('data-category') || 'all';
        renderCategoryTabs(state.data);
        renderPlans();
      });
    }

    // 搜索、仅看苹果溢价、排序
    const searchInput = document.getElementById('plan-search');
    if (searchInput) {
      searchInput.addEventListener('input', function (evt) {
        state.searchQuery = evt.target.value || '';
        renderPlans();
      });
    }

    const spreadCheck = document.getElementById('spread-only-checkbox');
    if (spreadCheck) {
      spreadCheck.addEventListener('change', function (evt) {
        state.spreadOnly = Boolean(evt.target.checked);
        renderPlans();
      });
    }

    const sortSelect = document.getElementById('plan-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', function (evt) {
        state.sortBy = evt.target.value || 'price-asc';
        renderPlans();
      });
    }

    const resetBtn = document.getElementById('reset-filters-btn');
    const emptyResetBtn = document.getElementById('empty-reset-btn');
    if (resetBtn) resetBtn.addEventListener('click', resetFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetFilters);

    // 全局复制邀请码事件委托
    document.addEventListener('click', async function (evt) {
      const target = evt.target.closest('[data-copy-code]');
      if (!target) return;
      const code = target.getAttribute('data-copy-code');
      if (!code) return;
      const ok = await copyToClipboard(code);
      if (ok) {
        showToast('已复制邀请码 ' + code + '（加入 48 小时内在设置里兑换）');
      } else {
        showToast('复制失败，请手动复制邀请码：' + code);
      }
    });

    // 订阅提醒占位表单
    const subForm = document.getElementById('subscribe-form');
    const subEmail = document.getElementById('subscribe-email');
    const subFeedback = document.getElementById('subscribe-feedback');

    try {
      const prevSub = JSON.parse(localStorage.getItem(STORAGE_KEYS.demoSub) || 'null');
      if (prevSub && prevSub.email && subFeedback) {
        subFeedback.textContent =
          '上次演示已记录邮箱 ' + prevSub.email + '（静态占位模式，未接入邮件后端；可随时重新提交测试）。';
        subFeedback.className = 'subscribe-form__note subscribe-form__note--ok';
      }
    } catch (e) {
      // 忽略
    }

    if (subForm && subEmail && subFeedback) {
      subForm.addEventListener('submit', function (evt) {
        evt.preventDefault();
        const email = subEmail.value.trim();
        const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        if (!emailOk) {
          subFeedback.textContent = '请输入有效的电子邮箱地址（例如 name@example.com）。';
          subFeedback.className = 'subscribe-form__note subscribe-form__note--err';
          subEmail.focus();
          return;
        }

        const checkedTopics = Array.from(document.querySelectorAll('input[name="topic"]:checked')).map(function (el) {
          return el.value;
        });

        try {
          localStorage.setItem(
            STORAGE_KEYS.demoSub,
            JSON.stringify({ email: email, topics: checkedTopics, savedAt: new Date().toISOString() })
          );
        } catch (e) {
          // 忽略
        }

        subFeedback.textContent =
          '已登记 ' +
          email +
          '（当前为静态前端占位演示，暂未接入邮件后端；详见 README 接入指南）。';
        subFeedback.className = 'subscribe-form__note subscribe-form__note--ok';
        subEmail.value = '';
        showToast('已记录订阅演示：' + email);
      });
    }

    // file:// 本地直开场景：支持手动载入修改后的 data.json
    const manualInput = document.getElementById('manual-json-input');
    const localBanner = document.getElementById('local-file-banner');
    const dismissBanner = document.getElementById('dismiss-local-banner');

    if (dismissBanner && localBanner) {
      dismissBanner.addEventListener('click', function () {
        localBanner.hidden = true;
      });
    }

    if (manualInput) {
      manualInput.addEventListener('change', function (evt) {
        const file = evt.target.files && evt.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function () {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            if (!Array.isArray(parsed.plans)) {
              throw new Error('缺少 plans 数组');
            }
            renderAll(parsed);
            if (localBanner) localBanner.hidden = true;
            showToast('已载入本地文件：' + file.name);
          } catch (err) {
            showToast('JSON 解析失败，请检查 data.json 格式');
          }
        };
        reader.readAsText(file, 'utf-8');
      });
    }
  }

  /* -------------------- 初始化加载 data.json -------------------- */

  async function loadData() {
    const localBanner = document.getElementById('local-file-banner');
    try {
      const res = await fetch('./data.json', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('HTTP ' + res.status);
      }
      const json = await res.json();
      if (localBanner) localBanner.hidden = true;
      renderAll(json);
    } catch (err) {
      // file:// 直接打开时浏览器会拦截 fetch('./data.json')，启用同步兜底快照并提示
      renderAll(FALLBACK_DATA);
      if (localBanner && window.location.protocol === 'file:') {
        localBanner.hidden = false;
      } else if (localBanner) {
        localBanner.hidden = false;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initPreferences();
    bindEvents();
    loadData();
  });
})();
