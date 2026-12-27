import {checkDate} from '../timePeriod';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

test('lastMonth on the 31st', () => {
  jest.setSystemTime(new Date(2026, 11, 31, 12));
  expect(checkDate(new Date(2026, 10, 15), 'lastMonth')).toBe(true);
  expect(checkDate(new Date(2026, 11, 15), 'lastMonth')).toBe(false);
});

test('nextMonth on the 31st', () => {
  jest.setSystemTime(new Date(2027, 0, 31, 12));
  expect(checkDate(new Date(2027, 1, 15), 'nextMonth')).toBe(true);
  expect(checkDate(new Date(2027, 2, 15), 'nextMonth')).toBe(false);
});

test('lastMonth and nextMonth across the year', () => {
  jest.setSystemTime(new Date(2027, 0, 31, 12));
  expect(checkDate(new Date(2026, 11, 15), 'lastMonth')).toBe(true);

  jest.setSystemTime(new Date(2026, 11, 31, 12));
  expect(checkDate(new Date(2027, 0, 15), 'nextMonth')).toBe(true);
});
