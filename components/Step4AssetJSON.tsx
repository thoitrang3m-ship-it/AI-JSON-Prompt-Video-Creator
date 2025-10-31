import React from 'react';
import { Asset } from '../types';

interface Step4AssetJSONProps {
    assetJson: { assets: Asset[] };
    onBack: () => void;
}

const Step4AssetJSON: React.FC<Step4AssetJSONProps> = ({ assetJson, onBack }) => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                Bảng tra cứu tài sản (JSON)
            </h2>
            <p className="text-center text-gray-400">Các tài sản độc nhất đã được xác định và gán ID để đảm bảo tính nhất quán. Tự động chuyển bước...</p>
            <div className="bg-gray-900/70 p-4 rounded-lg border border-gray-700">
                <pre className="text-sm text-gray-200 whitespace-pre-wrap overflow-x-auto">
                    <code>{JSON.stringify(assetJson, null, 2)}</code>
                </pre>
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

export default Step4AssetJSON;
