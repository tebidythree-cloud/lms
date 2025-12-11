import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function LoginPage() {
  return (
    <div className="container mx-auto p-8 flex justify-center items-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>تسجيل الدخول</CardTitle>
        </CardHeader>
        <CardContent>
          <p>هذه هي الصفحة العامة لتسجيل الدخول.</p>
          {/* Login form will go here */}
        </CardContent>
      </Card>
    </div>
  );
}
