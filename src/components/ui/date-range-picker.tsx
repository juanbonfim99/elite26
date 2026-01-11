'use client';
// import React from 'react'; // Não usado
import {
  DateRangePicker as AriaDateRangePicker,
  DateRangePickerProps as AriaDateRangePickerProps,
  DateValue,
  Group,
  ValidationResult,
} from 'react-aria-components';
import { DateInput, DateSegment } from './date-field';
import { Description, FieldButton, Label, FieldError } from './field';
import { Popover } from './aria-popover';
import { RangeCalendar } from './range-calendar';
import { ChevronDown } from 'lucide-react';
import './date-range-picker.css';

export interface DateRangePickerProps<T extends DateValue>
  extends AriaDateRangePickerProps<T> {
  label?: string;
  description?: string;
  errorMessage?: string | ((validation: ValidationResult) => string);
}

export function DateRangePicker<T extends DateValue>({
  label,
  description,
  errorMessage,
  ...props
}: DateRangePickerProps<T>) {
  return (
    <AriaDateRangePicker {...props}>
      <Label>{label}</Label>
      <Group className="react-aria-Group inset">
        <div className="date-fields">
          <DateInput slot="start">
            {(segment) => <DateSegment segment={segment} />}
          </DateInput>
          <span aria-hidden="true">–</span>
          <DateInput slot="end">
            {(segment) => <DateSegment segment={segment} />}
          </DateInput>
        </div>
        <FieldButton>
          <ChevronDown />
        </FieldButton>
      </Group>
      {description && <Description>{description}</Description>}
      {errorMessage && (
        <FieldError>
          {typeof errorMessage === 'function' ? errorMessage({} as ValidationResult) : errorMessage}
        </FieldError>
      )}
      <Popover>
        <RangeCalendar />
      </Popover>
    </AriaDateRangePicker>
  );
}
