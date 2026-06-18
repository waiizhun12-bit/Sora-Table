// app/about/page.tsx

import { restaurantConfig } from '@/config/restaurant';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import RestaurantGallery from '@/components/RestaurantGallery';
import Image from 'next/image';
import Link from 'next/link';
import { Leaf, ChefHat, Heart, Globe } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    `Learn about ${restaurantConfig.name} — our story, Asian fusion food philosophy, and the team behind our modern dishes.`,
};

const team = [
  { name: 'Chef Kenji Tanaka', role: 'Executive Chef', origin: 'Tokyo, Japan', img: restaurantConfig.images.team.executiveChef },
  { name: 'Chef Aisha Rahman', role: 'Head Pastry Chef', origin: 'Kuala Lumpur, Malaysia', img: restaurantConfig.images.team.pastryChef },
  { name: 'Chef Min-Ji Park', role: 'Sous Chef', origin: 'Seoul, Korea', img: restaurantConfig.images.team.sousChef },
];

const values = [
  { icon: Leaf, title: 'Fresh & Seasonal', desc: 'We source local produce daily and build our menu around what\'s freshest each season.' },
  { icon: Globe, title: 'Authentically Inspired', desc: 'Recipes rooted in authentic Asian culinary traditions, elevated for the modern palate.' },
  { icon: ChefHat, title: 'Crafted with Skill', desc: 'Every dish is made to order by our team of trained chefs with real passion for food.' },
  { icon: Heart, title: 'Served with Warmth', desc: 'We believe great food is only complete with genuine, attentive hospitality.' },
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="pt-16 min-h-screen">
        {/* Hero */}
        <section className="bg-charcoal py-20">
          <div className="page-container grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="text-white">
              <div className="inline-flex items-center gap-2 bg-jade/20 text-jade-light text-sm px-4 py-1.5 rounded-full mb-5">
                Our Story
              </div>
              <h1 className="font-serif text-5xl md:text-6xl mb-5">
                Born from a love of bold Asian flavors
              </h1>
              <p className="text-cream-200 text-lg leading-relaxed">
                {restaurantConfig.name} began as a simple dream — to create a space where the diverse, 
                vibrant flavors of Asia could come together on one menu, made with care 
                and served with pride.
              </p>
            </div>
            <div className="relative h-72 lg:h-96 rounded-3xl overflow-hidden">
              <Image
                src={restaurantConfig.images.about}
                alt={`${restaurantConfig.name} restaurant interior`}
                fill className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* Story */}
        <section className="section-pad">
          <div className="page-container max-w-3xl">
            <h2 className="section-title mb-5">The {restaurantConfig.name} Story</h2>
            <div className="space-y-4 text-charcoal-500 text-lg leading-relaxed">
              <p>
                "Sora" (空) means sky in Japanese — an open, boundless space. That's exactly 
                what we wanted {restaurantConfig.name} to be: a place without borders, where culinary 
                traditions from Japan, Korea, Malaysia, Thailand, and beyond could meet and 
                create something new.
              </p>
              <p>
                Founded in 2021 by a team of chefs who had each spent years cooking in 
                kitchens across Asia, {restaurantConfig.name} was built on a belief that fusion doesn't 
                mean compromise — it means creativity. Every dish on our menu tells a 
                story that crosses borders.
              </p>
              <p>
                From our signature Korean Chili Chicken Bao to the Miso Butter Salmon Bowl, 
                each recipe has been refined through hundreds of tastings. We never rush a 
                dish, and we never cut corners with ingredients.
              </p>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="section-pad bg-cream-100">
          <div className="page-container">
            <div className="text-center mb-12">
              <h2 className="section-title">What We Stand For</h2>
              <p className="section-subtitle mx-auto">Our food philosophy drives everything we do.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {values.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="card p-6 text-center">
                  <div className="w-14 h-14 bg-jade-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Icon size={26} className="text-jade" />
                  </div>
                  <h3 className="font-serif font-semibold text-charcoal mb-2">{title}</h3>
                  <p className="text-charcoal-400 text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Gallery */}
        <section className="section-pad">
          <div className="page-container">
            <h2 className="section-title mb-8">Inside {restaurantConfig.name}</h2>
            <RestaurantGallery />
          </div>
        </section>

        {/* Team */}
        <section className="section-pad bg-cream-100">
          <div className="page-container">
            <div className="text-center mb-12">
              <h2 className="section-title">Meet Our Chefs</h2>
              <p className="section-subtitle mx-auto">The talented team behind every dish.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-3xl mx-auto">
              {team.map((member) => (
                <div key={member.name} className="text-center">
                  <div className="relative w-36 h-36 mx-auto rounded-full overflow-hidden mb-4 shadow-card">
                    <Image src={member.img} alt={member.name} fill className="object-cover" />
                  </div>
                  <h3 className="font-serif font-semibold text-charcoal">{member.name}</h3>
                  <p className="text-jade text-sm font-medium">{member.role}</p>
                  <p className="text-charcoal-400 text-xs mt-0.5">{member.origin}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="section-pad">
          <div className="page-container text-center">
            <h2 className="section-title mb-3">Ready to Experience {restaurantConfig.name}?</h2>
            <p className="section-subtitle mx-auto mb-8">
              Order online for delivery or takeaway, or reserve a table for dine-in.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link href="/menu" className="btn-primary px-8 py-3.5">Order Online</Link>
              <Link href="/reservation" className="btn-jade px-8 py-3.5">Reserve a Table</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
