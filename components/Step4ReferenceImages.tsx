import React, { useState, useEffect, useCallback } from 'react';
import { StoryboardScene, ReferenceImageUpload } from '../types';
import { generateReferenceImageList } from '../services/geminiService';
import LoadingOverlay from './LoadingOverlay';

interface Step4ReferenceImagesProps {
    storyboard: StoryboardScene[];
    onSubmit: (images: ReferenceImageUpload[]) => void;
    onBack: () => void;
}

const Step4ReferenceImages: React.FC<Step4ReferenceImagesProps> = ({ storyboard, onSubmit, onBack }) => {
    const [imageUploads, setImageUploads] = useState<ReferenceImageUpload[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchImageList = useCallback(async () => {
        try {
            setError(null);
            setIsLoading(true);
            const descriptions = await generateReferenceImageList(storyboard);
            const initialUploads: ReferenceImageUpload[] = descriptions.map(desc => ({
                description: desc,
                file: null,
                base64: null,
                mimeType: null,
            }));
            setImageUploads(initialUploads);
        } catch (e) {
            console.error(e);
            setError("Không thể tạo danh sách ảnh tham chiếu. Vui lòng thử lại.");
        } finally {
            setIsLoading(false);
        }
    }, [storyboard]);

    useEffect(() => {
        fetchImageList();
    }, [fetchImageList]);

    const handleFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                const newUploads = [...imageUploads];
                newUploads[index] = {
                    ...newUploads[index],
                    file: file,
                    base64: base64String.split(',')[1],
                    mimeType: file.type,
                };
                setImageUploads(newUploads);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(imageUploads);
    };

    if (isLoading) {
        return <LoadingOverlay message="Đang phân tích storyboard để đề xuất ảnh..." />;
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <h2 className="text-2xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
                Tải lên Hình ảnh tham chiếu
            </h2>
            <p className="text-center text-gray-400">Dựa trên kịch bản, chúng tôi đề xuất các hình ảnh tham chiếu chính sau. Tải lên hình ảnh để xác định giao diện của các nhân vật và bối cảnh quan trọng.</p>
            
            {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg text-center">{error}</div>}

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {imageUploads.map((upload, index) => (
                    <div key={index} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 flex flex-col sm:flex-row items-center gap-4">
                        <div className="flex-1">
                            <label className="block mb-2 text-sm font-medium text-gray-300">{upload.description}</label>
                            <input 
                                type="file" 
                                accept="image/*" 
                                onChange={(e) => handleFileChange(index, e)} 
                                className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-pink-600/20 file:text-pink-300 hover:file:bg-pink-600/30"
                            />
                        </div>
                        {upload.base64 && (
                            <div className="w-24 h-24 flex-shrink-0">
                                <img 
                                    src={`data:${upload.mimeType};base64,${upload.base64}`} 
                                    alt="Preview" 
                                    className="w-full h-full object-cover rounded-md" 
                                />
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className="flex justify-center items-center gap-4 pt-4">
                <button type="button" onClick={onBack} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-full transform transition-transform duration-300 ease-in-out">
                    Quay lại
                </button>
                <button type="submit" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-8 rounded-full hover:scale-105 transform transition-transform duration-300 ease-in-out shadow-lg">
                    Tiếp tục
                </button>
            </div>
        </form>
    );
};

export default Step4ReferenceImages;
