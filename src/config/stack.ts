export interface StackGroup {
  id: string
  index: string
  title: string
  en: string
  icon: string
  summary: string
  items: string[]
  projects: string[]
}

export interface CoreCapability {
  title: string
  en: string
  description: string
  projects: string[]
}

export const stackGroups: StackGroup[] = [
  {
    id: 'frontend',
    index: '01',
    title: '前端与交互',
    en: 'FRONTEND',
    icon: 'layout',
    summary: '以 Vue 3 为主，也在 React 与 React Native 项目里保持手感；重视响应式、主题与动效。',
    items: [
      'Vue 3',
      'React 19',
      'TypeScript',
      'Vite',
      'Pinia',
      'Vue Router',
      'React Router',
      'Element Plus',
      'Tiptap',
      'React Native',
    ],
    projects: [
      '一角',
      '智能简历生成器',
      '知识库 Zhishiku',
      '墨屿 · 个人博客',
      '吉他学习笔记',
      '性格测试中心',
      '智能测验系统',
      '数独游戏',
      'PocketPal AI × LocalDream',
    ],
  },
  {
    id: 'local-first',
    index: '02',
    title: '本地优先与数据',
    en: 'LOCAL-FIRST',
    icon: 'database',
    summary: '默认把数据留在浏览器或设备里：IndexedDB、localStorage、SQLite 与端侧数据库。',
    items: ['IndexedDB', 'Dexie', 'localforage', 'localStorage', 'SQLite', 'WatermelonDB'],
    projects: [
      '一角',
      '智能简历生成器',
      '知识库 Zhishiku',
      '吉他学习笔记',
      '性格测试中心',
      '智能测验系统',
      '墨屿 · 个人博客',
      'PocketPal AI × LocalDream',
    ],
  },
  {
    id: 'ai',
    index: '03',
    title: 'AI 与端侧智能',
    en: 'AI / ON-DEVICE',
    icon: 'sparkle',
    summary: '从云端 API 到本地模型：Gemini、Ollama、WebLLM、Transformers.js 与手机端推理。',
    items: [
      'Gemini API',
      'Ollama',
      'WebLLM',
      'Transformers.js',
      'llama.rn',
      'whisper.rn',
      'ONNX Runtime',
      'LocalDream',
    ],
    projects: ['智能测验系统', '知识库 Zhishiku', 'PocketPal AI × LocalDream'],
  },
  {
    id: 'content',
    index: '04',
    title: '内容、搜索与可视化',
    en: 'CONTENT & VISUAL',
    icon: 'layers',
    summary: '把 Markdown、全文搜索、关系图谱、图表与曲谱渲染组合成可读、可查、可探索的界面。',
    items: [
      'Markdown',
      'marked',
      'markdown-it',
      'FlexSearch',
      'ECharts',
      'Chart.js',
      'Mermaid',
      'Excalidraw',
      'simple-mind-map',
      'alphaTab',
      'highlight.js',
    ],
    projects: ['知识库 Zhishiku', '性格测试中心', '吉他学习笔记', '墨屿 · 个人博客', '一角'],
  },
  {
    id: 'fullstack',
    index: '05',
    title: '全栈与工程化',
    en: 'FULL-STACK & OPS',
    icon: 'monitor',
    summary: '从 monorepo、API 与鉴权，到 Docker、Nginx、GitHub Actions 与 Pages 的完整交付链路。',
    items: [
      'Express 5',
      'JWT Cookie',
      'bcryptjs',
      'multer',
      'pnpm monorepo',
      'Docker',
      'Nginx',
      'GitHub Actions',
      'GitHub Pages',
      'Vitest',
      'Playwright',
      'PWA',
    ],
    projects: [
      '墨屿 · 个人博客',
      '一角',
      '智能简历生成器',
      '知识库 Zhishiku',
      '智能测验系统',
      '性格测试中心',
    ],
  },
  {
    id: 'export',
    index: '06',
    title: '文档与导出',
    en: 'DOCUMENTS',
    icon: 'file',
    summary: '不只停在页面里：支持 PDF、Word、ZIP、Markdown 等格式的导出与再编辑。',
    items: ['PDF', 'Word (docx)', 'ZIP (JSZip)', 'Markdown', 'html2canvas', 'jsPDF', 'file-saver'],
    projects: ['智能简历生成器', '吉他学习笔记', '知识库 Zhishiku'],
  },
]

export const coreCapabilities: CoreCapability[] = [
  {
    title: '本地优先',
    en: 'LOCAL-FIRST',
    description: '数据默认留在浏览器或设备，刷新、关掉标签页再回来都还在；部分项目支持离线使用。',
    projects: ['一角', '智能简历生成器', '知识库 Zhishiku', '吉他学习笔记', '性格测试中心', '智能测验系统'],
  },
  {
    title: 'AI 出题与对话',
    en: 'AI GENERATION',
    description: '接入 Gemini 与 Ollama 生成题目，也在知识库和 PocketPal 里探索 WebLLM、端侧语音与图像生成。',
    projects: ['智能测验系统', '知识库 Zhishiku', 'PocketPal AI × LocalDream'],
  },
  {
    title: '可视化报告',
    en: 'VISUALIZATION',
    description: '用 Chart.js、ECharts、关系图谱、热力图与词云，把测评结果和知识结构变成可读的图。',
    projects: ['性格测试中心', '知识库 Zhishiku'],
  },
  {
    title: '内容工作流',
    en: 'CONTENT WORKFLOW',
    description: 'Markdown 编辑、分屏预览、双向链接、全文搜索、思维导图与曲谱渲染，覆盖从记录到回顾的流程。',
    projects: ['知识库 Zhishiku', '墨屿 · 个人博客', '吉他学习笔记', '一角'],
  },
  {
    title: '文档导出',
    en: 'EXPORT',
    description: '简历支持矢量 PDF 与 Word 导出，吉他笔记支持 Markdown / PDF / ZIP，知识库支持打包导出。',
    projects: ['智能简历生成器', '吉他学习笔记', '知识库 Zhishiku'],
  },
  {
    title: '算法与交互',
    en: 'ALGORITHM & INTERACTION',
    description: '数独用回溯算法生成唯一解并实时检测冲突；吉他工具做和弦与音阶识别、交互式指板与合成发声。',
    projects: ['数独游戏', '吉他学习笔记'],
  },
  {
    title: '全栈与部署',
    en: 'FULL-STACK & DEPLOY',
    description: '墨屿采用 React + Express + SQLite + JWT 的 monorepo 全栈架构；一角与多个项目通过 Docker、Nginx、GitHub Actions / Pages 交付。',
    projects: ['墨屿 · 个人博客', '一角', '智能测验系统', '性格测试中心'],
  },
]

export const stackTechCount = new Set(stackGroups.flatMap((group) => group.items)).size
