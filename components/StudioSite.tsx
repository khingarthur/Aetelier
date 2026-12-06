"use client";

import Image from "next/image";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  Instagram,
  Menu,
  Phone,
  Scissors,
  Star,
  X,
} from "lucide-react";
import { FormEvent, useState } from "react";
import {
  barbers,
  faqs,
  openingHours,
  reviews,
  services,
  studioDetails,
  timeSlots,
  type ServiceCategory,
} from "@/data/studioData";

const categories: ServiceCategory[] = ["Haircuts", "Shave and Shape", "Packages"];
const navigation = [
  { label: "Services", href: "#services" },
  { label: "Team", href: "#team" },
  { label: "Reviews", href: "#reviews" },
  { label: "Location", href: "#location" },
];

type BookingDetails = {
  name: string;
  phone: string;
  notes: string;
};

function getToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Accra",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function getAccraMinutes() {
  const parts = new Intl.DateTimeFormat("en-GH", {
    timeZone: "Africa/Accra",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const hour = Number(parts.find((part) => part.type === "hour")?.value);
  const minute = Number(parts.find((part) => part.type === "minute")?.value);
  return hour * 60 + minute;
}

function londonDateTimeToUtc(date: string, time: string) {
  const targetTime = Date.parse(`${date}T${time}:00Z`);
  const parts = new Intl.DateTimeFormat("en-GH", {
    timeZone: "Africa/Accra",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(targetTime));
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const londonTimeAsUtc = Date.UTC(value("year"), value("month") - 1, value("day"), value("hour"), value("minute"));
  return new Date(targetTime - (londonTimeAsUtc - targetTime));
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-GH", {
    style: "currency",
    currency: "GHS",
    maximumFractionDigits: 0,
  }).format(price);
}

function formatAppointmentDate(date: string) {
  return new Intl.DateTimeFormat("en-GH", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Africa/Accra",
  }).format(new Date(`${date}T12:00:00Z`));
}

export default function StudioSite() {
  const [selectedServiceId, setSelectedServiceId] = useState(services[0].id);
  const [selectedBarberId, setSelectedBarberId] = useState("first");
  const [selectedDate, setSelectedDate] = useState(getToday);
  const [selectedTime, setSelectedTime] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [bookingReference, setBookingReference] = useState("");
  const [formError, setFormError] = useState("");

  const selectedService =
    services.find((service) => service.id === selectedServiceId) ?? services[0];
  const selectedBarber = barbers.find((barber) => barber.id === selectedBarberId);
  const selectedWeekday = new Date(`${selectedDate}T12:00:00`).getDay();
  const closingTime = selectedWeekday === 6 ? 17 * 60 : 19 * 60;
  const currentMinute = getAccraMinutes() + 30;
  const earliestTime = selectedDate === getToday() ? currentMinute : 0;
  const availableSlots = selectedWeekday === 0
    ? []
    : timeSlots.filter((time) => {
        const [hour, minute] = time.split(":").map(Number);
        const startMinute = hour * 60 + minute;
        return startMinute >= earliestTime && startMinute + selectedService.duration <= closingTime;
      });

  function goToBooking(serviceId?: string) {
    if (serviceId) {
      setSelectedServiceId(serviceId);
      setSelectedTime("");
    }
    setBooking(null);
    window.setTimeout(() => {
      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
    }, 0);
  }

  function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const details = {
      name: String(formData.get("name") ?? "").trim(),
      phone: String(formData.get("phone") ?? "").trim(),
      notes: String(formData.get("notes") ?? "").trim(),
    };

    if (!details.name) {
      setFormError("Please enter your full name.");
      return;
    }
    if (!/^[0-9+ ]{7,24}$/.test(details.phone) || !/\d/.test(details.phone)) {
      setFormError("Please enter a valid phone number.");
      return;
    }
    if (!availableSlots.includes(selectedTime)) {
      setFormError("Please choose an available appointment time.");
      return;
    }
    setFormError("");
    setBookingReference(`AT-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
    setBooking(details);
    event.currentTarget.reset();
  }

  function resetBooking() {
    setBooking(null);
    setSelectedTime("");
    setSelectedBarberId("first");
    setSelectedServiceId(services[0].id);
    setSelectedDate(getToday());
  }

  function downloadCalendarEvent() {
    if (!booking) return;

    const startsAt = londonDateTimeToUtc(selectedDate, selectedTime);
    const endsAt = new Date(startsAt.getTime() + selectedService.duration * 60_000);
    const toCalendarDate = (date: Date) =>
      date.toISOString().replace(/[-:]|\.\d{3}/g, "");
    const escapeCalendarText = (value: string) =>
      value.replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\\;").replace(/\n/g, "\\n");
    const eventText = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Atelier Grooming//Booking//EN",
      "BEGIN:VEVENT",
      `UID:${bookingReference}@atelier-grooming.local`,
      `DTSTAMP:${toCalendarDate(new Date())}`,
      `DTSTART:${toCalendarDate(startsAt)}`,
      `DTEND:${toCalendarDate(endsAt)}`,
      `SUMMARY:${escapeCalendarText(`${selectedService.name} at Atelier Grooming`)}`,
      `LOCATION:${escapeCalendarText(studioDetails.address)}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const calendarFile = new Blob([eventText], { type: "text/calendar;charset=utf-8" });
    const downloadUrl = URL.createObjectURL(calendarFile);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `${bookingReference.toLowerCase()}.ics`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  }

  return (
    <main>
      <header className="sticky top-0 z-40 border-b border-line bg-paper">
        <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <a
            href="#home"
            aria-label="Atelier Grooming home"
            className="flex items-center gap-3 text-ink"
          >
            <span className="flex h-10 w-10 items-center justify-center border border-line text-forest">
              <Scissors size={19} strokeWidth={1.5} />
            </span>
            <span className="font-serif text-[20px] tracking-[-0.04em] sm:text-[22px]">
              Atelier <span className="font-sans text-[10px] font-medium uppercase tracking-[0.19em]">Grooming</span>
            </span>
          </a>

          <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-[13px] text-stone-600 transition-colors hover:text-forest"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => goToBooking()}
              className="hidden bg-forest px-5 py-3 text-[12px] font-semibold tracking-[0.04em] text-white transition-colors hover:bg-[#143326] sm:inline-flex"
            >
              Book an appointment
            </button>
            <button
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="flex h-11 w-11 items-center justify-center border border-line text-ink md:hidden"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <nav aria-label="Mobile navigation" className="border-t border-line bg-paper px-5 py-4 md:hidden">
            <div className="mx-auto flex max-w-7xl flex-col">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="border-b border-line py-3 text-sm text-stone-700"
                >
                  {item.label}
                </a>
              ))}
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  goToBooking();
                }}
                className="mt-4 bg-forest px-5 py-3 text-left text-sm font-medium text-white"
              >
                Book an appointment
              </button>
            </div>
          </nav>
        )}
      </header>

      <section id="home" className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 sm:pb-24 sm:pt-16 lg:grid-cols-[0.88fr_1.12fr] lg:gap-16 lg:px-12 lg:pb-28 lg:pt-20">
        <div className="max-w-xl">
          <div className="mb-7 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">
            <span className="h-px w-8 bg-forest" />
            A neighbourhood barbershop, Osu
          </div>
          <h1 className="font-serif text-[clamp(3.35rem,6.6vw,6.1rem)] leading-[0.98] tracking-[-0.065em] text-ink">
            A good cut,
            <br />
            well considered.
          </h1>
          <p className="mt-7 max-w-md text-[15px] leading-7 text-stone-600 sm:text-base">
            Fresh cuts, clean shapes and good conversation. Pull up, take your
            time and leave looking sharp.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              onClick={() => goToBooking()}
              className="inline-flex items-center gap-3 bg-forest px-6 py-4 text-[13px] font-semibold text-white transition-colors hover:bg-[#143326]"
            >
              Book your chair <ArrowRight size={16} />
            </button>
            <a href="#services" className="inline-flex items-center gap-2 px-2 py-3 text-[13px] font-medium text-ink hover:text-forest">
              Explore services <ArrowDown size={15} />
            </a>
          </div>
          <div className="mt-12 flex items-start gap-4 border-t border-line pt-5">
            <Clock3 size={17} strokeWidth={1.6} className="mt-0.5 text-forest" />
            <div>
              <p className="text-[12px] font-semibold text-ink">In the chair, Monday to Saturday</p>
              <p className="mt-1 text-[12px] text-stone-500">Weekdays 9–7 · Saturday 9–6 · Osu, Accra</p>
            </div>
          </div>
        </div>

        <div className="relative min-h-[410px] overflow-hidden bg-[#e6e1d8] sm:min-h-[520px]">
          <Image
            src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1600&q=90"
            alt="Warm interior of a neighbourhood barbershop"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover"
          />
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between border border-white/40 bg-ink/75 p-5 text-white sm:bottom-7 sm:left-7 sm:right-7 sm:p-6">
            <div>
              <p className="font-serif text-2xl tracking-[-0.04em]">Make yourself at home.</p>
              <p className="mt-1 text-[11px] tracking-wide text-white/75">Osu · Accra, Ghana</p>
            </div>
            <span className="hidden border-l border-white/30 pl-5 text-right text-[10px] uppercase leading-5 tracking-[0.16em] text-white/80 sm:block">
              Since<br />2016
            </span>
          </div>
        </div>
      </section>

      <section id="services" className="border-y border-line bg-[#f3f1ec]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="mb-12 flex flex-col justify-between gap-5 md:mb-14 md:flex-row md:items-end">
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">The menu</p>
              <h2 className="font-serif text-4xl tracking-[-0.055em] sm:text-5xl">Good work, no fuss.</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-stone-600">
              Every appointment includes time to talk through what you have in mind. We will take it from there.
            </p>
          </div>

          <div className="grid gap-10 lg:grid-cols-3 lg:gap-8">
            {categories.map((category) => (
              <div key={category}>
                <h3 className="mb-2 border-b border-stone-300 pb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-600">
                  {category}
                </h3>
                <div className="grid gap-3">
                  {services.filter((service) => service.category === category).map((service) => (
                    <article
                      key={service.id}
                      className="group relative isolate flex min-h-[220px] flex-col overflow-hidden border border-ink bg-ink p-5 text-paper transition-colors hover:border-stone-500"
                    >
                      {service.image && (
                        <Image
                          src={service.image}
                          alt={service.imageAlt ?? ""}
                          fill
                          sizes="(max-width: 1024px) 100vw, 30vw"
                          className="pointer-events-none object-cover opacity-70 transition-opacity duration-300 group-hover:opacity-80"
                        />
                      )}
                      <div aria-hidden="true" className="absolute inset-0 z-10 bg-ink/55" />
                      <div className="relative z-20 flex flex-1 flex-col">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h4 className="font-serif text-[19px] tracking-[-0.025em]">{service.name}</h4>
                            <p className="mt-2 max-w-[260px] text-[12px] leading-5 text-white/75">{service.description}</p>
                          </div>
                          <span className="shrink-0 text-sm font-medium">{formatPrice(service.price)}</span>
                        </div>
                        <div className="mt-auto flex items-center justify-between border-t border-white/25 pt-3">
                          <span className="inline-flex items-center gap-1.5 text-[11px] text-white/75">
                            <Clock3 size={13} /> {service.duration} mins
                          </span>
                          <button
                            onClick={() => goToBooking(service.id)}
                            className="px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-white/10"
                          >
                            Select <span aria-hidden="true">→</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="booking" className="booking-anchor mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">Make it yours</p>
            <h2 className="font-serif text-4xl tracking-[-0.055em] sm:text-5xl">Book your appointment.</h2>
          </div>
          <p className="max-w-xs text-sm leading-6 text-stone-600">
            Choose a service and a time that suits. We will have the chair ready.
          </p>
        </div>

        {booking ? (
          <div className="grid overflow-hidden border border-line bg-white lg:grid-cols-[1.2fr_0.8fr]">
            <div className="p-7 sm:p-10 lg:p-12">
              <div className="flex h-12 w-12 items-center justify-center border border-forest text-forest">
                <Check size={23} strokeWidth={1.7} />
              </div>
              <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.17em] text-forest">You are all set</p>
              <h3 className="mt-3 font-serif text-4xl tracking-[-0.055em]">See you soon, {booking.name.split(" ")[0]}.</h3>
              <p className="mt-4 max-w-md text-sm leading-6 text-stone-600">
                Your appointment request is confirmed. We have kept the details below so you can add them to your calendar.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <button
                  onClick={downloadCalendarEvent}
                  className="inline-flex items-center gap-2 bg-forest px-5 py-3.5 text-[12px] font-semibold text-white hover:bg-[#143326]"
                >
                  <CalendarDays size={16} /> Add to calendar
                </button>
                <button
                  onClick={resetBooking}
                  className="inline-flex items-center gap-2 border border-line px-5 py-3.5 text-[12px] font-semibold text-ink hover:border-forest"
                >
                  <ArrowLeft size={15} /> Book another
                </button>
              </div>
            </div>
            <div className="border-t border-line bg-[#f6f5f1] p-7 sm:p-10 lg:border-l lg:border-t-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-stone-500">Appointment receipt</p>
              <p className="mt-2 font-mono text-lg tracking-[0.08em] text-forest">{bookingReference}</p>
              <div className="my-6 border-t border-line" />
              <dl className="space-y-5 text-sm">
                <div>
                  <dt className="text-[11px] text-stone-500">Service</dt>
                  <dd className="mt-1 font-medium">{selectedService.name}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-stone-500">Date & time</dt>
                  <dd className="mt-1 font-medium">{formatAppointmentDate(selectedDate)} · {selectedTime}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-stone-500">Barber</dt>
                  <dd className="mt-1 font-medium">{selectedBarber?.name ?? "First available"}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-stone-500">Guest</dt>
                  <dd className="mt-1 font-medium">{booking.name} · {booking.phone}</dd>
                </div>
                {booking.notes && (
                  <div>
                    <dt className="text-[11px] text-stone-500">Note for your barber</dt>
                    <dd className="mt-1 font-medium">{booking.notes}</dd>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-line pt-4">
                  <dt className="font-medium">Total · {selectedService.duration} mins</dt>
                  <dd className="font-semibold">{formatPrice(selectedService.price)}</dd>
                </div>
              </dl>
            </div>
          </div>
        ) : (
          <div className="grid border border-line bg-white lg:grid-cols-[1fr_0.76fr]">
            <div className="p-6 sm:p-9 lg:p-10">
              <div className="grid gap-8 sm:grid-cols-2">
                <div>
                  <StepHeading number="01" title="Choose a service" />
                  <label htmlFor="service" className="sr-only">Choose a service</label>
                  <div className="relative mt-4">
                    <select
                      id="service"
                      value={selectedServiceId}
                      onChange={(event) => {
                        setSelectedServiceId(event.target.value);
                        setSelectedTime("");
                      }}
                      className="h-12 w-full appearance-none border border-line bg-paper px-4 pr-10 text-sm outline-none focus:border-forest"
                    >
                      {services.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name} · {formatPrice(service.price)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone-500" />
                  </div>
                </div>
                <div>
                  <StepHeading number="02" title="Choose your barber" />
                  <label htmlFor="barber" className="sr-only">Choose your barber</label>
                  <div className="relative mt-4">
                    <select
                      id="barber"
                      value={selectedBarberId}
                      onChange={(event) => setSelectedBarberId(event.target.value)}
                      className="h-12 w-full appearance-none border border-line bg-paper px-4 pr-10 text-sm outline-none focus:border-forest"
                    >
                      <option value="first">First available</option>
                      {barbers.map((barber) => (
                        <option key={barber.id} value={barber.id}>{barber.name}</option>
                      ))}
                    </select>
                    <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-stone-500" />
                  </div>
                </div>
              </div>

              <div className="mt-9 border-t border-line pt-8">
                <StepHeading number="03" title="Pick a date & time" />
                <label htmlFor="appointment-date" className="sr-only">Appointment date</label>
                <input
                  id="appointment-date"
                  type="date"
                  min={getToday()}
                  value={selectedDate}
                  onChange={(event) => {
                    setSelectedDate(event.target.value);
                    setSelectedTime("");
                  }}
                  className="mt-4 h-12 w-full border border-line bg-paper px-4 text-sm outline-none focus:border-forest sm:max-w-[260px]"
                />
                {availableSlots.length > 0 ? (
                  <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {availableSlots.map((time) => (
                      <button
                        key={time}
                        type="button"
                        aria-pressed={selectedTime === time}
                        onClick={() => setSelectedTime(time)}
                        className={`min-h-12 border px-2 text-[12px] font-medium transition-colors ${
                          selectedTime === time
                            ? "border-forest bg-forest text-white"
                            : "border-line text-stone-700 hover:border-forest hover:text-forest"
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-5 border border-line bg-paper p-4 text-[12px] leading-5 text-stone-600">
                    No appointment times remain for this day and service. Choose another date to see availability.
                  </p>
                )}
                <p className="mt-3 text-[11px] text-stone-500">Appointments are shown in Ghana time.</p>
              </div>
            </div>

            <div className="border-t border-line bg-[#f6f5f1] p-6 sm:p-9 lg:border-l lg:border-t-0 lg:p-10">
              <StepHeading number="04" title="Your details" />
              <form onSubmit={submitBooking} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="client-name" className="mb-1.5 block text-[11px] font-medium text-stone-700">Full name</label>
                  <input
                    id="client-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={80}
                    pattern=".*\S.*"
                    placeholder="Your name"
                    onChange={() => setFormError("")}
                    className="h-12 w-full border border-line bg-white px-4 text-sm outline-none placeholder:text-stone-400 focus:border-forest"
                  />
                </div>
                <div>
                  <label htmlFor="client-phone" className="mb-1.5 block text-[11px] font-medium text-stone-700">Phone number</label>
                  <input
                    id="client-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    minLength={7}
                    maxLength={24}
                    pattern="(?=.*[0-9])[0-9+ ]{7,24}"
                    title="Enter a phone number using numbers, spaces or +."
                    placeholder="+233 24 000 0000"
                    onChange={() => setFormError("")}
                    className="h-12 w-full border border-line bg-white px-4 text-sm outline-none placeholder:text-stone-400 focus:border-forest"
                  />
                </div>
                <div>
                  <label htmlFor="client-notes" className="mb-1.5 block text-[11px] font-medium text-stone-700">Anything we should know? <span className="font-normal text-stone-400">Optional</span></label>
                  <textarea
                    id="client-notes"
                    name="notes"
                    rows={2}
                    maxLength={300}
                    placeholder="A little note for your barber"
                    className="w-full resize-y border border-line bg-white px-4 py-3 text-sm outline-none placeholder:text-stone-400 focus:border-forest"
                  />
                </div>

                <div className="mt-5 border border-line bg-white p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-semibold">{selectedService.name}</p>
                      <p className="mt-1 text-[11px] text-stone-500">{selectedService.duration} mins · {selectedBarber?.name ?? "First available"}</p>
                    </div>
                    <span className="text-sm font-semibold">{formatPrice(selectedService.price)}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-[11px] text-stone-500">
                    <CalendarDays size={14} />
                    {selectedTime
                      ? `${formatAppointmentDate(selectedDate)} · ${selectedTime}`
                      : "Choose a time to complete your booking"}
                  </div>
                </div>
                {formError && <p role="alert" className="text-[12px] text-forest">{formError}</p>}
                <button
                  type="submit"
                  disabled={!selectedTime}
                  className="flex min-h-12 w-full items-center justify-center gap-2 bg-forest px-5 text-[12px] font-semibold text-white transition-colors hover:bg-[#143326] disabled:cursor-not-allowed disabled:bg-stone-300"
                >
                  Confirm appointment <ArrowRight size={15} />
                </button>
                <p className="text-center text-[10px] leading-4 text-stone-500">No payment needed today. We will see you at the studio.</p>
              </form>
            </div>
          </div>
        )}
      </section>

      <section id="team" className="border-y border-line bg-[#f3f1ec]">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
          <div className="mb-11 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">Good people, good hands</p>
              <h2 className="font-serif text-4xl tracking-[-0.055em] sm:text-5xl">Meet the team.</h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-stone-600">
              Independent barbers with their own point of view, and one shared belief in doing things properly.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {barbers.map((barber) => (
              <article key={barber.id} className="bg-paper">
                <div className="relative aspect-[4/3] overflow-hidden bg-[#ded9d1]">
                  <Image
                    src={barber.image}
                    alt={barber.name}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover object-center"
                  />
                  <span className="absolute bottom-3 left-3 bg-paper px-3 py-2 text-[10px] font-medium uppercase tracking-[0.12em]">{barber.role}</span>
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="font-serif text-2xl tracking-[-0.04em]">{barber.name}</h3>
                  <p className="mt-1 text-[11px] font-semibold text-forest">{barber.specialty}</p>
                  <p className="mt-4 text-[12px] leading-5 text-stone-600">{barber.bio}</p>
                  <button
                    onClick={() => {
                      setSelectedBarberId(barber.id);
                      goToBooking();
                    }}
                    className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold text-ink hover:text-forest"
                  >
                    Book with {barber.name.split(" ")[0]} <ArrowRight size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="reviews" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-12">
        <div className="mb-11 text-center">
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">Word gets around</p>
          <h2 className="font-serif text-4xl tracking-[-0.055em] sm:text-5xl">From the neighbourhood.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {reviews.map((review) => (
            <article key={review.name} className="flex flex-col border border-line p-6 sm:p-7">
              <div className="flex gap-1 text-forest" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }, (_, index) => <Star key={index} size={13} fill="currentColor" strokeWidth={1.2} />)}
              </div>
              <blockquote className="mt-5 flex-1 font-serif text-[18px] leading-7 tracking-[-0.02em] text-ink">
                “{review.quote}”
              </blockquote>
              <div className="mt-7 border-t border-line pt-4">
                <p className="text-[12px] font-semibold">{review.name}</p>
                <p className="mt-1 text-[10px] text-stone-500">{review.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-[#f3f1ec]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24 lg:px-12">
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">A few useful things</p>
            <h2 className="font-serif text-4xl tracking-[-0.055em] sm:text-5xl">Good to know.</h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-stone-600">
              If something else is on your mind, give us a call. We are always happy to help.
            </p>
          </div>
          <div className="border-t border-stone-300">
            {faqs.map((faq, index) => (
              <article key={faq.question} className="border-b border-stone-300">
                <button
                  className="flex w-full items-center justify-between gap-5 py-5 text-left"
                  aria-expanded={openFaq === index}
                  onClick={() => setOpenFaq((current) => current === index ? null : index)}
                >
                  <span className="font-serif text-lg tracking-[-0.02em]">{faq.question}</span>
                  <ChevronDown size={17} className={`shrink-0 text-forest transition-transform ${openFaq === index ? "rotate-180" : ""}`} />
                </button>
                {openFaq === index && (
                  <p className="max-w-2xl pb-5 pr-8 text-[13px] leading-6 text-stone-600">{faq.answer}</p>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="location" className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:px-12">
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-forest">Find your way</p>
          <h2 className="font-serif text-4xl tracking-[-0.055em] sm:text-5xl">A corner of Osu.</h2>
          <p className="mt-5 max-w-md text-sm leading-6 text-stone-600">
            Find us in Osu, easy to reach from around Accra. The kettle is usually on.
          </p>
          <a
            href="https://maps.google.com/?q=Osu,+Accra,+Ghana"
            target="_blank"
            rel="noreferrer"
            className="mt-7 inline-flex items-center gap-2 border-b border-forest pb-1 text-[12px] font-semibold text-forest hover:text-ink"
          >
            Get directions <ArrowRight size={14} />
          </a>
        </div>
        <div className="grid gap-8 sm:grid-cols-2">
          <div>
            <h3 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">Opening hours</h3>
            <dl className="space-y-3">
              {openingHours.map((item) => (
                <div key={item.day} className="flex justify-between gap-3 text-[12px]">
                  <dt className="text-stone-600">{item.day}</dt>
                  <dd className="whitespace-nowrap font-medium">{item.hours}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h3 className="mb-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">Come say hello</h3>
            <address className="not-italic text-[12px] leading-6 text-stone-600">
              {studioDetails.address.split(", ").map((line) => <span key={line} className="block">{line}</span>)}
            </address>
            <a href={`tel:${studioDetails.phoneHref}`} className="mt-4 inline-flex items-center gap-2 text-[12px] font-medium text-ink hover:text-forest">
              <Phone size={14} /> {studioDetails.phone}
            </a>
            <a href={studioDetails.whatsappHref} target="_blank" rel="noreferrer" className="mt-2 block text-[11px] font-medium text-forest hover:text-ink">
              WhatsApp the studio
            </a>
          </div>
        </div>
      </section>

      <footer className="border-t border-line bg-[#f3f1ec]">
        <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 py-8 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <a href="#home" className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center border border-stone-300 text-forest"><Scissors size={17} strokeWidth={1.5} /></span>
            <span className="font-serif text-lg tracking-[-0.04em]">Atelier Grooming</span>
          </a>
          <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-stone-600">
            {navigation.map((item) => <a key={item.href} href={item.href} className="hover:text-forest">{item.label}</a>)}
            <button onClick={() => goToBooking()} className="font-semibold text-forest hover:text-ink">Book now</button>
          </nav>
          <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="inline-flex items-center gap-2 text-[11px] text-stone-600 hover:text-forest">
            <Instagram size={15} /> Follow along
          </a>
          <p className="text-[10px] text-stone-500 md:ml-auto">© 2026 Atelier Grooming</p>
        </div>
      </footer>
    </main>
  );
}

function StepHeading({ number, title }: { number: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-[10px] text-forest">{number}</span>
      <h3 className="text-[13px] font-semibold">{title}</h3>
    </div>
  );
}
