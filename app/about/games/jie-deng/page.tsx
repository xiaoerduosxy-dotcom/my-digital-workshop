import type { Metadata } from 'next';
import JieDengGame from '../JieDengGame';

export const metadata: Metadata = {
  title: '界灯纪｜数字造物工坊',
  description: '改编自《吉日》系列的互动故事。从《等春》里晏安的初醒开始，在剧情中亲手找回散落在界隙里的微光。',
};

export default function JieDengPage() {
  return <JieDengGame />;
}
