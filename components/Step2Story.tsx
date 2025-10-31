import React, { useState } from 'react';
import { StoryData } from '../types';

interface Step2StoryProps {
    initialStory: StoryData;
    creativeBible: string;
    onSubmit: (data: StoryData) => void;
    onBack: () => void;
}

const Step2Story: React.FC<Step2StoryProps> = ({ initialStory, creativeBible, onSubmit, onBack }) => {
    const [storyData, setStoryData] = useState<StoryData>(initialStory);
    const [isBibleVisible, setIsBibleVisible] = useState(false);

    const handleStoryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setStoryData(prev => ({ ...prev, fullStory: e.target.value }));
    };

    const handleAnalysisChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setStoryData(prev => ({
            ...prev,
            analysis: {
                ...prev.analysis,
                [name]: value,
            }
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(storyData);
    };
    
    const textareaClasses = "w-full bg-gray-900/50 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all text-gray-200 placeholder-gray-500 min-h-[150px]";
    const labelClasses = "block mb-2 text-lg font-semibold text-pink-400";
    const backButtonClasses = "bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-full transform transition-transform duration-300 ease-in-out";

    return (
        <div className="space-y-8">
            <div>
                 <button onClick={() => setIsBibleVisible(!isBibleVisible)} className="text-purple-400 hover:text-purple-300 font-semibold mb-2">
                    {isBibleVisible ? 'Ẩn' : 'Hiện'} "Creative Bible"
                </button>
                {isBibleVisible && (
                    <div className="p-4 bg-gray-900/70 rounded-lg border border-gray-700 whitespace-pre-wrap">
                        <h3 className="text-xl font-bold text-purple-400 mb-4">Creative Bible</h3>
                        {creativeBible}
                    </div>
                )}
            </div>
            <form onSubmit={handleSubmit} className="space-y-8">
                <div>
                    <label htmlFor="fullStory" className={labelClasses}>Câu chuyện đầy đủ</label>
                    <textarea id="fullStory" name="fullStory" value={storyData.fullStory} onChange={handleStoryChange} className={`${textareaClasses} min-h-[300px]`}></textarea>
                </div>
                <div>
                    <h3 className={labelClasses}>Phân tích câu chuyện</h3>
                    <div className="space-y-4 p-4 bg-gray-900/30 rounded-lg">
                        <div>
                             <label htmlFor="theme" className="font-medium text-gray-300">Chủ đề (Theme)</label>
                             <textarea id="theme" name="theme" value={storyData.analysis.theme} onChange={handleAnalysisChange} className={textareaClasses}></textarea>
                        </div>
                         <div>
                             <label htmlFor="plotSummary" className="font-medium text-gray-300">Nội dung (Plot Summary)</label>
                             <textarea id="plotSummary" name="plotSummary" value={storyData.analysis.plotSummary} onChange={handleAnalysisChange} className={textareaClasses}></textarea>
                        </div>
                        <div>
                             <label htmlFor="moral" className="font-medium text-gray-300">Bài học (Moral/Lesson)</label>
                             <textarea id="moral" name="moral" value={storyData.analysis.moral} onChange={handleAnalysisChange} className={textareaClasses}></textarea>
                        </div>
                         <div>
                             <label htmlFor="narrativeHook" className="font-medium text-gray-300">Cách dẫn dắt người xem (Narrative Hook)</label>
                             <textarea id="narrativeHook" name="narrativeHook" value={storyData.analysis.narrativeHook} onChange={handleAnalysisChange} className={textareaClasses}></textarea>
                        </div>
                    </div>
                </div>
                <div className="flex justify-center items-center gap-4 pt-4">
                    <button type="button" onClick={onBack} className={backButtonClasses}>
                        Quay lại
                    </button>
                     <button type="submit" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-8 rounded-full hover:scale-105 transform transition-transform duration-300 ease-in-out shadow-lg">
                        Lưu và Tiếp tục
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Step2Story;
