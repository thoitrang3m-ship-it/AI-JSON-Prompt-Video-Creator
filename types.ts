export interface InitialFormData {
    title: string;
    idea: string;
    length: number;
    style: string;
    genre: string;
}

export interface StoryData {
    fullStory: string;
    analysis: {
        theme: string;
        plotSummary: string;
        moral: string;
        narrativeHook: string;
    };
}

export interface StoryboardScene {
    scene: number;
    time: string;
    characters: string;
    setting: string;
    cinematography: {
        angle: string;
        movement: string;
        pace: string;
        effects: string;
    };
    sound: {
        bgm: string;
        sfx: string;
        dialogue_vo: string;
    };
}

export interface Asset {
    id: string;
    type: 'character' | 'prop';
    description: string;
}

export type VeoPrompts = string;

export interface ReferenceImage {
    base64: string;
    mimeType: string;
}

export interface ReferenceImageUpload {
    description: string;
    file: File | null;
    base64: string | null;
    mimeType: string | null;
}

export interface ImageGenScene {
    prompt: string;
    imageUrl: string | null;
    isLoading: boolean;
    error: string | null;
    referenceImage: ReferenceImage | null;
    aspectRatio: '16:9' | '9:16';
}