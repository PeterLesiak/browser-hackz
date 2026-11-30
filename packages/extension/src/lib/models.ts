export interface GatewayModel {
  id: string;
  name: string;
}

export const defaultModel: GatewayModel = { id: 'local-qwen-3b', name: 'Local qwen-3b' };
