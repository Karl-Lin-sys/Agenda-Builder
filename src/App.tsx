import { useState, useRef, ChangeEvent } from 'react';
import { Upload, Users, ListCheck, Loader2, Calendar, Clock, FileText, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MeetingAgenda } from './types';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [agenda, setAgenda] = useState<MeetingAgenda | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze document');
      }

      const data = await response.json();
      setAgenda(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to calculate intervals
  let currentOffset = 0;
  const itemsWithTime = agenda?.items.map(item => {
    const startTime = formatTime(currentOffset);
    currentOffset += item.duration;
    const endTime = formatTime(currentOffset);
    return { ...item, startTime, endTime };
  });

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-80 border-r bg-white p-6 flex flex-col gap-6 shadow-sm z-10">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-slate-900 rounded-lg">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Agenda Builder</h1>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-upload" className="text-sm font-medium text-slate-500">
              Source Document
            </Label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-slate-400 hover:bg-slate-50 transition-all group"
            >
              <Upload className="w-8 h-8 text-slate-400 group-hover:text-slate-900 transition-colors" />
              <div className="text-center">
                <p className="text-sm font-medium">{file ? file.name : 'Upload any doc'}</p>
                <p className="text-xs text-slate-400">PDF, TXT, or Image</p>
              </div>
              <input 
                id="file-upload"
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden" 
              />
            </div>
          </div>

          <Button 
            onClick={handleUpload}
            disabled={!file || isLoading}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl h-11"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing Docs...
              </>
            ) : (
              'Generate Agenda'
            )}
          </Button>

          {error && (
            <p className="text-xs text-red-500 bg-red-50 p-3 rounded-lg border border-red-100 italic">
              {error}
            </p>
          )}
        </div>

        <div className="mt-auto">
          <Card className="bg-slate-50 border-none shadow-none rounded-xl">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs uppercase tracking-widest text-slate-400 font-bold">Pro Tip</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-xs text-slate-600 leading-relaxed">
                Upload meeting notes, project briefs, or emails to generate a structured timeline instantly.
              </p>
            </CardContent>
          </Card>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col">
        <ScrollArea className="flex-1">
          <div className="max-w-4xl mx-auto p-12 w-full">
            <AnimatePresence mode="wait">
              {!agenda ? (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col items-center justify-center py-32 text-center"
                >
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                    <FileText className="w-8 h-8 text-slate-400" />
                  </div>
                  <h2 className="text-2xl font-semibold mb-2">No Agenda Generated</h2>
                  <p className="text-slate-500 max-w-sm">
                    Upload a document on the left to start building your professional meeting agenda.
                  </p>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-12"
                >
                  {/* Header Section */}
                  <header className="space-y-4">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm font-medium tracking-wide uppercase">Meeting Overview</span>
                    </div>
                    <div className="flex justify-between items-end gap-8">
                      <div className="space-y-1">
                        <h2 className="text-4xl font-bold tracking-tight text-slate-900">{agenda.title}</h2>
                        <div className="flex items-center gap-4 text-slate-500">
                          <span className="text-sm">{agenda.items.length} Topics</span>
                          <Separator orientation="vertical" className="h-4" />
                          <span className="text-sm font-medium text-slate-900">{agenda.totalDuration || currentOffset} Minutes Total</span>
                        </div>
                      </div>
                      <Badge variant="outline" className="px-4 py-1.5 rounded-full border-slate-200 text-slate-600 bg-white shadow-sm">
                        Upcoming
                      </Badge>
                    </div>
                  </header>

                  <div className="grid grid-cols-3 gap-12">
                    {/* Left: Timeline */}
                    <section className="col-span-2 space-y-8">
                      <div className="flex items-center gap-2 mb-6">
                        <ListCheck className="w-5 h-5 text-slate-900" />
                        <h3 className="font-semibold text-lg">Timeline</h3>
                      </div>

                      <div className="relative pl-8 border-l-2 border-slate-100 space-y-12">
                        {itemsWithTime?.map((item, idx) => (
                          <motion.div 
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="relative"
                          >
                            {/* Dot */}
                            <div className="absolute -left-[41px] top-1.5 w-4 h-4 bg-white border-2 border-slate-900 rounded-full z-10 shadow-[0_0_0_4px_white]" />
                            
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-bold font-mono text-slate-400 uppercase tracking-widest">
                                  {item.startTime} — {item.endTime}
                                </span>
                                <Badge className="bg-slate-100 text-slate-600 hover:bg-slate-100 border-none font-medium">
                                  {item.duration}m
                                </Badge>
                              </div>
                              <h4 className="text-xl font-bold text-slate-900 leading-tight">
                                {item.topic}
                              </h4>
                              <p className="text-slate-500 text-sm leading-relaxed max-w-lg">
                                {item.description}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Goal: Clear alignment & next steps</span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </section>

                    {/* Right: Stakeholders */}
                    <section className="space-y-8">
                      <div className="space-y-6 sticky top-0">
                        <div className="flex items-center gap-2 mb-4">
                          <Users className="w-5 h-5 text-slate-900" />
                          <h3 className="font-semibold text-lg">Stakeholders</h3>
                        </div>
                        
                        <div className="space-y-3">
                          {agenda.stakeholders.map((person, idx) => (
                            <motion.div 
                              key={idx}
                              initial={{ opacity: 0, scale: 0.9 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: idx * 0.05 }}
                              className="flex items-center gap-3 p-3 bg-white border rounded-xl shadow-sm"
                            >
                              <div className="w-8 h-8 rounded-full bg-slate-900 flex items-center justify-center text-[10px] font-bold text-white uppercase tracking-tighter">
                                {person.split(' ').map(n => n[0]).join('').slice(0, 2)}
                              </div>
                              <span className="text-sm font-medium text-slate-700">{person}</span>
                            </motion.div>
                          ))}
                        </div>

                        <Separator className="bg-slate-100" />

                        <div className="space-y-4">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400">Meeting Tools</h4>
                          <div className="flex flex-wrap gap-2">
                            {['Screen Share', 'Recording', 'Notes App', 'Whiteboard'].map(tool => (
                              <Badge key={tool} variant="secondary" className="bg-white border text-[10px] font-semibold text-slate-500 uppercase tracking-wider py-1 px-2">
                                {tool}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </main>
    </div>
  );
}

const formatTime = (minutesFromStart: number) => {
  const date = new Date();
  date.setHours(9, 0, 0, 0); // Start at 9:00 AM for display
  date.setMinutes(date.getMinutes() + minutesFromStart);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
};
