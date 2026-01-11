'use client';
// import React from 'react'; // Não usado
import {
  RangeCalendar as AriaRangeCalendar,
  RangeCalendarProps as AriaRangeCalendarProps,
  CalendarCell,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHeader,
  DateValue,
  Text,
} from 'react-aria-components';
import { CalendarHeader } from './calendar-header';
import { cn } from '@/lib/utils';

export interface RangeCalendarProps<T extends DateValue>
  extends Omit<AriaRangeCalendarProps<T>, 'visibleDuration'> {
  errorMessage?: string;
}

export function RangeCalendar<T extends DateValue>({
  errorMessage,
  ...props
}: RangeCalendarProps<T>) {
  return (
    <AriaRangeCalendar {...props} className={cn('font-sans', props.className)}>
      <CalendarHeader />
      <CalendarGrid className="[&_td]:px-0 [&_td]:py-px border-spacing-0">
        <CalendarGridHeader>
          {(day) => (
            <th className="text-muted-foreground rounded-md w-9 font-normal text-[0.8rem] text-center py-1">
              {day}
            </th>
          )}
        </CalendarGridHeader>
        <CalendarGridBody>
          {(date) => (
            <CalendarCell
              date={date}
              className={cn(
                'group w-9 h-9 text-sm outline outline-0 cursor-pointer',
                'pointer-events-auto',
                'outside-month:text-muted-foreground outside-month:opacity-50',
                // Background para o range selecionado
                'selected:bg-primary/20 dark:selected:bg-primary/30',
                'invalid:selected:bg-destructive/20 dark:invalid:selected:bg-destructive/30',
                // Bordas arredondadas para início e fim
                '[td:first-child_&]:rounded-s-full',
                'selection-start:rounded-s-full',
                '[td:last-child_&]:rounded-e-full',
                'selection-end:rounded-e-full'
              )}
            >
              {({
                formattedDate,
                isSelected,
                isSelectionStart,
                isSelectionEnd,
                isFocusVisible,
                isDisabled,
              }) => (
                <span
                  className={cn(
                    'w-full h-full flex items-center justify-center',
                    'forced-color-adjust-none',
                    // Formato: todas as datas selecionadas devem ter bordas arredondadas
                    isSelected && (isSelectionStart || isSelectionEnd)
                      ? 'rounded-full'
                      : isSelected
                        ? 'rounded-full'
                        : 'rounded-full',
                    // Cores base
                    'text-foreground',
                    // Estado não selecionado
                    !isSelected &&
                      !isDisabled &&
                      'hover:bg-accent hover:text-accent-foreground',
                    // Estado selecionado - início ou fim (cap) - círculo roxo/azul sólido
                    isSelected &&
                      (isSelectionStart || isSelectionEnd) &&
                      'bg-purple-600 dark:bg-purple-500 text-white',
                    // Estado selecionado - meio do range (middle) - fundo roxo/azul claro arredondado
                    isSelected &&
                      !isSelectionStart &&
                      !isSelectionEnd &&
                      'bg-purple-200 dark:bg-purple-900/40 text-purple-900 dark:text-purple-100',
                    // Estado inválido - início/fim
                    isSelected &&
                      (isSelectionStart || isSelectionEnd) &&
                      'invalid:bg-destructive invalid:text-destructive-foreground',
                    // Estado inválido - meio
                    isSelected &&
                      !isSelectionStart &&
                      !isSelectionEnd &&
                      'invalid:bg-destructive/20 dark:invalid:bg-destructive/30',
                    // Estado desabilitado
                    isDisabled && 'text-muted-foreground opacity-50 cursor-not-allowed',
                    // Focus
                    isFocusVisible &&
                      'outline-2 outline-offset-2 outline-ring ring-offset-background'
                  )}
                >
                  {formattedDate}
                </span>
              )}
            </CalendarCell>
          )}
        </CalendarGridBody>
      </CalendarGrid>
      {errorMessage && (
        <Text slot="errorMessage" className="text-sm text-destructive mt-2">
          {errorMessage}
        </Text>
      )}
    </AriaRangeCalendar>
  );
}
