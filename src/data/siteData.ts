export interface ServiceItem {
  icon: string;
  title: string;
  description: string;
}

export interface VehicleItem {
  id: string;
  name: string;
  image: string;
  alt: string;
  models: string;
  subtitle: string;
  price: string;
}

export interface GalleryItem {
  image: string;
  alt: string;
  caption: string;
}

export interface WhyUsItem {
  icon: string;
  title: string;
  description: string;
}

export const WHATSAPP_NUMBER = "919512510769";
export const PHONE_DISPLAY = "9512510769";
export const PHONE_TEL = "tel:+919512510769";
export const EMAIL_ADDRESS = "bhupendrasinghchouhan2272002@gmail.com";
export const MAPS_URL =
  "https://www.google.com/maps/search/?api=1&query=132+Feet+Ring+Road+Opposite+Valinath+Chowk+BRTS+Bus+Stand+Ahmedabad";

export const SERVICES: ServiceItem[] = [
  {
    icon: "🚗",
    title: "Car Rental",
    description: "Clean, comfortable cars available for local and outstation trips.",
  },
  {
    icon: "✈️",
    title: "Airport Transfer",
    description: "Reliable 24/7 pickup and drop service for Ahmedabad Airport.",
  },
  {
    icon: "🌴",
    title: "Tour Packages",
    description: "Customized tour packages across Gujarat and top destinations.",
  },
  {
    icon: "🚕",
    title: "Outstation",
    description: "Safe and affordable outstation taxi service across Gujarat and India.",
  },
];

export const VEHICLES: VehicleItem[] = [
  {
    id: "Sedan",
    name: "Sedan",
    image: "/images/sedan.jpg",
    alt: "Sedan Car Rental Ahmedabad",
    models: "Dzire • Aura • Etios",
    subtitle: "Comfortable for Local & Outstation",
    price: "💰 Call for Price",
  },
  {
    id: "SUV",
    name: "SUV",
    image: "/images/suv.jpg",
    alt: "SUV Car Rental Ahmedabad",
    models: "Creta • XUV • Scorpio",
    subtitle: "Perfect for Family & Long Trips",
    price: "💰 Call for Price",
  },
  {
    id: "Innova",
    name: "Innova",
    image: "/images/innova.jpg",
    alt: "Innova Crysta Rental Ahmedabad",
    models: "Innova • Innova Crysta",
    subtitle: "Premium Family Travel",
    price: "💰 Call for Price",
  },
  {
    id: "Tempo Traveller",
    name: "Tempo Traveller",
    image: "/images/tempo_traveller.jpg",
    alt: "Tempo Traveller Ahmedabad",
    models: "9 • 12 • 17 • 20 Seater",
    subtitle: "Group & Tour Travel",
    price: "💰 Call for Price",
  },
  {
    id: "Bus",
    name: "Bus",
    image: "/images/bus.jpg",
    alt: "Bus Rental Ahmedabad",
    models: "Group Travel Available",
    subtitle: "Gujarat & Outstation",
    price: "💰 Call for Price",
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    image: "/images/sedan.jpg",
    alt: "Sedan Car Rental Ahmedabad",
    caption: "🚗 Comfortable Sedan",
  },
  {
    image: "/images/suv.jpg",
    alt: "SUV Car Rental Ahmedabad",
    caption: "🚙 Premium SUV",
  },
  {
    image: "/images/innova.jpg",
    alt: "Innova Crysta Ahmedabad",
    caption: "🚘 Innova & Crysta",
  },
  {
    image: "/images/tempo_traveller.jpg",
    alt: "Tempo Traveller Ahmedabad",
    caption: "🚌 Tempo Traveller",
  },
  {
    image: "/images/bus.jpg",
    alt: "Bus Rental Ahmedabad",
    caption: "🚌 Group Travel",
  },
  {
    image: "/images/hero.jpg",
    alt: "Chauhan Tour and Travels",
    caption: "🌴 Explore With Us",
  },
];

export const WHY_US_ITEMS: WhyUsItem[] = [
  {
    icon: "🚗",
    title: "Comfortable Vehicles",
    description: "Well-maintained cars, Tempo Travellers, and buses for every group size.",
  },
  {
    icon: "👨‍✈️",
    title: "Experienced Drivers",
    description: "Safe and punctual journeys with experienced, professional drivers.",
  },
  {
    icon: "💰",
    title: "Best Price",
    description: "Transparent, competitive pricing tailored to your travel needs.",
  },
  {
    icon: "📞",
    title: "24/7 Support",
    description: "Quick and easy support for bookings and travel assistance anytime.",
  },
];

export const VEHICLE_OPTIONS = [
  { value: "", label: "Select Vehicle" },
  { value: "All Cars Available", label: "All Cars Available" },
  { value: "Sedan", label: "Sedan – Dzire / Aura / Etios" },
  { value: "SUV", label: "SUV – Creta / XUV / Scorpio" },
  { value: "Innova", label: "Innova / Innova Crysta" },
  { value: "Luxury Car", label: "Luxury Car" },
  { value: "Tempo Traveller", label: "Tempo Traveller – 9/12/17/20 Seater" },
  { value: "Bus", label: "Bus – Group Travel" },
];
