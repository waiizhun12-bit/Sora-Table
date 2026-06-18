// app/page.tsx
// Home page — landing page with hero, featured menu, reviews, and more.

import { restaurantConfig, restaurantContactLinks } from '@/config/restaurant';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  ArrowRight,
  Star,
  Clock,
  Truck,
  UtensilsCrossed,
  Leaf,
  ChefHat,
  MapPin,
  Phone,
  Mail,
  ShoppingCart,
  Calendar,
} from 'lucide-react';

export const metadata: Metadata = {
  title: `${restaurantConfig.name} — Modern Asian Fusion Restaurant`,
  description:
    'Modern Asian fusion dining. Order online, reserve your table, and enjoy bold Japanese, Korean, Malaysian and Thai-inspired flavors freshly made.',
};

// ── Mock testimonials (replace with Supabase query in production) ─────────────

const testimonials = [
  {
    name: 'Sarah Lim',
    rating: 5,
    text: 'The Miso Butter Salmon Bowl is absolutely incredible. Flavors that transport you — highly recommend!',
    tag: 'Dine-in',
  },
  {
    name: 'Marcus T.',
    rating: 5,
    text: 'Korean Chili Chicken Bao is next level. Ordering every week now. Fast delivery too!',
    tag: 'Delivery',
  },
  {
    name: 'Priya R.',
    rating: 5,
    text: 'Beautiful space, creative menu, attentive service. The Pandan Crème Brûlée is a must-have.',
    tag: 'Dine-in',
  },
  {
    name: 'Daniel K.',
    rating: 5,
    text: "Sambal Garlic Prawn Noodles was the best I've had outside of Penang. Authentic flavors!",
    tag: 'Takeaway',
  },
];

const features = [
  {
    icon: ChefHat,
    title: 'Freshly Crafted',
    desc: 'Every dish is prepared to order using fresh, seasonal ingredients.',
  },
  {
    icon: Leaf,
    title: 'Dietary-Friendly',
    desc: 'Vegan, vegetarian, halal, and gluten-free options clearly labelled.',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    desc: 'Hot meals delivered to your door in 30–45 minutes.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Dine-in Experience',
    desc: 'A warm, minimal space designed for comfort and conversation.',
  },
];

const orderSteps = [
  { step: '01', title: 'Browse the Menu', desc: 'Explore our full Asian fusion menu with filters and search.' },
  { step: '02', title: 'Add to Cart', desc: 'Pick your favourites, choose quantities, add special notes.' },
  { step: '03', title: 'Checkout', desc: 'Enter your details, choose dine-in, takeaway, or delivery.' },
  { step: '04', title: 'Enjoy!', desc: "We'll prepare your order fresh and have it ready for you." },
];

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="pt-16">
        {/* ── Hero ──────────────────────────────────────────────────────────── */}
        <section className="hero-gradient min-h-[90vh] flex items-center">
          <div className="page-container py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left */}
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-jade-50 text-jade-dark text-sm font-medium px-4 py-1.5 rounded-full mb-6">
                <span className="w-2 h-2 bg-jade rounded-full animate-pulse" />
                Now Open for Delivery & Dine-in
              </div>
              <h1 className="font-serif text-5xl md:text-6xl lg:text-7xl text-charcoal leading-tight mb-6">
                Modern Asian Fusion,{' '}
                <em className="text-jade not-italic">Freshly Made</em>
              </h1>
              <p className="text-charcoal-500 text-xl leading-relaxed mb-8 max-w-lg">
                Order online, reserve your table, and enjoy bold Asian-inspired
                flavors made for today.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/menu" className="btn-primary text-base px-7 py-3.5">
                  <ShoppingCart size={20} />
                  Order Online
                </Link>
                <Link href="/reservation" className="btn-secondary text-base px-7 py-3.5">
                  <Calendar size={20} />
                  Reserve a Table
                </Link>
              </div>

              {/* Social proof */}
              <div className="flex items-center gap-6 mt-10 text-sm text-charcoal-500">
                <div className="flex items-center gap-1.5">
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} size={14} className="text-amber-400 fill-current" />
                    ))}
                  </div>
                  <span className="font-semibold text-charcoal">4.9</span>
                  <span>/ 5</span>
                </div>
                <span className="text-cream-300">•</span>
                <span>2,400+ orders delivered</span>
              </div>
            </div>

            {/* Right — hero image grid */}
            <div className="hidden lg:grid grid-cols-2 gap-4 animate-fade-in animation-delay-200">
              <div className="space-y-4">
                <div className="relative h-64 rounded-3xl overflow-hidden shadow-card-hover">
                  <Image
                    src={restaurantConfig.images.homeHeroGrid[0]}
                    alt={`${restaurantConfig.cuisine} dishes at ${restaurantConfig.name}`}
                    fill className="object-cover"
                  />
                </div>
                <div className="relative h-40 rounded-3xl overflow-hidden shadow-card">
                  <Image
                    src={restaurantConfig.images.homeHeroGrid[1]}
                    alt={`Korean bao buns at ${restaurantConfig.name}`}
                    fill className="object-cover"
                  />
                </div>
              </div>
              <div className="space-y-4 pt-8">
                <div className="relative h-40 rounded-3xl overflow-hidden shadow-card">
                  <Image
                    src={restaurantConfig.images.homeHeroGrid[2]}
                    alt={`Rice bowls at ${restaurantConfig.name}`}
                    fill className="object-cover"
                  />
                </div>
                <div className="relative h-64 rounded-3xl overflow-hidden shadow-card-hover">
                  <Image
                    src={restaurantConfig.images.homeHeroGrid[3]}
                    alt={`Matcha dessert at ${restaurantConfig.name}`}
                    fill className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Featured categories ───────────────────────────────────────────── */}
        <section className="section-pad bg-white">
          <div className="page-container">
            <div className="text-center mb-12">
              <h2 className="section-title">Explore Our Menu</h2>
              <p className="section-subtitle mx-auto">
                From crispy small plates to hearty rice bowls — there's
                something for every craving.
              </p>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-4">
              {[
                { emoji: '🥢', name: 'Small Plates', slug: 'small-plates', bg: 'bg-jade-50' },
                { emoji: '🍚', name: 'Rice Bowls', slug: 'rice-bowls', bg: 'bg-amber-50' },
                { emoji: '🍜', name: 'Noodles', slug: 'noodles', bg: 'bg-terra-50' },
                { emoji: '🌮', name: 'Sushi Tacos', slug: 'sushi-tacos', bg: 'bg-purple-50' },
                { emoji: '🥐', name: 'Bao & Buns', slug: 'bao-buns', bg: 'bg-cream-100' },
                { emoji: '🥘', name: 'Wok Specials', slug: 'wok-specials', bg: 'bg-jade-50' },
                { emoji: '🍮', name: 'Desserts', slug: 'desserts', bg: 'bg-pink-50' },
                { emoji: '🍵', name: 'Tea & Coffee', slug: 'tea-coffee', bg: 'bg-amber-50' },
                { emoji: '🍹', name: 'Mocktails', slug: 'mocktails', bg: 'bg-blue-50' },
              ].map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/menu?category=${cat.slug}`}
                  className={`${cat.bg} rounded-2xl p-5 text-center hover:shadow-card-hover transition-all group`}
                >
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-200">
                    {cat.emoji}
                  </div>
                  <p className="font-medium text-charcoal text-sm">{cat.name}</p>
                </Link>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link href="/menu" className="btn-ghost">
                View Full Menu <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* ── Popular dishes ────────────────────────────────────────────────── */}
        <section className="section-pad">
          <div className="page-container">
            <div className="flex items-end justify-between mb-10 gap-4">
              <div>
                <h2 className="section-title">Customer Favourites</h2>
                <p className="section-subtitle">Our most-ordered dishes, loved by hundreds of customers.</p>
              </div>
              <Link href="/menu" className="btn-ghost shrink-0">
                See all <ArrowRight size={16} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  name: 'Korean Chili Chicken Bao',
                  price: '$14.50',
                  desc: 'Fluffy steamed bao with crispy gochujang chicken, pickled cucumber and sesame mayo.',
                  img: restaurantConfig.images.featuredDishes.koreanChiliChickenBao,
                  badge: 'Popular',
                },
                {
                  name: 'Miso Butter Salmon Bowl',
                  price: '$18.90',
                  desc: 'Pan-seared salmon on Japanese rice with miso butter glaze, edamame and tobiko.',
                  img: restaurantConfig.images.featuredDishes.misoButterSalmonBowl,
                  badge: "Chef's Pick",
                },
                {
                  name: 'Sambal Garlic Prawn Noodles',
                  price: '$16.90',
                  desc: 'Wok-tossed egg noodles with jumbo prawns in a smoky sambal garlic sauce.',
                  img: restaurantConfig.images.featuredDishes.sambalGarlicPrawnNoodles,
                  badge: 'Popular',
                },
                {
                  name: 'Matcha Tiramisu',
                  price: '$9.50',
                  desc: 'A Japanese twist on the Italian classic — layers of matcha sponge and mascarpone.',
                  img: restaurantConfig.images.featuredDishes.matchaTiramisu,
                  badge: "Chef's Pick",
                },
              ].map((dish) => (
                <Link key={dish.name} href="/menu" className="card card-hover overflow-hidden group">
                  <div className="relative h-48 overflow-hidden">
                    <Image src={dish.img} alt={dish.name} fill className="object-cover transition-transform duration-400 group-hover:scale-105" />
                    <span className="absolute top-3 left-3 badge bg-jade text-white text-[10px] font-semibold">
                      {dish.badge}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-serif font-semibold text-charcoal mb-1">{dish.name}</h3>
                    <p className="text-charcoal-400 text-xs leading-relaxed mb-3 line-clamp-2">{dish.desc}</p>
                    <p className="font-semibold text-charcoal">{dish.price}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── Why choose us ─────────────────────────────────────────────────── */}
        <section className="section-pad bg-charcoal text-white">
          <div className="page-container">
            <div className="text-center mb-12">
              <h2 className="font-serif text-3xl md:text-4xl text-white mb-3">
                Why Guests Love {restaurantConfig.name}
              </h2>
              <p className="text-cream-200 text-lg max-w-xl mx-auto">
                We combine bold Asian flavors with modern cooking techniques and
                genuine hospitality.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map(({ icon: Icon, title, desc }) => (
                <div key={title} className="bg-charcoal-600 rounded-2xl p-6">
                  <div className="w-12 h-12 bg-jade rounded-xl flex items-center justify-center mb-4">
                    <Icon size={22} className="text-white" />
                  </div>
                  <h3 className="font-serif font-semibold text-white mb-2">{title}</h3>
                  <p className="text-cream-200 text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── How ordering works ────────────────────────────────────────────── */}
        <section className="section-pad bg-cream-100">
          <div className="page-container">
            <div className="text-center mb-12">
              <h2 className="section-title">How Online Ordering Works</h2>
              <p className="section-subtitle mx-auto">
                Four simple steps to get your favourite Asian fusion meal.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {orderSteps.map((s) => (
                <div key={s.step} className="relative">
                  <div className="text-6xl font-serif font-bold text-cream-200 mb-3">{s.step}</div>
                  <h3 className="font-serif font-semibold text-charcoal text-lg mb-2">{s.title}</h3>
                  <p className="text-charcoal-400 text-sm leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
            <div className="text-center mt-10">
              <Link href="/menu" className="btn-primary text-base px-8 py-3.5">
                <ShoppingCart size={20} />
                Start Your Order
              </Link>
            </div>
          </div>
        </section>

        {/* ── Delivery CTA ──────────────────────────────────────────────────── */}
        <section className="section-pad bg-jade">
          <div className="page-container flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl text-white mb-3">
                We Deliver to Your Door
              </h2>
              <p className="text-jade-100 text-lg max-w-lg">
                Check if we deliver to your area — covering Kuala Lumpur,
                Petaling Jaya, Shah Alam, and major US cities.
              </p>
            </div>
            <Link
              href="/cart"
              className="shrink-0 flex items-center gap-2 px-7 py-4 bg-white text-jade font-semibold rounded-2xl hover:bg-cream-50 transition-colors shadow-lg"
            >
              <Truck size={20} />
              Check Delivery
            </Link>
          </div>
        </section>

        {/* ── Reviews ───────────────────────────────────────────────────────── */}
        <section className="section-pad">
          <div className="page-container">
            <div className="text-center mb-12">
              <h2 className="section-title">What Our Guests Say</h2>
              <p className="section-subtitle mx-auto">
                Real reviews from real diners who love {restaurantConfig.name}.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {testimonials.map((t) => (
                <div key={t.name} className="card p-5">
                  <div className="flex mb-3">
                    {Array.from({ length: t.rating }).map((_, i) => (
                      <Star key={i} size={14} className="text-amber-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-charcoal-500 text-sm leading-relaxed mb-4">
                    "{t.text}"
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-charcoal text-sm">{t.name}</span>
                    <span className="badge badge-green text-[10px]">{t.tag}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Reservation CTA ───────────────────────────────────────────────── */}
        <section className="section-pad bg-cream-100">
          <div className="page-container grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="relative h-80 rounded-3xl overflow-hidden shadow-card-hover">
              <Image
                src={restaurantConfig.images.about}
                alt={`${restaurantConfig.name} restaurant interior — modern Asian fusion dining`}
                fill className="object-cover"
              />
            </div>
            <div>
              <h2 className="section-title">Reserve Your Table</h2>
              <p className="text-charcoal-500 text-lg leading-relaxed mb-6">
                Book a table for a special occasion, a date night, or a casual
                meal with the family. No account needed — just fill in your
                details and we'll confirm your booking.
              </p>
              <ul className="space-y-3 mb-8 text-sm text-charcoal-500">
                {[
                  'Up to 20 guests',
                  'Indoor and outdoor seating',
                  'Special occasion requests welcome',
                  'No deposit required',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-jade-100 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-jade rounded-full" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/reservation" className="btn-jade text-base px-7 py-3.5">
                <Calendar size={20} />
                Book a Table
              </Link>
            </div>
          </div>
        </section>

        {/* ── Opening hours + contact ───────────────────────────────────────── */}
        <section className="section-pad">
          <div className="page-container">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Hours */}
              <div className="card p-6">
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 bg-jade-50 rounded-xl flex items-center justify-center">
                    <Clock size={20} className="text-jade" />
                  </div>
                  <h3 className="font-serif font-semibold text-charcoal text-lg">Opening Hours</h3>
                </div>
                <ul className="space-y-3 text-sm">
                  {restaurantConfig.openingHours.filter(({ open }) => open).map(({ day, hours }) => (
                    <li key={day} className="flex justify-between text-charcoal-500">
                      <span className="font-medium text-charcoal">{day}</span>
                      <span>{hours}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact */}
              <div className="card p-6">
                <h3 className="font-serif font-semibold text-charcoal text-lg mb-5">Get in Touch</h3>
                <ul className="space-y-4">
                  {[
                    { icon: MapPin, label: restaurantConfig.address },
                    { icon: Phone, label: restaurantConfig.phone, href: restaurantContactLinks.phone },
                    { icon: Mail, label: restaurantConfig.email, href: restaurantContactLinks.email },
                  ].map(({ icon: Icon, label, href }) => (
                    <li key={label} className="flex items-start gap-3 text-sm text-charcoal-500">
                      <Icon size={16} className="text-jade mt-0.5 shrink-0" />
                      {href ? (
                        <a href={href} className="hover:text-jade transition-colors">
                          {label}
                        </a>
                      ) : (
                        <span>{label}</span>
                      )}
                    </li>
                  ))}
                </ul>
                <Link href="/contact" className="btn-ghost mt-4 w-full justify-center">
                  Contact Us <ArrowRight size={15} />
                </Link>
              </div>

              {/* Map placeholder */}
              <div className="card overflow-hidden">
                <div className="bg-cream-100 h-full min-h-[200px] flex items-center justify-center rounded-2xl">
                  <div className="text-center text-charcoal-400">
                    <MapPin size={40} className="mx-auto mb-2 text-jade" />
                    <p className="text-sm font-medium">Find us on the map</p>
                    <Link href="/contact" className="text-xs text-jade hover:underline mt-1 inline-block">
                      Get Directions →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
