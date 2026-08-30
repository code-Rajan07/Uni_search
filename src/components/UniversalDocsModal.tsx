import React, { useState, useRef } from 'react';
import {
  X,
  UploadCloud,
  FileText,
  Trash2,
  Download,
  Plus,
  Paperclip,
  CheckCircle2,
  FileSpreadsheet,
  FileCheck,
  Search,
} from 'lucide-react';
import { UniversalDoc } from '../types';
import { generateId } from '../utils/helpers';

interface UniversalDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
  universalDocs: UniversalDoc[];
  onAddDoc: (doc: UniversalDoc) => void;
  onDeleteDoc: (docId: string) => void;
}

export const UniversalDocsModal: React.FC<UniversalDocsModalProps> = ({
  isOpen,
  onClose,
  universalDocs,
  onAddDoc,
  onDeleteDoc,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isDragOver, setIsDragOver] = useState(false);
  const [searchDocQuery, setSearchDocQuery] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const categories = [
    'All',
    'Resume / CV',
    'Transcript',
    'SOP / Essay',
    'Score Report',
    'Reference Letter',
  ];

  const handleFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      // Determine probable category
      let category: UniversalDoc['category'] = 'Resume / CV';
      const lower = file.name.toLowerCase();
      if (lower.includes('transcript') || lower.includes('grade') || lower.includes('marksheet')) {
        category = 'Transcript';
      } else if (lower.includes('sop') || lower.includes('essay') || lower.includes('statement') || lower.includes('personal')) {
        category = 'SOP / Essay';
      } else if (lower.includes('score') || lower.includes('gre') || lower.includes('toefl') || lower.includes('ielts') || lower.includes('gmat')) {
        category = 'Score Report';
      } else if (lower.includes('lor') || lower.includes('recommend') || lower.includes('reference')) {
        category = 'Reference Letter';
      }

      // Convert file size
      const sizeStr =
        file.size > 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(file.size / 1024)} KB`;

      const newDoc: UniversalDoc = {
        id: generateId('udoc'),
        name: file.name,
        category: category,
        fileSize: sizeStr,
        updatedAt: new Date().toISOString().split('T')[0],
        type: file.type || 'application/pdf',
        notes: `Uploaded via Drag & Drop on ${new Date().toLocaleDateString()}`,
      };

      onAddDoc(newDoc);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const filteredDocs = universalDocs
    .filter((d) => selectedCategory === 'All' || d.category === selectedCategory)
    .filter(
      (d) =>
        d.name.toLowerCase().includes(searchDocQuery.toLowerCase()) ||
        (d.notes && d.notes.toLowerCase().includes(searchDocQuery.toLowerCase()))
    );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
      <div className="bg-[#111114] border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        
        {/* Modal Header */}
        <div className="p-4 sm:px-6 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-950/80 border border-indigo-800/60 flex items-center justify-center text-indigo-400">
              <FileCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">Universal Documents Locker</h2>
              <p className="text-xs text-zinc-400">
                Shared transcripts, score reports, master CV & recommendation letters
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          
          {/* Drag & Drop File Upload Staging Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-150 flex flex-col items-center justify-center ${
              isDragOver
                ? 'border-indigo-400 bg-indigo-950/30 text-indigo-300 scale-[0.99]'
                : 'border-zinc-800 hover:border-zinc-700 bg-zinc-900/50 text-zinc-400 hover:bg-zinc-900/80'
            }`}
          >
            <UploadCloud className={`w-8 h-8 mb-2 ${isDragOver ? 'text-indigo-400 animate-bounce' : 'text-zinc-500'}`} />
            <div className="text-xs font-semibold text-zinc-200">
              Drag and drop files here, or <span className="text-indigo-400 underline">browse</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              Supports PDFs, DOCX, Scorecards, Portfolios (up to 25MB)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  handleFiles(e.target.files);
                }
              }}
            />
          </div>

          {/* Category Tabs and Search */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === cat
                      ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                      : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchDocQuery}
                onChange={(e) => setSearchDocQuery(e.target.value)}
                placeholder="Search files..."
                className="w-full pl-8 pr-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-hidden focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Files List */}
          <div className="space-y-2">
            {filteredDocs.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500">
                No documents found in this category.
              </div>
            ) : (
              filteredDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="bg-zinc-900/80 border border-zinc-800 rounded-xl p-3 flex items-center justify-between gap-3 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-300 shrink-0">
                      <FileText className="w-4 h-4 text-indigo-400" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-zinc-200 truncate">{doc.name}</div>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5">
                        <span className="px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-400 font-mono text-[10px]">
                          {doc.category}
                        </span>
                        <span>•</span>
                        <span className="font-mono">{doc.fileSize}</span>
                        <span>•</span>
                        <span>{doc.updatedAt}</span>
                      </div>
                      {doc.notes && (
                        <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1">{doc.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => {
                        // Mock download trigger
                        const element = document.createElement('a');
                        const file = new Blob([`Content of ${doc.name}`], { type: 'text/plain' });
                        element.href = URL.createObjectURL(file);
                        element.download = doc.name;
                        document.body.appendChild(element);
                        element.click();
                        document.body.removeChild(element);
                      }}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                      title="Download document"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => onDeleteDoc(doc.id)}
                      className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-zinc-800 transition-colors"
                      title="Delete document"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-zinc-800 bg-[#0e0e11] flex items-center justify-between text-xs text-zinc-400">
          <span>{universalDocs.length} documents securely indexed</span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded-lg font-medium transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
