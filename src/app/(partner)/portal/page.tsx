import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PartnerPortalPage() {
  return (
    <div className="container mx-auto p-8">
      <Card>
        <CardHeader>
          <CardTitle>بوابة الشركاء (مراكز التدريب)</CardTitle>
        </CardHeader>
        <CardContent>
          <p>مرحباً بك في بوابة الشركاء. هنا يمكنك إدارة دوراتك ومحتواك.</p>
        </CardContent>
      </Card>
    </div>
  );
}
