'use client';
// import React from 'react'; // Não usado
import { Button as AriaButton, type ButtonProps } from 'react-aria-components';
import { cn } from '@/lib/utils';

export function FieldButton(props: ButtonProps) {
  return (
    <AriaButton
      {...props}
      className={cn(
        'flex items-center justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50',
        props.className
      )}
    />
  );
}
