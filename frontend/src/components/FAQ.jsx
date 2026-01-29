import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(null)

  const faqs = [
  {
    question: 'Why choose Eventr for booking events?',
    answer:
      'Eventr makes event discovery and ticket booking simple, fast, and secure. Browse upcoming events, book tickets in just a few clicks, and manage all your bookings in one place.',
  },
  {
    question: 'How do I book tickets on Eventr?',
    answer:
      'Select an event, choose your ticket type and quantity, and complete the checkout process. Once payment is successful, your tickets will be available instantly.',
  },
  {
    question: 'Are my payments and tickets secure?',
    answer:
      'Yes. Eventr uses secure payment gateways and verified ticketing to ensure your transactions are safe and your tickets are authentic.',
  },
  {
    question: 'Can I view and manage my booked tickets later?',
    answer:
      'Absolutely. You can access all your booked events, ticket details, and booking history from your Eventr account anytime.',
  },
]


  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-16">
      <div className="text-center mb-8 sm:mb-12">
        <span className="inline-block px-3 sm:px-4 py-1 rounded-full border border-gray-300 text-xs sm:text-sm font-medium text-gray-600 mb-4 sm:mb-6">
          FAQ
        </span>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
          Get Answers To Common Questions
        </h2>
        <p className="text-xs sm:text-sm text-gray-600 max-w-2xl mx-auto px-2">
           Everything you need to know about discovering events, booking tickets, and managing your bookings on Eventr.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-3 sm:space-y-4">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-xl sm:rounded-2xl overflow-hidden"
          >
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex items-center justify-between p-4 sm:p-6 text-left hover:bg-gray-50 transition"
            >
              <span className="font-medium text-xs sm:text-base text-gray-900 pr-4">{faq.question}</span>
              {openIndex === index ? (
                <Minus className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 flex-shrink-0" />
              ) : (
                <Plus className="w-4 h-4 sm:w-5 sm:h-5 text-gray-600 flex-shrink-0" />
              )}
            </button>
            {openIndex === index && (
              <div className="px-4 sm:px-6 pb-4 sm:pb-6">
                <p className="text-xs sm:text-sm text-gray-600">{faq.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  )
}
