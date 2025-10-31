
import React, { useState } from 'react';
import { InitialFormData } from '../types';

interface Step1FormProps {
    onSubmit: (data: InitialFormData) => void;
}

const videoStyles = ['Cinematic', 'Cổ trang', 'Hoạt hình 2D', 'Hoạt hình 3D', 'Hiện thực', 'Khoa học viễn tưởng', 'Vintage', 'Phim tài liệu'];
const videoGenres = ['Trinh thám', 'Tiểu thuyết', 'Ngôn tình', 'Hài hước', 'Giật gân', 'Drama', 'Đời sống', 'Stylist', 'Hành động', 'Kinh dị'];

const Step1Form: React.FC<Step1FormProps> = ({ onSubmit }) => {
    const [formData, setFormData] = useState<InitialFormData>({
        title: '',
        idea: '',
        length: 30,
        style: videoStyles[0],
        genre: videoGenres[0],
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: name === 'length' ? parseInt(value) : value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSubmit(formData);
    };
    
    const inputClasses = "w-full bg-gray-900/50 border border-gray-600 rounded-md p-3 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all text-gray-200 placeholder-gray-500";
    const labelClasses = "block mb-2 text-sm font-medium text-gray-300";

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label htmlFor="title" className={labelClasses}>Tiêu đề video</label>
                <input type="text" id="title" name="title" value={formData.title} onChange={handleChange} required className={inputClasses} placeholder="Vd: Hành trình của vì sao cô đơn"/>
            </div>
            <div>
                <label htmlFor="idea" className={labelClasses}>Ý tưởng/Chủ đề chính</label>
                <textarea id="idea" name="idea" value={formData.idea} onChange={handleChange} required rows={4} className={inputClasses} placeholder="Mô tả chi tiết về ý tưởng, chủ đề, hoặc thông điệp cốt lõi của video."></textarea>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                    <label htmlFor="length" className={labelClasses}>Độ dài video mong muốn (giây)</label>
                    <input type="number" id="length" name="length" value={formData.length} onChange={handleChange} required min="5" className={inputClasses}/>
                </div>
                <div>
                    <label htmlFor="style" className={labelClasses}>Phong cách video</label>
                    <select id="style" name="style" value={formData.style} onChange={handleChange} className={inputClasses}>
                        {videoStyles.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="genre" className={labelClasses}>Thể loại video</label>
                    <select id="genre" name="genre" value={formData.genre} onChange={handleChange} className={inputClasses}>
                        {videoGenres.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                </div>
            </div>
            <div className="text-center pt-4">
                <button type="submit" className="bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-3 px-8 rounded-full hover:scale-105 transform transition-transform duration-300 ease-in-out shadow-lg">
                    Bắt đầu sáng tạo
                </button>
            </div>
        </form>
    );
};

export default Step1Form;