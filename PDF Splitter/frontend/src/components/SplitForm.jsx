import { useState, useEffect } from 'react';

export default function SplitForm({ totalPages, onSplit, disabled }) {
  const [numSplits, setNumSplits] = useState('');
  const [splits, setSplits] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const num = parseInt(numSplits);
    if (num > 0 && num <= 100) {
      setSplits(Array(num).fill({ start: '', end: '' }));
      setErrors({});
    } else if (numSplits !== '') {
      setSplits([]);
    }
  }, [numSplits]);

  const handleSplitChange = (index, field, value) => {
    const newSplits = [...splits];
    newSplits[index] = { ...newSplits[index], [field]: value };
    setSplits(newSplits);
    
    const newErrors = { ...errors };
    delete newErrors[index];
    setErrors(newErrors);
  };

  const validateSplits = () => {
    const newErrors = {};
    let isValid = true;

    splits.forEach((split, idx) => {
      const start = parseInt(split.start);
      const end = parseInt(split.end);

      if (!split.start || !split.end) {
        newErrors[idx] = 'Both start and end pages are required';
        isValid = false;
      } else if (start < 1 || end < 1) {
        newErrors[idx] = 'Page numbers must be at least 1';
        isValid = false;
      } else if (start > end) {
        newErrors[idx] = 'Start page must be less than or equal to end page';
        isValid = false;
      } else if (end > totalPages) {
        newErrors[idx] = `End page cannot exceed ${totalPages}`;
        isValid = false;
      }
    });

    const sortedSplits = splits
      .map((s, idx) => ({ ...s, idx, start: parseInt(s.start), end: parseInt(s.end) }))
      .filter(s => !isNaN(s.start) && !isNaN(s.end))
      .sort((a, b) => a.start - b.start);

    for (let i = 0; i < sortedSplits.length - 1; i++) {
      if (sortedSplits[i].end >= sortedSplits[i + 1].start) {
        newErrors[sortedSplits[i].idx] = 'Page ranges overlap';
        newErrors[sortedSplits[i + 1].idx] = 'Page ranges overlap';
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateSplits()) {
      const formattedSplits = splits.map(s => ({
        start: parseInt(s.start),
        end: parseInt(s.end)
      }));
      onSplit(formattedSplits);
    }
  };

  return (
    <div className="w-full space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          How many parts do you want to split into?
        </label>
        <input
          type="number"
          min="1"
          max="100"
          value={numSplits}
          onChange={(e) => setNumSplits(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="Enter number of splits (e.g., 5)"
          disabled={disabled}
        />
      </div>

      {splits.length > 0 && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <p className="text-sm text-gray-600 font-medium">
            Enter page ranges for each part (Total pages: {totalPages})
          </p>
          
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {splits.map((split, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700 w-16">
                  Part {idx + 1}:
                </span>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  value={split.start}
                  onChange={(e) => handleSplitChange(idx, 'start', e.target.value)}
                  className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors[idx] ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Start"
                  disabled={disabled}
                />
                <span className="text-gray-500">to</span>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  value={split.end}
                  onChange={(e) => handleSplitChange(idx, 'end', e.target.value)}
                  className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors[idx] ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="End"
                  disabled={disabled}
                />
                {errors[idx] && (
                  <span className="text-xs text-red-500 absolute -bottom-5">
                    {errors[idx]}
                  </span>
                )}
              </div>
            ))}
          </div>

          <button
            type="submit"
            disabled={disabled || splits.some(s => !s.start || !s.end)}
            className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
          >
            {disabled ? 'Processing...' : 'Split PDF'}
          </button>
        </form>
      )}
    </div>
  );
}
