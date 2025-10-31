import React from 'react';
import { StoryboardScene } from '../types';

interface Step3StoryboardProps {
    storyboard: StoryboardScene[];
    onBack: () => void;
}

const InfoCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div>
        <h4 className="font-semibold text-pink-400">{title}</h4>
        <div className="text-gray-300 text-sm">{children}</div>
    </div>
);

const Step3Storyboard: React.FC<Step3StoryboardProps> = ({ storyboard, onBack }) => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                Kịch bản chi tiết & Storyboard
            </h2>
            <p className="text-center text-gray-400">Đây là storyboard được tạo tự động. Quá trình sẽ tự động chuyển sang bước tiếp theo.</p>
            <div className="space-y-4">
                {storyboard.map((scene, index) => (
                    <div key={index} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700">
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-gray-600">
                             <h3 className="text-lg font-bold text-purple-300">Cảnh {scene.scene}</h3>
                             <span className="text-sm font-mono bg-gray-700 text-gray-200 px-2 py-1 rounded">{scene.time}</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-3 p-3 bg-gray-800/40 rounded-md">
                                <InfoCard title="Nhân vật">
                                    {scene.characters}
                                </InfoCard>
                                <InfoCard title="Bối cảnh">
                                    {scene.setting}
                                </InfoCard>
                            </div>
                            <div className="space-y-3 p-3 bg-gray-800/40 rounded-md">
                                <InfoCard title="Kỹ thuật quay">
                                     <p><strong>Góc quay:</strong> {scene.cinematography.angle}</p>
                                     <p><strong>Chuyển động:</strong> {scene.cinematography.movement}</p>
                                     <p><strong>Nhịp điệu:</strong> {scene.cinematography.pace}</p>
                                     <p><strong>Hiệu ứng:</strong> {scene.cinematography.effects}</p>
                                </InfoCard>
                            </div>
                            <div className="md:col-span-2 space-y-3 p-3 bg-gray-800/40 rounded-md">
                                 <InfoCard title="Âm thanh">
                                    <p><strong>Nhạc nền:</strong> {scene.sound.bgm}</p>
                                    <p><strong>SFX:</strong> {scene.sound.sfx}</p>
                                    <p><strong>Lời thoại/VO:</strong> {scene.sound.dialogue_vo}</p>
                                </InfoCard>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
             <div className="text-center pt-4">
                <button 
                    onClick={onBack} 
                    className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-full transform transition-transform duration-300 ease-in-out">
                    Quay lại
                </button>
            </div>
        </div>
    );
};

export default Step3Storyboard;
