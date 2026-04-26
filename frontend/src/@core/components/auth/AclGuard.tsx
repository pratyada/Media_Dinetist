// ** React Imports
import { ReactNode } from 'react';

// ** Next Imports
import { useRouter } from 'next/router';

// ** Types

// ** Context Imports

// ** Config Import

// ** Component Import
import BlankLayout from 'src/@core/layouts/BlankLayout';
import NotAuthorized from 'src/pages/401';

// ** Hooks
import { useAuth } from 'src/hooks/useAuth';

interface AclGuardProps {
  children: ReactNode;
  guestGuard: boolean;
  aclAbilities: string[];
}

const AclGuard = (props: AclGuardProps) => {
  // ** Props
  const { aclAbilities, children, guestGuard } = props;

  // ** Hooks
  const auth = useAuth();
  const router = useRouter();

  // If guestGuard is true and user is not logged in or its an error page, render the page without checking access
  if (
    guestGuard ||
    router.route === '/404' ||
    router.route === '/500' ||
    router.route === '/' ||
    aclAbilities.filter((aclAbility) => !auth.user?.acls.includes(aclAbility))
      .length === 0
  ) {
    return <>{children}</>;
  }

  // Render Not Authorized component if the current user has limited access
  return (
    <BlankLayout>
      <NotAuthorized />
    </BlankLayout>
  );
};

export default AclGuard;
