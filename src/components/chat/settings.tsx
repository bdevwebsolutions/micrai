import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Info } from "lucide-react";
import { useChatStore } from "./store";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const AVAILABLE_MODELS = [
    { value: 'gpt-4o', label: 'GPT-4o (Latest)' },
    { value: 'gpt-4o-mini', label: 'GPT-4o Mini (Fast)' },
    { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
    { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo (Legacy)' },
    { value: 'gpt-4.1-nano', label: 'GPT-4.1 Nano (Fastest)' },
];

export const ChatSettings = () => {
    const { settings, updateSettings, closeSettings } = useChatStore();

    const handleModelChange = (model: string) => {
        updateSettings({ model });
    };

    const handleMaxTokensChange = (value: string) => {
        const tokens = parseInt(value);
        if (!isNaN(tokens) && tokens > 0) {
            updateSettings({ maxTokens: tokens });
        }
    };

    const handleTemperatureChange = (value: number[]) => {
        updateSettings({ temperature: value[0] });
    };

    return (
        <div className="border-l border-border h-full flex flex-col bg-background">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={closeSettings}
                >
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <h3 className="font-semibold">Chat Settings</h3>
            </div>

            {/* Settings Content */}
            <div className="flex-1 p-4 space-y-6 overflow-y-auto">
                {/* Model Selection */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <Label htmlFor="model">AI Model</Label>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Info className="h-3 w-3 text-muted-foreground" />
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="max-w-xs text-sm">
                                        Choose the AI model for responses. GPT-4o is the latest and most capable,
                                        while GPT-4o Mini is faster and more cost-effective.
                                    </p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                    <Select value={settings.model} onValueChange={handleModelChange}>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a model" />
                        </SelectTrigger>
                        <SelectContent>
                            {AVAILABLE_MODELS.map((model) => (
                                <SelectItem key={model.value} value={model.value}>
                                    {model.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Max Tokens */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2">
                        <Label htmlFor="maxTokens">Max Tokens</Label>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Info className="h-3 w-3 text-muted-foreground" />
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="max-w-xs text-sm">
                                        Maximum number of tokens in the AI's response. Higher values allow longer responses
                                        but cost more. 1 token ≈ 0.75 words.
                                    </p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                    <Input
                        id="maxTokens"
                        type="number"
                        min="1"
                        max="4000"
                        value={settings.maxTokens}
                        onChange={(e) => handleMaxTokensChange(e.target.value)}
                        placeholder="1000"
                    />
                    <p className="text-xs text-muted-foreground">
                        Recommended: 500-2000 tokens
                    </p>
                </div>

                {/* Temperature */}
                <div className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Label htmlFor="temperature">Temperature</Label>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger>
                                    <Info className="h-3 w-3 text-muted-foreground" />
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p className="max-w-xs text-sm">
                                        Controls randomness in responses. Lower values (0.1-0.3) make responses more focused
                                        and deterministic. Higher values (0.7-1.0) make them more creative and varied.
                                    </p>
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                    <div className="space-y-2">
                        <Slider
                            id="temperature"
                            min={0}
                            max={1}
                            step={0.1}
                            value={[settings.temperature]}
                            onValueChange={handleTemperatureChange}
                            className="w-full"
                        />
                        <div className="flex justify-between text-xs text-muted-foreground">
                            <span>Focused (0.0)</span>
                            <span className="font-medium">{settings.temperature}</span>
                            <span>Creative (1.0)</span>
                        </div>
                    </div>
                </div>

                {/* Current Settings Summary */}
                <div className="mt-8 p-3 bg-muted/50 rounded-lg">
                    <h4 className="text-sm font-medium mb-2">Current Configuration</h4>
                    <div className="space-y-1 text-xs text-muted-foreground">
                        <div>Model: <span className="font-medium text-foreground">{settings.model}</span></div>
                        <div>Max Tokens: <span className="font-medium text-foreground">{settings.maxTokens}</span></div>
                        <div>Temperature: <span className="font-medium text-foreground">{settings.temperature}</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
};
