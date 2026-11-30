import { useEffect, useState, type ComponentProps } from 'react';
import { CheckIcon, CopyIcon, RefreshCcwIcon } from 'lucide-react';

import { MessageFooter } from '~/components/ui/message';
import { Tooltip, TooltipContent, TooltipTrigger } from '~/components/ui/tooltip';
import { Button } from '~/components/ui/button';

export function MessageActions({
  text,
  onRetry,
}: {
  text: string;
  onRetry?: () => void;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timeout = setTimeout(() => setCopied(false), 2000);

    return () => clearTimeout(timeout);
  }, [copied]);

  return (
    <MessageFooter className="px-0">
      <MessageAction
        label={copied ? 'Copied' : 'Copy'}
        onClick={() => {
          navigator.clipboard
            .writeText(text)
            .then(() => setCopied(true))
            .catch(() => {});
        }}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </MessageAction>
      {onRetry && (
        <MessageAction label="Retry" onClick={onRetry}>
          <RefreshCcwIcon />
        </MessageAction>
      )}
    </MessageFooter>
  );
}

function MessageAction({
  label,
  children,
  ...props
}: ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant="ghost" size="icon-sm" aria-label={label} {...props} />}
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  );
}
