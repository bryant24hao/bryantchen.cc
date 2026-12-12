export const locales = ["zh", "zh-tw", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "zh";

/** BCP 47 / HTML lang attribute */
export const localeHtmlLang: Record<Locale, string> = {
  zh: "zh-CN",
  "zh-tw": "zh-TW",
  en: "en",
};

/** Intl / Date formatting locale */
export const localeDateLocale: Record<Locale, string> = {
  zh: "zh-CN",
  "zh-tw": "zh-TW",
  en: "en-US",
};

/** hreflang values for alternates */
export const localeHreflang: Record<Locale, string> = {
  zh: "zh-Hans",
  "zh-tw": "zh-Hant-TW",
  en: "en",
};

export const localeLabels: Record<Locale, string> = {
  zh: "简体中文",
  "zh-tw": "繁體中文",
  en: "English",
};

export function isChineseLocale(locale: Locale): boolean {
  return locale === "zh" || locale === "zh-tw";
}

const SITE = "https://bryantchen.cc";

/**
 * Build canonical + hreflang alternates for a page.
 * `pathWithoutLocale` should start with `/` (e.g. ``, `/posts`, `/posts/foo`) or be empty.
 * Pass `availableLocales` on post pages so missing translations are omitted.
 */
export function buildAlternates(
  lang: Locale,
  pathWithoutLocale: string,
  availableLocales: readonly Locale[] = locales
) {
  const path = pathWithoutLocale === "/" ? "" : pathWithoutLocale;
  const languages: Record<string, string> = {};
  for (const l of availableLocales) {
    languages[localeHreflang[l]] = `${SITE}/${l}${path}`;
  }
  languages["x-default"] = `${SITE}/zh${path}`;
  return {
    canonical: `${SITE}/${lang}${path}`,
    languages,
    // Next.js replaces (does not deep-merge) page-level `alternates`, so keep
    // the RSS autodiscovery link that layout would otherwise provide.
    types: {
      "application/rss+xml": `${SITE}/${lang}/feed.xml`,
    },
  };
}

const dictionaries = {
  zh: {
    nav: {
      thoughts: "碎碎念",
      posts: "文章",
      talks: "分享",
      projects: "项目",
      about: "关于",
    },
    home: {
      recentThoughts: "最近的碎碎念",
      recentPosts: "最近的文章",
      all: "全部",
    },
    thoughts: {
      title: "碎碎念",
      empty: "还没有内容。",
    },
    posts: {
      title: "文章",
      empty: "还没有内容。",
    },
    talks: {
      title: "分享",
      empty: "还没有内容。",
    },
    projects: {
      title: "项目",
      filterLabel: "按项目类型筛选",
      all: "全部",
      resultCount: "个项目",
      singleResult: "个项目",
      present: "至今",
      categories: {
        app: "App",
        web: "Web",
        extension: "插件",
        hardware: "硬件",
        skill: "Skill",
      },
    },
    evolution: {
      title: "进化史",
      subtitle: "这个网站是怎么长出来的。",
    },
    about: {
      title: "关于",
      intro1:
        "我是 Bryant — 做了 7 年产品经理，现在全职做独立开发。",
      intro2Pre: "2026 年 2 月开始联合 AI 独立做自己想做的东西。2022—2026 年，在 ",
      intro2Link: "Motiff",
      intro2Post: "（AI 设计工具）做产品经理；2020—2022 年，在猿辅导·斑马 AI 学做少儿产品；2019—2020 年，在网易做少儿编程产品。",
      building: "在做的事",
      openSource: "开源项目",
      tech: "技术栈",
      techDetail:
        "CTO 是 Claude Code，偶尔用 Codex（生图、computer use、杂事），Grok Bot 是管家。",
      contact: "联系方式",
      stars: "GitHub stars",
      chromeExtensions: "Chrome 插件",
      projectStatus: {
        earning: "有收入",
        live: "已上线",
        building: "开发中",
        paused: "暂停迭代",
        archived: "已归档",
        demo: "Demo 未推进",
        openSource: "已开源",
      },
      subscribeRss: "订阅 RSS",
    },
    ui: {
      brandCoverAlt: "Bryant Chen 博客品牌封面",
      writingHeatmap: "写作热力图",
      heatmapEmpty: "无内容",
      heatmapPost: "篇文章",
      heatmapThought: "条碎碎念",
      heatmapWords: "字",
      heatmapLess: "少",
      heatmapMore: "多",
      visitors: "位访客到过这里",
      soloCompany: "一人公司",
      switchTimeUnit: "切换时间单位",
      readingLight: "阅读灯",
      readingLightOn: "点击或轻拉开灯",
      readingLightOff: "点击或轻拉关灯",
      shareArticle: "分享这篇文章",
      shareHint: "长按图片保存",
      shareButton: "分享",
      shareOn: "分享于",
      mainNav: "主导航",
      evolution: "进化史",
    },
    projectDescriptions: {
      ColorWander:
        "把一张照片变成一张色卡的 iOS app。自动提取照片配色，做成色卡、手账日历、Live Photo，一键分享。目前的主力项目。",
      MemoryX:
        "你的 AI 记忆伙伴，在浏览中自动记住、整理、浮现重要的信息。目前暂停迭代，留着自己用。",
      ClawPuter:
        "M5Stack Cardputer（ESP32-S3）上的像素桌面伙伴。AI 聊天、语音输入、实时天气、macOS 桌面宠物同步。[查看演示](https://bryantchen.cc/talk/clawputer-story/)",
      Curioso: "一个用 AI 驱动对话把好奇心变成知识的 iOS app。",
      AIBT: "AI Behavior Test — 让 AI 通过分析你的对话历史，给你做一份行为画像。[查看介绍](https://bryantchen.cc/talk/aibt-intro/)",
    },
    chromeExtensionDescriptions: {
      "拾刻 (Shike)": "Chrome 新标签页插件，拾取文学经典中的每一个时刻",
      "Tab Cleanup": "一键清理浏览器标签页",
    },
    openSourceDescriptions: {
      "macos-calendar-assistant-skill":
        "OpenClaw 原生 macOS 日历技能，IM 优先的日程管理",
      "oc-doctor": "一条命令诊断你的 OpenClaw 配置",
      "cc-speed": "分析 Claude Code token 输出速度的 CLI 工具",
      "skill-publisher":
        "一条命令把 agent skill 发布到 GitHub、ClawdHub 和 skills.sh",
    },
  },
  "zh-tw": {
    nav: {
      thoughts: "碎碎念",
      posts: "文章",
      talks: "分享",
      projects: "專案",
      about: "關於",
    },
    home: {
      recentThoughts: "最近的碎碎念",
      recentPosts: "最近的文章",
      all: "全部",
    },
    thoughts: {
      title: "碎碎念",
      empty: "還沒有內容。",
    },
    posts: {
      title: "文章",
      empty: "還沒有內容。",
    },
    talks: {
      title: "分享",
      empty: "還沒有內容。",
    },
    projects: {
      title: "專案",
      filterLabel: "依專案類型篩選",
      all: "全部",
      resultCount: "個專案",
      singleResult: "個專案",
      present: "至今",
      categories: {
        app: "App",
        web: "Web",
        extension: "擴充功能",
        hardware: "硬體",
        skill: "Skill",
      },
    },
    evolution: {
      title: "進化史",
      subtitle: "這個網站是怎麼長出來的。",
    },
    about: {
      title: "關於",
      intro1:
        "我是 Bryant — 做了 7 年產品經理，現在全職做獨立開發。",
      intro2Pre: "2026 年 2 月開始聯合 AI 獨立做自己想做的東西。2022—2026 年，在 ",
      intro2Link: "Motiff",
      intro2Post:
        "（AI 設計工具）做產品經理；2020—2022 年，在猿輔導·斑馬 AI 學做少兒產品；2019—2020 年，在網易做少兒程式設計產品。",
      building: "在做的事",
      openSource: "開源專案",
      tech: "技術棧",
      techDetail:
        "CTO 是 Claude Code，偶爾用 Codex（生圖、computer use、雜事），Grok Bot 是管家。",
      contact: "聯絡方式",
      stars: "GitHub stars",
      chromeExtensions: "Chrome 擴充功能",
      projectStatus: {
        earning: "有收入",
        live: "已上線",
        building: "開發中",
        paused: "暫停迭代",
        archived: "已封存",
        demo: "Demo 未推進",
        openSource: "已開源",
      },
      subscribeRss: "訂閱 RSS",
    },
    ui: {
      brandCoverAlt: "Bryant Chen 部落格品牌封面",
      writingHeatmap: "寫作熱力圖",
      heatmapEmpty: "無內容",
      heatmapPost: "篇文章",
      heatmapThought: "條碎碎念",
      heatmapWords: "字",
      heatmapLess: "少",
      heatmapMore: "多",
      visitors: "位訪客到過這裡",
      soloCompany: "一人公司",
      switchTimeUnit: "切換時間單位",
      readingLight: "閱讀燈",
      readingLightOn: "點擊或輕拉開燈",
      readingLightOff: "點擊或輕拉關燈",
      shareArticle: "分享這篇文章",
      shareHint: "長按圖片儲存",
      shareButton: "分享",
      shareOn: "分享於",
      mainNav: "主導覽",
      evolution: "進化史",
    },
    projectDescriptions: {
      ColorWander:
        "把一張照片變成一張色卡的 iOS app。自動擷取照片配色，做成色卡、手帳日曆、Live Photo，一鍵分享。目前的主力專案。",
      MemoryX:
        "你的 AI 記憶夥伴，在瀏覽中自動記住、整理、浮現重要的資訊。目前暫停迭代，留著自己用。",
      ClawPuter:
        "M5Stack Cardputer（ESP32-S3）上的像素桌面夥伴。AI 聊天、語音輸入、即時天氣、macOS 桌面寵物同步。[查看演示](https://bryantchen.cc/talk/clawputer-story/)",
      Curioso: "一個用 AI 驅動對話把好奇心變成知識的 iOS app。",
      AIBT: "AI Behavior Test — 讓 AI 透過分析你的對話歷史，給你做一份行為畫像。[查看介紹](https://bryantchen.cc/talk/aibt-intro/)",
    },
    chromeExtensionDescriptions: {
      "拾刻 (Shike)": "Chrome 新分頁擴充功能，拾取文學經典中的每一個時刻",
      "Tab Cleanup": "一鍵清理瀏覽器分頁",
    },
    openSourceDescriptions: {
      "macos-calendar-assistant-skill":
        "OpenClaw 原生 macOS 日曆技能，IM 優先的日程管理",
      "oc-doctor": "一條命令診斷你的 OpenClaw 設定",
      "cc-speed": "分析 Claude Code token 輸出速度的 CLI 工具",
      "skill-publisher":
        "一條命令把 agent skill 發布到 GitHub、ClawdHub 和 skills.sh",
    },
  },
  en: {
    nav: {
      thoughts: "thoughts",
      posts: "posts",
      talks: "talks",
      projects: "projects",
      about: "about",
    },
    home: {
      recentThoughts: "Recent thoughts",
      recentPosts: "Recent posts",
      all: "all",
    },
    thoughts: {
      title: "Thoughts",
      empty: "Nothing here yet.",
    },
    posts: {
      title: "Posts",
      empty: "Nothing here yet.",
    },
    talks: {
      title: "Talks",
      empty: "Nothing here yet.",
    },
    projects: {
      title: "Projects",
      filterLabel: "Filter projects by type",
      all: "All",
      resultCount: "projects",
      singleResult: "project",
      present: "present",
      categories: {
        app: "App",
        web: "Web",
        extension: "Extensions",
        hardware: "Hardware",
        skill: "Skill",
      },
    },
    evolution: {
      title: "Evolution",
      subtitle: "How this site grew, one feature at a time.",
    },
    about: {
      title: "About",
      intro1:
        "I'm Bryant — after 7 years as a product manager, I'm now a full-time indie developer.",
      intro2Pre: "Since February 2026, I've been building independently with AI, making things I want to see in the world. From 2022 to 2026, I was a product manager at ",
      intro2Link: "Motiff",
      intro2Post:
        " (AI design tools). From 2020 to 2022, I worked on children's learning products at Yuanfudao's Zebra AI. From 2019 to 2020, I worked on coding products for children at NetEase.",
      building: "What I'm building",
      openSource: "Open source",
      tech: "Tech I work with",
      techDetail:
        "Claude Code is my CTO. I occasionally use Codex for image generation, computer use and miscellaneous tasks. Grok Bot is my butler.",
      contact: "Get in touch",
      stars: "stars on GitHub",
      chromeExtensions: "Chrome Extensions",
      projectStatus: {
        earning: "Earning",
        live: "Live",
        building: "Building",
        paused: "Paused",
        archived: "Archived",
        demo: "Demo · Not pursued",
        openSource: "Open source",
      },
      subscribeRss: "Subscribe via RSS",
    },
    ui: {
      brandCoverAlt: "Bryant Chen blog brand cover",
      writingHeatmap: "Writing Activity",
      heatmapEmpty: "No activity",
      heatmapPost: "posts",
      heatmapThought: "thoughts",
      heatmapWords: "words",
      heatmapLess: "Less",
      heatmapMore: "More",
      visitors: "visitors have been here",
      soloCompany: "Solo Company",
      switchTimeUnit: "Switch time unit",
      readingLight: "Reading light",
      readingLightOn: "Click or pull to turn on",
      readingLightOff: "Click or pull to turn off",
      shareArticle: "Share this post",
      shareHint: "Long-press to save",
      shareButton: "Share",
      shareOn: "Shared on",
      mainNav: "Main navigation",
      evolution: "Evolution",
    },
    projectDescriptions: {
      ColorWander:
        "An iOS app that turns any photo into a color card. Auto-extracts the palette, composes journal, calendar, and Live Photo layouts, ready to share. My main project right now.",
      MemoryX:
        "Your AI memory companion — automatically remembers, organizes, and surfaces what matters as you browse. Paused; kept around for personal use.",
      ClawPuter:
        "A pixel desktop companion for M5Stack Cardputer (ESP32-S3). AI chat, voice input, real-time weather, synced macOS desktop pet. [View slides](https://bryantchen.cc/talk/clawputer-story/)",
      Curioso:
        "An iOS app that turns curiosity into knowledge through AI-powered conversations.",
      AIBT: "AI Behavior Test — AI analyzes your conversation history to build a behavioral profile of you. [View intro](https://bryantchen.cc/talk/aibt-intro/)",
    },
    chromeExtensionDescriptions: {
      "拾刻 (Shike)":
        "Chrome new tab extension that surfaces literary moments",
      "Tab Cleanup": "Clean up your browser tabs in one click",
    },
    openSourceDescriptions: {
      "macos-calendar-assistant-skill":
        "OpenClaw-native macOS calendar skill for IM-first schedule management",
      "oc-doctor": "One command to diagnose your entire OpenClaw setup",
      "cc-speed": "CLI tool to analyze Claude Code token output speed",
      "skill-publisher":
        "One command to publish your agent skill to GitHub, ClawdHub, and skills.sh",
    },
  },
} as const;

export type Dictionary = (typeof dictionaries)[Locale];

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

export function isValidLocale(lang: string): lang is Locale {
  return (locales as readonly string[]).includes(lang);
}
