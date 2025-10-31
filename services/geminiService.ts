
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { InitialFormData, StoryData, StoryboardScene, Asset, ReferenceImage, ReferenceImageUpload } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const callGemini = async (prompt: string, isJson: boolean = false) => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-pro',
            contents: prompt,
            config: isJson ? { responseMimeType: 'application/json' } : {}
        });
        
        let text = response.text;
        if (isJson) {
            // Clean the response to ensure it's valid JSON
            text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        }
        return text;
    } catch (error) {
        console.error("Gemini API call failed:", error);
        throw new Error("Failed to get response from Gemini API.");
    }
};

export const generateCreativeBible = async (data: InitialFormData): Promise<string> => {
    const prompt = `Dựa trên các thông tin video sau, hãy tạo một "Creative Bible". Đây là tài liệu định hướng sáng tạo toàn diện. Hãy cấu trúc câu trả lời của bạn với các tiêu đề chính xác sau: "Tổng quan dự án", "Phong cách hình ảnh (Visual Style)", "Chủ thể (Subject Matter)", và "Bối cảnh (Setting)".

Tiêu đề video: ${data.title}
Ý tưởng/Chủ đề chính: ${data.idea}
Độ dài video mong muốn: ${data.length} giây
Phong cách video: ${data.style}
Thể loại video: ${data.genre}`;

    return await callGemini(prompt);
};

export const generateStory = async (creativeBible: string): Promise<StoryData> => {
    const prompt = `Sử dụng "Creative Bible" sau đây làm kim chỉ nam, hãy viết một câu chuyện hoàn chỉnh và hấp dẫn có mở đầu, diễn biến và kết thúc rõ ràng. Sau câu chuyện, hãy cung cấp một phân tích chi tiết. Cấu trúc câu trả lời của bạn với các tiêu đề chính xác sau: "Câu chuyện đầy đủ", và sau đó dưới tiêu đề chính "Phân tích câu chuyện", bao gồm các tiểu mục sau: "Chủ đề (Theme)", "Nội dung (Plot Summary)", "Bài học (Moral/Lesson)", và "Cách dẫn dắt người xem (Narrative Hook)".

Creative Bible:
${creativeBible}`;

    const fullText = await callGemini(prompt);
    
    // Simple parsing logic, assuming Gemini follows the structure
    const storyMatch = fullText.match(/Câu chuyện đầy đủ\s*([\s\S]*?)\s*Phân tích câu chuyện/);
    // Fix: Corrected typo from 'fulltext' to 'fullText'.
    const themeMatch = fullText.match(/Chủ đề \(Theme\)\s*([\s\S]*?)\s*Nội dung \(Plot Summary\)/);
    const plotMatch = fullText.match(/Nội dung \(Plot Summary\)\s*([\s\S]*?)\s*Bài học \(Moral\/Lesson\)/);
    const moralMatch = fullText.match(/Bài học \(Moral\/Lesson\)\s*([\s\S]*?)\s*Cách dẫn dắt người xem \(Narrative Hook\)/);
    const hookMatch = fullText.match(/Cách dẫn dắt người xem \(Narrative Hook\)\s*([\s\S]*)/);

    return {
        fullStory: storyMatch ? storyMatch[1].trim() : 'Không thể trích xuất câu chuyện.',
        analysis: {
            theme: themeMatch ? themeMatch[1].trim() : '',
            plotSummary: plotMatch ? plotMatch[1].trim() : '',
            moral: moralMatch ? moralMatch[1].trim() : '',
            narrativeHook: hookMatch ? hookMatch[1].trim() : '',
        }
    };
};

export const generateStoryboard = async (story: string, lengthInSeconds: number): Promise<StoryboardScene[]> => {
    const prompt = `Nhiệm vụ của bạn là đóng vai một nhà biên kịch và đạo diễn chuyên nghiệp. Dựa trên câu chuyện được cung cấp và thời lượng video mong muốn, hãy tạo một storyboard chi tiết.
Đầu tiên, tính toán số lượng phân cảnh cần thiết cho một video dài ${lengthInSeconds} giây, giả sử mỗi cảnh dài khoảng 8 giây.
Sau đó, chia câu chuyện thành số phân cảnh tương ứng.
Đối với mỗi phân cảnh, hãy cung cấp mô tả chi tiết.
Chỉ trả lời bằng một mảng JSON hợp lệ gồm các đối tượng. Mỗi đối tượng đại diện cho một cảnh và phải có các khóa sau: "scene" (number), "time" (string), "characters" (string), "setting" (string), "cinematography" (object), và "sound" (object).
Đối với "cinematography", cung cấp một đối tượng với các khóa: "angle", "movement", "pace", và "effects".
Đối với "sound", cung cấp một đối tượng với các khóa: "bgm", "sfx", và "dialogue_vo".

Câu chuyện:
${story}`;

    const jsonString = await callGemini(prompt, true);
    try {
        return JSON.parse(jsonString) as StoryboardScene[];
    } catch (e) {
        console.error("Failed to parse storyboard JSON:", e);
        console.error("Received string:", jsonString);
        throw new Error("Gemini returned invalid JSON for the storyboard.");
    }
};

export const generateReferenceImageList = async (storyboard: StoryboardScene[]): Promise<string[]> => {
    const prompt = `Dựa trên storyboard sau, hãy tạo một danh sách các hình ảnh tham chiếu chính cần được tạo hoặc tìm nguồn. Danh sách này sẽ được hiển thị cho người dùng để họ có thể tải lên các hình ảnh tương ứng. Tập trung vào việc xác định diện mạo của các nhân vật chính và các bối cảnh quan trọng. Trả lời bằng một mảng chuỗi JSON hợp lệ, trong đó mỗi chuỗi là một mô tả ngắn gọn cho một hình ảnh cần tải lên.
    Ví dụ: ["Ảnh chân dung của nhân vật chính, char_001, thể hiện rõ khuôn mặt.", "Một cảnh quay toàn cảnh của bối cảnh khu rừng tối tăm, mờ sương."]

Storyboard:
${JSON.stringify(storyboard, null, 2)}`;

    const jsonString = await callGemini(prompt, true);
    try {
        return JSON.parse(jsonString) as string[];
    } catch (e) {
        console.error("Failed to parse reference image list JSON:", e);
        console.error("Received string:", jsonString);
        throw new Error("Gemini returned invalid JSON for reference image list.");
    }
};


export const generateAssetJson = async (storyboard: StoryboardScene[], referenceImages: ReferenceImageUpload[]): Promise<{ assets: Asset[] }> => {
    const storyboardJson = JSON.stringify(storyboard, null, 2);
    const referenceImageDescriptions = JSON.stringify(referenceImages.map(img => img.description).filter(Boolean), null, 2);
    const prompt = `Quét các mô tả "characters" và "setting" từ dữ liệu storyboard JSON sau đây. Đồng thời, xem xét danh sách các mô tả hình ảnh tham chiếu do người dùng cung cấp này để xác định các tài sản. Xác định tất cả các nhân vật và đạo cụ quan trọng duy nhất. Tạo một bảng tra cứu đối tượng JSON cho các tài sản này.
Đối tượng gốc phải có một khóa: "assets", là một mảng các đối tượng tài sản.
Mỗi đối tượng tài sản phải có ba khóa: "id" (một chuỗi duy nhất, tuần tự như 'char_001', 'prop_002'), "type" ('character' hoặc 'prop'), và "description" (mô tả ngắn gọn về tài sản, ưu tiên sử dụng mô tả từ hình ảnh tham chiếu nếu có liên quan).
Chỉ trả lời bằng đối tượng JSON hợp lệ.

Dữ liệu Storyboard:
${storyboardJson}

Mô tả Hình ảnh tham chiếu:
${referenceImageDescriptions}`;

    const jsonString = await callGemini(prompt, true);
    try {
        return JSON.parse(jsonString) as { assets: Asset[] };
    } catch (e) {
        console.error("Failed to parse asset JSON:", e);
        console.error("Received string:", jsonString);
        throw new Error("Gemini returned invalid JSON for asset lookup.");
    }
};

export const generateVeoPrompts = async (storyboard: StoryboardScene[], assetJson: { assets: Asset[] }): Promise<string> => {
    const storyboardJson = JSON.stringify(storyboard, null, 2);
    const assetJsonString = JSON.stringify(assetJson, null, 2);
    const prompt = `Bạn là một kỹ sư prompt cho mô hình text-to-video Veo. Nhiệm vụ của bạn là chuyển đổi một storyboard chi tiết và một bảng tra cứu tài sản thành một chuỗi các prompt chính xác.
Đối với mỗi cảnh trong storyboard, tạo một prompt duy nhất trong một đoạn văn.
Khi đề cập đến một nhân vật hoặc đạo cụ được liệt kê trong bảng tra cứu tài sản, bạn PHẢI sử dụng 'id' tương ứng của nó.
Kết hợp tất cả thông tin cho một cảnh thành một prompt mạch lạc theo cấu trúc sau: (Mô tả cảnh), (chỉ thị đạo diễn hình ảnh), (bối cảnh), (nhân vật - sử dụng ID), (mô tả hành động chi tiết trong 8 giây, chia nhỏ theo giây), (âm thanh).
Kết hợp tất cả các prompt được tạo cho tất cả các cảnh thành một khối văn bản duy nhất, với mỗi prompt được phân tách bằng hai lần xuống dòng.

Storyboard:
${storyboardJson}

Bảng tra cứu tài sản:
${assetJsonString}`;

    return await callGemini(prompt);
};

export const generateImagePrompts = async (veoPrompts: string): Promise<string[]> => {
    const prompt = `Dựa trên các prompt chi tiết cho video sau đây, hãy tạo một prompt ngắn gọn, mang tính mô tả để tạo ra một hình ảnh tĩnh duy nhất đại diện cho KHUNG HÌNH ĐẦU TIÊN hoặc khoảnh khắc đặc trưng nhất của mỗi cảnh. Các prompt được tạo ra phải phù hợp cho một mô hình text-to-image. Nhân vật chính phải được tham chiếu bằng ID của họ (ví dụ: char_001).
    
Trả lời dưới dạng một mảng JSON hợp lệ chứa các chuỗi, trong đó mỗi chuỗi là một prompt cho một cảnh. Không bao gồm bất kỳ văn bản hay định dạng nào khác.
    
Ví dụ prompt đầu vào:
"Cận cảnh char_001 đang nhìn vào prop_001. Máy quay di chuyển chậm... Bối cảnh là một căn phòng tối... char_001, với biểu cảm trầm ngâm, từ từ rút thanh kiếm ra khỏi vỏ... Âm thanh: nhạc giao hưởng kịch tính..."
    
Ví dụ prompt đầu ra cho ví dụ trên:
["Một cảnh quay cận cảnh đầy kịch tính của char_001 với biểu cảm trầm ngâm, nhìn xuống chuôi kiếm được chạm khắc tinh xảo của prop_001. Cảnh được chiếu sáng lờ mờ bởi một ngọn nến duy nhất, tạo ra những bóng dài trong một căn phòng tối và bí ẩn."]
    
Đây là các prompt của Veo:
${veoPrompts}`;

    const jsonString = await callGemini(prompt, true);
    try {
        const prompts = JSON.parse(jsonString) as string[];
        return prompts;
    } catch (e) {
        console.error("Failed to parse image prompts JSON:", e);
        console.error("Received string:", jsonString);
        throw new Error("Gemini returned invalid JSON for image prompts.");
    }
};

export const generateImageFromPrompt = async (
    prompt: string,
    referenceImage: ReferenceImage | null,
    aspectRatio: '16:9' | '9:16'
): Promise<string> => {
    try {
        const parts = [];
        let textPrompt = `Tạo một hình ảnh với tỷ lệ khung hình ${aspectRatio === '16:9' ? 'ngang 16:9' : 'dọc 9:16'}. ${prompt}`;

        if (referenceImage) {
             parts.push({
                inlineData: {
                    data: referenceImage.base64,
                    mimeType: referenceImage.mimeType,
                },
            });
            textPrompt += `. Nhân vật hoặc đối tượng chính trong ảnh này PHẢI trông giống hệt trong ảnh tham chiếu được cung cấp, duy trì 100% các đặc điểm và ngoại hình.`;
        }
        parts.push({ text: textPrompt });

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: parts },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });

        const candidate = response.candidates?.[0];
        if (candidate?.content?.parts) {
            for (const part of candidate.content.parts) {
                if (part.inlineData) {
                    return part.inlineData.data;
                }
            }
        }
        
        console.error("Gemini response did not contain image data or was blocked:", JSON.stringify(response, null, 2));
        throw new Error("Không tìm thấy dữ liệu hình ảnh trong phản hồi của Gemini.");

    } catch (error) {
        console.error("Tạo ảnh Gemini thất bại:", error);
        throw new Error("Không thể tạo ảnh từ API Gemini.");
    }
};