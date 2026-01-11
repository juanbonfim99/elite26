'use client';
// import React from 'react'; // Não usado
import {
  Label as AriaLabel,
  Text,
  Group,
  type LabelProps,
  type TextProps,
  type GroupProps,
} from 'react-aria-components';
import { cn } from '@/lib/utils';

export function Label(props: LabelProps) {
  return (
    <AriaLabel
      {...props}
      className={cn(
        'text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70',
        props.className
      )}
    />
  );
}

export function Description(props: TextProps) {
  return (
    <Text
      slot="description"
      {...props}
      className={cn('text-sm text-muted-foreground', props.className)}
    />
  );
}

export function FieldError(props: TextProps) {
  return (
    <Text
      slot="errorMessage"
      {...props}
      className={cn('text-sm font-medium text-destructive', props.className)}
    />
  );
}

export function FieldGroup(props: GroupProps) {
  return (
    <Group
      {...props}
      className={cn(
        'inline-flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        props.className
      )}
    />
  );
}

export { Group };
export { FieldButton } from './field-button';

export function fieldGroupStyles(props: any) {
  return cn(
    'inline-flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
    props.class
  );
}
