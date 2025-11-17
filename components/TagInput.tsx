
import React, { useState } from 'react';
import { XIcon } from './icons/XIcon';

interface TagInputProps {
  tags: string[];
  setTags: (tags: string[]) => void;
}

export const TagInput: React.FC<TagInputProps> = ({ tags, setTags }) => {
  const [inputValue, setInputValue] = useState('');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && inputValue.trim()) {
      e.preventDefault();
      const newTag = inputValue.trim().toLowerCase();
      if (!tags.includes(newTag)) {
        setTags([...tags, newTag]);
      }
      setInputValue('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="flex flex-wrap items-center gap-2 p-2 rounded-lg bg-gray-700 border border-gray-600 focus-within:ring-2 focus-within:ring-primary">
      {tags.map(tag => (
        <span key={tag} className="flex items-center gap-1 bg-primary/80 text-white text-sm px-2 py-1 rounded">
          {tag}
          <button type="button" onClick={() => removeTag(tag)} className="text-white hover:text-gray-200">
            <XIcon className="w-3 h-3"/>
          </button>
        </span>
      ))}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Add tags..."
        className="bg-transparent focus:outline-none flex-grow text-gray-200"
      />
    </div>
  );
};
