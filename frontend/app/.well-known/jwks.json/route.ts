// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

export const GET = (): Response =>
	Response.json(
		{ keys: [] },
		{
			headers: {
				'Cache-Control': 'public, max-age=3600',
			},
		},
	);
