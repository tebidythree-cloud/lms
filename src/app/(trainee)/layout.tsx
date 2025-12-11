
export default function TraineeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-100">
      {/* A distinct layout for the trainee */}
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-xl font-bold">منصة التعلم للموظفين</h1>
        </div>
      </header>
      <main className="h-[calc(100vh-65px)]">{children}</main>
    </div>
  );
}
