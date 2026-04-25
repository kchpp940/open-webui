import equal from 'fast-deep-equal';

export type ChatFile = {
	type?: string;
	content_type?: string;
	status?: string;
	id?: string;
	[key: string]: any;
};

export const isImageFile = (file: ChatFile): boolean => {
	return file.type === 'image' || (file?.content_type ?? '').startsWith('image/');
};

export const isDocumentFile = (file: ChatFile): boolean => {
	const documentTypes = ['doc', 'text', 'note', 'chat', 'folder', 'collection'] as const;
	return (
		documentTypes.includes(file.type as any) ||
		(file.type === 'file' && !isImageFile(file))
	);
};

export const deduplicateFiles = (files: ChatFile[]): ChatFile[] => {
	return files.filter((item, index, array) => array.findIndex((i) => equal(i, item)) === index);
};

export const buildPayloadFiles = (
	chatFiles: ChatFile[],
	userMessageFiles: ChatFile[] = []
): ChatFile[] | undefined => {
	let files = structuredClone(chatFiles);

	files.push(...userMessageFiles.filter((file) => isDocumentFile(file)));

	files = deduplicateFiles(files);

	return files.length > 0 ? files : undefined;
};

export const extractDocumentFiles = (files: ChatFile[]): ChatFile[] => {
	return files.filter((file) => isDocumentFile(file));
};

export const getImageFiles = (files: ChatFile[]): ChatFile[] => {
	return files.filter((file) => isImageFile(file));
};

export const filterChatFilesByMessageFileIds = (
	chatFiles: ChatFile[],
	messageFiles: ChatFile[]
): ChatFile[] => {
	const messageFileIds = new Set(messageFiles.map((f) => f.id));
	return chatFiles.filter((item) => messageFileIds.has(item.id));
};

export const extractFilesFromMessages = (messages: ChatFile[]): ChatFile[] => {
	return messages.filter((message) => message.files).flatMap((message) => message.files);
};
