'use client';

import { useMemo, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { accountApi } from '@/utils/api-core';
import { QUERY_KEYS } from '@/config/query-config';
import { routes } from '@/config/routes';

export interface ChecklistItem {
  key: string;
  href: string;
  completed: boolean;
}

interface ChecklistCounts {
  hasCompanySettings: boolean;
  hasBranches: boolean;
  hasInstructors: boolean;
  hasStudents: boolean;
  hasVehicles: boolean;
  hasClasses: boolean;
}

const CHECKLIST_KEY_TO_COUNT: Record<string, keyof ChecklistCounts> = {
  companySettings: 'hasCompanySettings',
  createBranch: 'hasBranches',
  addInstructor: 'hasInstructors',
  addStudent: 'hasStudents',
  addVehicle: 'hasVehicles',
  setupClass: 'hasClasses',
};

export function useOnboardingChecklist() {
  const { can, account, refreshAuth } = useAuth();
  const hasSyncedRef = useRef(false);

  // Persisted completion from the account (set once, stays forever)
  const persistedCompleted = useMemo(
    () =>
      (account?.onboarding_checklist_completed as Record<string, string>) || {},
    [account?.onboarding_checklist_completed]
  );

  // Fetch lightweight counts from backend (single API call)
  const { data: counts } = useQuery({
    queryKey: [QUERY_KEYS.ONBOARDING_CHECKLIST_COUNTS],
    queryFn: async () => {
      const response = await accountApi.get(
        '/accounts/onboarding/checklist-counts'
      );
      return response.data.data as ChecklistCounts;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Mutation to persist newly completed items
  const syncMutation = useMutation({
    mutationFn: async (items: string[]) => {
      const response = await accountApi.patch(
        '/accounts/onboarding/checklist-items',
        { items }
      );
      return response.data;
    },
    onSuccess: () => {
      refreshAuth();
    },
  });

  // Build checklist items based on permissions
  const items = useMemo(() => {
    const checklistItems: ChecklistItem[] = [];

    if (can.manageCompanySettings()) {
      checklistItems.push({
        key: 'companySettings',
        href: routes.fsManager.masterData.companySettings.index,
        completed:
          !!persistedCompleted.companySettings ||
          !!(counts?.hasCompanySettings),
      });
    }

    if (can.manageBranches()) {
      checklistItems.push({
        key: 'createBranch',
        href: routes.fsManager.masterData.branches.index,
        completed:
          !!persistedCompleted.createBranch || !!(counts?.hasBranches),
      });
    }

    if (can.createInstructors()) {
      checklistItems.push({
        key: 'addInstructor',
        href: routes.fsManager.instructors.index,
        completed:
          !!persistedCompleted.addInstructor || !!(counts?.hasInstructors),
      });
    }

    if (can.createStudents()) {
      checklistItems.push({
        key: 'addStudent',
        href: routes.fsManager.students.index,
        completed:
          !!persistedCompleted.addStudent || !!(counts?.hasStudents),
      });
    }

    if (can.createVehicles()) {
      checklistItems.push({
        key: 'addVehicle',
        href: routes.fsManager.vehicles.index,
        completed:
          !!persistedCompleted.addVehicle || !!(counts?.hasVehicles),
      });
    }

    if (can.manageSystem()) {
      checklistItems.push({
        key: 'setupClass',
        href: routes.fsManager.masterData.classes.index,
        completed:
          !!persistedCompleted.setupClass || !!(counts?.hasClasses),
      });
    }

    return checklistItems;
  }, [can, persistedCompleted, counts]);

  // Sync: detect newly completed items and persist them
  useEffect(() => {
    if (!counts || hasSyncedRef.current || syncMutation.isPending) return;

    const newlyCompleted: string[] = [];
    for (const item of items) {
      if (!item.completed) continue;
      const countKey = CHECKLIST_KEY_TO_COUNT[item.key];
      // Item is complete per counts but not yet persisted
      if (countKey && counts[countKey] && !persistedCompleted[item.key]) {
        newlyCompleted.push(item.key);
      }
    }

    if (newlyCompleted.length > 0) {
      hasSyncedRef.current = true;
      syncMutation.mutate(newlyCompleted);
    }
  }, [counts, items, persistedCompleted, syncMutation]);

  const completedCount = useMemo(
    () => items.filter((item) => item.completed).length,
    [items]
  );

  return {
    items,
    completedCount,
    totalCount: items.length,
    allCompleted: items.length > 0 && completedCount === items.length,
  };
}
