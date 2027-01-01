'use client'

import dynamic from 'next/dynamic';

// "ssr: false" is only allowed in client components
const QuranSectionLoader = dynamic(() => import('./QuranSection'), {
    loading: () => (
        <div className="component-loader">
            <div></div>
        </div>
    ),
    ssr: false,
});

export default QuranSectionLoader;
