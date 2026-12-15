import z from '@deepseek-ai/schemastery';
import type { Context } from '@deepseek-ai/cordis';
export declare const inject: readonly ["tools", "subprocess", "skills"];
export declare const Config: z<NoInfer<Schemastery.ObjectS<NoInfer<{
    appId: z<string, string, "defined">;
    appSecret: z<string, string, "defined">;
    brand: z<"feishu" | "lark", "feishu" | "lark", "defined">;
    executable: z<string, string, "defined">;
    cwd: z<string, string, "defined">;
    timeoutMs: z<number, number, "defined">;
    maxOutputBytes: z<number, number, "defined">;
}>>>, NoInfer<Schemastery.ObjectT<NoInfer<{
    appId: z<string, string, "defined">;
    appSecret: z<string, string, "defined">;
    brand: z<"feishu" | "lark", "feishu" | "lark", "defined">;
    executable: z<string, string, "defined">;
    cwd: z<string, string, "defined">;
    timeoutMs: z<number, number, "defined">;
    maxOutputBytes: z<number, number, "defined">;
}>>>, "volatile-defined">;
export type Config = ReturnType<typeof Config>;
type PluginContext = Pick<Context, 'tools' | 'subprocess' | 'skills' | 'effect' | 'on' | 'fiber' | 'inject'>;
export declare function apply(ctx: PluginContext, config: Config): void;
export {};
