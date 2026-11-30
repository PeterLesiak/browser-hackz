import type { ComponentProps } from 'react';

import { Chat } from '~/components/chat';
import { defaultModel } from '~/lib/models';

export function AIAssistant(props: ComponentProps<'div'>) {
  return <Chat models={[defaultModel]} {...props} />;
}
