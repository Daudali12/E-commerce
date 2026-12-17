import './globals.css';
import type { Metadata } from 'next';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import CartDrawer from '../components/layout/CartDrawer';
import { MotionProvider, PageEntrance } from '../components/shared/MotionUI';
export const metadata: Metadata = { title: 'THREAD / Custom Tee Studio', description: 'Make a tee that feels like you.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><MotionProvider><Navbar/><PageEntrance>{children}</PageEntrance><Footer/><CartDrawer/></MotionProvider></body></html>; }
