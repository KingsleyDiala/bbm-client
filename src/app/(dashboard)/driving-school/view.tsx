'use client';

import React from 'react';
import AnalyticsDashboard from '@/app/shared/analytics-dashboard/analytics-dashboard';
import GettingStartedChecklist from '@/app/shared/onboarding/getting-started-checklist';
import { useQuery } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { accountApi } from '@/utils/api-core';

export default function AnalyticsDashboardView() {
  // Fetch branches for the filter dropdown
  const { data: branchesData } = useQuery({
    queryKey: [QUERY_KEYS.BRANCHES],
    queryFn: async () => {
      const response = await accountApi.get('/fahrschule/branches');
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const branches = branchesData?.data?.map(
    (branch: { id: string; name: string }) => ({
      id: branch.id,
      name: branch.name,
    })
  );

  return (
    <div className="@container">
      <GettingStartedChecklist />
      <AnalyticsDashboard branches={branches} />
    </div>
  );
}
