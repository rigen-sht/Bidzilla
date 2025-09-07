import { Link } from "react-router";

export const Footer = () => {
  return (
<footer className="bg-amber-100 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-4 md:mb-0">
            <h3 className="text-xl font-bold text-gray-900">
              Online Bidding System
            </h3>
            <p className="text-gray-800 text-sm">
              Your trusted marketplace since 2025. Join us to buy and sell with confidence.
            </p>
          </div>
          <div className="flex space-x-6">
            <Link
              to="/about"
              className="text-gray-900 hover:text-white text-sm transition-colors"
            >
              About
            </Link>
            <Link
              to="/legal"
              className="text-gray-900 hover:text-white text-sm transition-colors"
            >
              Legal
            </Link>
            <Link
              to="/contact"
              className="text-gray-900 hover:text-white text-sm transition-colors"
            >
              Contact
            </Link>
          </div>
        </div>
        <div className="border-t border-yellow-300 mt-6 pt-6 text-center">
          <p className="text-gray-800 text-sm">
            © 2025 Online Bidding System. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
