import React from 'react';
import { useStore } from '../hooks/useStore';

const Footer: React.FC = () => {
    const { openPrivacyPolicy } = useStore();
    return (
        <footer className="w-full py-4 mt-auto text-center text-gray-500 bg-gray-100 border-t">
            <p className="text-sm">
                &copy; {new Date().getFullYear()} Zeni Pilot. All rights reserved.
            </p>
             <button
                onClick={openPrivacyPolicy}
                className="text-sm text-indigo-600 hover:underline"
            >
                プライバシーポリシー
            </button>
        </footer>
    );
};

export default Footer;