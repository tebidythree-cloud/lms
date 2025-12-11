import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LearnerDashboard() {
  return (
    <div className="container mx-auto p-8">
      <Card>
        <CardHeader>
          <CardTitle>لوحة تحكم المتدرب</CardTitle>
        </CardHeader>
        <CardContent>
          <p>مرحباً بك في منطقة التعلم الخاصة بك. هنا ستجد دوراتك وتقدمك.</p>
        </CardContent>
      </Card>
    </div>
  );
}
