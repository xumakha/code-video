/**
 * explainer-video · core/render/python.mjs
 * Cross-platform Python interpreter name. On Windows, `python3` usually resolves to the
 * Microsoft Store stub, so default to `python` there. Override with the PYTHON env var.
 */
export const PYTHON = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
