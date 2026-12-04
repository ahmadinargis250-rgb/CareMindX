import { Link } from 'react-router-dom'
import { useState } from 'react'
import { motion } from 'motion/react'
import { CalendarCheck, CalendarDays, Clock, Video, MessageCircle, Phone, ArrowRight } from 'lucide-react'
import { PageSection, GlassCard, DemoNotice } from '../components/ContentPage.jsx'

const methodIcons = { Video, Chat: MessageCircle, Audio: Phone }

function readAppointmentPreview() {
  try {
    const saved = sessionStorage.getItem('cmx_appointment_preview')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export default function BookingConfirmation() {
  const [appointment] = useState(readAppointmentPreview)

  if (!appointment) {
    return (
      <main className="min-h-[65vh] pt-20">
        <PageSection className="pt-24">
          <GlassCard className="mx-auto max-w-2xl p-8 text-center">
            <CalendarDays size={42} className="mx-auto text-cyan" />
            <h1 className="mt-5 text-3xl font-bold">No booking preview found</h1>
            <p className="mt-3 text-mute">Start with the appointment planner to choose a sample profile and time.</p>
            <Link to="/book-appointment" className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold">Open planner <ArrowRight size={16} /></Link>
          </GlassCard>
        </PageSection>
      </main>
    )
  }

  const MethodIcon = methodIcons[appointment.mode] || Video
  return (
    <main className="min-h-[70vh] pt-20">
      <PageSection className="pt-24">
        <div className="mx-auto max-w-3xl">
          <motion.div initial={{ scale: .7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mx-auto grid h-24 w-24 place-items-center rounded-full border border-cyan/40 bg-cyan/10 shadow-[0_0_60px_rgba(0,229,255,.2)]">
            <CalendarCheck size={42} className="text-cyan" />
          </motion.div>
          <h1 className="mt-7 text-center text-3xl font-bold sm:text-5xl">Booking preview ready.</h1>
          <p className="mt-3 text-center text-mute">Your selections are summarized below for demonstration.</p>
          <div className="mt-8"><DemoNotice>This is not a confirmed appointment. No booking was sent to a professional and no payment was taken.</DemoNotice></div>
          <GlassCard className="mt-6 grid gap-6 p-6 sm:grid-cols-[180px_1fr] sm:p-8">
            <img src={appointment.psychologist.photo} alt="" className="h-48 w-full rounded-2xl object-cover object-top sm:h-full" />
            <div>
              <p className="text-xs tracking-widest text-cyan">SELECTED SAMPLE PROFESSIONAL</p>
              <h2 className="mt-2 text-2xl font-semibold">{appointment.psychologist.name}</h2>
              <p className="mt-1 text-sm text-mute">{appointment.psychologist.qualification}</p>
              <div className="mt-6 space-y-3 text-sm text-mute">
                <p className="flex items-center gap-2"><CalendarDays size={17} className="text-cyan" />{appointment.date}</p>
                <p className="flex items-center gap-2"><Clock size={17} className="text-cyan" />{appointment.time}</p>
                <p className="flex items-center gap-2"><MethodIcon size={17} className="text-cyan" />{appointment.mode} consultation preview</p>
              </div>
              <p className="mt-6 border-t border-white/10 pt-4 font-semibold">Sample fee: PKR {Number(appointment.psychologist.fee).toLocaleString()}</p>
            </div>
          </GlassCard>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/psychologists" className="glass px-6 py-3 font-semibold">Browse psychologists</Link>
            <Link to="/book-appointment" className="rounded-full bg-gradient-to-r from-blue to-violet px-6 py-3 font-semibold">Plan another preview</Link>
          </div>
        </div>
      </PageSection>
    </main>
  )
}
