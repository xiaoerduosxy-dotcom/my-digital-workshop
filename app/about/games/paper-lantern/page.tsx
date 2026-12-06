import type { Metadata } from 'next';
import PaperLanternGame from '../PaperLanternGame';

export const metadata: Metadata = {
  title: '纸灯传家｜数字造物工坊',
  description: '打开商家纸坊的家谱和旧存档。',
};

export default function PaperLanternPage() {
  return <PaperLanternGame />;
}
