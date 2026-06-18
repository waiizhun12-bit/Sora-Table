export const restaurantConfig = {
  name: "Sora Table",
  tagline: "Modern Asian Fusion, Freshly Made",
  cuisine: "Asian Fusion",
  phone: "+60 12-345 6789",
  whatsapp: "+60123456789",
  email: "hello@soratable.com",
  address: "Demo Address, Kuala Lumpur",
  currency: "MYR",
  country: "Malaysia",
  taxPercentage: 6,
  serviceFeePercentage: 10,
  logo: "/images/logo.png",
  brand: {
    primaryColor: "jade",
    accentColor: "terracotta",
    style: "modern-minimal",
  },
  images: {
    hero: "/images/hero.jpg",
    about: "/images/about.jpg",
    fallbackFood: "/images/food-placeholder.jpg",
    homeHeroGrid: [
      "/images/hero.jpg",
      "/images/menu/korean-chili-chicken-bao.jpg",
      "/images/menu/miso-butter-salmon-bowl.jpg",
      "/images/menu/matcha-tiramisu.jpg",
    ],
    featuredDishes: {
      koreanChiliChickenBao: "/images/menu/korean-chili-chicken-bao.jpg",
      misoButterSalmonBowl: "/images/menu/miso-butter-salmon-bowl.jpg",
      sambalGarlicPrawnNoodles: "/images/menu/sambal-garlic-prawn-noodles.jpg",
      matchaTiramisu: "/images/menu/matcha-tiramisu.jpg",
    },
    gallery: [
      "/images/gallery/gallery-1.jpg",
      "/images/gallery/gallery-2.jpg",
      "/images/gallery/gallery-3.jpg",
      "/images/gallery/gallery-4.jpg",
      "/images/gallery/gallery-5.jpg",
      "/images/gallery/gallery-6.jpg",
      "/images/gallery/gallery-7.jpg",
      "/images/gallery/gallery-8.jpg",
    ],
    team: {
      executiveChef: "/images/brand/chef-kenji.jpg",
      pastryChef: "/images/brand/chef-aisha.jpg",
      sousChef: "/images/brand/chef-minji.jpg",
    },
  },
  openingHours: [
    {
      day: "Monday – Thursday",
      shortDay: "Mon – Thu",
      hours: "11:00 AM – 10:00 PM",
      shortHours: "11 AM – 10 PM",
      open: true,
    },
    {
      day: "Friday – Saturday",
      shortDay: "Fri – Sat",
      hours: "11:00 AM – 11:30 PM",
      shortHours: "11 AM – 11:30 PM",
      open: true,
    },
    {
      day: "Sunday",
      shortDay: "Sunday",
      hours: "12:00 PM – 9:30 PM",
      shortHours: "12 PM – 9:30 PM",
      open: true,
    },
    {
      day: "Public Holidays",
      shortDay: "Public Holidays",
      hours: "May vary",
      shortHours: "May vary",
      open: false,
    },
  ],
};

export const restaurantContactLinks = {
  phone: `tel:${restaurantConfig.phone.replace(/[^+\d]/g, "")}`,
  email: `mailto:${restaurantConfig.email}`,
  whatsapp: `https://wa.me/${restaurantConfig.whatsapp.replace(/\D/g, "")}`,
};

export const restaurantOpeningHoursText = restaurantConfig.openingHours
  .map(({ shortDay, shortHours }) => `${shortDay}: ${shortHours}`)
  .join("\n");
