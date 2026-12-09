// SPDX-FileCopyrightText: Copyright (c) 2024-2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { PrismaClient } from '@/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function buildConnectionString(): string {
	const host = process.env.POSTGRES_HOST ?? process.env.PGHOST ?? 'localhost';
	const port = process.env.POSTGRES_PORT ?? process.env.PGPORT ?? '5432';
	const user = process.env.POSTGRES_USER ?? process.env.PGUSER;
	const password = process.env.POSTGRES_PASSWORD ?? process.env.PGPASSWORD;
	const database = process.env.POSTGRES_DATABASE ?? process.env.PGDATABASE;
	const sslmode = process.env.POSTGRES_SSLMODE ?? process.env.PGSSLMODE;
	const clientEncoding = process.env.POSTGRES_CLIENT_ENCODING ?? process.env.PGCLIENTENCODING;

	if (!user || !password || !database) {
		// `next build` evaluates the module graph (e.g. the Better Auth route)
		// but never opens a DB connection — all routes are dynamic. Return a
		// non-connecting placeholder so the build doesn't require Postgres env;
		// real values are still required at runtime.
		if (process.env.NEXT_PHASE === 'phase-production-build') {
			return 'postgresql://build:build@localhost:5432/build';
		}
		throw new Error(
			'POSTGRES_USER, POSTGRES_PASSWORD, and POSTGRES_DATABASE must be set in the root .env file',
		);
	}

	// Percent-encode the credentials: a password with `@`, `:`, `/` or a space
	// otherwise splits the URL (the driver reads part of it as the host).
	const params = new URLSearchParams();
	if (sslmode) params.set('sslmode', sslmode);
	if (clientEncoding) params.set('client_encoding', clientEncoding);
	const query = params.size > 0 ? `?${params.toString()}` : '';
	return `postgresql://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}/${database}${query}`;
}

function createPrismaClient(): PrismaClient {
	const adapter = new PrismaPg({ connectionString: buildConnectionString() });
	return new PrismaClient({ adapter });
}

/** Lazy singleton — only connects when first accessed at runtime, not at import/build time. */
export function getPrisma(): PrismaClient {
	const existing = globalForPrisma.prisma;
	if (existing) return existing;
	const client = createPrismaClient();
	globalForPrisma.prisma = client;
	return client;
}
