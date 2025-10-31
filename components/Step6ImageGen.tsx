import React, { useState, useCallback, useEffect } from 'react';
import { ReferenceImage, ImageGenScene } from '../types';
import { generateImagePrompts, generateImageFromPrompt } from '../services/geminiService';
import LoadingOverlay from './LoadingOverlay';

declare var JSZip: any; // Khai báo JSZip từ CDN

interface Step6ImageGenProps {
    veoPrompts: string;
    onReset: () => void;
    onBack: () => void;
}

const Step6ImageGen: React.FC<Step6ImageGenProps> = ({ veoPrompts, onReset, onBack }) => {
    const [imageScenes, setImageScenes] = useState<ImageGenScene[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [status, setStatus] = useState<'idle' | 'generating-prompts' | 'prompts-ready' | 'generating-images' | 'done'>('idle');
    const [isZipping, setIsZipping] = useState(false);

    const generatePrompts = useCallback(async () => {
        setError(null);
        setStatus('generating-prompts');
        try {
            const prompts = await generateImagePrompts(veoPrompts);
            const initialScenes: ImageGenScene[] = prompts.map(p => ({ 
                prompt: p, 
                imageUrl: null, 
                isLoading: false, 
                error: null,
                referenceImage: null,
                aspectRatio: '16:9'
            }));
            setImageScenes(initialScenes);
            setStatus('prompts-ready');
        } catch (e) {
            setError('Không thể tạo prompt hình ảnh. Vui lòng thử lại.');
            console.error(e);
            setStatus('idle');
        }
    }, [veoPrompts]);

    useEffect(() => {
        if(status === 'idle') {
            generatePrompts();
        }
    }, [status, generatePrompts]);
    
    const handlePromptChange = (index: number, newPrompt: string) => {
        setImageScenes(prev => {
            const newScenes = [...prev];
            newScenes[index].prompt = newPrompt;
            return newScenes;
        });
    };

    const handleAspectRatioChange = (index: number, ratio: '16:9' | '9:16') => {
        setImageScenes(prev => {
            const newScenes = [...prev];
            newScenes[index].aspectRatio = ratio;
            return newScenes;
        });
    };

    const handleReferenceChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result as string;
                const newScenes = [...imageScenes];
                newScenes[index].referenceImage = {
                    base64: base64String.split(',')[1],
                    mimeType: file.type,
                };
                setImageScenes(newScenes);
            };
            reader.readAsDataURL(file);
        }
    };

    const generateAllImages = async () => {
        setStatus('generating-images');
        for (let i = 0; i < imageScenes.length; i++) {
            await generateSingleImage(i);
        }
        setStatus('done');
    };

    const generateSingleImage = async (index: number) => {
         setImageScenes(prev => {
            const newScenes = [...prev];
            newScenes[index].isLoading = true;
            newScenes[index].imageUrl = null;
            newScenes[index].error = null;
            return newScenes;
        });
        try {
            const scene = imageScenes[index];
            const imageUrl = await generateImageFromPrompt(scene.prompt, scene.referenceImage, scene.aspectRatio);
            setImageScenes(prev => {
                const newScenes = [...prev];
                newScenes[index].imageUrl = `data:image/png;base64,${imageUrl}`;
                newScenes[index].isLoading = false;
                return newScenes;
            });
        } catch (e) {
            console.error(`Failed to generate image for scene ${index + 1}:`, e);
            setImageScenes(prev => {
                const newScenes = [...prev];
                newScenes[index].isLoading = false;
                newScenes[index].error = "Tạo ảnh thất bại.";
                return newScenes;
            });
        }
    }

    const downloadImage = (imageUrl: string, fileName: string) => {
        const link = document.createElement('a');
        link.href = imageUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        setTimeout(() => {
            document.body.removeChild(link);
        }, 100);
    };

    const downloadAll = async () => {
        setIsZipping(true);
        setError(null);
        try {
            const zip = new JSZip();
            
            imageScenes.forEach((scene, index) => {
                if (scene.imageUrl) {
                    const base64Data = scene.imageUrl.split(',')[1];
                    zip.file(`${index + 1}.png`, base64Data, { base64: true });
                }
            });

            const content = await zip.generateAsync({ type: "blob" });
            
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = "generated_images.zip";
            document.body.appendChild(link);
            link.click();
            
            setTimeout(() => {
                 document.body.removeChild(link);
                 URL.revokeObjectURL(link.href);
            }, 100);

        } catch (error) {
            console.error("Failed to create zip file", error);
            setError("Không thể tạo file zip. Vui lòng thử lại.");
        } finally {
            setIsZipping(false);
        }
    };
    
    if (status === 'idle' || status === 'generating-prompts') {
        return <LoadingOverlay message="Đang tạo prompts hình ảnh..." />;
    }

    return (
         <div className="space-y-6">
            {(isZipping) && <LoadingOverlay message='Đang nén file zip...' />}
             <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 text-center sm:text-left">
                    Bảng prompt tạo hình ảnh
                </h2>
                <div className="flex items-center gap-4">
                     {status !== 'generating-images' &&
                        <button 
                            onClick={generateAllImages} 
                            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-2 px-4 rounded-full hover:scale-105 transform transition-transform duration-300 ease-in-out shadow-lg">
                            Tạo tất cả hình ảnh
                        </button>
                    }
                    {status === 'done' && 
                        <button 
                            onClick={downloadAll} 
                            disabled={isZipping}
                            className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 px-4 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            {isZipping ? 'Đang nén...' : 'Tải tất cả (.zip)'}
                        </button>
                    }
                </div>
            </div>

            <p className="text-center text-gray-400">Chỉnh sửa các prompt và tùy chọn tải lên một hình ảnh tham chiếu cho mỗi cảnh để có kết quả tốt hơn.</p>
            {error && <div className="bg-red-500/20 border border-red-500 text-red-300 p-3 rounded-lg text-center">{error}</div>}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto p-2">
                {imageScenes.map((scene, index) => (
                    <div key={index} className="bg-gray-900/50 p-4 rounded-lg border border-gray-700 flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                            <h4 className="font-semibold text-pink-400">Prompt Cảnh {index + 1}</h4>
                            <div className="flex items-center gap-2">
                                <label className="text-xs font-medium text-gray-300">Tỷ lệ:</label>
                                <button
                                    onClick={() => handleAspectRatioChange(index, '16:9')}
                                    className={`px-2 py-1 text-xs rounded-md transition-colors ${
                                        scene.aspectRatio === '16:9' ? 'bg-pink-600 text-white font-semibold' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                                    }`}
                                >
                                    16:9
                                </button>
                                <button
                                    onClick={() => handleAspectRatioChange(index, '9:16')}
                                    className={`px-2 py-1 text-xs rounded-md transition-colors ${
                                        scene.aspectRatio === '9:16' ? 'bg-pink-600 text-white font-semibold' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                                    }`}
                                >
                                    9:16
                                </button>
                            </div>
                        </div>

                        <textarea
                            value={scene.prompt}
                            onChange={(e) => handlePromptChange(index, e.target.value)}
                            rows={3}
                            className="w-full bg-gray-900/50 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all text-gray-200"
                        />
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block mb-2 text-xs font-medium text-gray-300">Ảnh tham chiếu (Tùy chọn)</label>
                                <input type="file" accept="image/*" onChange={(e) => handleReferenceChange(index, e)} className="w-full text-xs text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-pink-600/20 file:text-pink-300 hover:file:bg-pink-600/30"/>
                                {scene.referenceImage && <img src={`data:${scene.referenceImage.mimeType};base64,${scene.referenceImage.base64}`} alt="Ref Preview" className="mt-2 rounded-lg max-h-20 w-auto" />}
                            </div>
                            <div className="flex flex-col items-center justify-center bg-gray-800/50 rounded-lg" style={{ minHeight: '120px' }}>
                               {scene.isLoading && <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>}
                                {!scene.isLoading && scene.imageUrl && (
                                    <div className="w-full relative group">
                                        <img src={scene.imageUrl} alt={`Generated for scene ${index + 1}`} className="rounded-lg w-full" />
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                            <button onClick={() => generateSingleImage(index)} title="Generate lại" className="bg-white/20 hover:bg-white/30 p-2 rounded-full text-white">🔄</button>
                                            <button onClick={() => downloadImage(scene.imageUrl!, `${index + 1}.png`)} title="Tải xuống" className="bg-white/20 hover:bg-white/30 p-2 rounded-full text-white">💾</button>
                                        </div>
                                    </div>
                                )}
                                {!scene.isLoading && !scene.imageUrl && (
                                    <div className="text-center p-2">
                                        {scene.error ? (
                                            <>
                                                <p className="text-red-400 text-xs mb-2">{scene.error}</p>

                                                <button onClick={() => generateSingleImage(index)} className="bg-pink-600 hover:bg-pink-500 text-white font-bold py-1 px-3 rounded-full text-xs">
                                                    Thử lại
                                                </button>
                                            </>
                                        ) : (
                                             <button onClick={() => generateSingleImage(index)} className="bg-purple-600 hover:bg-purple-500 text-white font-bold py-1 px-3 rounded-full text-xs">
                                                Tạo ảnh
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
             <div className="text-center pt-4 flex justify-center items-center gap-4">
                 <button onClick={onBack} className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-3 px-8 rounded-full transform transition-transform duration-300 ease-in-out">
                    Quay lại
                </button>
                 <button onClick={onReset} className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-8 rounded-full hover:scale-105 transform transition-transform duration-300 ease-in-out shadow-lg">
                    Tạo video mới
                </button>
            </div>
        </div>
    );
};

export default Step6ImageGen;