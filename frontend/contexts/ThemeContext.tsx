// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export const THEME_OPTIONS = [
	{ value: 'monochrome', en: 'Black & White', zh: '黑白' },
	{ value: 'ocean', en: 'Ocean', zh: '海洋藍' },
	{ value: 'violet', en: 'Violet', zh: '紫羅蘭' },
	{ value: 'forest', en: 'Forest', zh: '森林綠' },
	{ value: 'sky', en: 'Sky', zh: '天空藍' },
	{ value: 'navy', en: 'Navy', zh: '深海藍' },
	{ value: 'cyan', en: 'Cyan', zh: '青藍' },
	{ value: 'teal', en: 'Teal', zh: '青綠' },
	{ value: 'emerald', en: 'Emerald', zh: '祖母綠' },
	{ value: 'lime', en: 'Lime', zh: '萊姆綠' },
	{ value: 'olive', en: 'Olive', zh: '橄欖綠' },
	{ value: 'indigo', en: 'Indigo', zh: '靛藍' },
	{ value: 'royal', en: 'Royal Blue', zh: '皇家藍' },
	{ value: 'lavender', en: 'Lavender', zh: '薰衣草' },
	{ value: 'orchid', en: 'Orchid', zh: '蘭紫' },
	{ value: 'plum', en: 'Plum', zh: '梅紫' },
	{ value: 'rose', en: 'Rose', zh: '玫瑰紅' },
	{ value: 'pink', en: 'Pink', zh: '粉紅' },
	{ value: 'fuchsia', en: 'Fuchsia', zh: '洋紅' },
	{ value: 'coral', en: 'Coral', zh: '珊瑚橙' },
	{ value: 'orange', en: 'Orange', zh: '橙色' },
	{ value: 'amber', en: 'Amber', zh: '琥珀' },
	{ value: 'yellow', en: 'Sunflower', zh: '向日葵' },
	{ value: 'red', en: 'Crimson', zh: '深紅' },
	{ value: 'wine', en: 'Wine', zh: '酒紅' },
	{ value: 'coffee', en: 'Coffee', zh: '咖啡棕' },
	{ value: 'copper', en: 'Copper', zh: '古銅' },
	{ value: 'sand', en: 'Sand', zh: '沙漠金' },
	{ value: 'slate', en: 'Slate', zh: '岩灰藍' },
	{ value: 'graphite', en: 'Graphite', zh: '石墨灰' },
] as const;

export type ThemeName = (typeof THEME_OPTIONS)[number]['value'];

const STORAGE_KEY = 'visionhub-theme';
const THEMES: readonly ThemeName[] = THEME_OPTIONS.map((option) => option.value);

type ThemeContextValue = {
	theme: ThemeName;
	setTheme: (theme: ThemeName) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
	const [theme, setThemeState] = useState<ThemeName>('monochrome');

	useEffect(() => {
		const saved = window.localStorage.getItem(STORAGE_KEY) as ThemeName | null;
		if (saved && THEMES.includes(saved)) {
			window.queueMicrotask(() => setThemeState(saved));
		}
	}, []);

	useEffect(() => {
		document.documentElement.dataset.theme = theme;
	}, [theme]);

	const setTheme = (next: ThemeName) => {
		setThemeState(next);
		window.localStorage.setItem(STORAGE_KEY, next);
		document.documentElement.dataset.theme = next;
	};

	const value = useMemo(() => ({ theme, setTheme }), [theme]);

	return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
	const context = useContext(ThemeContext);
	if (!context) throw new Error('useTheme must be used inside ThemeProvider');
	return context;
};
