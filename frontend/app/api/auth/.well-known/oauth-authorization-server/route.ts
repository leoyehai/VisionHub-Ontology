// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { oauthProviderAuthServerMetadata } from '@better-auth/oauth-provider';
import { auth } from '@/auth/auth';

const metadata = oauthProviderAuthServerMetadata(auth);

export const GET = async (request: Request): Promise<Response> => {
	const response = await metadata(request);
	const body = await response.json();
	const appUrl = process.env.APP_URL?.replace(/\/+$/, '') ?? 'http://localhost:3000';

	return Response.json(
		{
			...body,
			jwks_uri: `${appUrl}/.well-known/jwks.json`,
		},
		{ headers: response.headers },
	);
};
