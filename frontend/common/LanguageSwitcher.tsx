// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

'use client';

import { useLanguage } from '@/contexts/LanguageContext';

export const LanguageSwitcher = () => {
	const { language, setLanguage, t } = useLanguage();

	return (
		<label className="flex items-center gap-1.5 text-xs text-secondary dark:text-zinc-400">
			<span className="sr-only">{t('language.label', 'Language')}</span>
			<select
				value={language}
				onChange={(event) => setLanguage(event.target.value as 'en' | 'zh-TW')}
				aria-label={t('language.label', 'Language')}
				className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-body outline-none focus:ring-2 focus:ring-[var(--theme-accent)]/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
			>
				<option value="en">{t('language.english', 'English')}</option>
				<option value="zh-TW">{t('language.traditionalChinese', '繁體中文')}</option>
			</select>
		</label>
	);
};
