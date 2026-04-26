import { BullModule } from '@nestjs/bull';

export const QUEUES = {
  EMAIL: 'media-email',
  IMPORT_CONTACT: 'media-import-contact',
  TEMPLATE: 'media-template',
  CONTENT_PUBLISH: 'media-content-publish',
  TOKEN_REFRESH: 'media-token-refresh',
};

export const QueueModules = {
  EMAIL: BullModule.registerQueue({
    name: QUEUES.EMAIL,
  }),
  IMPORT_CONTACT: BullModule.registerQueue({
    name: QUEUES.IMPORT_CONTACT,
  }),
  TEMPLATE: BullModule.registerQueue({
    name: QUEUES.TEMPLATE,
  }),
  CONTENT_PUBLISH: BullModule.registerQueue({
    name: QUEUES.CONTENT_PUBLISH,
  }),
  TOKEN_REFRESH: BullModule.registerQueue({
    name: QUEUES.TOKEN_REFRESH,
  }),
};

export const ACLS_KEY = 'acls';

export const ROLE_KEY = 'role';

export const ACL_KEY = {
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

export const FILE_SIZE_LIMIT = 5 * 1024 * 1024;

export const SNS_MESSAGE_TYPE = {
  SubscriptionConfirmation: 'SubscriptionConfirmation',
  Notification: 'Notification',
  UnSubscriptionConfirmation: 'UnSubscriptionConfirmation',
};

export const SNS_MESSAGE_TYPE_VERIFICATION_FIELDS = {
  SubscriptionConfirmation: [
    'Message',
    'MessageId',
    'SubscribeURL',
    'Timestamp',
    'Token',
    'TopicArn',
    'Type',
  ],
  Notification: [
    'Message',
    'MessageId',
    'Subject',
    'Timestamp',
    'TopicArn',
    'Type',
  ],
  UnSubscriptionConfirmation: [
    'Message',
    'MessageId',
    'SubscribeURL',
    'Timestamp',
    'Token',
    'TopicArn',
    'Type',
  ],
};
