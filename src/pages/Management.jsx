import { useEffect } from 'react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import ManagementSection from '../components/Management'

export default function Management() {

  useEffect(() => { window.scrollTo(0, 0) }, [])

  return (
    <>
      <Navbar />
      <main style={{ background: 'var(--bg)', minHeight: '100vh', direction: 'rtl' }}>
        <ManagementSection asPage />
      </main>
      <Footer />
    </>
  )
}
