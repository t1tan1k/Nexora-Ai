import {
  BookOpen,
  Briefcase,
  Code2,
  Database,
  FileText,
  GraduationCap,
  Image,
  Languages,
  Lightbulb,
  Mail,
  Megaphone,
  PenLine,
} from 'lucide-react'

export const CATEGORIES = ['All', 'Writing', 'Code', 'Learning', 'Business', 'Creative', 'Saved']

export const TOOLS = [
  { id: 'writer', name: 'Text Writer', desc: 'Articles, posts and essays in seconds.', category: 'Writing', icon: PenLine, color: '#8b5cf6', prompt: 'Write a short article about ' },
  { id: 'code', name: 'Code Helper', desc: 'Explain, fix and write code in any language.', category: 'Code', icon: Code2, color: '#22d3ee', prompt: 'Help me fix this JavaScript code: ' },
  { id: 'translator', name: 'Translator', desc: 'Translate between Kyrgyz, Russian and English.', category: 'Learning', icon: Languages, color: '#10b981', prompt: 'Translate into Kyrgyz: ' },
  { id: 'summarizer', name: 'Summarizer', desc: 'Turn long text into clear key points.', category: 'Writing', icon: FileText, color: '#f59e0b', prompt: 'Summarize this text in 5 bullet points: ' },
  { id: 'email', name: 'Email Writer', desc: 'Professional emails with the right tone.', category: 'Business', icon: Mail, color: '#ec4899', prompt: 'Write a polite email to ' },
  { id: 'ideas', name: 'Idea Generator', desc: 'Brainstorm startups, names and content.', category: 'Creative', icon: Lightbulb, color: '#eab308', prompt: 'Give me 10 creative ideas for ' },
  { id: 'tutor', name: 'Study Tutor', desc: 'Learn any topic step by step.', category: 'Learning', icon: GraduationCap, color: '#3b82f6', prompt: 'Explain like I am a beginner: ' },
  { id: 'image-prompt', name: 'Image Prompt', desc: 'Detailed prompts for image generators.', category: 'Creative', icon: Image, color: '#a855f7', prompt: 'Write a detailed image prompt for ' },
  { id: 'sql', name: 'SQL Builder', desc: 'Database queries from plain words.', category: 'Code', icon: Database, color: '#06b6d4', prompt: 'Write an SQL query that ' },
  { id: 'marketing', name: 'Marketing Copy', desc: 'Ads, slogans and product descriptions.', category: 'Business', icon: Megaphone, color: '#f97316', prompt: 'Write a catchy ad for ' },
  { id: 'resume', name: 'Resume Helper', desc: 'Polish your CV and cover letter.', category: 'Business', icon: Briefcase, color: '#14b8a6', prompt: 'Improve this resume summary: ' },
  { id: 'story', name: 'Story Maker', desc: 'Short stories, poems and scripts.', category: 'Creative', icon: BookOpen, color: '#e11d48', prompt: 'Write a short story about ' },
]
