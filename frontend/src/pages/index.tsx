// ** React Imports
import { useEffect } from 'react';

// ** Next Imports
import { useRouter } from 'next/router';

// ** Spinner Import
import Spinner from 'src/@core/components/spinner';

// ** Hook Imports
import { useAuth } from 'src/hooks/useAuth';
import { ACL } from 'src/@core/utils/acl';

/**
 *  Set Home URL based on User Roles and ACLs
 */
export const getHomeRoute = (role: string, acls: string[] = []) => {
  if (role === 'client') return '/acl';
  if (role === 'admin') return '/home';

  // For non-admin users, redirect to the first page they have access to
  const routes: { acl: string; path: string }[] = [
    { acl: ACL.HOME.READ,     path: '/home' },
    { acl: ACL.BOOKING.READ,  path: '/bookings' },
    { acl: ACL.REVENUE.READ,  path: '/walk-in' },
    { acl: ACL.CONTACT.READ,  path: '/contacts' },
    { acl: ACL.EXPENSE.READ,  path: '/expenses' },
    { acl: ACL.ROOM.READ,     path: '/manage/room' },
    { acl: ACL.PROPERTY.READ, path: '/settings' },
    { acl: ACL.TEMPLATE.READ, path: '/campaigns/mail/template' },
  ];
  const match = routes.find((r) => acls.includes(r.acl));
  return match ? match.path : '/401';
};

const Home = () => {
  // ** Hooks
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    if (auth.user && auth.user.role) {
      const homeRoute = getHomeRoute(auth.user.role, auth.user.acls);

      // Redirect user to Home URL
      router.replace(homeRoute);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <Spinner />;
};

export default Home;
