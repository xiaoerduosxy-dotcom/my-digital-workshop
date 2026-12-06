import type { Metadata } from 'next';
import WorkStudio from './WorkStudio';

export const metadata: Metadata = {
  title: '工作项目｜Jerry 的世界',
  description: '百思智能应用、AIDG、SDP、CRM。走进 Jerry 的工作项目。',
};

export default function WorkPage() {
  return <WorkStudio />;
}
