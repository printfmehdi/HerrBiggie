import { renderHook, act } from '@testing-library/react';
import { useDarkMode } from '../useDarkMode';

beforeEach(() => {
  localStorage.clear();
});

test('toggles theme and persists to localStorage', () => {
  const { result } = renderHook(() => useDarkMode());
  expect(result.current[0]).toBe('light');
  act(() => result.current[1]());
  expect(result.current[0]).toBe('dark');
  expect(localStorage.getItem('theme')).toBe('dark');
});
