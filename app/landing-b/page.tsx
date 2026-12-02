import type {Metadata} from 'next';
import {AlmengeHero} from '@/components/almenge-hero';
export const metadata:Metadata={title:'RMNE- Little Fun to Korea',robots:{index:false,follow:false}};
export default function LandingB(){return <AlmengeHero/>;}
