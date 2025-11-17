
export enum TradeStatus {
  OPEN = 'Open',
  CLOSED = 'Closed',
}

export enum TradeDirection {
  LONG = 'Long',
  SHORT = 'Short',
}

export interface Trade {
  id: string;
  ticker: string;
  entryPrice: number;
  exitPrice?: number;
  quantity: number;
  status: TradeStatus;
  direction: TradeDirection;
  entryDate: string; // ISO string
  exitDate?: string; // ISO string
  tags: string[];
  journal: string;
  aiReflection?: string;
}
