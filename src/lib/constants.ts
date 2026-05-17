export const CUSTOMER_STATUS = [
  "未接触",
  "初回DM送付",
  "返信あり",
  "商談中",
  "受注",
  "失注",
  "完了",
] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUS)[number];

export const CONTACT_CHANNEL = [
  "X",
  "Instagram",
  "Facebook",
  "LINE",
  "メール",
  "打合せ",
  "電話",
  "その他",
] as const;
export type ContactChannel = (typeof CONTACT_CHANNEL)[number];

export const CONTACT_DIRECTION = ["送信", "受信"] as const;
export type ContactDirection = (typeof CONTACT_DIRECTION)[number];

export const PRODUCTION_PLAN = ["Light", "Standard", "Premium"] as const;
export type ProductionPlan = (typeof PRODUCTION_PLAN)[number];

export const OPERATION_PLAN = ["なし", "Essential", "Pro"] as const;
export type OperationPlan = (typeof OPERATION_PLAN)[number];

export const CONTRACT_STATUS = [
  "契約準備",
  "制作中",
  "公開済",
  "運用中",
  "終了",
] as const;
export type ContractStatus = (typeof CONTRACT_STATUS)[number];

export const TASK_PHASE = [
  "ヒアリング",
  "デザイン",
  "実装",
  "確認",
  "公開",
  "運用",
] as const;
export type TaskPhase = (typeof TASK_PHASE)[number];

export const TASK_STATUS = ["未着手", "進行中", "完了", "保留"] as const;
export type TaskStatus = (typeof TASK_STATUS)[number];

// 仕様書 (ccc-hp/仕様書.md) のプラン金額をプリセットとして利用
export const PRODUCTION_PLAN_PRESET: Record<
  ProductionPlan,
  { initial: number; remaining: number }
> = {
  Light: { initial: 20000, remaining: 29800 },
  Standard: { initial: 40000, remaining: 58000 },
  Premium: { initial: 80000, remaining: 118000 },
};

export const OPERATION_PLAN_PRESET: Record<OperationPlan, number> = {
  なし: 0,
  Essential: 9800,
  Pro: 14800,
};
