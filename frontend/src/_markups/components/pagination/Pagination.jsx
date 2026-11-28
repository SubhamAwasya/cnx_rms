import React from 'react';
import PropTypes from 'prop-types';
import paginate_left from '../../_shared/images/pagination_left.svg';
import paginate_right from '../../_shared/images/pagination_right.svg';
import './pagination.css';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
   if (totalPages === 0) return null; // Hide pagination if there are no pages to display

   const handlePrevious = () => {
      if (currentPage > 1) {
         onPageChange(currentPage - 1);
      }
   };

   const handleNext = () => {
      if (currentPage < totalPages) {
         onPageChange(currentPage + 1);
      }
   };

   const renderPageNumbers = () => {
      const pages = [];
      let startPage = Math.max(1, currentPage - 2);
      let endPage = Math.min(totalPages, currentPage + 2);

      // Ensure there are exactly 5 page numbers in the middle (or fewer if near start or end)
      if (endPage - startPage < 4) {
         if (currentPage <= 3) {
            endPage = Math.min(totalPages, 5);
         } else if (currentPage >= totalPages - 2) {
            startPage = Math.max(1, totalPages - 4);
         }
      }

      for (let i = startPage; i <= endPage; i++) {
         pages.push(
            <button
               key={i}
               className={`pagination_btn ${i === currentPage ? 'active' : ''}`}
               onClick={() => onPageChange(i)}
            >
               {i}
            </button>
         );
      }

      return pages;
   };

   return (
      <div className='pagination_wrapper'>
         {/* First Page Button */}
         <button
            className='pagination_btn'
            type='button'
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
         >
            «
         </button>

         {/* Previous Button */}
         <button
            className='pagination_btn'
            type='button'
            onClick={handlePrevious}
            disabled={currentPage === 1}
         >
            <img src={paginate_left} alt="paginate_left" />
         </button>

         {/* Page Numbers */}
         {renderPageNumbers()}

         {/* Next Button */}
         <button
            className='pagination_btn'
            type='button'
            onClick={handleNext}
            disabled={currentPage === totalPages}
         >
            <img src={paginate_right} alt="paginate_right" />
         </button>

         {/* Last Page Button */}
         <button
            className='pagination_btn'
            type='button'
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
         >
            »
         </button>
      </div>
   );
};


Pagination.propTypes = {
   currentPage: PropTypes.number.isRequired,
   totalPages: PropTypes.number.isRequired,
   onPageChange: PropTypes.func.isRequired,
};

export default Pagination;