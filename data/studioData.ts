export type ServiceCategory = "Haircuts" | "Shave and Shape" | "Packages";

export type StudioService = {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string;
  duration: number;
  price: number;
  image?: string;
  imageAlt?: string;
};

export type Barber = {
  id: string;
  name: string;
  role: string;
  specialty: string;
  bio: string;
  image: string;
};

export const services: StudioService[] = [
  {
    id: "adult-cut",
    name: "Adult Cut",
    category: "Haircuts",
    description: "A sharp, easy-to-wear cut with a clean finish. Bring a reference or let us guide you.",
    duration: 45,
    price: 100,
    image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Barber shaping a short haircut",
  },
  {
    id: "children-cut",
    name: "Children's Cut",
    category: "Haircuts",
    description: "A patient, comfortable cut for the young ones. Parents and guardians are welcome to stay close.",
    duration: 30,
    price: 70,
    image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=85",
    imageAlt: "A child getting a haircut at the barbershop",
  },
  {
    id: "cut-and-dye",
    name: "Cut and Dye",
    category: "Haircuts",
    description: "Fresh colour and a clean cut, chosen to suit your style. We will talk shade and aftercare first.",
    duration: 90,
    price: 220,
    image: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=85",
    imageAlt: "A barber finishing a fresh haircut",
  },
  {
    id: "perming-cut",
    name: "Perming Cut",
    category: "Haircuts",
    description: "Texture, shape and a considered finish, with a quick consultation before we begin.",
    duration: 120,
    price: 300,
    image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Barber preparing a client's hair for styling",
  },
  {
    id: "shape-and-dye",
    name: "Shape and Dye",
    category: "Shave and Shape",
    description: "Clean edges, balanced shaping and colour where you want it.",
    duration: 45,
    price: 120,
    image: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=900&q=85",
    imageAlt: "Barber shaping a client's hairline",
  },
  {
    id: "shaving",
    name: "Shaving",
    category: "Shave and Shape",
    description: "A close, comfortable shave with warm towels and a calm finish.",
    duration: 30,
    price: 60,
    image: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=900&q=85",
    imageAlt: "A welcoming barbershop ready for an appointment",
  },
  {
    id: "cut-and-shave",
    name: "Cut and Shave",
    category: "Packages",
    description: "An adult cut and a clean shave, finished together in one easy visit.",
    duration: 75,
    price: 140,
    image: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&w=900&q=85",
    imageAlt: "A barber finishing a haircut and shave",
  },
  {
    id: "full-groom",
    name: "The Full Groom",
    category: "Packages",
    description: "A fresh cut, precise shape and warm-towel shave. Leave feeling put together.",
    duration: 90,
    price: 240,
    image: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=900&q=85",
    imageAlt: "A barber preparing grooming tools for a full service",
  },
];

export const barbers: Barber[] = [
  {
    id: "kwame",
    name: "Kwame Mensah",
    role: "Studio founder",
    specialty: "Everyday cuts & clean finishes",
    bio: "Kwame is big on listening first and getting the details right. Expect an easy chair, good conversation and a cut that grows out well.",
    image: "https://images.unsplash.com/photo-1656848222673-e07026bb242e?auto=format&fit=crop&w=900&h=900&q=85",
  },
  {
    id: "kojo",
    name: "Kojo Asare",
    role: "Senior barber",
    specialty: "Fades, colour & modern shapes",
    bio: "Kojo brings a steady hand to sharp fades and colour work, with practical advice to keep the look fresh between visits.",
    image: "https://images.unsplash.com/photo-1647278618937-2aec010ba9e4?auto=format&fit=crop&w=900&h=900&q=85",
  },
  {
    id: "akosua",
    name: "Akosua Boateng",
    role: "Barber & grooming specialist",
    specialty: "Shape-ups, shaves & styling",
    bio: "Akosua is known for thoughtful shape-ups and a gentle, precise shave. She makes sure every client feels at ease in the chair.",
    image: "https://images.unsplash.com/photo-1726590452500-f7fbcfd96ca6?auto=format&fit=crop&w=900&h=900&q=85",
  },
];

export const timeSlots = [
  "09:00",
  "09:45",
  "10:30",
  "11:15",
  "12:00",
  "13:00",
  "13:45",
  "14:30",
  "15:15",
  "16:00",
  "16:45",
];

export const reviews = [
  {
    quote: "Kwame takes his time and still gets me out when he says he will. The cut is clean every time.",
    name: "Nana A.",
    detail: "Regular client",
  },
  {
    quote: "Kojo got the colour just how we discussed. Good advice, no pressure, and the finish came out sharp.",
    name: "Yaw B.",
    detail: "Cut and Dye",
  },
  {
    quote: "They were patient with my son and made his first proper haircut easy. We will be back.",
    name: "Ama D.",
    detail: "Children's Cut",
  },
];

export const faqs = [
  {
    question: "Do I need to book ahead?",
    answer: "Booking ahead is the best way to get the time and barber you prefer. We keep a few walk-in spaces when we can, but they are not guaranteed.",
  },
  {
    question: "Can I request a particular barber?",
    answer: "Yes. Choose your barber while booking, or select First Available if you are happy to see whoever has the next suitable appointment.",
  },
  {
    question: "What if I need to change my appointment?",
    answer: "Call or WhatsApp the studio as early as you can and we will help find another time that works.",
  },
  {
    question: "Where can I find you?",
    answer: "We are in Osu, Accra, easy to reach from central Accra.",
  },
];

export const openingHours = [
  { day: "Monday – Friday", hours: "9:00 am – 7:00 pm" },
  { day: "Saturday", hours: "9:00 am – 6:00 pm" },
  { day: "Sunday", hours: "Closed" },
];

export const studioDetails = {
  name: "Atelier Grooming",
  address: "Osu, Accra, Ghana",
  phone: "+233 24 000 0000",
  phoneHref: "+233240000000",
  whatsappHref: "https://wa.me/233240000000",
};
