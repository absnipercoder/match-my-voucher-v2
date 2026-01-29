"use client"

import { useState } from "react"
import Link from "next/link"
import { useApp } from "@/context/app-context"
import useEmblaCarousel from "embla-carousel-react"

export default function HomePage() {
  const { isSignedIn, setShowSignInModal } = useApp()
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, align: "start", containScroll: "trimSnaps" })

  const [homeFilters, setHomeFilters] = useState({
    borough: "",
    bedrooms: "",
    voucherType: "",
    pets: "",
    readiness: "",
  })

  // Sample data would be fetched from API in real app
  const sampleTenants = [
    {
      name: "Sarah M.",
      voucher: "Section 8",
      beds: 2,
      borough: "Bronx",
      readiness: "Ready now",
      pets: "No",
      agent: "The House",
      initials: "SM",
      bgColor: "bg-blue-500",
    },
    {
      name: "Marcus J.",
      voucher: "CityFHEPS",
      beds: 1,
      borough: "Queens",
      readiness: "30 days",
      pets: "Cat",
      agent: "Agent HA-234-5678",
      initials: "MJ",
      bgColor: "bg-purple-500",
    },
    {
      name: "Rodriguez Family",
      voucher: "Section 8",
      beds: 3,
      borough: "Brooklyn",
      readiness: "Ready now",
      pets: "Service animal",
      agent: "The House",
      initials: "RF",
      bgColor: "bg-emerald-500",
    },
    {
      name: "Jennifer L.",
      voucher: "HASA",
      beds: 2,
      borough: "Manhattan",
      readiness: "60+ days",
      pets: "No",
      agent: "Agent HA-123-4567",
      initials: "JL",
      bgColor: "bg-amber-500",
    },
    {
      name: "David C.",
      voucher: "CityFHEPS",
      beds: 1,
      borough: "Bronx",
      readiness: "Ready now",
      pets: "Dog",
      agent: "The House",
      initials: "DC",
      bgColor: "bg-rose-500",
    },
    {
      name: "Thompson Family",
      voucher: "Section 8",
      beds: 4,
      borough: "Queens",
      readiness: "30 days",
      pets: "No",
      agent: "Agent HA-456-7890",
      initials: "TF",
      bgColor: "bg-teal-500",
    },
  ]

  return (
    <div className="space-y-0 -m-6">
      {/* Hero Section */}
      <section className="bg-white py-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Badge */}
          <div className="flex justify-center mb-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full border border-slate-200">
              <svg className="w-5 h-5 text-[#1e3a8a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              <span className="text-sm font-semibold text-slate-700">The Largest Voucher-Ready Tenant Directory</span>
            </div>
          </div>

          {/* Main Headline */}
          <div className="text-center mb-6 animate-slide-up">
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 mb-4 leading-tight">
              Discover Your Next
              <br />
              <span className="text-[#2563eb]">Voucher-Tenant</span>
            </h2>
            <p className="text-lg md:text-xl text-slate-600 max-w-4xl mx-auto leading-relaxed">
              We maintain the most up-to-date database of voucher-ready tenants. Simply search, filter, and connect with
              your ideal tenant match.
            </p>
          </div>

          {/* Search Filters */}
          <div className="max-w-5xl mx-auto mb-8">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex flex-col">
                <label className="text-xs font-medium text-slate-700 mb-1.5">Borough</label>
                <select
                  value={homeFilters.borough}
                  onChange={(e) => setHomeFilters((f) => ({ ...f, borough: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
                >
                  <option value="">All</option>
                  <option value="Bronx">Bronx</option>
                  <option value="Brooklyn">Brooklyn</option>
                  <option value="Manhattan">Manhattan</option>
                  <option value="Queens">Queens</option>
                  <option value="Staten Island">Staten Island</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-medium text-slate-700 mb-1.5">Bedrooms</label>
                <select
                  value={homeFilters.bedrooms}
                  onChange={(e) => setHomeFilters((f) => ({ ...f, bedrooms: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="0">Studio</option>
                  <option value="1">1 BR</option>
                  <option value="2">2 BR</option>
                  <option value="3">3 BR</option>
                  <option value="4">4+ BR</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-medium text-slate-700 mb-1.5">Voucher type</label>
                <select
                  value={homeFilters.voucherType}
                  onChange={(e) => setHomeFilters((f) => ({ ...f, voucherType: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="Section 8">Section 8</option>
                  <option value="CityFHEPS">CityFHEPS</option>
                  <option value="HASA">HASA</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-medium text-slate-700 mb-1.5">Pets</label>
                <select
                  value={homeFilters.pets}
                  onChange={(e) => setHomeFilters((f) => ({ ...f, pets: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                  <option value="Service animal">Service animal</option>
                </select>
              </div>

              <div className="flex flex-col">
                <label className="text-xs font-medium text-slate-700 mb-1.5">Readiness</label>
                <select
                  value={homeFilters.readiness}
                  onChange={(e) => setHomeFilters((f) => ({ ...f, readiness: e.target.value }))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e3a8a] focus:border-transparent"
                >
                  <option value="">Any</option>
                  <option value="Ready now">Ready now</option>
                  <option value="30 days">30 days</option>
                  <option value="60+ days">60+ days</option>
                </select>
              </div>
            </div>
          </div>

          {/* Sample Tenant Cards Carousel */}
          <div className="relative mt-12">
            <div className="flex justify-between items-center mb-4 px-2">
               <h3 className="font-semibold text-slate-800 text-sm">Featured Tenants</h3>
               <div className="flex gap-2">
                 <button className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors" onClick={() => emblaApi?.scrollPrev()}>
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                 </button>
                 <button className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors" onClick={() => emblaApi?.scrollNext()}>
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                 </button>
               </div>
            </div>

            <div className="overflow-hidden" ref={emblaRef}>
              <div className="flex gap-4 px-4 touch-pan-y">
                {sampleTenants.map((tenant, idx) => (
                  <div
                    key={idx}
                    className="flex-shrink-0 w-64 bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:shadow-lg transition-shadow select-none"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className={`w-10 h-10 ${tenant.bgColor} rounded-full flex items-center justify-center text-white font-semibold text-sm`}
                      >
                        {tenant.initials}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 text-sm">{tenant.name}</p>
                        <p className="text-xs text-slate-500">{tenant.voucher}</p>
                      </div>
                    </div>
                    <div className="space-y-1 text-xs text-slate-600">
                      <p>
                        <span className="font-medium">Borough:</span> {tenant.borough}
                      </p>
                      <p>
                        <span className="font-medium">Bedrooms:</span> {tenant.beds}
                      </p>
                      <p>
                        <span className="font-medium">Readiness:</span> {tenant.readiness}
                      </p>
                      <p>
                        <span className="font-medium">Pets:</span> {tenant.pets}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link
              href="/directory"
              className="px-8 py-3 bg-[#0F2537] text-white rounded-full font-semibold hover:bg-[#0A1A28] transition-colors text-center"
            >
              Browse Tenant Directory
            </Link>
            <Link
              href="/agent-profile"
              className="px-8 py-3 bg-white text-[#0F2537] border-2 border-[#0F2537] rounded-full font-semibold hover:bg-slate-50 transition-colors text-center"
            >
              Become a Preferred Agent
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-50 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#0F2537] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">👤</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Create Your Profile</h3>
              <p className="text-sm text-slate-600">Tell us what you need in 2 minutes</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#0F2537] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">👁️</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Turn on Visibility</h3>
              <p className="text-sm text-slate-600">Let landlords & agents find you</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#0F2537] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-2">Watch Matches Roll In</h3>
              <p className="text-sm text-slate-600">Get notified when units match your needs</p>
            </div>
          </div>
        </div>
      </section>

      {/* For Agents Section */}
      <section className="bg-[#0F2537] py-16 px-6 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Work Smarter, Not Harder</h2>
          <p className="text-lg text-slate-300 mb-8">Flip the model—let clients come to you.</p>
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="text-3xl mb-3">📝</div>
              <h3 className="font-semibold mb-2">Become a Member</h3>
              <p className="text-sm text-slate-300">Create your agent profile—30 days free</p>
            </div>
            <div>
              <div className="text-3xl mb-3">🔗</div>
              <h3 className="font-semibold mb-2">Share Your Agent ID</h3>
              <p className="text-sm text-slate-300">Give it to your voucher-holding clients</p>
            </div>
            <div>
              <div className="text-3xl mb-3">💰</div>
              <h3 className="font-semibold mb-2">Leads Delivered to You</h3>
              <p className="text-sm text-slate-300">Get notified when your clients match</p>
            </div>
          </div>
          <Link
            href="/dashboard/agent-profile"
            className="inline-block px-8 py-3 bg-white text-[#0F2537] rounded-full font-semibold hover:bg-slate-100 transition-colors"
          >
            Start Your Free Trial
          </Link>
          <p className="text-xs text-slate-400 mt-3">$99/month after trial • Cancel anytime</p>
        </div>
      </section>
    </div>
  )
}
