'use client';
// import React from 'react'; // Não usado
import { Heading, Button as AriaButton } from 'react-aria-components';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export function CalendarHeader() {
  return (
    <header className="flex items-center mb-4 gap-2">
      <AriaButton
        slot="previous"
        className={cn(
          'flex items-center justify-center w-7 h-7 rounded-md',
          'hover:bg-accent hover:text-accent-foreground',
          'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      >
        <ChevronLeft className="h-4 w-4" />
      </AriaButton>
      <Heading className="flex-1 text-center text-sm font-semibold" />
      <AriaButton
        slot="next"
        className={cn(
          'flex items-center justify-center w-7 h-7 rounded-md',
          'hover:bg-accent hover:text-accent-foreground',
          'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        )}
      >
        <ChevronRight className="h-4 w-4" />
      </AriaButton>
    </header>
  );
}
