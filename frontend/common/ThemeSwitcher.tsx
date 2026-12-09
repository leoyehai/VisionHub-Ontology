// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { THEME_OPTIONS, useTheme, type ThemeName } from '@/contexts/ThemeContext';

export const ThemeSwitcher = () => {
	const { theme, setTheme } = useTheme();
	const { language } = useLanguage();

	return (
		<select
			value={theme}
			onChange={(event) => setTheme(event.target.value as ThemeName)}
			aria-label={language === 'zh-TW' ? '佈景主題' : 'Color theme'}
			className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-xs text-body outline-none focus:ring-2 focus:ring-[var(--theme-accent)]/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
		>
			{THEME_OPTIONS.map((option) => (
				<option key={option.value} value={option.value}>
					{language === 'zh-TW' ? option.zh : option.en}
				</option>
			))}
		</select>
	);
};
