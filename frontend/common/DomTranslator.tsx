// SPDX-FileCopyrightText: Copyright (c) 2026, NVIDIA CORPORATION & AFFILIATES.
// All rights reserved.
// SPDX-License-Identifier: Apache-2.0

'use client';

import { useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

const PHRASES: Record<string, string> = {
	Actions: '操作',
	Analytics: '使用者分析',
	Chat: '對話',
	Discovery: '探索',
	'Business Glossary': '商業詞彙庫',
	Analysis: '分析',
	Exploration: '關聯探索',
	'All Data': '所有資料',
	Settings: '設定',
	Add: '新增',
	'Add Definition': '新增定義',
	'Add Description': '新增說明',
	'Add Short Description': '新增簡短說明',
	'Add tag': '新增標籤',
	Admin: '管理員',
	All: '全部',
	'All zones': '所有領域',
	'All tags': '所有標籤',
	Apply: '套用',
	'Apply Changes': '套用變更',
	Applying: '套用中',
	'Applying…': '套用中…',
	Back: '返回',
	'Back to Tags': '返回標籤',
	Cancel: '取消',
	'Chart data': '圖表資料',
	Clear: '清除',
	'Clear search': '清除搜尋',
	Close: '關閉',
	Column: '欄位',
	'Column Attribute': '欄位屬性',
	'Column Attributes': '欄位屬性',
	Columns: '欄位',
	'Connection wizard steps': '連線精靈步驟',
	Connections: '連線',
	Create: '建立',
	'Create Group': '建立群組',
	'Create New Connection': '建立新連線',
	'Create New SQL Attribute': '建立 SQL 屬性',
	'Create New Tag': '建立新標籤',
	'Create New Zone': '建立新領域',
	'Create password': '建立密碼',
	'Create token': '建立權杖',
	'Create Zone': '建立領域',
	Created: '建立時間',
	'Created By': '建立者',
	'Created Date': '建立日期',
	'Creating…': '建立中…',
	'Custom Analysis': '自訂分析',
	'Custom Prompts': '自訂提示',
	Data: '資料',
	'Data Type': '資料型別',
	Database: '資料庫',
	Databases: '資料庫',
	Default: '預設',
	Delete: '刪除',
	'Delete All': '全部刪除',
	'Delete Conversation': '刪除對話',
	'Delete Group': '刪除群組',
	'Delete provider': '刪除供應者',
	'Delete Rule': '刪除規則',
	'Delete Rule Only': '僅刪除規則',
	'Delete SQL Attribute': '刪除 SQL 屬性',
	'Delete Tag': '刪除標籤',
	'Delete User': '刪除使用者',
	'Delete Zone': '刪除領域',
	Description: '說明',
	'Description (Optional)': '說明（選填）',
	'Dismiss notification': '關閉通知',
	Download: '下載',
	'Download the Chart Data as CSV': '將圖表資料下載為 CSV',
	'Download the Query Results as CSV': '將查詢結果下載為 CSV',
	Edit: '編輯',
	'Edit Group': '編輯群組',
	'Edit user': '編輯使用者',
	'Edit Zone': '編輯領域',
	Email: '電子郵件',
	Empty: '空白',
	Error: '錯誤',
	Export: '匯出',
	Exporting: '匯出中',
	'Exporting…': '匯出中…',
	Failed: '失敗',
	Filter: '篩選',
	'Filter by database': '依資料庫篩選',
	'Filter by zone': '依領域篩選',
	'Filter By Zone': '依領域篩選',
	'Filter By Tag': '依標籤篩選',
	'No tags are available': '無可用標籤',
	'No zones are available': '無可用領域',
	'Filter by database or schema': '依資料庫或結構描述篩選',
	'Filter by object type': '依物件類型篩選',
	'Filter by tag': '依標籤篩選',
	Filtered: '已篩選',
	Finance: '財務',
	'Generating suggestion': '產生建議',
	Group: '群組',
	Groups: '群組',
	'Hide data': '隱藏資料',
	ID: 'ID',
	Import: '匯入',
	'Import Model': '匯入模型',
	'Include Ontology and Mapping': '包含本體與對應',
	'Loading…': '載入中…',
	Loading: '載入中',
	'Loading analytics': '載入使用分析',
	'Loading attribute columns': '載入屬性欄位',
	'Loading connection': '載入連線',
	'Loading conversations': '載入對話紀錄',
	'Loading custom prompts': '載入自訂提示',
	'Loading data workspace': '載入資料工作區',
	'Loading databases': '載入資料庫',
	'Loading details': '載入詳細資料',
	'Loading exploration': '載入關聯探索',
	'Loading glossary definitions': '載入詞彙定義',
	'Loading groups': '載入群組',
	'Loading invitations': '載入邀請',
	'Loading messages': '載入訊息',
	'Loading more': '載入更多',
	'Loading related entities': '載入相關實體',
	'Loading rules': '載入規則',
	'Loading sign-in options': '載入登入選項',
	'Loading SQL attributes': '載入 SQL 屬性',
	'Loading tagged items': '載入已標記項目',
	'Loading tags': '載入標籤',
	'Loading terms': '載入詞彙',
	'Loading users': '載入使用者',
	'Loading zones': '載入領域',
	Members: '成員',
	Name: '名稱',
	Next: '下一步',
	'Next Chart': '下一個圖表',
	'No Analysis Records Yet': '尚無分析紀錄',
	'No API Tokens Yet': '尚無 API 權杖',
	'No Attribute Columns': '無屬性欄位',
	'No catalog node is selected': '尚未選取目錄節點',
	'No Columns': '無欄位',
	'No Connection Found': '找不到連線',
	'No Connections Created Yet': '尚未建立連線',
	'No Conversations Yet': '尚無對話',
	'No Data Available': '無可用資料',
	'No Data Objects Found': '找不到資料物件',
	'No Databases Found': '找不到資料庫',
	'No Databases Found.': '找不到資料庫。',
	'No Databases to Select': '沒有可選取的資料庫',
	'No description': '無說明',
	'No Description': '無說明',
	'No Glossary Definitions Created Yet': '尚未建立詞彙定義',
	'No Groups Found': '找不到群組',
	'No Invitations': '無邀請',
	'No Prompt': '無提示',
	'No Related Entities': '無相關實體',
	'No Results': '無結果',
	'No Results Match Your Search': '沒有符合搜尋的結果',
	'No Rules Created Yet': '尚未建立規則',
	'No Rules Match Your Search': '沒有符合搜尋的規則',
	'No SQL Attributes': '無 SQL 屬性',
	'No SQL Queries': '無 SQL 查詢',
	'No suggestion available': '沒有可用建議',
	'No Tag Matches Your Search': '沒有符合搜尋的標籤',
	'No Tags Added': '尚未加入標籤',
	'No Tags Match Your Search': '沒有符合搜尋的標籤',
	'No Tags Yet': '尚無標籤',
	'No tags exist yet': '尚無標籤',
	'No Terms': '無詞彙',
	'No Terms Created Yet': '尚未建立詞彙',
	'No Terms Match Your Search': '沒有符合搜尋的詞彙',
	'No Terms Match This Filter': '沒有符合此篩選的詞彙',
	'No Users Found': '找不到使用者',
	'No users to add.': '沒有可加入的使用者。',
	'No Zones Found': '找不到領域',
	None: '無',
	'Nothing is tagged with this tag': '此標籤尚未套用至任何項目',
	'Nothing Selected Yet': '尚未選取項目',
	Objects: '物件',
	'Optional Description': '選填說明',
	Owner: '擁有者',
	Password: '密碼',
	'Pick Color': '選擇顏色',
	'Preparing download…': '準備下載中…',
	'Previous Chart': '上一個圖表',
	Raw: '原始',
	Ready: '就緒',
	Regenerate: '重新產生',
	'Regenerate Embeddings': '重新產生向量嵌入',
	Relationship: '關聯',
	'Remove Connection': '移除連線',
	'Remove selected file': '移除所選檔案',
	Rename: '重新命名',
	'Rename Rule': '重新命名規則',
	'Rename Tag': '重新命名標籤',
	Replace: '取代',
	'Replace Existing Data': '取代既有資料',
	Reset: '重設',
	'Reset password': '重設密碼',
	'Reset Semantic Layer': '重設語意層',
	'Reset View to Initial Position': '重設為初始視圖',
	'Revoke Token': '撤銷權杖',
	Role: '角色',
	Reasoning: '推理',
	Rule: '規則',
	Rules: '規則',
	Save: '儲存',
	'Save Changes': '儲存變更',
	'Save password': '儲存密碼',
	'Save provider': '儲存供應者',
	Saving: '儲存中',
	'Saving…': '儲存中…',
	Schema: '結構描述',
	Search: '搜尋',
	Source: '來源',
	Question: '問題',
	Timestamp: '時間戳記',
	User: '使用者',
	'Search in description': '搜尋說明內容',
	'Search In Description': '搜尋說明內容',
	'Search Is Unavailable': '無法搜尋',
	'Search result types': '搜尋結果類型',
	'Search Rules…': '搜尋規則…',
	'Search Tags…': '搜尋標籤…',
	'Search tags': '搜尋標籤',
	'Search tags…': '搜尋標籤…',
	'Search Terms…': '搜尋詞彙…',
	'Search terms': '搜尋詞彙',
	'Search…': '搜尋…',
	'Search VisionHub': '搜尋 VisionHub',
	'Semantic Compilation Failed': '語意編譯失敗',
	'Semantic Compilation Is Ready': '語意編譯已就緒',
	'Semantic Compilation Is Running': '語意編譯執行中',
	'Semantic Layer Not Ready': '語意層尚未就緒',
	'Send message': '傳送訊息',
	'Show data': '顯示資料',
	SQL: 'SQL',
	'SQL Attribute': 'SQL 屬性',
	'SQL Attributes': 'SQL 屬性',
	'SQL Code': 'SQL 程式碼',
	'Stop generation': '停止產生',
	Submit: '送出',
	Table: '資料表',
	Tables: '資料表',
	Tag: '標籤',
	Tags: '標籤',
	Term: '詞彙',
	Terms: '詞彙',
	'Thank You': '感謝您',
	'This tag could not be opened': '無法開啟此標籤',
	'Toggle sidebar': '切換側邊欄',
	'Type Rule Name': '輸入規則名稱',
	'Type Tag Name': '輸入標籤名稱',
	'Type a Value And Press Enter': '輸入值後按 Enter',
	Unassigned: '未指派',
	Upload: '上傳',
	'Upload a file': '上傳檔案',
	Users: '使用者',
	Viewer: '檢視者',
	'View Attribute Columns': '檢視屬性欄位',
	'View Columns': '檢視欄位',
	'View in Analysis': '在分析中檢視',
	'View in Data': '在資料中檢視',
	'View related Tables': '檢視相關資料表',
	'View related Terms': '檢視相關詞彙',
	'View Related Tables': '檢視相關資料表',
	'View SQL attributes': '檢視 SQL 屬性',
	'View SQL queries': '檢視 SQL 查詢',
	'View Term': '檢視詞彙',
	'View Terms': '檢視詞彙',
	'Zone actions': '領域操作',
	'Zone Name': '領域名稱',
	Zones: '領域',
	'Zoom in': '放大',
	'Zoom out': '縮小',
	'Ask a Question…': '請輸入問題…',
	'Attribute Name': '屬性名稱',
	'Name This Rule and Save It!': '命名並儲存此規則！',
	'Select or Search to Add a Tag…': '選取或搜尋以新增標籤…',
	'Enter Your Custom Prompt Prefix…': '輸入自訂提示前綴…',
	'Authorization Cancelled': '已取消授權',
	"Couldn't load analytics": '無法載入使用分析',
	"Couldn't download analytics": '無法下載使用分析',
	'Analytics are captured automatically when you send messages in a conversation.':
		'對話傳送訊息時會自動記錄使用分析。',
	"The semantic layer hasn't been created yet, so I can't answer questions.":
		'語意層尚未建立，因此目前無法回答問題。',
	'No databases were discovered for this connection. You can still create it and run ingest later.':
		'此連線未找到資料庫；仍可建立連線，稍後再執行擷取。',
	'Pick a database, schema, table, column, or field in the explorer to load metadata, descriptions, and related entities.':
		'請在探索器中選取資料庫、結構描述、資料表、欄位或屬性，以載入中繼資料、說明與相關實體。',
	'These terms no longer share a common table.': '這些詞彙目前已無共同資料表。',
	'Result counts are unavailable.': '無法取得結果數量。',
	'Terms, tables, columns, column attributes and SQL attributes carrying this tag will be listed here.':
		'使用此標籤的詞彙、資料表、欄位、欄位屬性與 SQL 屬性會列於此處。',
	'Default prompt prefixes automatically applied to all user prompts in this account':
		'此帳戶所有使用者提示會自動套用的預設提示前綴',
	'Create one to authenticate scripts and scheduled jobs against the VisionHub API.':
		'建立權杖以供腳本與排程工作驗證 VisionHub API。',
	'Because Replace Existing Data is on,': '因為已啟用「取代既有資料」，',
};

const ATTRIBUTES = ['placeholder', 'title', 'aria-label'] as const;
const originals = new WeakMap<Node, string>();
const attributeOriginals = new WeakMap<
	Element,
	Partial<Record<(typeof ATTRIBUTES)[number], string>>
>();

const isProtected = (node: Node): boolean => {
	const element = node instanceof Element ? node : node.parentElement;
	return Boolean(
		element?.closest('code, pre, script, style, textarea, input, [data-no-translate="true"]'),
	);
};

const translate = (value: string): string => {
	const leading = value.match(/^\s*/)?.[0] ?? '';
	const trailing = value.match(/\s*$/)?.[0] ?? '';
	const core = value.trim();
	return `${leading}${PHRASES[core] ?? core}${trailing}`;
};

export const translateUiText = (value: string): string => translate(value);

let originalDocumentTitle: string | null = null;

const translateDocumentTitle = (title: string): string =>
	Object.keys(PHRASES)
		.sort((a, b) => b.length - a.length)
		.reduce(
			(result, phrase) =>
				result.replace(
					new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'),
					PHRASES[phrase],
				),
			title,
		);

const translateTextNode = (node: Node, enabled: boolean): void => {
	if (node.nodeType !== Node.TEXT_NODE || isProtected(node)) return;
	if (!originals.has(node)) originals.set(node, node.textContent ?? '');
	const stored = originals.get(node) ?? '';
	const current = node.textContent ?? '';
	if (current !== stored && current !== translate(stored)) originals.set(node, current);
	const next = enabled ? translate(originals.get(node) ?? '') : (originals.get(node) ?? '');
	if (current !== next) node.textContent = next;
};

const translateElement = (element: Element, enabled: boolean): void => {
	if (isProtected(element) && !['INPUT', 'TEXTAREA'].includes(element.tagName)) return;
	const saved = attributeOriginals.get(element) ?? {};
	for (const attribute of ATTRIBUTES) {
		const value = element.getAttribute(attribute);
		const stored = saved[attribute];
		if (
			value != null &&
			(stored == null || (value !== stored && value !== translate(stored)))
		) {
			saved[attribute] = value;
		}
		const original = saved[attribute];
		if (original != null) {
			const next = enabled ? translate(original) : original;
			if (element.getAttribute(attribute) !== next) element.setAttribute(attribute, next);
		}
	}
	attributeOriginals.set(element, saved);
};

const translateTree = (root: Node, enabled: boolean): void => {
	if (root instanceof Element) translateElement(root, enabled);
	const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
	let node = walker.nextNode();
	while (node) {
		if (node instanceof Element) translateElement(node, enabled);
		else translateTextNode(node, enabled);
		node = walker.nextNode();
	}
};

export const DomTranslator = () => {
	const { language } = useLanguage();

	useEffect(() => {
		const enabled = language === 'zh-TW';
		const applyTitle = () => {
			const current = document.title;
			const translatedOriginal =
				originalDocumentTitle == null ? '' : translateDocumentTitle(originalDocumentTitle);
			if (
				originalDocumentTitle == null ||
				(current !== translatedOriginal && current !== originalDocumentTitle)
			) {
				originalDocumentTitle = current;
			}
			const next =
				enabled && originalDocumentTitle
					? translateDocumentTitle(originalDocumentTitle)
					: (originalDocumentTitle ?? current);
			if (current !== next) document.title = next;
		};
		applyTitle();
		translateTree(document.body, enabled);
		const observer = new MutationObserver((mutations) => {
			observer.disconnect();
			for (const mutation of mutations) {
				if (mutation.type === 'characterData') {
					const original = originals.get(mutation.target);
					if (original !== mutation.target.textContent)
						translateTextNode(mutation.target, enabled);
				} else if (mutation.type === 'attributes' && mutation.target instanceof Element) {
					translateElement(mutation.target, enabled);
				} else {
					mutation.addedNodes.forEach((node) => translateTree(node, enabled));
				}
			}
			observer.observe(document.body, {
				subtree: true,
				childList: true,
				characterData: true,
				attributes: true,
				attributeFilter: [...ATTRIBUTES],
			});
		});
		observer.observe(document.body, {
			subtree: true,
			childList: true,
			characterData: true,
			attributes: true,
			attributeFilter: [...ATTRIBUTES],
		});
		const titleElement = document.querySelector('title');
		const titleObserver = titleElement ? new MutationObserver(applyTitle) : null;
		titleObserver?.observe(titleElement!, {
			subtree: true,
			childList: true,
			characterData: true,
		});
		return () => {
			observer.disconnect();
			titleObserver?.disconnect();
		};
	}, [language]);

	return null;
};
