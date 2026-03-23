'use client';

import React, { useState, useEffect } from 'react';
import { Search, Plus, Trash2, Edit2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type Note = {
  id: string;
  title: string;
  content: string;
  date: string;
  color: string;
};

const COLORS = [
  '#fef08a', // Yellow
  '#bbf7d0', // Green
  '#bfdbfe', // Blue
  '#fbcfe8', // Pink
  '#e9d5ff', // Purple
  '#ffffff', // White
];

export default function NotesApp() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  
  // Form State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  
  const [isMounted, setIsMounted] = useState(false);

  // Load notes from local storage on mount
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
    const savedNotes = localStorage.getItem('notes-app-data');
    if (savedNotes) {
      try {
        setNotes(JSON.parse(savedNotes));
      } catch (e) {
        console.error('Failed to parse notes');
      }
    }
  }, []);

  // Save notes to local storage whenever they change
  useEffect(() => {
    if (isMounted) {
      localStorage.setItem('notes-app-data', JSON.stringify(notes));
    }
  }, [notes, isMounted]);

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setTitle(note.title);
      setContent(note.content);
      setSelectedColor(note.color || COLORS[0]);
    } else {
      setEditingNote(null);
      setTitle('');
      setContent('');
      setSelectedColor(COLORS[0]);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setTimeout(() => {
      setEditingNote(null);
      setTitle('');
      setContent('');
    }, 200); // Wait for animation to finish
  };

  const saveNote = () => {
    if (!title.trim() && !content.trim()) return;

    const newNote: Note = {
      id: editingNote ? editingNote.id : Date.now().toString(),
      title: title.trim(),
      content: content.trim(),
      date: new Date().toLocaleDateString('ar-EG', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
      color: selectedColor,
    };

    if (editingNote) {
      setNotes(notes.map((n) => (n.id === editingNote.id ? newNote : n)));
    } else {
      setNotes([newNote, ...notes]);
    }
    closeModal();
  };

  const deleteNote = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setNotes(notes.filter((n) => n.id !== id));
  };

  // Prevent hydration mismatch by not rendering until mounted
  if (!isMounted) return null;

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900 font-sans selection:bg-indigo-200" dir="rtl">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-neutral-50/80 backdrop-blur-md border-b border-neutral-200 px-6 py-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-sm">
              <Edit2 className="h-5 w-5" />
            </div>
            <h1 className="text-2xl font-bold text-neutral-800 tracking-tight">ملاحظاتي</h1>
          </div>
          
          <div className="relative w-full sm:w-[400px]">
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-neutral-400" />
            </div>
            <input
              type="text"
              placeholder="ابحث في الملاحظات..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-10 py-2.5 bg-white border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm text-neutral-800 placeholder:text-neutral-400"
            />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8 pb-32">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-neutral-400">
            <div className="w-24 h-24 mb-6 rounded-full bg-neutral-100 flex items-center justify-center">
              <Edit2 className="h-10 w-10 text-neutral-300" />
            </div>
            <p className="text-xl font-medium text-neutral-500">لا توجد ملاحظات بعد</p>
            <p className="text-sm mt-2">انقر على زر الإضافة لإنشاء ملاحظتك الأولى</p>
          </div>
        ) : filteredNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 text-neutral-400">
            <Search className="h-16 w-16 text-neutral-200 mb-4" />
            <p className="text-lg text-neutral-500">لم يتم العثور على نتائج لـ &quot;{searchQuery}&quot;</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <AnimatePresence>
              {filteredNotes.map((note) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                  key={note.id}
                  onClick={() => openModal(note)}
                  className="group relative rounded-2xl p-6 shadow-sm hover:shadow-md transition-all cursor-pointer border border-black/5 flex flex-col h-64"
                  style={{ backgroundColor: note.color }}
                >
                  <h3 className="text-lg font-bold mb-3 line-clamp-1 text-black/80">
                    {note.title || 'بدون عنوان'}
                  </h3>
                  <p className="text-black/70 whitespace-pre-wrap line-clamp-5 flex-grow text-sm leading-relaxed">
                    {note.content}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-xs text-black/50 pt-4 border-t border-black/5">
                    <span>{note.date}</span>
                    <button
                      onClick={(e) => deleteNote(note.id, e)}
                      className="p-2 rounded-full hover:bg-black/10 transition-colors opacity-0 group-hover:opacity-100"
                      aria-label="حذف الملاحظة"
                    >
                      <Trash2 className="h-4 w-4 text-red-600/80" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => openModal()}
        className="fixed bottom-8 right-8 w-16 h-16 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg hover:shadow-xl flex items-center justify-center transition-all hover:scale-105 active:scale-95 z-20"
        aria-label="إضافة ملاحظة"
      >
        <Plus className="h-8 w-8" />
      </button>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeModal}
              className="fixed inset-0 bg-neutral-900/40 backdrop-blur-sm z-40"
            />
            <motion.div
              initial={{ opacity: 0, y: 100, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 100, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed inset-x-4 bottom-4 sm:inset-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 bg-white rounded-3xl shadow-2xl z-50 w-auto sm:w-[500px] max-h-[90vh] flex flex-col overflow-hidden"
              style={{ backgroundColor: selectedColor }}
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-black/5">
                <h2 className="text-lg font-bold text-black/80">
                  {editingNote ? 'تعديل الملاحظة' : 'ملاحظة جديدة'}
                </h2>
                <button
                  onClick={closeModal}
                  className="p-2 rounded-full hover:bg-black/5 transition-colors"
                >
                  <X className="h-5 w-5 text-black/60" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-grow flex flex-col gap-4">
                <input
                  type="text"
                  placeholder="العنوان"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-xl font-bold bg-transparent border-none focus:outline-none focus:ring-0 placeholder:text-black/30 text-black/80"
                  dir="auto"
                />
                <textarea
                  placeholder="اكتب ملاحظتك هنا..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full h-48 bg-transparent border-none focus:outline-none focus:ring-0 resize-none placeholder:text-black/30 text-black/70 leading-relaxed"
                  dir="auto"
                />
              </div>

              <div className="px-6 py-4 bg-white/50 backdrop-blur-md border-t border-black/5 flex items-center justify-between">
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      onClick={() => setSelectedColor(c)}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        selectedColor === c
                          ? 'border-indigo-500 scale-110 shadow-sm'
                          : 'border-transparent hover:scale-110 shadow-sm'
                      }`}
                      style={{ backgroundColor: c }}
                      aria-label={`اختيار اللون ${c}`}
                    />
                  ))}
                </div>
                <button
                  onClick={saveNote}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl transition-colors shadow-sm"
                >
                  حفظ
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
