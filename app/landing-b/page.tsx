import type {Metadata} from 'next';
import {AlmengeHero} from '@/components/almenge-hero';
export const metadata:Metadata={title:'R·MN·E — A little closer to Korea',robots:{index:false,follow:false}};
export default function LandingB(){return <AlmengeHero/>;}
