export const ACL = {
  HOME: {
    READ: 'LIST_DASHBOARD',
  },
  CONTACT: {
    READ: 'LIST_CONTACT',
    ADD: 'ADD_CONTACT',
    UPDATE: 'UPDATE_CONTACT',
    DELETE: 'DELETE_CONTACT',
  },
  PROPERTY: {
    READ: 'LIST_PROPERTY',
    UPDATE: 'UPDATE_PROPERTY',
  },
  TEMPLATE: {
    READ: 'LIST_TEMPLATE',
    ADD: 'ADD_TEMPLATE',
    UPDATE: 'UPDATE_TEMPLATE',
    DELETE: 'DELETE_TEMPLATE',
    SEND: 'SEND_TEMPLATE',
    READ_ANALYTICS: 'READ_TEMPLATE_ANALYTICS',
  },
  SOCIAL_ACCOUNT: {
    READ: 'LIST_SOCIAL_ACCOUNT',
    ADD: 'ADD_SOCIAL_ACCOUNT',
    UPDATE: 'UPDATE_SOCIAL_ACCOUNT',
    DELETE: 'DELETE_SOCIAL_ACCOUNT',
  },
  ASSET: {
    READ: 'LIST_ASSET',
    ADD: 'ADD_ASSET',
    UPDATE: 'UPDATE_ASSET',
    DELETE: 'DELETE_ASSET',
  },
  CONTENT: {
    READ: 'LIST_CONTENT',
    ADD: 'ADD_CONTENT',
    UPDATE: 'UPDATE_CONTENT',
    DELETE: 'DELETE_CONTENT',
    APPROVE: 'APPROVE_CONTENT',
    PUBLISH: 'PUBLISH_CONTENT',
    MOVE: 'MOVE_CONTENT',
  },
};

export const ACLS = [
  {
    name: 'Home',
    acls: [
      {
        name: 'View',
        ACL: ACL.HOME.READ,
      },
    ],
  },
  {
    name: 'Contacts',
    acls: [
      {
        name: 'View',
        ACL: ACL.CONTACT.READ,
      },
      {
        name: 'Add',
        ACL: ACL.CONTACT.ADD,
      },
      {
        name: 'Update',
        ACL: ACL.CONTACT.UPDATE,
      },
      {
        name: 'Delete',
        ACL: ACL.CONTACT.DELETE,
      },
    ],
  },
  {
    name: 'Settings',
    acls: [
      {
        name: 'View',
        ACL: ACL.PROPERTY.READ,
      },
      {
        name: 'Update',
        ACL: ACL.PROPERTY.UPDATE,
      },
    ],
  },
  {
    name: 'Templates',
    acls: [
      {
        name: 'View',
        ACL: ACL.TEMPLATE.READ,
      },
      {
        name: 'Add',
        ACL: ACL.TEMPLATE.ADD,
      },
      {
        name: 'Update',
        ACL: ACL.TEMPLATE.UPDATE,
      },
      {
        name: 'Delete',
        ACL: ACL.TEMPLATE.DELETE,
      },
      {
        name: 'Send',
        ACL: ACL.TEMPLATE.SEND,
      },
      {
        name: 'Analytics',
        ACL: ACL.TEMPLATE.READ_ANALYTICS,
      },
    ],
  },
  {
    name: 'Social Accounts',
    acls: [
      { name: 'View', ACL: ACL.SOCIAL_ACCOUNT.READ },
      { name: 'Add', ACL: ACL.SOCIAL_ACCOUNT.ADD },
      { name: 'Delete', ACL: ACL.SOCIAL_ACCOUNT.DELETE },
    ],
  },
  {
    name: 'Assets',
    acls: [
      { name: 'View', ACL: ACL.ASSET.READ },
      { name: 'Add', ACL: ACL.ASSET.ADD },
      { name: 'Update', ACL: ACL.ASSET.UPDATE },
      { name: 'Delete', ACL: ACL.ASSET.DELETE },
    ],
  },
  {
    name: 'Content',
    acls: [
      { name: 'View', ACL: ACL.CONTENT.READ },
      { name: 'Add', ACL: ACL.CONTENT.ADD },
      { name: 'Update', ACL: ACL.CONTENT.UPDATE },
      { name: 'Delete', ACL: ACL.CONTENT.DELETE },
      { name: 'Approve', ACL: ACL.CONTENT.APPROVE },
      { name: 'Publish', ACL: ACL.CONTENT.PUBLISH },
      { name: 'Move Pipeline', ACL: ACL.CONTENT.MOVE },
    ],
  },
];
