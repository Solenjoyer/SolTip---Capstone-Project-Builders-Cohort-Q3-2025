export interface User {
  username: string;
  publicKey?: string;
  bio?: string;
  totalTipsReceived: number;
  totalTipsSent: number;
  createdAt: Date;
}

export interface Tip {
  id: string;
  fromUsername: string;
  toUsername: string;
  amount: number;
  message: string;
  timestamp: Date;
  transactionId?: string;
  status: 'pending' | 'confirmed' | 'failed';
}

export interface TipFormData {
  username: string;
  amount: number;
  message: string;
}

export interface Analytics {
  totalVolume: number;
  totalTips: number;
  averageTipAmount: number;
  topTippers: User[];
  recentActivity: Tip[];
}
