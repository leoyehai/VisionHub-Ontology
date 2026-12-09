// SPDX-FileCopyrightText: Copyright (c) 2024-2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { config } from 'dotenv';
import { defineConfig } from 'prisma/config';

config({ path: '../.env' });

const user = process.env.POSTGRES_USER ?? process.env.PGUSER ?? 'postgres';
const password = process.env.POSTGRES_PASSWORD ?? process.env.PGPASSWORD ?? '';
const host = process.env.POSTGRES_HOST ?? process.env.PGHOST ?? 'localhost';
const port = process.env.POSTGRES_PORT ?? process.env.PGPORT ?? '5432';
const database = process.env.POSTGRES_DATABASE ?? process.env.PGDATABASE ?? 'auto_ontology';
const sslmode = process.env.POSTGRES_SSLMODE ?? process.env.PGSSLMODE;
const clientEncoding = process.env.POSTGRES_CLIENT_ENCODING ?? process.env.PGCLIENTENCODING;
const params = new URLSearchParams({ schema: 'frontend' });
if (sslmode) params.set('sslmode', sslmode);
if (clientEncoding) params.set('client_encoding', clientEncoding);

export default defineConfig({
	schema: 'prisma/schema.prisma',
	migrations: {
		path: 'prisma/migrations',
	},
	datasource: {
		// `?schema=frontend` is load-bearing. Prisma issues unqualified DDL and
		// lets the connection's search_path decide where it lands; without this
		// the tables follow the server default, which resolves `"$user"` to the
		// `auto_ontology` schema because the role is also called `auto_ontology`.
		// Credentials are percent-encoded so a password with `@`, `:`, `/` or a
		// space doesn't split the URL.
		url: `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}?${params.toString()}`,
	},
});
