/* ==========================================================================
   AI价差 — history-data.json 同步离线兜底数据（仅在 file:// 直接双击打开且浏览器拦截 fetch 时使用）
   更新 history-data.json 后可用 README 中的一行命令重新生成本文件，确保离线与在线一致。
   ========================================================================== */
window.__AIJC_HISTORY_FALLBACK__ = {
  "meta": {
    "site_name": "AI价差",
    "main_site_url": "https://18513071183.github.io/ai-price-compare-site/",
    "verified_date": "2026-12-29",
    "total_plans": 26,
    "total_channel_series": 52,
    "currency_default": "USD",
    "usd_to_cny_rate": 7.25,
    "scope_note": "仅收录官方网页直购与正规美区 Apple App Store 公开订阅价格，不含任何代充、成品号、共享号或卡密。苹果内购价以美区 App Store 为基准，非美区可能因增值税与汇率矩阵存在差异；未查实独立内购价的档位明确标为「未公开」。",
    "data_source": "OpenAI / Anthropic / Google One / xAI / Cursor / Perplexity / GitHub / Moonshot AI 官方定价页及美区 App Store 公开列表，与 26 档官方套餐口径完全对齐（当前本地主站 data.json 含 16 档基础套餐，合并 data-26.json 后即 100% 覆盖全部 26 档）。",
    "update_method": "每次核验到官方真实调价或定期巡检后，向对应 plan_id + channel 的 points 数组末尾追加 { date, price, source_url, verified_at, note, is_example: false }；如部署于 GitHub Pages / Cloudflare Pages，前端自动 fetch 读取 history-data.json，双击离线预览可按 README 同步更新 fallback-data.js。",
    "example_disclaimer": "重要声明：所有标记 is_example=true 的节点均为「示例数据，非真实历史价格」，仅用于演示折线图交互与变更日志筛选逻辑，严禁作为真实历史价格引用；仅 2026-12-29 节点（is_example=false）为当日核验的官方现价。"
  },
  "plans_index": [
    {
      "plan_id": "google-ai-plus",
      "plan_name": "Google AI Plus",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "currency": "USD",
      "web_current_price": 4.99,
      "apple_current_price": 4.99,
      "apple_status": "verified",
      "source_url": "https://one.google.com/about/google-ai-plans/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "chatgpt-go",
      "plan_name": "ChatGPT Go",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "currency": "USD",
      "web_current_price": 8,
      "apple_current_price": 8,
      "apple_status": "verified",
      "source_url": "https://openai.com/chatgpt/pricing/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "grok-plus",
      "plan_name": "Grok Plus (The X Subscription)",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "currency": "USD",
      "web_current_price": 8,
      "apple_current_price": null,
      "apple_status": "unlisted",
      "source_url": "https://grok.com/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "cursor-plus",
      "plan_name": "Cursor Plus",
      "category": "Cursor",
      "service": "Cursor",
      "currency": "USD",
      "web_current_price": 8,
      "apple_current_price": null,
      "apple_status": "unlisted",
      "source_url": "https://cursor.com/pricing",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "github-copilot-pro",
      "plan_name": "GitHub Copilot Pro",
      "category": "Copilot",
      "service": "GitHub Copilot",
      "currency": "USD",
      "web_current_price": 10,
      "apple_current_price": 10,
      "apple_status": "verified",
      "source_url": "https://github.com/features/copilot/plans",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "kimi-plus-global",
      "plan_name": "Kimi Plus（国际版）",
      "category": "Kimi",
      "service": "Kimi (Moonshot AI)",
      "currency": "USD",
      "web_current_price": 19,
      "apple_current_price": 19,
      "apple_status": "verified",
      "source_url": "https://www.kimi.com/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "google-ai-pro",
      "plan_name": "Google AI Pro",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "currency": "USD",
      "web_current_price": 19.99,
      "apple_current_price": 19.99,
      "apple_status": "verified",
      "source_url": "https://one.google.com/about/google-ai-plans/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "chatgpt-plus",
      "plan_name": "ChatGPT Plus",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "currency": "USD",
      "web_current_price": 20,
      "apple_current_price": 19.99,
      "apple_status": "verified",
      "source_url": "https://openai.com/chatgpt/pricing/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "claude-pro",
      "plan_name": "Claude Pro",
      "category": "Claude",
      "service": "Claude (Anthropic)",
      "currency": "USD",
      "web_current_price": 20,
      "apple_current_price": 20,
      "apple_status": "verified",
      "source_url": "https://claude.ai/pricing",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "perplexity-pro",
      "plan_name": "Perplexity Pro",
      "category": "Perplexity",
      "service": "Perplexity",
      "currency": "USD",
      "web_current_price": 20,
      "apple_current_price": 20,
      "apple_status": "verified",
      "source_url": "https://www.perplexity.ai/pro",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "grok-premium",
      "plan_name": "Grok Premium（原 SuperGrok 档）",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "currency": "USD",
      "web_current_price": 30,
      "apple_current_price": 30,
      "apple_status": "verified",
      "source_url": "https://grok.com/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "cursor-premium",
      "plan_name": "Cursor Premium",
      "category": "Cursor",
      "service": "Cursor",
      "currency": "USD",
      "web_current_price": 30,
      "apple_current_price": 30,
      "apple_status": "verified",
      "source_url": "https://cursor.com/pricing",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "github-copilot-pro-plus",
      "plan_name": "GitHub Copilot Pro+",
      "category": "Copilot",
      "service": "GitHub Copilot",
      "currency": "USD",
      "web_current_price": 39,
      "apple_current_price": 39,
      "apple_status": "verified",
      "source_url": "https://github.com/features/copilot/plans",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "kimi-pro-global",
      "plan_name": "Kimi Pro（国际版）",
      "category": "Kimi",
      "service": "Kimi (Moonshot AI)",
      "currency": "USD",
      "web_current_price": 39,
      "apple_current_price": 39,
      "apple_status": "verified",
      "source_url": "https://www.kimi.com/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "google-ai-ultra-5x",
      "plan_name": "Google AI Ultra（5x）",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "currency": "USD",
      "web_current_price": 99.99,
      "apple_current_price": null,
      "apple_status": "unlisted",
      "source_url": "https://one.google.com/about/google-ai-plans/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "chatgpt-pro-100",
      "plan_name": "ChatGPT Pro 100",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "currency": "USD",
      "web_current_price": 100,
      "apple_current_price": 100,
      "apple_status": "verified",
      "source_url": "https://openai.com/chatgpt/pricing/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "claude-max-5x",
      "plan_name": "Claude Max（5x）",
      "category": "Claude",
      "service": "Claude (Anthropic)",
      "currency": "USD",
      "web_current_price": 100,
      "apple_current_price": 124.99,
      "apple_status": "verified",
      "source_url": "https://claude.ai/pricing",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "grok-super",
      "plan_name": "Grok Super",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "currency": "USD",
      "web_current_price": 100,
      "apple_current_price": null,
      "apple_status": "unlisted",
      "source_url": "https://grok.com/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "cursor-super",
      "plan_name": "Cursor Super",
      "category": "Cursor",
      "service": "Cursor",
      "currency": "USD",
      "web_current_price": 100,
      "apple_current_price": 129.99,
      "apple_status": "verified",
      "source_url": "https://cursor.com/pricing",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "google-ai-ultra-20x",
      "plan_name": "Google AI Ultra（20x）",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "currency": "USD",
      "web_current_price": 199.99,
      "apple_current_price": 199.99,
      "apple_status": "verified",
      "source_url": "https://one.google.com/about/google-ai-plans/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "chatgpt-pro-200",
      "plan_name": "ChatGPT Pro 200",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "currency": "USD",
      "web_current_price": 200,
      "apple_current_price": 200,
      "apple_status": "verified",
      "source_url": "https://openai.com/chatgpt/pricing/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "claude-ultra-20x",
      "plan_name": "Claude Ultra / Max（20x）",
      "category": "Claude",
      "service": "Claude (Anthropic)",
      "currency": "USD",
      "web_current_price": 200,
      "apple_current_price": 249.99,
      "apple_status": "verified",
      "source_url": "https://claude.ai/pricing",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "grok-ultra",
      "plan_name": "Grok Ultra",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "currency": "USD",
      "web_current_price": 200,
      "apple_current_price": null,
      "apple_status": "unlisted",
      "source_url": "https://grok.com/",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "cursor-ultra",
      "plan_name": "Cursor Ultra",
      "category": "Cursor",
      "service": "Cursor",
      "currency": "USD",
      "web_current_price": 200,
      "apple_current_price": 259.99,
      "apple_status": "verified",
      "source_url": "https://cursor.com/pricing",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "perplexity-max",
      "plan_name": "Perplexity Max",
      "category": "Perplexity",
      "service": "Perplexity",
      "currency": "USD",
      "web_current_price": 200,
      "apple_current_price": 200,
      "apple_status": "verified",
      "source_url": "https://www.perplexity.ai/pro",
      "verified_at": "2026-12-29"
    },
    {
      "plan_id": "chatgpt-pro-500",
      "plan_name": "ChatGPT Pro 500",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "currency": "USD",
      "web_current_price": 500,
      "apple_current_price": 500,
      "apple_status": "verified",
      "source_url": "https://openai.com/chatgpt/pricing/",
      "verified_at": "2026-12-29"
    }
  ],
  "records": [
    {
      "plan_id": "google-ai-plus",
      "plan_name": "Google AI Plus",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 5.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示早期入门价示例点",
          "is_example": true
        },
        {
          "date": "2026-11-15",
          "price": 4.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示下调至 $4.99 示例降价点",
          "is_example": true
        },
        {
          "date": "2026-12-10",
          "price": 4.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 4.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Google One AI 方案页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "google-ai-plus",
      "plan_name": "Google AI Plus",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 5.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示早期美区苹果示例点",
          "is_example": true
        },
        {
          "date": "2026-11-15",
          "price": 4.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示同步下调至 $4.99 示例降价点",
          "is_example": true
        },
        {
          "date": "2026-12-10",
          "price": 4.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 4.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "chatgpt-go",
      "plan_name": "ChatGPT Go",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 8,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 8,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 8,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（OpenAI ChatGPT 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "chatgpt-go",
      "plan_name": "ChatGPT Go",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 8,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 8,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 8,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "grok-plus",
      "plan_name": "Grok Plus (The X Subscription)",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 8,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 8,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 8,
          "source_url": "https://grok.com/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Grok 官网订阅页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "grok-plus",
      "plan_name": "Grok Plus (The X Subscription)",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": "截至 2026-12-29 未在美区 App Store 公开查实该档位独立内购价（未公开），绝不编造；请以官网网页版价格为准。",
      "points": []
    },
    {
      "plan_id": "cursor-plus",
      "plan_name": "Cursor Plus",
      "category": "Cursor",
      "service": "Cursor",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 8,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 8,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 8,
          "source_url": "https://cursor.com/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Cursor 官网定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "cursor-plus",
      "plan_name": "Cursor Plus",
      "category": "Cursor",
      "service": "Cursor",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": "截至 2026-12-29 未在美区 App Store 公开查实该档位独立内购价（未公开），绝不编造；请以官网网页版价格为准。",
      "points": []
    },
    {
      "plan_id": "github-copilot-pro",
      "plan_name": "GitHub Copilot Pro",
      "category": "Copilot",
      "service": "GitHub Copilot",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 10,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 10,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 10,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（GitHub Copilot 官方方案页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "github-copilot-pro",
      "plan_name": "GitHub Copilot Pro",
      "category": "Copilot",
      "service": "GitHub Copilot",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 10,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 10,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 10,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "kimi-plus-global",
      "plan_name": "Kimi Plus（国际版）",
      "category": "Kimi",
      "service": "Kimi (Moonshot AI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-08-01",
          "price": 22,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示早期国际版示例价",
          "is_example": true
        },
        {
          "date": "2026-11-01",
          "price": 19,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示下调至 $19 示例降价点",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 19,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 19,
          "source_url": "https://www.kimi.com/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Kimi 官网会员页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "kimi-plus-global",
      "plan_name": "Kimi Plus（国际版）",
      "category": "Kimi",
      "service": "Kimi (Moonshot AI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-08-01",
          "price": 22,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示早期美区苹果示例价",
          "is_example": true
        },
        {
          "date": "2026-11-01",
          "price": 19,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示同步下调至 $19 示例降价点",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 19,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 19,
          "source_url": "https://www.kimi.com/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "google-ai-pro",
      "plan_name": "Google AI Pro",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 19.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 19.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 19.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Google One AI 方案页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "google-ai-pro",
      "plan_name": "Google AI Pro",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 19.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 19.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 19.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "chatgpt-plus",
      "plan_name": "ChatGPT Plus",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 20,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示长期稳价走势",
          "is_example": true
        },
        {
          "date": "2026-10-01",
          "price": 20,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示季度巡检持平",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 20,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 20,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（OpenAI ChatGPT 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "chatgpt-plus",
      "plan_name": "ChatGPT Plus",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 19.99,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示美区苹果 .99 档稳价",
          "is_example": true
        },
        {
          "date": "2026-10-01",
          "price": 19.99,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示季度巡检持平",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 19.99,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 19.99,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "claude-pro",
      "plan_name": "Claude Pro",
      "category": "Claude",
      "service": "Claude (Anthropic)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 20,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示月付稳价走势",
          "is_example": true
        },
        {
          "date": "2026-10-01",
          "price": 20,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示季度持平走势（官网另供年付 $200）",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 20,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平走势",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 20,
          "source_url": "https://claude.ai/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Anthropic Claude 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "claude-pro",
      "plan_name": "Claude Pro",
      "category": "Claude",
      "service": "Claude (Anthropic)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 20,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示美区苹果月付持平",
          "is_example": true
        },
        {
          "date": "2026-10-01",
          "price": 20,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示美区苹果月付持平（苹果年付 $214.99）",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 20,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 20,
          "source_url": "https://claude.ai/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "perplexity-pro",
      "plan_name": "Perplexity Pro",
      "category": "Perplexity",
      "service": "Perplexity",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 20,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 20,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 20,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Perplexity 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "perplexity-pro",
      "plan_name": "Perplexity Pro",
      "category": "Perplexity",
      "service": "Perplexity",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 20,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 20,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 20,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "grok-premium",
      "plan_name": "Grok Premium（原 SuperGrok 档）",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-15",
          "price": 35,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示整合前较高参考示例点",
          "is_example": true
        },
        {
          "date": "2026-10-10",
          "price": 30,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示下调至 $30 示例变化点",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 30,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 30,
          "source_url": "https://grok.com/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Grok 官网订阅页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "grok-premium",
      "plan_name": "Grok Premium（原 SuperGrok 档）",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-15",
          "price": 35,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示早期美区苹果示例点",
          "is_example": true
        },
        {
          "date": "2026-10-10",
          "price": 30,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示同步下调至 $30 示例变化点",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 30,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 30,
          "source_url": "https://grok.com/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "cursor-premium",
      "plan_name": "Cursor Premium",
      "category": "Cursor",
      "service": "Cursor",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 30,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 30,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 30,
          "source_url": "https://cursor.com/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Cursor 官网定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "cursor-premium",
      "plan_name": "Cursor Premium",
      "category": "Cursor",
      "service": "Cursor",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 30,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 30,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 30,
          "source_url": "https://cursor.com/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "github-copilot-pro-plus",
      "plan_name": "GitHub Copilot Pro+",
      "category": "Copilot",
      "service": "GitHub Copilot",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 39,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 39,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 39,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（GitHub Copilot 官方方案页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "github-copilot-pro-plus",
      "plan_name": "GitHub Copilot Pro+",
      "category": "Copilot",
      "service": "GitHub Copilot",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 39,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 39,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 39,
          "source_url": "https://github.com/features/copilot/plans",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "kimi-pro-global",
      "plan_name": "Kimi Pro（国际版）",
      "category": "Kimi",
      "service": "Kimi (Moonshot AI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 39,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 39,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 39,
          "source_url": "https://www.kimi.com/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Kimi 官网会员页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "kimi-pro-global",
      "plan_name": "Kimi Pro（国际版）",
      "category": "Kimi",
      "service": "Kimi (Moonshot AI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 39,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 39,
          "source_url": "https://www.kimi.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 39,
          "source_url": "https://www.kimi.com/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "google-ai-ultra-5x",
      "plan_name": "Google AI Ultra（5x）",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 99.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 99.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 99.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Google One AI 方案页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "google-ai-ultra-5x",
      "plan_name": "Google AI Ultra（5x）",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": "截至 2026-12-29 未在美区 App Store 公开查实该档位独立内购价（未公开），绝不编造；请以官网网页版价格为准。",
      "points": []
    },
    {
      "plan_id": "chatgpt-pro-100",
      "plan_name": "ChatGPT Pro 100",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 100,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 100,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 100,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（OpenAI ChatGPT 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "chatgpt-pro-100",
      "plan_name": "ChatGPT Pro 100",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 100,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 100,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 100,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "claude-max-5x",
      "plan_name": "Claude Max（5x）",
      "category": "Claude",
      "service": "Claude (Anthropic)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 100,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示官网基准价稳定走势",
          "is_example": true
        },
        {
          "date": "2026-10-01",
          "price": 100,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示官网月价持平走势",
          "is_example": true
        },
        {
          "date": "2026-12-01",
          "price": 100,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天网页价走势",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 100,
          "source_url": "https://claude.ai/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Anthropic Claude 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "claude-max-5x",
      "plan_name": "Claude Max（5x）",
      "category": "Claude",
      "service": "Claude (Anthropic)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 119.99,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示早期苹果内购溢价点",
          "is_example": true
        },
        {
          "date": "2026-10-01",
          "price": 124.99,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示苹果内购上调至 +25% 溢价点",
          "is_example": true
        },
        {
          "date": "2026-12-01",
          "price": 124.99,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天苹果溢价持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 124.99,
          "source_url": "https://claude.ai/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "grok-super",
      "plan_name": "Grok Super",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 100,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 100,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 100,
          "source_url": "https://grok.com/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Grok 官网订阅页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "grok-super",
      "plan_name": "Grok Super",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": "截至 2026-12-29 未在美区 App Store 公开查实该档位独立内购价（未公开），绝不编造；请以官网网页版价格为准。",
      "points": []
    },
    {
      "plan_id": "cursor-super",
      "plan_name": "Cursor Super",
      "category": "Cursor",
      "service": "Cursor",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-08-01",
          "price": 100,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示官网月价基准点",
          "is_example": true
        },
        {
          "date": "2026-10-15",
          "price": 100,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示官网持平点",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 100,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天官网点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 100,
          "source_url": "https://cursor.com/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Cursor 官网定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "cursor-super",
      "plan_name": "Cursor Super",
      "category": "Cursor",
      "service": "Cursor",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-08-01",
          "price": 119.99,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示早期 iOS 内购示例价",
          "is_example": true
        },
        {
          "date": "2026-10-15",
          "price": 129.99,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 iOS 上调至 +30% 溢价示例点",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 129.99,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天 iOS 持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 129.99,
          "source_url": "https://cursor.com/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "google-ai-ultra-20x",
      "plan_name": "Google AI Ultra（20x）",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 249.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示初期较高定价节点",
          "is_example": true
        },
        {
          "date": "2026-09-15",
          "price": 249.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示季度巡检持平节点",
          "is_example": true
        },
        {
          "date": "2026-11-01",
          "price": 199.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示官方下调月价节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 199.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Google One AI 方案页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "google-ai-ultra-20x",
      "plan_name": "Google AI Ultra（20x）",
      "category": "Gemini",
      "service": "Gemini / Google AI",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 249.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示初期美区苹果内购节点",
          "is_example": true
        },
        {
          "date": "2026-09-15",
          "price": 249.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示季度巡检持平节点",
          "is_example": true
        },
        {
          "date": "2026-11-01",
          "price": 199.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示美区苹果同步下调节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 199.99,
          "source_url": "https://one.google.com/about/google-ai-plans/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "chatgpt-pro-200",
      "plan_name": "ChatGPT Pro 200",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 200,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 200,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 200,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（OpenAI ChatGPT 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "chatgpt-pro-200",
      "plan_name": "ChatGPT Pro 200",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 200,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 200,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 200,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "claude-ultra-20x",
      "plan_name": "Claude Ultra / Max（20x）",
      "category": "Claude",
      "service": "Claude (Anthropic)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 200,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示官网 $200 稳定走势",
          "is_example": true
        },
        {
          "date": "2026-10-01",
          "price": 200,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示官网季度持平走势",
          "is_example": true
        },
        {
          "date": "2026-12-01",
          "price": 200,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天官网走势",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 200,
          "source_url": "https://claude.ai/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Anthropic Claude 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "claude-ultra-20x",
      "plan_name": "Claude Ultra / Max（20x）",
      "category": "Claude",
      "service": "Claude (Anthropic)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-07-01",
          "price": 239.99,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示早期苹果高阶溢价点",
          "is_example": true
        },
        {
          "date": "2026-10-01",
          "price": 249.99,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示苹果内购上调至 $249.99 示例点",
          "is_example": true
        },
        {
          "date": "2026-12-01",
          "price": 249.99,
          "source_url": "https://claude.ai/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天苹果溢价持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 249.99,
          "source_url": "https://claude.ai/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "grok-ultra",
      "plan_name": "Grok Ultra",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 200,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 200,
          "source_url": "https://grok.com/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 200,
          "source_url": "https://grok.com/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Grok 官网订阅页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "grok-ultra",
      "plan_name": "Grok Ultra",
      "category": "Grok",
      "service": "Grok / X (xAI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": "截至 2026-12-29 未在美区 App Store 公开查实该档位独立内购价（未公开），绝不编造；请以官网网页版价格为准。",
      "points": []
    },
    {
      "plan_id": "cursor-ultra",
      "plan_name": "Cursor Ultra",
      "category": "Cursor",
      "service": "Cursor",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-08-01",
          "price": 200,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示官网月价基准点",
          "is_example": true
        },
        {
          "date": "2026-10-15",
          "price": 200,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示官网持平点",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 200,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天官网点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 200,
          "source_url": "https://cursor.com/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Cursor 官网定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "cursor-ultra",
      "plan_name": "Cursor Ultra",
      "category": "Cursor",
      "service": "Cursor",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-08-01",
          "price": 239.99,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示早期 iOS 内购示例价",
          "is_example": true
        },
        {
          "date": "2026-10-15",
          "price": 259.99,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 iOS 上调至 +30% 溢价示例点",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 259.99,
          "source_url": "https://cursor.com/pricing",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天 iOS 持平点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 259.99,
          "source_url": "https://cursor.com/pricing",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "perplexity-max",
      "plan_name": "Perplexity Max",
      "category": "Perplexity",
      "service": "Perplexity",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 200,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 200,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 200,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（Perplexity 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "perplexity-max",
      "plan_name": "Perplexity Max",
      "category": "Perplexity",
      "service": "Perplexity",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 200,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 200,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 200,
          "source_url": "https://www.perplexity.ai/pro",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "chatgpt-pro-500",
      "plan_name": "ChatGPT Pro 500",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "web",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 500,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 500,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 500,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验官方网页版现价（OpenAI ChatGPT 官方定价页）",
          "is_example": false
        }
      ]
    },
    {
      "plan_id": "chatgpt-pro-500",
      "plan_name": "ChatGPT Pro 500",
      "category": "ChatGPT",
      "service": "ChatGPT (OpenAI)",
      "channel": "apple",
      "currency": "USD",
      "unlisted_note": null,
      "points": [
        {
          "date": "2026-09-01",
          "price": 500,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示 90~180 天平缓走势基线",
          "is_example": true
        },
        {
          "date": "2026-12-05",
          "price": 500,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": null,
          "note": "示例数据，非真实历史价格 — 演示近 30 天平稳走势节点",
          "is_example": true
        },
        {
          "date": "2026-12-29",
          "price": 500,
          "source_url": "https://openai.com/chatgpt/pricing/",
          "verified_at": "2026-12-29",
          "note": "实测核验美区 Apple App Store 现价（其他地区可能因税率与汇率不同而有差异）",
          "is_example": false
        }
      ]
    }
  ]
};
