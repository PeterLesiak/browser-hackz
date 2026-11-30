import { useState } from 'react';
import {
  DirectChatTransport,
  lastAssistantMessageIsCompleteWithToolCalls,
  ToolLoopAgent,
} from 'ai';
import { useChat } from '@ai-sdk/react';

import { PromptForm } from '~/components/prompt-form';
import { QuestionCard } from '~/components/question-card';
import { Suggestions } from '~/components/suggestions';
import { ReasoningLine } from '~/components/reasoning';
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '~/components/ui/message-scroller';
import { Message, MessageContent } from '~/components/ui/message';
import { Trace } from '~/components/ui/trace';
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '~/components/ui/empty';
import type { GatewayModel } from '~/lib/models';
import { baseTools, type ChatUIMessage } from '~/lib/tools';
import { ChatMessage } from './chat-message';
import { createGateway } from '~/lib/gateway';

const gateway = await createGateway();

const agent = new ToolLoopAgent({
  model: gateway('gemini-3.5-flash-lite'),
  tools: baseTools,
  reasoning: 'high',
});

export function Chat({ models }: { models: GatewayModel[] }) {
  const [model, setModel] = useState(models[0]?.id ?? '');

  const { messages, sendMessage, regenerate, status, stop, error, addToolOutput } =
    useChat<ChatUIMessage>({
      transport: new DirectChatTransport({ agent }),
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    });

  const resolvedModel = models.some(m => m.id === model) ? model : (models[0]?.id ?? '');
  const isBusy = status === 'submitted' || status === 'streaming';
  const lastMessage = messages.at(-1);

  const pendingQuestion =
    lastMessage?.role === 'assistant'
      ? lastMessage.parts.find(
          (part): part is Extract<typeof part, { type: 'tool-askUser' }> =>
            part.type === 'tool-askUser' &&
            (part.state === 'input-streaming' || part.state === 'input-available'),
        )
      : undefined;

  return (
    <div className="relative mx-auto flex h-full w-full flex-1 flex-col">
      {messages.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <Empty>
            <EmptyHeader>
              <EmptyTitle>What can I help with?</EmptyTitle>
              <EmptyDescription>
                Pick a model and start chatting. Responses stream through the local LLM
                bridge.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Suggestions
                onSelect={prompt =>
                  sendMessage({ text: prompt }, { body: { model: resolvedModel } })
                }
              />
            </EmptyContent>
          </Empty>
        </div>
      ) : (
        <MessageScrollerProvider>
          <MessageScroller className="flex-1">
            <MessageScrollerViewport>
              <MessageScrollerContent className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-6 py-6">
                {messages.map(message => (
                  <MessageScrollerItem
                    key={message.id}
                    messageId={message.id}
                    scrollAnchor={message.role === 'user'}
                  >
                    <ChatMessage
                      message={message}
                      isStreaming={isBusy && message.id === lastMessage?.id}
                      onRetry={
                        !isBusy && message.id === lastMessage?.id
                          ? () =>
                              regenerate({
                                messageId: message.id,
                                body: { model: resolvedModel },
                              })
                          : undefined
                      }
                    />
                  </MessageScrollerItem>
                ))}
                {status === 'submitted' && (
                  <MessageScrollerItem messageId="thinking">
                    <Message>
                      <MessageContent>
                        <Trace>
                          {lastMessage?.parts
                            .filter(part => part.type === 'reasoning')
                            .map((part, index) => (
                              <ReasoningLine
                                key={index}
                                text={part.text}
                                running={isBusy && part.state === 'streaming'}
                              />
                            ))}
                        </Trace>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                )}
              </MessageScrollerContent>

              {pendingQuestion && (
                <QuestionCard
                  part={pendingQuestion}
                  onAnswer={(toolCallId, answer) =>
                    addToolOutput({
                      tool: 'askUser',
                      toolCallId,
                      output: answer,
                      options: { body: { model: resolvedModel } },
                    })
                  }
                />
              )}
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      )}

      <div className="mx-auto flex w-full max-w-2xl flex-col gap-2 px-6 pb-6">
        {error && (
          <Alert variant="destructive">
            <AlertTitle>Request failed</AlertTitle>
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
        )}

        <PromptForm
          models={models}
          model={resolvedModel}
          onModelChange={setModel}
          isBusy={isBusy}
          onSubmit={text => sendMessage({ text }, { body: { model: resolvedModel } })}
          onStop={() => stop()}
        />
      </div>
    </div>
  );
}
