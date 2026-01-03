
import React from 'react';
import { CopyButton } from './CopyButton';

interface ResultCardProps {
  label: string;
  content: string;
  icon: string;
}

export const ResultCard: React.FC<ResultCardProps> = ({ label, content, icon }) => {
  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden flex flex-col mb-6">
      <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="text-lego-blue text-xl">
            <i className={`fas ${icon}`}></i>
          </span>
          <h3 className="font-bold text-gray-800 uppercase tracking-wider text-sm">{label}</h3>
        </div>
        <CopyButton text={content} />
      </div>
      <div className="p-6">
        <div className="bg-gray-50 rounded-lg p-4 border border-dashed border-gray-300 min-h-[60px] whitespace-pre-wrap text-gray-700 leading-relaxed">
          {content || "No hay contenido generado aún..."}
        </div>
      </div>
    </div>
  );
};
