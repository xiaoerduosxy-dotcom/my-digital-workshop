import type { Metadata } from 'next';
import FamilyLedger from './FamilyLedger';

export const metadata: Metadata = {
  title: '岁岁人家｜数字造物工坊',
  description: '一款现代都市生活模拟游戏。找工作、认识朋友，在云川市经营自己的生活。',
  robots: { index: false, follow: false },
};

export default function FamilyLedgerPage() {
  return <FamilyLedger />;
}
