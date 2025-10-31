import React from 'react';

interface StepIndicatorProps {
  currentStep: number;
}

const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  const steps = [
    'Ý tưởng',
    'Câu chuyện',
    'Storyboard',
    'Ref. Images',
    'Tài sản',
    'Prompts',
    'Hình ảnh'
  ];

  return (
    <div className="w-full px-4 sm:px-0">
      <div className="flex items-center">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = currentStep > stepNumber;
          const isActive = currentStep === stepNumber;

          return (
            <React.Fragment key={step}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center transition-all duration-300
                    ${isCompleted ? 'bg-purple-600' : ''}
                    ${isActive ? 'bg-pink-600 scale-110' : ''}
                    ${!isCompleted && !isActive ? 'bg-gray-700 border-2 border-gray-600' : ''}
                  `}
                >
                  <span className="font-bold text-white">{stepNumber}</span>
                </div>
                <p className={`mt-2 text-xs sm:text-sm text-center transition-colors duration-300 ${isActive ? 'text-pink-400 font-semibold' : 'text-gray-400'}`}>
                  {step}
                </p>
              </div>
              {stepNumber < steps.length && (
                <div className={`flex-auto h-1 transition-colors duration-500 mx-1 ${isCompleted ? 'bg-purple-600' : 'bg-gray-700'}`}></div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default StepIndicator;
