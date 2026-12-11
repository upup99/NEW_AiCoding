export const siteConfig = {
  name: "青木财务花园",
  englishName: "Qingmu FIRE Garden",
  url: "https://example.com",
  tagline: "理性积累，温和自由 —— 面向中国职场人的 FIRE 路径、财富管理与 A股配置数字花园",
  description:
    "记录可落地的中国本土 FIRE 实践、大类资产配置与 A股宽基/红利思考，提供隐私友好的本地财务规划与再平衡小工具。",
  author: {
    name: "青木",
    bio: "长期主义实践者，关注高储蓄率、低成本指数与红利资产配置，用清晰的数据工具陪伴普通人走向财务从容。",
  },
  disclaimer:
    "免责声明：本站所有文章内容、配置模板及工具测算结果均基于公开常识与静态数学假设，仅供个人理财科普、理念交流与自我推演参考，不构成任何证券投资咨询、个股推荐或收益承诺。市场有风险，投资决策请独立判断并自担风险。",
  privacyNote: "隐私保护：所有工具输入数据仅保存在您当前浏览器的本地存储中，不会上传至任何服务器。",
  nav: [
    { label: "首页", href: "/" },
    { label: "专栏文章", href: "/articles" },
    { label: "FIRE 规划", href: "/tools/fire" },
    { label: "资产再平衡", href: "/tools/rebalance" },
    { label: "关于", href: "/about" },
  ],
} as const;
