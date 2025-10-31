import React, { useState } from 'react';
import { VeoPrompts } from '../types';

interface Step5VeoPromptsProps {
    prompts: VeoPrompts;
    onNext: () => void;
    onBack: () => void;
}

const Step5VeoPrompts: React.FC<Step5VeoPromptsProps> = ({ prompts, onNext, onBack }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(prompts);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="space-y-6 text-center">
            <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                Prompt cho Veo (Text-to-Video)
            </h2>
            <p className="text-gray-400">Đây là các prompt đã sẵn sàng để sử dụng với các công cụ tạo video AI như Google Veo.</p>
            <div className="relative">
                <textarea
                    readOnly
                    value={prompts}
                    className="w-full h-96 bg-gray-900/70 p-4 rounded-lg border border-gray-700 text-gray-200 text-left whitespace-pre-wrap"
                />
                <button
                    onClick={handleCopy}
                    className="absolute top-3 right-3 bg-gray-700 hover:bg-gray-600 text-white font-bold py-1 px-3 rounded-md transition-colors"
                >
                    {copied ? 'Đã sao chép!' : 'Sao chép'}
                </button>
            </div>
             <div className="flex justify-center items-center gap-4 pt-4">
                <button 
                    onClick={onBack} 
                    className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-full transform transition-transform duration-300 ease-in-out">
                    Quay lại
                </button>
                <button 
                    onClick={onNext} 
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-8 rounded-full hover:scale-105 transform transition-transform duration-300 ease-in-out shadow-lg">
                    Tiếp tục tạo hình ảnh
                </button>
            </div>
        </div>
    );
};

export default Step5VeoPrompts;
