import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function RequestsPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>طلبات التدريب</CardTitle>
        <CardDescription>
          إدارة طلبات التدريب المقدمة من الموظفين.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-center h-64 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground">سيتم بناء محتوى هذه الصفحة قريبًا.</p>
        </div>
      </CardContent>
    </Card>
  );
}
