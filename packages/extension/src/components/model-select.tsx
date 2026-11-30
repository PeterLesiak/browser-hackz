import { useMemo } from 'react';

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import type { GatewayModel } from '~/lib/models';

export function ModelSelect({
  models,
  value,
  onValueChange,
}: {
  models: GatewayModel[];
  value: string;
  onValueChange: (value: string) => void;
}) {
  const items = useMemo(
    () => models.map(model => ({ label: model.name, value: model.id })),
    [models],
  );

  return (
    <Select
      items={items}
      value={value}
      onValueChange={next => {
        if (typeof next === 'string') onValueChange(next);
      }}
    >
      <SelectTrigger aria-label="Model" className="bg-background">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        <SelectGroup>
          {items.map(item => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
