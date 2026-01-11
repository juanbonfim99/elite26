'use client';
// import React from 'react'; // Não usado
import {
  Popover as AriaPopover,
  PopoverProps as AriaPopoverProps,
} from 'react-aria-components';
import { cn } from '@/lib/utils';

export function Popover(props: AriaPopoverProps) {
  return (
    <AriaPopover
      {...props}
      className={cn(
        'z-[100] w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none',
        'pointer-events-auto',
        props.className
      )}
      style={{
        zIndex: 100,
        pointerEvents: 'auto',
        ...props.style,
      }}
    />
  );
}
