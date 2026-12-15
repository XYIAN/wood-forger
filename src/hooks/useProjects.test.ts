import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { storageKey } from '@/lib/persistentStore';
import type { Project } from '@/types/project';
import { useProjects } from './useProjects';

const stored = () => JSON.parse(window.localStorage.getItem(storageKey('projects'))!);
const draft: Omit<Project, 'id'> = {
  title: 'Test Stool',
  description: 'Three legs',
  materials: [],
  timeSpent: 2,
  cost: 10,
  completed: false,
  dateStarted: '2026-01-01',
};

describe('useProjects', () => {
  it('starts with the six sample projects', () => {
    const { result } = renderHook(() => useProjects());
    expect(result.current.projects).toHaveLength(6);
  });

  it('adds a project and stores it', () => {
    const { result } = renderHook(() => useProjects());

    act(() => result.current.addProject(draft));

    expect(result.current.projects).toHaveLength(7);
    expect(result.current.projects[6]).toMatchObject(draft);
    expect(result.current.projects[6].id).toEqual(expect.any(String));
    expect(stored()).toHaveLength(7);
  });

  it('edits a project', () => {
    const { result } = renderHook(() => useProjects());
    const first = result.current.projects[0];

    act(() => result.current.updateProject(first.id, { title: 'Renamed', timeSpent: 40 }));

    expect(result.current.projects[0]).toMatchObject({
      id: first.id,
      title: 'Renamed',
      timeSpent: 40,
      cost: first.cost,
    });
    expect(stored()[0].title).toBe('Renamed');
  });

  it('deletes a project', () => {
    const { result } = renderHook(() => useProjects());
    const first = result.current.projects[0];

    act(() => result.current.deleteProject(first.id));

    expect(result.current.projects).toHaveLength(5);
    expect(result.current.projects.some(project => project.id === first.id)).toBe(false);
    expect(stored()).toHaveLength(5);
  });

  it('completes a project with the sold price and profit', () => {
    const { result } = renderHook(() => useProjects());
    const open = result.current.projects.find(project => !project.completed)!;

    act(() => result.current.completeProject(open.id, 100));

    const done = result.current.projects.find(project => project.id === open.id)!;
    expect(done.completed).toBe(true);
    expect(done.soldPrice).toBe(100);
    expect(done.profit).toBe(100 - open.cost);
    expect(done.dateCompleted).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
