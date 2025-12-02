import { ref } from 'vue'

// 简易单语种 i18n 占位，保证旧组件能正常取文案
const messages = {
  nav: {
    home: '首页',
    docs: '文档',
    api: 'API',
    marketplace: '插件市场',
    about: '关于',
    qa: '问答',
    developers: '开发者',
    login: '登录',
    dashboard: '控制台',
    pricing: '订阅方案',
    market: '市场',
    doc: '文档',
    developer: '开发者',
    download: '更新',
    blog: '博客',
  },
  landing: {
    hero: {
      heading: 'Tuff Nexus · 一键开启你的跨端工作空间',
      description: '融合启动器、自动化、插件市场与上下文协同，为多设备、多工作区提供沉浸式体验。',
      primaryCta: '获取早鸟体验',
      secondaryCta: '了解更多',
      bullets: {
        cinematic: '玻璃拟态视觉 + 稳定 WebGL 动效，桌面级沉浸体验。',
        policy: '最小权限、可回溯日志与离线模式，安全可控。',
        realtime: '跨设备实时同步，随时接力你的工作流。',
      },
    },
    os: {
      aggregation: {
        eyebrow: '体验融合',
        headline: '自动化、插件与上下文集中调度',
        subheadline: '用统一的工作台串联指令、数据和插件，减少上下文切换。',
        footnote: '数据链路可追踪，支持最小权限配置。',
      },
      aiOverview: {
        eyebrow: 'AI 体验',
        headline: '智能助理随时响应',
        subheadline: '跨端共享上下文，减少重复输入。',
        hero: {
          title: '智能提示',
          copy: '随时呼出提示词，支持自定义上下文与动作。',
          primaryCta: '立即试用',
          secondaryCta: '了解功能',
        },
      },
      aiSpotlight: {
        eyebrow: '智能搜与控',
        headline: '一句话搜索、打开和联动',
        subheadline: '命令、文件、插件、流程统一入口。',
        queryLabel: '示例查询',
        queryText: '“打开设计稿并同步到看板”',
        summary: '毫秒级响应，自动联动常用流程。',
      },
      builtForYou: {
        eyebrow: '面向团队',
        headline: '为多角色场景设计',
        subheadline: '开发、设计、运营都能快速上手并自定义。',
      },
      community: {
        eyebrow: '社区',
        headline: '真诚的创造者社群',
        subheadline: '分享使用心得、插件创意与工程经验。',
      },
      craftsmanship: {
        eyebrow: '体验',
        headline: '手感、动效与性能并重',
        subheadline: 'WebGL 与 UnoCSS 打造沉浸视觉，同时保持流畅。',
      },
      extensibility: {
        eyebrow: '扩展性',
        headline: '签名插件与版本托管',
        subheadline: 'Manifest 驱动、热重载调试、分阶段发布。',
      },
      faq: {
        eyebrow: '常见问题',
        headline: '答疑解惑',
      },
      openFoundation: {
        eyebrow: '开放底座',
        headline: '透明、可自托管的内核',
        subheadline: '核心能力开源，可在自有环境运行。',
        footnote: '支持团队自建镜像与私有部署。',
      },
      plugins: {
        eyebrow: '插件市场',
        headline: '精选插件，随取随用',
        subheadline: '签名发布与审核流程，确保稳定可控。',
      },
      pricing: {
        eyebrow: '订阅',
        headline: '早鸟免费',
        subheadline: '当前阶段全功能免费体验。',
        plan: {
          name: '早鸟通道',
          price: '¥0',
          period: '限时免费',
          features: {
            unlimited: '全功能开放，无人数限制',
            support: '核心团队答疑与迁移指导',
            roadmap: '优先体验新功能与版本',
          },
          footnote: '早鸟阶段结束后，我们会提前沟通正式方案。',
        },
      },
      proactive: {
        eyebrow: '主动式体验',
        headline: '情境感知的操作助手',
        subheadline: '根据当前设备、项目与时间自动推荐动作。',
        shieldLabel: '可控隐私与权限隔离',
      },
      starSnippets: {
        eyebrow: '高频片段',
        headline: '常用片段一键插入',
        subheadline: 'Markdown、代码、指令即存即用。',
        footnote: '支持团队共享与权限配置。',
      },
      pioneer: {
        eyebrow: '早鸟计划',
        headline: '加入早鸟计划，免费试用',
        subheadline: '越早加入，越快获得新特性与迁移指导。',
        formTitle: '留下邮箱，获取邀请',
        cta: '加入等候名单',
        benefitsTitle: '早鸟专属权益',
        benefits: {
          early: {
            title: '优先体验',
            copy: '第一时间拿到最新构建与迁移指南。',
          },
          shape: {
            title: '共创产品',
            copy: '核心团队一对一沟通，采纳建设性反馈。',
          },
          community: {
            title: '技术社群',
            copy: '和同好一起讨论自动化、插件与多端体验。',
          },
        },
        privacy: '提交即同意我们联系你，用于产品沟通，不会用于其他用途。',
      },
    },
    features: {
      title: '核心特性',
      subtitle: '为多屏、多场景的工作体验而设计，从界面到能力都追求顺滑与稳定。',
    },
    ecosystem: {
      title: '多端生态',
      subtitle: '桌面、Web 与移动端一体化体验，保持命令、插件与上下文一致。',
    },
    stats: {
      eyebrow: '产品数字',
      title: '专注体验和效率',
      cards: {
        commands: {
          title: '指令',
          description: '0.2s 响应的命令面板，专注高频操作。',
        },
        latency: {
          title: '同步延迟',
          description: '跨设备上下文与自动化实时同步。',
        },
        plugins: {
          title: '插件',
          description: '精选插件市场，签名发布与版本托管。',
        },
      },
    },
  },
  updates: {
    badge: '版本通道',
    title: '更新与下载',
    subtitle: '选择最适合你团队节奏的通道，获取最新构建与历史版本。',
    channelSelector: {
      label: '发布通道',
    },
    channels: {
      release: {
        badge: '稳定',
        label: '正式通道',
        description: '签名认证的稳定构建，适合生产环境与大规模部署。',
        meta: '每月更新',
      },
      snapshot: {
        badge: '预览',
        label: '快照通道',
        description: '包含实验特性的预览构建，每周更新，可能出现细节问题。',
        meta: '每周刷新',
      },
    },
    latest: {
      heading: '最新版本',
      releaseDate: '{date} 发布',
      releaseDateFallback: '暂未发布',
      highlightsHeading: '亮点',
      notesCta: '查看更新说明',
    },
    channelSummary: {
      title: '通道说明',
      description: '当前正在查看 {channel} 轨道，我们会确保其表现符合上述说明。',
      refreshHint: '通过冒烟、回归与同步校验后，我们会第一时间更新该通道。',
      feedback: '若发现异常，请在控制台反馈面板告诉我们。',
    },
    empty: '该通道暂未提供版本，请稍后再试。',
    table: {
      title: '历史版本',
      description: '{channel} 轨道已发布的全部版本。',
      toggleLabel: '展开历史版本',
      hideLabel: '收起历史版本',
      latestBadge: '最新',
      viewNotes: '说明',
      columns: {
        version: '版本',
        date: '发布时间',
        summary: '关键更新',
        actions: '链接',
      },
    },
    downloads: {
      previewPortal: '预览入口',
      previewPortalDescription: '包含实验构建、验证说明与回滚指引。',
      releasePortal: '正式入口',
      releasePortalDescription: '面向生产环境的安装包与签名指纹。',
    },
  },
}

function resolvePath(object: any, path: string) {
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), object)
}

export function useI18n() {
  const locale = ref<'zh'>('zh')

  const t = (key: string, params?: Record<string, string | number>) => {
    const value = resolvePath(messages, key)
    if (typeof value === 'string') {
      if (!params)
        return value
      return Object.keys(params).reduce((text, paramKey) => text.replace(`{${paramKey}}`, String(params[paramKey])), value)
    }
    return key
  }

  const setLocale = (_: 'zh') => {
    locale.value = 'zh'
  }

  return {
    t,
    locale,
    setLocale,
  }
}
