import { afterEach, beforeEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { resetSampleData } from '@/lib/resetSampleData';

// Every test starts from the sample data with nothing stored.
beforeEach(() => {
  window.localStorage.clear();
  resetSampleData();
});

afterEach(() => {
  cleanup();
});
