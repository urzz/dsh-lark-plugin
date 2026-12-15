import type { SubprocessRuntime, SubprocessOutputRead } from '@deepseek-ai/dsh-subprocess';
export interface RunnerOptions {
    executable: string;
    /** Plugin-owned profile; never accepted from model arguments. */
    profile?: string;
    /** Host-only fixed application initialization. */
    allowConfig?: boolean;
    cwd: string;
    timeoutMs: number;
    maxOutputBytes: number;
    /** Internal runner for fixed auth argv only; never exposed by lark_cli. */
    allowAuth?: boolean;
}
export interface CliResult {
    status: 'success' | 'failed' | 'unknown';
    exitCode: number | null;
    data?: any;
    stdout?: string;
    stderr?: string;
    reason?: string;
    partialSuccess?: boolean;
    timedOut?: boolean;
    cancelled?: boolean;
    lossy?: boolean;
    output?: {
        stdout: CollectedOutput;
        stderr: CollectedOutput;
    };
}
/** 使用 rc.2 的真实子进程契约，避免本地镜像掩盖 API 变化。 */
export type CollectedOutput = {
    [Key in keyof SubprocessOutputRead]: SubprocessOutputRead[Key];
};
export type RunnerSubprocess = Pick<SubprocessRuntime, 'resolveExecutable' | 'spawn'>;
/** Validate at the argv boundary; all remaining values go to the CLI literally. */
export declare function prepareArgs(args: string[]): string[];
/** Execute once, without a shell or automatic retries, using DSH-managed processes. */
export declare function createRunner(subprocess: RunnerSubprocess, options: RunnerOptions): (args: string[], stdin?: string, signal?: AbortSignal) => Promise<CliResult>;
