'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { TrainingTarget } from '@/lib/types';
import { Target, CheckCircle } from 'lucide-react';
import {
  PolarGrid,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
} from 'recharts';

type TrainingGoalCardProps = {
  data: TrainingTarget;
};

export function TrainingGoalCard({ data }: TrainingGoalCardProps) {
  const { targetPercentage, totalEmployees, trainedCount } = data;
  const achievedPercentage = Math.round((trainedCount / totalEmployees) * 100);
  const progressToTarget = Math.round((achievedPercentage / targetPercentage) * 100);

  const chartData = [{ name: 'achieved', value: progressToTarget, fill: 'hsl(var(--primary))' }];
  
  const isTargetMet = achievedPercentage >= targetPercentage;
  const isHalfway = achievedPercentage >= targetPercentage / 2;

  let textColor = 'text-muted-foreground';
  if (isTargetMet) {
    textColor = 'text-green-600';
  } else if (isHalfway) {
    textColor = 'text-primary';
  } else {
    textColor = 'text-destructive';
  }


  return (
    <Card className="rounded-2xl border-slate-100 bg-white shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-base font-medium text-muted-foreground">
          هدف التدريب السنوي
        </CardTitle>
        {isTargetMet ? (
          <CheckCircle className="h-6 w-6 text-green-600" />
        ) : (
          <Target className="h-6 w-6 text-muted-foreground" />
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 items-center">
          <div className="flex flex-col">
            <span className={`text-4xl font-bold ${textColor}`}>
              {achievedPercentage}%
            </span>
            <p className="text-xs text-muted-foreground">
              المستهدف: {targetPercentage}%
            </p>
            <p className="text-xs font-semibold mt-2">
              {trainedCount} / {totalEmployees} موظف
            </p>
          </div>
          <div className="h-[100px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart
                innerRadius="65%"
                outerRadius="100%"
                barSize={10}
                data={chartData}
                startAngle={90}
                endAngle={-270}
              >
                <PolarGrid
                  gridType="circle"
                  radialLines={false}
                  stroke="none"
                  className="w-full h-full"
                />
                <RadialBar
                  background={{ fill: 'hsl(var(--muted))' }}
                  dataKey="value"
                  cornerRadius={10}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
