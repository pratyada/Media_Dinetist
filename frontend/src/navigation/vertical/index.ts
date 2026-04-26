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
import { VerticalNavItemsType } from 'src/@core/layouts/types';
import { ACL } from 'src/@core/utils/acl';

const navigation = (): VerticalNavItemsType => {
  return [
    {
      title: 'Dashboard',
      icon: HomeOutline,
      path: '/home',
      acl: [ACL.HOME.READ],
    },

    // ── Content & Social ────────────────────────────────────────────────
    {
      sectionTitle: 'Content',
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
      title: 'Guide',
      icon: BullhornOutline,
      path: '/campaigns/social/guide',
      acl: [ACL.CONTENT.READ],
    },

    // ── Email Marketing ─────────────────────────────────────────────────
    {
      sectionTitle: 'Email',
    },
    {
      title: 'Templates',
      icon: EmailOutline,
      path: '/campaigns/mail/template',
      acl: [ACL.TEMPLATE.READ],
    },
    {
      title: 'Analytics',
      icon: EmailOutline,
      path: '/campaigns/mail/analytics',
      acl: [ACL.TEMPLATE.READ_ANALYTICS],
    },

    // ── People ──────────────────────────────────────────────────────────
    {
      sectionTitle: 'People',
    },
    {
      title: 'Contacts',
      icon: AccountGroupOutline,
      path: '/contacts',
      acl: [ACL.CONTACT.READ],
    },

    // ── Administration ──────────────────────────────────────────────────
    {
      sectionTitle: 'Administration',
    },
    {
      title: 'Manage',
      icon: AccountGroupOutline,
      path: '/manage',
      children: [
        {
          title: 'Users',
          path: '/manage/user',
          icon: AccountGroupOutline,
        },
      ],
    },
    {
      title: 'Settings',
      icon: CogOutline,
      path: '/settings',
      acl: [ACL.PROPERTY.READ],
    },
  ];
};

export default navigation;
