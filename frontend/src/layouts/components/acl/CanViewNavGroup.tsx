// ** React Imports
import { ReactNode } from 'react';

// ** Types
import { NavGroup } from 'src/@core/layouts/types';
import { useAuth } from 'src/hooks/useAuth';

interface Props {
  navGroup?: NavGroup;
  children: ReactNode;
}

const CanViewNavGroup = (props: Props) => {
  // ** Props
  const { children, navGroup } = props;

  // ** Hook
  const auth = useAuth();

  const canViewMenuGroup = (item: NavGroup): boolean => {
    const hasAnyVisibleChild = item.children?.some(
      (i: NavGroup) =>
        i.acl?.filter((item) => !auth.user?.acls.includes(item)).length === 0 ||
        canViewMenuGroup(i),
    );

    return !!(
      item.acl?.filter((item1) => !auth.user?.acls.includes(item1)).length ===
        0 || hasAnyVisibleChild
    );
  };

  return navGroup && canViewMenuGroup(navGroup) ? <>{children}</> : null;
};

export default CanViewNavGroup;
