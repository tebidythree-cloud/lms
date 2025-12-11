import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { mockUsers } from '@/lib/mock-data';
import { Crown } from 'lucide-react';

export function Leaderboard() {
  const sortedUsers = [...mockUsers].sort((a, b) => b.points - a.points);

  return (
    <Card className="rounded-2xl border shadow-sm">
      <CardHeader>
        <CardTitle>لوحة الصدارة</CardTitle>
        <CardDescription>شاهد ترتيبك بين زملائك.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">الترتيب</TableHead>
              <TableHead>الموظف</TableHead>
              <TableHead className="text-left">القسم</TableHead>
              <TableHead className="text-left">النقاط</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedUsers.map((user, index) => (
              <TableRow key={user.id} className={index === 0 ? 'bg-accent/50' : ''}>
                <TableCell className="font-medium">
                    <div className='flex items-center justify-center'>
                        {index === 0 && <Crown className="h-5 w-5 text-yellow-500 mr-2" />}
                        {index + 1}
                    </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user.avatarUrl} alt={user.name} />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="font-medium">{user.name}</div>
                  </div>
                </TableCell>
                <TableCell className="text-left text-muted-foreground">{user.department}</TableCell>
                <TableCell className="text-left font-semibold">{user.points.toLocaleString('ar')}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
