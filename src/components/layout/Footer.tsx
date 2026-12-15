'use client';

import React from 'react';
import { Button } from 'primereact/button';
import { resetSampleData } from '@/lib/resetSampleData';

export function Footer() {
  const handleReset = () => {
    if (
      confirm(
        'Reset inventory, projects and orders to the sample data? Your changes in this browser will be removed.'
      )
    ) {
      resetSampleData();
    }
  };

  return (
    <footer className="max-w-4xl mx-auto px-4 py-6 mt-8 border-t border-white/20 flex flex-col sm:flex-row items-center justify-between gap-3">
      <p className="text-sm text-amber-500">
        Your data is saved in this browser only (localStorage).
      </p>
      <Button
        label="Reset sample data"
        icon="pi pi-refresh"
        className="p-button-text p-button-sm"
        onClick={handleReset}
      />
    </footer>
  );
}
