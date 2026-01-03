
export interface LegoMetadata {
  title: string;
  description: string;
  tags: string;
  sources?: { title: string; uri: string; }[];
}

export enum AppStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
