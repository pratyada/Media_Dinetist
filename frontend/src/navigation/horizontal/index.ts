// ** Icon imports
import {
  AccountGroupOutline,
  BullhornOutline,
  CalendarOutline,
  CogOutline,
  EmailOutline,
  HomeOutline,
  ImageOutline,
  ViewDashboardOutline,
} from 'mdi-material-ui';

// ** Type import
import { HorizontalNavItemsType } from 'src/@core/layouts/types';
import { ACL } from 'src/@core/utils/acl';

const navigation = (): HorizontalNavItemsType => [
  {
    title: 'Dashboard',
    icon: HomeOutline,
    path: '/home',
    acl: [ACL.HOME.READ],
  },
  {
    title: 'Pipeline',
    icon: ViewDashboardOutline,
    path: '/campaigns/social/pipeline',
    acl: [ACL.CONTENT.READ],
  },
  {
    title: 'Posts',
    icon: BullhornOutline,
    path: '/campaigns/social/posts',
    acl: [ACL.CONTENT.READ],
  },
  {
    title: 'Calendar',
    icon: CalendarOutline,
    path: '/campaigns/social/calendar',
    acl: [ACL.CONTENT.READ],
  },
  {
    title: 'Accounts',
    icon: AccountGroupOutline,
    path: '/campaigns/social/accounts',
    acl: [ACL.SOCIAL_ACCOUNT.READ],
  },
  {
    title: 'Assets',
    icon: ImageOutline,
    path: '/campaigns/social/assets',
    acl: [ACL.ASSET.READ],
  },
  {
    title: 'Templates',
    icon: EmailOutline,
    path: '/campaigns/mail/template',
    acl: [ACL.TEMPLATE.READ],
  },
  {
    title: 'Contacts',
    icon: AccountGroupOutline,
    path: '/contacts',
    acl: [ACL.CONTACT.READ],
  },
  {
    title: 'Settings',
    icon: CogOutline,
    path: '/settings',
    acl: [ACL.PROPERTY.READ],
  },
];

export default navigation;
