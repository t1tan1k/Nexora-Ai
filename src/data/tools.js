import { BookOpen, Briefcase, Code2, Database, FileText, GraduationCap, Image, Languages, Lightbulb, Mail, Megaphone, PenLine } from 'lucide-react'

export const CATEGORIES = ['All', 'Writing', 'Code', 'Learning', 'Business', 'Creative', 'Saved']

// Names, descriptions and prompts live in src/i18n/*.js (tools.items).
export const TOOLS = [
  { id: 'writer', category: 'Writing', icon: PenLine, color: '#8b5cf6' },
  { id: 'code', category: 'Code', icon: Code2, color: '#22d3ee' },
  { id: 'translator', category: 'Learning', icon: Languages, color: '#10b981' },
  { id: 'summarizer', category: 'Writing', icon: FileText, color: '#f59e0b' },
  { id: 'email', category: 'Business', icon: Mail, color: '#ec4899' },
  { id: 'ideas', category: 'Creative', icon: Lightbulb, color: '#eab308' },
  { id: 'tutor', category: 'Learning', icon: GraduationCap, color: '#3b82f6' },
  { id: 'image-prompt', category: 'Creative', icon: Image, color: '#a855f7' },
  { id: 'sql', category: 'Code', icon: Database, color: '#06b6d4' },
  { id: 'marketing', category: 'Business', icon: Megaphone, color: '#f97316' },
  { id: 'resume', category: 'Business', icon: Briefcase, color: '#14b8a6' },
  { id: 'story', category: 'Creative', icon: BookOpen, color: '#e11d48' },
]
