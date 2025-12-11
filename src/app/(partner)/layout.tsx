
export default function PartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-blue-50">
      {/* A distinct layout for partners/vendors */}
       <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-blue-800">بوابة الشركاء</h1>
        </div>
      </header>
      <main className="h-[calc(100vh-65px)]">{children}</main>
    </div>
  );
}
