import LandMapWrapper from '@/components/map/LandMapWrapper';
import { Suspense } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';

export default async function HomePage(props: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get('landstack_token')?.value;

  if (!token || !verifyToken(token)) {
    redirect('/login');
  }

  const searchParams = await props.searchParams;
  const ulpinParam = typeof searchParams?.ulpin === 'string' ? searchParams.ulpin : undefined;

  return (
    <div className="flex-1 flex flex-col relative w-full overflow-hidden">
      <Suspense
        fallback={
          <div className="w-full h-[calc(100vh-6rem)] bg-slate-900 flex items-center justify-center text-white font-bold">
            Loading GIS Cadastre...
          </div>
        }
      >
        <LandMapWrapper initialUlpin={ulpinParam} />
      </Suspense>
    </div>
  );
}
