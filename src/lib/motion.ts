export const SPRINGS = {
  snappy: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const }, // 无过冲临界阻尼平滑曲线
  layout: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const }, // Hero 折叠、搜索舱上移、抽屉滑入
  gentle: { type: 'spring' as const, stiffness: 300, damping: 32, mass: 1.0 }, // A4 缩放、染色体标尺与风险曲线插值
};

export const EASINGS = {
  smoothOut: [0.22, 1, 0.36, 1] as const, // Blur-Up 渐显、轨迹折叠展开、视图交叉切换
  out: [0.22, 1, 0.36, 1] as const,
};
