import { buildConfig } from 'payload';
import { postgresAdapter } from '@payloadcms/db-postgres';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import path from 'path';
import { fileURLToPath } from 'url';

import { Users } from './collections/Users';
import { Services } from './collections/Services';
import { Articles } from './collections/Articles';
import { Clients } from './collections/Clients';
import { Media } from './collections/Media';
import { SiteConfig } from './globals/SiteConfig';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve(dirname) }
  },
  collections: [Users, Services, Articles, Clients, Media],
  globals: [SiteConfig],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, '../payload-types.ts') },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || ''
    }
  }),
  localization: {
    locales: ['id', 'en', 'zh', 'ja', 'ko', 'ar'],
    defaultLocale: 'id',
    fallback: true
  }
});
