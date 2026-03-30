import logo from "../assets/logo.png";

export default function Footer() {
  return (
    <footer className="bg-gray-200 text-gray-700 mt-16 border-t border-gray-300">
        <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">

        {/* Logo */}
        <div>
            <div className="flex items-center gap-2 mb-3">
            <img
                src={logo}
                alt="BiteUp Logo"
                className="w-12 h-12 object-contain"
            />
            <h2 className="text-2xl font-bold" style={{ color: "#ea580c"}}>BiteUp</h2>
            </div>
            <p className="text-sm text-gray-600">
                Order food from your favourite restaurants quickly and easily.
            </p>
        </div>

        {/* Company */}
        <div>
          <h3 className="text-black font-semibold mb-3">Company</h3>
          <ul className="space-y-2 text-sm">
            <li className="hover:text-orange-500 cursor-pointer transition">About Us</li>
            <li className="hover:text-orange-500 cursor-pointer transition">Careers</li>
            <li className="hover:text-orange-500 cursor-pointer transition">Partner with us</li>
          </ul>
        </div>

        {/* Support */}
        <div>
          <h3 className="text-black font-semibold mb-3">Support</h3>
          <ul className="space-y-2 text-sm">
            <li className="hover:text-orange-500 cursor-pointer transition">Help Center</li>
            <li className="hover:text-orange-500 cursor-pointer transition">Contact Us</li>
            <li className="hover:text-orange-500 cursor-pointer transition">Terms & Conditions</li>
          </ul>
        </div>

        {/* Cities */}
        <div>
          <h3 className="text-black font-semibold mb-3">Available In</h3>
          <ul className="space-y-2 text-sm">
            <li className="hover:text-orange-500 cursor-pointer transition">Nashik</li>
            <li className="hover:text-orange-500 cursor-pointer transition">Pune</li>
            <li className="hover:text-orange-500 cursor-pointer transition">Mumbai</li>
            <li className="hover:text-orange-500 cursor-pointer transition">Bangalore</li>
          </ul>
        </div>

      </div>

      <div className="border-t border-gray-300 text-center py-4 text-sm text-gray-500">
        © {new Date().getFullYear()} BiteUp. All rights reserved.
      </div>
    </footer>
  );
}