import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Award, TrendingUp, Users, Megaphone, ArrowRight } from 'lucide-react';
import { getSiteContent, refreshSiteContent } from '../admin/utils/storage';

export const Home = () => {
  const [content, setContent] = useState(getSiteContent());

  useEffect(() => {
    refreshSiteContent().then(setContent).catch(() => undefined);
  }, []);

  const statIcons = [TrendingUp, Users, Award];

  return (
    <div className="flex flex-col">
      {/* Notices */}
      <section className="py-10 sm:py-12 bg-white">
        <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-3xl border border-school-primary bg-school-secondary p-6 sm:p-7 flex gap-4 items-start">
              <div className="p-3 rounded-2xl bg-white border border-school-primary text-school-primary shrink-0">
                <Megaphone size={22} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-sm font-black uppercase tracking-widest text-school-primary">Notice</div>
                  <span className="px-2 py-1 rounded-full text-xs font-bold bg-white border border-school-primary text-gray-700">
                    {content.admissions.year}
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-gray-900 mt-2">{content.home.admissionsTitle}</h3>
                <p className="text-gray-700 mt-1">
                  {content.home.admissionsBody}
                </p>
                <a href="/admissions" className="mt-4 inline-flex items-center gap-2 text-school-primary font-bold">
                  Apply now <ArrowRight size={18} />
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-gray-200 bg-gray-50 p-6 sm:p-7 flex gap-4 items-start">
              <div className="p-3 rounded-2xl bg-white border border-gray-200 text-school-primary shrink-0">
                <Megaphone size={22} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="text-sm font-black uppercase tracking-widest text-school-primary">Info</div>
                  <span className="px-2 py-1 rounded-full text-xs font-bold bg-white border border-gray-200 text-gray-700">
                    School
                  </span>
                </div>
                <h3 className="text-xl font-extrabold text-gray-900 mt-2">{content.home.feesTitle}</h3>
                <p className="text-gray-700 mt-1">
                  {content.home.feesBody}
                </p>
                <a href="/school-fees" className="mt-4 inline-flex items-center gap-2 text-school-primary font-bold">
                  View fees <ArrowRight size={18} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Quick View */}
      <section className="py-12 bg-gray-50 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {content.home.stats.map((stat, i) => {
            const Icon = statIcons[i % statIcons.length];
            return (
            <motion.div 
              key={`${stat.label}-${i}`}
              initial={{ y: 20, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white p-8 rounded-2xl shadow-xl flex items-center gap-6 border-b-4 border-school-primary"
            >
              <div className="p-4 bg-green-50 rounded-xl text-school-primary">
                <Icon size={32} />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-gray-500 font-medium">{stat.label}</p>
              </div>
            </motion.div>
            );
          })}
        </div>
      </section>

      {/* Vision Section */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="section-title">Our Vision</h2>
          <p className="text-2xl text-gray-700 leading-relaxed font-light italic">
            "{content.home.vision}"
          </p>
          <h2 className="section-title mt-16">Our Mission</h2>
          <p className="text-2xl text-gray-700 leading-relaxed font-light italic">
            "{content.home.mission}"
          </p>
          <h2 className="section-title mt-16">Our Values</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {content.home.values.map((v, index) => (
              <span key={`${v}-${index}`} className="px-5 py-2 rounded-full bg-green-50 text-school-primary font-semibold">{v}</span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
