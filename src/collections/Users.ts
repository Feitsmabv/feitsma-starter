import { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  access: {
    read: () => true,
    create: ({ req }) => req.user?.role === 'admin' || false,
    update: ({ req, data }) => req.user?.role === 'admin' || req.user?.id === data.id,
    delete: ({ req }) => req.user?.role === 'admin' || false,
    admin: ({ req }) => req.user?.role === 'admin' || false,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'role',
      type: 'select',
      defaultValue: 'editor',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      admin: {
        position: 'sidebar',
      },
      access: {
        read: () => true,
        create: ({ req }) => req.user?.role === 'admin' || false,
        update: ({ req }) => req.user?.role === 'admin' || false,
      },
    },
  ],
}
