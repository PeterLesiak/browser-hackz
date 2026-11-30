import { createOpenAICompatible } from '@ai-sdk/openai-compatible';

import { getStorageValue } from './storage';

export async function createGateway() {
  const proxyBaseUrl = await getStorageValue('proxyBaseUrl');
  const geminiApiKey = await getStorageValue('geminiApiKey');

  const gateway = createOpenAICompatible({
    name: 'gemini-openai-compatible',
    baseURL: proxyBaseUrl,
    apiKey: geminiApiKey,
    supportsMultiPartToolContent: true,
    supportsStructuredOutputs: true,
  });

  return gateway;
}
