// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Language = 'en' | 'zh-TW';

const STORAGE_KEY = 'visionhub-language';

const translations = {
	en: {},
	'zh-TW': {
		'nav.chat': '對話',
		'nav.discovery': '探索',
		'nav.glossary': '詞彙庫',
		'nav.analysis': '分析',
		'nav.exploration': '關聯探索',
		'nav.data': '資料',
		'nav.analytics': '使用分析',
		'nav.settings': '設定',
		'search.placeholder': '搜尋…',
		'search.visionhub': '搜尋 VisionHub',
		'search.advanced': '進階搜尋',
		'user.version': '版本',
		'user.tokens': 'API 權杖',
		'user.signingOut': '登出中…',
		'user.signOut': '登出',
		'user.menu': '使用者選單',
		'login.loading': '載入登入選項',
		'login.sso': '使用 SSO 登入',
		'login.passwordOption': '使用密碼登入',
		'login.email': '電子郵件',
		'login.password': '密碼',
		'login.invalid': '電子郵件或密碼錯誤。',
		'login.submitting': '登入中…',
		'login.submit': '登入',
		'login.backSso': '返回 SSO',
		'chat.new': '新增對話',
		'chat.loading': '載入對話紀錄',
		'chat.none': '尚無對話',
		'chat.welcome.title': '提出一個問題',
		'chat.welcome.description': '輸入自然語言問題，系統會搜尋資料、建立 SQL 查詢並回傳結果。',
		'chat.loadingMessages': '載入訊息',
		'analytics.preparingDownload': '準備下載中…',
		'analytics.download': '下載',
		'settings.connections': '連線',
		'settings.zones': '領域',
		'settings.tags': '標籤',
		'settings.rules': '規則',
		'settings.pii': 'PII 設定',
		'settings.semanticInput': '語意輸入',
		'settings.users': '使用者',
		'settings.sso': '單一登入',
		'settings.compilation': '語意編譯',
		'settings.agent': '代理設定',
		'settings.importExport': '匯入／匯出',
		'settings.sections': '設定區段',
		'language.label': '語言',
		'language.english': 'English',
		'language.traditionalChinese': '繁體中文',
	},
} as const;

type TranslationKey = keyof (typeof translations)['zh-TW'];

type LanguageContextValue = {
	language: Language;
	setLanguage: (language: Language) => void;
	t: (key: TranslationKey, fallback: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
	const [language, setLanguageState] = useState<Language>('en');

	useEffect(() => {
		const saved = window.localStorage.getItem(STORAGE_KEY);
		if (saved === 'zh-TW' || saved === 'en') {
			window.queueMicrotask(() => setLanguageState(saved));
		}
	}, []);

	const setLanguage = (next: Language) => {
		setLanguageState(next);
		window.localStorage.setItem(STORAGE_KEY, next);
		document.documentElement.lang = next;
	};

	useEffect(() => {
		document.documentElement.lang = language;
	}, [language]);

	const value = useMemo<LanguageContextValue>(
		() => ({
			language,
			setLanguage,
			t: (key, fallback) =>
				language === 'zh-TW' ? (translations['zh-TW'][key] ?? fallback) : fallback,
		}),
		[language],
	);

	return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = (): LanguageContextValue => {
	const context = useContext(LanguageContext);
	if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
	return context;
};
