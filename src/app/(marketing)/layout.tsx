export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      {/* A simple layout for marketing/public pages */}
      <main>{children}</main>
    </div>
  );
}
