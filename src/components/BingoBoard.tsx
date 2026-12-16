import React from 'react';

interface BingoBoardProps {
  markedNumbers: number[];
  currentNumber: number | null;
}

export const BingoBoard: React.FC<BingoBoardProps> = ({ markedNumbers, currentNumber }) => {
  const marked = new Set(markedNumbers);
  return (
    <div className="board-grid">
      {Array.from({ length: 90 }, (_, i) => {
        const number = i + 1;
        const state = number === currentNumber ? 'is-current' : marked.has(number) ? 'is-marked' : '';
        return (
          <div key={number} className={`board-cell ${state}`}>
            {number.toString().padStart(2, '0')}
          </div>
        );
      })}
    </div>
  );
};
