/**
 * Minimal typing of the JSON returned by Shadertoy's internal
 * `POST /shadertoy` endpoint. The real payload has more fields; we keep the
 * shape loose and only assert what we rely on.
 */
export interface ShaderRenderPass {
  inputs: unknown[];
  outputs: unknown[];
  code: string;
  name: string;
  description: string;
  type: string; // "image" | "buffer" | "common" | "sound" | "cubemap"
}

export interface ShaderInfo {
  id: string;
  date: string;
  viewed: number;
  name: string;
  username: string;
  description: string;
  likes: number;
  published: number;
  flags: number;
  usePreview: number;
  tags: string[];
  hasliked: number;
}

export interface Shader {
  ver: string;
  info: ShaderInfo;
  renderpass: ShaderRenderPass[];
}
