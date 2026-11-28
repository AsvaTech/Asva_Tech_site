import { Link } from 'react-router-dom';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className='bg-[#071426] text-slate-300'>
      <div className='mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4'>
        <div>
          <Logo light />
          <p className='mt-4 max-w-xs text-sm leading-6'>
            Cloud, AI &amp; full-stack engineering for ambitious businesses
            around the world.
          </p>
        </div>
        <div>
          <h3 className='font-bold text-white'>Company</h3>
          <div className='mt-4 grid gap-3 text-sm'>
            <Link to='/about'>About Us</Link>
            <Link to='/team'>Our Team</Link>
            <Link to='/contact'>Contact</Link>
          </div>
        </div>
        <div>
          <h3 className='font-bold text-white'>Services</h3>
          <div className='mt-4 grid gap-3 text-sm'>
            <Link to='/services'>Web &amp; Software</Link>
            <Link to='/services'>AI &amp; Automation</Link>
            <Link to='/solutions'>Industry Solutions</Link>
          </div>
        </div>
        <div>
          <h3 className='font-bold text-white'>Legal</h3>
          <div className='mt-4 grid gap-3 text-sm'>
            <Link to='/privacy'>Privacy Policy</Link>
            <Link to='/terms'>Terms &amp; Conditions</Link>
            <a href='mailto:info@asvatech.in'>info@asvatech.in</a>
          </div>
        </div>
      </div>
      <div className='border-t border-white/10 px-5 py-5 text-center text-xs'>
        © {new Date().getFullYear()} AsvaTech. Pune &amp; Nagpur, India ·
        Serving globally.
      </div>
    </footer>
  );
}
