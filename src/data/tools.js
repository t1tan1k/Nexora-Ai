import { BookOpen, Briefcase, Code2, Database, FileText, GraduationCap, Image, Languages, Lightbulb, Mail, Megaphone, PenLine } from 'lucide-react'

export const CATEGORIES = ['All', 'Writing', 'Code', 'Learning', 'Business', 'Creative', 'Saved']

// Names, descriptions and prompts live in src/i18n/*.js (tools.items).
export const TOOLS = [
  { id: 'writer', category: 'Writing', icon: PenLine, color: '#c0392b' },
  { id: 'code', category: 'Code', icon: Code2, color: '#1f8a9a' },
  { id: 'translator', category: 'Learning', icon: Languages, color: '#3f8f4f' },
  { id: 'summarizer', category: 'Writing', icon: FileText, color: '#d4a017' },
  { id: 'email', category: 'Business', icon: Mail, color: '#b3261e' },
  { id: 'ideas', category: 'Creative', icon: Lightbulb, color: '#e0b341' },
  { id: 'tutor', category: 'Learning', icon: GraduationCap, color: '#3654a8' },
  { id: 'image-prompt', category: 'Creative', icon: Image, color: '#a0522d' },
  { id: 'sql', category: 'Code', icon: Database, color: '#2a9d8f' },
  { id: 'marketing', category: 'Business', icon: Megaphone, color: '#e07b24' },
  { id: 'resume', category: 'Business', icon: Briefcase, color: '#6b8e23' },
  { id: 'story', category: 'Creative', icon: BookOpen, color: '#8b1e1e' },
]
