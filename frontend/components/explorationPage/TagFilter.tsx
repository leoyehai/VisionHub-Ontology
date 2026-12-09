// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { tagsApi } from '@/api/tags';
import { Button, SelectButton } from '@/common/Button';
import { Icon, IconName } from '@/common/icons';
import { Popover } from '@/common/Popover';
import { ButtonTheme, SelectButtonTheme, Size } from '@/enums/button';
import { PopoverAlign } from '@/enums/popover';
import type { TagChip } from '@/types/tags';

export type TagFilterProps = {
	selected: string[];
	zoneIds: string[];
	onChange: (selected: string[]) => void;
};

export const TagFilter = ({ selected, zoneIds, onChange }: TagFilterProps) => {
	const [tags, setTags] = useState<TagChip[]>([]);
	const [loadedZoneKey, setLoadedZoneKey] = useState<string | null>(null);
	const [failed, setFailed] = useState(false);
	const selectedRef = useRef(selected);
	const zoneKey = [...zoneIds].sort().join(',');
	const loading = loadedZoneKey !== zoneKey;

	useEffect(() => {
		selectedRef.current = selected;
	}, [selected]);

	useEffect(() => {
		let cancelled = false;
		void tagsApi.getAll({ zoneIds }).then((response) => {
			if (cancelled) return;
			setFailed(response.error === true);
			const nextTags = (response.data ?? [])
				.map((tag) => ({ id: tag.id, name: tag.name }))
				.sort((a, b) => a.name.localeCompare(b.name));
			setTags(nextTags);
			const available = new Set(nextTags.map((tag) => tag.id));
			const held = selectedRef.current;
			const nextSelected = held.filter((id) => available.has(id));
			if (nextSelected.length !== held.length) onChange(nextSelected);
			setLoadedZoneKey(zoneKey);
		});
		return () => {
			cancelled = true;
		};
	}, [onChange, zoneIds, zoneKey]);

	const selectedSet = useMemo(() => new Set(selected), [selected]);
	const selectedNames = tags.filter((tag) => selectedSet.has(tag.id)).map((tag) => tag.name);
	const summary =
		selected.length === 0
			? 'All tags'
			: selected.length === 1
				? (selectedNames[0] ?? '1 tag')
				: `${selected.length} tags`;
	const emptyMessage = failed
		? 'Could not load tags'
		: loading
			? 'Loading tags…'
			: tags.length === 0
				? zoneIds.length > 0
					? 'No tags are available in the selected zones'
					: 'No tags are available'
				: null;

	const toggle = (id: string) => {
		const next = new Set(selectedSet);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		onChange([...next]);
	};

	return (
		<Popover
			className="w-40"
			align={PopoverAlign.Right}
			panelClassName="w-72 p-1"
			trigger={({ open, toggle: togglePanel }) => (
				<div className="rounded-lg shadow-md">
					<SelectButton
						theme={SelectButtonTheme.SelectField}
						onClick={togglePanel}
						aria-expanded={open}
						aria-label="Filter by tag"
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
							Filter By Tag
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
							{tags.map((tag) => (
								<label
									key={tag.id}
									className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-sm text-heading hover:bg-zinc-100/90 dark:text-zinc-200 dark:hover:bg-zinc-800/70"
								>
									<input
										type="checkbox"
										checked={selectedSet.has(tag.id)}
										onChange={() => toggle(tag.id)}
										className="h-4 w-4 rounded border-zinc-300 text-[var(--theme-accent)] focus:ring-[var(--theme-accent)]/40 dark:border-zinc-600"
									/>
									<span className="truncate">{tag.name}</span>
								</label>
							))}
						</div>
					)}
				</div>
			)}
		</Popover>
	);
};
