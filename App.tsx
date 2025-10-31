import React, { useState, useEffect, useCallback } from 'react';
import { InitialFormData, StoryData, StoryboardScene, Asset, ReferenceImageUpload } from './types';
import { generateCreativeBible, generateStory, generateStoryboard, generateAssetJson, generateVeoPrompts } from './services/geminiService';
import Step1Form from './components/Step1Form';
import Step2Story from './components/Step2Story';
import Step3Storyboard from './components/Step3Storyboard';
import Step4ReferenceImages from './components/Step4ReferenceImages';
import Step4AssetJSON from './components/Step4AssetJSON';
import Step5VeoPrompts from './components/Step5VeoPrompts';
import Step6ImageGen from './components/Step6ImageGen';
import StepIndicator from './components/StepIndicator';
import LoadingOverlay from './components/LoadingOverlay';

const App: React.FC = () => {
    const [currentStep, setCurrentStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState<InitialFormData | null>(null);
    const [creativeBible, setCreativeBible] = useState<string | null>(null);
    const [story, setStory] = useState<StoryData | null>(null);
    const [storyboard, setStoryboard] = useState<StoryboardScene[] | null>(null);
    const [referenceImages, setReferenceImages] = useState<ReferenceImageUpload[] | null>(null);
    const [assetJson, setAssetJson] = useState<{ assets: Asset[] } | null>(null);
    const [veoPrompts, setVeoPrompts] = useState<string | null>(null);

    const handleBack = () => {
        if (currentStep > 1) {
            setError(null);
            setCurrentStep(prev => prev - 1);
        }
    };
    
    const handleStep1Submit = async (data: InitialFormData) => {
        setIsLoading(true);
        setLoadingMessage('Đang tạo "Creative Bible"...');
        setError(null);
        setFormData(data);
        try {
            const bible = await generateCreativeBible(data);
            setCreativeBible(bible);
            setCurrentStep(2);
        } catch (e) {
            setError('Không thể tạo Creative Bible. Vui lòng thử lại.');
            console.error(e);
            setIsLoading(false);
        }
    };

    const handleStep2Submit = (editedStory: StoryData) => {
        setStory(editedStory);
        setCurrentStep(3);
    };
    
    const handleReferenceImagesSubmit = (images: ReferenceImageUpload[]) => {
        setReferenceImages(images);
        setCurrentStep(5);
    };

    const handleStep6Submit = () => {
        setCurrentStep(7);
    };

    const runStep2Story = useCallback(async () => {
        if (creativeBible) {
            setLoadingMessage('Đang phát triển câu chuyện...');
            setIsLoading(true);
            setError(null);
            try {
                const storyData = await generateStory(creativeBible);
                setStory(storyData);
            } catch (e) {
                setError('Không thể phát triển câu chuyện. Vui lòng thử lại.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }
    }, [creativeBible]);

    const runStep3Storyboard = useCallback(async () => {
        if (story && formData) {
            setLoadingMessage('Đang viết kịch bản và tạo Storyboard...');
            setIsLoading(true);
            setError(null);
            try {
                const storyboardData = await generateStoryboard(story.fullStory, formData.length);
                setStoryboard(storyboardData);
                setCurrentStep(4);
            } catch (e) {
                setError('Không thể tạo Storyboard. Vui lòng kiểm tra định dạng và thử lại.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }
    }, [story, formData]);

    const runStep5AssetJson = useCallback(async () => {
        if (storyboard && referenceImages) {
            setLoadingMessage('Đang tạo Bảng tra cứu tài sản JSON...');
            setIsLoading(true);
            setError(null);
            try {
                const assets = await generateAssetJson(storyboard, referenceImages);
                setAssetJson(assets);
                setCurrentStep(6);
            } catch (e) {
                setError('Không thể tạo Bảng tra cứu tài sản. Vui lòng thử lại.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }
    }, [storyboard, referenceImages]);

    const runStep6VeoPrompts = useCallback(async () => {
        if (storyboard && assetJson) {
            setLoadingMessage('Đang tạo prompt cho Veo...');
            setIsLoading(true);
            setError(null);
            try {
                const prompts = await generateVeoPrompts(storyboard, assetJson);
                setVeoPrompts(prompts);
            } catch (e) {
                setError('Không thể tạo prompt cho Veo. Vui lòng thử lại.');
                console.error(e);
            } finally {
                setIsLoading(false);
            }
        }
    }, [storyboard, assetJson]);

    useEffect(() => {
        if (currentStep === 2 && creativeBible && !story) {
            runStep2Story();
        }
    }, [currentStep, creativeBible, story, runStep2Story]);
    
    useEffect(() => {
        if (currentStep === 3 && story && !storyboard) {
             runStep3Storyboard();
        }
    }, [currentStep, story, storyboard, runStep3Storyboard]);

    useEffect(() => {
        if (currentStep === 5 && storyboard && referenceImages && !assetJson) {
            runStep5AssetJson();
        }
    }, [currentStep, storyboard, referenceImages, assetJson, runStep5AssetJson]);

    useEffect(() => {
        if (currentStep === 6 && assetJson && !veoPrompts) {
            runStep6VeoPrompts();
        }
    }, [currentStep, assetJson, veoPrompts, runStep6VeoPrompts]);

    const resetApp = () => {
        setCurrentStep(1);
        setIsLoading(false);
        setLoadingMessage('');
        setError(null);
        setFormData(null);
        setCreativeBible(null);
        setStory(null);
        setStoryboard(null);
        setReferenceImages(null);
        setAssetJson(null);
        setVeoPrompts(null);
    };

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return <Step1Form onSubmit={handleStep1Submit} />;
            case 2:
                return story && <Step2Story initialStory={story} creativeBible={creativeBible!} onSubmit={handleStep2Submit} onBack={handleBack} />;
            case 3:
                return storyboard && <Step3Storyboard storyboard={storyboard} onBack={handleBack} />;
            case 4:
                 return storyboard && <Step4ReferenceImages storyboard={storyboard} onSubmit={handleReferenceImagesSubmit} onBack={handleBack} />;
            case 5:
                return assetJson && <Step4AssetJSON assetJson={assetJson} onBack={handleBack} />;
            case 6:
                return veoPrompts && <Step5VeoPrompts prompts={veoPrompts} onNext={handleStep6Submit} onBack={handleBack} />;
            case 7:
                return veoPrompts && <Step6ImageGen veoPrompts={veoPrompts} onReset={resetApp} onBack={handleBack} />;
            default:
                return <Step1Form onSubmit={handleStep1Submit} />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-6 md:p-8">
            <div className="w-full max-w-5xl mx-auto">
                <header className="text-center mb-8">
                    <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
                        AI Video Creator Studio
                    </h1>
                    <p className="text-gray-400 mt-2">Biến ý tưởng thành kịch bản video AI chuyên nghiệp.</p>
                </header>
                
                <StepIndicator currentStep={currentStep} />
                
                <main className="mt-8 bg-gray-800/50 rounded-xl shadow-2xl p-6 md:p-8 border border-gray-700 backdrop-blur-sm relative">
                    {isLoading && <LoadingOverlay message={loadingMessage} />}
                    {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-4 rounded-lg mb-6">{error}</div>}
                    {!isLoading && renderStep()}
                </main>
            </div>
        </div>
    );
};

export default App;
