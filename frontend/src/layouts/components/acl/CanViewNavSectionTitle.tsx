// ** React Imports
import { ReactNode } from 'react';

// ** Component Imports

// ** Types
import { NavSectionTitle } from 'src/@core/layouts/types';
import { useAuth } from 'src/hooks/useAuth';

interface Props {
  children: ReactNode;
  navTitle?: NavSectionTitle;
}

const CanViewNavSectionTitle = (props: Props) => {
  // ** Props
  const { children, navTitle } = props;

  // ** Hook
  const auth = useAuth();

  return !navTitle?.acl ||
    navTitle.acl.filter((item1) => !auth.user?.acls.includes(item1)).length ===
      0 ? (
    <>{children}</>
  ) : null;
};

export default CanViewNavSectionTitle;
