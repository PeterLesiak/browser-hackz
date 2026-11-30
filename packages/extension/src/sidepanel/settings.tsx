import type { ComponentProps } from 'react';
import { FileKeyIcon, KeySquareIcon, LinkIcon } from 'lucide-react';
import { cn } from 'cn';

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from '~/components/ui/input-group';
import { Button } from '~/components/ui/button';
import { useExtensionStorage } from '~/hooks/use-storage';

export function Settings({ className, ...props }: ComponentProps<'div'>) {
  const {
    value: serverUrl,
    setValue: setServerUrl,
    resetValue: resetServerUrl,
  } = useExtensionStorage('proxyBaseUrl');

  const { value: geminiKey, setValue: setGeminiKey } =
    useExtensionStorage('geminiApiKey');

  const { value: secret, setValue: setSecret } = useExtensionStorage('proxySecret');

  return (
    <div className={cn('grid gap-4 p-6', className)} {...props}>
      <div className="grid gap-2">
        <span className="text-base font-medium">LLM-Bridge Server URL (required)</span>
        <InputGroup>
          <InputGroupInput
            value={serverUrl}
            onChange={event => setServerUrl(event.currentTarget.value)}
          />
          <InputGroupAddon>
            <LinkIcon />
          </InputGroupAddon>
        </InputGroup>
        <Button onClick={resetServerUrl}>Reset to default</Button>
      </div>
      <div className="grid gap-2">
        <span className="text-base font-medium">Gemini API Key</span>
        <InputGroup>
          <InputGroupInput
            value={geminiKey}
            onChange={event => setGeminiKey(event.currentTarget.value)}
          />
          <InputGroupAddon>
            <KeySquareIcon />
          </InputGroupAddon>
        </InputGroup>
      </div>
      <div className="grid gap-2">
        <span className="text-base font-medium">TODO: LLM-Bridge Proxy Secret</span>
        <InputGroup>
          <InputGroupInput
            value={secret}
            onChange={event => setSecret(event.currentTarget.value)}
          />
          <InputGroupAddon>
            <FileKeyIcon />
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  );
}
