import { describe, it, expect } from 'vitest';
import { isImageFile, isDocumentFile, buildPayloadFiles, type ChatFile } from './chatFiles';

describe('chatFiles utils', () => {
	describe('isImageFile - 图片文件识别', () => {
		it('type === "image" 时返回 true', () => {
			expect(isImageFile({ type: 'image' })).toBe(true);
		});

		it('content_type 以 "image/" 开头时返回 true', () => {
			expect(isImageFile({ content_type: 'image/png' })).toBe(true);
			expect(isImageFile({ content_type: 'image/jpeg' })).toBe(true);
		});

		it('非图片文件返回 false', () => {
			expect(isImageFile({ type: 'doc' })).toBe(false);
			expect(isImageFile({ content_type: 'application/pdf' })).toBe(false);
		});
	});

	describe('isDocumentFile - 文档文件识别', () => {
		it('文档类型返回 true', () => {
			expect(isDocumentFile({ type: 'doc' })).toBe(true);
			expect(isDocumentFile({ type: 'text' })).toBe(true);
			expect(isDocumentFile({ type: 'note' })).toBe(true);
		});

		it('type === "file" 且不是图片时返回 true', () => {
			expect(isDocumentFile({ type: 'file', content_type: 'application/pdf' })).toBe(true);
		});

		it('图片文件返回 false', () => {
			expect(isDocumentFile({ type: 'image' })).toBe(false);
			expect(isDocumentFile({ content_type: 'image/jpeg' })).toBe(false);
		});

		it('type === "file" 但实际是图片时返回 false', () => {
			expect(isDocumentFile({ type: 'file', content_type: 'image/png' })).toBe(false);
		});
	});

	describe('buildPayloadFiles - 合并与去重', () => {
		it('合并 chatFiles 和 userMessageFiles', () => {
			const chatFiles: ChatFile[] = [{ id: '1', type: 'doc' }];
			const userMessageFiles: ChatFile[] = [{ id: '2', type: 'doc' }];

			const result = buildPayloadFiles(chatFiles, userMessageFiles);
			expect(result).toHaveLength(2);
			expect(result?.map((f) => f.id)).toEqual(['1', '2']);
		});

		it('合并后去重', () => {
			const chatFiles: ChatFile[] = [{ id: '1', type: 'doc', name: 'test.pdf' }];
			const userMessageFiles: ChatFile[] = [{ id: '1', type: 'doc', name: 'test.pdf' }];

			const result = buildPayloadFiles(chatFiles, userMessageFiles);
			expect(result).toHaveLength(1);
		});

		it('userMessageFiles 中的图片文件不会进入 payload', () => {
			const chatFiles: ChatFile[] = [{ id: '1', type: 'doc' }];
			const userMessageFiles: ChatFile[] = [
				{ id: '2', type: 'doc' },
				{ id: '3', type: 'image' },
				{ id: '4', content_type: 'image/png' }
			];

			const result = buildPayloadFiles(chatFiles, userMessageFiles);
			expect(result?.map((f) => f.id)).toEqual(['1', '2']);
			expect(result?.every((f) => f.id !== '3' && f.id !== '4')).toBe(true);
		});

		it('无有效文件时返回 undefined', () => {
			expect(buildPayloadFiles([])).toBeUndefined();
			expect(buildPayloadFiles([], [{ type: 'image' }])).toBeUndefined();
		});
	});
});
