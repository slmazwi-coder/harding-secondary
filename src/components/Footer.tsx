import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook } from 'lucide-react';
import { getContact, refreshSharedData } from '../admin/utils/storage';

export const Footer = () => {
  const [contact, setContact] = useState(getContact());

  useEffect(() => {
    refreshSharedData('admin_contact').then(() => setContact(getContact()));
  }, []);

  return (
    <footer className="bg-school-primary text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <h3 className="text-2xl font-bold mb-6">Harding Secondary School</h3>
            <p className="text-green-100 mb-6 italic">
              "Porro Pergite — Ever Forward"
            </p>
            <div className="flex gap-4">
              <a href="https://www.facebook.com/search/top?q=Harding%20Secondary%20School%20%26%20Hostel" target="_blank" rel="noopener noreferrer" aria-label="Harding Secondary School & Hostel on Facebook" className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"><Facebook size={20} /></a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 border-b border-white/20 pb-2">Contact Us</h4>
            <ul className="space-y-4 text-green-100">
              <li className="flex items-start gap-3">
                <MapPin className="shrink-0 mt-1" size={18} />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} />
                <span>{contact.phone}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} />
                <span>{contact.email}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 border-b border-white/20 pb-2">Quick Links</h4>
            <ul className="space-y-3 text-green-100">
              <li><Link to="/about" className="hover:text-white transition-colors">About Our School</Link></li>
              <li><Link to="/school-fees" className="hover:text-white transition-colors">School Fees</Link></li>
              <li><Link to="/achievements" className="hover:text-white transition-colors">Hall of Fame</Link></li>
              <li><Link to="/admissions" className="hover:text-white transition-colors">Admissions</Link></li>
              <li><Link to="/school-policy" className="hover:text-white transition-colors">School Policy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 border-b border-white/20 pb-2">School Hours</h4>
            <ul className="space-y-3 text-green-100">
              <li className="flex justify-between gap-3"><span>Mon - Thu:</span> <span>{contact.monThu}</span></li>
              <li className="flex justify-between gap-3"><span>Friday:</span> <span>{contact.friday}</span></li>
              <li className="flex justify-between gap-3"><span>Sat - Sun:</span> <span>{contact.weekend}</span></li>
            </ul>
            <div className="mt-6 pt-4 border-t border-white/10">
              <p className="text-sm text-green-100">EMIS: 500 153846 | Quintile 4 (Fee Paying)</p>
            </div>
          </div>
        </div>
        
        <div className="border-t border-white/10 pt-8 text-center text-green-100 text-sm">
          <p>© {new Date().getFullYear()} Harding Secondary School. All Rights Reserved. | Porro Pergite — Ever Forward</p>
          <div className="mt-3 flex flex-wrap justify-center items-center gap-x-5 gap-y-2">
            <Link to="/popia" className="text-green-100/80 hover:text-white transition-colors">POPIA &amp; Privacy Policy</Link>
            <Link to="/terms" className="text-green-100/80 hover:text-white transition-colors">Terms &amp; Conditions</Link>
            <Link to="/admin/login" className="text-green-200/50 hover:text-green-100 text-xs transition-colors">Staff Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
