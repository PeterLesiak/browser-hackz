import type { ChatMessagePart, ChatUIMessage, TextMessagePart } from '~/lib/tools';
import { Message, MessageContent } from './ui/message';
import { Bubble, BubbleContent } from './ui/bubble';
import { Trace } from './ui/trace';
import { ReasoningPart } from './parts/reasoning-part';
import { AskUserPart } from './parts/ask-user-part';
import { TextPart } from './parts/text-part';
import { SourcesPart } from './parts/sources-part';
import { MessageActions } from './message-actions';

type StepPart = Extract<
  ChatMessagePart,
  {
    type: 'reasoning' | 'tool-askUser';
  }
>;

export function ChatMessage({
  message,
  isStreaming = false,
  onRetry,
}: {
  message: ChatUIMessage;
  isStreaming?: boolean;
  onRetry?: () => void;
}) {
  if (message.role === 'user') {
    return (
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>
              {message.parts
                .filter(part => part.type === 'text')
                .map(part => part.text)
                .join('')}
            </BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    );
  }

  const blocks = groupParts(message.parts);
  const reasoningParts = message.parts.filter(part => part.type === 'reasoning');
  const text = blocks
    .flatMap(block => (Array.isArray(block) ? [] : block.text))
    .join('\n\n');

  return (
    <Message align="start">
      <MessageContent>
        {blocks.map((block, index) =>
          Array.isArray(block) ? (
            <Trace key={index}>
              {block.map((part, partIndex) => {
                switch (part.type) {
                  case 'reasoning':
                    return (
                      <ReasoningPart
                        key={partIndex}
                        part={part}
                        isStreaming={isStreaming}
                        duration={
                          message.metadata?.reasoningDurations?.[
                            reasoningParts.indexOf(part)
                          ]
                        }
                      />
                    );
                  case 'tool-askUser':
                    return <AskUserPart key={part.toolCallId} part={part} />;
                }
              })}
            </Trace>
          ) : (
            <TextPart key={index} part={block} />
          ),
        )}
        {!isStreaming && <SourcesPart parts={message.parts} />}
        {!isStreaming && text && <MessageActions text={text} onRetry={onRetry} />}
      </MessageContent>
    </Message>
  );
}

function groupParts(parts: ChatMessagePart[]) {
  return mergeTextParts(parts).reduce<(TextMessagePart | StepPart[])[]>(
    (blocks, part) => {
      if (part.type === 'text') {
        if (part.text.trim()) {
          blocks.push(part);
        }
        return blocks;
      }

      if (!isStepPart(part)) {
        return blocks;
      }

      const last = blocks.at(-1);
      if (Array.isArray(last)) {
        last.push(part);
      } else {
        blocks.push([part]);
      }
      return blocks;
    },
    [],
  );
}

function isStepPart(part: ChatMessagePart): part is StepPart {
  if (part.type === 'tool-askUser') {
    return part.state === 'output-available';
  }

  return part.type === 'reasoning';
}

function mergeTextParts(parts: ChatMessagePart[]) {
  return parts
    .filter(part => part.type !== 'source-url')
    .reduce<ChatMessagePart[]>((merged, part) => {
      const last = merged.at(-1);
      if (part.type === 'text' && last?.type === 'text') {
        merged[merged.length - 1] = { ...part, text: last.text + part.text };
        return merged;
      }
      merged.push(part);
      return merged;
    }, []);
}
