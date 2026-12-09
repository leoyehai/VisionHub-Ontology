// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSession } from '@/auth/auth-client';
import { zonesApi } from '@/api/zones';
import { Button, SelectButton } from '@/common/Button';
import { Icon, IconName } from '@/common/icons';
import { Popover } from '@/common/Popover';
import { ButtonTheme, SelectButtonTheme, Size } from '@/enums/button';
import { PopoverAlign } from '@/enums/popover';
import type { Zone } from '@/types/zones';

export type ZoneFilterProps = {
	selected: string[];
	onChange: (selected: string[]) => void;
};

export const ZoneFilter = ({ selected, onChange }: ZoneFilterProps) => {
	const { data } = useSession();
	const [zones, setZones] = useState<Zone[]>([]);
	const [loading, setLoading] = useState(true);
	const [failed, setFailed] = useState(false);

	useEffect(() => {
		if (!data?.user.id) return undefined;
		let cancelled = false;
		void zonesApi.getAll(data.user.id).then((response) => {
			if (cancelled) return;
			setFailed(response.error === true);
			setZones((response.data ?? []).filter((zone) => zone.enabled));
			setLoading(false);
		});
		return () => {
			cancelled = true;
		};
	}, [data?.user.id]);

	const selectedSet = useMemo(() => new Set(selected), [selected]);
	const selectedLabels = zones
		.filter((zone) => selectedSet.has(zone.id))
		.map((zone) => zone.name);
	const summary =
		selected.length === 0
			? 'All zones'
			: selected.length === 1
				? (selectedLabels[0] ?? '1 zone')
				: `${selected.length} zones`;
	const emptyMessage = failed
		? 'Could not load zones'
		: loading
			? 'Loading zones…'
			: zones.length === 0
				? 'No zones are available'
				: null;

	const toggle = (id: string) => {
		const next = new Set(selectedSet);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		onChange([...next]);
	};

	return (
		<Popover
			className="w-44"
			align={PopoverAlign.Right}
			panelClassName="w-72 p-1"
			trigger={({ open, toggle: togglePanel }) => (
				<div className="rounded-lg shadow-md">
					<SelectButton
						theme={SelectButtonTheme.SelectField}
						onClick={togglePanel}
						aria-expanded={open}
						aria-label="Filter by zone"
					>
						<span className="flex min-w-0 items-center gap-2">
							<Icon
								name={IconName.Tag}
								className="h-4 w-4 shrink-0 text-secondary dark:text-zinc-400"
							/>
							<span className="truncate">{summary}</span>
							{selected.length > 0 && (
								<span
									className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--theme-accent)]"
									aria-hidden
								/>
							)}
						</span>
						<Icon
							name={IconName.ChevronRight}
							className="h-4 w-4 shrink-0 rotate-90 text-secondary dark:text-zinc-400"
						/>
					</SelectButton>
				</div>
			)}
		>
			{() => (
				<div className="flex flex-col">
					<div className="flex items-center justify-between gap-2 px-2 py-1">
						<span className="text-xs font-medium text-secondary dark:text-zinc-400">
							Filter By Zone
						</span>
						<Button
							theme={ButtonTheme.Minimal}
							size={Size.SMALL}
							type="button"
							onClick={() => onChange([])}
							disabled={selected.length === 0}
						>
							Select All
						</Button>
					</div>
					{emptyMessage != null ? (
						<p className="px-2 py-3 text-center text-xs text-secondary dark:text-zinc-400">
							{emptyMessage}
						</p>
					) : (
						<div className="max-h-80 overflow-y-auto">
							{zones.map((zone) => (
								<label
									key={zone.id}
									className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-heading hover:bg-zinc-100/90 dark:text-zinc-200 dark:hover:bg-zinc-800/70"
								>
									<input
										type="checkbox"
										checked={selectedSet.has(zone.id)}
										onChange={() => toggle(zone.id)}
										className="h-4 w-4 rounded border-zinc-300 text-[var(--theme-accent)] focus:ring-[var(--theme-accent)]/40 dark:border-zinc-600"
									/>
									<span
										className="h-3 w-3 shrink-0 rounded-full"
										style={{
											backgroundColor: zone.color ?? 'var(--theme-accent)',
										}}
									/>
									<span className="truncate">{zone.name}</span>
								</label>
							))}
						</div>
					)}
				</div>
			)}
		</Popover>
	);
};
