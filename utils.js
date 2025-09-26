export const getElement = e => document.querySelector(e);
export const getAllElements = e => Array.from(document.querySelectorAll(e));

export const output = getElement('#output');
export const preview = getElement('#preview');

export const tabOrder = ['html', 'css', 'js'];

export const STORAGE_KEY = "code_editor_storage"