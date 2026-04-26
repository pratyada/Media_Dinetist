// ** React Imports
import { ReactNode } from 'react';

// ** Component Imports

// ** Types
import { NavLink } from 'src/@core/layouts/types';
import { useAuth } from 'src/hooks/useAuth';

interface Props {
  navLink?: NavLink;
  children: ReactNode;
}

const CanViewNavLink = (props: Props) => {
  // ** Props
  const { children, navLink } = props;

  // ** Hook
  const auth = useAuth();

  return !navLink?.acl ||
    navLink.acl.filter((item1) => !auth.user?.acls.includes(item1)).length ===
      0 ? (
    <>{children}</>
  ) : null;
};

export default CanViewNavLink;
