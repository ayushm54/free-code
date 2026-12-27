import { anthropic } from '@ai-sdk/anthropic';
import { openai } from '@ai-sdk/openai';
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import type { ProviderOptions } from "@ai-sdk/provider-utils";
import type { LanguageModel } from "ai";
import {
    findSupportedChatModel,
    type SupportedChatModel,
    type SupportedChatModelId,
    type SupportedProviders
} from '@freecode/shared';

type AnthropicModelId = Extract<SupportedChatModelId, { provider: "anthropic" }>["id"];
type OpenAIModelId = Extract<SupportedChatModelId, { provider: "openai" }>["id"];

export type ResolvedModel = {
    model: LanguageModel;
    provider: SupportedProviders;
    modelId: SupportedChatModelId;
    providerOptions?: ProviderOptions;
}

const ANTHROPIC_PROVIDER_OPTIONS: Partial<Record<AnthropicModelId, ProviderOptions>> = {
    "claude-opus-4-6": {
        anthropic: {
            thinking: {
                type: "enables",
                budgetTokens: 10000
            }
        }
    },
    "claude-sonnet-4-6": {
        anthropic: {
            thinking: {
                type: "enables",
                budgetTokens: 10000
            }
        }
    }
};

const OPENAI_PROVIDER_OPTIONS: Partial<Record<OpenAIModelId, ProviderOptions>> = {
    "gpt-5.4": {
        openai: {
            thinking: {
                reasoningSummary: "detailes"
            }
        }
    }
};


type LocalModel = Extract<SupportedChatModel, { provider: "local" }>;

// Keys under `local` are sent as-is in the request body to the mlx_vlm server
const LOCAL_PROVIDER_OPTIONS: Partial<Record<LocalModel["id"], ProviderOptions>> = {
    "gemma-4-26B-mlx-local": {
        local: {
            enable_thinking: true,
            thinking_budget: 10000
        }
    }
};

function assertUnsupportedProvider(provider: never): never {
    throw new Error(`Unsupported provider: ${provider}`);
}

function resolveAnthropicModel(modelId: AnthropicModelId): ResolvedModel {
    return {
        model: anthropic(modelId),
        provider: "anthropic",
        modelId,
        providerOptions: ANTHROPIC_PROVIDER_OPTIONS[modelId]
    };
}

function resolveOpenAIModel(modelId: OpenAIModelId): ResolvedModel {
    return {
        model: openai(modelId),
        provider: "openai",
        modelId,
        providerOptions: OPENAI_PROVIDER_OPTIONS[modelId]
    };
}

// Local OpenAI-compatible server (LM Studio / MLX), called via /v1/chat/completions
const localProvider = createOpenAICompatible({
    name: "local",
    baseURL: process.env.LOCAL_MODEL_BASE_URL ?? "http://localhost:8000/v1"
});

function resolveLocalModel(model: LocalModel): ResolvedModel {
    return {
        model: localProvider.chatModel(model.apiModelId),
        provider: "local",
        modelId: model.id,
        providerOptions: LOCAL_PROVIDER_OPTIONS[model.id]
    };
}

function resolveSupportedChatModel(model: SupportedChatModel): ResolvedModel {
    const provider = model.provider;
    switch (provider) {
        case "anthropic":
            return resolveAnthropicModel(model.id as AnthropicModelId);
        case "openai":
            return resolveOpenAIModel(model.id as OpenAIModelId);
        case "local":
            return resolveLocalModel(model);
        default:
            return assertUnsupportedProvider(provider);
    }
}

export function isSupportedChatModel(modelId: string): modelId is SupportedChatModelId {
    return findSupportedChatModel(modelId) !== null;
}

export function resolveChatModel(modelId: string): ResolvedModel {
    const model = findSupportedChatModel(modelId);
    if (!model) {
        throw new Error(`Unsupported model: ${modelId}`);
    }
    return resolveSupportedChatModel(model);
}