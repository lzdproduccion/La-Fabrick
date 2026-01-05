
export interface LegoMetadata {
  title: string;
  description: string;
  tags: string;
  setFacts: {
    name: string;
    theme: string;
    year: string;
    pieces: string;
    price: string;
    pricePerPiece: string;
    saleStatus: string;
  };
  pros: string[];
  cons: string[];
  sources?: { title: string; uri: string; }[];
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
